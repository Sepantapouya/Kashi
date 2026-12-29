// تست تعامل کامپوننت‌های فرم و شناور: فقط با صفحه‌کلید، با ارقام فارسی، و در راست‌به‌چپ.
// نمونه‌ها: apps/docs/src/components/InteractionFixtures.tsx (اول: npm run docs:build)
//   npm run test:interaction
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/test/interaction/", { waitUntil: "networkidle" });
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
});

const out = (page, id) => page.locator(`#${id}`);

test("date picker: Enter تقویم را باز می‌کند، فلش چپ روز بعد، ↓ هفتهٔ بعد، Enter انتخاب و فوکوس برمی‌گردد", async ({ page }) => {
  const fx = page.locator('[data-fixture="datepicker"]');
  const toggle = fx.locator(".k-datepicker__toggle");
  await toggle.focus();
  await page.keyboard.press("Enter");
  const popover = fx.getByRole("dialog");
  await expect(popover).toBeVisible();
  // فوکوس روی روز انتخاب‌شده: ۱۶ آبان ۱۴۰۵ (۷ نوامبر ۲۰۲۶)
  await expect(fx.locator('[role="gridcell"] button:focus')).toHaveAttribute("aria-label", /۱۶ آبان ۱۴۰۵/);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowDown");
  await expect(fx.locator('[role="gridcell"] button:focus')).toHaveAttribute("aria-label", /۲۴ آبان ۱۴۰۵/);
  await page.keyboard.press("Enter");
  await expect(popover).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(out(page, "datepicker-value")).toHaveText("2026-11-15");
  await expect(fx.locator('input[name="delivery"]')).toHaveValue("2026-11-15");
});

test("date picker: PageDown ماه بعد و Esc بدون تغییر مقدار می‌بندد", async ({ page }) => {
  const fx = page.locator('[data-fixture="datepicker"]');
  const toggle = fx.locator(".k-datepicker__toggle");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("PageDown");
  await expect(fx.locator('[role="gridcell"] button:focus')).toHaveAttribute("aria-label", /۱۶ آذر ۱۴۰۵/);
  await page.keyboard.press("Escape");
  await expect(fx.getByRole("dialog")).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(out(page, "datepicker-value")).toHaveText("2026-11-7");
});

test("slider: در بازه، دستگیره‌ها با صفحه‌کلید از روی هم رد نمی‌شوند؛ Home و End", async ({ page }) => {
  const [lo, hi] = await page.locator('[data-fixture="slider"] input[type="range"]').all();
  await lo.focus();
  for (let i = 0; i < 15; i++) await page.keyboard.press("ArrowUp");
  await expect(out(page, "slider-value")).toHaveText("30-30");
  await page.keyboard.press("Home");
  await expect(out(page, "slider-value")).toHaveText("0-30");
  await hi.focus();
  await page.keyboard.press("End");
  await expect(out(page, "slider-value")).toHaveText("0-100");
  // مقدار برای صفحه‌خوان با ارقام فارسی خوانده می‌شود
  await expect(hi).toHaveAttribute("aria-valuetext", "۱۰۰");
});

test("otp: ارقام فارسی پذیرفته و لاتین ذخیره می‌شوند، تکمیل یک بار اعلام می‌شود، Backspace رقم آخر را پاک می‌کند", async ({ page }) => {
  const input = page.getByLabel("کد تأیید");
  await input.focus();
  await page.keyboard.type("۱۲۳۴۵۶");
  await expect(out(page, "otp-value")).toHaveText("123456");
  await expect(out(page, "otp-done")).toHaveText("1");
  // رقم هفتم پذیرفته نمی‌شود و تکمیل دوباره اعلام نمی‌شود
  await page.keyboard.type("۷");
  await expect(out(page, "otp-value")).toHaveText("123456");
  await expect(out(page, "otp-done")).toHaveText("1");
  await page.keyboard.press("Backspace");
  await expect(out(page, "otp-value")).toHaveText("12345");
});

test("کد ملی و شماره کارت: تایپ با ارقام فارسی، مقدار لاتین، اعتبارسنجی و نام بانک", async ({ page }) => {
  await page.getByLabel("کد ملی").focus();
  await page.keyboard.type("۰۰۱۲۳۴۵۶۷۹");
  await expect(out(page, "nid-value")).toHaveText("0012345679:true");
  await page.keyboard.press("Backspace");
  await expect(out(page, "nid-value")).toHaveText("001234567:false");

  await page.getByLabel("شماره کارت").focus();
  await page.keyboard.type("۶۰۳۷۹۹۱۲۳۴۵۶۷۸۹۳");
  await expect(out(page, "card-value")).toHaveText("6037991234567893:true:بانک ملی");
});

test("number input: ↑↓ یک واحد، PageUp ده واحد، Home و End تا حد مجاز", async ({ page }) => {
  const input = page.getByRole("spinbutton", { name: "تعداد" });
  await input.focus();
  await page.keyboard.press("ArrowUp");
  await expect(out(page, "number-value")).toHaveText("6");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(out(page, "number-value")).toHaveText("4");
  await page.keyboard.press("PageUp");
  await page.keyboard.press("PageUp");
  await expect(out(page, "number-value")).toHaveText("20");
  await page.keyboard.press("Home");
  await expect(out(page, "number-value")).toHaveText("1");
  await page.keyboard.press("End");
  await expect(input).toHaveAttribute("aria-valuenow", "20");
});

test("tag input: Enter و ویرگول فارسی برچسب می‌سازند، تکراری پذیرفته نمی‌شود، Backspace آخری را برمی‌دارد", async ({ page }) => {
  const input = page.getByLabel("شهرها");
  await input.focus();
  await page.keyboard.type("شیراز");
  await page.keyboard.press("Enter");
  await page.keyboard.type("تبریز،");
  await expect(out(page, "tags-value")).toHaveText("تهران|شیراز|تبریز");
  await page.keyboard.type("تهران");
  await page.keyboard.press("Enter");
  await expect(out(page, "tags-value")).toHaveText("تهران|شیراز|تبریز");
  await input.fill("");
  await page.keyboard.press("Backspace");
  await expect(out(page, "tags-value")).toHaveText("تهران|شیراز");
  await expect(input).toBeFocused();
});

test("tree view: ↓↑ حرکت، در RTL فلش چپ باز و فلش راست بسته می‌کند، Enter انتخاب", async ({ page }) => {
  const tree = page.getByRole("tree", { name: "پوشه‌ها" });
  const docs = tree.getByRole("treeitem", { name: /اسناد/ });
  await docs.focus();
  await expect(docs).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowLeft");
  await expect(docs).toHaveAttribute("aria-expanded", "true");
  // دوباره فلش چپ: به اولین فرزند
  await page.keyboard.press("ArrowLeft");
  await expect(tree.getByRole("treeitem", { name: /رزومه/ })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(tree.getByRole("treeitem", { name: /مالیات/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(out(page, "tree-value")).toHaveText("tax");
  // فلش راست روی فرزند: برگشت به والد؛ دوباره: بستن
  await page.keyboard.press("ArrowRight");
  await expect(docs).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(docs).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("End");
  await expect(tree.getByRole("treeitem", { name: /تصاویر/ })).toBeFocused();
});

test("rating: با فلش امتیاز عوض می‌شود (در RTL فلش چپ بیشتر)", async ({ page }) => {
  const stars = page.locator('[data-fixture="rating"] input[type="radio"]');
  await stars.nth(2).focus();
  await page.keyboard.press("Space");
  await expect(out(page, "rating-value")).toHaveText("3");
  await page.keyboard.press("ArrowLeft");
  await expect(out(page, "rating-value")).toHaveText("4");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(out(page, "rating-value")).toHaveText("2");
});

test("tooltip: با فوکوس نمایش داده می‌شود، به دکمه وصل است و Esc می‌بندد", async ({ page }) => {
  const trigger = page.locator("#tooltip-trigger");
  await trigger.focus();
  const tip = page.getByRole("tooltip");
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText(/ذخیرهٔ پیش‌نویس/);
  const describedBy = await trigger.getAttribute("aria-describedby");
  expect(describedBy?.split(" ")).toContain(await tip.getAttribute("id"));
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("popover: فوکوس به داخل می‌رود، Esc می‌بندد و فوکوس به دکمه برمی‌گردد", async ({ page }) => {
  const trigger = page.locator("#popover-trigger");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const panel = page.getByRole("dialog", { name: "فیلتر قیمت" });
  await expect(panel).toBeVisible();
  await expect(panel.getByLabel("حداکثر")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("command palette: Ctrl+K باز می‌کند، تایپ فیلتر، ↓ و Enter اجرا، فوکوس برمی‌گردد", async ({ page }) => {
  const trigger = page.locator("#command-trigger");
  await trigger.focus();
  await page.keyboard.press("Control+k");
  const input = page.getByRole("combobox", { name: "پالت فرمان" });
  await expect(input).toBeFocused();
  await page.keyboard.type("گزارش");
  await expect(page.getByRole("option")).toHaveText([/گزارش فروش/]);
  await page.keyboard.press("Enter");
  await expect(out(page, "command-value")).toHaveText("report");
  await expect(input).toBeHidden();
  await expect(trigger).toBeFocused();

  // باز کردن دوباره: پیمایش با فلش و بستن با Esc بدون اجرا
  await page.keyboard.press("Control+k");
  await expect(input).toBeFocused();
  await expect(page.getByRole("option")).toHaveCount(3);
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { selected: true })).toHaveText(/گزارش فروش/);
  await page.keyboard.press("End");
  await expect(page.getByRole("option", { selected: true })).toHaveText(/تنظیمات/);
  await page.keyboard.press("Escape");
  await expect(input).toBeHidden();
  await expect(out(page, "command-value")).toHaveText("report");
});

// کیبوردهایی که متن را پیش از ثبت مرحله‌به‌مرحله می‌فرستند (IME، بیشتر روی موبایل)
const compose = async (page, text) => {
  const cdp = await page.context().newCDPSession(page);
  for (let i = 1; i <= text.length; i++) await cdp.send("Input.imeSetComposition", { text: text.slice(0, i), selectionStart: i, selectionEnd: i });
  await cdp.send("Input.insertText", { text });
};

test("فیلدهای فارسی: رقمی که کیبورد مرحله‌به‌مرحله می‌فرستد تکرار نمی‌شود (پیش‌تر ۰۹۱۲ می‌شد ۰۰۹۰۹۱۰۹۱۲)", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "ورودی IME فقط با ابزار Chrome شبیه‌سازی می‌شود");
  const fx = page.locator('[data-fixture="digits"]');
  const nid = fx.getByLabel("کد ملی");
  await nid.click();
  await compose(page, "٠٠١٣٥٤٢٤١٩");
  await expect(nid).toHaveValue("۰۰۱۳۵۴۲۴۱۹");
  await expect(out(page, "nid-value")).toHaveText("0013542419:true");
  const card = fx.getByLabel("شماره کارت");
  await card.click();
  await compose(page, "603799");
  await expect(card).toHaveValue("۶۰۳۷ ۹۹");
  // ادامهٔ تایپ وسط متن، پس از قالب‌بندی
  await compose(page, "12");
  await expect(card).toHaveValue("۶۰۳۷ ۹۹۱۲");
  await expect(out(page, "card-value")).toHaveText(/^60379912:false/);
  const price = fx.getByLabel("مبلغ");
  await price.click();
  await compose(page, "125000");
  await expect(price).toHaveValue("۱۲۵٬۰۰۰");
  const tax = fx.getByLabel("شمارهٔ مالیاتی");
  await tax.click();
  await compose(page, "a1b2");
  await expect(tax).toHaveValue("A1B2");
  const plate = fx.locator(".k-plate__seg");
  await plate.nth(1).click();
  await compose(page, "34567");
  await expect(plate.nth(1)).toHaveValue("۳۴۵");
  await expect(plate.nth(2)).toHaveValue("۶۷");
  const otp = page.locator('[data-fixture="otp"] input');
  await otp.click();
  await compose(page, "٤٨٢٩١٥");
  await expect(out(page, "otp-value")).toHaveText("482915");
  await expect(out(page, "otp-done")).toHaveText("1");
});

test("popover مودال: Tab داخل می‌چرخد، پشتش کلیک نمی‌گیرد و فوکوس به دکمه برمی‌گردد", async ({ page }) => {
  const trigger = page.locator("#modal-pop-trigger"), behind = page.locator("#modal-pop-behind");
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "تغییر نام" });
  const name = panel.getByLabel("نام"), save = panel.getByRole("button", { name: "ذخیره" });
  await expect(name).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(save).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(name).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(save).toBeFocused();
  const box = await behind.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(panel).toBeHidden();
  await expect(out(page, "hits")).toHaveText("0");
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.locator("[inert]")).toHaveCount(0);
  await behind.click();
  await expect(out(page, "hits")).toHaveText("1");
});

test("card غیرفعال: دکمهٔ داخلش نه با کلیک کار می‌کند نه با Enter", async ({ page }) => {
  const off = page.locator("#card-off");
  await off.click({ force: true });
  await off.focus();
  await page.keyboard.press("Enter");
  await expect(out(page, "hits")).toHaveText("0");
});

test("segmented چندانتخابی: Tab و Space، مقدار به ترتیب گزینه‌ها", async ({ page }) => {
  const g = page.getByRole("group", { name: "روزها" });
  await g.getByRole("checkbox", { name: "دوشنبه" }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Space");
  await expect(out(page, "days")).toHaveText("a+c");
  await page.keyboard.press("Space");
  await expect(out(page, "days")).toHaveText("c");
});

test("tree با چک‌باکس: نیمه‌تیک، بارگذاری هنگام باز شدن و بسته شدن پس از خطا", async ({ page }) => {
  const tree = page.getByRole("tree", { name: "استان‌ها" });
  const north = tree.getByRole("treeitem", { name: "شمال" }), south = tree.getByRole("treeitem", { name: "جنوب" }), bad = tree.getByRole("treeitem", { name: "خراب" });
  await north.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");
  await expect(out(page, "ticks")).toHaveText("g");
  await expect(north).toHaveAttribute("aria-checked", "mixed");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");
  await expect(out(page, "ticks")).toHaveText("g+m");
  await expect(north).toHaveAttribute("aria-checked", "true");
  await expect(north).toHaveAttribute("aria-expanded", "true");
  await south.locator(".k-tree__toggle").click();
  await expect(tree.getByRole("treeitem", { name: "بوشهر" })).toBeVisible();
  await bad.locator(".k-tree__toggle").click();
  await expect(bad).toHaveAttribute("aria-expanded", "false");
  await expect(out(page, "ticks")).toHaveText("g+m");
});

test("splitter بسته‌شدنی: Enter، دوبار کلیک، منو و کشیدن تا لبه؛ پنل بسته فوکوس نمی‌گیرد", async ({ page }) => {
  const box = page.locator('[data-fixture="splitter-collapsible"]'), handle = box.getByRole("separator"), inner = page.locator("#fold-inner");
  await handle.focus();
  await page.keyboard.press("Enter");
  await expect(out(page, "fold")).toHaveText("0");
  await expect(inner).toBeHidden();
  await page.keyboard.press("Enter");
  await expect(out(page, "fold")).toHaveText("30");
  await handle.dblclick();
  await expect(out(page, "fold")).toHaveText("0");
  await expect(page.locator(".k-move-menu")).toHaveCount(0);
  await handle.click();
  await page.getByRole("menuitem", { name: "باز کردن پنل" }).click();
  await expect(out(page, "fold")).toHaveText("30");
  await expect(handle).toBeFocused();
  // با prefers-reduced-motion اندازهٔ تازه یک فریم دیرتر می‌نشیند؛ جای دستگیره پس از آن خوانده شود
  await expect.poll(async () => (await box.locator(".k-splitter__pane").first().boundingBox()).width).toBeGreaterThan(50);
  const h = await handle.boundingBox(), b = await box.locator(".k-splitter").boundingBox();
  await page.mouse.move(h.x, h.y + 20);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.9, h.y + 20, { steps: 4 });
  await page.mouse.move(b.x + b.width - 4, h.y + 20, { steps: 4 });
  await page.mouse.up();
  await expect(out(page, "fold")).toHaveText("0");
  await page.keyboard.press("Tab");
  await expect(inner).not.toBeFocused();
});
