// بررسی‌های مرورگری گزارش دسترس‌پذیری (ACR) که تست‌های axe و کیبورد پوشش نمی‌دهند.
// روی خروجی ساخته‌شدهٔ سایت مستندات و فقط داخل نمونه‌های زنده (.demo__preview) اجرا می‌شود:
//   1.4.10 Reflow           عرض ۳۲۰ پیکسل: نمونه‌ای که اسکرول افقی می‌سازد یا از کادرش بیرون می‌زند
//   1.4.12 Text Spacing     فاصله‌گذاری معیار WCAG تزریق می‌شود: متنی که در کادر overflow:hidden بریده شود
//   2.5.8  Target Size      کنترل کوچک‌تر از ۲۴×۲۴ که استثنای فاصله را هم ندارد
//   2.4.7  Focus Visible    کنترلی که با فوکوس کیبورد هیچ نشانه‌ای (outline، سایه، حلقهٔ والد) نمی‌گیرد
//   2.4.11 Focus Not Obscured  کنترل فوکوس‌خورده که کاملاً زیر محتوای چسبان/ثابت پنهان است
//   forced-colors           همان بررسی فوکوس در حالت کنتراست بالای ویندوز
// خروجی: scripts/acr/results/evaluate.json (خام، در .gitignore)؛ refresh.mjs خلاصه‌اش را در acr-results.json می‌نویسد
//   node scripts/acr/evaluate.mjs            (اول: npm run docs:build)
import { chromium } from "playwright";
import { readdirSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";

const DIST = "apps/docs/dist/docs";
const PORT = 4431;
const only = process.argv.slice(2);
const all = ["components", "persian"].flatMap((s) =>
  existsSync(join(DIST, s)) ? readdirSync(join(DIST, s), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `${s}/${d.name}`) : [],
);
// node scripts/acr/evaluate.mjs components/slider persian/otp   فقط همین صفحه‌ها، خروجی در evaluate.partial.json
const pages = only.length ? all.filter((p) => only.includes(p)) : all;
if (!pages.length) {
  console.error("acr: apps/docs/dist نیست؛ اول npm run docs:build");
  process.exit(1);
}

const server = spawn(process.execPath, ["tests/visual/serve.mjs", String(PORT)], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 600));
const browser = await chromium.launch(process.env.CI ? {} : { channel: "chrome" });
const base = `http://127.0.0.1:${PORT}`;

const FOCUSABLE = ":is(button, a[href], input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex='-1']), [contenteditable='true'])";

async function open(ctx, path) {
  const page = await ctx.newPage();
  await page.goto(`${base}/docs/${path}/`, { waitUntil: "load", timeout: 30_000 });
  await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  return page;
}

/** 1.4.10: در عرض ۳۲۰ پیکسل (معادل ۱۲۸۰ با بزرگ‌نمایی ۴۰۰٪) */
async function reflow(path) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, reducedMotion: "reduce" });
  const page = await open(ctx, path);
  const r = await page.evaluate(() => {
    const out = [];
    for (const pv of document.querySelectorAll(".demo__preview")) {
      // نمونه‌ای که خودش اسکرول افقی دارد (جدول، گانت، کانبان) استثنای «محتوای دوبعدی» WCAG است؛ جدا گزارش می‌شود
      const box = pv.getBoundingClientRect();
      for (const el of pv.querySelectorAll("*")) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height || getComputedStyle(el).visibility === "hidden") continue;
        // داخل ظرفی با اسکرول خودش است؟
        let p = el.parentElement, scrolled = false;
        while (p && p !== pv) {
          const o = getComputedStyle(p).overflowX;
          if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") { scrolled = o === "auto" || o === "scroll" ? "scroll" : "clip"; break; }
          p = p.parentElement;
        }
        if (scrolled) continue;
        if (r.left < box.left - 2 || r.right > box.right + 2) { out.push({ el: el.className?.baseVal ?? el.className ?? el.tagName, over: Math.round(Math.max(box.left - r.left, r.right - box.right)) }); break; }
      }
    }
    const scrollers = [...document.querySelectorAll(".demo__preview *")].filter((e) => { const o = getComputedStyle(e).overflowX; return (o === "auto" || o === "scroll") && e.scrollWidth > e.clientWidth + 1; }).map((e) => String(e.className?.baseVal ?? e.className).split(" ")[0]);
    return { overflow: out, scrollers: [...new Set(scrollers)] };
  });
  await ctx.close();
  return r;
}

/** 1.4.12: line-height 1.5، فاصلهٔ پاراگراف ۲، فاصلهٔ حروف ۰٫۱۲ و کلمات ۰٫۱۶ برابر اندازهٔ فونت */
async function textSpacing(path) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const page = await open(ctx, path);
  await page.addStyleTag({ content: ".demo__preview * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } .demo__preview p { margin-block-end: 2em !important; }" });
  await page.waitForTimeout(150);
  const r = await page.evaluate(() => {
    const out = new Set();
    for (const el of document.querySelectorAll(".demo__preview *")) {
      const cs = getComputedStyle(el);
      if (!["hidden", "clip"].includes(cs.overflowX) && !["hidden", "clip"].includes(cs.overflowY)) continue;
      if (el.matches(".k-sr-only, .k-skip-link, [aria-hidden=true], [aria-hidden=true] *, svg, svg *, img, canvas, input, textarea, select")) continue;
      // فقط کادرهایی که خودشان متن دارند
      const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!text) continue;
      // بریدن عمدی با سه‌نقطه (text-overflow) و line-clamp استثناست: متن کامل در title یا جای دیگر است
      if (cs.textOverflow === "ellipsis" || cs.webkitLineClamp !== "none") continue;
      if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) out.add(String(el.className?.baseVal ?? el.className).split(" ")[0] || el.tagName);
    }
    return [...out];
  });
  await ctx.close();
  return r;
}

/** 2.5.8، 2.4.7، 2.4.11 و forced-colors در یک گذر */
async function pointerAndFocus(path, forced = false) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", forcedColors: forced ? "active" : "none" });
  const page = await open(ctx, path);
  const r = await page.evaluate(async ({ FOCUSABLE, forced }) => {
    const visible = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && !e.closest("[inert], [hidden], [aria-hidden=true]"); };
    const els = [...document.querySelectorAll(`.demo__preview ${FOCUSABLE}`)].filter((e) => visible(e) && !e.disabled);
    const target = [];
    if (!forced) {
      // 2.5.8: استثناها — لینک داخل جمله، کنترل بومی بدون استایل، و هدف کوچکی که دایرهٔ ۲۴ پیکسلی‌اش با هدف دیگری برخورد ندارد
      const rects = els.map((e) => ({ e, r: e.getBoundingClientRect() }));
      for (const { e, r } of rects) {
        if (r.width >= 24 && r.height >= 24) continue;
        if (e.tagName === "A" && e.closest("p, li") && !e.matches("[class*=k-]")) continue;
        // ورودی پنهانی که label بزرگ‌تر هدف واقعی کلیک است
        const label = e.closest("label") ?? (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`));
        if (label) { const lr = label.getBoundingClientRect(); if (lr.width >= 24 && lr.height >= 24) continue; }
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const clash = rects.some((o) => {
          if (o.e === e || o.e.contains(e) || e.contains(o.e)) return false;
          // فاصلهٔ مرکز تا نزدیک‌ترین نقطهٔ هدف دیگر کمتر از ۱۲ پیکسل
          const dx = Math.max(o.r.left - cx, 0, cx - o.r.right), dy = Math.max(o.r.top - cy, 0, cy - o.r.bottom);
          if (Math.hypot(dx, dy) < 12) return true;
          // یا دو دایرهٔ ۲۴ پیکسلی هم‌پوشانی دارند (هر دو کوچک)
          if (o.r.width < 24 || o.r.height < 24) return Math.hypot(cx - (o.r.left + o.r.width / 2), cy - (o.r.top + o.r.height / 2)) < 24;
          return false;
        });
        if (clash) target.push({ el: String(e.className?.baseVal ?? e.className).split(" ")[0] || e.tagName, size: `${Math.round(r.width)}×${Math.round(r.height)}` });
      }
    }
    const noRing = [], obscured = [];
    const ring = (n) => { if (!n) return false; const s = getComputedStyle(n); return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && !/rgba\(0, 0, 0, 0\)|transparent/.test(s.outlineColor)) || s.boxShadow !== "none"; };
    for (const [i, el] of els.slice(0, 120).entries()) {
      el.focus({ focusVisible: true });
      if (document.activeElement !== el || !el.matches(":focus-visible")) continue;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      el.scrollIntoView({ block: "nearest", inline: "nearest" });
      const within = [...document.querySelectorAll(":focus-within")].some((a) => a !== el && a.closest(".demo__preview") && !a.matches(".demo__preview") && ring(a));
      const sib = ring(el.nextElementSibling) && el.nextElementSibling.matches(":is(.k-switch__track, .k-checkbox__box, span, i)");
      const pseudo = ["::before", "::after"].some((p) => { const s = getComputedStyle(el, p); return s.content !== "none" && (s.boxShadow !== "none" || (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0)); });
      // نشانه‌ای در استایل پیدا نشد: نامزد بررسی تصویری (پایین، با مقایسهٔ پیکسل‌ها)
      if (!ring(el) && !within && !sib && !pseudo) { el.setAttribute("data-acr", String(i)); noRing.push({ i, name: String(el.className?.baseVal ?? el.className).split(" ")[0] || el.tagName }); }
      // 2.4.11: هیچ نقطه‌ای از کنترل دیده نمی‌شود
      const r = el.getBoundingClientRect();
      const pts = [[0.5, 0.5], [0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]].map(([x, y]) => [r.left + r.width * x, r.top + r.height * y]).filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight);
      if (pts.length && pts.every(([x, y]) => { const hit = document.elementFromPoint(x, y); return hit && !el.contains(hit) && !hit.contains(el) && hit.closest("label") !== el.closest("label"); }))
        obscured.push(String(el.className?.baseVal ?? el.className).split(" ")[0] || el.tagName);
      el.blur();
    }
    return { checked: els.length, target, noRing, obscured: [...new Set(obscured)] };
  }, { FOCUSABLE, forced });
  // بررسی تصویری نامزدها: عکس دور کنترل پیش و پس از فوکوس کیبورد. اگر هیچ پیکسلی عوض نشود، نشانهٔ فوکوس دیده نمی‌شود.
  // (حلقه روی والد، شبه‌عنصر thumb، stroke در SVG و مانند آن را سبک‌سنجی بالا نمی‌بیند ولی این مقایسه می‌بیند.)
  const invisible = new Set();
  for (const { i, name } of r.noRing) {
    const loc = page.locator(`[data-acr="${i}"]`);
    await loc.scrollIntoViewIfNeeded().catch(() => {});
    const box = await loc.boundingBox();
    if (!box) continue;
    const clip = { x: Math.max(0, box.x - 10), y: Math.max(0, box.y - 10), width: box.width + 20, height: box.height + 20 };
    await page.mouse.move(0, 0);
    await loc.evaluate((e) => e.blur());
    const before = await page.screenshot({ clip, caret: "hide", animations: "disabled" });
    await loc.evaluate((e) => e.focus({ focusVisible: true }));
    await page.waitForTimeout(50);
    const after = await page.screenshot({ clip, caret: "hide", animations: "disabled" });
    if (before.equals(after)) invisible.add(name);
  }
  r.noRing = [...invisible];
  await ctx.close();
  return r;
}

const result = { generated: new Date().toISOString(), pages: pages.length, reflow: {}, scrollers: {}, textSpacing: {}, target: {}, focus: {}, obscured: {}, forcedFocus: {}, controls: 0 };
result.errors = {};
for (const path of pages) {
  try {
  const rf = await reflow(path);
  if (rf.overflow.length) result.reflow[path] = rf.overflow;
  if (rf.scrollers.length) result.scrollers[path] = rf.scrollers;
  const ts = await textSpacing(path);
  if (ts.length) result.textSpacing[path] = ts;
  const pf = await pointerAndFocus(path);
  result.controls += pf.checked;
  if (pf.target.length) result.target[path] = pf.target;
  if (pf.noRing.length) result.focus[path] = pf.noRing;
  if (pf.obscured.length) result.obscured[path] = pf.obscured;
  const fc = await pointerAndFocus(path, true);
  if (fc.noRing.length) result.forcedFocus[path] = fc.noRing;
  process.stdout.write(".");
  } catch (e) {
    result.errors[path] = String(e.message).split("\n")[0];
    process.stdout.write("x");
  }
}
await browser.close();
server.kill();
mkdirSync("scripts/acr/results", { recursive: true });
writeFileSync(`scripts/acr/results/evaluate${only.length ? ".partial" : ""}.json`, `${JSON.stringify(result, null, 1)}\n`);
const count = (o) => Object.keys(o).length;
console.log(`\nacr: ${pages.length} pages, ${result.controls} controls; reflow ${count(result.reflow)}, text-spacing ${count(result.textSpacing)}, target ${count(result.target)}, focus ${count(result.focus)}, obscured ${count(result.obscured)}, forced-colors focus ${count(result.forcedFocus)} pages with findings`);
