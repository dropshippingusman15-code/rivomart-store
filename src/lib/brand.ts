import type { CSSProperties } from "react";

function env(name: string, fallback: string) {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : fallback;
}

function hostFromUrl(url: string, fallback: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return fallback;
  }
}

export const brand = {
  name: env("NEXT_PUBLIC_STORE_NAME", "RivoMart"),
  vendor: env("NEXT_PUBLIC_STORE_VENDOR", "Rivo Mart"),
  tagline: env("NEXT_PUBLIC_STORE_TAGLINE", "Seal Every Gap in Your Home"),
  description: env(
    "NEXT_PUBLIC_STORE_DESCRIPTION",
    "Pakistan's #1 home protection products store. Premium door seals, window strips & more. Fast delivery, COD available."
  ),
  footerBlurb: env(
    "NEXT_PUBLIC_STORE_FOOTER",
    "Fast delivery and Cash on Delivery all over Pakistan. High-quality home protection products."
  ),
  color: env("NEXT_PUBLIC_BRAND_COLOR", "#FF4D00"),
  colorHover: env("NEXT_PUBLIC_BRAND_HOVER", "#e64500"),
  colorLight: env("NEXT_PUBLIC_BRAND_LIGHT", "#fff3ee"),
  accent: env("NEXT_PUBLIC_ACCENT_COLOR", "#2d2a75"),
  foreground: env("NEXT_PUBLIC_FOREGROUND_COLOR", "#1A1A1A"),
  background: env("NEXT_PUBLIC_BACKGROUND_COLOR", "#F4F4F4"),
  phone: env("NEXT_PUBLIC_PHONE", "923420358586"),
  phoneDisplay: env("NEXT_PUBLIC_PHONE_DISPLAY", "+923420358586"),
  location: env("NEXT_PUBLIC_LOCATION", "Karachi, Pakistan"),
  siteUrl: env("NEXT_PUBLIC_SITE_URL", "https://rivomart.vercel.app"),
  supportEmail: env(
    "NEXT_PUBLIC_SUPPORT_EMAIL",
    "support@rivomart.vercel.app"
  ),
};

export const brandSiteHost = hostFromUrl(brand.siteUrl, "rivomart.vercel.app");

export const brandTelHref = `tel:+${brand.phone.replace(/\D/g, "")}`;

export function whatsappUrl(text?: string) {
  const base = `https://wa.me/${brand.phone.replace(/\D/g, "")}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const brandCssVars = {
  "--color-brand": brand.color,
  "--color-brand-hover": brand.colorHover,
  "--color-brand-light": brand.colorLight,
  "--color-accent": brand.accent,
  "--color-foreground": brand.foreground,
  "--color-background": brand.background,
  "--background": brand.background,
  "--foreground": brand.foreground,
} as CSSProperties;
