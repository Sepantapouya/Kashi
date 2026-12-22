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
