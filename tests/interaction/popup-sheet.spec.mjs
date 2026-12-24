// در صفحهٔ باریک، پنجره‌های بازشونده (Select، تاریخ، ساعت، بازهٔ تاریخ، منو، پاپ‌اور) برگهٔ پایین صفحه می‌شوند:
// پهنای کامل و چسبیده به پایین، گزینه‌های بلندتر، پرده‌ای که لمس را می‌گیرد و می‌بندد و فوکوس را به فیلد برمی‌گرداند.
// در دسکتاپ هیچ تغییری نیست و data-k-sheet="never" خاموشش می‌کند.
import { test, expect } from "@playwright/test";

const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true };
const sheet = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("[data-kashi-sheet]")].find((x) => x.matches(":popover-open") && !x.hidden);
  if (!s) return null;
  const r = s.getBoundingClientRect();
  return { left: Math.round(r.left), right: Math.round(r.right), bottom: Math.round(r.bottom), scrim: !!document.querySelector(".k-popup-sheet-scrim:popover-open") };
});

// یک دکمهٔ تله زیر جای لمس پرده: اگر لمس از پرده رد شود، شمارنده زیاد می‌شود
const trap = (page) => page.evaluate(() => {
  const b = document.createElement("button");
  b.textContent = "تله";
  Object.assign(b.style, { position: "fixed", top: "20px", left: "20px", width: "350px", height: "60px", zIndex: "50" });
  window.__trap = 0;
  b.addEventListener("click", () => window.__trap++);
  document.body.append(b);
});

const REACT = [
  ["/docs/components/select/", '[aria-haspopup="listbox"]'],
  ["/docs/persian/date-picker/", '[aria-haspopup="dialog"]'],
  ["/docs/persian/time-picker/", '[aria-haspopup="dialog"]'],
  ["/docs/persian/date-range/", '[aria-haspopup="dialog"]'],
  ["/docs/components/dropdown-menu/", '[aria-haspopup="menu"], [aria-haspopup="true"]'],
  ["/docs/components/popover/", '[aria-haspopup="dialog"]'],
];

for (const [url, sel] of REACT) {
  test(`برگهٔ موبایل (React) ${url}`, async ({ browser }) => {
    const page = await browser.newPage(PHONE);
    await page.goto(url);
    await trap(page);
    const t = page.locator(`main :is(${sel})`).first();
    await t.scrollIntoViewIfNeeded();
    await t.click();
    await expect.poll(() => sheet(page)).toEqual({ left: 0, right: 390, bottom: 844, scrim: true });
    await page.mouse.click(195, 50);
    await expect.poll(() => sheet(page)).toBeNull();
    expect(await page.evaluate(() => window.__trap), "لمس پرده به دکمهٔ زیرش نرسید").toBe(0);
    await expect(t).toBeFocused();
    expect(await page.evaluate(() => !!document.querySelector(".k-popup-sheet-scrim:popover-open"))).toBe(false);
    await page.close();
  });
}

test("برگهٔ موبایل: انتخاب گزینه در Select مقدار را می‌گذارد و برگه را می‌بندد", async ({ browser }) => {
  const page = await browser.newPage(PHONE);
  await page.goto("/docs/components/select/");
  const t = page.locator('main [aria-haspopup="listbox"]').first();
  await t.click();
  const opt = page.locator('[data-kashi-sheet] [role="option"]').nth(1);
  expect((await opt.boundingBox()).height, "هدف لمسی دست‌کم ۴۸ پیکسل").toBeGreaterThanOrEqual(48);
  const text = (await opt.textContent()).trim();
  await opt.click();
  await expect.poll(() => sheet(page)).toBeNull();
  await expect(t).toContainText(text);
  await page.close();
});

test("دسکتاپ: پنجره‌ها همان پنجرهٔ کنار فیلدند", async ({ page }) => {
  for (const [url, sel] of [REACT[0], REACT[1]]) {
    await page.goto(url);
    await page.locator(`main :is(${sel})`).first().click();
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => document.querySelectorAll("[data-kashi-sheet]").length), url).toBe(0);
  }
});

test('data-k-sheet="never" برگه را خاموش و "always" روشن می‌کند', async ({ browser }) => {
  const page = await browser.newPage(PHONE);
  await page.goto("/docs/components/select/");
  await page.evaluate(() => document.documentElement.setAttribute("data-k-sheet", "never"));
  await page.locator('main [aria-haspopup="listbox"]').first().click();
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => document.querySelectorAll("[data-kashi-sheet]").length)).toBe(0);
  await page.close();

  const desk = await browser.newPage();
  await desk.goto("/docs/components/select/");
  await desk.evaluate(() => document.documentElement.setAttribute("data-k-sheet", "always"));
  await desk.locator('main [aria-haspopup="listbox"]').first().click();
  await expect.poll(() => sheet(desk)).not.toBeNull();
  await desk.close();
});

const ELEMENTS = {
  "kashi-select": '<kashi-select label="شهر" placeholder="انتخاب کنید"><option value="1">تهران</option><option value="2">شیراز</option></kashi-select>',
  "kashi-date-picker": '<kashi-date-picker label="تاریخ"></kashi-date-picker>',
  "kashi-time-picker": '<kashi-time-picker label="ساعت" value="09:30"></kashi-time-picker>',
  "kashi-date-range-picker": '<kashi-date-range-picker label="بازه"></kashi-date-range-picker>',
  "kashi-dropdown-menu": '<kashi-dropdown-menu label="عملیات"><button class="k-btn">بیشتر</button><button data-value="edit">ویرایش</button><button data-value="del">حذف</button></kashi-dropdown-menu>',
  "kashi-popover": '<kashi-popover heading="فیلتر"><button class="k-btn">فیلتر</button><p>محتوا</p></kashi-popover>',
};

for (const [tag, html] of Object.entries(ELEMENTS)) {
  test(`برگهٔ موبایل (وب کامپوننت) ${tag}`, async ({ browser }) => {
    const page = await browser.newPage(PHONE);
    await page.goto("/test/interaction/");
    await page.evaluate((h) => { document.body.innerHTML = `<main style="padding: 200px 16px 16px">${h}</main>`; }, html);
    await trap(page);
    const t = page.locator("main [aria-haspopup]").first();
    await t.click();
    await expect.poll(() => sheet(page)).toEqual({ left: 0, right: 390, bottom: 844, scrim: true });
    await page.mouse.click(195, 50);
    await expect.poll(() => sheet(page)).toBeNull();
    expect(await page.evaluate(() => window.__trap)).toBe(0);
    await expect(t).toBeFocused();
    await page.close();
  });
}

const T = JSON.stringify([{ value: "1", label: "یک", children: [{ value: "11", label: "یازده" }] }, { value: "2", label: "دو" }]).replaceAll('"', "&quot;");
const POPUPS = {
  ...ELEMENTS,
  "kashi-multi-select": '<kashi-multi-select label="شهر"><option value="1">تهران</option><option value="2">شیراز</option></kashi-multi-select>',
  "kashi-color-picker": '<kashi-color-picker label="رنگ"></kashi-color-picker>',
  "kashi-plate-input": '<kashi-plate-input label="پلاک"></kashi-plate-input>',
  "kashi-cascader": `<kashi-cascader label="دسته" options="${T}"></kashi-cascader>`,
  "kashi-tree-select": `<kashi-tree-select label="دسته" options="${T}"></kashi-tree-select>`,
};
// Safari دکمهٔ کلیک‌شده را فوکوس نمی‌کند؛ کلیدها باز هم باید کار کنند و فوکوس گم نشود
test("پنجره‌ای که با ماوس باز شده با کیبورد بسته می‌شود و فوکوس در همان عنصر می‌ماند", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/test/interaction/");
  for (const [tag, html] of Object.entries(POPUPS)) {
    await page.evaluate((h) => { document.body.innerHTML = `<main style="padding: 40px">${h}</main>`; }, html);
    const t = page.locator("main [aria-haspopup]:visible, main [role=combobox]:visible").first();
    await t.click();
    await expect(page.locator('main [aria-expanded="true"]').first(), tag).toBeAttached();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(page.locator('main [aria-expanded="true"]'), tag).toHaveCount(0);
    expect(await page.evaluate(() => !!document.activeElement.closest("main")), tag).toBe(true);
  }
  expect(errors).toEqual([]);
});
