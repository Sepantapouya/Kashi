import { test } from "node:test";
import assert from "node:assert/strict";
import { brandHexScale, checkContrast, contrastRatio, suggestBrand, CONTRAST_PAIRS } from "../dist/index.js";

// اندازه‌گیری در کروم با getComputedStyle روی color-mix(in oklch, #0fa89b, white|black p%)؛ بیشترین اختلاف در ۶ رنگ آزموده ۱ از ۲۵۵ بود
const BROWSER_0FA89B = {
  50: "#f0f8f7", 100: "#dcefec", 200: "#b9e0da", 300: "#91cfc6", 400: "#61bbb0", 500: "#0fa89b",
  600: "#098076", 700: "#055e57", 800: "#02423d", 900: "#012c28", 950: "#00110e",
};

const hexLum = (h) => {
  const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test("contrastRatio: سیاه و سفید ۲۱، رنگ با خودش ۱", () => {
  assert.equal(Math.round(contrastRatio("#000000", "#ffffff")), 21);
  assert.equal(contrastRatio("#7c3aed", "#7c3aed"), 1);
});

test("brandHexScale: ۱۱ پله، ۵۰۰ همان رنگ ورودی، از روشن به تیره", () => {
  const s = brandHexScale("#7c3aed");
  assert.deepEqual(Object.keys(s).map(Number), [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]);
  assert.equal(s[500], "#7c3aed");
  const lums = Object.values(s).map(hexLum);
  for (let i = 1; i < lums.length; i++) assert.ok(lums[i] < lums[i - 1], `پلهٔ ${Object.keys(s)[i]} باید تیره‌تر باشد`);
  // همان مقدارهایی که مرورگر برای color-mix(in oklch, …) می‌سازد (کروم، اندازه‌گیری‌شده)
  assert.deepEqual(brandHexScale("#0fa89b"), BROWSER_0FA89B);
});

test("checkContrast: رنگ پیش‌فرض کاشی همهٔ جفت‌ها را رد می‌کند", () => {
  const all = checkContrast({ all: true });
  assert.ok(all.pass && all.highPass, all.results.filter((r) => !r.pass).map((r) => `${r.theme} ${r.fg}/${r.bg}`).join(", "));
  const brandOnly = checkContrast();
  assert.ok(brandOnly.results.length > 0 && brandOnly.results.every((r) => r.fg.includes("brand") || r.bg.includes("brand")));
  assert.equal(all.results.filter((r) => !r.high && r.theme === "dark" && !r.fg.startsWith("chart-")).length, CONTRAST_PAIRS.length);
});

test("checkContrast و suggestBrand: زرد روشن رد می‌شود و رنگ پیشنهادی قبول است", () => {
  const yellow = checkContrast({ brand: "#facc15" });
  assert.equal(yellow.pass, false);
  const onBrand = yellow.results.find((r) => r.theme === "dark" && !r.high && r.fg === "text-on-brand" && r.bg === "bg-brand");
  assert.ok(onBrand && !onBrand.pass && onBrand.ratio < 4.5);
  const fix = suggestBrand("#facc15");
  assert.match(fix, /^#[0-9a-f]{6}$/);
  assert.ok(checkContrast({ brand: fix }).pass);
  assert.ok(hexLum(fix) < hexLum("#facc15"), "زرد باید تیره‌تر شود");
  // رنگی که از اول قبول است دست نمی‌خورد
  assert.equal(suggestBrand("#7c3aed"), "#7c3aed");
});

