import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { findPersianText, classContext, tokenContext } = createRequire(import.meta.url)("../src/scan.js");

const texts = (src) => findPersianText(src).map((h) => h.text);

test("متن فارسی در رشته و JSX پیدا می‌شود، در توضیح نه", () => {
  const src = [
    'const a = "سلام";',
    "// توضیح فارسی",
    "/* این هم توضیح */",
    'const b = `خوش ${name} آمدید`;',
    "return <button aria-label='بستن'>ثبت سفارش</button>;",
    'const c = "hello";',
    'const d = "۱۲۳";',
  ].join("\n");
  assert.deepEqual(texts(src), ["سلام", "خوش ", " آمدید", "بستن", "ثبت سفارش"]);
});

test("kashi-ignore-persian در خط و kashi-ignore-persian-file در فایل", () => {
  assert.deepEqual(texts('const a = "سلام"; // kashi-ignore-persian\nconst b = "خداحافظ";'), ["خداحافظ"]);
  assert.deepEqual(texts('/* kashi-ignore-persian-file */\nconst a = "سلام";'), []);
});

test("جای متن درست است", () => {
  const src = 'x = "آب";';
  const [h] = findPersianText(src);
  assert.equal(src.slice(h.start, h.end), "آب");
});

test("زمینهٔ کلاس: class، className، cx و classList", () => {
  assert.deepEqual(classContext('<div class="k-btn k-bt'), { word: "k-bt" });
  assert.deepEqual(classContext("<Button className={'k-"), { word: "k-" });
  assert.deepEqual(classContext('cx("k-card", open && "k-card--'), { word: "k-card--" });
  assert.deepEqual(classContext('el.classList.add("k-'), { word: "k-" });
  assert.equal(classContext('<div id="k-'), null);
  assert.equal(classContext("const x = 1"), null);
});

test("زمینهٔ توکن: var(--k-", () => {
  assert.deepEqual(tokenContext("color: var(--k-text"), { word: "--k-text" });
  assert.deepEqual(tokenContext("  --k-brand"), { word: "--k-brand" });
  assert.equal(tokenContext("color: red"), null);
});
