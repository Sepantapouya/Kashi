// کمبودهای گزارش دسترس‌پذیری: heading-level (1.3.1)، هشدار دکمهٔ فقط‌آیکون (1.1.1، 4.1.2) و autocomplete حدسی (1.3.5)
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";
import "../dist/index.js";

const tick = () => new Promise((r) => setTimeout(r, 0));
const tag = (el, sel) => [...el.querySelectorAll(sel)].map((x) => x.tagName.toLowerCase());
const warns = async (fn) => {
  const got = [];
  const w = console.warn;
  console.warn = (m) => got.push(String(m));
  try { await fn(); } finally { console.warn = w; }
  return got;
};

const FIX = {
  "kashi-kanban": ['', '<section data-column="a" data-title="کارها"><div data-id="1">کارت</div></section>', ".k-kanban__title", ["h3"]],
  "kashi-scheduler": [`date="2026-11-07" now="2026-11-07T10:00:00" events='[]'`, "", ".k-sched__title", ["h2"]],
  "kashi-notification-list": [`now="2026-11-07T12:00:00" items='[{"id":"1","title":"سلام","time":"2026-11-07T10:00:00"}]'`, "", ".k-notif__title, .k-notif__group-title", ["h2", "h3"]],
  "kashi-receipt": ['status="success" amount="1000"', "", ".k-receipt__title", ["h2"]],
  "kashi-invoice": [`data='{"number":"1","date":"2026-11-07","seller":{"name":"الف"},"buyer":{"name":"ب"},"items":[{"description":"کالا","quantity":1,"unitPrice":1000}],"notes":"توضیح"}'`, "", ".k-invoice__title, .k-invoice__party-title", ["h2", "h3", "h3", "h3"]],
};

for (const [name, [attrs, inner, sel, def]] of Object.entries(FIX)) {
  test(`${name}: heading-level سطح عنوان را عوض می‌کند و زیرعنوان‌ها یک سطح پایین‌ترند`, async () => {
    const el = mount(`<${name} ${attrs}>${inner}</${name}>`);
    await tick();
    assert.deepEqual(tag(el, sel), def);
    el.setAttribute("heading-level", "4");
    await tick();
    assert.deepEqual(tag(el, sel), def.map((t) => `h${+t[1] + 4 - +def[0][1]}`));
  });
}

test("heading-level: بیرون از بازه به h1 تا h6 محدود می‌شود", async () => {
  const el = mount(`<kashi-notification-list heading-level="6" now="2026-11-07T12:00:00" items='[{"id":"1","title":"سلام","time":"2026-11-07T10:00:00"}]'></kashi-notification-list>`);
  await tick();
  assert.deepEqual(tag(el, ".k-notif__title, .k-notif__group-title"), ["h6", "h6"]);
});

test("kashi-button و kashi-toggle فقط‌آیکون بدون نام یک بار هشدار می‌دهند", async () => {
  const icon = '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M0 0"/></svg>';
  let got = await warns(async () => { const b = mount(`<kashi-button icon-only>${icon}</kashi-button>`); await tick(); b.setAttribute("variant", "primary"); await tick(); });
  assert.equal(got.length, 1);
  assert.match(got[0], /kashi-button icon-only/);
  got = await warns(async () => { mount(`<kashi-toggle icon-only>${icon}</kashi-toggle>`); await tick(); });
  assert.equal(got.length, 1);
  for (const ok of [
    `<kashi-button icon-only label="بستن">${icon}</kashi-button>`,
    `<kashi-button icon-only title="بستن">${icon}</kashi-button>`,
    `<kashi-button icon-only>${icon}<span class="k-sr-only">بستن</span></kashi-button>`,
    `<kashi-button icon-only loading>${icon}</kashi-button>`,
    `<kashi-toggle icon-only label="پررنگ">${icon}</kashi-toggle>`,
    `<kashi-button>${icon}</kashi-button>`,
  ]) {
    got = await warns(async () => { mount(ok); await tick(); });
    assert.deepEqual(got, [], ok);
  }
});

test("kashi-input: autocomplete از روی type حدس زده می‌شود و ویژگی خودتان برنده است", async () => {
  const ac = async (html) => { const el = mount(html); await tick(); return el.querySelector("input").getAttribute("autocomplete"); };
  assert.equal(await ac('<kashi-input label="ایمیل" type="email"></kashi-input>'), "email");
  assert.equal(await ac('<kashi-input label="تلفن" type="tel"></kashi-input>'), "tel");
  assert.equal(await ac('<kashi-input label="سایت" type="url"></kashi-input>'), "url");
  assert.equal(await ac('<kashi-input label="ایمیل دوست" type="email" autocomplete="off"></kashi-input>'), "off");
  assert.equal(await ac('<kashi-input label="نام"></kashi-input>'), null);
  assert.equal(await ac('<kashi-input label="رمز" type="password"></kashi-input>'), null);
});
