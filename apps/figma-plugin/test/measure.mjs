// css-metrics.json را از سایت مستندات در حال اجرا (npm run docs، پورت 4400) دوباره اندازه می‌گیرد؛ همان روش MEASURE.md، ولی خودکار.
//   node apps/figma-plugin/test/measure.mjs [http://localhost:4400]
// ورودی‌های synthetic (کلاس‌هایی که در صفحه‌ها پیدا نمی‌شوند) با ساختن همان عنصر در یک ظرف تمیز اندازه گرفته می‌شوند؛
// برای آن‌ها فقط رنگ‌ها تازه می‌شوند و اندازه‌ها همان ثبت‌شده‌ها می‌مانند.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.argv.slice(2).find((a) => a.startsWith("http")) ?? "http://localhost:4400";
const file = new URL("./css-metrics.json", import.meta.url);
const old = JSON.parse(readFileSync(file, "utf8"));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
await page.goto(`${base}/docs/`);
const urls = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="/docs/"]')].map((a) => a.getAttribute("href")))]);

const measure = () => {
  document.documentElement.setAttribute("data-theme", "dark");
  const out = {};
  for (const el of document.querySelectorAll('main [class*="k-"]')) {
    const key = [...el.classList].filter((c) => c.startsWith("k-")).sort().join(" ");
    const r = el.getBoundingClientRect();
    if (!key || r.width < 1 || out[key]) continue;
    const cs = getComputedStyle(el);
    // skip density demos and similar: only the default look is the reference
    if ((cs.getPropertyValue("--k-density").trim() || "1") !== "1") continue;
    out[key] = { w: +r.width.toFixed(1), h: +r.height.toFixed(1), pt: cs.paddingTop, pr: cs.paddingRight, pb: cs.paddingBottom, pl: cs.paddingLeft, rad: cs.borderTopLeftRadius, gap: cs.gap, fs: cs.fontSize, fw: cs.fontWeight, lh: cs.lineHeight, bg: cs.backgroundColor, color: cs.color, bw: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].join("/"), bc: cs.borderTopColor, sh: cs.boxShadow };
  }
  return out;
};

// each class is taken from the page the file already names for it (the same instance as before), else from the first page that has it
const byPage = {};
for (const u of [...new Set([...Object.values(old).map((v) => v.page).filter((p) => p?.startsWith("/docs/")), ...urls])]) {
  for (let attempt = 0; attempt < 2 && !byPage[u]; attempt++) {
    try {
      await page.goto(base + u, { waitUntil: "load" });
      await page.waitForTimeout(800);
      byPage[u] = await page.evaluate(measure);
    } catch (e) {
      if (attempt) console.warn(`skip ${u}: ${e.message.split("\n")[0]}`);
    }
  }
}
const data = {};
for (const [k, v] of Object.entries(old)) if (byPage[v.page]?.[k]) data[k] = { page: v.page, ...byPage[v.page][k] };
for (const [u, m] of Object.entries(byPage)) for (const [k, v] of Object.entries(m)) if (!data[k]) data[k] = { page: u, ...v };

// synthetic: build the element on a clean page and refresh only the colors
// also entries no page shows by default anymore (closed dialogs): keep their geometry, refresh their colors
const synthetic = Object.entries(old).filter(([k, v]) => !data[k] || v.page === "synthetic");
await page.goto(`${base}/docs/`);
const colors = await page.evaluate((keys) => {
  document.documentElement.setAttribute("data-theme", "dark");
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0 auto auto 0;z-index:99999";
  document.body.append(box);
  const out = {};
  for (const k of keys) {
    // "k-tabs--segmented .k-tabs__list" is a descendant: build the parent, measure the child
    const [outer, inner] = k.includes(" .") ? k.split(" .") : [null, k];
    const host = outer ? Object.assign(document.createElement("div"), { className: outer.replace(/\./g, " ") }) : box;
    if (outer) box.append(host);
    const el = document.createElement(inner.includes("k-btn") ? "button" : "span");
    el.className = inner.replace(/\./g, " ");
    el.textContent = "نمونه";
    host.append(el);
    const cs = getComputedStyle(el);
    out[k] = { bg: cs.backgroundColor, color: cs.color, bc: cs.borderTopColor, sh: cs.boxShadow };
  }
  return out;
}, synthetic.map(([k]) => k));
for (const [k, v] of synthetic) if (!data[k]) data[k] = { ...v, ...colors[k] };

// --colors <git-ref>: after a palette change, update only the color values that changed between the dark theme at
// <git-ref> and now (bg, color, border, shadow), from the same instance; sizes and hand-made entries stay as they are.
const ci = process.argv.indexOf("--colors");
if (ci > 0) {
  const ref = process.argv[ci + 1] ?? "HEAD";
  const root = execSync("git rev-parse --show-toplevel").toString().trim();
  const dir = mkdtempSync(join(tmpdir(), "kashi-tokens-"));
  writeFileSync(join(dir, "old.mjs"), execSync(`git show ${ref}:packages/tokens/src/tokens.js`, { cwd: root }));
  const [before, now] = [await import(join(dir, "old.mjs")), await import(join(root, "packages/tokens/src/tokens.js"))];
  const css = (t, v) => {
    const m = v.match(/^var\(--k-([a-z]+)-(\d+)\)$/);
    if (m) v = t.palette[m[1] === "brand" ? "firoozeh" : m[1]][m[2]];
    if (/^#[0-9a-f]{6}$/i.test(v)) return `rgb(${[1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)).join(", ")})`;
    const r = v.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/);
    return r ? `rgba(${r[1]}, ${r[2]}, ${r[3]}, ${r[4]})` : null;
  };
  const affected = new Set(Object.keys(before.themes.dark).map((k) => css(before, before.themes.dark[k])).filter((v, i, a) => v && v !== css(now, now.themes.dark[Object.keys(before.themes.dark)[i]])));
  const out = {};
  let changed = 0;
  for (const [k, v] of Object.entries(old)) {
    const fresh = v.page === "synthetic" ? (colors[k] ? { ...v, ...colors[k] } : null) : data[k]?.page === v.page ? data[k] : colors[k] ? { ...v, ...colors[k] } : null;
    out[k] = { ...v };
    for (const f of ["bg", "color", "bc", "sh"]) {
      if (!fresh || typeof v[f] !== "string") continue;
      if ([...affected].some((c) => v[f].includes(c)) && fresh[f] !== v[f]) { out[k][f] = fresh[f]; changed++; }
    }
  }
  writeFileSync(file, JSON.stringify(out, null, 1).replace(/^ +/gm, "") + "\n");
  console.log(`colors only: ${changed} values changed (${affected.size} affected colors: ${[...affected].join(" · ")})`);
  await browser.close();
  process.exit(0);
}

// keep the file's key order stable for a readable diff; new keys at the end
const merged = {};
for (const k of Object.keys(old)) if (data[k]) merged[k] = data[k];
// only the classes the file already has; add new ones with --add
if (process.argv.includes("--add")) for (const k of Object.keys(data)) if (!merged[k]) merged[k] = data[k];
const lost = Object.keys(old).filter((k) => !merged[k]);
// same layout as the committed file: sorted keys, one value per line, no indentation
const sort = (o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sort(o[k])])) : o);
writeFileSync(file, JSON.stringify(sort(merged), null, 1).replace(/^ +/gm, "") + "\n");
console.log(`${urls.length} pages, ${Object.keys(merged).length} entries (${synthetic.length} rebuilt)${lost.length ? `; not found anymore: ${lost.join(", ")}` : ""}`);
await browser.close();
