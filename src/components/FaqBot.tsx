"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window { FaqBotApi?: { refresh: () => void } }
}

/**
 * FAQ → WhatsApp widget: predesigned questions with the booking link first and WhatsApp second.
 * Not AI. No network calls, cookies, storage or text input; it collects no personal data.
 * Built from business-core-ai/components/faq-whatsapp-widget (sites/cabosurprise.json):
 * edit the answers there and rebuild public/faqbot.vN.js when prices or policies change.
 */
export default function FaqBot() {
  const pathname = usePathname();
  // Client-side navigation: re-check visibility (hidden on /deposit/)
  useEffect(() => { window.FaqBotApi?.refresh(); }, [pathname]);
  return <Script src="/faqbot.v1.js" strategy="lazyOnload" />;
}
