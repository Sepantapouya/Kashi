// خود سایت (سربرگ، منو، هیرو، فهرست‌ها) در دسکتاپ و گوشی: یک قاب از بالای هر صفحه.
// عددهای زنده (GitHub) و شمارهٔ نسخه در هر build و هر انتشار فرق دارند؛ با متن ثابت جایگزین می‌شوند تا PR انتشار قرمز نشود.
// و حالت‌های فرم و جدول در forced-colors (کنتراست بالای ویندوز)، که سایه و زمینه را برمی‌دارد و مرزها باید بمانند.
import { test, expect } from "@playwright/test";
import { box, setup } from "./helpers.mjs";

const PAGES = [
  "", "docs", "docs/installation", "docs/components", "docs/persian", "docs/compare", "docs/colors", "docs/typography", "docs/spacing", "docs/motion", "docs/theming", "docs/icons", "docs/accessibility", "docs/web-components", "tokens", "font", "en", "en/docs", "en/docs/components/button",
];

for (const path of PAGES) {
  for (const width of [1280, 375]) {
    test(`site ${width} /${path}`, async ({ page }, info) => {
      const theme = info.project.name;
      test.skip(width === 375 && theme !== "light", "در گوشی یک تم بس است");
      await page.setViewportSize({ width, height: 812 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await setup(page, theme, { chrome: true });
      await page.goto(`/${path}${path ? "/" : ""}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => {
        // منوی کناری خودش تا صفحهٔ فعلی اسکرول می‌شود و جایش به لحظهٔ رسیدن فونت بستگی دارد
        document.querySelectorAll(".docs__sidebar, .docs__toc").forEach((e) => (e.scrollTop = 0));
        document.querySelectorAll("[data-gh-wait]").forEach((e) => e.removeAttribute("data-gh-wait"));
        document.querySelectorAll("[data-gh]").forEach((e) => (e.textContent = "۱۰۰"));
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) n.data = n.data.replace(/\b[v@]?\d+\.\d+(\.\d+)?\b(?![%\w])/g, (m) => (/^[v@]/.test(m) || /\..*\./.test(m) ? "v0.0" : m));
      });
      await expect(page).toHaveScreenshot(`site-${width === 375 ? "m375-" : ""}${path.replaceAll("/", "-") || "home"}.png`);
    });
  }
}

test("forced-colors", async ({ page }, info) => {
  test.skip(info.project.name !== "light", "رنگ‌ها را سیستم تعیین می‌کند، نه تم");
  await page.emulateMedia({ forcedColors: "active" });
  await setup(page, "light");
  await page.goto("/test/states/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const sections = page.locator("[data-visual]");
  await expect(sections.first()).toBeVisible();
  for (const name of await sections.evaluateAll((els) => els.map((e) => e.getAttribute("data-visual")))) {
    await expect(page, name).toHaveScreenshot(`forced-${name}.png`, { clip: await box(page.locator(`[data-visual="${name}"]`)), fullPage: true });
  }
});
