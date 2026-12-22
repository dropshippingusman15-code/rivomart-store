import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ""
);

// POST — upsert a checkout lead draft
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      session_id,
      product_id,
      name,
      phone,
      address,
      landmark,
      city,
      courier_company,
      shipping_amount,
      quantity,
      validation_errors,
    } = body;

    if (!session_id || !product_id) {
      return NextResponse.json(
        { error: "session_id and product_id are required" },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("checkout_leads").upsert(
      {
        session_id,
        product_id,
        name: name || null,
        phone: phone || null,
        address: address || null,
        landmark: landmark || null,
        city: city || null,
        courier_company: courier_company || null,
        shipping_amount: shipping_amount ?? 0,
        quantity: quantity ?? 1,
        validation_errors: validation_errors?.length > 0 ? validation_errors : null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "session_id,product_id" }
    );

    if (error) {
      console.error("Error upserting checkout lead:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Checkout lead POST error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE — remove checkout lead after successful order
export async function DELETE(req: NextRequest) {
  try {
    const { session_id, product_id } = await req.json();

    if (!session_id || !product_id) {
      return NextResponse.json(
        { error: "session_id and product_id are required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("checkout_leads")
      .delete()
      .match({ session_id, product_id });

    if (error) {
      console.error("Error deleting checkout lead:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Checkout lead DELETE error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
