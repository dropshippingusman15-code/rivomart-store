import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'
import Link from 'next/link'
import HeroSlider from '@/components/HeroSlider'
import CategoryGrid from '@/components/CategoryGrid'
import FeaturesStrip from '@/components/FeaturesStrip'
import ProductCard from '@/components/ProductCard'
import { brand } from '@/lib/brand'

export const metadata = {
  title: brand.name,
  description: brand.description,
}

export default async function Home() {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Fetch featured products from Supabase
  const { data: featuredProducts } = await supabase
    .from('products')
    .select('*')
    .eq('featured', true)
    .limit(4)
  const displayFeaturedProducts = featuredProducts ?? [];

  // Fetch all products from Supabase
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .limit(8)
  const displayProducts = products ?? [];

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50/50">

      {/* ── Hero Slider ── */}
      <HeroSlider />

      {/* ── Features Strip (Moved up to build immediate trust/USP) ── */}
      <FeaturesStrip />

      {/* ── Featured Products Section ── */}
      {displayFeaturedProducts.length > 0 && (
        <section id="featured-products" className="py-14 md:py-20 bg-white border-b border-neutral-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Section Header */}
            <div className="text-center max-w-xl mx-auto mb-10 md:mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-neutral-400 block mb-2">
                Handpicked For You
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-neutral-900">
                Featured Products
              </h2>
              <div className="w-12 h-1 bg-neutral-900 mx-auto mt-4 rounded-full" />
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
              {displayFeaturedProducts.map((product, i) => (
                <div key={product.id} className="transition-all duration-300 hover:-translate-y-1">
                  <ProductCard product={product} index={i} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Category Grid Section ── */}
      <CategoryGrid />

      {/* ── All Products Grid Section ── */}
      {displayProducts.length > 0 && (
        <section className="py-14 md:py-20 bg-white border-t border-neutral-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 md:mb-12 gap-2 border-b border-neutral-100 pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-neutral-400 block mb-1">
                  Our Full Collection
                </span>
                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-neutral-900">
                  Explore All Products
                </h2>
              </div>
              <Link
                href="/catalog"
                className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-neutral-900 hover:opacity-70 transition-opacity group"
              >
                View All Collections
                <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
              {displayProducts.map((product, i) => (
                <div key={product.id} className="transition-all duration-300 hover:-translate-y-1">
                  <ProductCard product={product} index={i} />
                </div>
              ))}
            </div>

            {/* Mobile-Only Action Button */}
            <div className="mt-10 text-center sm:hidden">
              <Link
                href="/catalog"
                className="inline-flex w-full items-center justify-center gap-2 px-6 py-3 border border-neutral-300 rounded-xl text-sm font-bold text-neutral-900 bg-white active:bg-neutral-50 shadow-sm"
              >
                View Full Catalog
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

          </div>
        </section>
      )}

    </div>
  )
}