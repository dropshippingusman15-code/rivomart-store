"use client";

import { useState, useEffect } from "react";
import ProductCard from "@/components/ProductCard";
import { createClient } from "@/utils/supabase/client";
import { brand } from "@/lib/brand";

export default function CatalogPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProducts() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("products")
          .select("*");

        if (!error && data && data.length > 0) {
          // Use Supabase data directly with images column
          const formatted = data.map((p: any) => ({
            ...p,
            images: p.images && p.images.length > 0 ? p.images : [p.image_url],
            vendor: p.vendor || brand.vendor,
          }));
          setProducts(formatted);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.warn("Could not load from Supabase", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  return (
    <div className="bg-[#fcfcfa] min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand"></div>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product, i) => (
              <div key={product.id} className="animate-fadeIn">
                <ProductCard product={product} index={i} />
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm">
            <p className="text-gray-500 text-lg">No products available.</p>
          </div>
        )}
      </div>
    </div>
  );
}
