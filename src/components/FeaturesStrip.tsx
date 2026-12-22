"use client";

import { Shield, Clock, Truck, RotateCcw, Award, Headphones } from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Free Delivery",
    desc: "On orders above Rs. 1,999",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Shield,
    title: "Secure Payment",
    desc: "100% safe & protected",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Clock,
    title: "2-Min Installation",
    desc: "No tools or experts needed",
    color: "bg-orange-50 text-brand",
  },
  {
    icon: RotateCcw,
    title: "Easy Returns",
    desc: "7-day hassle-free returns",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: Award,
    title: "Premium Quality",
    desc: "Certified durable materials",
    color: "bg-yellow-50 text-yellow-600",
  },
  {
    icon: Headphones,
    title: "24/7 Support",
    desc: "Always here to help you",
    color: "bg-pink-50 text-pink-600",
  },
];

export default function FeaturesStrip() {
  return (
    <section className="py-8 bg-white border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="flex flex-col items-center text-center gap-2 group cursor-default"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${f.color} transition-transform duration-300 group-hover:scale-110`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1A1A1A]">{f.title}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5 leading-snug">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
