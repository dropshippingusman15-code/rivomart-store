"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingCart, X, Trash2 } from "lucide-react";
import { useCart } from "./CartContext";

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cartItems, cartCount, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();

  return (
    <div className={`fixed inset-0 z-50 transition-opacity ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />

      <aside className={`absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand/10 text-brand flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">Shopping Cart</p>
              <p className="text-xs text-gray-500">{cartCount} item{cartCount === 1 ? "" : "s"}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-brand">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="h-[calc(100%-164px)] overflow-y-auto px-6 py-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-600 font-semibold mb-4">Your cart is empty</p>
              <Link href="/catalog" onClick={onClose} className="btn-brand inline-block text-sm">
                Browse Products
              </Link>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="border border-gray-100 bg-gray-50 p-4">
                <div className="flex items-start gap-4">
                  <div className="h-20 w-20 overflow-hidden bg-white shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image_url || "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80&auto=format&fit=crop"}
                      alt={item.title}
                      className="h-full w-full object-contain p-2"
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-black text-[#1A1A1A] mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-500 mb-3">Rs. {item.price.toLocaleString()}</p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="flex h-9 w-9 items-center justify-center border border-gray-200 text-gray-600 transition-colors hover:text-brand"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="flex h-9 w-9 items-center justify-center border border-gray-200 text-gray-600 transition-colors hover:text-brand"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="ml-auto text-xs font-bold uppercase tracking-[0.3em] text-gray-500 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4 inline-block mr-1" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-gray-200 px-6 py-5 bg-white">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500">Subtotal</span>
            <span className="text-lg font-black text-[#1A1A1A]">Rs. {cartTotal.toLocaleString()}</span>
          </div>
          <div className="space-y-3">
            <Link
              href="/cart"
              onClick={onClose}
              className="btn-brand w-full text-center"
            >
              View Cart & Checkout
            </Link>
            <button
              type="button"
              onClick={clearCart}
              className="w-full border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:text-brand"
            >
              Clear Cart
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
