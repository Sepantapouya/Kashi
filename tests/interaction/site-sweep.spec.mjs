import { test, expect } from "@playwright/test";

test("هر نسخه در صفحهٔ تغییرات یک بار آمده است", async ({ page }) => {
  await page.goto("/docs/changelog/");
  const ids = await page.locator(".rl-version h2").evaluateAll((els) => els.map((e) => e.id));
  expect(ids.length).toBeGreaterThan(50);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  // **درشت** مارک‌داون نباید خام دیده شود
  expect(await page.locator(".rl-notes").allInnerTexts().then((t) => t.filter((x) => x.includes("**")))).toEqual([]);
});

test("جدول پهن در گوشی با کیبورد اسکرول می‌شود و در دسکتاپ ایست اضافه نیست", async ({ page, browserName }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/docs/versioning/");
  const table = page.locator("table[data-reach]").first();
  await expect(table).toHaveAttribute("tabindex", "0");
  await table.focus();
  await page.keyboard.press("ArrowLeft");
  // WebKitِ Playwright با کلید ساختگی هیچ ظرفی را اسکرول نمی‌کند، حتی یک div ساده
  if (browserName === "chromium") await expect.poll(() => table.evaluate((t) => Math.abs(t.scrollLeft))).toBeGreaterThan(0);
  await page.setViewportSize({ width: 1440, height: 800 });
  await expect(page.locator("table[data-reach]")).toHaveCount(0);
});

test("جستجوی سایت نام‌های رایج کتابخانه‌های دیگر را هم پیدا می‌کند", async ({ page }) => {
  for (const [q, path] of [["modal", "/docs/components/dialog/"], ["snackbar", "/docs/components/toast/"], ["autocomplete", "/docs/components/combobox/"]]) {
    await page.goto("/docs/");
    await page.locator(".search-btn").first().click();
    await page.locator("dialog[open] input").fill(q);
    await page.keyboard.press("Enter");
    await expect(page, q).toHaveURL(new RegExp(`${path}$`));
  }
});

test("کلیک روی دکمهٔ جستجو پیش از زنده شدن آن گم نمی‌شود", async ({ page }) => {
  let release;
  const held = new Promise((r) => { release = r; });
  await page.route(/\/SiteSearch[^/]*\.js/, async (route) => { await held; await route.continue(); });
  await page.goto("/docs/", { waitUntil: "commit" });
  const island = page.locator("astro-island:has(.search-btn)");
  await page.locator(".search-btn").click();
  await expect(island).toHaveAttribute("ssr", "");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  release();
  await expect(page.locator("dialog[open] input")).toBeFocused();
  // فقط یک بار: پس از بستن دوباره باز نمی‌شود
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("اگر کاربر پیش از زنده شدن جای دیگری کلیک کند، جستجو خودبه‌خود باز نمی‌شود", async ({ page }) => {
  let release;
  const held = new Promise((r) => { release = r; });
  await page.route(/\/SiteSearch[^/]*\.js/, async (route) => { await held; await route.continue(); });
  await page.goto("/docs/", { waitUntil: "commit" });
  await page.locator(".search-btn").click();
  await page.locator("h1").first().click();
  release();
  await expect(page.locator("astro-island:has(.search-btn)")).not.toHaveAttribute("ssr");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("تب فریمورک‌ها در صفحهٔ کامپوننت: باز می‌شود، نشانی دارد و فقط محتوای خودش را نشان می‌دهد", async ({ page }) => {
  for (const [url, link, title] of [["/docs/components/select/", "فریمورک‌ها", "فریمورک‌ها"], ["/en/docs/components/select/", "Frameworks", "Frameworks"]]) {
    await page.goto(url);
    const fw = page.locator(".fw");
    await expect(fw).toBeHidden();
    await page.locator(".doc-tabs").getByRole("link", { name: link, exact: true }).click();
    await expect(page).toHaveURL(/\?tab=frameworks$/);
    await expect(fw.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.locator(".prose > .demo").first()).toBeHidden();
    for (const name of ["React", "HTML", "Vue", "Svelte", "Angular", "WordPress", "Flutter", "Figma"]) await expect(fw.getByRole("heading", { name, exact: true })).toBeVisible();
    await page.reload();
    await expect(fw).toBeVisible();
  }
});

test("نمونه‌های وب کامپوننت در صفحه‌های انگلیسی برچسب فارسی ندارند", async ({ page }) => {
  for (const c of ["carousel", "table", "alert", "file-upload"]) {
    await page.goto(`/en/docs/components/${c}/`);
    await page.waitForFunction(() => document.querySelector("main :defined[class], main kashi-carousel, main kashi-data-table, main kashi-alert, main kashi-file-upload")?.matches(":defined"));
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll("main [aria-label], main [placeholder]")]
      .flatMap((e) => [e.getAttribute("aria-label"), e.getAttribute("placeholder")]).filter((v) => /[آ-ی]{3}/.test(v ?? ""))), { message: c }).toEqual([]);
  }
});
