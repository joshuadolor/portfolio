import { offers } from "../../data/offers";

/**
 * Static three-card offer matrix.
 * Cards are not clickable; real contact actions live below in ContactSection.
 */
export default function OfferMatrix() {
  return (
    <ul className="grid list-none grid-cols-1 gap-4 p-0 m-0 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map((offer, idx) => (
        <li key={offer.title} className="h-full">
          <article className="flex h-full flex-col gap-2.5 rounded-2xl border border-white/10 bg-surface/85 p-6">
            <span
              className="text-xs font-semibold tabular-nums tracking-[0.18em] text-primary"
              aria-hidden="true"
            >
              {String(idx + 1).padStart(2, "0")}
            </span>
            <h3 className="font-display text-2xl leading-[1.1] tracking-tight text-paper">
              {offer.title}
            </h3>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-secondary">
              {offer.audience}
            </p>
            <p className="text-base leading-relaxed text-paper/80">
              {offer.scope}
            </p>
          </article>
        </li>
      ))}
    </ul>
  );
}
