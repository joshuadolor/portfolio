import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contactMethods, socialLinks } from "../../data/contact";
import OfferMatrix from "../OfferMatrix/OfferMatrix";
import SocialLinks from "../SocialLinks";

gsap.registerPlugin(ScrollTrigger);

/**
 * Finale section — room for the expanded contact WebGL on the right.
 */
export default function ContactSection() {
  const scopeRef = useRef(null);
  const email =
    contactMethods.find((m) => m.icon === "email") || contactMethods[0];
  const phone = contactMethods.find((m) => m.icon === "phone");

  useEffect(() => {
    const root = scopeRef.current;
    if (!root) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bits = root.querySelectorAll("[data-contact]");

    if (reduced) {
      gsap.set(bits, { clearProps: "all" });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        bits,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 70%",
            end: "top 35%",
            scrub: true,
          },
        }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={scopeRef}
      className="relative z-10 py-24 md:py-32 px-6 border-t border-white/5 overflow-hidden"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-dark via-dark/90 to-dark/70 md:to-dark/45"
        aria-hidden="true"
      />

      <div className="relative max-w-content mx-auto w-full">
        <div>
          <p
            data-contact
            className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary mb-4"
          >
            Engagements
          </p>
          <h2
            id="contact-heading"
            data-contact
            className="font-display text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[1.05] tracking-tight text-paper max-w-[18ch]"
          >
            Choose the engagement that matches the risk.
          </h2>
          <p
            data-contact
            className="mt-6 text-mute text-lg max-w-[42ch] leading-relaxed"
          >
            Scoped work with a named owner. Every engagement ends with evidence
            you can hand to engineering, legal, or an auditor.
          </p>

          <div data-contact className="mt-10">
            <OfferMatrix />
          </div>

          <div data-contact className="mt-12 flex flex-col gap-3">
            {email && (
              <a
                href={email.href}
                className="font-display text-2xl md:text-4xl text-primary hover:text-secondary transition-colors duration-200 w-fit cursor-pointer"
              >
                {email.value}
              </a>
            )}
            {phone && (
              <a
                href={phone.href}
                className="text-mute hover:text-paper transition-colors duration-200 w-fit cursor-pointer"
              >
                {phone.value}
              </a>
            )}
            <a
              href="./JoshuaDolor.pdf"
              download
              className="text-sm text-mute hover:text-paper transition-colors duration-200 underline-offset-2 hover:underline w-fit cursor-pointer"
            >
              Download CV (PDF)
            </a>
          </div>

          <div data-contact className="mt-14">
            <SocialLinks links={socialLinks} />
          </div>
        </div>

        <aside
          data-contact
          className="mt-16 max-w-sm"
          aria-label="Working notes"
        >
          <p className="quote-pill">
            Move fast where it&apos;s safe. Put a signature on what ships.
          </p>
          <dl className="mt-8 space-y-4 text-sm">
            <div className="flex justify-between gap-6 border-t border-white/10 pt-4">
              <dt className="text-mute">Focus</dt>
              <dd className="text-paper text-right">
                Applied AI · Accessibility · Regulated web
              </dd>
            </div>
            <div className="flex justify-between gap-6 border-t border-white/10 pt-4">
              <dt className="text-mute">Stack</dt>
              <dd className="text-paper text-right">Laravel · React · Vue</dd>
            </div>
            <div className="flex justify-between gap-6 border-t border-white/10 pt-4">
              <dt className="text-mute">Based</dt>
              <dd className="text-paper text-right">
                Remote · US / EU time zones
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
