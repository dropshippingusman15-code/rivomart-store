import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Server-only client: orders have no public SELECT policy under RLS.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ''
);

type TrackingHistoryEvent = {
  id?: number | string;
  handler?: string;
  orderID?: number | string;
  remarks?: string | null;
  created_at?: string;
  orderStatus?: string;
  status?: string;
};

function normalizeHandler(handler?: string) {
  const cleanHandler = handler?.trim();
  return cleanHandler?.toLowerCase() === 'hhc' ? 'RivoMart' : cleanHandler || '';
}

function normalizeTrackingHistory(history: unknown) {
  if (!Array.isArray(history)) {
    return [];
  }

  return history
    .map((item: TrackingHistoryEvent) => {
      const status = item.orderStatus || item.status || 'Processing';
      const handler = normalizeHandler(item.handler);

      return {
        ...item,
        handler,
        orderStatus: status,
        status,
        date_time: item.created_at || '',
        status_reason: item.remarks || '',
      };
    })
    .sort((a, b) => {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const order_id = searchParams.get('order_id')?.trim().toUpperCase();

  if (!order_id) {
    return NextResponse.json({ success: false, error: 'Short Order ID is required' }, { status: 200 });
  }

  // Get order tracking info from Supabase
  const { data: order, error } = await supabase
    .from('orders')
    .select('id, short_id, total_amount, courier_company, tracking_id, tracking_history, created_at, products ( id, title, image_url, price )')
    .eq('short_id', order_id)
    .single();

  if (error || !order) {
    return NextResponse.json({ success: false, error: 'Order not found or invalid Short Order ID' }, { status: 200 });
  }

  const { courier_company, tracking_id, tracking_history } = order;
  const orderPayload = {
    id: order.id,
    short_id: order.short_id,
    total_amount: order.total_amount,
    created_at: order.created_at,
    product: Array.isArray(order.products) ? order.products[0] : order.products
  };
  const history = normalizeTrackingHistory(tracking_history);

  if (history.length > 0) {
    const trackingNumber = tracking_id || order.short_id;

    return NextResponse.json({
      success: true,
      source: 'internal',
      data: {
        tracking_history: history,
        details: {
          [trackingNumber]: {
            tracking_history: history,
          },
        },
      },
      courier_company: courier_company || 'RivoMart',
      tracking_id: trackingNumber,
      order: orderPayload,
    });
  }

  if (!courier_company || !tracking_id) {
    return NextResponse.json({ 
      success: false, 
      error: 'Your order is under processing',
      order: orderPayload
    }, { status: 200 });
  }

  return NextResponse.json({
    success: false,
    error: 'No tracking history available for this order yet',
    order: orderPayload,
  }, { status: 200 });
}
