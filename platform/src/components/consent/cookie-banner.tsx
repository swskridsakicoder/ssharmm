"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readConsent, writeConsent, type Consent } from "@/lib/consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(readConsent() === null);
  }, []);

  function choose(value: Consent) {
    writeConsent(value);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside className="cookie-banner" role="dialog" aria-label="Согласие на использование cookies" aria-modal="false">
      <div className="cookie-banner__inner">
        <div>
          <div className="eyebrow">Cookies и аналитика</div>
          <p className="cookie-banner__text">
            Используем cookie сессии для входа. Аналитику включаем только с вашего согласия. Подробнее — в{" "}
            <Link href="/privacy">политике конфиденциальности</Link>.
          </p>
        </div>
        <div className="cookie-banner__actions">
          <button className="btn btn--sm btn--light" type="button" onClick={() => choose("essential")}>
            Только необходимые
          </button>
          <button className="btn btn--sm" type="button" onClick={() => choose("all")}>
            Принять
          </button>
        </div>
      </div>
    </aside>
  );
}
