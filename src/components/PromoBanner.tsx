"use client";

import Link from "next/link";
import { brand } from "@/lib/brand";

export default function PromoBanner() {
  return (
    <section className="relative overflow-hidden bg-[#1A1A1A] py-20">
      {/* Decorative orange circles */}
      <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-brand/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-brand/15 blur-3xl pointer-events-none" />

      {/* Diagonal stripe accent */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, ${brand.color} 0, ${brand.color} 1px, transparent 0, transparent 50%)`,
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
          {/* Left */}
          <div className="text-center lg:text-left">
            <span className="inline-block bg-brand text-white text-xs font-bold uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-5">
              🔥 Limited Time Deal
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-white leading-tight mb-4">
              Buy 2 Get 1{" "}
              <span className="text-brand">FREE</span>
            </h2>
            <p className="text-gray-300 text-lg max-w-md">
              Order any 2 products and get the 3rd absolutely free. Offer valid while stocks last.
            </p>
          </div>

          {/* Center - Stats */}
          <div className="flex gap-10">
            {[
              { val: "50K+", label: "Happy Customers" },
              { val: "4.9★", label: "Average Rating" },
              { val: "100%", label: "COD Available" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-black text-brand">{stat.val}</p>
                <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Right - CTA */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 text-center lg:text-right">
            <Link href="/catalog" className="btn-brand inline-block text-center text-sm px-8">
              Shop the Deal
            </Link>
            <Link href="/contact" className="inline-block border-2 border-white/30 text-white text-sm font-bold px-8 py-3 rounded hover:border-white hover:bg-white/5 transition-all">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
