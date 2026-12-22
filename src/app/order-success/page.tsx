"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, ShoppingBag, ArrowRight, Truck } from "lucide-react";
import confetti from "canvas-confetti";
import { createClient } from "@/utils/supabase/client";
import { brand, whatsappUrl } from "@/lib/brand";

import { Suspense } from "react";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState<string>("");
  const [shortOrderId, setShortOrderId] = useState<string>("");
  const [orderDetails, setOrderDetails] = useState<any>(null);

  const buildWhatsAppMessage = (details: any) => {
    return `السلام علیکم! میں اپنے آرڈر کی تصدیق کرنا چاہتا ہوں۔ 

*آرڈر کی تفصیلات (Order Details):*
- آرڈر نمبر (Order ID): #${details.shortId}
- پروڈکٹ (Product): ${details.productTitle}
- تعداد (Quantity): ${details.quantity}
- کل رقم (Total Price): Rs. ${details.totalAmount.toLocaleString()}

*کسٹمر کی تفصیلات (Customer Details):*
- نام (Name): ${details.name}
- فون نمبر (Phone): ${details.phone}
- پتہ (Address): ${details.address}, ${details.city}

برائے مہربانی میرا آرڈر کنفرم کر دیں۔ شکریہ!`;
  };

  const triggerWhatsAppRedirect = (id: string, details: any) => {
    const hasOpenedWhatsAppKey = `wa_opened_${id}`;
    if (typeof window !== "undefined" && !sessionStorage.getItem(hasOpenedWhatsAppKey)) {
      sessionStorage.setItem(hasOpenedWhatsAppKey, "true");
      const message = buildWhatsAppMessage(details);
      const url = whatsappUrl(message);
      
      // Delay 1.5 seconds so user can see success page, then redirect
      setTimeout(() => {
        const win = window.open(url, "_blank", "noopener,noreferrer");
        if (!win || win.closed || typeof win.closed === 'undefined') {
          window.location.href = url;
        }
      }, 1500);
    }
  };

  const handleWhatsAppManualClick = (details: any) => {
    const message = buildWhatsAppMessage(details);
    const url = whatsappUrl(message);
    window.open(url, "_blank", "noopener,noreferrer") || (window.location.href = url);
  };

  useEffect(() => {
    const id = searchParams.get("orderId");
    if (id) {
      setOrderId(id);

      const fetchOrderAndProductDetails = async () => {
        const supabase = createClient();

        // Fetch order details through the server route: orders have no
        // public SELECT policy under RLS.
        const orderResponse = await fetch(
          `/api/cod/recent-order?orderId=${encodeURIComponent(id)}`
        );
        const orderJson = await orderResponse.json().catch(() => null);
        const orderData = orderJson?.order;

        if (!orderResponse.ok || !orderData) {
          console.error("Error fetching order details:", orderJson);
          return;
        }

        const quantity = orderData.quantity || searchParams.get('quantity') || '1';
        const shortId = orderData.short_id;
        
        if (shortId) {
          setShortOrderId(shortId);
          saveOrderToHistory(shortId, String(quantity));
        }

        // Fetch product details if not already complete in URL
        let pTitle = searchParams.get('productTitle') || '';
        if (orderData.product_id) {
          const { data: prodData } = await supabase
            .from('products')
            .select('title')
            .eq('id', orderData.product_id)
            .single();
          if (prodData?.title) {
            pTitle = prodData.title;
          }
        }

        const details = {
          shortId: shortId || "",
          name: orderData.name || "",
          phone: orderData.phone || "",
          address: orderData.address || "",
          city: orderData.city || "",
          totalAmount: orderData.total_amount || 0,
          quantity: Number(quantity),
          productTitle: pTitle || "Product",
        };

        setOrderDetails(details);

        // Auto open WhatsApp
        triggerWhatsAppRedirect(id, details);
      };

      fetchOrderAndProductDetails();
    }

    // Fire TikTok Pixel Purchase
    const productId = searchParams.get("productId");
    const productTitle = searchParams.get("productTitle");
    const price = searchParams.get("price");

    if (id && productId && typeof window !== 'undefined' && (window as any).ttq) {
      (window as any).ttq.track('Purchase', {
        contents: [{
          content_id: productId,
          content_type: 'product',
          content_name: productTitle
        }],
        value: Number(price) || 0,
        currency: 'PKR'
      });
    }
  }, [searchParams]);

  const saveOrderToHistory = (displayId: string, qtyStr: string = '1') => {
    if (typeof window === 'undefined' || !displayId) return;
    if (UUID_PATTERN.test(displayId)) return;
    localStorage.setItem('lastTrackedOrderId', displayId);

    const productTitle = searchParams.get('productTitle') || '';
    const productImage = searchParams.get('productImage') || '';
    const price = searchParams.get('price') || '';
    const productId = searchParams.get('productId') || '';

    const raw = localStorage.getItem('rivomart_orders');
    let orders: { id: string; date: string; productTitle?: string; productImage?: string; price?: string; quantity?: string; productId?: string }[] = [];
    try { orders = raw ? JSON.parse(raw) : []; } catch { orders = []; }
    if (!orders.some((o) => o.id === displayId)) {
      orders.push({
        id: displayId,
        date: new Date().toISOString(),
        productTitle,
        productImage,
        price,
        quantity: qtyStr,
        productId,
      });
      localStorage.setItem('rivomart_orders', JSON.stringify(orders));

      // Decrement product stock to simulate live stock drop for this user
      if (productId) {
        try {
          const rawStocks = localStorage.getItem('rivomart_product_stocks');
          let stocks: Record<string, number> = {};
          try { stocks = rawStocks ? JSON.parse(rawStocks) : {}; } catch { }
          let currentStock = stocks[productId];
          const qtyNum = parseInt(qtyStr, 10) || 1;
          
          if (currentStock === undefined) {
            // Seed the initial stock deterministically from product ID
            let hash = 0;
            for (let i = 0; i < productId.length; i++) {
              hash = productId.charCodeAt(i) + ((hash << 5) - hash);
            }
            currentStock = 5 + (Math.abs(hash) % 5); // 5 to 9
          }
          
          stocks[productId] = Math.max(1, currentStock - qtyNum);
          localStorage.setItem('rivomart_product_stocks', JSON.stringify(stocks));
        } catch (err) {
          console.error("Error decrementing stock on purchase:", err);
        }
      }
    }
  };

  useEffect(() => {
    // Large confetti burst animation
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = {
      startVelocity: 30,
      spread: 360,
      ticks: 60,
      zIndex: 0,
    };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      // Burst from left
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });

      // Burst from right
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);

    // Initial large burst
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: [brand.color, '#FFB400', '#00C853', '#2979FF', '#FF4081'],
    });

    confetti({
      particleCount: 100,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: [brand.color, '#FFB400', '#00C853', '#2979FF', '#FF4081'],
    });

    confetti({
      particleCount: 100,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: [brand.color, '#FFB400', '#00C853', '#2979FF', '#FF4081'],
    });

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#fcfcfa] min-h-screen py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl border border-gray-100 p-8 sm:p-12 shadow-sm text-center">
          {/* Success Icon */}
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 relative">
            <CheckCircle className="w-12 h-12 text-green-500" />
            {searchParams.get("updated") === "true" && (
              <span className="absolute -bottom-1 -right-1 bg-orange-500 text-white text-[10px] font-black px-2 py-1 rounded-full border-2 border-white shadow-sm animate-bounce">
                UPDATED
              </span>
            )}
          </div>

          {/* Success Message */}
          <h1 className="text-3xl sm:text-4xl font-black text-[#1A1A1A] mb-4">
            {searchParams.get("updated") === "true" ? "Address Updated!" : "Order Confirmed!"}
          </h1>
          <p className="text-gray-600 text-lg mb-8">
            {searchParams.get("updated") === "true"
              ? "Your shipping address has been successfully updated! We will contact you shortly on WhatsApp to confirm."
              : "Thank you for your order. We will contact you shortly to confirm your delivery details."
            }
          </p>

          {/* Order ID */}
          {orderId && (
            <div className="bg-gray-50 rounded-2xl p-6 mb-8">
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Short Order ID
              </p>
              <p className="text-2xl font-black text-[#1A1A1A] font-mono">
                {shortOrderId || "Preparing..."}
              </p>
            </div>
          )}

          {/* WhatsApp Confirmation Card */}
          {orderDetails && (
            <div className="bg-[#E8F8EF] border border-[#25D366]/30 rounded-2xl p-6 mb-8 text-center shadow-sm relative overflow-hidden transition-all duration-300">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#25D366]/5 rounded-full -mr-8 -mt-8 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-20 h-20 bg-[#25D366]/5 rounded-full -ml-8 -mb-8 pointer-events-none" />
              
              <h3 className="text-xl font-black text-[#128C7E] mb-2 flex items-center justify-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 32 32"
                  width="26"
                  height="26"
                  fill="#25D366"
                  className="animate-bounce"
                >
                  <path d="M16 2C8.28 2 2 8.28 2 16c0 2.48.68 4.8 1.84 6.8L2 30l7.38-1.82A13.93 13.93 0 0 0 16 30c7.72 0 14-6.28 14-14S23.72 2 16 2zm0 25.6c-2.22 0-4.3-.6-6.1-1.64l-.44-.26-4.38 1.08 1.1-4.26-.28-.46A11.58 11.58 0 0 1 4.4 16C4.4 9.6 9.6 4.4 16 4.4c6.4 0 11.6 5.2 11.6 11.6 0 6.4-5.2 11.6-11.6 11.6zm6.36-8.68c-.34-.18-2.02-1-2.34-1.1-.32-.12-.56-.18-.8.18s-.9 1.1-1.12 1.34c-.2.22-.42.26-.76.08-.34-.18-1.44-.52-2.74-1.66-1.02-.9-1.7-2-1.9-2.34-.2-.34-.02-.52.14-.7.16-.16.34-.4.52-.6.18-.22.22-.36.34-.6.12-.22.06-.42-.02-.6-.1-.18-.8-1.94-1.1-2.64-.28-.68-.58-.6-.8-.6h-.68c-.24 0-.62.08-.94.42-.32.34-1.22 1.18-1.22 2.88s1.24 3.34 1.42 3.56c.18.24 2.44 3.72 5.92 5.22.82.36 1.46.56 1.96.72.82.26 1.58.22 2.16.14.66-.1 2.02-.82 2.3-1.62.3-.8.3-1.48.2-1.62-.08-.16-.32-.24-.66-.42z" />
                </svg>
                Confirm Order on WhatsApp
              </h3>
              <p className="text-sm text-gray-700 mb-4 font-bold font-urdu text-center leading-relaxed" style={{ fontFamily: 'system-ui' }} dir="rtl">
                براہ کرم نیچے دیئے گئے بٹن پر کلک کر کے واٹس ایپ پر اپنے آرڈر کی تصدیق کریں۔
              </p>
              <button
                type="button"
                onClick={() => handleWhatsAppManualClick(orderDetails)}
                className="inline-flex items-center justify-center gap-3 w-full bg-[#25D366] text-white font-extrabold py-4 px-8 rounded-xl hover:bg-[#20ba5a] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-md text-lg animate-pulse"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 32 32"
                  width="24"
                  height="24"
                  fill="white"
                >
                  <path d="M16 2C8.28 2 2 8.28 2 16c0 2.48.68 4.8 1.84 6.8L2 30l7.38-1.82A13.93 13.93 0 0 0 16 30c7.72 0 14-6.28 14-14S23.72 2 16 2zm0 25.6c-2.22 0-4.3-.6-6.1-1.64l-.44-.26-4.38 1.08 1.1-4.26-.28-.46A11.58 11.58 0 0 1 4.4 16C4.4 9.6 9.6 4.4 16 4.4c6.4 0 11.6 5.2 11.6 11.6 0 6.4-5.2 11.6-11.6 11.6zm6.36-8.68c-.34-.18-2.02-1-2.34-1.1-.32-.12-.56-.18-.8.18s-.9 1.1-1.12 1.34c-.2.22-.42.26-.76.08-.34-.18-1.44-.52-2.74-1.66-1.02-.9-1.7-2-1.9-2.34-.2-.34-.02-.52.14-.7.16-.16.34-.4.52-.6.18-.22.22-.36.34-.6.12-.22.06-.42-.02-.6-.1-.18-.8-1.94-1.1-2.64-.28-.68-.58-.6-.8-.6h-.68c-.24 0-.62.08-.94.42-.32.34-1.22 1.18-1.22 2.88s1.24 3.34 1.42 3.56c.18.24 2.44 3.72 5.92 5.22.82.36 1.46.56 1.96.72.82.26 1.58.22 2.16.14.66-.1 2.02-.82 2.3-1.62.3-.8.3-1.48.2-1.62-.08-.16-.32-.24-.66-.42z" />
                </svg>
                Confirm Order / آرڈر کنفرم کریں
              </button>
              <p className="text-xs text-gray-500 mt-3 font-medium">
                WhatsApp will open automatically. If it doesn't open, please click the button above.
              </p>
            </div>
          )}

          {/* What's Next */}
          <div className="bg-accent text-white rounded-2xl p-6 sm:p-8 mb-8 relative overflow-hidden shadow-md">
            {/* Subtle background glow pattern */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-8 -mb-8 pointer-events-none" />

            <h3 className="text-xl font-bold mb-6 border-b border-white/10 pb-3 flex justify-between items-center flex-wrap gap-2">
              <span>What's Next?</span>
              <span className="text-base font-medium text-white/80" style={{ fontFamily: 'system-ui' }}>آگے کیا ہو گا؟</span>
            </h3>

            <div className="text-left space-y-4">
              {/* Step 1 */}
              <div className="flex items-start gap-4">
                <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-bold">1</span>
                </div>
                <div className="space-y-1 w-full">
                  <p className="text-sm font-semibold tracking-wide text-left">We will send you a WhatsApp message</p>
                  <p className="text-xs text-white/80 font-medium leading-relaxed text-right w-full block" dir="rtl" style={{ fontFamily: 'system-ui' }}>
                    ہم تصدیق کے لیے آپ کو واٹس ایپ (WhatsApp) پر پیغام بھیجیں گے۔
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-4 border-t border-white/10 pt-4">
                <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-bold">2</span>
                </div>
                <div className="space-y-1 w-full">
                  <p className="text-sm font-semibold tracking-wide text-left">Your order will be shipped within 4-5 days</p>
                  <p className="text-xs text-white/80 font-medium leading-relaxed text-right w-full block" dir="rtl" style={{ fontFamily: 'system-ui' }}>
                    آپ کا آرڈر 4 سے 5 دنوں کے اندر روانہ کر دیا جائے گا۔
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-4 border-t border-white/10 pt-4">
                <div className="w-7 h-7 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-sm font-bold">3</span>
                </div>
                <div className="space-y-1 w-full">
                  <p className="text-sm font-semibold tracking-wide text-left">Pay cash on delivery when you receive your parcel</p>
                  <p className="text-xs text-white/80 font-medium leading-relaxed text-right w-full block" dir="rtl" style={{ fontFamily: 'system-ui' }}>
                    پارسل موصول کرتے وقت نقد رقم ادا کریں (کیش آن ڈیلیوری)۔
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 mt-8">
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-brand text-white font-bold py-4 px-8 rounded-xl hover:bg-brand/90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-sm"
            >
              <ShoppingBag className="w-5 h-5" />
              Continue Shopping
            </Link>
            <Link
              href={shortOrderId ? `/track-order?order_id=${encodeURIComponent(shortOrderId)}` : "/track-order"}
              onClick={() => {
                if (typeof window !== 'undefined') {
                  if (shortOrderId) {
                    localStorage.setItem('lastTrackedOrderId', shortOrderId);
                  }
                }
              }}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-brand text-white font-bold py-4 px-8 rounded-xl hover:bg-brand/90 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-sm"
            >
              <Truck className="w-5 h-5" />
              Track Order
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto border-2 border-gray-200 text-[#1A1A1A] font-bold py-4 px-8 rounded-xl hover:border-brand hover:text-brand hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 bg-white shadow-sm"
            >
              <ArrowRight className="w-5 h-5" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fcfcfa] py-12" />}>
      <OrderSuccessContent />
    </Suspense>
  );
}
