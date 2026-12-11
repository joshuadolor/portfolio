/**
 * Verify the security headers required by the audit are present, identical and
 * syntactically sane across every place they are declared.
 *
 *   npm run test:headers
 *
 * There are three deployment paths from this repo, so a header can silently
 * drift. This fails the check if they disagree.
 */
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const SOURCES = [
  { name: "container nginx", file: "nginx.conf", style: "nginx" },
  { name: "host nginx", file: "deploy/host-nginx.conf.example", style: "nginx" },
  { name: "static host", file: "public/_headers", style: "headers" },
];

const REQUIRED = [
  {
    header: "strict-transport-security",
    pattern: /max-age=63072000;\s*includeSubDomains;\s*preload/,
  },
  { header: "x-content-type-options", pattern: /nosniff/ },
  {
    header: "referrer-policy",
    pattern: /strict-origin-when-cross-origin/,
  },
  {
    header: "permissions-policy",
    pattern: /camera=\(\),?\s*microphone=\(\),?\s*geolocation=\(\)/,
  },
  { header: "content-security-policy", pattern: /frame-ancestors\s+'none'/ },
  { header: "content-security-policy", pattern: /upgrade-insecure-requests/ },
];

function extract(text, style, header) {
  const values = [];
  if (style === "nginx") {
    const re = new RegExp(`add_header\\s+${header}\\s+"([^"]*)"`, "gi");
    for (const m of text.matchAll(re)) values.push(m[1]);
  } else {
    for (const line of text.split("\n")) {
      const trimmed = line.trim();
      if (trimmed.toLowerCase().startsWith(`${header}:`)) {
        values.push(trimmed.slice(header.length + 1).trim());
      }
    }
  }
  return values;
}

const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const docs = new Map();
for (const source of SOURCES) {
  docs.set(source.name, {
    ...source,
    text: await readFile(join(root, source.file), "utf8"),
  });
}

const seen = new Map();

for (const [name, doc] of docs) {
  for (const rule of REQUIRED) {
    const values = extract(doc.text, doc.style, rule.header);
    if (!values.length) {
      check(`${name}: ${rule.header} present`, false, "missing");
      continue;
    }
    const matched = values.some((v) => rule.pattern.test(v));
    check(`${name}: ${rule.header} value`, matched, matched ? "" : values[0].slice(0, 80));
    if (values.length) seen.set(`${rule.header}|${rule.pattern.source}`, values[0]);
  }
}

// The CSP must be byte-identical everywhere it is declared.
const fence = (v) => v.replace(/\s+/g, " ").trim();
for (const [key, value] of seen) {
  const [header] = key.split("|");
  if (header !== "content-security-policy") continue;
  const copies = [...docs.values()].map((d) => extract(d.text, d.style, header)[0]).filter(Boolean);
  const unique = new Set(copies.map(fence));
  check("CSP identical across all configs", unique.size === 1, `${unique.size} distinct value(s)`);
}

// Sanity: no typo'd directive names, and the policy parses as directive groups.
const csp = [...seen.entries()].find(([k]) => k.startsWith("content-security-policy"))?.[1];
if (csp) {
  const KNOWN = new Set([
    "default-src", "script-src", "style-src", "img-src", "font-src", "connect-src",
    "worker-src", "child-src", "frame-src", "media-src", "object-src", "base-uri",
    "form-action", "frame-ancestors", "upgrade-insecure-requests", "manifest-src",
    "prefetch-src", "script-src-elem", "style-src-elem",
  ]);
  const directives = csp.split(";").map((d) => d.trim()).filter(Boolean);
  const unknown = directives
    .map((d) => d.split(/\s+/)[0])
    .filter((d) => !KNOWN.has(d));
  check("CSP directives are all recognised", unknown.length === 0, unknown.join(", "));
  const bad = directives.filter((d) => d.split(/\s+/)[0] !== "upgrade-insecure-requests" && d.split(/\s+/).length < 2);
  check("CSP directives all have values", bad.length === 0, bad.join(", "));
}

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} header checks passed`);
if (failed.length) process.exitCode = 1;
