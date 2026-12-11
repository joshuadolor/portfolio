import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SECTION_MODES = [
  { id: "hero", mode: "hero" },
  { id: "projects", mode: "work" },
  { id: "experience", mode: "experience" },
  { id: "skills", mode: "skills" },
  { id: "contact", mode: "contact" },
];

function pickActiveMode() {
  const mid = window.innerHeight * 0.42;
  let best = { mode: "hero", score: -Infinity };

  SECTION_MODES.forEach(({ id, mode }) => {
    const el = document.getElementById(id);
    if (!el) return;
    const r = el.getBoundingClientRect();
    // How close the section center is to the reading band
    const center = (r.top + r.bottom) / 2;
    const score = -Math.abs(center - mid) + Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    if (score > best.score && r.bottom > 80 && r.top < window.innerHeight - 80) {
      best = { mode, score };
    }
  });

  const chapters = document.querySelectorAll("[data-work-chapter]");
  let chapter = 0;
  chapters.forEach((ch, i) => {
    const r = ch.getBoundingClientRect();
    if (r.top <= mid && r.bottom >= mid) chapter = i;
  });

  return { mode: best.mode, chapter };
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Fixed WebGL layer + scroll/section drivers (Robin: canvas always present).
 *
 * The Three.js bundle is fetched with a dynamic `import()` and only when the
 * visitor has NOT asked for reduced motion. Reduced-motion visitors never
 * request the chunk.
 */
export default function PersistentScene() {
  const [Canvas, setCanvas] = useState(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;
    window.__sceneScroll = 0;
    window.__sceneMode = "hero";
    window.__sceneChapter = 0;

    if (prefersReducedMotion()) return undefined;

    // Defer the ~1 MB chunk until the browser is idle so it never competes
    // with first paint or the privacy/consent work.
    const load = () => {
      import("../Hero/HeroCanvas")
        .then((mod) => {
          if (!cancelledRef.current) setCanvas(() => mod.default);
        })
        .catch(() => {
          /* WebGL bundle failed — the static hero remains fully usable. */
        });
    };

    const hasIdle = typeof window.requestIdleCallback === "function";
    const idleId = hasIdle
      ? window.requestIdleCallback(load, { timeout: 2000 })
      : window.setTimeout(load, 200);

    const apply = () => {
      const { mode, chapter } = pickActiveMode();
      window.__sceneMode = mode;
      window.__sceneChapter = chapter;
    };

    const scrollSt = ScrollTrigger.create({
      start: 0,
      end: "max",
      scrub: true,
      onUpdate: (self) => {
        window.__sceneScroll = self.progress;
        apply();
      },
    });

    apply();

    const refresh = () => {
      ScrollTrigger.refresh();
      apply();
    };
    window.addEventListener("load", refresh);
    const t = window.setTimeout(refresh, 500);

    return () => {
      cancelledRef.current = true;
      if (hasIdle) window.cancelIdleCallback?.(idleId);
      else window.clearTimeout(idleId);
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
      scrollSt.kill();
    };
  }, []);

  if (!Canvas) return null;

  return <Canvas active />;
}
