import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
);

// GET — fetch a recent order by UUID or short_id
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId");
    const productId = searchParams.get("productId");

    if (!orderId) {
      return NextResponse.json({ error: "orderId is required" }, { status: 400 });
    }

    const isUUID =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        orderId
      );

    const query = supabase
      .from("orders")
      .select(
        "id, short_id, name, phone, address, landmark, city, status, product_id, customer_id, total_amount, quantity, courier_company, shipping_amount"
      )
      .eq(isUUID ? "id" : "short_id", isUUID ? orderId : orderId.toUpperCase());

    if (productId) {
      query.eq("product_id", productId);
    }

    const { data, error } = await query.single();

    if (error || !data) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Only return pending orders belonging to this product
    if (data.status !== "pending") {
      return NextResponse.json({ error: "Order not pending" }, { status: 404 });
    }

    return NextResponse.json({ order: data });
  } catch (err) {
    console.error("Recent order GET error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
