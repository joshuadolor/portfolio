import { siteMeta, privacySections } from "../data/privacy";
import CookieConsent, {
  ConsentSettingsButton,
} from "../components/CookieConsent";
import { writeConsent } from "../lib/consent";
import { loadAnalytics, unloadAnalyticsCookies } from "../lib/analytics";

/**
 * /privacy — static, server-rendered page. Linked from the footer, the hero
 * (imprint) and the cookie banner.
 */
export default function Privacy() {
  return (
    <div className="min-h-screen bg-dark text-paper">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="border-b border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-content items-center justify-between">
          <a
            href="/"
            aria-label="JD. — Joshua Dolor, home"
            className="text-2xl font-bold tracking-tighter text-paper no-underline"
          >
            <span aria-hidden="true">
              JD<span className="text-primary">.</span>
            </span>
          </a>
          <a
            href="/"
            className="text-sm text-mute hover:text-paper transition-colors"
          >
            ← Back to site
          </a>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[46rem] px-6 py-16 md:py-24"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
          Legal
        </p>
        <h1 className="mt-3 font-display text-4xl md:text-6xl leading-[0.98] tracking-tight">
          Privacy policy
        </h1>
        <p className="mt-4 text-mute">
          Last updated {siteMeta.updated}. This policy explains how{" "}
          {siteMeta.siteName} handles personal data under the EU General Data
          Protection Regulation (GDPR) and Spain&rsquo;s LSSI-CE (Ley 34/2002).
        </p>

        <div className="mt-12 space-y-10">
          {privacySections.map((section) => (
            <section key={section.id} aria-labelledby={`privacy-${section.id}`}>
              <h2
                id={`privacy-${section.id}`}
                className="font-display text-2xl md:text-3xl tracking-tight text-paper"
              >
                {section.title}
              </h2>
              {section.body.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="mt-3 text-paper/85 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <aside
          className="mt-14 rounded-2xl border border-white/15 bg-surface p-6"
          aria-labelledby="privacy-controls"
        >
          <h2
            id="privacy-controls"
            className="font-display text-xl tracking-tight text-paper"
          >
            Your analytics choice
          </h2>
          <p className="mt-2 text-sm text-mute leading-relaxed">
            You can change or withdraw consent at any time. Clearing your choice
            reopens the cookie banner.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                writeConsent("denied");
                unloadAnalyticsCookies();
              }}
              className="min-h-11 rounded-pill border border-white/30 px-5 py-2.5 text-sm font-semibold text-paper hover:border-white/60 hover:bg-white/5 transition-colors"
            >
              Reject analytics
            </button>
            <button
              type="button"
              onClick={() => {
                writeConsent("granted");
                loadAnalytics();
              }}
              className="min-h-11 rounded-pill bg-action px-5 py-2.5 text-sm font-semibold text-white hover:bg-action-strong transition-colors"
            >
              Accept analytics
            </button>
          </div>
        </aside>

        <div className="mt-14 border-t border-white/10 pt-6 text-sm text-mute">
          <p>
            Controller: {siteMeta.controllerName} ({siteMeta.controllerBusiness}),{" "}
            {siteMeta.region}, {siteMeta.country}.
          </p>
          <p className="mt-1">
            Contact:{" "}
            <a
              className="text-primary hover:text-secondary underline underline-offset-2"
              href={`mailto:${siteMeta.email}`}
            >
              {siteMeta.email}
            </a>{" "}
            ·{" "}
            <a
              className="text-primary hover:text-secondary underline underline-offset-2"
              href={siteMeta.phoneHref}
            >
              {siteMeta.phone}
            </a>
          </p>
        </div>
      </main>

      <footer className="border-t border-white/5 px-6 py-8 text-sm text-mute">
        <div className="mx-auto flex max-w-content flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Joshua Dolor</p>
          <div className="flex items-center gap-4">
            <a href="/" className="hover:text-paper transition-colors">
              Home
            </a>
            <a
              href="/privacy"
              aria-current="page"
              className="hover:text-paper transition-colors"
            >
              Privacy
            </a>
            <ConsentSettingsButton />
          </div>
        </div>
      </footer>

      <CookieConsent />
    </div>
  );
}
