import { test, expect } from "@playwright/test";

test("هر نسخه در صفحهٔ تغییرات یک بار آمده است", async ({ page }) => {
  await page.goto("/docs/changelog/");
  const ids = await page.locator(".rl-version h2").evaluateAll((els) => els.map((e) => e.id));
  expect(ids.length).toBeGreaterThan(50);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  // **درشت** مارک‌داون نباید خام دیده شود
  expect(await page.locator(".rl-notes").allInnerTexts().then((t) => t.filter((x) => x.includes("**")))).toEqual([]);
});

test("جدول پهن در گوشی با کیبورد اسکرول می‌شود و در دسکتاپ ایست اضافه نیست", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/docs/versioning/");
  const table = page.locator("table[data-reach]").first();
  await expect(table).toHaveAttribute("tabindex", "0");
  await table.focus();
  await page.keyboard.press("ArrowLeft");
  await expect.poll(() => table.evaluate((t) => Math.abs(t.scrollLeft))).toBeGreaterThan(0);
  await page.setViewportSize({ width: 1440, height: 800 });
  await expect(page.locator("table[data-reach]")).toHaveCount(0);
});

test("جستجوی سایت نام‌های رایج کتابخانه‌های دیگر را هم پیدا می‌کند", async ({ page }) => {
  for (const [q, path] of [["modal", "/docs/components/dialog/"], ["snackbar", "/docs/components/toast/"], ["autocomplete", "/docs/components/combobox/"]]) {
    await page.goto("/docs/");
    await page.locator(".search-btn").first().click();
    await page.locator("dialog[open] input").fill(q);
    await page.keyboard.press("Enter");
    await expect(page, q).toHaveURL(new RegExp(`${path}$`));
  }
});
