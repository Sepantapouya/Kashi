// همهٔ صفحه‌های سایت (فارسی و انگلیسی) در چهار عرض: صفحه افقی اسکرول نشود، نمونه‌ها از کادرشان بیرون نزنند،
// و هیچ خطای JavaScript یا فایل گم‌شده‌ای نباشد. عکس نمی‌گیرد، پس با هر تغییر ظاهری به‌روزرسانی لازم ندارد.
//   npm run test:layout   (اول: npm run docs:build)
import { test, expect } from "@playwright/test";
import { readdirSync } from "node:fs";
import { DIST, isRedirect } from "../visual/helpers.mjs";

// test: نمونه‌های با عرض ثابت؛ promo: صحنهٔ ویدیو؛ learn/pm: دورهٔ قفل‌دار که به ورود می‌برد؛ icons: هزاران صفحهٔ یک‌شکل (خود فهرست سنجیده می‌شود)
const SKIP = /^(test|promo|learn\/pm|r)(\/|$)|^(en\/)?docs\/icons\/.+/;
const found = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((f) => f.name === "index.html")
  .map((f) => f.parentPath.replaceAll("\\", "/").split(DIST)[1].replace(/^\//, ""))
  .filter((p) => !SKIP.test(p) && !isRedirect(p))
  .sort();

test("فهرست صفحه‌ها خالی نیست", () => expect(found.length).toBeGreaterThan(150));

for (const path of found) {
  test(`/${path}`, async ({ page, baseURL }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(`خطای JavaScript: ${e.message}`));
    page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    // بازدیدکننده روزها پس از build می‌آید: «امروز» مرورگر با HTML ساخته‌شده فرق دارد و نباید خطای hydration بدهد
    await page.addInitScript((ahead) => {
      const Real = Date;
      globalThis.Date = class extends Real {
        constructor(...a) { a.length ? super(...a) : super(Real.now() + ahead); }
        static now() { return Real.now() + ahead; }
      };
    }, (9 * 24 + 7) * 3600_000);
    await page.route((url) => url.hostname !== "127.0.0.1", (route) => route.abort());
    await page.goto(`${baseURL}/${path}${path ? "/" : ""}`, { waitUntil: "load" });
    // نمونه‌های client:visible با دیده شدن ساخته می‌شوند
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 25));
      }
      await document.fonts.ready;
    });
    // روی ماشین کند، اسکرول بالا ممکن است از روی نمونه بپرد بی‌آنکه فریمی کشیده شود و IntersectionObserver آن را ببیند؛
    // هر نمونهٔ جامانده مثل چشم کاربر جلوی دید می‌ماند. نمونه‌ای که با این هم زنده نشود واقعاً خراب است.
    for (const demo of await page.locator(".demo__preview:has(astro-island[ssr])").elementHandles()) await demo.scrollIntoViewIfNeeded();
    await expect(page.locator(".demo__preview astro-island[ssr]")).toHaveCount(0);
    // متنی که نباید به چشم کاربر برسد: کد قالب اجرا نشده، شیء تبدیل‌شده به متن، حرف خراب
    // (صفحهٔ تغییرات متن کامیت‌ها را نقل می‌کند و «NaN» آنجا موضوع کامیت است، نه عدد خراب)
    errors.push(...(await page.evaluate((quotes) => {
      const bad = /\uFFFD|\[object \w+\]|\$\{|\bNaN\b|^undefined$/, out = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) if (bad.test(n.data.trim()) && !(quotes && n.parentElement.closest("main")) && !n.parentElement.closest("script, style, template, pre, code, textarea, .k-code, .sl-code")) out.push(`متن خراب: ${n.data.trim().slice(0, 80)}`);
      for (const e of document.querySelectorAll("[placeholder], [aria-label], [title], [alt], input")) for (const v of [e.placeholder, e.ariaLabel, e.title, e.alt, e.value]) if (typeof v === "string" && bad.test(v)) out.push(`متن خراب در <${e.localName}>: ${v.slice(0, 80)}`);
      return out;
    }, /^docs\/changelog$/.test(path.replace(/\/$/, "")))));
    // لایه‌های CSS: رنگ لینک سایت نباید روی دکمه بنشیند
    errors.push(...(await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("a"));
      const link = getComputedStyle(probe).color;
      probe.remove();
      return [...document.querySelectorAll("a.k-btn--primary")].filter((e) => getComputedStyle(e).color === link).map((e) => `دکمه با رنگ لینک: ${e.textContent.trim()}`);
    })));
    const wide = [];
    for (const width of [1280, 768, 375, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      wide.push(...(await page.evaluate((w) => {
        const out = [], root = document.documentElement;
        if (root.scrollWidth > root.clientWidth) out.push(`${w}px: صفحه ${root.scrollWidth - root.clientWidth} پیکسل پهن‌تر است`);
        // جدولی که از ستون متن بیرون بزند صفحه را پهن نمی‌کند، ولی روی فهرست مطالب می‌افتد
        for (const t of document.querySelectorAll(".prose > table")) {
          const over = t.offsetWidth - t.parentElement.clientWidth;
          if (over > 2) out.push(`${w}px: جدول ${over} پیکسل از ستون متن بیرون است`);
        }
        const clipper = (e) => {
          for (let a = e.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowX !== "visible") return a;
          return null;
        };
        document.querySelectorAll(".demo__preview").forEach((demo, i) => {
          const d = demo.getBoundingClientRect();
          for (const e of demo.querySelectorAll("*")) {
            if (e.closest("svg *, .k-sr-only, [hidden], [popover], dialog, [aria-hidden='true']")) continue;
            const r = e.getBoundingClientRect();
            if (r.width < 2 || r.height < 2 || (r.left >= d.left - 1 && r.right <= d.right + 1)) continue;
            const c = clipper(e), s = getComputedStyle(e);
            if ((c && c !== demo && demo.contains(c)) || s.position === "fixed" || s.position === "absolute" || s.clipPath !== "none") continue;
            out.push(`${w}px: نمونهٔ ${i + 1}، <${e.localName} class="${e.className}"> ${Math.round(Math.max(d.left - r.left, r.right - d.right))} پیکسل بیرون از کادر`);
            break;
          }
        });
        return out;
      }, width)));
    }
    expect([...errors, ...wide]).toEqual([]);
  });
}
