// گشت خودکار سایت: همهٔ صفحه‌ها در عرض گوشی و دسکتاپ باز می‌شوند و هر دکمه، فیلد، زبانه و منو با ترتیب تصادفی به کار می‌افتد.
// یافته: خطای JavaScript، متن خراب، قفل ماندن اسکرول، صفحهٔ خالی، بارگذاری دوبارهٔ ناخواسته (مثل ارسال فرم) یا قفل شدن.
// ساعت مرورگر هم روی روزهای مرزی می‌رود (نوروز، ۳۰ اسفند کبیسه، پایان سال میلادی). هر خطا یک بار دیگر تکرار می‌شود تا شانسی نباشد.
import { availableParallelism } from "node:os";
import { readdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { Findings, JUNK, ROOT, pool, random, serve } from "./lib.mjs";

export const DAYS = [null, null, "2027-03-20T23:58:00+03:30", "2027-03-21T08:00:00+03:30", "2030-03-20T12:00:00+03:30", "2026-12-31T23:59:00+03:30", "2028-02-29T00:01:00+03:30"];
const WIDTHS = [360, 1280];

/** نشانی همهٔ صفحه‌ها؛ صفحهٔ تک‌تک آیکون‌ها یک قالب‌اند و نمونه‌ای از آن‌ها کافی است */
export function sitePages(dist, seed) {
  const urls = [];
  (function walk(dir) {
    for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory()) walk(`${dir}/${e.name}`); else if (e.name === "index.html") urls.push(`${dir.slice(dist.length)}/`);
  })(dist);
  const icon = /\/docs\/icons\/./, r = random(seed, "icons");
  return urls.filter((u) => !/^\/test\//.test(u) && (!icon.test(u) || r() < 0.03)).sort();
}

/* در خود صفحه اجرا می‌شود */
async function act({ order, junk, limit }) {
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const bad = new RegExp(junk), out = [], old = new Set(), key = (el, k) => el?.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  const main = () => document.querySelector("main") ?? document.body;
  const scan = (after) => {
    const w = document.createTreeWalker(main(), NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) {
      const m = n.data.match(bad);
      if (!m || old.has(n.data) || n.parentElement.closest("pre,code,script,style")) continue;
      old.add(n.data);
      if (after) out.push(["text", m[0], `«${n.data.slice(Math.max(0, m.index - 40), m.index + 30)}» پس از «${after}»`]);
    }
  };
  const full = main().innerText.trim().length >= 40;
  scan(null); // متنی که از اول هست (مثل توضیح NaN در مستندات) باگ نیست
  const set = (el, v) => {
    Object.getOwnPropertyDescriptor(el.localName === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };
  const els = [...main().querySelectorAll("button,[role=button],[role=tab],[role=option],[role=switch],[role=combobox],[role=menuitem],[role=slider],summary,input,select,textarea")];
  let clicks = 0;
  for (const i of order(els.length).slice(0, limit)) {
    const el = els[i];
    if (!el.isConnected || el.disabled || !el.getClientRects().length || el.type === "file") continue;
    const name = (el.getAttribute("aria-label") || el.innerText || el.id || el.localName).trim().slice(0, 40);
    clicks++;
    try {
      el.focus({ preventScroll: true });
      if (el.type === "range") for (const v of [el.min, el.max]) { set(el, v); el.dispatchEvent(new Event("change", { bubbles: true })); }
      else if (el.localName === "textarea" || (el.localName === "input" && /^(text|search|tel|number|url|email)$/.test(el.type))) for (const v of ["۱۲۳abc ۴", "", ")(*"]) { set(el, v); key(el, "ArrowDown"); key(el, "Enter"); }
      else { el.click(); for (const k of ["ArrowLeft", "ArrowDown", "Home", "End"]) key(el, k); }
    } catch (e) { out.push(["throw", e.message, name]); }
    await wait(6);
    scan(name);
    if (clicks % 4 === 0) { key(document.activeElement, "Escape"); await wait(4); }
  }
  for (let i = 0; i < 6; i++) {
    key(document.activeElement ?? document.body, "Escape");
    for (const d of document.querySelectorAll("dialog[open]")) if (d.dispatchEvent(new Event("cancel", { cancelable: true }))) d.close();
    // برگه‌ای که فوکوسش جای دیگری رفته با لمس پس‌زمینه بسته می‌شود، همان کاری که کاربر گوشی می‌کند
    for (const x of document.querySelectorAll(".k-popup-sheet-scrim:popover-open")) for (const t of ["pointerdown", "pointerup", "click"]) x.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true }));
    await wait(60);
  }
  await wait(300);
  if (!document.querySelector("dialog[open]") && [document.documentElement, document.body].some((e) => getComputedStyle(e).overflowY === "hidden")) out.push(["scroll", "اسکرول صفحه قفل ماند", `باز مانده: ${[...document.querySelectorAll(":popover-open,[aria-expanded=true],[data-sheet]")].map((e) => e.outerHTML.slice(0, 90)).join(" ")}`]);
  if (full && main().innerText.trim().length < 40) out.push(["blank", "صفحه خالی شد", ""]);
  return { clicks, out };
}

/** یک صفحه در یک عرض؛ urlهای بیرونی بسته‌اند تا نتیجه به اینترنت بند نباشد */
export async function visit(browser, base, url, width, seed, { limit = 160 } = {}) {
  const r = random(seed, `${url}@${width}`), day = DAYS[Math.floor(r() * DAYS.length)], found = [];
  const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce", locale: "fa-IR", timezoneId: "Asia/Tehran", colorScheme: r() < 0.5 ? "dark" : "light" });
  try {
    await context.addInitScript(() => {
      window.print = () => {}; window.open = () => null;
      window.addEventListener("click", (e) => { if (e.target.closest?.("a[href]")) e.preventDefault(); }, true);
    });
    const page = await context.newPage();
    if (day) await page.clock.setFixedTime(new Date(day));
    page.on("dialog", (d) => d.dismiss().catch(() => {}));
    page.on("pageerror", (e) => found.push(["error", e.message, (e.stack ?? "").split("\n").slice(1, 3).join(" ").replaceAll(base, "")]));
    page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED/.test(m.text())) found.push(["console", m.text().slice(0, 160).replaceAll(base, ""), m.location().url.replace(base, "")]); });
    let opened = false;
    await page.route(() => true, (route) => {
      const q = route.request();
      if (!q.url().startsWith(base)) return route.abort();
      if (q.isNavigationRequest() && q.frame() === page.mainFrame()) {
        // رفتن به صفحهٔ دیگر از جستجو یا پالت فرمان درست است؛ بارگذاری دوبارهٔ همین صفحه یعنی فرمی ناخواسته ارسال شده
        if (opened) { if (new URL(q.url()).pathname === url) found.push(["reload", "صفحه دوباره بارگذاری شد (ارسال ناخواستهٔ فرم؟)", q.url().replace(base, "")]); return route.fulfill({ status: 204 }); }
        opened = true;
      }
      return route.continue();
    });
    await page.goto(base + url, { waitUntil: "load", timeout: 30_000 });
    // جزیره‌های client:visible با رسیدن اسکرول زنده می‌شوند
    await page.evaluate(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 12_000); y += 1400) { scrollTo(0, y); await new Promise((ok) => setTimeout(ok, 20)); } scrollTo(0, 0); });
    await page.waitForTimeout(250);
    const rolls = Array.from({ length: 4000 }, r);
    const body = `(${act})({ junk: ${JSON.stringify(JUNK.source)}, limit: ${limit}, order: (n) => { const R = ${JSON.stringify(rolls)}, a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(R[i % R.length] * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } })`;
    let timer;
    const done = await Promise.race([page.evaluate(body), new Promise((_, no) => { timer = setTimeout(() => no(new Error("صفحه ۴۰ ثانیه پاسخ نداد")), 40_000); })]).finally(() => clearTimeout(timer));
    return { clicks: done.clicks, found: [...found, ...done.out], day };
  } catch (e) {
    return { clicks: 0, found: [...found, ["hang", e.message.split("\n")[0], ""]], day };
  } finally { await context.close().catch(() => {}); }
}

/** همهٔ نشانی‌ها؛ فقط چیزی یافته است که در اجرای دوم همان صفحه هم تکرار شود */
export async function patrol({ base, urls, seed, workers = Math.max(2, Math.min(8, availableParallelism())), widths = WIDTHS, limit }) {
  const out = new Findings(), shaky = new Findings(), browser = await chromium.launch();
  let clicks = 0;
  try {
    await pool(urls.flatMap((u) => widths.map((w) => [u, w])), workers, async ([url, width]) => {
      const one = await visit(browser, base, url, width, seed, { limit });
      clicks += one.clicks;
      if (!one.found.length) return;
      const again = new Set((await visit(browser, base, url, width, seed, { limit })).found.map(([k, m]) => `${k}|${m}`));
      for (const [kind, message, detail] of one.found) (again.has(`${kind}|${message}`) ? out : shaky).add(`page/${kind}: ${message}`, detail, `${url}@${width}${one.day ? ` ⏱ ${one.day.slice(0, 10)}` : ""}`);
    });
  } finally { await browser.close(); }
  return { findings: out.list(), shaky: shaky.list(), clicks };
}

export async function run({ seed, page }) {
  const dist = `${ROOT}/apps/docs/dist`, site = await serve(dist);
  try {
    const urls = page ? [page] : sitePages(dist, seed);
    const { findings, shaky, clicks } = await patrol({ base: site.url, urls, seed });
    return { findings, shaky, stats: { صفحه: urls.length, "بار باز شدن": urls.length * WIDTHS.length, تعامل: clicks }, enough: !!page || (urls.length >= 200 && clicks >= 8000) };
  } finally { site.close(); }
}
