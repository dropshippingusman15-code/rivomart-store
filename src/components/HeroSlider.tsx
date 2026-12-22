"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, Truck } from "lucide-react";

const heroProducts = [
  {
    image: "https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel1.jpg?v=1778939898",
    label: "Daily Essentials",
    title: "Useful essentials for every home",
    tag: "Today's Pick",
  },
  {
    image: "https://cdn.shopify.com/s/files/1/0834/8011/7488/files/ChatGPTImageMay14_2026_10_54_35AM.png?v=1778738362",
    label: "Smart Accessories",
    title: "Smart accessories at low prices",
    tag: "Trending Now",
    scale: 1.35,
  },
  {
    image: "https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_15_40bf20e6f4174494128ba96197adbd3b_766bafa7-a496-4c66-a493-98d4da998e17.jpg?v=1779169207",
    label: "Personal Care",
    title: "Personal care products you need",
    tag: "Best Value",
  },
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);

  // Auto-play slider
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrent((previous) => (previous + 1) % heroProducts.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="relative overflow-hidden bg-[#f7f3ed]">
        {/* Background Gradients */}
        <div className="absolute inset-0 bg-[linear-gradient(115deg,#fff8ee_0%,#fff2df_42%,#ffd36b_100%)]" />
        <div className="absolute inset-y-0 right-0 hidden w-[58%] bg-[radial-gradient(circle_at_52%_44%,rgba(255,255,255,0.95)_0,rgba(255,255,255,0.76)_29%,rgba(255,167,0,0.32)_30%,rgba(255,167,0,0.0)_64%)] lg:block" />

        {/* Main Grid Layout - Stacks on mobile/tablet, side-by-side on desktop */}
        <div className="relative mx-auto grid min-h-[100dvh] max-w-[1920px] grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 lg:min-h-[680px] lg:grid-cols-[1fr_1fr] lg:gap-8 lg:py-20 xl:px-16 2xl:px-24">
          
          {/* Left Column: Text & CTAs */}
          <div className="z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left xl:max-w-3xl">
            <div className="mb-6 inline-flex items-center rounded-full border border-orange-500/20 bg-white/90 px-4 py-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.18em] text-orange-600 shadow-sm backdrop-blur-sm">
              Premium products for everyday life
            </div>

            <h1 className="text-[clamp(2.5rem,8vw,4rem)] font-black uppercase leading-[0.95] tracking-tight text-[#1f2430] lg:text-[clamp(3.5rem,5vw,5.5rem)] xl:text-[clamp(4.5rem,5.5vw,7rem)]">
              Shop smart.
              <span className="mt-2 block text-orange-500 lg:mt-3">Pay less.</span>
            </h1>

            <p className="mt-6 max-w-xl text-sm font-medium leading-relaxed text-[#5f5b66] sm:text-base md:text-lg lg:mt-8">
              Discover useful home, beauty, personal care, and accessory products with clean pricing, cash on delivery, and fast nationwide shipping.
            </p>

            {/* CTAs - Full width on mobile, inline on larger screens */}
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:mt-10">
              <Link
                href="/catalog"
                className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#1f2430] px-8 text-sm font-black uppercase tracking-[0.12em] text-white transition-all hover:bg-orange-500 sm:w-auto"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="#featured-products"
                className="inline-flex h-14 w-full items-center justify-center rounded-full border-2 border-[#1f2430]/10 bg-white/80 px-8 text-sm font-black uppercase tracking-[0.12em] text-[#1f2430] backdrop-blur-sm transition-all hover:border-orange-500 hover:text-orange-500 sm:w-auto"
              >
                Best Sellers
              </Link>
            </div>

            {/* Trust Badges - Stack on tiny screens, grid on small screens and up */}
            <div className="mt-12 grid w-full grid-cols-1 gap-4 xs:grid-cols-2 sm:max-w-md lg:mt-14">
              <div className="flex flex-col items-center rounded-2xl border border-white/80 bg-white/60 p-5 shadow-sm backdrop-blur-md lg:items-start">
                <Truck className="mb-3 h-6 w-6 text-orange-500" />
                <p className="text-sm font-black text-[#1f2430]">Fast Delivery</p>
                <p className="mt-1 text-xs font-medium text-[#6d6874]">Across Pakistan</p>
              </div>
              <div className="flex flex-col items-center rounded-2xl border border-white/80 bg-white/60 p-5 shadow-sm backdrop-blur-md lg:items-start">
                <ShieldCheck className="mb-3 h-6 w-6 text-orange-500" />
                <p className="text-sm font-black text-[#1f2430]">COD Available</p>
                <p className="mt-1 text-xs font-medium text-[#6d6874]">Pay at doorstep</p>
              </div>
            </div>
          </div>

          {/* Right Column: Responsive Image Slider */}
          <div className="relative z-10 flex min-h-[400px] w-full flex-col items-center justify-center sm:min-h-[500px] lg:min-h-[650px] xl:min-h-[700px]">
            
            {/* Fluid Decorative Background Circles */}
            <div className="absolute left-1/2 top-1/2 aspect-square w-[85vw] max-w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 shadow-[0_35px_90px_rgba(249,115,22,0.15)] sm:max-w-[440px] lg:max-w-[540px] xl:max-w-[620px] 2xl:max-w-[700px]" />
            <div className="absolute left-1/2 top-1/2 aspect-square w-[65vw] max-w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-orange-500/20 sm:max-w-[340px] lg:max-w-[420px] xl:max-w-[480px] 2xl:max-w-[540px]" />

            {/* Main Image Container */}
            <div className="relative aspect-square w-[90vw] max-w-[360px] sm:max-w-[460px] lg:max-w-[560px] xl:max-w-[660px] 2xl:max-w-[740px]">
              {heroProducts.map((product, index) => (
                <div
                  key={product.label}
                  className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ease-in-out ${
                    index === current
                      ? "translate-y-0 scale-100 opacity-100 z-20"
                      : "translate-y-8 scale-90 opacity-0 z-10 pointer-events-none"
                  }`}
                >
                  <div 
                    className="relative h-full w-full p-8 drop-shadow-[0_28px_34px_rgba(55,31,0,0.15)]"
                    style={{ transform: product.scale ? `scale(${product.scale})` : undefined }}
                  >
                    <Image
                      src={product.image}
                      alt={product.title}
                      fill
                      priority={true}
                      loading="eager"
                      className="object-contain"
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 50vw, 40vw"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Thumbnail Navigation - Positioned perfectly to not overlap images on mobile */}
            <div className="absolute -bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 sm:bottom-0 sm:gap-4 lg:bottom-4 xl:bottom-8">
              {heroProducts.map((product, index) => (
                <button
                  key={product.label}
                  type="button"
                  onClick={() => setCurrent(index)}
                  className={`relative overflow-hidden rounded-xl bg-white p-1 shadow-md transition-all duration-300 ${
                    index === current 
                      ? "h-14 w-14 sm:h-16 sm:w-16 xl:h-20 xl:w-20 border-2 border-orange-500 scale-110 z-10" 
                      : "h-12 w-12 sm:h-14 sm:w-14 xl:h-16 xl:w-16 border border-white/80 hover:border-orange-300 hover:scale-105 opacity-70 hover:opacity-100"
                  }`}
                  aria-label={`View ${product.label}`}
                  aria-current={index === current}
                >
                  <div className="relative h-full w-full">
                    <Image
                      src={product.image}
                      alt={`Thumbnail of ${product.label}`}
                      fill
                      className="object-contain p-1"
                      sizes="(max-width: 640px) 48px, 80px"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}