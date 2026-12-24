// رفتار کامپوننت‌های گوشی: هر آزمون هم روی React و هم روی وب کامپوننت اجرا می‌شود.
// نمونه‌ها: apps/docs/src/pages/test/mobile-essentials.astro
import { test, expect } from "@playwright/test";

/** گزینهٔ وسط هر ستون، همان که چشم می‌بیند */
const centered = (box) => box.locator(".k-wheel__scroll").evaluateAll((all) => all.map((s) => s.children[Math.round(s.scrollTop / s.firstElementChild.offsetHeight)]?.textContent));
const chosen = (box) => box.locator(".k-wheel__option[data-selected]").allTextContents();

for (const kind of ["react", "elements"]) {
  test.describe(kind, () => {
    let errors;
    let root;
    const part = (name) => root.locator(`[data-fixture="${name}"]`);
    const value = (name) => root.locator(`[data-value-of="${name}"]`);
    const log = () => root.locator("[data-log]");
    test.beforeEach(async ({ page }) => {
      errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/test/mobile-essentials/", { waitUntil: "networkidle" });
      await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
      await page.waitForFunction(() => document.querySelectorAll("#elements .k-wheel__option").length > 0 && document.querySelector("#elements .k-toolbar__more"));
      root = page.locator(`#${kind}`);
    });
    test.afterEach(() => expect(errors).toEqual([]));

    test("چرخ در زبانهٔ پنهان، پس از دیده شدن روی مقدار خودش است", async () => {
      const box = part("hidden-wheel");
      await box.getByRole("tab", { name: "دو" }).click();
      await expect.poll(() => centered(box)).toEqual(["۱۸", "تیر", "۱۳۷۵"]);
      await box.getByRole("tab", { name: "یک" }).click();
      await box.getByRole("tab", { name: "دو" }).click();
      await expect.poll(() => centered(box)).toEqual(["۱۸", "تیر", "۱۳۷۵"]);
      await expect(value("date")).toHaveText("1996-07-08");
    });

    test("چرخ تاریخ: ۳۱ در ماه ۳۰ روزه به ۳۰ می‌رود و بیرون از بازه برمی‌گردد", async ({ page }) => {
      const box = part("hidden-wheel");
      await box.getByRole("tab", { name: "دو" }).click();
      await box.getByRole("spinbutton", { name: "روز" }).focus();
      await page.keyboard.press("End");
      await expect.poll(() => chosen(box)).toEqual(["۳۱", "تیر", "۱۳۷۵"]);
      await page.keyboard.press("ArrowLeft");
      for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowDown");
      await expect.poll(() => centered(box)).toEqual(["۳۰", "مهر", "۱۳۷۵"]);
      await expect(value("date")).toHaveText("1996-10-21");

      const lim = part("limited-wheel");
      await lim.getByRole("spinbutton", { name: "ماه" }).focus();
      await page.keyboard.press("End");
      await expect(value("limited")).toHaveText("2026-10-05");
      await page.keyboard.press("End");
      await expect.poll(() => centered(lim)).toEqual(["۱۳", "مهر", "۱۴۰۵"]);
    });

    test("چرخ ساعت: گام دقیقه، کلیک و مکث انگشت", async () => {
      const box = part("time-wheel");
      await box.getByText("۳۵", { exact: true }).click();
      await expect(value("time")).toHaveText("14:35");
      const w = part("wheel").locator(".k-wheel__scroll");
      // انگشت هنوز روی صفحه است: هیچ انتخابی نشود
      await w.evaluate((s) => { s.dispatchEvent(new Event("touchstart", { bubbles: true })); s.scrollTop = 0; });
      await w.page().waitForTimeout(400);
      await expect(value("size")).toHaveText("m");
      await w.evaluate((s) => s.dispatchEvent(new Event("touchend", { bubbles: true })));
      await expect(value("size")).toHaveText("s");
    });

    test("فهرست: کشیدن دکمه‌ها را نشان می‌دهد، Esc می‌بندد و حذف فوکوس را گم نمی‌کند", async ({ page, browserName }) => {
      const box = part("list");
      const row = box.locator(".k-list__item").first();
      await row.scrollIntoViewIfNeeded();
      const r = await row.boundingBox();
      await page.mouse.move(r.x + 60, r.y + r.height / 2);
      await page.mouse.down();
      for (let i = 1; i <= 8; i++) await page.mouse.move(r.x + 60 + i * 20, r.y + r.height / 2);
      await page.mouse.up();
      await expect(row).toHaveAttribute("data-open", "");
      await expect(log()).toBeEmpty();
      await page.keyboard.press("Escape");
      await row.getByRole("button", { name: /⋯|گزینه|کارها/ }).first().click();
      await expect(row).toHaveAttribute("data-open", "");
      await page.keyboard.press("Escape");
      await expect(row).not.toHaveAttribute("data-open", "");
      await expect(row.locator(".k-list__more")).toBeFocused();
      await page.keyboard.press("Enter");
      await row.getByRole("button", { name: "بایگانی", exact: true }).click();
      await expect(log()).toHaveText("بایگانی الف");
      await row.locator(".k-list__more").click();
      await row.getByRole("button", { name: "حذف", exact: true }).click();
      await expect(box.locator(".k-list__item")).toHaveCount(2);
      // Safari با کلیک ماوس به هیچ دکمه‌ای فوکوس نمی‌دهد؛ چیزی برای گم شدن نیست
      if (browserName === "chromium") expect(await page.evaluate(() => document.activeElement !== document.body)).toBe(true);
    });

    test("فهرست: پس از کشیدن با انگشت، Enter ردیف را باز می‌کند", async ({ browserName }) => {
      test.skip(browserName !== "chromium", "لمس فقط با ابزار Chrome شبیه‌سازی می‌شود");
      const main = part("list").locator(".k-list__main").first();
      await main.scrollIntoViewIfNeeded();
      const b = await main.boundingBox(), y = b.y + b.height / 2;
      const cdp = await main.page().context().newCDPSession(main.page());
      const touch = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y }] });
      await touch("touchStart", b.x + 60);
      for (let i = 1; i <= 10; i++) await touch("touchMove", b.x + 60 + i * 15);
      await touch("touchEnd");
      await expect(part("list").locator(".k-list__item").first()).toHaveAttribute("data-open", "");
      await main.focus();
      await main.page().keyboard.press("Enter");
      await expect(log()).toHaveText("باز الف");
    });

    test("دکمهٔ دوبخشی: کار اصلی، منو و زیرمنو با کیبورد", async ({ page }) => {
      const box = part("split");
      await box.getByRole("button", { name: "انتشار", exact: true }).click();
      await expect(log()).toHaveText("انتشار");
      const more = box.getByRole("button").nth(1);
      await more.focus();
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("menuitem", { name: "زمان‌بندی" }).filter({ visible: true })).toBeFocused();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowLeft");
      await expect(page.getByRole("menuitem", { name: "وبلاگ" }).filter({ visible: true })).toBeFocused();
      await page.keyboard.press("ArrowRight");
      await expect(page.getByRole("menuitem", { name: "انتشار در" }).filter({ visible: true })).toBeFocused();
      await page.keyboard.press("ArrowLeft");
      await page.keyboard.press("Enter");
      await expect(log()).toHaveText("وبلاگ");
      await expect(more).toBeFocused();
      await expect(more).toHaveAttribute("aria-expanded", "false");
    });

    test("دکمهٔ شناور: منو بالای دکمه باز می‌شود", async ({ page }) => {
      const fab = part("fab").getByRole("button", { name: "افزودن" });
      await fab.click();
      const item = page.getByRole("menuitem", { name: "فاکتور" }).filter({ visible: true });
      await expect(item).toBeVisible();
      expect((await item.boundingBox()).y).toBeLessThan((await fab.boundingBox()).y);
      await item.click();
      await expect(log()).toHaveText("فاکتور");
      await expect(fab).toBeFocused();
    });

    test("زبانه‌ها: «بیشتر» بقیه را نشان می‌دهد و زبانهٔ انتخاب‌شده به نوار می‌آید", async ({ page }) => {
      const box = part("tabs");
      const more = box.getByRole("button", { name: /بیشتر/ });
      await more.click();
      await page.getByRole("menuitem", { name: "مرجوعی" }).filter({ visible: true }).click();
      const tab = box.getByRole("tab", { name: "مرجوعی" });
      await expect(tab).toBeVisible();
      await expect(tab).toHaveAttribute("aria-selected", "true");
      await expect(box.getByRole("tabpanel").filter({ visible: true })).toHaveText("محتوای مرجوعی");
      await tab.focus();
      await page.keyboard.press("Home");
      await expect(box.getByRole("tab", { name: "همهٔ سفارش‌ها" })).toBeFocused();
      const list = await box.locator(".k-tabs__bar").boundingBox();
      const m = await more.boundingBox();
      expect(m.x).toBeGreaterThanOrEqual(list.x - 1);
      // جا که باز شود، «بیشتر» می‌رود
      await box.evaluate((e) => { e.style.inlineSize = "1000px"; });
      await expect(more).toBeHidden();
      await expect(box.getByRole("tab").filter({ visible: true })).toHaveCount(6);
    });

    test("نوار ابزار: ابزار پنهان باز، زده و با Esc بسته می‌شود", async ({ page }) => {
      const box = part("toolbar");
      await expect(box.getByRole("button", { name: "شش" })).toBeHidden();
      const more = box.locator(".k-toolbar__more");
      await more.click();
      await box.getByRole("button", { name: "شش" }).click();
      await expect(log()).toHaveText("ابزار شش");
      await page.keyboard.press("Escape");
      await expect(more).toBeFocused();
      await expect(box.getByRole("button", { name: "شش" })).toBeHidden();
      await box.evaluate((e) => { e.style.inlineSize = "900px"; });
      await expect(more).toBeHidden();
      await expect(box.getByRole("button", { name: "شش" })).toBeVisible();
    });

    test("برچسب توضیح، پیوند غیرفعال و نوار پایین", async ({ page }) => {
      const info = part("info");
      await expect(info.getByLabel("شمارهٔ شبا", { exact: true })).toHaveCount(1);
      await info.getByRole("button").click();
      await expect(page.getByText("۲۴ رقم پس از IR").filter({ visible: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(info.getByRole("button")).toBeFocused();
      const before = page.url();
      await part("link").getByRole("link").click({ force: true });
      expect(page.url()).toBe(before);
      await expect(log()).toBeEmpty();
      const nav = part("nav");
      await expect(nav.locator(".k-navigation__badge")).toHaveText("۹۹+");
      await nav.getByRole("button", { name: /سبد/ }).click();
      await expect(value("nav")).toHaveText("cart");
      await expect(nav.locator("[aria-current]")).toHaveText(/سبد/);
      await nav.locator(".k-navigation__item").last().click({ force: true });
      await expect(value("nav")).toHaveText("cart");
    });
  });
}

test("وب کامپوننت‌ها: جابه‌جا شدن در صفحه و عوض شدن گزینه‌ها چیزی را خراب نمی‌کند", async ({ page }) => {
  await page.goto("/test/mobile-essentials/", { waitUntil: "networkidle" });
  const got = await page.evaluate(async () => {
    await Promise.all(["kashi-json-viewer", "kashi-wheel-picker"].map((t) => customElements.whenDefined(t)));
    const frame = () => new Promise((r) => setTimeout(r, 50));
    const box = document.body.appendChild(document.createElement("div"));
    box.innerHTML = '<kashi-json-viewer>{"id": 12}</kashi-json-viewer><kashi-wheel-picker></kashi-wheel-picker>';
    const [json, wheel] = box.children;
    await frame();
    document.body.prepend(json);
    await frame();
    const col = (options) => [{ key: "a", label: "الف", options }];
    wheel.columns = col(["aa", "bb", "cc"]);
    wheel.columns = col(["aa", "xx", "cc"]);
    await frame();
    return { json: json.querySelector(".k-json__key")?.textContent, wheel: [...wheel.querySelectorAll(".k-wheel__option")].map((o) => o.textContent) };
  });
  expect(got).toEqual({ json: '"id"', wheel: ["aa", "xx", "cc"] });
});

test("نوار منو: منوی آخر در صفحهٔ باریک از لبه بیرون نمی‌زند", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/docs/components/toolbar/", { waitUntil: "networkidle" });
  const bars = page.locator("main .k-menubar:visible");
  await expect(bars.first()).toBeVisible();
  for (const bar of await bars.all()) {
    await bar.locator(".k-menubar__trigger").last().click();
    const menu = bar.locator('[role="menu"]:not([hidden])');
    await expect(menu).toBeVisible();
    await expect.poll(async () => { const b = await menu.boundingBox(); return b.x >= 0 && b.x + b.width <= 360; }).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
  }
});
