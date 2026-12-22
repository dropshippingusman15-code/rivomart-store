"use client";

import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useCart } from "@/components/CartContext";
import { brand } from "@/lib/brand";

export default function CartPage() {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();

  return (
    <div className="bg-[#fcfcfa] min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-10">
          <div>
            <p className="text-brand text-xs font-bold uppercase tracking-[0.2em] mb-2">Secure Checkout</p>
            <h1 className="text-3xl sm:text-4xl font-black text-[#1A1A1A]">Your Cart</h1>
          </div>
          <Link href="/catalog" className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-brand-hover">
            <ArrowLeft className="w-4 h-4" /> Continue Shopping
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="rounded-3xl bg-white p-12 text-center border border-gray-100 shadow-sm">
            <p className="text-gray-700 text-lg font-semibold mb-4">Your cart is waiting for your next purchase.</p>
            <p className="text-gray-500 mb-6">Add products from our catalog and return here to complete your order.</p>
            <Link href="/catalog" className="btn-brand inline-block text-sm">
              Shop Best Sellers
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_0.9fr] gap-8">
            <div className="space-y-6">
              {cartItems.map((item) => (
                <div key={item.id} className="rounded-3xl bg-white border border-gray-100 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-full sm:w-36 h-36 rounded-3xl overflow-hidden bg-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image_url || "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80&auto=format&fit=crop"}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-lg font-black text-[#1A1A1A] mb-2">{item.title}</h2>
                      <p className="text-sm text-gray-500 mb-4">Rs. {item.price.toLocaleString()} each</p>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center rounded-2xl border border-gray-200 overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-4 py-3 text-gray-600 hover:text-brand"
                          >
                            -
                          </button>
                          <span className="w-14 text-center text-sm font-bold text-[#1A1A1A]">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-4 py-3 text-gray-600 hover:text-brand"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="rounded-3xl bg-white border border-gray-100 p-8 shadow-sm">
              <div className="mb-6">
                <p className="text-sm text-gray-500 uppercase tracking-[0.2em] mb-3">Order summary</p>
                <div className="flex items-center justify-between text-lg font-black text-[#1A1A1A]">
                  <span>Total</span>
                  <span>Rs. {cartTotal.toLocaleString()}</span>
                </div>
              </div>
              <div className="space-y-4">
                <button className="btn-brand w-full text-sm">Proceed to Checkout</button>
                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 hover:text-brand transition-colors"
                >
                  Clear Cart
                </button>
              </div>
              <div className="mt-8 rounded-3xl bg-[#f8f8f6] p-6 text-sm text-gray-600">
                <p className="font-semibold text-gray-900 mb-3">Why shop with {brand.name}?</p>
                <ul className="space-y-3">
                  <li>✅ Fast COD delivery across Pakistan</li>
                  <li>✅ Secure ordering with order tracking</li>
                  <li>✅ Easy returns and product support</li>
                </ul>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
