import { ConsentSettingsButton } from "../components/CookieConsent";

export default function Footer({
  copyright = "© 2026 Joshua Dolor",
  closingLine,
  businessLine,
  businessHref,
}) {
  return (
    <footer className="py-8 px-6 border-t border-white/5 text-mute text-sm">
      <div className="max-w-content mx-auto">
        {closingLine ? (
          <p className="text-paper/80 mb-4 max-w-[52ch] leading-relaxed">
            {closingLine}
          </p>
        ) : null}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p>{copyright}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="/privacy"
              className="text-mute hover:text-paper transition-colors underline-offset-2 hover:underline"
            >
              Privacy
            </a>
            <ConsentSettingsButton className="text-mute hover:text-paper transition-colors" />
            {businessLine &&
              (businessHref ? (
                <a
                  href={businessHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-mute hover:text-paper transition-colors underline-offset-2 hover:underline"
                >
                  {businessLine}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <p>{businessLine}</p>
              ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
