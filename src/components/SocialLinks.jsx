const GitHubIcon = () => (
  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const WhatsAppIcon = () => (
  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.407 3.481 2.241 2.242 3.48 5.23 3.479 8.411-.004 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884 0 2.225.569 3.891 1.732 5.634l-.999 3.648 3.756-.973zm8.967-7.335c.32-.16.32-.53.001-.89l-1.055-1.055c-.32-.32-.89-.32-1.21 0l-.367.367c-.21.21-.452.241-.75.093-.298-.148-.992-.352-1.892-1.154-.7-.622-1.173-1.391-1.31-1.628-.137-.236-.015-.363.103-.481l.365-.365c.12-.119.16-.279.08-.439l-.511-1.31c-.08-.16-.32-.53-.64-.53s-.64.21-.84.41c-.2.2-.64.63-.64 1.54s.66 1.79.75 1.92c.09.13 1.3 1.99 3.16 2.79.44.19.78.31 1.05.39.44.14.84.12 1.16.07.35-.05 1.08-.44 1.23-.87s.15-.81.11-.89z" />
  </svg>
);

const iconByLabel = {
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
  WhatsApp: WhatsAppIcon,
};

export default function SocialLinks({ links = [] }) {
  return (
    <nav aria-label="Social profiles">
      <ul className="flex flex-wrap gap-6 list-none p-0 m-0">
        {links.map((item) => {
          const Icon =
            typeof item.iconComponent === "function"
              ? item.iconComponent
              : iconByLabel[item.label];
          const isProfile = item.label === "GitHub" || item.label === "LinkedIn";
          return (
            <li key={item.label}>
              <a
                className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md text-mute hover:text-paper transition-colors duration-200"
                href={item.href}
                target="_blank"
                rel={isProfile ? "me noopener noreferrer" : "noopener noreferrer"}
                aria-label={`${item.label} (opens in a new tab)`}
              >
                {Icon ? <Icon /> : item.svg ?? null}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
