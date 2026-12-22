"use client";

import { brand } from "@/lib/brand";

const testimonials = [
  {
    name: "Ahmed K.",
    city: "Karachi",
    rating: 5,
    text: "The door sealing strip is absolutely amazing! My room is so much quieter now and the draft is completely gone. Super easy to install — took me under 2 minutes!",
    avatar: "AK",
    product: "Door Seal Strip",
    verified: true,
  },
  {
    name: "Sana M.",
    city: "Karachi",
    rating: 5,
    text: `Finally found a product that actually works. My windows used to let in so much dust, but after putting on these strips — nothing. Highly recommend ${brand.name}!`,
    avatar: "SM",
    product: "Window Strip Kit",
    verified: true,
  },
  {
    name: "Usman R.",
    city: "Islamabad",
    rating: 5,
    text: "Ordered 3 sets for my apartment. Delivery was fast and the quality is top notch. COD was smooth. Will definitely order again!",
    avatar: "UR",
    product: "Home Protection Kit",
    verified: true,
  },
  {
    name: "Fatima Z.",
    city: "Rawalpindi",
    rating: 4,
    text: "Good quality product. Packaging was great and delivery was on time. The instructions could be a bit clearer but installation was still simple enough.",
    avatar: "FZ",
    product: "Weatherstrip Bundle",
    verified: true,
  },
];

export default function Testimonials() {
  return (
    <section className="py-16 bg-[#f8f8f6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-12">
          <p className="text-brand text-xs font-bold uppercase tracking-[0.2em] mb-2">Customer Reviews</p>
          <h2 className="text-3xl sm:text-4xl font-black text-[#1A1A1A] mb-4">What Our Customers Say</h2>
          {/* Average rating */}
          <div className="flex items-center justify-center gap-3">
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-5 h-5 star-filled" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-lg font-bold text-[#1A1A1A]">4.9</span>
            <span className="text-sm text-gray-500">from 1,200+ reviews</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {testimonials.map((t, i) => (
            <div key={i} className="testimonial-card bg-white rounded-2xl p-6 border border-gray-100">
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, si) => (
                  <svg
                    key={si}
                    className={`w-4 h-4 ${si < t.rating ? "star-filled" : "star-empty"}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>

              {/* Quote */}
              <p className="text-sm text-gray-600 leading-relaxed mb-5 line-clamp-4">
                &ldquo;{t.text}&rdquo;
              </p>

              {/* Product tag */}
              <span className="inline-block text-[11px] font-bold text-brand bg-brand/8 px-2.5 py-1 rounded-full mb-4">
                {t.product}
              </span>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-brand/10 text-brand font-black text-sm flex items-center justify-center flex-shrink-0">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#1A1A1A] flex items-center gap-1">
                    {t.name}
                    {t.verified && (
                      <svg className="w-3.5 h-3.5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </p>
                  <p className="text-xs text-gray-400">{t.city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
