"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, Package } from "lucide-react";
import { brand } from "@/lib/brand";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getShortOrderIds(value: unknown) {
  if (!Array.isArray(value)) return [];

  const ids = value
    .map((order) => (typeof order?.id === "string" ? order.id.trim().toUpperCase() : ""))
    .filter((id) => id && !UUID_PATTERN.test(id));

  return Array.from(new Set(ids));
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orderCount, setOrderCount] = useState(0);

  useEffect(() => {
    const read = () => {
      try {
        const raw = localStorage.getItem("rivomart_orders");
        const arr = raw ? JSON.parse(raw) : [];
        setOrderCount(getShortOrderIds(arr).length);
      } catch {
        setOrderCount(0);
      }
    };
    read();
    // Re-read when tab regains focus (user returns from order-success)
    window.addEventListener("focus", read);
    window.addEventListener("storage", read);
    window.addEventListener("rivomart_orders_changed", read);
    return () => {
      window.removeEventListener("focus", read);
      window.removeEventListener("storage", read);
      window.removeEventListener("rivomart_orders_changed", read);
    };
  }, []);

  return (
    <>
      <header className="relative z-50 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
          <div className="relative flex items-center justify-center">
            {/* Mobile menu toggle */}
            <button
              className="absolute left-0 p-2 text-[#282433] hover:text-brand md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* My Orders icon — mobile only */}
            <Link
              href="/my-orders"
              className="absolute right-0 p-2 md:hidden text-[#282433] hover:text-brand flex items-center"
              aria-label="My Orders"
            >
              <span className="relative">
                <Package className="w-5 h-5" />
                {orderCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      background: brand.color,
                      color: "white",
                      borderRadius: "999px",
                      fontSize: "0.6rem",
                      fontWeight: 800,
                      lineHeight: 1,
                      padding: "2px 5px",
                      minWidth: 16,
                      textAlign: "center",
                    }}
                  >
                    {orderCount}
                  </span>
                )}
              </span>
            </Link>

            <Link href="/" className="flex flex-col items-center">
              <img
                src="/Images/logo.svg"
                alt={`${brand.name} Logo`}
                className="h-6 sm:h-6 md:h-10 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="mt-8 hidden items-center justify-center gap-8 text-[22px] font-medium tracking-[0.04em] text-[#696575] md:flex">
            <Link href="/" className="border-b-2 border-[#282433] pb-0.5 text-[#282433]">
              Home
            </Link>
            <Link href="/catalog">Catalog</Link>
            <Link href="/contact">Contact Us</Link>

            {/* My Orders with badge */}
            <Link
              href="/my-orders"
              className="relative flex items-center gap-2 hover:text-brand transition-colors"
            >
              <Package className="w-5 h-5" />
              My Orders
              {orderCount > 0 && (
                <span
                  style={{
                    background: brand.color,
                    color: "white",
                    borderRadius: "999px",
                    fontSize: "0.65rem",
                    fontWeight: 800,
                    lineHeight: 1,
                    padding: "2px 7px",
                    minWidth: 20,
                    textAlign: "center",
                    display: "inline-block",
                  }}
                >
                  {orderCount}
                </span>
              )}
            </Link>
          </nav>
        </div>

        {/* Mobile menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 border-t border-gray-100 ${
            mobileOpen ? "max-h-64" : "max-h-0"
          }`}
        >
          <nav className="space-y-1 bg-white px-4 py-4">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm font-semibold text-[#282433] hover:bg-gray-50 hover:text-brand"
            >
              Home
            </Link>
            <Link
              href="/catalog"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm font-semibold text-[#282433] hover:bg-gray-50 hover:text-brand"
            >
              Catalog
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 text-sm font-semibold text-[#282433] hover:bg-gray-50 hover:text-brand"
            >
              Contact Us
            </Link>
            <Link
              href="/my-orders"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-brand hover:bg-orange-50"
            >
              <Package className="w-4 h-4" />
              My Orders
              {orderCount > 0 && (
                <span
                  style={{
                    background: brand.color,
                    color: "white",
                    borderRadius: "999px",
                    fontSize: "0.6rem",
                    fontWeight: 800,
                    padding: "2px 6px",
                  }}
                >
                  {orderCount}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
