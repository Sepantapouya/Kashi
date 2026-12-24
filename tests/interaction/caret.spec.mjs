// ویرایش وسط عدد قالب‌بندی‌شده: مکان‌نما باید همان‌جا بماند
import { expect, test } from "@playwright/test";

test("فیلد کارت: پاک کردن فاصله مکان‌نما را به ته فیلد نمی‌برد", async ({ page }) => {
  await page.goto("/docs/persian/input/");
  const main = page.locator("main");
  await main.getByRole("button", { name: "شمارهٔ کارت", exact: true }).first().click();
  const input = main.getByRole("textbox", { name: /شمارهٔ کارت/ }).first();
  await input.fill("");
  await input.click();
  await page.keyboard.type("61043378");
  await expect(input).toHaveValue("۶۱۰۴ ۳۳۷۸");
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Backspace"); // فقط فاصله پاک می‌شود
  await page.keyboard.type("9");
  await expect(input).toHaveValue("۶۱۰۴ ۹۳۳۷ ۸");
});

test("کادر پیام خالی: راهنما از راست شروع می‌شود و متن انگلیسی از چپ", async ({ page }) => {
  await page.goto("/docs/components/chat-composer/", { waitUntil: "networkidle" });
  const area = page.locator(".demo__preview .k-composer__input").first();
  await area.scrollIntoViewIfNeeded();
  await expect(page.locator(".demo__preview astro-island[ssr]")).toHaveCount(0);
  const dir = () => area.evaluate((e) => getComputedStyle(e).direction);
  await area.fill("");
  expect(await dir()).toBe("rtl");
  await area.fill("Where is my order?");
  expect(await dir()).toBe("ltr");
  await area.fill("سفارشم کجاست؟");
  expect(await dir()).toBe("rtl");
});
