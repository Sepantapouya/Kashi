// فهرست مجازی: حساب جای ردیف‌ها، اندازه‌گیری ردیف بلند و ثابت ماندن اسکرول.
// باگ: ردیفی که متنش دو خطی می‌شد بلندتر از تخمین بود ولی ردیف بعدی با همان تخمین چیده می‌شد و رویش می‌افتاد.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act, createRef } from "react";
import { applyMeasurements, buildOffsets, indexAt, scrollTarget, totalSize, visibleRange } from "../dist/virtual.js";

test("buildOffsets: جمع پیشوندی با gap، تخمین برای اندازه‌نگرفته‌ها و اندازهٔ نامعتبر", () => {
  const o = buildOffsets(4, (i) => [10, undefined, 30, NaN][i], 20, 2);
  assert.deepEqual([...o], [0, 12, 34, 66, 88]);
  assert.equal(totalSize(o, 2), 86);
  assert.deepEqual([...buildOffsets(-3, () => 1, 10)], [0]);
  assert.deepEqual([...buildOffsets(2, () => -5, Infinity)], [0, 48, 96], "تخمین نامعتبر به ۴۸ برمی‌گردد");
  assert.equal(totalSize(buildOffsets(0, () => 1, 10), 5), 0);
});

test("indexAt و visibleRange: مرزها، overscan و فهرست خالی", () => {
  const o = buildOffsets(100, (i) => (i === 9 ? 100 : 50), 50);
  assert.equal(indexAt(o, 0), 0);
  assert.equal(indexAt(o, 449.9), 8);
  assert.equal(indexAt(o, 450), 9);
  assert.equal(indexAt(o, 549), 9);
  assert.equal(indexAt(o, 550), 10);
  assert.equal(indexAt(o, 1e9), 100);
  assert.deepEqual(visibleRange(o, 450, 100, 0), { first: 9, last: 11 });
  assert.deepEqual(visibleRange(o, 0, 100, 3), { first: 0, last: 6 });
  assert.deepEqual(visibleRange(o, 1e9, 100, 2), { first: 98, last: 100 });
  assert.deepEqual(visibleRange(o, -50, NaN, -1), { first: 0, last: 1 });
  assert.deepEqual(visibleRange(buildOffsets(0, () => 1, 1), 0, 500, 6), { first: 0, last: 0 });
});

test("scrollTarget: شروع، وسط و انتها، محدود به بازهٔ اسکرول", () => {
  const o = buildOffsets(10, () => 50, 50, 10);
  assert.equal(scrollTarget(o, 3, "start", 100, 10), 180);
  assert.equal(scrollTarget(o, 3, "end", 100, 10), 130);
  assert.equal(scrollTarget(o, 3, "center", 100, 10), 155);
  assert.equal(scrollTarget(o, 0, "end", 100, 10), 0, "منفی نمی‌شود");
  assert.equal(scrollTarget(o, 99, "start", 100, 10), totalSize(o, 10) - 100, "از انتها بیرون نمی‌زند");
  assert.equal(scrollTarget(o, -4, "start", 100), 0);
  assert.equal(scrollTarget(o, NaN, "start", 100), null);
  assert.equal(scrollTarget(buildOffsets(0, () => 1, 1), 0, "start", 100), null);
});

test("applyMeasurements: فقط تغییر واقعی، و جبران اسکرول برای ردیف‌های بالای پنجره", () => {
  const sizes = new Map();
  const o = buildOffsets(20, () => undefined, 50);
  // ردیف ۲ (بالای پنجره) و ردیف ۱۰ (داخل پنجره) بلندتر شدند؛ scrollTop=300
  let r = applyMeasurements(sizes, [{ key: "a", index: 2, size: 90 }, { key: "b", index: 10, size: 80 }, { key: "c", index: 11, size: 50.2 }], o, 300, 50);
  assert.deepEqual(r, { changed: true, scrollDelta: 40 }, "فقط ردیف بالای پنجره اسکرول را جابه‌جا می‌کند");
  assert.equal(sizes.get("a"), 90);
  assert.equal(sizes.get("c"), 50.2);
  r = applyMeasurements(sizes, [{ key: "a", index: 2, size: 90.3 }], o, 300, 50);
  assert.deepEqual(r, { changed: false, scrollDelta: 0 }, "لرزش زیر نیم پیکسل دوباره چیدن نمی‌خواهد");
  r = applyMeasurements(sizes, [{ key: "a", index: 2, size: NaN }, { key: "d", index: 3, size: -1 }], o, 300, 50);
  assert.equal(r.changed, false, "اندازهٔ نامعتبر نادیده گرفته می‌شود");
  r = applyMeasurements(sizes, [{ key: "a", index: 2, size: 60 }], o, 300, 50);
  assert.deepEqual(r, { changed: true, scrollDelta: -30 });
});

// ---- رندر واقعی در DOM با چیدمان ساختگی: هر ردیف ارتفاعش را از data-h می‌گیرد، پنجره ۳۰۰ پیکسل است ----
const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "HTMLElement", "Element", "Node", "navigator", "getComputedStyle", "MutationObserver", "requestAnimationFrame", "cancelAnimationFrame"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const rowH = (el) => Number(el.querySelector("[data-h]")?.getAttribute("data-h") ?? 50);
Object.defineProperty(win.HTMLElement.prototype, "clientHeight", { configurable: true, get() { return this.classList.contains("k-vlist") ? 300 : 0; } });
Object.defineProperty(win.HTMLElement.prototype, "scrollHeight", { configurable: true, get() { return this.classList.contains("k-vlist__item") ? rowH(this) : 0; } });
win.HTMLElement.prototype.getBoundingClientRect = function () {
  const height = this.classList.contains("k-vlist__item") ? rowH(this) : 0;
  return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: height, width: 0, height };
};
const { createRoot } = await import("react-dom/client");
const K = await import("../dist/index.js");

const PEOPLE = Array.from({ length: 200 }, (_, i) => ({ id: i, name: `مخاطب ${i + 1}`, tall: i === 9 }));
const row = (p) => h("div", { "data-h": p.tall ? 100 : 50 }, p.name, p.tall ? " · مشتری ویژه با سابقهٔ خرید بیش از پنج سال و تخفیف همیشگی" : "");
const tops = (box) => Object.fromEntries([...box.querySelectorAll(".k-vlist__item")].map((el) => [Number(el.getAttribute("aria-posinset")) - 1, Number(/translateY\(([\d.]+)px\)/.exec(el.style.transform)[1])]));
const noOverlap = (box) => {
  const t = tops(box);
  for (const [i, top] of Object.entries(t)) {
    const next = t[Number(i) + 1];
    const el = box.querySelector(`.k-vlist__item[aria-posinset="${Number(i) + 1}"]`);
    if (next !== undefined) assert.ok(top + rowH(el) <= next, `ردیف ${Number(i) + 1} روی ردیف بعدی افتاده: ${top}+${rowH(el)} > ${next}`);
  }
};

async function mount(props) {
  const box = document.createElement("div");
  document.body.append(box);
  const root = createRoot(box);
  await act(async () => root.render(h(K.VirtualList, { items: PEOPLE, getKey: (p) => p.id, renderItem: row, estimateSize: 50, overscan: 6, ...props })));
  return { box, root };
}

test("VirtualList: ردیف دوخطی از همان رندر اول اندازه گرفته می‌شود و ردیف بعدی زیرش می‌آید", async () => {
  const { box, root } = await mount({});
  const t = tops(box);
  assert.equal(t[9], 450);
  assert.equal(t[10], 550, "پیش‌تر ۵۰۰ بود: «سارا ۱۱» روی «همیشگی» می‌افتاد");
  noOverlap(box);
  assert.equal(box.querySelector(".k-vlist__space").style.blockSize, `${199 * 50 + 100}px`);
  await act(async () => root.unmount());
});

test("VirtualList: fixedSize وقتی محتوا جا نمی‌شود به اندازه‌گیری برمی‌گردد", async () => {
  const { box, root } = await mount({ fixedSize: true });
  noOverlap(box);
  assert.equal(tops(box)[10], 550);
  assert.equal(box.querySelector('.k-vlist__item[aria-posinset="10"]').style.blockSize, "", "ارتفاع ثابت برداشته شد");
  await act(async () => root.unmount());
  // وقتی همه جا می‌شوند، راه سریع می‌ماند
  const short = await mount({ fixedSize: true, renderItem: (p) => h("div", { "data-h": 40 }, p.name) });
  assert.equal(short.box.querySelector('.k-vlist__item[aria-posinset="2"]').style.blockSize, "50px");
  assert.equal(tops(short.box)[3], 150);
  await act(async () => short.root.unmount());
});

test("VirtualList: scrollToIndex با ارتفاع واقعی، فهرست خالی و onEndReached یک بار برای هر طول", async () => {
  const ref = createRef();
  let ends = 0;
  const { box, root } = await mount({ ref, onEndReached: () => ends++ });
  const list = box.querySelector(".k-vlist");
  await act(async () => ref.current.scrollToIndex(10));
  assert.equal(list.scrollTop, 550);
  await act(async () => ref.current.scrollToIndex(NaN));
  assert.equal(list.scrollTop, 550);
  await act(async () => root.render(h(K.VirtualList, { items: PEOPLE.slice(0, 6), renderItem: row, onEndReached: () => ends++ })));
  await act(async () => root.render(h(K.VirtualList, { items: PEOPLE.slice(0, 6), renderItem: row, overscan: 1, onEndReached: () => ends++ })));
  assert.equal(ends, 1, "رندر دوباره با همان طول دوباره صدا نمی‌زند");
  await act(async () => root.render(h(K.VirtualList, { ref, items: [], renderItem: row })));
  await act(async () => ref.current.scrollToIndex(3));
  assert.equal(box.querySelectorAll(".k-vlist__item").length, 0);
  await act(async () => root.unmount());
});
