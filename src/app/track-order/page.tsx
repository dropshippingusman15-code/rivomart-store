'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Package, Truck, MapPin, Clock, CheckCircle, AlertCircle, ClipboardCheck } from 'lucide-react';
import styles from './page.module.css';
import { brand } from '@/lib/brand';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [orderId, setOrderId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trackingData, setTrackingData] = useState<any>(null);
  const [productInfo, setProductInfo] = useState<{ id?: string; title: string; image: string; price: string; quantity?: string } | null>(null);

  useEffect(() => {
    const urlOrderId = searchParams.get('order_id');
    if (urlOrderId) {
      setOrderId(urlOrderId);
      fetchTrackingData(urlOrderId);
    } else {
      if (typeof window !== 'undefined') {
        const savedId = localStorage.getItem('lastTrackedOrderId');
        if (savedId) {
          setOrderId(savedId);
          fetchTrackingData(savedId);
        }
      }
    }
  }, [searchParams]);

  const fetchTrackingData = async (id: string) => {
    if (!id.trim()) {
      setError('Please enter a valid Short Order ID.');
      return;
    }

    if (UUID_PATTERN.test(id.trim())) {
      setError('Please use your Short Order ID, not the full order UUID.');
      return;
    }

    if (trackingData?.queryId === id) {
      return;
    }

    setLoading(true);
    setError(null);
    setTrackingData(null);
    setProductInfo(null);

    // Load product info immediately from localStorage history
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('rivomart_orders');
        if (raw) {
          const orders = JSON.parse(raw);
          const match = orders.find((o: any) => o.id.toUpperCase() === id.trim().toUpperCase());
          if (match?.productTitle) {
            setProductInfo({
              id: match.productId || '',
              title: match.productTitle,
              image: match.productImage || '',
              price: match.price || '',
              quantity: match.quantity || '1'
            });
          }
        }
      } catch (err) {
        console.error('Failed to load product info:', err);
      }
    }

    try {
      const response = await fetch(`/api/track-order?order_id=${encodeURIComponent(id)}`);
      const data = await response.json();

      // Load product info directly from database order object returned by API
      if (data.order) {
        setProductInfo({
          id: data.order.product?.id || '',
          title: data.order.product?.title || '',
          image: data.order.product?.image_url || '',
          price: String(data.order.total_amount || ''),
          quantity: data.order.quantity || '1'
        });
      }

      if (!response.ok || data.success === false) {
        if (data.error === 'Your order is under processing') {
          if (typeof window !== 'undefined') {
            localStorage.setItem('lastTrackedOrderId', id);
          }
          setTrackingData({
            courier_company: 'Pending Assignment',
            tracking_id: 'Will update soon',
            source: 'internal',
            isProcessingOnly: true,
            queryId: id
          });
          if (searchParams.get('order_id') !== id) {
            router.push(`/track-order?order_id=${encodeURIComponent(id)}`, { scroll: false });
          }
          return;
        }
        throw new Error(data.error || 'Failed to track order');
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('lastTrackedOrderId', id);
        
        // Backfill product info from localStorage if it wasn't already set from API (fallback)
        if (!data.order) {
          try {
            const raw = localStorage.getItem('rivomart_orders');
            if (raw) {
              const orders = JSON.parse(raw);
              const match = orders.find((o: any) => o.id.toUpperCase() === id.trim().toUpperCase());
              if (match?.productTitle) {
                setProductInfo({
                  id: match.productId || '',
                  title: match.productTitle,
                  image: match.productImage || '',
                  price: match.price || '',
                  quantity: match.quantity || '1'
                });
              }
            }
          } catch { }
        }
      }

      setTrackingData({ ...data, queryId: id });

      if (searchParams.get('order_id') !== id) {
        router.push(`/track-order?order_id=${encodeURIComponent(id)}`, { scroll: false });
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred while tracking the order.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTrackingData(orderId);
  };

  const renderTimeline = () => {
    if (!trackingData || (!trackingData.data && !trackingData.isProcessingOnly)) return null;

    let history: any[] = [];
    let currentStatus = '';

    if (trackingData.isProcessingOnly) {
      currentStatus = 'Processing';
      history = [
        {
          date_time: 'Recently',
          status: 'Order Confirmed & Processing',
          status_reason: 'Your order has been confirmed and is currently being prepared and packed in our warehouse. A tracking number will be assigned shortly.'
        }
      ];
    } else if (trackingData.source === 'internal') {
      history = trackingData.data?.tracking_history || [];
      currentStatus = history[0]?.status || 'Unknown';
    } else if (trackingData.source === 'trax') {
      const details = trackingData.data.details;
      if (details) {
        const trackingNum = Object.keys(details)[0];
        if (trackingNum && details[trackingNum].tracking_history) {
          history = details[trackingNum].tracking_history;
          currentStatus = history[0]?.status || 'Unknown';
        }
      }
    } else if (trackingData.source === 'postex') {
      const dist = trackingData.data.dist;
      if (dist && dist.transactionStatusHistory) {
        history = dist.transactionStatusHistory;
        currentStatus = history[0]?.transactionStatusMessage || 'Unknown';
      }
    }

    const getStatusClass = (status: string) => {
      const s = status.toLowerCase();
      if (s.includes('delivered')) return styles.statusDelivered;
      if (s.includes('transit') || s.includes('out for delivery') || s.includes('departed'))
        return styles.statusTransit;
      return styles.statusPending;
    };

    const getStatusIcon = (status: string) => {
      const s = status.toLowerCase();
      if (s.includes('delivered')) return <CheckCircle size={12} />;
      if (s.includes('transit') || s.includes('out for delivery')) return <Truck size={12} />;
      return <Package size={12} />;
    };

    const getActiveStepIndex = (status: string) => {
      const s = status.toLowerCase();
      if (s.includes('delivered')) return 3;
      if (
        s.includes('transit') ||
        s.includes('out for delivery') ||
        s.includes('departed') ||
        s.includes('shipped') ||
        s.includes('shipping') ||
        s.includes('dispatched')
      ) {
        return 2;
      }
      if (
        s.includes('picked') ||
        s.includes('ready') ||
        s.includes('processing') ||
        s.includes('packing')
      ) {
        return 1;
      }
      return 0;
    };

    const getFriendlyStatusMessage = (stepIndex: number) => {
      switch (stepIndex) {
        case 0:
          return 'Your order is confirmed';
        case 1:
          return 'Your order is under processing';
        case 2:
          return 'Your order is in transit (shipping)';
        case 3:
          return 'Your order has been delivered';
        default:
          return 'Your order is under processing';
      }
    };

    if (history.length === 0) {
      return (
        <div className={styles.emptyState}>
          <Package size={48} strokeWidth={1.5} />
          <p>No tracking history available for this order yet.<br />Check back soon.</p>
        </div>
      );
    }

    const activeStep = getActiveStepIndex(currentStatus);
    const steps = [
      {
        label: 'Confirmed',
        desc: 'Order placed',
        icon: () => (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>
        )
      },
      {
        label: 'Processing',
        desc: 'In preparation',
        icon: () => (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
        )
      },
      {
        label: 'In Transit',
        desc: 'Out for delivery',
        icon: () => (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13" rx="2" ry="2" />
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
        )
      },
      {
        label: 'Delivered',
        desc: 'Package arrived',
        icon: () => (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        )
      }
    ];

    return (
      <div className={styles.resultContainer}>
        {/* Info Cards */}
        <div className={styles.infoGrid}>
          <div className={styles.infoCard}>
            <span className={styles.infoLabel}>Courier</span>
            <span className={styles.infoValue}>{trackingData.courier_company}</span>
          </div>
          <div className={styles.infoCard}>
            <span className={styles.infoLabel}>Tracking ID</span>
            <span className={styles.infoValue} style={{ fontSize: '0.95rem', letterSpacing: '0.04em' }}>
              {trackingData.tracking_id}
            </span>
          </div>
          <div className={styles.infoCard}>
            <span className={styles.infoLabel}>Current Status</span>
            <span className={`${styles.statusBadge} ${getStatusClass(currentStatus)}`}>
              {getStatusIcon(currentStatus)}
              {currentStatus}
            </span>
          </div>
        </div>

        {/* Dynamic Friendly Status Banner */}
        <div className={styles.statusBanner}>
          <p className={styles.statusBannerText}>
            {getFriendlyStatusMessage(activeStep)}
          </p>
        </div>

        {/* Progress Tracker */}
        <div className={styles.trackerWrapper}>
          <div className={styles.progressContainer}>
            <div className={styles.progressBarTrack}>
              <div
                className={styles.progressBarFill}
                style={{ width: `${(activeStep / (steps.length - 1)) * 100}%` }}
              >
                {activeStep > 0 && activeStep < 3 && (
                  <div className={styles.progressBarFillTip} />
                )}
              </div>
            </div>

            {steps.map((step, idx) => {
              const isCompleted = idx < activeStep;
              const isActive = idx === activeStep;

              let stepClass = '';
              if (isCompleted) stepClass = styles.stepItemCompleted;
              else if (isActive) stepClass = styles.stepItemActive;
              else stepClass = styles.stepItemPending;

              let iconAnimClass = '';
              if (isActive) {
                if (idx === 0) iconAnimClass = styles.animateConfirm;
                else if (idx === 1) iconAnimClass = styles.animateProcess;
                else if (idx === 2) iconAnimClass = styles.animateTransit;
                else if (idx === 3) iconAnimClass = styles.animateDelivered;
              }

              return (
                <div key={idx} className={`${styles.stepItem} ${stepClass}`}>
                  <div className={`${styles.stepIconNode} ${iconAnimClass}`}>
                    {step.icon()}
                  </div>
                  <span className={styles.stepLabel}>{step.label}</span>
                  <span className={styles.stepDesc}>{step.desc}</span>
                </div>
              );
            })}
          </div>
        </div>

        <hr className={styles.divider} />

        {/* Timeline */}
        <p className={styles.timelineHeading}>
          <Clock size={15} />
          Tracking History
        </p>

        <div className={styles.timeline}>
          {(trackingData.source === 'trax' || trackingData.source === 'internal') &&
            history.map((item: any, index: number) => (
              <div key={index} className={styles.timelineItem}>
                <div className={styles.timelineDot} />
                <div className={styles.timelineContent}>
                  <div className={styles.timelineDate}>
                    <Clock size={12} />
                    {item.date_time}
                  </div>
                  <div className={styles.timelineStatus}>{item.status}</div>
                  {item.status_reason && (
                    <div className={styles.timelineLocation}>
                      <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                      {item.status_reason}
                    </div>
                  )}
                </div>
              </div>
            ))}

          {trackingData.source === 'postex' &&
            history.map((item: any, index: number) => (
              <div key={index} className={styles.timelineItem}>
                <div className={styles.timelineDot} />
                <div className={styles.timelineContent}>
                  <div className={styles.timelineDate}>
                    <Clock size={12} />
                    {new Date(item.modifiedDatetime).toLocaleString()}
                  </div>
                  <div className={styles.timelineStatus}>{item.transactionStatusMessage}</div>
                </div>
              </div>
            ))}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.page}>
      {/* Hero Banner */}
      <div className={styles.hero}>
        <div className={styles.heroIcon}>
          <Truck size={34} color="white" />
        </div>
        <h1 className={styles.heroTitle}>Track Your Order</h1>
        <p className={styles.heroSubtitle}>
          Enter your Order ID below to get real-time delivery updates across Pakistan.
        </p>
      </div>

      {/* Main Card */}
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <label htmlFor="order-id-input" className={styles.searchLabel}>
            Short Order ID
          </label>
          <form onSubmit={handleSubmit} className={styles.searchForm}>
            <div className={styles.inputWrap}>
              <input
                id="order-id-input"
                type="text"
                className={styles.searchInput}
                placeholder="e.g. A1B2C3"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                disabled={loading}
                autoComplete="off"
                spellCheck={false}
              />
              <Search size={18} className={styles.inputIcon} />
            </div>
            <button
              type="submit"
              className={styles.searchButton}
              disabled={loading || !orderId.trim()}
            >
              {loading ? 'Tracking…' : 'Track Order'}
            </button>
          </form>

          {/* Error */}
          {error && (
            <div className={styles.error}>
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {/* ── Ordered Product Mini-Card ── */}
          {productInfo && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', background: '#fff8f5', border: '1px solid #ffe0d3', borderRadius: 14, padding: '0.85rem 1rem', marginTop: '1.25rem', marginBottom: '1rem' }}>
              {productInfo.id ? (
                <Link href={`/product/${productInfo.id}`} style={{ display: 'block', width: 52, height: 52, borderRadius: 10, background: '#f3f4f6', border: '1px solid #e5e7eb', flexShrink: 0, overflow: 'hidden' }}>
                  {productInfo.image ? (
                    <img src={productInfo.image} alt={productInfo.title} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.2s' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Package size={20} color="#9ca3af" />
                    </div>
                  )}
                </Link>
              ) : (
                <div style={{ width: 52, height: 52, borderRadius: 10, background: '#f3f4f6', border: '1px solid #e5e7eb', flexShrink: 0, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {productInfo.image ? (
                    <img src={productInfo.image} alt={productInfo.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <Package size={20} color="#9ca3af" />
                  )}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                {productInfo.id ? (
                  <Link href={`/product/${productInfo.id}`} style={{ textDecoration: 'none' }}>
                    <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#111827', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', transition: 'color 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.color = brand.color} onMouseLeave={(e) => e.currentTarget.style.color = '#111827'}>
                      {productInfo.title}
                    </p>
                  </Link>
                ) : (
                  <p style={{ fontSize: '0.82rem', fontWeight: 700, color: '#111827', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {productInfo.title}
                  </p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.1rem' }}>
                  {productInfo.price && (
                    <p style={{ fontSize: '0.75rem', color: brand.color, fontWeight: 700, margin: 0 }}>
                      Rs. {Number(productInfo.price).toLocaleString()}
                    </p>
                  )}
                  <span style={{ fontSize: '0.65rem', color: '#6b7280', background: '#f3f4f6', padding: '0.05rem 0.3rem', borderRadius: 4, fontWeight: 600 }}>
                    Qty: {productInfo.quantity || 1}
                  </span>
                </div>
              </div>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', flexShrink: 0 }}>Your Order</span>
            </div>
          )}

          {/* Loader */}
          {loading && (
            <div className={styles.loader}>
              <div className={styles.loaderRing} />
              <span className={styles.loaderText}>Fetching live tracking data…</span>
            </div>
          )}

          {/* Result */}
          {!loading && !error && trackingData && renderTimeline()}
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '60vh',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              border: '4px solid rgba(99,102,241,0.15)',
              borderTopColor: '#6366f1',
              borderRadius: '50%',
              animation: 'spin 0.9s linear infinite',
            }}
          />
          <p style={{ color: '#9ca3af', fontWeight: 600, fontSize: '0.9rem' }}>Loading…</p>
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
