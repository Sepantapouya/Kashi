// صفحهٔ اصلی: رنگ لعاب، عددهای غلتان و دیوار کاشی
import { test, expect } from "@playwright/test";

/** چند پیکسل دیوار؛ برای فهمیدن اینکه رنگ عوض شده یا کاشی کشیده شده */
const wall = (page) => page.locator("[data-wall=hero]").evaluate((c) => {
  const d = c.getContext("2d").getImageData(0, 0, c.width, Math.floor(c.height / 2)).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4 * 97) if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  return { n, r: r / n, g: g / n, b: b / n };
});
const brand = (page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--k-brand-600").trim());

test("رنگ لعاب، دیوار و تم کل صفحه را با هم عوض می‌کند", async ({ page }) => {
  await page.goto("/");
  await expect.poll(async () => (await wall(page)).n).toBeGreaterThan(500);
  const before = await wall(page), old = await brand(page);
  const red = page.locator('.glaze__pick[data-brand="#e51d2a"]');
  await red.focus();
  await page.keyboard.press("Enter");
  await expect(red).toHaveAttribute("aria-pressed", "true");
  // همان رنگ در کارت «برند شما» هم انتخاب می‌شود
  await expect(page.locator('.swatch[data-brand="#e51d2a"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-brand][aria-pressed="true"]')).toHaveCount(2);
  expect(await brand(page)).not.toBe(old);
  await expect.poll(async () => (await wall(page)).r).toBeGreaterThan(before.r + 40);
});

test("با حرکت: دیوار چیده می‌شود، کلیک رنگ‌ها را می‌چیند و عددها به مقدار درست می‌رسند", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ reducedMotion: "no-preference", viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(baseURL);
  await expect.poll(async () => (await wall(page)).n).toBeGreaterThan(500);
  const dd = page.locator(".metrics dd").first();
  const final = (await dd.textContent()).trim();
  await dd.scrollIntoViewIfNeeded();
  await expect(page.locator(".metrics .roll").first()).toBeVisible();
  // هنگام غلتیدن هم متن واقعی برای صفحه‌خوان هست
  await expect(page.locator(".metrics dd .k-sr-only").first()).toHaveText(final);
  await expect(page.locator(".metrics .roll")).toHaveCount(0, { timeout: 5000 });
  await expect(dd).toHaveText(final);
  await page.evaluate(() => scrollTo(0, 0));
  await page.mouse.click(120, 300);
  await page.waitForTimeout(1800);
  // وقتی همه‌چیز آرام شد دیگر فریمی کشیده نمی‌شود
  await page.mouse.move(1200, 5);
  await page.waitForTimeout(2500);
  const frames = await page.evaluate(async () => {
    let n = 0; const p = CanvasRenderingContext2D.prototype, o = p.clearRect;
    p.clearRect = function (...a) { n++; return o.apply(this, a); };
    await new Promise((r) => setTimeout(r, 600));
    p.clearRect = o; return n;
  });
  expect(frames).toBe(0);
  expect(errors).toEqual([]);
  await page.close();
});
