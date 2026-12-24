// کامپوننت در ستون باریک (کارت، نوار کناری، گوشی ۳۲۰) از قاب خودش بیرون نمی‌زند، و عدد در فرم انگلیسی هم وسط است
import { test, expect } from "@playwright/test";

const CASES = [
  ["components/pagination", ".k-pagination", "button, a", 232],
  ["components/image-cropper", ".k-cropper", "button, label", 232],
  ["components/carousel", ".k-carousel", ".k-carousel__bar button", 232],
  ["components/activity-rings", ".k-rings", ".k-rings__label, .k-rings__value", 232],
  ["components/stat-card", ".k-stat", ".k-stat__value > *", 232],
  ["persian/date-picker", ".k-calendar", ".k-calendar__day"],
  ["components/navbar", ".k-navbar", ".k-navbar__actions > *"],
];
for (const prefix of ["", "en/"]) for (const [name, root, part, width = 280] of CASES) {
  test(`${prefix}${name}: در ستون ${width} پیکسلی چیزی بیرون نمی‌زند`, async ({ page, baseURL }) => {
    await page.goto(`${baseURL}/${prefix}docs/${name}/`);
    // ستون قاب نمایش سایت با محتوا باز می‌شود؛ کارت واقعی کاربر نه
    await page.addStyleTag({ content: `.demo__preview { inline-size: ${width}px !important; min-inline-size: 0 !important; padding: 0 !important; } .demo-stack { grid-template-columns: minmax(0, 1fr); }` });
    await expect(page.locator(".demo__preview").first()).toHaveCSS("width", `${width}px`);
    await page.locator(`main ${root}`).first().scrollIntoViewIfNeeded();
    await expect(page.locator(`main ${root} :is(${part})`).first()).toBeAttached();
    const out = () => page.evaluate(([root, part]) => [...document.querySelectorAll(`main ${root}`)].flatMap((r) => {
      const a = r.getBoundingClientRect();
      if (!r.checkVisibility() || a.width < 60 || r.closest("dialog")) return [];
      return [...r.querySelectorAll(part)].filter((c) => {
        const q = c.getBoundingClientRect();
        return c.checkVisibility() && !c.closest(".k-sr-only, dialog") && q.width > 3 && (q.right - a.right > 2 || a.left - q.left > 2);
      }).map((c) => `${c.className || c.localName}: ${c.textContent.trim().slice(0, 30)}`);
    }), [root, part]);
    await expect.poll(out).toEqual([]);
  });
}

for (const [name, sel] of [["number-input", ".k-number .k-input__control"], ["pagination", ".k-pagination__jump .k-input__control"]]) {
  test(`${name}: عدد در صفحهٔ انگلیسی هم مثل فارسی وسط است`, async ({ page, baseURL }) => {
    for (const prefix of ["", "en/"]) {
      await page.goto(`${baseURL}/${prefix}docs/components/${name}/`);
      await page.locator(sel).first().scrollIntoViewIfNeeded();
      await expect(page.locator(sel).first()).toHaveCSS("text-align", "center");
    }
  });
}
