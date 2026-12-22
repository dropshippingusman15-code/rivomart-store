"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { brand } from "@/lib/brand";

interface Product {
  id: string;
  title: string;
  price: number;
  compare_at_price?: number;
  image_url?: string;
  images?: string[];
  description?: string;
  featured?: boolean;
  slug?: string;
  vendor?: string;
  product_type?: string;
}

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [reviewCount, setReviewCount] = useState(0);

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
  }, [product.id]);

  const discount = product.compare_at_price
    ? Math.round(((product.compare_at_price - product.price) / product.compare_at_price) * 100)
    : null;

  const mainImage = product.image_url || (product.images && product.images[0]) || '';
  const hoverImage = product.images?.find((image) => image && image !== mainImage);
  const productLink = product.slug || product.id;
  const vendor = product.vendor || brand.vendor;

  return (
    <article
      className="product-card group relative flex h-full flex-col overflow-hidden border border-gray-200 bg-white shadow-sm"
      style={{ animationDelay: `${index * 45}ms` }}
    >
      <Link
        href={`/product/${productLink}`}
        className="relative block aspect-[4/5] flex-shrink-0 overflow-hidden bg-[#f7f7f3]"
        aria-label={`View ${product.title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mainImage}
          alt={product.title}
          className={`product-img h-full w-full object-contain p-4 transition-all duration-500 ${
            hoverImage ? "group-hover:opacity-0" : "group-hover:scale-105"
          }`}
          loading="lazy"
        />
        {hoverImage && (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={hoverImage}
            alt={`${product.title} alternate view`}
            className="absolute inset-0 h-full w-full object-contain p-4 opacity-0 transition-all duration-500 group-hover:scale-105 group-hover:opacity-100"
            loading="lazy"
          />
        )}
      </Link>

      <div className="flex flex-grow flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="truncate text-[11px] font-bold uppercase tracking-[0.16em] text-gray-400">
            {product.product_type || vendor}
          </p>
          <div className="flex items-center gap-1 text-xs font-bold text-gray-600">
            <Star className="h-3.5 w-3.5 fill-[#f5b301] text-[#f5b301]" />
            {reviewCount}
          </div>
        </div>

        <Link href={`/product/${productLink}`} className="block">
          <h3 className="mb-3 line-clamp-2 min-h-[2.5rem] text-[15px] font-semibold leading-tight text-[#1A1A1A] transition-colors group-hover:text-brand font-montserrat">
            {product.title}
          </h3>
        </Link>

        <div className="mb-4 flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-black text-[#1A1A1A]">Rs. {product.price.toLocaleString()}</span>
          {product.compare_at_price && (
            <span className="text-sm font-medium text-gray-400 line-through">Rs. {product.compare_at_price.toLocaleString()}</span>
          )}
        </div>

        <div className="mt-auto space-y-3 border-t border-gray-100 pt-3">
          <p className="text-xs font-medium text-gray-500">Cash on delivery available</p>

          <Link
            href={`/product/${productLink}`}
            className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#1A1A1A] px-3 text-sm font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-brand"
          >
            Order Now
          </Link>
        </div>
      </div>
    </article>
  );
}
