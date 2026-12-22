"use client";

import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { UserCircle, Phone, MapPin, Building2, Landmark, RefreshCw, PlusCircle, CheckCircle2 } from "lucide-react";
import { getOrCreateSessionId, getCookie } from "@/utils/session";
import { citySuggestions, type CitySuggestion } from "@/utils/cities";

async function hashData(data: string) {
  const encoder = new TextEncoder();
  const dataBuf = encoder.encode(data);
  const hashBuf = await crypto.subtle.digest("SHA-256", dataBuf);
  const hashArray = Array.from(new Uint8Array(hashBuf));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

interface RecentOrder {
  id: string;
  short_id?: string;
  name?: string;
  phone?: string;
  address?: string;
  landmark?: string;
  city?: string;
  status: string;
  product_id: string;
  customer_id?: string;
  total_amount: number;
  productTitle?: string;
  productImage?: string;
  quantity?: string;
  courier_company?: string | null;
  shipping_amount?: number;
}

export default function CODForm({
  productTitle,
  price,
  productId,
  productImage,
  quantity = 1,
  quantitySelector,
}: {
  productTitle: string;
  price: number;
  productId?: string;
  productImage?: string;
  quantity?: number;
  quantitySelector?: ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState<string>("");
  const [checkoutInitiated, setCheckoutInitiated] = useState(false);

  // Dynamic toast state
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
    visible: boolean;
  } | null>(null);

  const triggerToast = (message: string, type: "success" | "error") => {
    setToast({ message, type, visible: true });
  };

  useEffect(() => {
    if (!toast || !toast.visible) return;
    const hideTimeout = setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, visible: false } : null));
    }, 3200);
    return () => clearTimeout(hideTimeout);
  }, [toast]);

  // --- Autocomplete & Dynamic Shipping States ---
  const [courierCompany, setCourierCompany] = useState<string | null>(null);
  const [shippingAmount, setShippingAmount] = useState<number>(0);
  const [citySearchQuery, setCitySearchQuery] = useState("");
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [filteredCities, setFilteredCities] = useState<CitySuggestion[]>([]);
  const [highlightedCityIndex, setHighlightedCityIndex] = useState(-1);

  // Controlled fields state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");

  // ─── Server-proxied helpers (no Supabase URL in browser) ───────────────────

  const saveCheckoutLead = async (validationErrorsList: string[] = []) => {
    if (!productId || !sessionId) return;
    try {
      const currentErrors: string[] = [...validationErrorsList];

      const cleanPhone = phone.replace(/[\s\-\(\)\+]/g, "");
      const isPhoneValid =
        phone === "" ||
        (cleanPhone.startsWith("03") &&
          cleanPhone.length === 11 &&
          /^\d+$/.test(cleanPhone)) ||
        (cleanPhone.startsWith("923") &&
          cleanPhone.length === 12 &&
          /^\d+$/.test(cleanPhone));

      if (phone !== "" && !isPhoneValid) currentErrors.push("phone_invalid");
      if (name.trim() === "" && validationErrorsList.length > 0)
        currentErrors.push("name_missing");
      if (phone.trim() === "" && validationErrorsList.length > 0)
        currentErrors.push("phone_missing");
      if (address.trim() === "" && validationErrorsList.length > 0)
        currentErrors.push("address_missing");
      if (city.trim() === "" && validationErrorsList.length > 0)
        currentErrors.push("city_missing");
      await fetch("/api/cod/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          product_id: productId,
          name: name.trim() || null,
          phone: phone.trim() || null,
          address: address.trim() || null,
          landmark: landmark.trim() || null,
          city: city.trim() || null,
          courier_company: courierCompany || null,
          shipping_amount: shippingAmount,
          quantity,
          validation_errors: currentErrors.length > 0 ? currentErrors : null,
        }),
      });
    } catch (err) {
      console.error("Error saving checkout lead draft:", err);
    }
  };

  const deleteCheckoutLead = async () => {
    if (!productId || !sessionId) return;
    try {
      await fetch("/api/cod/lead", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, product_id: productId }),
      });
    } catch (err) {
      console.error("Error deleting checkout lead:", err);
    }
  };

  // --- Address Update & Prevention State ---
  const [mode, setMode] = useState<"new" | "update">("new");
  const [recentOrder, setRecentOrder] = useState<RecentOrder | null>(null);

  // Cached user draft for "New Order" mode
  const [newDraft, setNewDraft] = useState({
    name: "",
    phone: "",
    address: "",
    landmark: "",
    city: "",
  });

  useEffect(() => {
    const id = getOrCreateSessionId();
    setSessionId(id);

    // Check for a recent order in localStorage (placed in last 24 hours)
    const checkRecentOrder = async () => {
      try {
        const raw = localStorage.getItem("rivomart_orders");
        if (!raw) return;

        const orders = JSON.parse(raw);
        if (!Array.isArray(orders) || orders.length === 0) return;

        const latestMatch = orders[orders.length - 1];
        if (!latestMatch || !latestMatch.id) return;

        const orderDate = new Date(latestMatch.date);
        const hoursDiff =
          (Date.now() - orderDate.getTime()) / (1000 * 60 * 60);

        if (hoursDiff < 24) {
          const res = await fetch(
            `/api/cod/recent-order?orderId=${encodeURIComponent(latestMatch.id)}&productId=${encodeURIComponent(productId || "")}`
          );

          if (!res.ok) return;

          const { order } = await res.json();
          if (!order || order.status !== "pending" || order.product_id !== productId) return;

          setRecentOrder({
            ...order,
            productTitle: latestMatch.productTitle || productTitle,
            productImage: latestMatch.productImage || productImage,
            quantity: latestMatch.quantity || String(quantity),
          });

          if (mode === "update") {
            const targetCity = order.city || "";
            setName(order.name || "");
            setPhone(order.phone || "");
            setAddress(order.address || "");
            setLandmark(order.landmark || "");
            setCity(targetCity);
            setCitySearchQuery(targetCity);
            setCourierCompany(null);
            setShippingAmount(0);
          }
        }
      } catch (err) {
        console.error("Error checking recent order:", err);
      }
    };

    checkRecentOrder();
  }, [productId, productTitle, productImage, quantity, mode]);

  const selectCity = (cityName: string) => {
    setCity(cityName);
    setCitySearchQuery(cityName);
    setCourierCompany(null);
    setError("");
    setShippingAmount(0);
    if (mode === "new") {
      setNewDraft((prev) => ({ ...prev, city: cityName }));
    }
  };

  const handleCityInputChange = (val: string) => {
    setCitySearchQuery(val);
    setCity(val);
    setError("");
    setShowCityDropdown(true);
    setHighlightedCityIndex(-1);

    setCourierCompany(null);
    setShippingAmount(0);

    if (mode === "new") {
      setNewDraft((prev) => ({ ...prev, city: val }));
    }

    if (val.trim() === "") {
      setFilteredCities([]);
      return;
    }

    const searchLower = val.toLowerCase();
    const matches = citySuggestions
      .filter((c) => c.name.toLowerCase().includes(searchLower))
      .slice(0, 15);

    setFilteredCities(matches);
  };

  const handleCityKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showCityDropdown || filteredCities.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedCityIndex((prev) =>
        prev < filteredCities.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedCityIndex((prev) =>
        prev > 0 ? prev - 1 : filteredCities.length - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const targetIndex = highlightedCityIndex >= 0 ? highlightedCityIndex : 0;
      const selected = filteredCities[targetIndex];
      if (selected) {
        selectCity(selected.name);
        setShowCityDropdown(false);
      }
    } else if (e.key === "Escape") {
      setShowCityDropdown(false);
    }
  };

  const handleCityBlur = () => {
    setTimeout(() => {
      setShowCityDropdown(false);
      saveCheckoutLead();
    }, 200);
  };

  const handleInputChange = (
    field: "name" | "phone" | "address" | "landmark",
    val: string
  ) => {
    if (mode === "new") {
      setNewDraft((prev) => ({ ...prev, [field]: val }));
    }
    if (field === "name") setName(val);
    else if (field === "phone") setPhone(val);
    else if (field === "address") setAddress(val);
    else if (field === "landmark") setLandmark(val);
  };

  const handleModeChange = (newMode: "new" | "update") => {
    setMode(newMode);
    setError("");

    let targetCity = "";
    if (newMode === "update" && recentOrder) {
      setName(recentOrder.name || "");
      setPhone(recentOrder.phone || "");
      setAddress(recentOrder.address || "");
      setLandmark(recentOrder.landmark || "");
      targetCity = recentOrder.city || "";
      setCity(targetCity);
      setCitySearchQuery(targetCity);
      setCourierCompany(null);
      setShippingAmount(0);
    } else {
      setName(newDraft.name);
      setPhone(newDraft.phone);
      setAddress(newDraft.address);
      setLandmark(newDraft.landmark);
      targetCity = newDraft.city;
      setCity(targetCity);
      setCitySearchQuery(targetCity);

      setCourierCompany(null);
      setShippingAmount(0);
    }
  };

  const handleFocus = () => {
    if (
      !checkoutInitiated &&
      typeof window !== "undefined" &&
      (window as any).ttq
    ) {
      setCheckoutInitiated(true);
      (window as any).ttq.track("InitiateCheckout", {
        contents: [
          {
            content_id: productId,
            content_type: "product",
            content_name: productTitle,
          },
        ],
        value: price,
        currency: "PKR",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const nameVal = name.trim();
    const phoneVal = phone.trim();
    const addressVal = address.trim();
    const landmarkVal = landmark.trim();
    const cityVal = city.trim();

    if (!nameVal || !phoneVal || !addressVal || !cityVal) {
      const missing: string[] = [];
      if (!nameVal) missing.push("name_missing");
      if (!phoneVal) missing.push("phone_missing");
      if (!addressVal) missing.push("address_missing");
      if (!cityVal) missing.push("city_missing");

      setError("Please fill in all required fields.");
      saveCheckoutLead(missing);
      setLoading(false);
      return;
    }

    // Address Word Count Validation (Must be at least 3 words)
    const addressWordsCount = addressVal.split(/\s+/).filter(Boolean).length;
    if (addressWordsCount < 3) {
      setError("براہ کرم اپنا مکمل پتہ درج کریں (کم از کم 3 الفاظ)۔ Please enter a complete address (minimum 3 words).");
      triggerToast(
        "⚠️ براہ مہربانی اپنا مکمل پتہ درج کریں۔ کم از کم 3 الفاظ لکھنا لازمی ہے!",
        "error"
      );
      saveCheckoutLead(["address_too_short"]);
      setLoading(false);
      return;
    }

    const submitCityName = cityVal;
    const submitCourierCompany = null;

    // Pakistani Mobile Number Validation
    const cleanPhone = phoneVal.replace(/[\s\-\(\)\+]/g, "");
    const isPakistaniPhone =
      (cleanPhone.startsWith("03") &&
        cleanPhone.length === 11 &&
        /^\d+$/.test(cleanPhone)) ||
      (cleanPhone.startsWith("923") &&
        cleanPhone.length === 12 &&
        /^\d+$/.test(cleanPhone));

    if (!isPakistaniPhone) {
      setError(
        "براہ مہربانی درست فون نمبر درج کریں۔ مثال: 03001234567 (Please enter a valid mobile number)"
      );
      triggerToast(
        "⚠️ براہ مہربانی درست موبائل نمبر درج کریں۔ مثال: 03001234567",
        "error"
      );
      saveCheckoutLead(["phone_invalid"]);
      setLoading(false);
      return;
    }

    triggerToast("✓ فون نمبر درست ہے! آرڈر پروسیس ہو رہا ہے...", "success");

    // ── UPDATE mode ──────────────────────────────────────────────────────────
    if (mode === "update" && recentOrder) {
      const res = await fetch("/api/cod/submit", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: recentOrder.id,
          customer_id: recentOrder.customer_id || null,
          name: nameVal,
          phone: phoneVal,
          address: addressVal,
          landmark: landmarkVal,
          city: submitCityName,
          courier_company: submitCourierCompany,
          shipping_amount: shippingAmount,
          previous_shipping_amount: recentOrder.shipping_amount || 0,
          previous_total_amount: recentOrder.total_amount,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || "Order update failed. Please try again.");
        setLoading(false);
        return;
      }

      // Sync localStorage timestamp
      try {
        const raw = localStorage.getItem("rivomart_orders");
        if (raw) {
          const orders = JSON.parse(raw);
          const updatedOrders = orders.map((o: any) => {
            if (o.id === (recentOrder.short_id || recentOrder.id)) {
              return { ...o, date: new Date().toISOString() };
            }
            return o;
          });
          localStorage.setItem("rivomart_orders", JSON.stringify(updatedOrders));
        }
      } catch (err) {
        console.error("LocalStorage sync error:", err);
      }

      router.push(
        `/order-success?orderId=${recentOrder.id}&price=${result.totalAmount}&productId=${recentOrder.product_id}&productTitle=${encodeURIComponent(recentOrder.productTitle || productTitle)}&productImage=${encodeURIComponent(recentOrder.productImage || productImage || "")}&quantity=${recentOrder.quantity || quantity}&updated=true`
      );
      setLoading(false);
      return;
    }

    // ── NEW ORDER mode ───────────────────────────────────────────────────────
    if (!productId) {
      setError("Product missing.");
      setLoading(false);
      return;
    }

    if (!sessionId) {
      setError("Session ID missing. Please refresh the page.");
      setLoading(false);
      return;
    }

    const campaignId =
      new URLSearchParams(window.location.search).get("utm_id") ||
      new URLSearchParams(window.location.search).get("tt_campaignid") ||
      new URLSearchParams(window.location.search).get("campaign_id") ||
      getCookie("qm_campaign_id") ||
      getCookie("rivomart_campaign_id") ||
      null;

    const res = await fetch("/api/cod/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: productId,
        session_id: sessionId,
        name: nameVal,
        phone: phoneVal,
        address: addressVal,
        landmark: landmarkVal,
        city: submitCityName,
        quantity,
        courier_company: submitCourierCompany,
        campaign_id: campaignId,
      }),
    });

    const result = await res.json();

    if (!res.ok || !result.orderId) {
      setError(result.error || "Order failed. Please try again.");
      setLoading(false);
      return;
    }

    const confirmedTotal = result.totalAmount ?? price + shippingAmount;

    // TikTok tracking
    if (typeof window !== "undefined" && (window as any).ttq) {
      try {
        const hashedPhone = await hashData(phoneVal);
        (window as any).ttq.identify({ phone_number: hashedPhone });
        (window as any).ttq.track("PlaceAnOrder", {
          contents: [
            {
              content_id: productId,
              content_type: "product",
              content_name: productTitle,
            },
          ],
          value: confirmedTotal,
          currency: "PKR",
        });
      } catch (err) {
        console.error("TikTok tracking error:", err);
      }
    }

    // Delete lead record, save to localStorage, then redirect
    await deleteCheckoutLead();

    if (result.shortId) {
      try {
        const existingRaw = localStorage.getItem("rivomart_orders");
        const existingOrders = existingRaw ? JSON.parse(existingRaw) : [];
        existingOrders.push({
          id: result.shortId,
          date: new Date().toISOString(),
          productTitle,
          productImage,
          quantity,
        });
        localStorage.setItem("rivomart_orders", JSON.stringify(existingOrders));
        localStorage.setItem("lastTrackedOrderId", result.shortId);
      } catch (err) {
        console.error("LocalStorage write error:", err);
      }
    }

    router.push(
      `/order-success?orderId=${result.orderId}&price=${confirmedTotal}&productId=${productId}&productTitle=${encodeURIComponent(productTitle)}&productImage=${encodeURIComponent(productImage || "")}&quantity=${quantity}`
    );
    setLoading(false);
  };

  const cleanPhoneInput = phone.replace(/[\s\-\(\)\+]/g, "");
  const isPhoneValid =
    phone === "" ||
    (cleanPhoneInput.startsWith("03") &&
      cleanPhoneInput.length === 11 &&
      /^\d+$/.test(cleanPhoneInput)) ||
    (cleanPhoneInput.startsWith("923") &&
      cleanPhoneInput.length === 12 &&
      /^\d+$/.test(cleanPhoneInput));
  // In update mode: show original order quantity & price, not the current selector value
  const displayQuantity = mode === "update" && recentOrder?.quantity
    ? parseInt(recentOrder.quantity, 10) || quantity
    : quantity;
  // The `price` prop already reflects currentQuantity * unitPrice from ProductDetails.
  // Re-derive unit price and multiply by displayQuantity for update mode.
  const unitPrice = quantity > 0 ? price / quantity : price;
  const displaySubtotal = mode === "update" ? unitPrice * displayQuantity : price;

  return (
    <div className="max-w-md mx-auto space-y-4">
      {/* Trust Badge */}
      <div className="bg-accent text-white p-4 rounded-xl text-center font-bold text-lg">
        آپ قیمت ادا کرنے سے پہلے اپنا پارسل کھول کر چیک کر سکتے ہیں
      </div>

      {/* Delivery Time Badge */}
      <div className="bg-accent text-white p-4 rounded-xl text-center font-bold text-lg">
        ڈیلیوری کم از کم 3-4 دن میں ملے گی
      </div>

      {quantitySelector}

      {/* --- Recent Order Detection Box --- */}
      {recentOrder && (
        <div
          className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-orange-200 rounded-2xl p-5 shadow-sm relative overflow-hidden transition-all duration-300"
          dir="rtl"
        >
          <div className="absolute top-0 left-0 w-24 h-24 bg-orange-100/30 rounded-full -ml-8 -mt-8 pointer-events-none" />

          <h3 className="text-accent font-extrabold text-base flex items-center gap-2 mb-3 text-right">
            <span className="flex h-3 w-3 relative flex-shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
            </span>
            آپ کا ایک آرڈر پہلے ہی بک ہو چکا ہے!
          </h3>

          <div className="flex items-center gap-2 mb-3 text-right">
            <span className="text-xs text-gray-600 font-bold">
              آرڈر نمبر (Order ID):
            </span>
            <a
              href={`/track-order?order_id=${recentOrder.short_id || recentOrder.id.slice(0, 6)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-accent text-white px-2.5 py-0.5 rounded-lg text-xs font-mono font-black hover:bg-[#1e1c4d] transition-colors cursor-pointer"
              dir="ltr"
            >
              #{recentOrder.short_id || recentOrder.id.slice(0, 6)}
            </a>
          </div>

          <p className="text-sm text-gray-700 mb-4 leading-relaxed text-right">
            اگر آپ نے اپنا{" "}
            <strong>ایڈریس (پتہ) یا فون نمبر تبدیل کرنا ہے</strong> تو نیچے
            دیئے گئے بٹن پر کلک کریں:
          </p>

          <div className="grid grid-cols-2 gap-3" dir="ltr">
            <button
              type="button"
              onClick={() => handleModeChange("update")}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 ${
                mode === "update"
                  ? "border-orange-500 bg-orange-500 text-white shadow-md scale-[1.02]"
                  : "border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50/50"
              }`}
            >
              <RefreshCw
                className={`h-5 w-5 mb-1.5 ${mode === "update" ? "animate-spin" : ""}`}
              />
              <span className="font-extrabold text-xs">ایڈریس تبدیل کریں</span>
              <span className="text-[9px] opacity-80 mt-0.5 font-medium">
                Update Address
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleModeChange("new")}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 ${
                mode === "new"
                  ? "border-accent bg-accent text-white shadow-md scale-[1.02]"
                  : "border-gray-200 bg-white text-gray-700 hover:border-indigo-200 hover:bg-indigo-50/30"
              }`}
            >
              <PlusCircle className="h-5 w-5 mb-1.5" />
              <span className="font-extrabold text-xs font-urdu">
                نیا آرڈر دیں
              </span>
              <span className="text-[9px] opacity-80 mt-0.5 font-medium">
                Place New Order
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Product Summary Section */}
      <div className="border border-gray-300 rounded-xl p-4 bg-white shadow-sm">
        <div className="border-t pt-3 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Quantity</span>
            <span className="font-semibold bg-gray-100 px-2 py-0.5 rounded-lg text-accent font-black">
              × {displayQuantity}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Sub total</span>
            <span className="font-semibold">Rs. {displaySubtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Shipping</span>
            {shippingAmount > 0 ? (
              <span className="bg-[#FFF0EB] border border-[#FFE0D3] text-brand font-black text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                Rs. {shippingAmount} ({courierCompany})
              </span>
            ) : (
              <span className="font-extrabold text-emerald-600">Free</span>
            )}
          </div>
          <div className="flex justify-between pt-2 border-t font-bold text-base">
            <span>Total</span>
            <span className="text-accent font-black">
              Rs. {(displaySubtotal + shippingAmount).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Order Form */}
      <form
        onSubmit={handleSubmit}
        onFocus={handleFocus}
        className="border border-gray-300 p-4 rounded-xl bg-white shadow-sm space-y-4"
      >
        {mode === "update" && (
          <div
            className="bg-orange-50 text-orange-800 p-3 rounded-lg border border-orange-200 text-xs font-semibold flex items-center gap-2"
            dir="rtl"
          >
            <CheckCircle2 className="h-4 w-4 text-orange-600 flex-shrink-0" />
            <span className="text-right">
              آپ اپنے آرڈر{" "}
              <strong
                className="bg-orange-100 px-1.5 py-0.5 rounded font-mono font-bold text-orange-900"
                dir="ltr"
              >
                #{recentOrder?.short_id || recentOrder?.id.slice(0, 6)}
              </strong>{" "}
              کا ایڈریس تبدیل کر رہے ہیں۔
            </span>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Full name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              required
              name="name"
              value={name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              onBlur={() => saveCheckoutLead()}
              placeholder="اپنا پورا نام"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Phone number <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Phone
              className={`absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors ${
                !isPhoneValid ? "text-red-500" : "text-gray-400"
              }`}
            />
            <input
              required
              type="tel"
              name="phone"
              value={phone}
              onChange={(e) => handleInputChange("phone", e.target.value)}
              onBlur={() => saveCheckoutLead()}
              placeholder="اپنا فون نمبر لکھیں جس پر آپ کال اٹھا سکتے ہیں"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 outline-none transition-all ${
                !isPhoneValid
                  ? "border-red-500 ring-2 ring-red-100 focus:ring-red-500"
                  : "border-gray-300 focus:ring-accent focus:border-transparent"
              }`}
            />
          </div>
          {!isPhoneValid && (
            <p
              className="text-red-600 text-xs font-bold mt-1.5 text-right leading-normal"
              dir="rtl"
            >
              ⚠️ براہ مہربانی درست فون نمبر درج کریں۔ مثال: 03001234567
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <MapPin className={`absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors ${
              address.trim() !== "" && address.trim().split(/\s+/).filter(Boolean).length < 3 ? "text-red-500" : "text-gray-400"
            }`} />
            <input
              required
              name="address"
              value={address}
              onChange={(e) => handleInputChange("address", e.target.value)}
              onBlur={() => saveCheckoutLead()}
              placeholder="اپنا مکمل پتہ لکھیں (مثال: مکان نمبر، گلی نمبر، محلہ)"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 outline-none transition-all ${
                address.trim() !== "" && address.trim().split(/\s+/).filter(Boolean).length < 3
                  ? "border-red-500 ring-2 ring-red-100 focus:ring-red-500"
                  : "border-gray-300 focus:ring-accent focus:border-transparent"
              }`}
            />
          </div>
          {address.trim() !== "" && address.trim().split(/\s+/).filter(Boolean).length < 3 && (
            <p
              className="text-red-600 text-xs font-bold mt-1.5 text-right leading-normal animate-pulse"
              dir="rtl"
            >
              ⚠️ براہ مہربانی اپنا مکمل پتہ درج کریں۔ کم از کم 3 الفاظ لکھنا لازمی ہے!
            </p>
          )}
        </div>

        <div className="hidden sm:block">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Nearby Landmark
          </label>
          <div className="relative">
            <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              name="landmark"
              value={landmark}
              onChange={(e) => handleInputChange("landmark", e.target.value)}
              onBlur={() => saveCheckoutLead()}
              placeholder="گھر کے قریب کوئی مشہور جگہ، اسکول، اسپتال، یا بینک وغیرہ"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
            />
          </div>
        </div>

        <div className="relative">
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            City <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 z-10" />
            <input
              required
              type="text"
              name="city"
              value={citySearchQuery}
              onChange={(e) => handleCityInputChange(e.target.value)}
              onFocus={() => {
                handleFocus();
                if (citySearchQuery.trim() !== "") {
                  setShowCityDropdown(true);
                  const searchLower = citySearchQuery.toLowerCase();
                  const matches = citySuggestions
                    .filter((c) => c.name.toLowerCase().includes(searchLower))
                    .slice(0, 15);
                  setFilteredCities(matches);
                }
              }}
              onBlur={handleCityBlur}
              onKeyDown={handleCityKeyDown}
              placeholder="اپنے شہر کا نام لکھیں (مثال: Lahore)"
              className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 outline-none transition-all border-gray-300 focus:ring-accent focus:border-transparent"
              autoComplete="new-password"
            />
          </div>

          {/* Autocomplete Dropdown */}
          {showCityDropdown && filteredCities.length > 0 && (
            <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-gray-50 focus:outline-none transition-all duration-200 ease-out">
              {filteredCities.map((item, idx) => {
                const isHighlighted = idx === highlightedCityIndex;
                return (
                  <div
                    key={item.id}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectCity(item.name);
                      setShowCityDropdown(false);
                    }}
                    onMouseEnter={() => setHighlightedCityIndex(idx)}
                    className={`flex items-center justify-between px-4 py-3 cursor-pointer text-sm font-semibold transition-colors ${
                      isHighlighted
                        ? "bg-indigo-50 text-indigo-900"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>{item.name}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Shipping note below input */}
          {courierCompany && false && city.trim() !== "" && (
            <div className="mt-2 flex items-center justify-between text-xs font-bold transition-all duration-300">
              {courierCompany ? (
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border w-full ${
                    courierCompany!.toLowerCase() === "leopard"
                      ? "bg-[#FFF0EB] border-[#FFE0D3] text-brand"
                      : "bg-emerald-50 border-emerald-200 text-emerald-700"
                  }`}
                >
                  <span>🚚</span>
                  <span>
                    Free shipping
                    {courierCompany!.toLowerCase() === "leopard"
                      ? ""
                      : " — Free Shipping."}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-600 w-full">
                  <span>🚚</span>
                  <span>Standard shipping options will be applied.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <p className="text-red-600 text-sm font-semibold">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white font-extrabold py-4 rounded-lg transition-all duration-300 shadow-md ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : mode === "update"
              ? "bg-orange-500 hover:bg-orange-600 hover:shadow-lg hover:scale-[1.01]"
              : "bg-brand hover:bg-brand-hover hover:shadow-lg hover:scale-[1.01]"
          }`}
        >
          {loading
            ? "Processing..."
            : mode === "update"
            ? `UPDATE SHIPPING ADDRESS`
            : `Cash on Delivery - Rs. ${(displaySubtotal + shippingAmount).toLocaleString()}`}
        </button>
      </form>

      {/* Premium Dynamic Toast */}
      {toast && (
        <div
          className={`fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)] border backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            toast.visible
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 -translate-y-4 scale-95 pointer-events-none"
          } ${
            toast.type === "success"
              ? "bg-emerald-50/95 border-emerald-200 text-emerald-800"
              : "bg-red-50/95 border-red-200 text-red-800"
          }`}
          style={{ width: "max-content", maxWidth: "90vw" }}
        >
          {toast.type === "success" ? (
            <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white font-extrabold text-xs shrink-0">
              ✓
            </div>
          ) : (
            <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center text-white font-extrabold text-xs shrink-0">
              !
            </div>
          )}
          <span
            className="text-sm font-extrabold tracking-tight text-right font-sans"
            dir="rtl"
          >
            {toast.message}
          </span>
        </div>
      )}
    </div>
  );
}
