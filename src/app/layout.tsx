import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/CartContext";
import Tracker from "@/components/Tracker";
import { Suspense } from "react";
import Script from "next/script";
import ClarityInit from "@/components/ClarityInit";
import WhatsAppWidget from "@/components/WhatsAppWidget";
import { Analytics } from "@vercel/analytics/next";
import { brand, brandCssVars } from "@/lib/brand";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: `${brand.name} — ${brand.tagline}`,
  description: brand.description,
  keywords: ["door seal", "window strip", "weatherstrip", "home products", "pakistan", "COD"],
  icons: {
    icon: "/favicon.svg",
  },
};

const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-L0Z65YLDK4";
const tiktokPixelId =
  process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || "D859FARC77U1LDVN2SUG";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth" suppressHydrationWarning style={brandCssVars}>
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}');
          `}
        </Script>
        <Script id="tiktok-pixel" strategy="afterInteractive" dangerouslySetInnerHTML={{
          __html: `!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script")
;n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load('${tiktokPixelId}');
  ttq.page();
}(window, document, 'ttq');`
        }} />
      </head>
      <body className={`${montserrat.variable} min-h-full flex flex-col font-sans`} suppressHydrationWarning>
        <ClarityInit />
        <Suspense fallback={null}>
          <Tracker />
        </Suspense>
        <CartProvider>
          <Header />
          <main className="flex-grow">{children}</main>
        </CartProvider>
        <Footer />
        <WhatsAppWidget />
        <Analytics />
      </body>
    </html>
  );
}
