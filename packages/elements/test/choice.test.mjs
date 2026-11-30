// چک‌باکس، سوییچ، گروه رادیو و فهرست انتخاب
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

test("kashi-checkbox و kashi-switch: input بومی، برچسب، readonly و فرم", () => {
  const f = mount('<form><kashi-checkbox label="قوانین" description="خوانده‌ام" name="terms" value="yes" checked></kashi-checkbox><kashi-switch label="پیامک" name="sms"></kashi-switch></form>');
  const cb = f.querySelector("kashi-checkbox");
  const input = cb.querySelector("input.k-checkbox");
  assert.equal(input.closest("label").querySelector(".k-check__label").textContent, "قوانین");
  assert.equal(input.getAttribute("aria-describedby"), cb.querySelector(".k-check__description").id);
  assert.equal(new FormData(f).get("terms"), "yes");
  let got;
  cb.addEventListener("kashi-change", (e) => (got = e.detail.checked));
  input.click();
  assert.equal(got, false);
  assert.equal(cb.checked, false);
  cb.checked = true;
  assert.ok(input.checked);
  cb.setAttribute("readonly", "");
  input.click();
  assert.ok(input.checked, "فقط‌خواندنی عوض نمی‌شود");
  const sw = f.querySelector("kashi-switch input");
  assert.equal(sw.getAttribute("role"), "switch");
  assert.ok(sw.classList.contains("k-switch"));
  const ind = mount('<kashi-checkbox label="همه" indeterminate></kashi-checkbox>');
  assert.equal(ind.querySelector("input").indeterminate, true);
});

test("kashi-radio-group: fieldset، گزینه‌ها، خطا و فرم", () => {
  const f = mount('<form><kashi-radio-group label="ارسال" name="ship" value="post" error="یکی را انتخاب کنید" required><option value="post" data-description="۳ روز">پست</option><option value="bike" data-badge="سریع" data-meta="۵۰ هزار">پیک</option></kashi-radio-group></form>');
  const g = f.querySelector("kashi-radio-group");
  const fs = g.querySelector("fieldset.k-radio-group");
  assert.match(fs.querySelector("legend").textContent, /ارسال/);
  assert.equal(fs.getAttribute("aria-invalid"), "true");
  assert.equal(fs.getAttribute("role"), "radiogroup", "aria-required روی fieldset ساده مجاز نیست");
  assert.equal(document.getElementById(fs.getAttribute("aria-labelledby")).tagName, "LEGEND");
  assert.ok(fs.querySelector(".k-hint--error"));
  assert.ok(fs.querySelector(".k-badge"));
  assert.ok(fs.querySelector(".k-check__meta"));
  assert.equal(new FormData(f).get("ship"), "post");
  let got;
  g.addEventListener("kashi-change", (e) => (got = e.detail.value));
  fs.querySelectorAll("input")[1].click();
  assert.equal(got, "bike");
  assert.equal(g.value, "bike");
  g.value = "post";
  assert.ok(fs.querySelectorAll("input")[0].checked);
});

test("kashi-select: فهرست کاشی با کیبورد، تایپ حرف اول و select پنهان", () => {
  const f = mount('<form><kashi-select label="شهر" name="city" placeholder="انتخاب کنید"><option value="thr">تهران</option><option value="isf" disabled>اصفهان</option><optgroup label="شمال"><option value="rasht">رشت</option></optgroup></kashi-select></form>');
  const s = f.querySelector("kashi-select");
  const btn = s.querySelector('button[role="combobox"]');
  assert.equal(s.querySelector(".k-select__value").textContent, "انتخاب کنید");
  assert.equal(new FormData(f).get("city"), "");
  key(btn, "ArrowDown");
  assert.equal(btn.getAttribute("aria-expanded"), "true");
  const opts = s.querySelectorAll('[role="option"]');
  assert.equal(opts.length, 3);
  assert.ok(s.querySelector(".k-listbox__group"));
  assert.equal(btn.getAttribute("aria-activedescendant"), opts[0].id);
  key(btn, "ArrowDown");
  assert.equal(btn.getAttribute("aria-activedescendant"), opts[2].id, "گزینهٔ غیرفعال رد می‌شود");
  let got;
  s.addEventListener("kashi-change", (e) => (got = e.detail.value));
  key(btn, "Enter");
  assert.equal(got, "rasht");
  assert.equal(btn.getAttribute("aria-expanded"), "false");
  assert.equal(new FormData(f).get("city"), "rasht");
  key(btn, "ت");
  assert.equal(s.value, "thr", "تایپ حرف اول در حالت بسته انتخاب می‌کند");
  s.setAttribute("error", "الزامی");
  assert.equal(btn.getAttribute("aria-invalid"), "true");
  const n = mount('<kashi-select native label="شهر"><option value="a">الف</option></kashi-select>');
  assert.ok(n.querySelector("select.k-select__control"));
});
