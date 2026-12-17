// kashi-virtual-list: ردیف بلند (متن دوخطی) اندازه گرفته می‌شود و ردیف بعدی رویش نمی‌افتد؛ هم‌رفتار با React.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";
import "../dist/index.js";

// چیدمان ساختگی: پنجره ۳۰۰ پیکسل، هر ردیف ارتفاعش را از data-h می‌گیرد
const rowH = (el) => Number(el.querySelector("[data-h]")?.getAttribute("data-h") ?? 50);
const P = HTMLElement.prototype;
const saved = ["clientHeight", "scrollHeight", "getBoundingClientRect"].map((k) => [k, Object.getOwnPropertyDescriptor(P, k) ?? Object.getOwnPropertyDescriptor(Object.getPrototypeOf(P), k)]);
function fakeLayout() {
  Object.defineProperty(P, "clientHeight", { configurable: true, get() { return this.classList.contains("k-vlist") ? 300 : 0; } });
  Object.defineProperty(P, "scrollHeight", { configurable: true, get() { return this.classList.contains("k-vlist__item") ? rowH(this) : 0; } });
  P.getBoundingClientRect = function () {
    const height = this.classList.contains("k-vlist__item") ? rowH(this) : 0;
    return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height };
  };
}
function realLayout() {
  for (const [k, d] of saved) { if (d) Object.defineProperty(P, k, { ...d, configurable: true }); else delete P[k]; }
}
const ITEMS = Array.from({ length: 200 }, (_, i) => ({ name: `مخاطب ${i + 1}`, tall: i === 9 }));
const html = (p) => `<div data-h="${p.tall ? 100 : 50}">${p.name}${p.tall ? " · مشتری ویژه با سابقهٔ خرید بیش از پنج سال و تخفیف همیشگی" : ""}</div>`;
const top = (v, i) => {
  const el = v.querySelector(`.k-vlist__item[aria-posinset="${i + 1}"]`);
  return el ? Number(/translateY\(([\d.]+)px\)/.exec(el.style.transform)[1]) : undefined;
};

test("kashi-virtual-list: ردیف دوخطی اندازه گرفته می‌شود و ردیف بعدی زیرش می‌آید", () => {
  fakeLayout();
  try {
    const v = mount('<kashi-virtual-list estimate-size="50" overscan="6"></kashi-virtual-list>');
    v.renderItem = html;
    v.items = ITEMS;
    assert.equal(top(v, 9), 450);
    assert.equal(top(v, 10), 550, "ردیف ۱۱ روی «همیشگی» نمی‌افتد");
    assert.equal(v.querySelector(".k-vlist__space").style.blockSize, `${199 * 50 + 100}px`);
    v.scrollToIndex(10);
    assert.equal(v.querySelector(".k-vlist").scrollTop, 550);
    v.scrollToIndex(NaN);
    assert.equal(v.querySelector(".k-vlist").scrollTop, 550);
  } finally { realLayout(); }
});

test("kashi-virtual-list: fixed-size سریع می‌ماند مگر محتوا جا نشود؛ gap هم مثل React", () => {
  fakeLayout();
  try {
    const f = mount('<kashi-virtual-list estimate-size="50" fixed-size overscan="6"></kashi-virtual-list>');
    f.renderItem = (p) => `<div data-h="40">${p.name}</div>`;
    f.items = ITEMS;
    assert.equal(f.querySelector('.k-vlist__item[aria-posinset="2"]').style.blockSize, "50px");
    f.renderItem = html;
    assert.equal(top(f, 10), 550, "ردیف بلند حالت ثابت را خاموش کرد");
    assert.equal(f.querySelector('.k-vlist__item[aria-posinset="10"]').style.blockSize, "");
    const g = mount('<kashi-virtual-list estimate-size="50" gap="8"></kashi-virtual-list>');
    g.items = ["الف", "ب", "پ"];
    assert.equal(top(g, 2), 116);
    assert.equal(g.querySelector(".k-vlist__space").style.blockSize, `${3 * 50 + 2 * 8}px`);
  } finally { realLayout(); }
});

test("kashi-virtual-list: پنهان (display:none) همه را نمی‌سازد و ورودی بد خراب نمی‌کند", () => {
  // بدون چیدمان (clientHeight صفر) اندازهٔ صفر در cache نمی‌رود؛ پیش‌تر همهٔ ردیف‌ها صفر و همه ساخته می‌شدند
  const v = mount('<kashi-virtual-list estimate-size="40"></kashi-virtual-list>');
  v.items = Array.from({ length: 5000 }, (_, i) => `مورد ${i}`);
  assert.ok(v.querySelectorAll('[role="listitem"]').length < 60);
  v.items = null;
  assert.equal(v.querySelectorAll('[role="listitem"]').length, 0);
  v.scrollToIndex(3);
  v.renderItem = 42;
  v.items = new Set(["الف"]);
  assert.equal(v.querySelector('[role="listitem"]').textContent, "الف");
});
