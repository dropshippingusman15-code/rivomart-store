'use client';

import { useEffect } from 'react';
import Clarity from '@microsoft/clarity';

export default function ClarityInit() {
  useEffect(() => {
    try {
      Clarity.init(process.env.NEXT_PUBLIC_CLARITY_ID || "ww41ofcquh");
    } catch (e) {
      console.error("Clarity init error:", e);
    }
  }, []);

  return null;
}
