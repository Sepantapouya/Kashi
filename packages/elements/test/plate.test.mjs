import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

test("kashi-plate-input: حرف با فهرست کاشی، نه <select> مرورگر", () => {
  const p = mount('<kashi-plate-input name="car"></kashi-plate-input>');
  assert.equal(p.querySelector("select"), null);
  const btn = p.querySelector(".k-plate__letter");
  assert.equal(btn.getAttribute("aria-haspopup"), "listbox");
  assert.equal(btn.getAttribute("aria-expanded"), "false");
  assert.ok(btn.hasAttribute("data-empty"));

  btn.click();
  const list = p.querySelector('.k-plate__letters[role="listbox"]');
  assert.ok(list, "فهرست باز شد");
  assert.equal(btn.getAttribute("aria-expanded"), "true");
  assert.equal(list.querySelectorAll('[role="option"]').length, 24);
  // رنگ پلاک‌های خاص: «ت» تاکسی زرد، «الف» دولتی قرمز، «ب» شخصی بدون نقطه
  assert.equal(list.querySelector('[role="option"][aria-label^="ت"]').dataset.color, "yellow");
  assert.equal(list.querySelector('[role="option"][aria-label^="الف"]').dataset.color, "red");
  assert.equal(list.querySelector('[role="option"][aria-label="ب"]').dataset.color, undefined);

  // کیبورد: یک ردیف پایین (۶ حرف) و Enter
  assert.equal(list.getAttribute("aria-activedescendant"), list.querySelector('[role="option"]').id);
  key(list, "ArrowDown");
  key(list, "Enter");
  assert.equal(p.querySelector(".k-plate__letters"), null, "با انتخاب بسته شد");
  assert.equal(p.value.letter, "د");
  assert.equal(p.querySelector('input[name="car_letter"]').value, "د");
  assert.equal(btn.textContent, "د");
  assert.equal(document.activeElement, p.querySelector('[data-key="middle"]'), "فوکوس به سه رقم رفت");
});

test("kashi-plate-input: تایپ مستقیم حرف، Backspace و Esc", () => {
  const p = mount("<kashi-plate-input></kashi-plate-input>");
  const btn = p.querySelector(".k-plate__letter");
  key(btn, "f"); // همان کلید «ب» در چیدمان انگلیسی
  assert.equal(p.value.letter, "ب");
  key(btn, "ا");
  assert.equal(p.value.letter, "الف");
  assert.equal(p.querySelector(".k-plate").dataset.type, "government");
  key(btn, "Backspace");
  assert.equal(p.value.letter, "");
  key(btn, "ArrowDown");
  const list = p.querySelector(".k-plate__letters");
  assert.ok(list);
  key(list, "Escape");
  assert.equal(p.querySelector(".k-plate__letters"), null);
  assert.equal(document.activeElement, btn);
  // «ه» روی پلاک «هـ» نوشته می‌شود
  p.value = { first: "12", letter: "ه", middle: "345", region: "67" };
  assert.equal(p.querySelector(".k-plate__letter").textContent, "هـ");
  assert.equal(p.valid, true);
});
