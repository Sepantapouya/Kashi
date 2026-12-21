// جایگزین تک‌اشاره‌ای کشیدن (WCAG 2.5.7): هر چیزی که فقط با کشیدن جابه‌جا می‌شد، با یک کلیک روی دستگیره منویی
// باز می‌کند که همان کار را با دکمه انجام می‌دهد. هم React و هم وب کامپوننت‌ها.
// نمونه‌ها: apps/docs/src/pages/test/interaction.astro
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/test/interaction/", { waitUntil: "networkidle" });
  await expect(page.locator("astro-island[ssr]")).toHaveCount(0);
  await page.waitForFunction(() => !!customElements.get("kashi-image-cropper") && !!document.querySelector("#el-kanban .k-kanban__handle"));
});

const menu = (page, name) => page.getByRole("menu", { name });

test.describe("React", () => {
  test("sortable: کلیک دستگیره منو باز می‌کند و «آخر فهرست» جابه‌جا می‌کند", async ({ page }) => {
    const handle = page.locator('[data-fixture="sortable"]').getByRole("button", { name: "جابه‌جا کردن الف" });
    await handle.click();
    const m = menu(page, "جابه‌جا کردن الف");
    await expect(m).toBeVisible();
    await expect(handle).toHaveAttribute("aria-expanded", "true");
    await expect(m.getByRole("menuitem", { name: "یکی بالاتر" })).toHaveAttribute("aria-disabled", "true");
    // اولین گزینهٔ فعال فوکوس می‌گیرد
    await expect(m.getByRole("menuitem", { name: "یکی پایین‌تر" })).toBeFocused();
    await m.getByRole("menuitem", { name: "آخر فهرست" }).click();
    await expect(page.locator("#sortable-value")).toHaveText("bca");
    await expect(m).toHaveCount(0);
    await expect(handle).toBeFocused();
  });

  test("sortable: کشیدن واقعی هنوز کار می‌کند و منو باز نمی‌کند", async ({ page }) => {
    const handle = page.locator('[data-fixture="sortable"]').getByRole("button", { name: "جابه‌جا کردن الف" });
    const box = (await handle.boundingBox());
    const item = await page.locator('[data-fixture="sortable"] .k-sortable__item').first().boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + (item.height * 1.6 * i) / 10);
    await page.mouse.up();
    await expect(page.locator("#sortable-value")).toHaveText("bac");
    await expect(page.getByRole("menu")).toHaveCount(0);
  });

  test("sortable: فاصله همچنان برمی‌دارد و منو باز نمی‌کند", async ({ page }) => {
    const handle = page.locator('[data-fixture="sortable"]').getByRole("button", { name: "جابه‌جا کردن الف" });
    await handle.focus();
    await page.keyboard.press("Space");
    await expect(handle).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await page.keyboard.press("Escape");
  });

  test("kanban: «انتقال به ستون تمام» کارت را جابه‌جا می‌کند و فوکوس به دستگیره برمی‌گردد", async ({ page }) => {
    await page.locator('[data-fixture="kanban"] .k-kanban__handle').first().click();
    const m = menu(page, "جابه‌جا کردن کارت یک");
    await m.getByRole("menuitem", { name: "انتقال به ستون تمام" }).click();
    await expect(page.locator("#kanban-value")).toHaveText("|k1");
    await expect(page.locator('[data-fixture="kanban"] .k-kanban__handle').first()).toBeFocused();
  });

  test("gantt: کلیک نوار منوی تغییر زمان باز می‌کند", async ({ page }) => {
    const bar = page.locator('[data-fixture="gantt"] .k-gantt__bar');
    await bar.click();
    await menu(page, "تغییر زمان طراحی").getByRole("menuitem", { name: "یک روز دیرتر" }).click();
    await expect(page.locator("#gantt-value")).toHaveText("4-6");
    await bar.click();
    await menu(page, "تغییر زمان طراحی").getByRole("menuitem", { name: "یک روز بلندتر" }).click();
    await expect(page.locator("#gantt-value")).toHaveText("4-7");
    // Escape می‌بندد و فوکوس به نوار برمی‌گردد
    await bar.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(bar).toBeFocused();
  });

  test("splitter: منو باز می‌ماند و چند قدم پشت‌سرهم بزرگ می‌کند", async ({ page }) => {
    const handle = page.locator('[data-fixture="splitter"] [role="separator"]');
    await handle.click();
    const m = menu(page, "اندازهٔ پنل‌ها");
    await m.getByRole("menuitem", { name: "پنل اول بزرگ‌تر" }).click();
    await m.getByRole("menuitem", { name: "پنل اول بزرگ‌تر" }).click();
    await expect(page.locator("#splitter-value")).toHaveText("50");
    await m.getByRole("menuitem", { name: "اندازهٔ پیش‌فرض" }).click();
    await expect(page.locator("#splitter-value")).toHaveText("40");
    await expect(m).toHaveCount(0);
    await expect(handle).toBeFocused();
  });

  test("cropper: کلیک روی تصویر منوی جابه‌جایی باز می‌کند", async ({ page }) => {
    const img = page.locator('[data-fixture="cropper"] .k-cropper__img');
    await expect(img).not.toHaveCSS("opacity", "0");
    const before = await img.evaluate((el) => el.style.transform);
    await page.locator('[data-fixture="cropper"] .k-cropper__stage').click();
    await menu(page, "جابه‌جایی تصویر").getByRole("menuitem", { name: "راست" }).click();
    await expect.poll(() => img.evaluate((el) => el.style.transform)).not.toBe(before);
    await menu(page, "جابه‌جایی تصویر").getByRole("menuitem", { name: "وسط" }).click();
    await expect.poll(() => img.evaluate((el) => el.style.transform)).toBe(before);
  });

  test("کلیک بیرون منو را می‌بندد", async ({ page }) => {
    await page.locator('[data-fixture="sortable"] .k-sortable__handle').first().click();
    await expect(page.getByRole("menu")).toHaveCount(1);
    await page.mouse.click(5, 5);
    await expect(page.getByRole("menu")).toHaveCount(0);
  });
});

test("axe: منوی باز و دستگیره‌ها بدون خطای دسترس‌پذیری", async ({ page }) => {
  const openers = [
    '[data-fixture="sortable"] .k-sortable__handle', '[data-fixture="kanban"] .k-kanban__handle', '[data-fixture="gantt"] .k-gantt__bar',
    '[data-fixture="splitter"] [role="separator"]', '[data-fixture="cropper"] .k-cropper__stage',
    "#el-sortable .k-sortable__handle", "#el-kanban .k-kanban__handle", "#el-gantt .k-gantt__bar", '#el-splitter [role="separator"]', "#el-cropper .k-cropper__stage",
  ];
  for (const sel of openers) {
    await page.locator(sel).first().click();
    await expect(page.getByRole("menu")).toHaveCount(1);
    const { violations } = await new AxeBuilder({ page })
      .include(".k-move-menu").include(sel)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${sel}: ${v.id} ${v.nodes.map((n) => n.target).join(" ")}`)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
  }
});

test.describe("وب کامپوننت", () => {
  test("kashi-sortable: «یکی پایین‌تر» و رویداد kashi-change", async ({ page }) => {
    await page.evaluate(() => document.querySelector("#el-sortable").addEventListener("kashi-change", (e) => (window.__sort = e.detail.value.join(""))));
    const handle = page.locator("#el-sortable").getByRole("button", { name: "جابه‌جا کردن الف" });
    await handle.click();
    await menu(page, "جابه‌جا کردن الف").getByRole("menuitem", { name: "یکی پایین‌تر" }).click();
    await expect.poll(() => page.evaluate(() => window.__sort)).toBe("bac");
    await expect(handle).toBeFocused();
    await expect(handle).toHaveAttribute("aria-expanded", "false");
  });

  test("kashi-kanban: انتقال به ستون دیگر", async ({ page }) => {
    await page.locator("#el-kanban .k-kanban__handle").first().click();
    await menu(page, "جابه‌جا کردن کارت یک").getByRole("menuitem", { name: "انتقال به ستون تمام" }).click();
    expect(await page.evaluate(() => document.querySelector("#el-kanban").value)).toEqual({ todo: [], done: ["k1"] });
    await expect(page.locator("#el-kanban .k-kanban__handle").first()).toBeFocused();
  });

  test("kashi-gantt: «یک روز زودتر»", async ({ page }) => {
    await page.evaluate(() => document.querySelector("#el-gantt").addEventListener("kashi-change", (e) => (window.__g = `${e.detail.start.getDate()}-${e.detail.end.getDate()}`)));
    await page.locator("#el-gantt .k-gantt__bar").click();
    await menu(page, "تغییر زمان طراحی").getByRole("menuitem", { name: "یک روز زودتر" }).click();
    await expect.poll(() => page.evaluate(() => window.__g)).toBe("2-4");
    await expect(page.locator("#el-gantt .k-gantt__bar")).toBeFocused();
  });

  test("kashi-splitter: کوچک‌تر و Escape", async ({ page }) => {
    const handle = page.locator('#el-splitter [role="separator"]');
    await handle.click();
    await menu(page, "اندازهٔ پنل‌ها").getByRole("menuitem", { name: "پنل اول کوچک‌تر" }).click();
    expect(await page.evaluate(() => document.querySelector("#el-splitter").value)).toBe(35);
    await page.keyboard.press("Escape");
    await expect(handle).toBeFocused();
  });

  test("kashi-image-cropper: «چپ» و «وسط»", async ({ page }) => {
    const img = page.locator("#el-cropper .k-cropper__img");
    await expect.poll(() => img.evaluate((el) => el.style.transform)).not.toBe("");
    const before = await img.evaluate((el) => el.style.transform);
    await page.locator("#el-cropper .k-cropper__stage").click();
    await menu(page, "جابه‌جایی تصویر").getByRole("menuitem", { name: "چپ" }).click();
    await expect.poll(() => img.evaluate((el) => el.style.transform)).not.toBe(before);
    await menu(page, "جابه‌جایی تصویر").getByRole("menuitem", { name: "وسط" }).click();
    await expect.poll(() => img.evaluate((el) => el.style.transform)).toBe(before);
  });
});
