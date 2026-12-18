"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CONSENT_EVENT, readConsent, type Consent } from "@/lib/consent";

type Ym = ((...args: unknown[]) => void) & { a?: unknown[]; l?: number };
type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = typeof window & {
  ym?: Ym;
  dataLayer?: unknown[];
  gtag?: Gtag;
};

const yandexId = process.env.NEXT_PUBLIC_YANDEX_METRIKA_ID?.trim() || "";
const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";

function loadScript(src: string, id: string): void {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function initYandex(id: string): void {
  const w = window as AnalyticsWindow;
  if (!w.ym) {
    const ym = ((...args: unknown[]) => {
      (ym.a = ym.a || []).push(args);
    }) as Ym;
    ym.l = Date.now();
    w.ym = ym;
    loadScript("https://mc.yandex.ru/metrika/tag.js", "sharm-yandex-metrika");
  }
  w.ym(id, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true });
}

function initGoogle(id: string): void {
  const w = window as AnalyticsWindow;
  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || ((...args: unknown[]) => w.dataLayer?.push(args));
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`, "sharm-ga");
  w.gtag("js", new Date());
  w.gtag("config", id, { anonymize_ip: true, send_page_view: false });
}

export function Analytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    setConsent(readConsent());
    const listener = (event: Event) => setConsent((event as CustomEvent<Consent>).detail);
    window.addEventListener(CONSENT_EVENT, listener);
    return () => window.removeEventListener(CONSENT_EVENT, listener);
  }, []);

  useEffect(() => {
    if (consent !== "all" || initialized.current) return;
    initialized.current = true;
    if (yandexId) initYandex(yandexId);
    if (gaId) initGoogle(gaId);
  }, [consent]);

  useEffect(() => {
    if (consent !== "all") return;
    const url = `${window.location.origin}${pathname}`;
    const w = window as AnalyticsWindow;
    if (yandexId && w.ym) w.ym(yandexId, "hit", url);
    if (gaId && w.gtag) w.gtag("config", gaId, { page_path: pathname });
  }, [consent, pathname]);

  return null;
}
