// کیت مینی‌اپ (/demo/miniapp/) در مرورگر، در تلگرام ساختگی و در بلهٔ ساختگی.
// اسکریپت واقعی پیام‌رسان‌ها بسته می‌شود (مثل فیلتر بودن telegram.org) تا هم شبکه لازم نباشد و هم مسیر خطای اسکریپت تست شود.
import { test, expect } from "@playwright/test";

async function open(page, platform) {
  await page.route(/telegram\.org|tapi\.bale\.ai/, (r) => r.abort());
  if (platform) {
    await page.addInitScript((platform) => {
      const log = (window.__calls = []);
      const btn = (name) => {
        const clicks = [];
        return { clicks, show: () => log.push(`${name}.show`), hide: () => log.push(`${name}.hide`), onClick: (f) => clicks.push(f), offClick: (f) => clicks.splice(clicks.indexOf(f), 1), setParams: (p) => log.push(`${name}:${p.text}:${p.is_active}`), showProgress: () => {}, hideProgress: () => {} };
      };
      const app = {
        initData: "query_id=1&user=%7B%7D&auth_date=1&hash=x",
        initDataUnsafe: { user: { id: 1, first_name: "مریم" } },
        colorScheme: "dark",
        themeParams: { bg_color: "#17212b", text_color: "#f5f5f5", button_color: "#5288c1", button_text_color: "#ffffff", secondary_bg_color: "#232e3c" },
        viewportStableHeight: 600,
        ready: () => log.push("ready"), expand: () => log.push("expand"), onEvent() {}, offEvent() {},
        BackButton: btn("back"),
        HapticFeedback: { impactOccurred: () => log.push("haptic"), notificationOccurred: () => log.push("notify"), selectionChanged: () => log.push("select") },
        showConfirm: (m, cb) => cb(true),
      };
      if (platform === "telegram") { app.MainButton = btn("main"); window.Telegram = { WebApp: app }; }
      else window.Bale = { WebApp: app };
      window.__app = app;
    }, platform);
  }
  await page.goto("/demo/miniapp/", { waitUntil: "load" });
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
}

test("مرورگر: دکمهٔ اصلی کاشی پایین صفحه و جریان کامل سفارش", async ({ page }) => {
  await open(page);
  await expect(page.locator("html")).toHaveAttribute("data-miniapp", "web");
  await expect(page.getByText("مرورگر", { exact: true })).toBeVisible();
  const main = page.locator(".k-miniapp-bar button");
  await expect(main).toContainText("ادامه");
  await main.click();
  await expect(page.getByText("سفارش شما")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.locator(".k-miniapp-bar button").click();
  await expect(page.getByText("سفارش ثبت شد")).toBeVisible();
});

test("تلگرام: تم پیام‌رسان، دکمهٔ اصلی و بازگشت خود تلگرام", async ({ page }) => {
  await open(page, "telegram");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-miniapp", "telegram");
  await expect(html).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--k-bg-brand").trim())).toBe("#5288c1");
  // body رنگ پس‌زمینه را با transition عوض می‌کند
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(23, 33, 43)");
  await expect(page.getByRole("heading", { name: "سلام مریم" })).toBeVisible();
  // دکمهٔ کاشی نیست؛ دکمهٔ خود تلگرام است
  await expect(page.locator(".k-miniapp-bar")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__calls.filter((c) => c.startsWith("main:")).at(-1))).toMatch(/^main:ادامه، .*:true$/);
  await page.evaluate(() => window.__app.MainButton.clicks[0]());
  await expect(page.getByText("سفارش شما")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__calls.includes("back.show"))).toBe(true);
  await page.evaluate(() => window.__app.BackButton.clicks[0]());
  await expect(page.getByText("سفارش شما")).toHaveCount(0);
  expect(await page.evaluate(() => window.__calls.slice(0, 2))).toEqual(["ready", "expand"]);
});

test("بله: بدون دکمهٔ اصلی پیام‌رسان، دکمهٔ کاشی با تم بله", async ({ page }) => {
  await open(page, "bale");
  await expect(page.locator("html")).toHaveAttribute("data-miniapp", "bale");
  await expect(page.getByText("بله", { exact: true })).toBeVisible();
  const main = page.locator(".k-miniapp-bar button");
  await expect(main).toBeVisible();
  expect(await main.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe("rgb(82, 136, 193)");
  await main.click();
  await expect(page.getByText("سفارش شما")).toBeVisible();
  expect(await page.evaluate(() => window.__calls)).toContain("haptic");
});
