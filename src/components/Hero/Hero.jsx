import { useEffect, useRef } from "react";
import gsap from "gsap";
import { heroCopy } from "../../data/site";
import { scrollToHash } from "../../lib/scrollToHash";

/**
 * Welcome → settle (Robin-inspired).
 * WebGL lives in PersistentScene (fixed), not here.
 */
export default function Hero({
  brand = heroCopy.brand,
  entity = heroCopy.entity,
  eyebrow = heroCopy.eyebrow,
  headline = heroCopy.headline,
  subhead = heroCopy.subhead,
  primaryCta = heroCopy.primaryCta,
  secondaryCta = heroCopy.secondaryCta,
  credibility = heroCopy.credibility,
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const name = root.querySelector("[data-hero-name]");
    const after = root.querySelectorAll("[data-hero-after]");

    if (reduced) {
      gsap.set([name, ...after], { clearProps: "all" });
      return undefined;
    }

    const ctx = gsap.context(() => {
      // Phase 1 — headline alone in the void (welcome)
      gsap.set(name, { opacity: 0, y: 28 });
      gsap.set(after, { opacity: 0, y: 18 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.to(name, {
        opacity: 1,
        y: 0,
        duration: 1.1,
        delay: 0.15,
      })
        // Hold the quiet moment, then bring the rest
        .to(
          after,
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.08,
          },
          "+=0.85"
        );
    }, root);

    return () => ctx.revert();
  }, []);

  const goTo = (hash, targetId) => (e) => {
    e.preventDefault();
    scrollToHash(hash);
    document.getElementById(targetId)?.focus({ preventScroll: true });
  };

  return (
    <section
      ref={rootRef}
      id="hero"
      aria-labelledby="hero-heading"
      className="relative z-10 min-h-[100svh] flex flex-col justify-between overflow-hidden px-6 pt-28 pb-10 md:pt-32 md:pb-12"
    >
      <div className="relative max-w-content w-full mx-auto">
        <p
          data-hero-after
          className="text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-paper"
        >
          {brand}
          <span className="text-mute"> · {entity}</span>
        </p>
        <p
          data-hero-after
          className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-secondary"
        >
          {eyebrow}
        </p>
        <h1
          id="hero-heading"
          data-hero-name
          className="mt-4 max-w-[21ch] font-display outline-name text-[clamp(2.4rem,5.4vw,4.5rem)] leading-[1.04] tracking-tight"
        >
          {headline}
        </h1>
        <p
          data-hero-after
          className="mt-6 max-w-[58ch] text-base md:text-lg leading-relaxed text-paper/80"
        >
          {subhead}
        </p>
      </div>

      <div
        data-hero-after
        className="relative max-w-content w-full mx-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-8"
      >
        <div className="flex flex-wrap gap-3">
          <a
            href={primaryCta.href}
            data-hero-primary-cta
            onClick={goTo(primaryCta.href, "contact")}
            className="inline-flex min-h-11 cursor-pointer items-center px-5 py-2.5 rounded-pill bg-action text-white text-sm font-semibold hover:bg-action-strong focus-visible:bg-action-strong active:bg-action-strong transition-colors duration-200"
          >
            {primaryCta.label}
          </a>
          <a
            href={secondaryCta.href}
            data-hero-secondary-cta
            onClick={goTo(secondaryCta.href, "projects")}
            className="inline-flex min-h-11 cursor-pointer items-center px-5 py-2.5 rounded-pill border border-white/15 text-paper text-sm font-semibold hover:border-primary hover:text-primary transition-colors duration-200"
          >
            {secondaryCta.label}
          </a>
        </div>

        <ul
          data-hero-strip
          aria-label="Areas of practice"
          className="list-none p-0 m-0 flex flex-wrap gap-x-4 gap-y-1.5 text-sm leading-relaxed text-mute sm:max-w-[18rem] sm:flex-col sm:items-end sm:text-right"
        >
          {credibility.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
