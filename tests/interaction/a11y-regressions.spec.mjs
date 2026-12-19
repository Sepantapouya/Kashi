// اشکال‌های دسترس‌پذیری که در تهیهٔ گزارش رسمی (docs/accessibility) پیدا و رفع شدند؛ تا برنگردند.
// همه‌جای کاشی را scripts/acr/evaluate.mjs می‌سنجد؛ این‌جا فقط همان موردها، تا در CI بمانند.
// دیده شدن فوکوس (WCAG 2.4.7): عکس دور کنترل پیش و پس از فوکوس کیبورد باید فرق کند.
// در forced-colors (کنتراست بالای ویندوز) سایه حذف می‌شود، پس حلقه‌ای که فقط box-shadow است دیده نمی‌شود.
//   npm run test:interaction   (اول: npm run docs:build)
import { test, expect } from "@playwright/test";

/** آیا فوکوس کیبورد روی این کنترل چیزی را در عکس دورش عوض می‌کند؟ */
async function focusChangesPixels(page, loc) {
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  const clip = { x: Math.max(0, box.x - 10), y: Math.max(0, box.y - 10), width: box.width + 20, height: box.height + 20 };
  await page.mouse.move(0, 0);
  await loc.evaluate((e) => e.blur());
  const before = await page.screenshot({ clip, caret: "hide", animations: "disabled" });
  await loc.evaluate((e) => e.focus({ focusVisible: true }));
  const after = await page.screenshot({ clip, caret: "hide", animations: "disabled" });
  return !before.equals(after);
}

async function open(page, path) {
  await page.goto(`/docs/${path}/`, { waitUntil: "networkidle" });
  await expect(page.locator(".demo__preview astro-island[ssr]")).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
}

test("فیلد فقط‌خواندنی با فوکوس کیبورد حلقه می‌گیرد", async ({ page }) => {
  await open(page, "components/copy-button");
  const input = page.locator(".demo__preview .k-input__control[readonly]").first();
  expect(await focusChangesPixels(page, input)).toBe(true);
});

test("زبانهٔ انتخاب‌شدهٔ تب‌های segmented با فوکوس کیبورد حلقه می‌گیرد", async ({ page }) => {
  await open(page, "components/tabs");
  const tab = page.locator(".demo__preview .k-tabs--segmented .k-tabs__tab[aria-selected='true']").first();
  expect(await focusChangesPixels(page, tab)).toBe(true);
});

const forced = [
  ["components/slider", ".k-slider__input", "اسلایدر"],
  ["components/tree-view", ".k-tree__item", "درخت"],
  ["persian/otp", ".k-otp__input", "کد یک‌بارمصرف"],
  ["persian/plate", ".k-plate__letter", "حرف پلاک"],
];
for (const [path, sel, name] of forced) {
  test(`forced-colors: ${name} با فوکوس کیبورد نشانه دارد`, async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await open(page, path);
    const el = page.locator(`.demo__preview ${sel}`).first();
    expect(await focusChangesPixels(page, el)).toBe(true);
  });
}

// WCAG 1.4.10: گالری با ستون ثابت در عرض ۳۲۰ پیکسل از کادرش بیرون نمی‌زند (پیش‌تر هر ستون دست‌کم ۷٫۵rem بود)
test("گالری سه‌ستونه در عرض ۳۲۰ پیکسل جا می‌شود", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await open(page, "components/gallery");
  const gallery = page.locator(".demo__preview .k-gallery[style*='--k-gallery-cols']").first();
  const over = await gallery.evaluate((g) => {
    const p = g.parentElement.getBoundingClientRect();
    return Math.max(0, ...[...g.children].map((c) => { const r = c.getBoundingClientRect(); return Math.max(p.left - r.left, r.right - p.right); }));
  });
  expect(over).toBeLessThanOrEqual(1);
});

for (const width of [320, 375]) {
  test(`سازندهٔ فیلتر با گروه تودرتو در عرض ${width} پیکسل از کادر بیرون نمی‌زند`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/docs/components/filter-builder/", { waitUntil: "networkidle" });
    await expect(page.locator(".k-filter__rule--group").first()).toBeVisible();
    const out = await page.locator(".k-filter").evaluateAll((all) => all.flatMap((f) => {
      const box = f.getBoundingClientRect();
      return [...f.querySelectorAll(".k-filter__group, .k-filter__head, .k-segmented, .k-filter__rule, .k-filter__controls, .k-filter__remove, .k-filter__actions, .k-input")]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < box.left - 1 || r.right > box.right + 1); }).map((e) => e.className);
    }));
    expect(out).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
