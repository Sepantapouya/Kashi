// اعتبارسنجی فرم
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount, type } from "./setup.mjs";

test("kashi-form: خلاصهٔ خطا، فوکوس اولین فیلد، خطا روی فیلد کاشی و رفع با اصلاح", () => {
  const f = mount('<kashi-form><form><kashi-input label="نام" name="name" data-rules="required minLength:3"></kashi-input><input name="email" data-rules="email" value="bad"><input type="password" name="p" value="x"><input type="password" name="p2" data-rules="match:p" value="y"><kashi-checkbox label="قوانین" name="agree" data-rules="required"></kashi-checkbox><button>ثبت</button></form></kashi-form>');
  const form = f.querySelector("form");
  let submitted = false;
  f.addEventListener("kashi-submit", (e) => {
    submitted = true;
    e.preventDefault();
  });
  form.requestSubmit();
  assert.equal(submitted, false);
  const summary = form.querySelector("[data-kashi-summary]");
  assert.match(summary.textContent, /۴ مورد/);
  const name = f.querySelector("kashi-input");
  assert.equal(name.getAttribute("error"), "این بخش را پر کنید.");
  assert.equal(document.activeElement, name.querySelector("input"));
  assert.equal(f.querySelector('input[name="email"]').getAttribute("aria-invalid"), "true");
  assert.ok(f.querySelector('[name="p2"] + .k-hint--error'));
  assert.ok(f.querySelector("kashi-checkbox").hasAttribute("invalid"));
  type(name.querySelector("input"), "سارا");
  assert.equal(name.hasAttribute("error"), false, "خطا با اصلاح همان فیلد می‌رود");
  assert.match(form.querySelector("[data-kashi-summary]").textContent, /۳ مورد/);
  f.querySelector('input[name="email"]').value = "a@b.co";
  f.querySelector('input[name="p2"]').value = "x";
  f.querySelector("kashi-checkbox").checked = true;
  assert.ok(f.validate());
  form.requestSubmit();
  assert.ok(submitted);
  assert.equal(f.values.name, "سارا");
  assert.equal(form.querySelector("[data-kashi-summary]"), null);
});

test("kashi-form: قاعدهٔ فارسی و قاعدهٔ دلخواه", () => {
  const f = mount('<kashi-form validate-on="change"><form><input name="nid" data-rules="nationalId" value="1234567890"><input name="u" value="admin" data-rules=""></form></kashi-form>');
  f.addRule("u", (v) => (v === "admin" ? "این نام گرفته شده" : null));
  assert.equal(f.validate(), false);
  assert.equal(f.querySelector('[name="nid"] + .k-hint').textContent, "کد ملی معتبر نیست.");
  assert.equal(f.querySelector('[name="u"] + .k-hint').textContent, "این نام گرفته شده");
  f.setError("nid");
  assert.equal(f.querySelector('[name="nid"] + .k-hint'), null);
});
