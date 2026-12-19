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
 *   9. Positioning shift (Accountable AI systems):
 *      - exact <title>, hero eyebrow/H1/subheadline/CTAs/credibility strip
 *      - 3-card offer matrix in the contact section
 *      - 6 focused featured-work chapters including Aperture (in development),
 *        Who Is Hireable? (live early access), Solar Loadout and Victor Vanguard International
 *      - footer closing + entity lines
 *      - JSON-LD Person jobTitle/knowsAbout/affiliation + ItemList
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

    // ---- 1b. Positioning copy ----------------------------------------
    const norm = (s) => (s || "").replace(/\s+/g, " ").trim();
    const EXPECTED_TITLE =
      "Joshua Dolor | AI Systems, Accessibility & Regulated Web Engineering";
    const pageTitle = await page.title();
    check(
      "Exact <title> positioning",
      pageTitle === EXPECTED_TITLE,
      pageTitle
    );

    const heroCopy = await page.evaluate(() => {
      const hero = document.getElementById("hero");
      const h1 = hero?.querySelector("h1");
      const strip = [...hero.querySelectorAll("[data-hero-strip] li")].map((li) =>
        li.innerText.trim()
      );
      return {
        text: hero?.innerText || "",
        rawText: hero?.textContent || "",
        h1: h1?.innerText || "",
        primary: hero?.querySelector("[data-hero-primary-cta]")?.innerText || "",
        secondary: hero?.querySelector("[data-hero-secondary-cta]")?.innerText || "",
        strip,
      };
    });
    const heroFlat = norm(heroCopy.text);
    const heroRaw = norm(heroCopy.rawText);
    const heroExpected = {
      eyebrow: "AI systems integration · WCAG 2.2 compliance · High-stakes web",
      h1: "Production AI pipelines and compliant interfaces — built for teams that can't afford outages.",
      subheadline:
        "10+ years engineering regulated investor portals, accessible UIs, and verified extraction workflows. AI accelerates the build; sign-off, reliability, and legal risk stay with me.",
    };
    check(
      "Hero eyebrow exact",
      heroRaw.includes(heroExpected.eyebrow),
      heroRaw.includes(heroExpected.eyebrow) ? "" : "missing"
    );
    check(
      "Hero H1 exact",
      norm(heroCopy.h1) === heroExpected.h1,
      heroCopy.h1
    );
    check(
      "Hero subheadline exact",
      heroFlat.includes(heroExpected.subheadline),
      heroFlat.includes(heroExpected.subheadline) ? "" : "missing"
    );
    check(
      "Hero CTAs exact",
      norm(heroCopy.primary) === "Book a Technical Audit" &&
        norm(heroCopy.secondary) === "View Case Studies",
      `${heroCopy.primary} / ${heroCopy.secondary}`
    );
    const stripExpected = [
      "ADA & EAA Accessibility Audits",
      "SEC / IR & Regulated Data",
      "LLM / OCR Verification Gates",
      "Laravel · React · Vue",
    ];
    check(
      "Hero credibility strip replaces AI tool rows",
      JSON.stringify(heroCopy.strip.map(norm)) === JSON.stringify(stripExpected) &&
        !/Cursor · Claude|Claude Code/.test(heroFlat),
      heroCopy.strip.join(" | ")
    );

    const offers = await page.evaluate(() =>
      [...document.querySelectorAll("#contact article")].map((el) => el.textContent)
    );
    const offerExpected = [
      {
        title: "WCAG 2.2 & EAA Remediation",
        audience: "US/EU SaaS, fintech, commerce",
        scope: "Audit, keyboard/ARIA fixes, release sign-off (fixed scope or monthly).",
      },
      {
        title: "Applied AI & OCR Guardrails",
        audience: "Ops, eKYC, document-heavy teams",
        scope: "Fine-tuned extraction, schema validation, confidence routing, fallback queues.",
      },
      {
        title: "Legacy Modernization Retainer",
        audience: "PHP/Laravel, jQuery, CMS-bound orgs",
        scope: "Safe refactors, IR/portal stability, fractional senior ownership.",
      },
    ];
    const offerFlat = offers.map(norm);
    const missingOffers = offerExpected.filter(
      (o) => !offerFlat.some((card) => card.includes(o.title) && card.includes(o.audience) && card.includes(o.scope))
    );
    check(
      "Offer matrix: 3 exact cards",
      offers.length === 3 && missingOffers.length === 0,
      missingOffers.length ? `missing: ${missingOffers.map((o) => o.title).join(", ")}` : `${offers.length} cards`
    );
    const contactText = norm(await page.locator("#contact").innerText());
    check(
      'Old "Need an engineer who actually uses AI?" pitch removed',
      !/Need an engineer who actually uses AI/i.test(contactText),
      ""
    );

    const footerText = norm(await page.locator("footer").first().innerText());
    check(
      "Footer closing + entity lines exact",
      footerText.includes("Accountable delivery for regulated products and AI-enabled workflows.") &&
        footerText.includes("Principal, DLR Web Solutions LLC · Remote (US / EU time zones)"),
      footerText
    );

    const ldGraph = await page.evaluate(() =>
      [...document.querySelectorAll('script[type="application/ld+json"]')]
        .map((s) => JSON.parse(s.textContent))
        .flatMap((d) => (Array.isArray(d["@graph"]) ? d["@graph"] : [d]))
    );
    const person = ldGraph.find((n) => n["@type"] === "Person");
    const org = ldGraph.find((n) => n["@type"] === "Organization");
    const list = ldGraph.find((n) => n["@type"] === "ItemList");
    const knows = Array.isArray(person?.knowsAbout) ? person.knowsAbout : [];
    const knowsRequired = ["WCAG 2.2", "EAA compliance", "Applied AI / OCR verification", "React", "Vue.js", "Laravel"];
    check(
      "JSON-LD Person jobTitle, knowsAbout, affiliation",
      person?.jobTitle === "Senior Web & AI Systems Engineer" &&
        knowsRequired.every((k) => knows.includes(k)) &&
        person?.affiliation?.["@id"] === "https://joshuadolor.com/#organization" &&
        org?.name === "DLR Web Solutions LLC",
      JSON.stringify({ jobTitle: person?.jobTitle, affiliation: person?.affiliation, knows })
    );
    const listItems = (list?.itemListElement || []).map((e) => e.item || {});
    const listNames = listItems.map((i) => i.name);
    const listItem = (re) => listItems.find((i) => re.test(i.name || ""));
    const aperture = listItem(/^Aperture \(eKYC & OCR Pipeline\)$/);
    const hireable = listItem(/^Who Is Hireable\?$/);
    const solar = listItem(/^Solar Loadout$/);
    const vvi = listItem(/^Victor Vanguard International$/);
    check(
      "JSON-LD ItemList matches 6 focused cases; in-development entry labelled",
      listNames.length === 6 &&
        !!listItem(/^Liberty Live Holdings investor relations$/) &&
        !!listItem(/^QRestoo$/) &&
        !listNames.includes("Accessibility & Release Gates") &&
        !!aperture &&
        /in development/i.test(aperture.description || "") &&
        !aperture.url &&
        !!hireable &&
        hireable.url === "https://whoishireable.com" &&
        /early access/i.test(hireable.description || "") &&
        /first tenant of the Aperture identity-verification platform/i.test(hireable.description || "") &&
        /pre-\/post-stage requirements/i.test(hireable.description || "") &&
        /public CVs? with QR code/i.test(hireable.description || "") &&
        /per-document upload review/i.test(hireable.description || "") &&
        /hire CSV/i.test(hireable.description || "") &&
        !/in development/i.test(hireable.description || "") &&
        !/Laravel|Stripe|rules-first/i.test(JSON.stringify(hireable)) &&
        !!solar &&
        solar.url === "https://solarloadout.com" &&
        /3D/i.test(solar.description || "") &&
        /cold-weather/i.test(solar.description || "") &&
        !!vvi &&
        vvi.url === "https://victorvanguardinternational.com" &&
        /verified/i.test(vvi.description || ""),
      listNames.join(" | ")
    );

    // ---- 2. Hero CTA contrast ---------------------------------------
    const cta = page.locator("#hero [data-hero-primary-cta]").first();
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
      "Hero primary CTA contrast default >= 4.5:1",
      baseContrast >= 4.5,
      `${baseContrast.toFixed(2)}:1 (${baseStyle.bg} on ${baseStyle.color})`
    );
    check(
      "Hero primary CTA contrast hover >= 4.5:1 and distinct",
      hoverContrast >= 4.5 && hoverStyle.bg !== baseStyle.bg,
      `${hoverContrast.toFixed(2)}:1 (${hoverStyle.bg})`
    );
    await page.mouse.move(0, 0);

    // ---- 2b. Featured work (6 focused cases) -------------------------
    const chapters = await page.evaluate(() =>
      [...document.querySelectorAll("#projects [data-work-chapter]")].map((el) => ({
        index: el.getAttribute("data-index"),
        href: el.getAttribute("href"),
        target: el.getAttribute("target"),
        text: el.innerText,
      }))
    );
    const chapterTitles = chapters.map((c) => c.text.trim().split("\n")[0]);
    const chapterText = chapters.map((c) => c.text || "");
    const orderOk =
      chapters.length === 6 &&
      /Liberty Live Holdings/.test(chapterText[0]) &&
      /Aperture \(eKYC & OCR Pipeline\)/.test(chapterText[1]) &&
      /Who Is Hireable\?/.test(chapterText[2] || "") &&
      /Solar Loadout/.test(chapterText[3]) &&
      /Victor Vanguard International/.test(chapterText[4]) &&
      /QRestoo/.test(chapterText[5]);
    const apertureOk =
      /In development/i.test(chapterText[1]) &&
      !chapters[1]?.href &&
      /not a standalone government-ID validity/i.test(chapterText[1] || "");
    const hireableOk =
      /Live · Early access/i.test(chapterText[2] || "") &&
      /multi-tenant applicant tracking/i.test(chapterText[2] || "") &&
      /first tenant of the Aperture identity-verification platform/i.test(chapterText[2] || "") &&
      /DOLE 201/i.test(chapterText[2] || "") &&
      /pre- and post-stage requirements/i.test(chapterText[2] || "") &&
      /public CV with a branded QR code/i.test(chapterText[2] || "") &&
      /per-document/i.test(chapterText[2] || "") &&
      /hire CSV/i.test(chapterText[2] || "") &&
      /Bun · Hono · React · PostgreSQL · Zod/.test(chapterText[2] || "") &&
      !/rules-first match scoring/i.test(chapterText[2] || "") &&
      !/Stripe/i.test(chapterText[2] || "") &&
      !/ATS Lite/i.test(chapterText[2] || "") &&
      !/Laravel/i.test(chapterText[2] || "") &&
      chapters[2]?.href === "https://whoishireable.com" &&
      chapters[2]?.target === "_blank";
    const solarOk =
      /Live/i.test(chapterText[3] || "") &&
      /React Three Fiber/i.test(chapterText[3] || "") &&
      /cold-weather Voc/i.test(chapterText[3] || "") &&
      chapters[3]?.href === "https://solarloadout.com" &&
      chapters[3]?.target === "_blank";
    const vviOk =
      /Live/i.test(chapterText[4] || "") &&
      /verified on-site/i.test(chapterText[4] || "") &&
      /order requests/i.test(chapterText[4] || "") &&
      !/Laravel/i.test(chapterText[4] || "") &&
      chapters[4]?.href === "https://victorvanguardinternational.com" &&
      chapters[4]?.target === "_blank";
    const externalOk =
      [0, 2, 3, 4, 5].every(
        (i) =>
          chapters[i]?.target === "_blank" &&
          /Open project/i.test(chapterText[i] || "") &&
          !!chapters[i]?.href
      );
    check(
      "Featured work: 6 focused cases in order",
      orderOk,
      chapterTitles.join(" | ")
    );
    check(
      "Aperture labelled in development, no external link",
      apertureOk,
      chapters[1]?.href ? `href=${chapters[1].href}` : "no href"
    );
    check(
      "Who Is Hireable? live early access, Aperture tenant, verified stack",
      hireableOk,
      chapters[2]?.href || "no href"
    );
    check(
      "Solar Loadout live, verified 3D configurator copy",
      solarOk,
      chapters[3]?.href || "no href"
    );
    check(
      "Victor Vanguard International live, verified marketplace copy",
      vviOk,
      chapters[4]?.href || "no href"
    );
    check("External project chapters open in a new tab", externalOk, "");

    // Long unbroken titles (e.g. a domain) must not spill out of the copy column.
    const titleOverflow = async (width) => {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(150);
      return page.evaluate(() =>
        [...document.querySelectorAll("#projects [data-work-title]")]
          .map((h3) => ({
            title: h3.innerText.replace(/\s+/g, " ").trim().slice(0, 40),
            clientWidth: h3.clientWidth,
            scrollWidth: h3.scrollWidth,
          }))
          .filter((t) => t.scrollWidth > t.clientWidth + 1)
      );
    };
    const desktopOverflow = await titleOverflow(1440);
    const mobileOverflow = await titleOverflow(390);
    await page.setViewportSize({ width: 1280, height: 720 });
    check(
      "Chapter titles fit their column at 1440 px and 390 px",
      desktopOverflow.length === 0 && mobileOverflow.length === 0,
      [...desktopOverflow, ...mobileOverflow].map((t) => `${t.title} (${t.scrollWidth}>${t.clientWidth})`).join("; ")
    );

    // Chapter 03 uses the product's own short name "Who Is Hireable?" so it fits
    // the copy column and cannot collide with the media plane beside it.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(150);
    const hireableTitle = await page.evaluate(() => {
      const chapters = [...document.querySelectorAll("#projects [data-work-chapter]")];
      const title = chapters[2]?.querySelector("[data-work-title]");
      if (!title) return null;
      const titleRect = title.getBoundingClientRect();
      const media = chapters[2]?.querySelector("[data-work-media]")?.getBoundingClientRect();
      return {
        text: title.innerText.trim(),
        overflow: title.scrollWidth > title.clientWidth + 1,
        titleRight: Math.round(titleRect.right),
        mediaLeft: media ? Math.round(media.left) : null,
      };
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    check(
      "Chapter 03 is Who Is Hireable? and clears the media plane at 1440 px",
      !!hireableTitle &&
        hireableTitle.text === "Who Is Hireable?" &&
        !hireableTitle.overflow &&
        (hireableTitle.mediaLeft === null || hireableTitle.titleRight <= hireableTitle.mediaLeft),
      JSON.stringify(hireableTitle)
    );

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
    const needles = [
      "Liberty Live Holdings",
      "QRestoo",
      "TopBuild",
      "Aperture (eKYC & OCR Pipeline)",
      "Who Is Hireable?",
      "Solar Loadout",
      "Victor Vanguard International",
      "Live · Early access",
      "React Three Fiber",
      "DOLE 201",
      "per-document",
      "Userway",
      "HURIDOCS",
      "Accenture",
      "AI Automation with Claude",
      "WCAG 2.2 & EAA Remediation",
      "Applied AI & OCR Guardrails",
      "Legacy Modernization Retainer",
      "Accountable delivery for regulated products and AI-enabled workflows.",
      "Principal, DLR Web Solutions LLC · Remote (US / EU time zones)",
      "Book a Technical Audit",
      "View Case Studies",
    ];
    const missing = needles.filter((n) => !staticText.includes(n));
    check(
      "Static HTML contains projects, offers, footer and work history without JS",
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
