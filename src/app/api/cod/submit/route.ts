import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
);

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

function escapeTelegramHtml(value: string | number | null | undefined) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendTelegramNotification(text: string) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return;
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(TELEGRAM_BOT_TOKEN)}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text,
          parse_mode: "HTML",
        }),
      }
    );

    if (!res.ok) {
      const body = await res.text();
      console.error("Telegram notification failed:", res.status, body);
    }
  } catch (error) {
    console.error("Telegram notification error:", error);
  }
}

async function buildTelegramMessage({
  orderId,
  productTitle,
  productPrice,
  quantity,
  totalAmount,
  shippingAmount,
  name,
  phone,
  address,
  city,
  courier_company,
}: {
  orderId: string;
  productTitle: string | null;
  productPrice: string | number | null;
  quantity: number | null;
  totalAmount: string | number | null;
  shippingAmount: string | number | null;
  name: string;
  phone: string;
  address: string;
  city: string;
  courier_company: string | null;
}) {
  const lines = [
    "🛒 <b>New COD order received</b>",
    `Order ID: <code>${escapeTelegramHtml(orderId)}</code>`,
    `Product: <b>${escapeTelegramHtml(productTitle ?? "Unknown")}</b>`,
    `Quantity: ${escapeTelegramHtml(quantity ?? 1)}`,
    `Unit price: Rs. ${escapeTelegramHtml(productPrice ?? "N/A")}`,
    `Total amount: Rs. ${escapeTelegramHtml(totalAmount ?? "N/A")}`,
  ];

  if (shippingAmount != null) {
    lines.push(`Shipping amount: Rs. ${escapeTelegramHtml(shippingAmount)}`);
  }

  if (courier_company) {
    lines.push(`Courier: ${escapeTelegramHtml(courier_company)}`);
  }

  lines.push(
    "\n<b>Customer</b>",
    `Name: ${escapeTelegramHtml(name)}`,
    `Phone: ${escapeTelegramHtml(phone)}`,
    `Address: ${escapeTelegramHtml(address)}, ${escapeTelegramHtml(city)}`
  );
  return lines.join("\n");
}

// POST — submit a new COD order via server-side RPC (pricing calculated on server)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      product_id,
      session_id,
      name,
      phone,
      address,
      landmark,
      city,
      quantity,
      campaign_id,
    } = body;

    if (!product_id || !session_id || !name || !phone || !address || !city) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Call the server-side stored procedure — pricing is calculated inside Postgres
    const submittedCity = String(city).trim();
    const submittedCourierCompany = null;

    const { data: orderId, error: rpcError } = await supabase.rpc(
      "submit_cod_order",
      {
        p_product_id: product_id,
        p_session_id: session_id,
        p_name: name,
        p_phone: phone,
        p_address: address,
        p_landmark: landmark || "",
        p_city: submittedCity,
        p_quantity: quantity ?? 1,
        p_courier_company: submittedCourierCompany,
      }
    );

    if (rpcError || !orderId) {
      console.error("submit_cod_order RPC error:", rpcError);
      return NextResponse.json(
        { error: rpcError?.message || "Order submission failed" },
        { status: 500 }
      );
    }

    // Save campaign_id in the order if provided
    if (campaign_id) {
      const { error: updateCampaignError } = await supabase
        .from("orders")
        .update({ campaign_id })
        .eq("id", orderId);
      
      if (updateCampaignError) {
        console.error("Failed to update campaign_id for order:", updateCampaignError);
      }
    }

    // Fetch server-confirmed totals so client can display correct amounts
    const { data: confirmedOrder } = await supabase
      .from("orders")
      .select("short_id, total_amount, shipping_amount")
      .eq("id", orderId)
      .single();

    const { data: product } = await supabase
      .from("products")
      .select("title, price")
      .eq("id", product_id)
      .single();

    const message = await buildTelegramMessage({
      orderId: confirmedOrder?.short_id ?? orderId,
      productTitle: product?.title ?? null,
      productPrice: product?.price ?? null,
      quantity: quantity ?? 1,
      totalAmount: confirmedOrder?.total_amount ?? null,
      shippingAmount: confirmedOrder?.shipping_amount ?? null,
      name,
      phone,
      address,
      city: submittedCity,
      courier_company: submittedCourierCompany,
    });

    await sendTelegramNotification(message);

    return NextResponse.json({
      orderId,
      shortId: confirmedOrder?.short_id ?? null,
      totalAmount: confirmedOrder?.total_amount ?? null,
      shippingAmount: confirmedOrder?.shipping_amount ?? null,
    });
  } catch (err) {
    console.error("COD submit POST error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// PATCH — update shipping address of an existing pending order
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      order_id,
      customer_id,
      name,
      phone,
      address,
      landmark,
      city,
      previous_shipping_amount,
      previous_total_amount,
    } = body;

    if (!order_id || !name || !phone || !address || !city) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const submittedCity = String(city).trim();
    const submittedCourierCompany = null;

    const finalShippingAmount = 0;
    const finalTotal =
      Number(previous_total_amount) -
      Number(previous_shipping_amount) +
      finalShippingAmount;

    // Update order
    const { error: orderError } = await supabase
      .from("orders")
      .update({
        name,
        phone,
        address,
        landmark: landmark || null,
        city: submittedCity,
        courier_company: submittedCourierCompany,
        shipping_amount: finalShippingAmount,
        total_amount: finalTotal,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order_id);

    if (orderError) {
      console.error("Order update error:", orderError);
      return NextResponse.json({ error: orderError.message }, { status: 500 });
    }

    // Also update customer record if available
    if (customer_id) {
      await supabase
        .from("customers")
        .update({
          name,
          phone,
          address,
          landmark: landmark || null,
          city: submittedCity,
          updated_at: new Date().toISOString(),
        })
        .eq("id", customer_id);
    }

    const { data: order } = await supabase
      .from("orders")
      .select(
        "short_id, product_id, name, phone, address, city, courier_company, total_amount, shipping_amount"
      )
      .eq("id", order_id)
      .single();

    if (order?.product_id) {
      const { data: product } = await supabase
        .from("products")
        .select("title, price")
        .eq("id", order.product_id)
        .single();

      const message = await buildTelegramMessage({
        orderId: order.short_id ?? order_id,
        productTitle: product?.title ?? null,
        productPrice: product?.price ?? null,
        quantity: null,
        totalAmount: finalTotal,
        shippingAmount: order.shipping_amount ?? null,
        name,
        phone,
        address,
        city: submittedCity,
        courier_company: submittedCourierCompany,
      });

      await sendTelegramNotification(message);
    }

    return NextResponse.json({ success: true, totalAmount: finalTotal });
  } catch (err) {
    console.error("COD update PATCH error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
