import { useEffect, useRef, useState } from "react";
import { readConsent, writeConsent, subscribeToConsent, clearConsent } from "../lib/consent";
import { loadAnalytics, unloadAnalyticsCookies } from "../lib/analytics";

/**
 * Lightweight, non-modal cookie consent banner.
 *
 * - Rendered in the static HTML, so it is present before JavaScript runs.
 * - Accept / Reject are the same size and weight (equal prominence).
 * - Keyboard operable; sits early in DOM order so it is reached quickly.
 */
export default function CookieConsent() {
  // Start open so the server-rendered markup matches; reconcile after mount.
  const [open, setOpen] = useState(true);
  const panelRef = useRef(null);

  useEffect(() => {
    setOpen(readConsent() === null);
    return subscribeToConsent((record) => setOpen(record === null));
  }, []);

  // Apply any previously stored choice once on load.
  useEffect(() => {
    if (readConsent()?.analytics === "granted") loadAnalytics();
  }, []);

  const choose = (analytics) => {
    writeConsent(analytics);
    if (analytics === "granted") {
      loadAnalytics();
    } else {
      unloadAnalyticsCookies();
    }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-desc"
      data-cookie-banner
      className="fixed inset-x-3 bottom-3 z-[200] mx-auto max-w-2xl rounded-2xl border border-white/15 bg-surface p-5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] sm:inset-x-6 sm:bottom-6 sm:p-6"
    >
      <h2
        id="cookie-consent-title"
        className="font-display text-xl text-paper tracking-tight"
      >
        Cookies &amp; analytics
      </h2>
      <p id="cookie-consent-desc" className="mt-2 text-sm text-mute leading-relaxed">
        I use optional analytics (Google Analytics 4) to understand how the site
        is used. Nothing loads until you accept. Read the{" "}
        <a
          href="/privacy"
          className="text-primary underline underline-offset-2 hover:text-secondary"
        >
          privacy policy
        </a>
        .
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="min-h-11 flex-1 rounded-pill border border-white/30 px-5 py-2.5 text-sm font-semibold text-paper hover:border-white/60 hover:bg-white/5 transition-colors"
        >
          Reject analytics
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          className="min-h-11 flex-1 rounded-pill bg-action px-5 py-2.5 text-sm font-semibold text-white hover:bg-action-strong transition-colors"
        >
          Accept analytics
        </button>
      </div>
    </div>
  );
}

/** Footer control that clears the stored choice so the banner reopens. */
export function ConsentSettingsButton({ className = "" }) {
  return (
    <button
      type="button"
      onClick={() => clearConsent()}
      data-cookie-settings
      className={`cursor-pointer underline-offset-2 hover:underline ${className}`}
    >
      Cookie settings
    </button>
  );
}
