import { expect, test } from "@playwright/test";

const ink = (page) => page.locator("[data-atomic-stage] canvas").evaluate((c) => {
  const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let n = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 120) n++; // خط‌های طرح خالی ۷۵٪ مات‌اند؛ سایه‌ها کمتر
  return n / (d.length / 4);
});

test("atomic: every level draws its own scene and note", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/atomic/");
  const stage = page.locator("[data-atomic-stage]");
  const drawn = [];
  for (let i = 0; i < 5; i++) {
    const button = stage.locator(`[data-step="${i}"]`);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(stage.locator("[aria-pressed=true]")).toHaveCount(1);
    await expect(stage.locator("[data-note]:visible")).toHaveAttribute("data-note", String(i));
    await page.waitForTimeout(100);
    drawn.push(await ink(page));
  }
  for (const v of drawn) expect(v).toBeGreaterThan(0.002);
  expect(drawn[4]).toBeGreaterThan(drawn[3]); // دیوار رنگی از طرح خالی پرتر است
});

test("atomic: component pages name their level", async ({ page }) => {
  await page.goto("/docs/components/combobox/");
  await expect(page.locator(".lvl__name")).toHaveAttribute("href", "/docs/atomic/#molecule");
  await page.goto("/en/docs/components/button/");
  await expect(page.locator(".lvl__name")).toHaveAttribute("href", "/en/docs/atomic/#atom");
  await page.locator(".lvl__name").click();
  await expect(page.locator("#atom")).toBeInViewport();
});
