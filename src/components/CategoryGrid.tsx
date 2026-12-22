"use client";

import Link from "next/link";
import Image from "next/image";

const categories = [
  {
    title: "Skincare",
    subtitle: "Glow & exfoliate naturally",
    image: "https://cdn.shopify.com/s/files/1/0834/8011/7488/files/OrangeExfoliationGel1.jpg?v=1778939898",
    href: "/catalog",
    tag: "Bestseller",
  },
  {
    title: "Oral Care",
    subtitle: "Enamel repair & sensitivity",
    image: "https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_15_40bf20e6f4174494128ba96197adbd3b_766bafa7-a496-4c66-a493-98d4da998e17.jpg?v=1779169207",
    href: "/catalog",
    tag: "New",
  },
  {
    title: "Home Utility",
    subtitle: "Door & window protection",
    image: "https://cdn.shopify.com/s/files/1/0834/8011/7488/files/2026_04_23_dff3f99be64b5d3a3cc95ba3db4cc12b-Picsart-AiImageEnhancer.jpg?v=1778217855",
    href: "/catalog",
    tag: "Hot",
  },
  {
    title: "Kids & Toys",
    subtitle: "Safety & learning items",
    image: "https://cdn.shopify.com/s/files/1/0834/8011/7488/files/ChatGPTImageMay14_2026_10_54_35AM.png?v=1778738362",
    href: "/catalog",
    tag: "Sale",
  },
];

const tagColors: Record<string, string> = {
  Bestseller: "bg-neutral-900 text-white", // Cleaned up 'brand' to standard tailwind, replace with your custom brand color if needed
  New: "bg-emerald-600 text-white",
  Hot: "bg-rose-600 text-white",
  Sale: "bg-amber-400 text-black",
};

export default function CategoryGrid() {
  return (
    <section className="py-12 md:py-20 bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-neutral-500 block mb-2">
              Browse by Category
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-neutral-900">
              Shop by Collection
            </h2>
          </div>
          <Link 
            href="/catalog" 
            className="text-sm font-semibold text-neutral-900 hover:underline inline-flex items-center gap-1 self-start md:self-auto"
          >
            View all collections
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Grid Setup */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {categories.map((cat, i) => (
            <Link 
              key={i} 
              href={cat.href} 
              className="group flex flex-col justify-between bg-white md:bg-transparent rounded-2xl md:rounded-3xl overflow-hidden border border-neutral-100 md:border-none shadow-sm md:shadow-none transition-all duration-300 hover:shadow-md md:hover:shadow-none"
            >
              {/* Image Box */}
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100 rounded-t-2xl md:rounded-3xl">
                <Image
                  src={cat.image}
                  alt={cat.title}
                  fill
                  sizes="(max-w-7xl) 100vw, (max-w-1200px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                
                {/* Desktop-only Gradient Overlay */}
                <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />

                {/* Badge Tag (Absolute Positioned on all screens) */}
                <span className={`absolute top-3 left-3 md:top-4 md:left-4 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm z-10 ${tagColors[cat.tag] || "bg-white text-black"}`}>
                  {cat.tag}
                </span>

                {/* Desktop Text Layout (Hidden on Mobile) */}
                <div className="hidden md:flex absolute inset-0 flex-col justify-end p-6 text-white z-10">
                  <h3 className="text-xl font-bold tracking-tight mb-1">{cat.title}</h3>
                  <p className="text-sm text-neutral-200 mb-4 font-medium">{cat.subtitle}</p>
                  
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white transition-transform duration-300">
                    Shop Now
                    <svg className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Mobile Text Layout (Hidden on Desktop) */}
              <div className="md:hidden p-3.5 flex flex-col flex-grow justify-between">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 leading-tight mb-0.5">{cat.title}</h3>
                  <p className="text-xs text-neutral-500 line-clamp-1 mb-3">{cat.subtitle}</p>
                </div>
                
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-neutral-900 mt-auto">
                  Shop Now
                  <svg className="w-3 h-3 text-neutral-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </div>

            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}