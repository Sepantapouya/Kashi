// ابزار مشترک تست‌های تصویری و چیدمان
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

export const DIST = "apps/docs/dist";
/** صفحه‌ای که فقط به صفحهٔ دیگری می‌برد (مثل /docs/persian/iban/ ← input)؛ عکسش تکرار همان مقصد است */
export const isRedirect = (path) => {
  const file = join(DIST, path, "index.html");
  // در خروجی Cloudflare به‌جای این صفحه‌ها قانون _redirects هست (apps/docs/integrations/trim-files.mjs)
  return !existsSync(file) || /http-equiv="refresh"/i.test(readFileSync(file, "utf8").slice(0, 2000));
};

/** صفحه‌های کامپوننت و کامپوننت‌های فارسی: "components/button" و "persian/otp" */
export const pages = ["components", "persian"].flatMap((section) =>
  existsSync(join(DIST, "docs", section))
    ? readdirSync(join(DIST, "docs", section), { withFileTypes: true }).filter((d) => d.isDirectory() && !isRedirect(`docs/${section}/${d.name}`)).map((d) => `${section}/${d.name}`)
    : [],
);

/** زمان ثابت («امروز» تقویم)، تم پروژه، و بدون درخواست به بیرون (شمار ستاره‌های GitHub عکس را ناپایدار می‌کند) */
export async function setup(page, theme, { chrome = false } = {}) {
  await page.clock.setFixedTime(new Date("2026-11-07T10:00:00+03:30"));
  await page.route((url) => url.hostname !== "127.0.0.1", (route) => route.abort());
  await page.addInitScript(([t, keep]) => {
    try {
      localStorage.setItem("kashi-theme", t);
    } catch {}
    // سربرگ چسبان، تب‌های چسبان و دکمهٔ «بالای صفحه» روی نمونه‌های بلند می‌افتند و ربطی به کامپوننت ندارند
    if (!keep) addEventListener("DOMContentLoaded", () => document.head.append(Object.assign(document.createElement("style"), { textContent: ".hd, .doc-tabs, .to-top, .read-progress { visibility: hidden !important; }" })));
  }, [theme, chrome]);
}

/**
 * قاب عکس با مختصات و اندازهٔ صحیح، نسبت به کل صفحه (نه جای اسکرول). با مختصات اعشاری، طول صفحه یا جای اسکرول
 * اندازهٔ عکس را یک پیکسل عوض می‌کرد و تست بی‌دلیل شکست می‌خورد؛ اندازه از خود عنصر گرد می‌شود، نه از لبه‌هایش.
 */
export async function box(locator) {
  const r = await locator.evaluate((el) => {
    // نمونه روی پیکسل کامل نشانده می‌شود: جای اعشاری‌اش به ارتفاع همهٔ متن‌های بالای صفحه بسته است و با هر تغییر بی‌ربط
    // (یک خط متن بیشتر در همان صفحه) محتوا یک پیکسل بالا یا پایین گرد می‌شد و ده‌ها عکسِ دست‌نخورده قرمز می‌شدند.
    // عنصرِ خودش‌جاگرفته (مثل لینک پرش) دست نمی‌خورد.
    const position = getComputedStyle(el).position;
    if (position === "static" || position === "relative") {
      el.style.position = "relative";
      el.style.left = el.style.top = "0px";
      const p = el.getBoundingClientRect(), x = p.left + scrollX, y = p.top + scrollY;
      el.style.left = `${Math.round(x) - x}px`;
      el.style.top = `${Math.round(y) - y}px`;
    }
    const b = el.getBoundingClientRect();
    return { x: b.left + scrollX, y: b.top + scrollY, width: b.width, height: b.height };
  });
  return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
}

/**
 * نمونه‌های client:visible تا دیده نشوند hydrate نمی‌شوند و عکس از HTML زمان build گرفته می‌شد؛
 * یعنی «امروز» و نوبت‌های گذشتهٔ AppointmentPicker به ساعت ماشین build بسته بود و هر روز عکس فرق می‌کرد.
 * نمونه دیده و منتظر hydrate همهٔ islandهایش می‌مانیم (Astro پس از hydrate ویژگی ssr را برمی‌دارد) تا تاریخ از ساعت ثابت تست بیاید.
 */
export async function hydrated(locator) {
  await locator.scrollIntoViewIfNeeded();
  await locator.evaluate((el) => new Promise((done) => {
    const check = () => (el.querySelector("astro-island[ssr]") ? requestAnimationFrame(check) : done());
    check();
  }));
  // پس از hydrate هم چیدمان ممکن است چند فریم جابه‌جا شود (در CI فیلدهای استان و شهرِ فرم نشانی با نقشه گاهی دیرتر جا می‌گرفتند
  // و عکس ۱۶۲ پیکسل کوتاه‌تر می‌شد)؛ تا اندازهٔ نمونه ۱۰ فریم پشت‌سرهم ثابت نماند عکس نمی‌گیریم.
  await locator.evaluate((el) => new Promise((done) => {
    let last = "", same = 0;
    const tick = () => {
      const r = el.getBoundingClientRect(), now = `${r.width}x${r.height}`;
      same = now === last ? same + 1 : 0;
      last = now;
      same >= 10 ? done() : requestAnimationFrame(tick);
    };
    tick();
  }));
}
