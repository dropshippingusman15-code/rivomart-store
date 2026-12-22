"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { whatsappUrl } from "@/lib/brand";

export default function WhatsAppWidget() {
  const [visible, setVisible] = useState(false);
  const [labelVisible, setLabelVisible] = useState(false);
  const pathname = usePathname();

  const isProductPage = pathname?.startsWith("/product/");

  // Build the WhatsApp message based on current page
  const buildMessage = (): string => {
    if (isProductPage && typeof document !== "undefined") {
      const h1 = document.querySelector("h1");
      const productName = h1?.innerText?.trim() || "your product";
      const productUrl =
        typeof window !== "undefined" ? window.location.href : "";
      return `Hi! I want to buy this product 🛒\n\n*${productName}*\n${productUrl}`;
    }
    return "Hi! I'm interested in your products. Can you help me? 😊";
  };

  // Delay mount for a nice entrance after page load
  useEffect(() => {
    const mountTimer = setTimeout(() => setVisible(true), 1200);
    const labelTimer = setTimeout(() => {
      setLabelVisible(true);
      setTimeout(() => setLabelVisible(false), 4000);
    }, 2000);
    return () => {
      clearTimeout(mountTimer);
      clearTimeout(labelTimer);
    };
  }, []);

  const handleClick = () => {
    const message = buildMessage();
    const url = whatsappUrl(message);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  // Label text changes based on page context
  const labelText = isProductPage ? "🛒 Order via WhatsApp" : "💬 Chat with us!";

  return (
    <>
      <style>{`
        @keyframes wa-slide-up {
          from { opacity: 0; transform: translateY(40px) scale(0.8); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes wa-pulse-ring {
          0%   { transform: scale(1);   opacity: 0.6; }
          70%  { transform: scale(1.6); opacity: 0; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes wa-label-in {
          from { opacity: 0; transform: translateX(12px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes wa-label-out {
          from { opacity: 1; transform: translateX(0); }
          to   { opacity: 0; transform: translateX(12px); }
        }
        @keyframes wa-icon-bounce {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-4px); }
        }

        .wa-widget-btn {
          position: fixed;
          bottom: 28px;
          right: 24px;
          z-index: 9999;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          border: none;
          background: transparent;
          padding: 0;
          outline: none;
        }

        .wa-label {
          background: #fff;
          color: #1a1a2e;
          font-size: 13.5px;
          font-weight: 700;
          padding: 9px 16px;
          border-radius: 50px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.14);
          white-space: nowrap;
          pointer-events: none;
          line-height: 1;
          letter-spacing: 0.01em;
          border: 1.5px solid rgba(37,211,102,0.18);
        }

        .wa-label.show {
          animation: wa-label-in 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards;
        }
        .wa-label.hide {
          animation: wa-label-out 0.3s ease forwards;
        }

        .wa-icon-wrap {
          position: relative;
          width: 60px;
          height: 60px;
          flex-shrink: 0;
        }

        .wa-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: #25D366;
          animation: wa-pulse-ring 2.2s ease-out infinite;
        }
        .wa-ring:nth-child(2) { animation-delay: 0.7s; }

        .wa-icon-btn {
          position: relative;
          z-index: 1;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow:
            0 4px 16px rgba(37, 211, 102, 0.45),
            0 2px 8px rgba(0,0,0,0.18);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          animation: wa-icon-bounce 2.8s ease-in-out infinite;
        }

        .wa-widget-btn:hover .wa-icon-btn {
          transform: scale(1.1);
          box-shadow:
            0 6px 24px rgba(37, 211, 102, 0.55),
            0 4px 12px rgba(0,0,0,0.22);
          animation-play-state: paused;
        }

        .wa-enter {
          animation: wa-slide-up 0.55s cubic-bezier(0.34,1.56,0.64,1) forwards;
        }

        @media (max-width: 640px) {
          .wa-widget-btn {
            right: 16px;
            bottom: 18px;
            gap: 8px;
          }

          .wa-label {
            display: none !important;
          }

          .wa-icon-wrap,
          .wa-icon-btn {
            width: 46px;
            height: 46px;
          }

          .wa-icon-btn svg {
            width: 23px;
            height: 23px;
          }

          @keyframes wa-pulse-ring {
            0%   { transform: scale(1);   opacity: 0.45; }
            70%  { transform: scale(1.35); opacity: 0; }
            100% { transform: scale(1.35); opacity: 0; }
          }
        }
      `}</style>

      {visible && (
        <button
          className="wa-widget-btn wa-enter"
          onClick={handleClick}
          aria-label={isProductPage ? "Order this product on WhatsApp" : "Chat with us on WhatsApp"}
          title={isProductPage ? "Order via WhatsApp" : "Chat on WhatsApp"}
          onMouseEnter={() => setLabelVisible(true)}
          onMouseLeave={() => setLabelVisible(false)}
        >
          {/* Label tooltip (left side) */}
          <span
            className={`wa-label ${labelVisible ? "show" : "hide"}`}
            style={{ display: labelVisible ? "block" : "none" }}
          >
            {labelText}
          </span>

          {/* Icon with pulse rings */}
          <span className="wa-icon-wrap">
            <span className="wa-ring" />
            <span className="wa-ring" />
            <span className="wa-icon-btn">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 32 32"
                width="30"
                height="30"
                fill="white"
              >
                <path d="M16 2C8.28 2 2 8.28 2 16c0 2.48.68 4.8 1.84 6.8L2 30l7.38-1.82A13.93 13.93 0 0 0 16 30c7.72 0 14-6.28 14-14S23.72 2 16 2zm0 25.6c-2.22 0-4.3-.6-6.1-1.64l-.44-.26-4.38 1.08 1.1-4.26-.28-.46A11.58 11.58 0 0 1 4.4 16C4.4 9.6 9.6 4.4 16 4.4c6.4 0 11.6 5.2 11.6 11.6 0 6.4-5.2 11.6-11.6 11.6zm6.36-8.68c-.34-.18-2.02-1-2.34-1.1-.32-.12-.56-.18-.8.18s-.9 1.1-1.12 1.34c-.2.22-.42.26-.76.08-.34-.18-1.44-.52-2.74-1.66-1.02-.9-1.7-2-1.9-2.34-.2-.34-.02-.52.14-.7.16-.16.34-.4.52-.6.18-.22.22-.36.34-.6.12-.22.06-.42-.02-.6-.1-.18-.8-1.94-1.1-2.64-.28-.68-.58-.6-.8-.6h-.68c-.24 0-.62.08-.94.42-.32.34-1.22 1.18-1.22 2.88s1.24 3.34 1.42 3.56c.18.24 2.44 3.72 5.92 5.22.82.36 1.46.56 1.96.72.82.26 1.58.22 2.16.14.66-.1 2.02-.82 2.3-1.62.3-.8.3-1.48.2-1.62-.08-.16-.32-.24-.66-.42z" />
              </svg>
            </span>
          </span>
        </button>
      )}
    </>
  );
}
