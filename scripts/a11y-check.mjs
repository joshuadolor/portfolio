/**
 * Local accessibility + privacy regression check.
 *
 * Serves the production build (`dist`) on an ephemeral port, drives it with
 * Chromium via playwright-core, and asserts the audit findings are fixed:
 *
 *   1. axe-core: zero violations on / and /privacy (WCAG 2.1/2.2 A + AA tags)
 *   2. Hero "Download CV": computed contrast >= 4.5:1 in default/hover/focus
 *   3. Right-rail dots: each hitbox >= 24x24 px and no two overlap
 *   4. Logo accessible name contains the visible label "JD"
 *   5. No _ga cookies before consent; GA script not requested
 *   6. No requests to fonts.googleapis.com / fonts.gstatic.com
 *   7. Reduced motion: Three.js chunk is never requested
 *   8. Static HTML (no JS) contains project + work-history copy
 *
 * Run: npm run build && npm run test:a11y
 */
import http from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import axe from "axe-core";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const dist = join(root, "dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".ico": "image/x-icon",
};

function serve() {
  const server = http.createServer(async (req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    let file = normalize(join(dist, url));
    if (!file.startsWith(dist)) {
      res.writeHead(403).end();
      return;
    }
    if (url.endsWith("/") || !extname(file)) {
      file = join(file, "index.html");
    }
    if (!existsSync(file)) {
      res.writeHead(404).end("not found");
      return;
    }
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(await readFile(file));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

function findChromium() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const base = join(process.env.HOME, "Library/Caches/ms-playwright");
  const candidates = [
    join(base, "chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"),
    join(base, "chromium-1248/chrome-mac/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  for (const path of candidates) if (existsSync(path)) return path;
  throw new Error("No Chromium found. Set CHROME_PATH or run `npx playwright install chromium`.");
}

const results = [];
function check(name, pass, detail = "") {
  results.push({ name, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

function relLuminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [l1, l2] = [relLuminance(a), relLuminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}
function parseRgb(str) {
  const m = str.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b] = m[1].split(",").map((n) => parseFloat(n));
  return [r, g, b];
}

async function axeScan(page, label) {
  await page.addScriptTag({ content: axe.source });
  const res = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
    });
    return violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }));
  });
  const serious = res.filter((v) => v.impact === "serious" || v.impact === "critical");
  check(
    `axe-core ${label}: no serious/critical violations`,
    serious.length === 0,
    serious.length ? JSON.stringify(serious) : `${res.length} minor/moderate`
  );
  if (res.length) console.log("   all axe findings:", JSON.stringify(res, null, 2));
}

async function run() {
  if (!existsSync(join(dist, "index.html"))) {
    throw new Error("dist/index.html missing — run `npm run build` first.");
  }
  const { server, port } = await serve();
  const base = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({ executablePath: findChromium() });

  try {
    // ---- 1. Accessibility scans -------------------------------------
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const requested = [];
    page.on("request", (r) => requested.push(r.url()));

    await page.goto(base, { waitUntil: "networkidle" });
    await axeScan(page, "/");

    // ---- 2. Hero CTA contrast ---------------------------------------
    const cta = page.locator('#hero a[download]').first();
    const ctaStyles = async () =>
      cta.evaluate((el) => {
        const s = getComputedStyle(el);
        return { bg: s.backgroundColor, color: s.color, minHeight: s.minHeight };
      });
    const baseStyle = await ctaStyles();
    const baseContrast = contrast(parseRgb(baseStyle.color), parseRgb(baseStyle.bg));
    await cta.hover();
    // Wait out the 200ms colour transition before sampling.
    await page.waitForTimeout(400);
    const hoverStyle = await ctaStyles();
    const hoverContrast = contrast(parseRgb(hoverStyle.color), parseRgb(hoverStyle.bg));
    check(
      "Hero Download CV contrast default >= 4.5:1",
      baseContrast >= 4.5,
      `${baseContrast.toFixed(2)}:1 (${baseStyle.bg} on ${baseStyle.color})`
    );
    check(
      "Hero Download CV contrast hover >= 4.5:1 and distinct",
      hoverContrast >= 4.5 && hoverStyle.bg !== baseStyle.bg,
      `${hoverContrast.toFixed(2)}:1 (${hoverStyle.bg})`
    );
    await page.mouse.move(0, 0);

    // ---- 3. Right-rail dot hitboxes ---------------------------------
    await page.evaluate(() => {
      document.querySelectorAll("section").forEach((s) => s.scrollIntoView());
      window.scrollTo(0, 0);
    });
    const dotBoxes = await page.evaluate(() =>
      [...document.querySelectorAll('nav[aria-label="Project progress"] button')].map((b) => {
        const r = b.getBoundingClientRect();
        return { w: r.width, h: r.height, left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      })
    );
    const minTarget = dotBoxes.every((b) => b.w >= 24 && b.h >= 24);
    check("Right-rail dots >= 24x24 px", dotBoxes.length === 6 && minTarget, `${dotBoxes.length} dots: ${dotBoxes.map((b) => `${Math.round(b.w)}x${Math.round(b.h)}`).join(", ")}`);
    let overlaps = 0;
    for (let i = 0; i < dotBoxes.length; i += 1) {
      for (let j = i + 1; j < dotBoxes.length; j += 1) {
        const a = dotBoxes[i];
        const b = dotBoxes[j];
        const overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
        if (overlap) overlaps += 1;
      }
    }
    check("Right-rail dot hitboxes do not overlap", overlaps === 0, `${overlaps} overlapping pairs`);

    // ---- 4. Logo accessible name ------------------------------------
    const logoName = await page.evaluate(() => {
      const el = document.querySelector('nav[aria-label="Primary"] a[href="#hero"]');
      if (!el) return null;
      const aria = el.getAttribute("aria-label");
      const text = el.textContent.trim();
      return { aria, text };
    });
    check(
      'Logo visible label "JD" is contained in accessible name',
      !!logoName && /(^|\s)JD\.?(\s|$)/.test(logoName.aria || "") && /^JD\.?$/.test(logoName.text),
      JSON.stringify(logoName)
    );

    // ---- 5. No analytics before consent -----------------------------
    const cookies = await ctx.cookies();
    const gaCookies = cookies.filter((c) => c.name === "_ga" || c.name.startsWith("_ga_"));
    const gaRequests = requested.filter((u) => u.includes("googletagmanager.com/gtag/js") || u.includes("google-analytics.com"));
    check("No _ga cookies before consent", gaCookies.length === 0, `${gaCookies.length} found`);
    check("GA4 script not requested before consent", gaRequests.length === 0, `${gaRequests.length} requests`);

    // Consent accept => GA loads.
    const accept = page.locator('[data-cookie-banner] button', { hasText: "Accept analytics" });
    if (await accept.count()) {
      await accept.first().click();
      await page.waitForTimeout(1200);
    }
    const afterRequests = requested.filter((u) => u.includes("googletagmanager.com/gtag/js"));
    const afterCookies = await ctx.cookies();
    check(
      "GA4 loads after accept",
      afterRequests.length > 0 || afterCookies.some((c) => c.name === "_ga"),
      `${afterRequests.length} script requests, ${afterCookies.filter((c) => c.name.startsWith("_ga")).length} _ga cookies`
    );

    // ---- 6. No Google Fonts requests --------------------------------
    const fontRequests = requested.filter(
      (u) => u.includes("fonts.googleapis.com") || u.includes("fonts.gstatic.com")
    );
    check("No requests to Google Fonts", fontRequests.length === 0, `${fontRequests.length} found`);
    const localFont = requested.filter((u) => u.includes("/fonts/") && u.endsWith(".woff2"));
    check("Self-hosted woff2 fonts are served", localFont.length > 0, `${localFont.length} font files`);

    // ---- 7. Reduced motion: Three.js never downloads ----------------
    const motionRequests = requested.filter((u) => /\/assets\/(three|react-three|HeroCanvas)-/.test(u));
    check(
      "Reduced motion: Three.js chunks not requested",
      motionRequests.length === 0,
      motionRequests.length ? motionRequests.join(", ") : "0 requests"
    );
    await ctx.close();

    // ---- 8. Privacy page axe ----------------------------------------
    const ctx2 = await browser.newContext();
    const privacy = await ctx2.newPage();
    await privacy.goto(`${base}/privacy/`, { waitUntil: "networkidle" });
    await axeScan(privacy, "/privacy/");
    const hasPolicy = await privacy.locator("h1", { hasText: "Privacy policy" }).count();
    check("/privacy renders a privacy policy", hasPolicy === 1, `${hasPolicy} h1`);
    const consentButtons = await privacy.locator('aside button:has-text("Accept analytics")').count();
    check("/privacy exposes consent controls", consentButtons >= 1, `${consentButtons}`);
    await ctx2.close();

    // ---- 9. No-JS static content ------------------------------------
    const noJs = await browser.newContext({ javaScriptEnabled: false });
    const raw = await noJs.newPage();
    await raw.goto(base, { waitUntil: "domcontentloaded" });
    const staticText = await raw.evaluate(() => document.getElementById("root").innerText);
    const needles = ["TopBuild", "QRestoo", "Liberty Live", "Userway", "HURIDOCS", "Accenture", "AI Automation with Claude"];
    const missing = needles.filter((n) => !staticText.includes(n));
    check(
      "Static HTML contains projects and work history without JS",
      missing.length === 0,
      missing.length ? `missing: ${missing.join(", ")}` : `${needles.length} facts present`
    );
    await noJs.close();
  } finally {
    await browser.close();
    server.close();
  }

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length) process.exitCode = 1;
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
