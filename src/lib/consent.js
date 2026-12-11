/**
 * Consent storage (GDPR / LSSI-CE).
 *
 * Only strictly necessary storage is used before consent: this single
 * localStorage key records the visitor's choice. No analytics identifiers are
 * created until `analytics === "granted"`.
 */

export const CONSENT_KEY = "jd-cookie-consent";
export const CONSENT_EVENT = "jd-consent-change";

/** Mirror the stored choice onto <html data-consent> so CSS can avoid a flash. */
function syncDocumentFlag(hasChoice) {
  if (typeof document === "undefined") return;
  if (hasChoice) {
    document.documentElement.dataset.consent = "set";
  } else {
    delete document.documentElement.dataset.consent;
  }
}

/** @typedef {"granted" | "denied"} ConsentState */
/** @typedef {{ analytics: ConsentState, updatedAt: string }} ConsentRecord */

/** @returns {ConsentRecord | null} */
export function readConsent() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.analytics !== "granted" && parsed?.analytics !== "denied") {
      return null;
    }
    syncDocumentFlag(true);
    return {
      analytics: parsed.analytics,
      updatedAt: parsed.updatedAt || "",
    };
  } catch {
    return null;
  }
}

/** @returns {boolean} */
export function hasAnalyticsConsent() {
  return readConsent()?.analytics === "granted";
}

/**
 * Persist a choice and notify listeners (the analytics loader and any open
 * preferences UI) in the same tab.
 * @param {ConsentState} analytics
 */
export function writeConsent(analytics) {
  if (typeof window === "undefined") return null;
  const record = {
    analytics,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(record));
  } catch {
    // Storage can be unavailable (private mode / blocked). The choice still
    // applies to this page view through the event below.
  }
  window.dispatchEvent(
    new CustomEvent(CONSENT_EVENT, { detail: record })
  );
  syncDocumentFlag(true);
  return record;
}

/** Forget the stored choice so the banner can be shown again. */
export function clearConsent() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CONSENT_KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: null }));
  syncDocumentFlag(false);
}

/** @param {(record: ConsentRecord | null) => void} listener */
export function subscribeToConsent(listener) {
  if (typeof window === "undefined") return () => {};
  const handler = (event) => listener(event.detail ?? readConsent());
  window.addEventListener(CONSENT_EVENT, handler);
  // Cross-tab updates
  const storageHandler = (event) => {
    if (event.key === CONSENT_KEY) listener(readConsent());
  };
  window.addEventListener("storage", storageHandler);
  return () => {
    window.removeEventListener(CONSENT_EVENT, handler);
    window.removeEventListener("storage", storageHandler);
  };
}
