// ورودی خراب از سرور یا CMS نباید عنصر را بیندازد یا صفحه را قفل کند (یافته‌های fuzz همهٔ عنصرها)
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";
import "../dist/index.js";

const quiet = (fn) => { const w = console.warn; console.warn = () => {}; try { return fn(); } finally { console.warn = w; } };

test("kashi-pagination: total بی‌نهایت یا نامعتبر حلقهٔ بی‌پایان نمی‌سازد (پیش‌تر حافظه پر می‌شد)", () => {
  for (const total of ["1e309", "Infinity", "NaN", "-4", "abc"]) {
    const p = mount(`<kashi-pagination total="${total}" page="3"></kashi-pagination>`);
    assert.equal(p.querySelectorAll(".k-pagination__page").length, 1, total);
  }
  const p = mount('<kashi-pagination total="۲۰" page="۵" siblings="1e309"></kashi-pagination>');
  assert.equal(p.querySelector('[aria-current="page"]').textContent, "۵", "ارقام فارسی خوانده می‌شوند");
  assert.equal(p.querySelectorAll(".k-pagination__page").length, 20, "siblings بی‌نهایت سقف دارد و همهٔ ۲۰ صفحه دیده می‌شود");
  const q = mount('<kashi-pagination total="5" page="99"></kashi-pagination>');
  assert.equal(q.querySelector('[aria-current="page"]').textContent, "۵");
  const btns = q.querySelectorAll("nav > button");
  assert.ok(btns[btns.length - 1].disabled, "بعدی در آخرین صفحه غیرفعال است");
});

test("JSON با شکل اشتباه (عدد یا شیء به‌جای آرایه) نمودار و اعلان‌ها را نمی‌اندازد", () => quiet(() => {
  for (const tag of ["kashi-bar-chart", "kashi-line-chart", "kashi-pie-chart", "kashi-bar-list", "kashi-proportion-bar"]) {
    for (const v of ["-1", "1e309", '{"a":1}', '"متن"']) {
      assert.doesNotThrow(() => mount(`<${tag} label="فروش" data='${v}' labels='${v}' series='${v}'></${tag}>`), `${tag} ${v}`);
    }
  }
  for (const tag of ["kashi-notification-list", "kashi-notification-center"]) {
    const n = mount(`<${tag} items="-1"></${tag}>`);
    assert.equal(n.items.length, 0, tag);
    n.items = 5;
    assert.equal(n.items.length, 0, `${tag} با ویژگی JavaScript`);
  }
  const b = mount('<kashi-bar-chart label="فروش"></kashi-bar-chart>');
  b.data = { label: "x" };
  assert.doesNotThrow(() => b.data);
}));

test("kashi-rating، kashi-appointment-picker، kashi-activity-heatmap و kashi-otp: عدد بی‌نهایت یا بیرون از بازه", () => quiet(() => {
  for (const v of ["1e309", "-1", "2.5", "1e9"]) {
    const r = mount(`<kashi-rating label="امتیاز" max="${v}"></kashi-rating>`);
    const n = r.querySelectorAll(".k-rating__star").length;
    assert.ok(n >= 1 && n <= 100, `rating max=${v}: ${n}`);
    const a = mount(`<kashi-appointment-picker days="${v}" booked="${v}"></kashi-appointment-picker>`);
    assert.ok(a.querySelectorAll(".k-appt__day").length <= 366, `days=${v}`);
    assert.doesNotThrow(() => mount(`<kashi-activity-heatmap year="${v}" data="{}"></kashi-activity-heatmap>`), `year=${v}`);
    const o = mount(`<kashi-otp length="${v}"></kashi-otp>`);
    assert.ok(o.querySelectorAll(".k-otp__slot").length <= 12, `otp length=${v}`);
  }
  assert.equal(mount('<kashi-rating label="امتیاز" max="۷"></kashi-rating>').querySelectorAll(".k-rating__star").length, 7);
  assert.equal(mount('<kashi-appointment-picker days="1e9"></kashi-appointment-picker>').querySelectorAll(".k-appt__day").length, 366);
}));

test("جدول صفحه‌خوان نمودار و نقشه درون div یک‌پیکسلی است (جدول به عرض ۱px تن نمی‌دهد و صفحه را اسکرول افقی می‌کرد)", () => {
  const c = mount(`<kashi-line-chart label="فروش" labels='["الف","ب"]' series='[{"name":"فروش","values":[1,2]}]'></kashi-line-chart>`);
  assert.ok(c.querySelector("div.k-sr-only > table"));
  assert.equal(c.querySelector("table.k-sr-only"), null);
  const h = mount('<kashi-activity-heatmap data="{}"></kashi-activity-heatmap>');
  assert.ok(h.querySelector("div.k-sr-only > table"));
});

test("kashi-bar-chart: برچسب‌هایی که در ستون باریک جا نمی‌شوند یکی‌درمیان دیده می‌شوند، نه روی هم", () => {
  const P = HTMLElement.prototype, orig = P.getBoundingClientRect;
  // ستون‌ها ۳۳ پیکسل فاصله دارند (۸ ماه در عرض گوشی)، بلندترین برچسب ۴۹ پیکسل است
  P.getBoundingClientRect = function () {
    if (this.classList.contains("k-bars__col")) { const i = [...this.parentElement.children].indexOf(this); return { left: 300 - i * 33, width: 31, height: 100, top: 0, right: 331 - i * 33, bottom: 100 }; }
    if (this.classList.contains("k-bars__label")) { const w = this.textContent === "اردیبهشت" ? 49 : this.textContent.length * 5; return { left: 0, width: w, height: 16, top: 0, right: w, bottom: 16 }; }
    return orig.call(this);
  };
  try {
    const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان"];
    const c = mount(`<kashi-bar-chart label="فروش" data='${JSON.stringify(months.map((label, i) => ({ label, value: i + 1 })))}'></kashi-bar-chart>`);
    assert.equal(c.querySelector(".k-bars").getAttribute("data-label-step"), "2");
    const wide = mount(`<kashi-bar-chart label="فروش" data='[{"label":"الف","value":1},{"label":"ب","value":2}]'></kashi-bar-chart>`);
    assert.equal(wide.querySelector(".k-bars").hasAttribute("data-label-step"), false, "وقتی جا می‌شوند همه دیده می‌شوند");
  } finally { P.getBoundingClientRect = orig; }
});

test("kashi-filter-builder: مقدار یا فیلد خراب عنصر را نمی‌اندازد و بخش سالم می‌ماند", () => quiet(() => {
  const fields = '[{"name":"qty","label":"تعداد","type":"number"}]';
  const bad = ["-1", "1e309", "true", '"متن"', "[]", "{}", '{"rules":5}', '{"rules":[null,1,{}]}'];
  for (const v of bad) {
    const el = mount(`<kashi-filter-builder fields='${fields}' value='${v}'></kashi-filter-builder>`);
    assert.equal(el.querySelectorAll("[data-rule]").length, 0, v);
    el.setAttribute("value", "{}");
    assert.doesNotThrow(() => el.setAttribute("value", v), v);
    assert.doesNotThrow(() => { el.value = JSON.parse(v); }, v);
    el.querySelector('[data-act="rule"]').click();
    assert.equal(el.value.rules.length, 1, "بعد از مقدار خراب هم کار می‌کند");
  }
  const rule = '{"rules":[null,{"field":"qty","operator":"gt","value":3}]}';
  assert.equal(mount(`<kashi-filter-builder fields='${fields}' value='${rule}'></kashi-filter-builder>`).querySelectorAll("[data-rule]").length, 1);
  for (const f of [...bad, "[null,1,{}]", '[{"name":"qty","type":"select","options":5,"operators":7}]']) {
    assert.doesNotThrow(() => mount(`<kashi-filter-builder fields='${f}' value='${rule}'></kashi-filter-builder>`), f);
  }
}));
