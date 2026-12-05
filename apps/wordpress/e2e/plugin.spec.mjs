// افزونهٔ کاشی در وردپرس: بلوک‌ها، شورت‌کدها، ویجت المنتور، فرم CF7 با اعتبارسنجی سرور و بارگذاری فقط در صفحه‌های لازم.
import { expect, test } from "@playwright/test";

/** عنصر کاشی ارتقا یافته (کلاس‌های k-* داخلش ساخته شده) */
const upgraded = (page, tag) => page.locator(`${tag} [class^="k-"], ${tag} [class*=" k-"]`).first();

test("blocks render as live Kashi components", async ({ page }) => {
  await page.goto("/kashi-blocks/");
  await expect(upgraded(page, "kashi-date-picker")).toBeVisible();
  await expect(page.locator("kashi-date-picker")).toContainText("تاریخ تحویل");
  await expect(upgraded(page, "kashi-national-id")).toBeVisible();
  await expect(page.getByRole("tab", { name: "امنیت" })).toBeVisible();
  // JSON properties reach the element: the data table shows its rows.
  await expect(page.locator("kashi-data-table")).toContainText("تبریز");
  await expect(page.locator("html")).toHaveAttribute("data-kashi-ready", "");
});

test("shortcodes render, with inner content", async ({ page }) => {
  await page.goto("/kashi-shortcodes/");
  await expect(upgraded(page, "kashi-mobile")).toBeVisible();
  await expect(page.locator("kashi-alert")).toContainText("سفارش شما ثبت شد");
  await page.locator("kashi-mobile input").first().fill("۰۹۱۲۳۴۵۶۷۸۹");
  await expect(page.locator('kashi-mobile input[type=hidden][name="mobile"]')).toHaveValue("09123456789");
});

test("Elementor widgets render", async ({ page }) => {
  await page.goto("/kashi-elementor/");
  await expect(page.locator(".elementor-widget-kashi-date-picker kashi-date-picker")).toContainText("تاریخ نوبت");
  await expect(upgraded(page, "kashi-stat-card")).toBeVisible();
});

test("Contact Form 7 rejects an invalid national ID on the server", async ({ page }) => {
  await page.goto("/kashi-cf7/");
  await page.locator("kashi-national-id input").first().fill("1234567890");
  await page.locator("kashi-mobile input").first().fill("09123456789");
  // The browser-side check would stop the form; skip it to reach the server.
  await page.locator("form.wpcf7-form").evaluate((f) => f.setAttribute("novalidate", ""));
  await page.getByRole("button", { name: "ارسال" }).click();
  await expect(page.locator('[data-name="national-id"] .wpcf7-not-valid-tip')).toHaveText("کد ملی معتبر نیست.");
  await expect(page.locator('[data-name="mobile"] .wpcf7-not-valid-tip')).toHaveCount(0);
});

test("pages without Kashi load none of it", async ({ page }) => {
  const kashi = [];
  page.on("request", (r) => r.url().includes("/plugins/kashi/") && kashi.push(r.url()));
  await page.goto("/plain/");
  await page.waitForLoadState("networkidle");
  expect(kashi).toEqual([]);
});
