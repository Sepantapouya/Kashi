// یافته‌های شکار خودکار (npm run hunt): خانهٔ null در زیرفهرست‌ها، عدد بی‌نهایت و نامی که از سرور نرسیده
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import * as K from "../dist/index.js";

const JUNK = /NaN|Infinity|undefined/;
const render = (C, p) => renderToString(h(C, p));

test("خانهٔ null در زیرفهرست صفحه را نمی‌اندازد و بقیه می‌مانند", () => {
  assert.match(render(K.Kanban, { columns: [{ id: "a", title: "انجام", items: [null, { id: "1", t: "کار" }] }], getId: (i) => i.id, getLabel: (i) => i.t, renderCard: (i) => i.t, onMove() {} }), /کار/);
  assert.match(render(K.TreeView, { label: "x", defaultExpanded: ["a"], items: [{ id: "a", label: "پوشه", children: [null, { id: "b", label: "پرونده" }] }] }), /پرونده/);
  assert.match(render(K.TableOfContents, { items: [null, { id: "a", text: "بخش", label: "بخش", level: 2 }] }), /href="#a"/);
  assert.doesNotThrow(() => render(K.Slider, { label: "x", defaultValue: 2, marks: [null, 1] }));
});

test("عدد خراب متن «NaN» یا صفحهٔ چند مگابایتی نمی‌سازد", () => {
  for (const v of [NaN, Infinity]) {
    assert.doesNotMatch(render(K.Countdown, { seconds: v }), JUNK);
    assert.doesNotMatch(render(K.Splitter, { defaultSize: v, children: [h("p", { key: 1 }), h("p", { key: 2 })] }), JUNK);
    assert.doesNotMatch(render(K.Textarea, { label: "x", showCount: true, maxLength: v }), JUNK);
    assert.doesNotMatch(render(K.Meter, { label: "x", value: 1, max: v }), JUNK);
  }
  assert.doesNotMatch(render(K.Slider, { label: "x", showValue: true, value: NaN, min: Infinity, onChange() {} }), />[^<]*Infinity/);
  for (const C of [K.EventCalendar, K.Scheduler]) assert.doesNotThrow(() => render(C, { events: [], now: new Date(NaN) }));
  const s = (p) => render(K.Scheduler, { events: [], ...p });
  assert.equal(s({ endHour: 5000 }).length, s({ endHour: 24 }).length);
  assert.doesNotMatch(s({ startHour: Infinity }), JUNK);
  assert.match(s({ startHour: 8.5, endHour: 20 }), /۸:۳۰|۰۸:۳۰/, "شروع نیم‌ساعته می‌ماند");
});

test("نامی که از سرور نرسیده «undefined» خوانده نمی‌شود", () => {
  assert.doesNotMatch(render(K.Persona, { secondary: "مدیر" }), JUNK);
  assert.doesNotMatch(render(K.BarChart, { title: "فروش", data: [{ value: 3 }] }), JUNK);
  assert.doesNotMatch(render(K.Gallery, { images: [{ src: "a.png" }] }), JUNK);
});

test("شمارهٔ منبع، تعداد نظر و نام ابزار خراب در متن نوشته نمی‌شوند", () => {
  for (const v of [undefined, null, NaN, Infinity]) assert.doesNotMatch(render(K.Citation, { index: v, source: { title: "شرایط بازگشت" } }), JUNK);
  assert.match(render(K.Citation, { index: 3 }), />۳</);
  const product = (reviews) => render(K.ProductCard, { title: "کاشی", price: 10, rating: 4.7, reviews });
  assert.doesNotMatch(product(Infinity), /Infinity|k-product__reviews/);
  assert.match(product(12), /k-product__reviews/);
  assert.match(render(K.ToolCall, {}), /aria-label="ابزار"/);
  assert.match(render(K.ToolCall, { tool: "search" }), /aria-label="ابزار search"/);
});
