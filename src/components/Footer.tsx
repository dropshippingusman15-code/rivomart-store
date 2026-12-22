"use client";

import Link from "next/link";
import { Phone, MapPin } from "lucide-react";
import { brand, brandTelHref, whatsappUrl } from "@/lib/brand";

// Inline social SVGs
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.458 5.704 1.459h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const linkGroups = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", href: "/" },
      { label: "Products", href: "/catalog" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    title: "Customer Support",
    links: [
      { label: "My Orders", href: "/my-orders" },
      { label: "Track Order", href: "/track-order" },
    ],
  },
  {
    title: "Policies",
    links: [
      { label: "Shipping Policy", href: "/shipping-policy" },
      { label: "Refund Policy", href: "/refund-policy" },
      { label: "Privacy Policy", href: "/privacy-policy" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="w-full bg-[#fafaf8] border-t border-gray-200/60 text-[#1A1A1A] py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Main Row: Brand Info + Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-8 border-b border-gray-200/60">

          {/* Logo & Tagline Column */}
          <div className="space-y-3 text-center sm:text-left">
            <Link href="/" className="flex items-center justify-center sm:justify-start">
              <img
                src="/Images/logo.svg"
                alt={`${brand.name} Logo`}
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
              {brand.footerBlurb}
            </p>
          </div>

          {/* Vertical Link Columns */}
          {linkGroups.map((group) => (
            <div key={group.title} className="text-center sm:text-left space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-900">
                {group.title}
              </h4>
              <ul className="flex flex-col gap-2.5 text-xs sm:text-sm text-gray-500 font-medium">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="hover:text-brand hover:underline underline-offset-4 transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* Bottom Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 text-xs text-gray-400">

          {/* Copyright & Location */}
          <div className="flex flex-col sm:flex-row items-center gap-2 text-center sm:text-left">
            <span>© {new Date().getFullYear()} {brand.name}. All rights reserved.</span>
            <span className="hidden sm:inline text-gray-300">|</span>
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-brand" />
              <span>{brand.location}</span>
            </div>
          </div>

          {/* Contact Support & Socials */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <a href={brandTelHref} className="flex items-center gap-1.5 hover:text-brand transition-colors text-gray-500 font-semibold">
              <Phone className="w-4 h-4 text-brand" />
              <span>{brand.phoneDisplay}</span>
            </a>

            <div className="flex gap-2">
              <a
                href="#"
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-[#1877F2] text-gray-500 hover:text-white flex items-center justify-center transition-all duration-300 border border-gray-200/30"
                aria-label="Facebook"
              >
                <FacebookIcon />
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7] text-gray-500 hover:text-white flex items-center justify-center transition-all duration-300 border border-gray-200/30"
                aria-label="Instagram"
              >
                <InstagramIcon />
              </a>
              <a
                href={whatsappUrl(`I have a few questions. Can you help? ${brand.siteUrl}`)}
                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-[#25D366] text-gray-500 hover:text-white flex items-center justify-center transition-all duration-300 border border-gray-200/30"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
}
