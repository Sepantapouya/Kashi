// باگ‌های بازبینی دسامبر ۲۰۲۶: ورودی عدد اعشاری و مرتب‌سازی و ویرایش جدول
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount, type } from "./setup.mjs";
import "../dist/index.js";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

test("kashi-number-input: «۱٫۵» اعشاری می‌ماند (پیش‌تر ۱۵ می‌شد)", () => {
  const num = mount('<kashi-number-input step="0.5"></kashi-number-input>');
  const n = num.querySelector("input.k-input__control");
  type(n, "۱٫۵");
  assert.equal(num.value, 1.5);
  type(n, "2.25");
  assert.equal(num.value, 2.25);
  type(n, "-۳");
  assert.equal(num.value, -3);
  type(n, "");
  assert.equal(num.value, null);
});

test("kashi-number-input: گام ۰٫۱ خطای ممیز شناور ندارد", () => {
  const num = mount('<kashi-number-input value="0.2" step="0.1"></kashi-number-input>');
  const n = num.querySelector("input.k-input__control");
  key(n, "ArrowUp");
  assert.equal(num.value, 0.3);
  assert.equal(n.value, "۰٫۳");
});

test("kashi-data-table: متن با ارقام به ترتیب عددی و خانهٔ خالی آخر", () => {
  const el = mount(`<kashi-data-table><table><thead><tr><th data-sort>ردیف</th><th data-sort data-numeric>مبلغ</th></tr></thead><tbody>
    <tr data-id="a"><td>ردیف ۱۰</td><td>۳۰</td></tr><tr data-id="b"><td>ردیف ۲</td><td></td></tr><tr data-id="c"><td>ردیف ۱</td><td>۵</td></tr></tbody></table></kashi-data-table>`);
  const [byName, byAmount] = el.querySelectorAll(".k-table__sort");
  const ids = () => [...el.querySelectorAll("tbody tr")].map((tr) => tr.dataset.id);
  byName.click();
  assert.deepEqual(ids(), ["c", "b", "a"]);
  byAmount.click();
  assert.deepEqual(ids(), ["c", "a", "b"]);
  byAmount.click();
  assert.deepEqual(ids(), ["a", "c", "b"], "خانهٔ خالی در ترتیب نزولی هم آخر است");
});

test("kashi-data-table: ویرایش عدد با ممیز فارسی عدد ذخیره می‌کند", () => {
  const t = mount('<kashi-data-table><table><thead><tr><th data-key="name">نام</th><th data-numeric data-editable data-key="total">مبلغ</th></tr></thead><tbody><tr data-id="1"><td>الف</td><td>۱۰</td></tr></tbody></table></kashi-data-table>');
  let got;
  t.addEventListener("kashi-cell-edit", (e) => (got = e.detail));
  const cell = t.querySelector(".k-table__editable");
  cell.focus();
  key(cell, "Enter");
  t.querySelector(".k-table__editor").value = "۱٬۲۵۰٫۵";
  key(t.querySelector(".k-table__editor"), "Enter");
  assert.deepEqual(got, { id: "1", column: "total", value: 1250.5 });
  assert.equal(t.querySelector(".k-table__editable").textContent, "۱٬۲۵۰٫۵");
});

test("kashi-otp: چسباندن متن پیامک، کد را برمی‌دارد (maxlength کوتاهش نمی‌کند)", () => {
  const el = mount('<kashi-otp length="6"></kashi-otp>');
  const input = el.querySelector(".k-otp__input");
  const done = [];
  el.addEventListener("kashi-complete", (e) => done.push(e.detail.value));
  const paste = new Event("paste", { bubbles: true, cancelable: true });
  paste.clipboardData = { getData: () => "کد تأیید شما: ۴۸۲۹۱۵" };
  input.dispatchEvent(paste);
  assert.equal(paste.defaultPrevented, true);
  assert.equal(input.value, "482915");
  assert.deepEqual(done, ["482915"]);
});
