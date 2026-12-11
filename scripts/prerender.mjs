/**
 * Injects server-rendered HTML into the client build.
 *
 * Run after `vite build` and `vite build --ssr src/entry-server.jsx`.
 * Replaces the <!--app-html--> placeholder in each emitted page so crawlers,
 * AI agents and link unfurlers get full content without executing JavaScript.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const ssrEntry = join(root, ".ssr", "entry-server.js");
const PLACEHOLDER = "<!--app-html-->";

const { renderHome, renderPrivacy } = await import(pathToFileURL(ssrEntry).href);

const pages = [
  { file: join(distDir, "index.html"), render: renderHome, name: "home" },
  { file: join(distDir, "privacy", "index.html"), render: renderPrivacy, name: "privacy" },
];

for (const page of pages) {
  const template = await readFile(page.file, "utf8");
  if (!template.includes(PLACEHOLDER)) {
    throw new Error(`${page.name}: ${PLACEHOLDER} not found in ${page.file}`);
  }
  const html = page.render();
  await writeFile(page.file, template.replace(PLACEHOLDER, html), "utf8");
  console.log(`prerendered ${page.name.padEnd(8)} ${(html.length / 1024).toFixed(1)} kB`);
}
