import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
);

const SESSION_COOKIE_NAME = "rivomart_session_id";

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.cookies.get(SESSION_COOKIE_NAME)?.value;

    if (!sessionId) {
      return NextResponse.json({ orders: [] });
    }

    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("id")
      .eq("session_id", sessionId)
      .maybeSingle();

    if (customerError) {
      console.error("My orders customer lookup error:", customerError);
      return NextResponse.json({ error: "Failed to load customer" }, { status: 500 });
    }

    if (!customer) {
      return NextResponse.json({ orders: [] });
    }

    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select(
        "id, short_id, created_at, total_amount, quantity, status, products ( id, title, image_url, price )"
      )
      .eq("customer_id", customer.id)
      .order("created_at", { ascending: false });

    if (ordersError) {
      console.error("My orders lookup error:", ordersError);
      return NextResponse.json({ error: "Failed to load orders" }, { status: 500 });
    }

    return NextResponse.json({
      orders: (orders ?? [])
        .filter((order) => order.short_id)
        .map((order) => {
          const product = Array.isArray(order.products) ? order.products[0] : order.products;

          return {
            id: order.short_id,
            date: order.created_at,
            productTitle: product?.title || "Product",
            productImage: product?.image_url || "",
            price: String(order.total_amount ?? ""),
            quantity: String(order.quantity ?? 1),
            productId: product?.id || "",
            status: order.status || "Processing",
          };
        }),
    });
  } catch (err) {
    console.error("My orders API error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
