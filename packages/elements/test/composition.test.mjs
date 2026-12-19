// کیبوردی که متن را پیش از ثبت مرحله‌به‌مرحله می‌فرستد (IME): تا پایان کار، فیلد بازنویسی نمی‌شود تا رقم‌ها تکرار نشوند
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";
import "../dist/index.js";

const step = (input, text) => {
  input.focus();
  input.value = text;
  input.setSelectionRange(text.length, text.length);
  const e = new Event("input", { bubbles: true });
  Object.defineProperty(e, "isComposing", { value: true });
  input.dispatchEvent(e);
};
const end = (input) => input.dispatchEvent(new Event("compositionend", { bubbles: true }));

for (const [tag, text, shown, value] of [
  ["kashi-national-id", "٠٠١٣٥٤٢٤١٩", "۰۰۱۳۵۴۲۴۱۹", "0013542419"],
  ["kashi-card-number", "603799", "۶۰۳۷ ۹۹", "603799"],
  ["kashi-otp", "٤٨٢٩١٥", "482915", "482915"],
]) {
  test(`${tag}: متن خام تا پایان ثبت می‌ماند، بعد قالب می‌گیرد`, () => {
    const el = mount(`<${tag}></${tag}>`);
    const input = el.querySelector("input");
    for (let i = 1; i <= text.length; i++) {
      step(input, text.slice(0, i));
      assert.equal(input.value, text.slice(0, i), "وسط کار بازنویسی نمی‌شود");
    }
    assert.equal(el.value, value, "مقدار از همان لحظه درست است");
    end(input);
    assert.equal(input.value, shown);
    assert.equal(el.value, value);
  });
}

test("kashi-plate-input: رقم اضافه فقط یک بار به کد استان می‌رود", () => {
  const el = mount("<kashi-plate-input></kashi-plate-input>");
  const middle = el.querySelector('[data-key="middle"]');
  for (const t of ["3", "34", "345", "3456", "34567"]) step(middle, t);
  assert.equal(middle.value, "34567");
  end(middle);
  assert.equal(middle.value, "۳۴۵");
  assert.equal(el.querySelector('[data-key="region"]').value, "۶۷");
});
