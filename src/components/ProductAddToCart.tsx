"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

interface Product {
  id: string;
  title: string;
  price: number;
  image_url?: string;
  slug?: string;
}

interface ProductAddToCartProps {
  product: Product;
}

export default function ProductAddToCart({ product }: ProductAddToCartProps) {
  const [quantity, setQuantity] = useState(1);

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const increaseQuantity = () => {
    setQuantity((prev) => prev + 1);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={decreaseQuantity}
          className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-brand hover:text-brand transition-colors"
          aria-label="Decrease quantity"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="text-lg font-bold text-[#1A1A1A] w-12 text-center">{quantity}</span>
        <button
          type="button"
          onClick={increaseQuantity}
          className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-brand hover:text-brand transition-colors"
          aria-label="Increase quantity"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
