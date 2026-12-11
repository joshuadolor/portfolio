/**
 * Shared hash navigation helper.
 *
 * Lives outside SmoothScrollProvider so that the provider file only exports
 * components (React Fast Refresh requirement).
 */

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function scrollToHash(hash) {
  if (!hash || hash === "#") return;
  const id = hash.replace("#", "");
  const el = document.getElementById(id);
  if (!el) return;

  if (prefersReducedMotion()) {
    el.scrollIntoView({ behavior: "auto" });
    return;
  }

  const lenis = window.__lenis;
  if (lenis?.scrollTo) {
    lenis.scrollTo(el, { offset: -80 });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}
