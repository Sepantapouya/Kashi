// حالت باز: پنجره، منو، فهرست، تقویم، تولتیپ و اعلان. نمونه‌های بسته را components.spec می‌گیرد، ولی بیشتر باگ‌های دیداری
// (بریدن، بیرون زدن از صفحه، افتادن زیر چیز دیگر) وقتی دیده می‌شوند که کامپوننت باز است.
// در دسکتاپ هر دو تم؛ در گوشی فقط روشن. بیرون نزدن از صفحه در هر سه بررسی می‌شود.
import { test, expect } from "@playwright/test";
import { hydrated, setup } from "./helpers.mjs";


const DATE = ".k-datepicker__popover";
const OPENER = "[aria-haspopup]:visible, [aria-expanded]:visible, button:visible, input:visible";

/** [صفحه، شمارهٔ نمونه از صفر، چندمین کنترل، آنچه باز می‌شود، کار (پیش‌فرض کلیک)] */
const CASES = [
  ["components/bottom-sheet", 0, 0, "dialog[open]"],
  ["components/card", 2, 0, '[role="menu"]'],
  ["components/cascader", 0, 0, ".k-cascader__popup"],
  ["components/combobox", 0, 0, '[role="listbox"]'],
  ["components/command-palette", 0, 0, "dialog[open]"],
  ["components/context-menu", 0, 0, '[role="menu"]', "right-click"],
  ["components/date-time-picker", 0, 1, DATE],
  ["components/dialog", 0, 0, "dialog[open]"],
  ["components/dialog", 1, 0, "dialog[open]"],
  ["components/drawer", 0, 0, "dialog[open]"],
  ["components/dropdown-menu", 0, 0, '[role="menu"]'],
  ["components/dropdown-menu", 1, 0, '[role="menu"]'],
  ["components/gallery", 0, 0, "dialog[open]"],
  ["components/hover-card", 0, 0, ".k-hovercard", "hover"],
  ["components/multi-select", 0, 0, '[role="listbox"]'],
  ["components/notifications", 0, 0, ".k-popover"],
  ["components/popover", 0, 0, ".k-popover"],
  ["components/search-suggest", 0, 0, ".k-search-suggest__panel"],
  ["components/select", 0, 0, '[role="listbox"]'],
  ["components/toast", 0, 0, ".k-toast"],
  ["components/tooltip", 0, 0, '[role="tooltip"]', "hover"],
  ["components/tour", 1, 0, ".k-tour__card"],
  ["components/tree-select", 0, 0, '[role="tree"]'],
  ["persian/address", 0, 0, '[role="listbox"]'],
  ["persian/date-picker", 0, 1, DATE],
  ["persian/date-range", 0, 0, DATE],
  ["persian/input", 10, 1, ".k-plate__letters"],
  ["persian/province", 0, 0, '[role="listbox"]'],
  ["persian/time-picker", 1, 1, DATE],
];

async function openIt(page, [path, demo, nth, target, action = "click"]) {
  await page.goto(`/docs/${path}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const preview = page.locator(".demo__preview").nth(demo);
  await hydrated(preview);
  // وسط صفحه، تا پنجره جا داشته باشد و زیر سربرگ چسبان نرود
  await preview.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const opener = action === "right-click" ? preview.locator("[tabindex], .k-card").first() : action === "hover" ? preview.locator("a:visible, button:visible").nth(nth) : preview.locator(OPENER).nth(nth);
  if (action === "hover") await opener.focus();
  else await opener.click(action === "right-click" ? { button: "right" } : {});
  const popup = page.locator(target).filter({ visible: true }).first();
  await expect(popup).toBeVisible();
  return popup;
}

for (const c of CASES) {
  const name = `${c[0].replace("/", "-")}${c[1] ? `-${c[1] + 1}` : ""}`;
  for (const width of [1280, 375]) {
    test(`open ${width} ${name}`, async ({ page }, info) => {
      const theme = info.project.name;
      test.skip(width === 375 && theme !== "light", "در گوشی یک تم بس است");
      await page.setViewportSize({ width, height: 1400 });
      await setup(page, theme);
      const popup = await openIt(page, c);
      // اندازه و جای popup با فریم بعدی تنظیم می‌شود (Popover API و anchor)
      await popup.evaluate((el) => new Promise((done) => {
        let last = "", same = 0;
        const tick = () => {
          const r = el.getBoundingClientRect(), now = [r.x, r.y, r.width, r.height].join();
          same = now === last ? same + 1 : 0;
          last = now;
          same >= 10 ? done() : requestAnimationFrame(tick);
        };
        tick();
      }));
      const r = await popup.evaluate((el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: innerWidth, height: innerHeight }; });
      expect(r.left, "از چپ صفحه بیرون نمی‌زند").toBeGreaterThanOrEqual(-1);
      expect(r.right, "از راست صفحه بیرون نمی‌زند").toBeLessThanOrEqual(r.width + 1);
      // قاب از خود صفحه، با کمی حاشیه: عکسِ عنصر صفحه را اسکرول می‌کند و پنجرهٔ بازشده جابه‌جا یا بریده می‌شود
      const x = Math.max(0, Math.floor(r.left - 8)), y = Math.max(0, Math.floor(r.top - 8));
      const clip = { x, y, width: Math.min(r.width, Math.ceil(r.right + 8)) - x, height: Math.min(r.height, Math.ceil(r.bottom + 8)) - y };
      await expect(page).toHaveScreenshot(`open-${width === 375 ? "m375-" : ""}${name}.png`, { clip });
    });
  }
}
