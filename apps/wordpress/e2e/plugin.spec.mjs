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
  await expect(page.getByRole("columnheader", { name: "شهر" })).toBeVisible();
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

test("every widget works with its default fields: upgraded, visible and not touched by the theme", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => r.url().includes("/plugins/kashi/") && r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto("/kashi-all/");
  await expect(page.locator("kashi-json-viewer [class^=k-]").first()).toBeVisible();
  const bad = await page.evaluate(async () => {
    // These show nothing until something opens them.
    const quiet = new Set(["kashi-toaster", "kashi-dialog", "kashi-command-palette", "kashi-tour"]);
    const problems = [];
    for (const w of document.querySelectorAll('.elementor-widget[class*="elementor-widget-kashi-"]')) {
      const tag = w.dataset.widget_type.split(".")[0];
      const el = w.querySelector(tag);
      if (!el) problems.push(`${tag}: not on the page`);
      else if (!el.firstElementChild && !quiet.has(tag)) problems.push(`${tag}: not upgraded`);
      else if (/\{\{|\[object Object\]/.test(el.innerHTML)) problems.push(`${tag}: raw template or object in the page`);
      if (el && el.scrollWidth > w.clientWidth + 2) problems.push(`${tag}: wider than its column`);
    }
    return problems;
  });
  expect(bad).toEqual([]);
  expect(errors).toEqual([]);
  // Hello Elementor gives every bare button a pink border; Kashi's must win.
  const button = page.locator(".elementor-widget-kashi-button .k-btn").first();
  await expect(button).toHaveCSS("color", "rgb(255, 255, 255)");
});

test("Kashi elements nested in other Kashi elements keep their own display", async ({ page }) => {
  await page.goto("/kashi-all/");
  const row = page.locator("kashi-list > kashi-list-item").first();
  await expect(row).toHaveClass(/k-list__item/);
  // The reset once turned nested elements back to inline, and the lines between rows vanished.
  expect(await row.evaluate((el) => [getComputedStyle(el).display, parseFloat(getComputedStyle(el, "::after").inlineSize) > 50])).toEqual(["block", true]);
});

test("Style tab, rows without code, Persian dates and pages saved by older versions", async ({ page }) => {
  await page.goto("/kashi-style/");
  const button = page.locator(".elementor-element-ksty001 .k-btn");
  await expect(button).toHaveCSS("background-color", "rgb(209, 17, 17)");
  await expect(button).toHaveCSS("padding-left", "40px");
  await expect(button).toHaveCSS("border-top-left-radius", "0px");
  // Vertical padding makes the button taller, instead of being swallowed by a fixed height.
  expect((await button.boundingBox()).height).toBeGreaterThan(55);
  await button.hover();
  await expect(button).toHaveCSS("background-color", "rgb(0, 0, 255)");
  const accordion = page.locator(".elementor-element-ksty002");
  await expect(accordion.locator("summary").first()).toHaveCSS("color", "rgb(18, 52, 86)");
  await expect(accordion).toContainText('سؤال دوم "نقل"');
  await expect(page.locator(".elementor-element-ksty003")).toContainText("۱۰ روز");
  await expect(page.locator(".elementor-element-ksty004")).toContainText("رضا");
  await expect(page.locator(".elementor-element-kold001")).toContainText("متن قدیمی");
  await expect(page.locator(".elementor-element-kold002")).toContainText("قدیمی");
});

test("a page loads only the CSS of the components it uses", async ({ page }) => {
  const css = [];
  let bytes = 0;
  page.on("response", async (r) => {
    const m = r.url().match(/\/plugins\/kashi\/.*\/([\w-]+)\.css/);
    if (!m) return;
    css.push(m[1]);
    bytes += (await r.body()).length;
  });
  await page.goto("/kashi-elementor/");
  await page.waitForLoadState("networkidle");
  expect(css).toContain("kashi-core");
  expect(css).not.toContain("kashi-wp");
  expect(css).not.toContain("gantt");
  expect(bytes / 1024).toBeLessThan(220); // it was 472 KB in one file
});
