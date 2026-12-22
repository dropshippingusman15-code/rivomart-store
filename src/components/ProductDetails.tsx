"use client";

import { useState, useEffect } from "react";
import { Eye, Minus, Plus, ShoppingCart, Star } from "lucide-react";
import CODForm from "./CODForm";
import { createClient } from "@/utils/supabase/client";
import { brand } from "@/lib/brand";

interface Product {
  id: string;
  title: string;
  price: number;
  compare_at_price?: number;
  image_url?: string;
  slug?: string;
  description?: string;
  vendor?: string;
  product_type?: string;
}

interface ProductDetailsProps {
  product: Product;
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const [quantity, setQuantity] = useState(1);
  const [reviewCount, setReviewCount] = useState(0);

  // Scarcity & urgency states
  const [viewers, setViewers] = useState(7);
  const [boughtCount, setBoughtCount] = useState(15);
  const [boughtFlash, setBoughtFlash] = useState(false);
  const [stock, setStock] = useState(22);
  const [progressBarWidth, setProgressBarWidth] = useState(0);

  useEffect(() => {
    // 1. Generate stable bought count based on product ID hash
    let hash = 0;
    for (let i = 0; i < product.id.length; i++) {
      hash = product.id.charCodeAt(i) + ((hash << 5) - hash);
    }
    const stableBought = 10 + (Math.abs(hash) % 14); // 10 to 23
    setBoughtCount(stableBought);

    // 2. Load stock from localStorage
    const rawStocks = localStorage.getItem('rivomart_product_stocks');
    let stocks: Record<string, number> = {};
    try { stocks = rawStocks ? JSON.parse(rawStocks) : {}; } catch { }
    let currentStock = stocks[product.id];
    if (currentStock === undefined || currentStock < 20 || currentStock > 25) {
      const initialStock = 20 + (Math.abs(hash) % 6); // 20 to 25
      stocks[product.id] = initialStock;
      localStorage.setItem('rivomart_product_stocks', JSON.stringify(stocks));
      currentStock = initialStock;
    }
    setStock(currentStock);

    // 3. Animate progress bar fill after a small delay
    const targetPercent = 60 + (Math.abs(hash) % 16); // 60 to 75
    const animTimeout = setTimeout(() => {
      setProgressBarWidth(targetPercent);
    }, 150);

    // 4. Live viewers fluctuation (simulates live viewing activity)
    const initialViewers = 3 + (Math.abs(hash) % 7); // 3 to 9
    setViewers(initialViewers);

    const viewerInterval = setInterval(() => {
      setViewers((prev) => {
        const change = Math.random() > 0.5 ? 1 : -1;
        const next = prev + change;
        return Math.max(3, Math.min(9, next));
      });
    }, 5000);

    // 5. Bought count increment: Organic, non-linear timing based on time-of-day traffic simulation
    let boughtInterval: ReturnType<typeof setTimeout>;
    const scheduleBoughtIncrement = (isFirst: boolean) => {
      let delay = 0;

      if (isFirst) {
        // Initial wait for demo/test visibility (45 to 75 seconds)
        delay = 45000 + Math.random() * 30000;
      } else {
        const hour = new Date().getHours();
        
        if (hour >= 18 && hour <= 23) {
          // Peak hours (6 PM - 11 PM): Higher sales rate, rest 3 to 6 minutes
          delay = (180000 + Math.random() * 180000); 
        } else if (hour >= 0 && hour < 7) {
          // Late night / sleeping hours (12 AM - 7 AM): Extremely slow/no sales, rest 20 to 35 minutes
          delay = (1200000 + Math.random() * 900000);
        } else {
          // Standard daytime / working hours (7 AM - 6 PM): Regular sales rate, rest 6 to 12 minutes
          delay = (360000 + Math.random() * 360000);
        }
      }
      
      boughtInterval = setTimeout(() => {
        setBoughtFlash(true);
        setTimeout(() => setBoughtFlash(false), 700);
        setBoughtCount((prev) => Math.min(23, prev + 1));
        scheduleBoughtIncrement(false); // reschedule organically
      }, delay);
    };
    scheduleBoughtIncrement(true);

    return () => {
      clearTimeout(animTimeout);
      clearInterval(viewerInterval);
      clearTimeout(boughtInterval);
    };
  }, [product.id]);

  useEffect(() => {
    async function fetchReviewCount() {
      try {
        const supabase = createClient();
        const localReviewIds = typeof window !== 'undefined' ? (() => {
          try {
            const stored = localStorage.getItem("rivomart_submitted_reviews");
            return stored ? JSON.parse(stored) : [];
          } catch {
            return [];
          }
        })() : [];

        let query = supabase
          .from("reviews")
          .select("*", { count: "exact", head: true })
          .eq("product_id", product.id);

        if (localReviewIds.length > 0) {
          query = query.or(`status.eq.published,id.in.(${localReviewIds.map((id: string) => `"${id}"`).join(',')})`);
        } else {
          query = query.eq("status", "published");
        }

        const { count, error } = await query;

        if (!error && count !== null) {
          setReviewCount(count);
        }
      } catch (err) {
        console.error("Error fetching review count:", err);
      }
    }
    fetchReviewCount();

    // Fire TikTok Pixel ViewContent
    if (typeof window !== 'undefined' && (window as any).ttq) {
      (window as any).ttq.track('ViewContent', {
        contents: [{
          content_id: product.id,
          content_type: 'product',
          content_name: product.title
        }],
        value: product.price,
        currency: 'PKR'
      });
    }
  }, [product.id, product.title, product.price]);

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increaseQuantity = () => {
    setQuantity((prev) => prev + 1);
  };

  const totalPrice = product.price * quantity;
  const totalComparePrice = product.compare_at_price ? product.compare_at_price * quantity : null;
  const savePercentage = totalComparePrice
    ? Math.round(((totalComparePrice - totalPrice) / totalComparePrice) * 100)
    : 0;

  return (
    <div className="flex flex-col bg-white rounded-3xl border border-gray-100 p-4 sm:p-6 sm:p-8 shadow-sm">
      <span className="self-start bg-brand/10 text-brand text-sm sm:text-xl font-black uppercase tracking-wider px-2 py-1 sm:px-3 sm:py-1 rounded-full mb-3 sm:mb-4">
        🔥 Free Delivery & COD
      </span>

      <h1 className="text-[50px] font-normal text-[#1A1A1A] tracking-tight leading-[1.1] mb-2 sm:mb-3 font-montserrat">
        {product.title}
      </h1>

      {/* Star Rating */}
      <button
        type="button"
        onClick={() => {
          const reviewsSection = document.getElementById('reviews-section');
          if (reviewsSection) {
            reviewsSection.scrollIntoView({ behavior: 'smooth' });
          }
        }}
        className="flex items-center gap-1.5 mb-3 sm:mb-4 cursor-pointer hover:opacity-80 transition-opacity"
      >
        <div className="flex items-center gap-0.5 text-[#108474]">
          {[...Array(5)].map((_, starIndex) => (
            <Star
              key={starIndex}
              className="h-4 w-4 sm:h-5 sm:w-5 fill-current"
            />
          ))}
        </div>
        <span className="text-sm sm:text-base font-normal text-gray-600">{reviewCount} reviews</span>
      </button>

      {/* Price section */}
      <div className="flex items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6 pb-4 sm:pb-6 border-b border-gray-100">
        <div className="flex items-baseline gap-2.5 sm:gap-4 flex-wrap">
          <span className="text-2xl sm:text-[32px] font-normal text-[#1A1A1A] tracking-tight">
            Rs. {totalPrice.toLocaleString()}
          </span>
          {totalComparePrice && (
            <span className="text-base sm:text-lg text-gray-400 line-through font-medium">
              Rs. {totalComparePrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <div className="mb-8">
        <CODForm
          productTitle={product.title}
          productId={product.id.toString()}
          price={totalPrice}
          productImage={product.image_url}
          quantity={quantity}
          quantitySelector={
            <div className="pt-1">
              <label className="mb-2 block text-sm font-semibold text-[#1A1A1A]">
                Quantity
              </label>
              <div className="inline-flex h-12 items-center overflow-hidden rounded-md border border-gray-300 bg-white shadow-sm">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  className="flex h-full w-12 items-center justify-center border-r border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-[#1A1A1A] disabled:cursor-not-allowed disabled:text-gray-300"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="flex h-full min-w-14 items-center justify-center px-4 text-base font-medium tabular-nums text-[#1A1A1A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={increaseQuantity}
                  className="flex h-full w-12 items-center justify-center border-l border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-[#1A1A1A]"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          }
        />
      </div>

      {/* Scarcity & Conversion Widgets */}
      <div className="mb-8 rounded-2xl border border-[#FECDB6] bg-[#FFF8F5] p-4 shadow-sm sm:p-5">
        {/* Stock progress container */}
        <div>
          {/* Header row */}
          <div className="flex justify-between items-center mb-3 relative z-10">
            <span className="text-[#C2410C] font-extrabold text-sm sm:text-base flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-600"></span>
              </span>
              Only <span className="tabular-nums">{stock}</span> left in stock
            </span>
            <span className="bg-red-100 text-red-700 font-black text-xs px-2 py-0.5 rounded-full tabular-nums">
              {progressBarWidth}% sold
            </span>
          </div>

          {/* Progress bar track - thicker and glowing */}
          <div className="h-3 bg-[#FFE4D6] rounded-full w-full overflow-hidden relative z-10 shadow-inner">
            <div
              className="h-full rounded-full relative transition-all duration-[1400ms] ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                width: `${progressBarWidth}%`,
                background: `linear-gradient(90deg, ${brand.colorHover} 0%, ${brand.color} 100%)`,
              }}
            >
              {/* Shimmer sweep */}
              <span
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.35) 50%, transparent 100%)',
                  animation: 'shimmerBar 2s ease-in-out infinite',
                }}
              />
            </div>
          </div>

          {/* Micro label row */}
          <div className="hidden">
            <span className="text-[10px] text-gray-500 font-semibold">Hurry up!</span>
            <span className="text-[10px] text-gray-500 font-semibold">Selling fast 🔥</span>
          </div>

          {/* Bought today badge — flashes on increment */}
          <div
            className="text-[#6B21A8] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 mt-4 bg-white border border-[#E9D5FF] py-2 px-4 rounded-xl w-full relative z-10 shadow-sm"
            style={{
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              transform: boughtFlash ? 'scale(1.03)' : 'scale(1)',
              boxShadow: boughtFlash ? '0 0 0 3px rgba(139,92,246,0.24)' : '0 1px 3px rgba(0,0,0,0.08)',
            }}
          >
            <ShoppingCart
              className="h-4 w-4 flex-shrink-0"
              style={{
                transition: 'transform 0.3s ease',
                transform: boughtFlash ? 'scale(1.25) rotate(-10deg)' : 'scale(1)',
              }}
            />
            <span
              style={{
                display: 'none',
              }}
            >🛒</span>
            <span
              style={{
                display: 'inline-block',
                transition: 'all 0.3s ease',
                transform: boughtFlash ? 'translateY(-3px)' : 'translateY(0)',
                color: boughtFlash ? '#7C3AED' : '#6B21A8',
              }}
            >
              <span className="font-black tabular-nums">{boughtCount}</span> bought today
            </span>
            {boughtFlash && (
              <span className="text-[10px] font-black text-green-600 bg-green-50 border border-green-200 px-1.5 py-0.5 rounded-full animate-bounce">
                +1
              </span>
            )}
          </div>
        </div>

        {/* Live viewing container */}
        <div className="mt-3 bg-white border border-gray-200 rounded-xl p-3 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 flex-shrink-0 animate-pulse text-gray-500" />
            <span className="text-sm font-bold text-gray-700">
              <span className="text-[#1A1A1A] font-extrabold text-base transition-all duration-300 inline-block w-6 text-center tabular-nums">{viewers}</span>{' '}
              viewing now
            </span>
          </div>

          {/* Live Badge */}
          <div className="bg-brand-light border border-[#FFE0D3] text-brand text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-widest flex items-center gap-1.5 flex-shrink-0">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
            LIVE
          </div>
        </div>
      </div>

      {/* Shimmer keyframe injected inline */}
      <style>{`
        @keyframes shimmerBar {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
{/* 
      Delivery Estimates
      <div className="bg-[#f8f8f6] rounded-2xl p-5 border border-gray-100 mb-8">
        <h4 className="font-bold text-sm text-[#1A1A1A] mb-4 flex items-center gap-1.5">
          <span>🚚 Delivery Timelines</span>
        </h4>
        <div className="flex justify-between items-center text-[11px] sm:text-xs font-bold text-gray-500">
          <div className="text-center flex-1">
            <div className="w-7 h-7 rounded-full bg-brand text-white flex items-center justify-center mx-auto mb-2 text-xs font-black">1</div>
            <p className="text-gray-900 leading-none mb-1">Confirmed</p>
            <p className="text-gray-400 font-normal">Today</p>
          </div>
          <div className="flex-grow border-t-2 border-brand/20 mx-2"></div>
          <div className="text-center flex-1">
            <div className="w-7 h-7 rounded-full bg-brand/20 text-brand flex items-center justify-center mx-auto mb-2 text-xs font-black">2</div>
            <p className="text-gray-900 leading-none mb-1">Dispatched</p>
            <p className="text-brand font-normal">Tomorrow</p>
          </div>
          <div className="flex-grow border-t-2 border-gray-200 mx-2"></div>
          <div className="text-center flex-1">
            <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-400 flex items-center justify-center mx-auto mb-2 text-xs font-black">3</div>
            <p className="text-gray-400 leading-none mb-1">Delivered</p>
            <p className="text-gray-400 font-normal">3-5 Days</p>
          </div>
        </div>
      </div> */}

      {/* Description details */}
      <div className="prose max-w-none text-gray-600 text-sm">
        <h3 className="text-base font-black text-gray-900 uppercase tracking-wider mb-3">Product Description</h3>
        <div 
          className="leading-relaxed"
          dangerouslySetInnerHTML={{ __html: product.description || '' }}
        />
      </div>

      {/* Product Details Section */}
      <div className="hidden">
        <h3 className="text-base font-black text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
          <span>📦</span> Product Details
        </h3>
        <div className="space-y-2 text-sm text-gray-700">
          <p><span className="font-semibold">Vendor:</span> {product.vendor || brand.vendor}</p>
          <p><span className="font-semibold">Product Type:</span> {product.product_type || 'General'}</p>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="hidden">
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <span className="text-2xl">🚚</span>
          <p className="text-xs font-bold text-gray-900 mt-2">Free Shipping</p>
          <p className="text-[10px] text-gray-500">All over Pakistan</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <span className="text-2xl">💰</span>
          <p className="text-xs font-bold text-gray-900 mt-2">Refund Guarantee</p>
          <p className="text-[10px] text-gray-500">30-Day Money-Back</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <span className="text-2xl">🔒</span>
          <p className="text-xs font-bold text-gray-900 mt-2">Secure Checkout</p>
          <p className="text-[10px] text-gray-500">100% Secure</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 text-center">
          <span className="text-2xl">📦</span>
          <p className="text-xs font-bold text-gray-900 mt-2">Check Before Pay</p>
          <p className="text-[10px] text-gray-500">Open Parcel First</p>
        </div>
      </div>

      {/* View Reviews Button */}
      <div className="hidden">
        <button
          type="button"
          onClick={() => {
            const reviewsSection = document.getElementById('reviews-section');
            if (reviewsSection) {
              reviewsSection.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className="w-full h-12 rounded-xl border-2 border-brand bg-brand/5 text-brand font-bold text-lg hover:bg-brand hover:text-white transition-colors"
        >
          View Reviews
        </button>
      </div>

    </div>
  );
}
