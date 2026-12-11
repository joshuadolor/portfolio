/**
 * Fetch the site's Google Fonts subsets and self-host them.
 *
 *   npm run fonts
 *
 * Writes public/fonts/*.woff2 (latin + latin-ext only) and regenerates
 * src/styles/fonts.css. The site then loads fonts same-origin: no requests to
 * fonts.googleapis.com or fonts.gstatic.com at runtime.
 *
 * Re-run this only when changing families, weights or styles.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fontsDir = join(root, "public", "fonts");
const cssOut = join(root, "src", "styles", "fonts.css");

// Only the faces the design actually uses.
const FAMILIES = [
  "Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,500",
  "Source+Sans+3:ital,wght@0,400;0,500;0,600;0,700;1,400",
];

const SUBSETS = new Set(["latin", "latin-ext"]);

// Modern UA makes Google serve woff2 rather than ttf.
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

const url = `https://fonts.googleapis.com/css2?${FAMILIES.map(
  (f) => `family=${f}`
).join("&")}&display=swap`;

const css = await fetch(url, { headers: { "User-Agent": UA } }).then((r) => {
  if (!r.ok) throw new Error(`Google Fonts CSS responded ${r.status}`);
  return r.text();
});

await mkdir(fontsDir, { recursive: true });

const blocks = [...css.matchAll(/\/\* ([a-z-]+) \*\/\s*@font-face \{([\s\S]*?)\}/g)];
const faces = [];
const downloaded = new Map();

for (const [, subset, body] of blocks) {
  if (!SUBSETS.has(subset)) continue;

  const family = body.match(/font-family: '([^']+)'/)[1];
  const style = body.match(/font-style: (\w+)/)[1];
  const weight = body.match(/font-weight: (\d+)/)[1];
  const src = body.match(/url\((https:\/\/[^)]+)\)/)[1];
  const range = body.match(/unicode-range: ([^;]+);/)[1];

  const slug = `${family.toLowerCase().replace(/\s+/g, "-")}-${weight}${
    style === "italic" ? "-italic" : ""
  }-${subset}.woff2`;

  if (!downloaded.has(slug)) {
    const buf = Buffer.from(
      await fetch(src, { headers: { "User-Agent": UA } }).then((r) => {
        if (!r.ok) throw new Error(`${src} responded ${r.status}`);
        return r.arrayBuffer();
      })
    );
    await writeFile(join(fontsDir, slug), buf);
    downloaded.set(slug, buf.length);
    console.log(`  ${slug.padEnd(46)} ${(buf.length / 1024).toFixed(0)} kB`);
  }

  faces.push(
    `@font-face {\n  font-family: '${family}';\n  font-style: ${style};\n  font-weight: ${weight};\n  font-display: swap;\n  src: url('/fonts/${slug}') format('woff2');\n  unicode-range: ${range};\n}`
  );
}

const header = `/* Self-hosted web fonts (latin + latin-ext). No requests to Google Fonts.
   Files live in public/fonts and are served same-origin. Regenerate with
   \`npm run fonts\` (scripts/fetch-fonts.mjs). */\n\n`;

await writeFile(cssOut, header + faces.join("\n\n") + "\n", "utf8");
console.log(`\n${downloaded.size} woff2 files -> public/fonts`);
console.log(`${faces.length} @font-face rules -> src/styles/fonts.css`);
