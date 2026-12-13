// تازه کردن گزارش دسترس‌پذیری (ACR) برای نسخهٔ فعلی کاشی. راهنما: docs/accessibility/README.md
//   npm run acr                 همهٔ تست‌ها را اجرا می‌کند، acr-results.json و فایل‌های Markdown را می‌سازد
//   npm run acr -- --skip-tests فقط Markdown را از نتیجه‌های موجود دوباره می‌سازد
//   npm run acr -- --skip-evaluate  کنتراست، axe و کیبورد تازه؛ نتیجهٔ evaluate.mjs از دفعهٔ قبل
//   npm run acr:pdf             PDF را از صفحهٔ ساخته‌شدهٔ /en/docs/accessibility-report/ می‌سازد (اول docs:build)
// پیش‌نیاز: npm run docs:build (تست‌های مرورگری روی خروجی سایت اجرا می‌شوند)
//
// چه چیزی خودکار پر می‌شود: نسخه، تاریخ، commit، نتیجهٔ axe و کیبورد، تعداد جفت‌های کنتراست، یافته‌های evaluate.mjs.
// چه چیزی نه: سطح پشتیبانی و توضیح هر معیار (apps/docs/src/data/acr.mjs). اگر نتیجه‌ای عوض شد، اسکریپت هشدار می‌دهد
// و آن را باید یک انسان بخواند و سطح را درست کند.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";

const args = new Set(process.argv.slice(2));
const RESULTS = "apps/docs/src/data/acr-results.json";
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const run = (cmd, argv, opts = {}) => spawnSync(cmd, argv, { encoding: "utf8", maxBuffer: 1 << 28, ...opts });

if (args.has("--pdf")) {
  await pdf();
  process.exit(0);
}

const prev = existsSync(RESULTS) ? read(RESULTS) : {};
const version = read("packages/react/package.json").version;
const now = new Date();
const out = {
  version,
  evaluated: now.toISOString().slice(0, 10),
  reportDate: now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Tehran" }),
  commit: execFileSync("git", ["rev-parse", "--short=8", "HEAD"], { encoding: "utf8" }).trim(),
};

if (!args.has("--skip-tests")) {
  if (!existsSync("apps/docs/dist/docs/components")) {
    console.error("acr: اول npm run docs:build");
    process.exit(1);
  }
  // ۱. کنتراست توکن‌ها: همان خطی که بیلد چاپ می‌کند
  const c = run(process.execPath, ["packages/tokens/contrast.mjs"]);
  const m = c.stdout.match(/contrast: (\d+) pairs pass WCAG AA, (\d+) high-contrast pairs pass AAA, (\d+) chart/);
  if (c.status !== 0 || !m) fail("contrast", c.stdout + c.stderr);
  Object.assign(out, { contrastPairs: +m[1], highPairs: +m[2], chartPairs: +m[3] });

  // ۲. axe و کیبورد با Playwright
  const pw = run("npx", ["playwright", "test", "--project=a11y-light", "--project=a11y-dark", "--project=a11y-contrast", "--project=interaction", "--reporter=json"], { env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: "" } });
  let report;
  try {
    report = JSON.parse(pw.stdout);
  } catch {
    fail("playwright", pw.stderr);
  }
  const by = {};
  const walk = (s) => {
    for (const sp of s.specs ?? []) for (const t of sp.tests) {
      const st = t.results.at(-1)?.status ?? "skipped";
      const p = (by[t.projectName] ??= { passed: 0, failed: 0, skipped: 0 });
      p[st === "passed" ? "passed" : st === "skipped" ? "skipped" : "failed"]++;
    }
    for (const x of s.suites ?? []) walk(x);
  };
  report.suites.forEach(walk);
  const axeP = ["a11y-light", "a11y-dark", "a11y-contrast"].map((p) => by[p] ?? { passed: 0, failed: 0, skipped: 0 });
  out.axe = {
    version: read("node_modules/axe-core/package.json").version,
    pages: axeP[0].passed + axeP[0].failed,
    themes: 3,
    passed: axeP.reduce((s, p) => s + p.passed, 0),
    failed: axeP.reduce((s, p) => s + p.failed, 0),
  };
  out.keyboard = { passed: by.interaction?.passed ?? 0, failed: by.interaction?.failed ?? 0 };
  out.playwright = read("node_modules/@playwright/test/package.json").version;

  // ۳. بررسی‌های تکمیلی (reflow، فاصلهٔ متن، اندازهٔ هدف، فوکوس)؛ با --skip-evaluate نتیجهٔ قبلی می‌ماند (این بخش ~۲۵ دقیقه است)
  if (args.has("--skip-evaluate") && prev.evaluate) out.evaluate = prev.evaluate;
  else {
  const ev = run(process.execPath, ["scripts/acr/evaluate.mjs"], { stdio: ["ignore", "inherit", "inherit"] });
  if (ev.status !== 0) fail("evaluate", "");
  const e = read("scripts/acr/results/evaluate.json");
  const keys = (o) => Object.keys(o).sort();
  out.evaluate = {
    pages: e.pages, controls: e.controls,
    reflow: keys(e.reflow), scrollers: keys(e.scrollers), textSpacing: keys(e.textSpacing), target: keys(e.target),
    focus: keys(e.focus), obscured: keys(e.obscured), forcedFocus: keys(e.forcedFocus), errors: keys(e.errors ?? {}),
  };
  }
} else {
  for (const k of ["contrastPairs", "highPairs", "chartPairs", "axe", "keyboard", "playwright", "evaluate"]) if (prev[k]) out[k] = prev[k];
}

writeFileSync(RESULTS, `${JSON.stringify(out, null, 2)}\n`);

// هشدار: اگر نتیجه با دفعهٔ قبل فرق کرد، سطح‌های گزارش باید دوباره خوانده شوند
const changes = [];
if (out.axe?.failed) changes.push(`axe: ${out.axe.failed} failing`);
if (out.keyboard?.failed) changes.push(`keyboard: ${out.keyboard.failed} failing`);
for (const k of ["reflow", "textSpacing", "target", "focus", "obscured", "forcedFocus", "errors"]) {
  const a = JSON.stringify(prev.evaluate?.[k] ?? []), b = JSON.stringify(out.evaluate?.[k] ?? []);
  if (prev.evaluate && a !== b) changes.push(`${k}: ${a} → ${b}`);
}

// ۴. Markdown از همان داده‌ای که صفحهٔ سایت می‌خواند
const { markdown, markdownFa } = await import("./markdown.mjs");
mkdirSync("docs/accessibility", { recursive: true });
writeFileSync("docs/accessibility/ACR.md", await markdown());
writeFileSync("docs/accessibility/ACR.fa.md", await markdownFa());

console.log(`acr: ${out.version} · ${out.reportDate} · axe ${out.axe?.passed ?? "?"} passed / ${out.axe?.failed ?? "?"} failed · keyboard ${out.keyboard?.passed ?? "?"} passed`);
if (changes.length) {
  console.warn(`\nacr: نتیجه‌ها عوض شده‌اند؛ سطح‌ها و توضیح‌های apps/docs/src/data/acr.mjs را دوباره بخوانید:\n  ${changes.join("\n  ")}`);
}
console.log("بعد: npm run docs:build && npm run acr:pdf");

function fail(what, detail) {
  console.error(`acr: ${what} failed\n${detail.slice(-3000)}`);
  process.exit(1);
}

async function pdf() {
  const { chromium } = await import("playwright");
  const { spawn } = await import("node:child_process");
  const PORT = 4432;
  const server = spawn(process.execPath, ["tests/visual/serve.mjs", String(PORT)], { stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 600));
  const browser = await chromium.launch(process.env.CI ? {} : { channel: "chrome" });
  try {
    const page = await browser.newPage({ colorScheme: "light", reducedMotion: "reduce" });
    // تم روشن برای چاپ، هر چه سیستم بگوید
    await page.addInitScript(() => { try { localStorage.setItem("kashi-theme", "light"); } catch {} });
    const res = await page.goto(`http://127.0.0.1:${PORT}/en/docs/accessibility-report/`, { waitUntil: "networkidle" });
    if (!res?.ok()) throw new Error("صفحهٔ گزارش در apps/docs/dist نیست؛ اول npm run docs:build");
    await page.evaluate(() => document.fonts.ready);
    await page.emulateMedia({ media: "print" });
    const file = "apps/docs/public/accessibility/kashi-acr.pdf";
    mkdirSync("apps/docs/public/accessibility", { recursive: true });
    const { version } = read(RESULTS);
    await page.pdf({
      path: file, format: "A4", printBackground: true, tagged: true, outline: true,
      margin: { top: "16mm", bottom: "18mm", left: "14mm", right: "14mm" },
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: `<div style="font: 8px system-ui, sans-serif; color: #555; width: 100%; padding: 0 14mm; display: flex; justify-content: space-between;"><span>Kashi Accessibility Conformance Report · ${version}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
    });
    console.log(`acr: ${file} (${Math.round(statSync(file).size / 1024)} KB)`);
  } finally {
    await browser.close();
    server.kill();
  }
}
