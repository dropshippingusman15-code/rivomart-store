'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  ArrowRight,
  ShoppingBag,
  RefreshCw,
} from 'lucide-react';
import { getOrCreateSessionId } from '@/utils/session';
import { brand } from '@/lib/brand';

interface SavedOrder {
  id: string;
  date: string;
  productTitle?: string;
  productImage?: string;
  price?: string;
  quantity?: string;
  productId?: string;
}

interface OrderState extends SavedOrder {
  status: string;
  courier: string;
  loading: boolean;
  error: boolean;
}

function getStatusStyle(status: string) {
  const s = status.toLowerCase();
  if (s.includes('delivered')) return { bg: '#dcfce7', color: '#15803d', border: '#bbf7d0' };
  if (s.includes('transit') || s.includes('out for delivery') || s.includes('shipped') || s.includes('dispatched'))
    return { bg: '#dbeafe', color: '#1d4ed8', border: '#bfdbfe' };
  return { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' };
}

function StatusIcon({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s.includes('delivered')) return <CheckCircle size={12} />;
  if (s.includes('transit') || s.includes('out for delivery') || s.includes('shipped')) return <Truck size={12} />;
  return <Package size={12} />;
}

function getStepIndex(status: string): number {
  const s = status.toLowerCase();
  if (s.includes('delivered')) return 3;
  if (s.includes('transit') || s.includes('out for delivery') || s.includes('shipped') || s.includes('dispatched')) return 2;
  if (s.includes('picked') || s.includes('processing') || s.includes('packing')) return 1;
  return 0;
}

const STEPS = ['Confirmed', 'Processing', 'In Transit', 'Delivered'];
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function hasShortOrderId(order: SavedOrder) {
  return Boolean(order.id?.trim()) && !UUID_PATTERN.test(order.id);
}

function notifyOrdersChanged() {
  window.dispatchEvent(new Event('rivomart_orders_changed'));
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<OrderState[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const patch = (id: string, partial: Partial<OrderState>) =>
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...partial } : o)));

    const loadStatus = async (id: string) => {
      try {
        const res = await fetch(`/api/track-order?order_id=${encodeURIComponent(id)}`);
        const data = await res.json();

        if (!res.ok) {
          if (data.error === 'Your order is under processing') {
            const updates: Partial<OrderState> = { status: 'Processing', courier: 'Pending', loading: false };
            if (data.order) {
              const prod = data.order.product;
              updates.productTitle = prod?.title || undefined;
              updates.productImage = prod?.image_url || undefined;
              updates.price = String(data.order.total_amount || '');
              updates.productId = prod?.id || undefined;
            }
            patch(id, updates);
            return;
          }
          throw new Error();
        }

        let status = 'Processing';
        const courier = data.courier_company || '';
        if (data.source === 'internal' && data.data?.tracking_history) {
          status = data.data.tracking_history[0]?.status || status;
        } else if (data.source === 'trax' && data.data?.details) {
          const key = Object.keys(data.data.details)[0];
          status = data.data.details[key]?.tracking_history?.[0]?.status || status;
        } else if (data.source === 'postex' && data.data?.dist?.transactionStatusHistory) {
          status = data.data.dist.transactionStatusHistory[0]?.transactionStatusMessage || status;
        }

        const updates: Partial<OrderState> = { status, courier, loading: false };
        if (data.order) {
          const prod = data.order.product;
          updates.productTitle = prod?.title || undefined;
          updates.productImage = prod?.image_url || undefined;
          updates.price = String(data.order.total_amount || '');
          updates.productId = prod?.id || undefined;
        }
        patch(id, updates);
      } catch {
        patch(id, { loading: false, error: true, status: 'Processing' });
      }
    };

    const loadAllOrders = async () => {
      setMounted(true);

      // Ensure the server can identify this browser before the request.
      getOrCreateSessionId();

      let serverOrders: (SavedOrder & { status?: string })[] | null = null;
      try {
        const res = await fetch('/api/my-orders', { cache: 'no-store' });
        const data = await res.json();

        if (!res.ok || !Array.isArray(data.orders)) {
          throw new Error(data.error || 'Failed to load orders');
        }

        serverOrders = data.orders;
      } catch (err) {
        console.error('Failed to load server orders:', err);
      }

      const raw = localStorage.getItem('rivomart_orders');
      let saved: SavedOrder[] = [];
      if (raw) {
        try {
          saved = JSON.parse(raw);
        } catch { }
      }

      const sourceOrders: (SavedOrder & { status?: string })[] =
        serverOrders ?? saved.filter(hasShortOrderId);

      if (serverOrders) {
        if (serverOrders.length === 0) {
          localStorage.removeItem('rivomart_orders');
          localStorage.removeItem('lastTrackedOrderId');
        } else {
          localStorage.setItem('rivomart_orders', JSON.stringify(serverOrders));
        }
        notifyOrdersChanged();
      }

      const orderList = sourceOrders.map((o) => ({
        ...o,
        status: o.status || '',
        courier: '',
        loading: true,
        error: false,
      }));

      const sortedList = orderList.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setOrders(sortedList);

      sortedList.forEach((o) => {
        loadStatus(o.id);
      });
    };

    loadAllOrders();
  }, []);

  if (!mounted) return null;

  const totalOrders = orders.length;
  const delivered = orders.filter((o) => o.status.toLowerCase().includes('delivered')).length;
  const inTransit = orders.filter((o) => {
    const s = o.status.toLowerCase();
    return s.includes('transit') || s.includes('shipped') || s.includes('out for delivery');
  }).length;
  const processing = totalOrders - delivered - inTransit;

  return (
    <div style={{ minHeight: '100vh', background: '#f9f9f7' }}>
      {/* ── Hero ── */}
      <div style={{ background: brand.color, padding: '3rem 1.5rem 5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -50, right: -50, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 260, height: 260, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ width: 60, height: 60, background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
          <ShoppingBag size={28} color="white" />
        </div>
        <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.25rem)', fontWeight: 800, color: 'white', margin: '0 0 0.4rem', letterSpacing: '-0.01em' }}>
          My Orders
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', margin: 0 }}>
          {totalOrders === 0 ? 'No orders placed yet' : `${totalOrders} order${totalOrders !== 1 ? 's' : ''} placed`}
        </p>

        {/* Stats */}
        {totalOrders > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Total', value: totalOrders },
              { label: 'Processing', value: processing },
              { label: 'In Transit', value: inTransit },
              { label: 'Delivered', value: delivered },
            ].map((s) => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 10, padding: '0.45rem 1rem', textAlign: 'center' }}>
                <p style={{ color: 'white', fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{s.value}</p>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.65rem', fontWeight: 700, margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Cards ── */}
      <div style={{ maxWidth: 800, margin: '-3.25rem auto 4rem', padding: '0 1.25rem', position: 'relative', zIndex: 10 }}>

        {/* Empty */}
        {totalOrders === 0 && (
          <div style={{ background: 'white', borderRadius: 20, border: '1px solid #e5e7eb', padding: '3.5rem 2rem', textAlign: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.05)', animation: 'fadeUp 0.5s ease both' }}>
            <Package size={52} color="#d1d5db" strokeWidth={1.5} style={{ margin: '0 auto 1.25rem', display: 'block' }} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#374151', margin: '0 0 0.5rem' }}>No orders yet</h2>
            <p style={{ color: '#9ca3af', fontSize: '0.88rem', margin: '0 0 1.5rem' }}>Place your first order and track it here.</p>
            <Link href="/catalog" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: brand.color, color: 'white', fontWeight: 700, padding: '0.85rem 1.75rem', borderRadius: 12, textDecoration: 'none', fontSize: '0.9rem' }}>
              <ShoppingBag size={15} /> Browse Products
            </Link>
          </div>
        )}

        {orders.map((order, idx) => {
          const step = order.status ? getStepIndex(order.status) : 0;
          const colors = order.status ? getStatusStyle(order.status) : { bg: '#f9fafb', color: '#6b7280', border: '#e5e7eb' };
          const displayStatus = order.loading ? 'Checking…' : (order.status || 'Processing');

          return (
            <div key={order.id} style={{ background: 'white', borderRadius: 18, border: '1px solid #e9ebee', marginBottom: '1rem', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.04)', animation: `fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) ${idx * 0.06}s both` }}>

              {/* ── Product Row ── */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.1rem 1.25rem', borderBottom: '1px solid #f3f4f6' }}>
                {/* Thumbnail */}
                {order.productId ? (
                  <Link href={`/product/${order.productId}`} style={{ display: 'block', width: 56, height: 56, borderRadius: 10, background: '#f3f4f6', border: '1px solid #e5e7eb', flexShrink: 0, overflow: 'hidden' }}>
                    {order.productImage ? (
                      <img src={order.productImage} alt={order.productTitle || 'Product'} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.2s' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Package size={22} color="#9ca3af" />
                      </div>
                    )}
                  </Link>
                ) : (
                  <div style={{ width: 56, height: 56, borderRadius: 10, background: '#f3f4f6', border: '1px solid #e5e7eb', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {order.productImage ? (
                      <img src={order.productImage} alt={order.productTitle || 'Product'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Package size={22} color="#9ca3af" />
                    )}
                  </div>
                )}

                {/* Product Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {order.productId ? (
                    <Link href={`/product/${order.productId}`} style={{ textDecoration: 'none' }}>
                      <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#111827', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', transition: 'color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.color = brand.color} onMouseLeave={(e) => e.currentTarget.style.color = '#111827'}>
                        {order.productTitle || 'Product'}
                      </p>
                    </Link>
                  ) : (
                    <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#111827', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {order.productTitle || 'Product'}
                    </p>
                  )}
                  {order.price && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.15rem', flexWrap: 'wrap' }}>
                      <p style={{ fontSize: '0.78rem', color: brand.color, fontWeight: 700, margin: 0 }}>
                        Rs. {Number(order.price).toLocaleString()}
                      </p>
                      <span style={{ fontSize: '0.68rem', color: '#6b7280', background: '#f3f4f6', padding: '0.05rem 0.35rem', borderRadius: 4, fontWeight: 600 }}>
                        Qty: {order.quantity || 1}
                      </span>
                    </div>
                  )}
                  {order.date && (
                    <p style={{ fontSize: '0.7rem', color: '#9ca3af', margin: '0.1rem 0 0', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <Clock size={10} />
                      {new Date(order.date).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </p>
                  )}
                </div>

                {/* Status Badge */}
                <div style={{ flexShrink: 0 }}>
                  {order.loading ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#9ca3af', fontSize: '0.75rem', fontWeight: 600 }}>
                      <RefreshCw size={11} style={{ animation: 'spin 0.9s linear infinite' }} /> Checking
                    </span>
                  ) : (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: colors.bg, color: colors.color, border: `1px solid ${colors.border}`, borderRadius: 999, padding: '0.25rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      <StatusIcon status={displayStatus} /> {displayStatus}
                    </span>
                  )}
                </div>
              </div>

              {/* ── Order ID + Progress ── */}
              <div style={{ padding: '1rem 1.25rem' }}>
                {/* Order ID */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#9ca3af' }}>Order ID </span>
                    <span style={{ fontFamily: 'monospace', fontSize: '0.88rem', fontWeight: 800, color: '#111827' }}>{order.id}</span>
                  </div>
                  {order.courier && !order.loading && (
                    <span style={{ fontSize: '0.7rem', color: '#6b7280', fontWeight: 600, textTransform: 'capitalize' }}>via {order.courier}</span>
                  )}
                </div>

                {/* Mini Progress Bar */}
                {!order.loading && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', position: 'relative', marginBottom: '0.5rem' }}>
                    <div style={{ position: 'absolute', top: 9, left: 9, right: 9, height: 3, background: '#f0f0f0', borderRadius: 99, zIndex: 0 }}>
                      <div style={{ height: '100%', width: `${(step / (STEPS.length - 1)) * 100}%`, background: brand.color, borderRadius: 99, transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)' }} />
                    </div>
                    {STEPS.map((label, i) => {
                      const done = i < step;
                      const active = i === step;
                      return (
                        <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 1 }}>
                          <div style={{ width: 20, height: 20, borderRadius: '50%', background: done ? brand.color : 'white', border: done ? `2px solid ${brand.color}` : active ? `2.5px solid ${brand.color}` : '2px solid #e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: active ? `0 0 0 3px ${brand.color}26` : 'none' }}>
                            {done ? (
                              <svg width="9" height="9" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            ) : active ? (
                              <div style={{ width: 7, height: 7, borderRadius: '50%', background: brand.color, animation: 'pulse 1.4s ease-in-out infinite' }} />
                            ) : null}
                          </div>
                          <span style={{ fontSize: '0.58rem', fontWeight: 700, color: done || active ? '#374151' : '#b0b7c3', marginTop: '0.25rem', textAlign: 'center', letterSpacing: '0.01em' }}>
                            {label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ── Footer ── */}
              <div style={{ borderTop: '1px solid #f3f4f6', padding: '0.7rem 1.25rem', background: '#fafaf9', display: 'flex', justifyContent: 'flex-end' }}>
                <Link href={`/track-order?order_id=${encodeURIComponent(order.id)}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: brand.color, fontWeight: 700, fontSize: '0.82rem', textDecoration: 'none', padding: '0.45rem 1rem', background: brand.colorLight, borderRadius: 8, border: '1px solid #ffe0d3' }}>
                  Track Details <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.3); opacity: 0.7; } }
      `}</style>
    </div>
  );
}
