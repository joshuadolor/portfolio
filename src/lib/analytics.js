/**
 * GA4 loader. Nothing here runs until the visitor opts in to analytics.
 * The measurement ID is the site's existing GA4 property.
 */
import { hasAnalyticsConsent } from "./consent";

export const GA_MEASUREMENT_ID = "G-KCXQJK4SB5";

let loadPromise = null;

function appendGtagScript() {
  if (document.querySelector(`script[data-ga4="${GA_MEASUREMENT_ID}"]`)) {
    return;
  }
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  script.dataset.ga4 = GA_MEASUREMENT_ID;
  document.head.appendChild(script);
}

/**
 * Initialise gtag once, only after explicit consent.
 * Returns true when analytics is active.
 */
export function loadAnalytics() {
  if (typeof window === "undefined") return false;
  if (!hasAnalyticsConsent()) return false;
  if (loadPromise) return true;

  window.dataLayer = window.dataLayer || [];
  // gtag must push the `arguments` object (not a copy) — standard snippet.
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  // IP anonymisation + no ad personalisation: this is a portfolio, not ads.
  window.gtag("config", GA_MEASUREMENT_ID, {
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  appendGtagScript();
  loadPromise = true;
  return true;
}

/** Remove GA cookies when a visitor withdraws consent. */
export function unloadAnalyticsCookies() {
  if (typeof document === "undefined") return;
  const cookies = document.cookie ? document.cookie.split(";") : [];
  const names = cookies
    .map((c) => c.split("=")[0].trim())
    .filter((name) => name === "_ga" || name === "_gid" || name.startsWith("_ga_"));

  const hostParts = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < hostParts.length - 1; i += 1) {
    domains.push(`; domain=.${hostParts.slice(i).join(".")}`);
    domains.push(`; domain=${hostParts.slice(i).join(".")}`);
  }

  names.forEach((name) => {
    domains.forEach((domain) => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    });
  });
}
