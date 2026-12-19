// همان نمونه‌های هر صفحهٔ کامپوننت در گوشی (۳۷۵ پیکسل). فقط تم روشن: رنگ‌های تیره را components.spec می‌سنجد.
import { test, expect } from "@playwright/test";
import { box, hydrated, pages, setup } from "./helpers.mjs";

test.beforeEach(async ({ page }, info) => {
  test.skip(info.project.name !== "light", "یک تم بس است");
  await page.setViewportSize({ width: 375, height: 812 });
  await setup(page, "light");
});

for (const path of pages) {
  test(`mobile ${path}`, async ({ page }) => {
    await page.goto(`/docs/${path}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const previews = page.locator(".demo__preview");
    for (let i = 0; i < (await previews.count()); i++) {
      await hydrated(previews.nth(i));
      await expect(async () => {
        await expect(page, `${path} نمونهٔ ${i + 1}`).toHaveScreenshot(`m375-${path.replace("/", "-")}-${i + 1}.png`, { clip: await box(previews.nth(i)), fullPage: true, timeout: 5_000 });
      }).toPass({ timeout: 20_000 });
    }
  });
}
