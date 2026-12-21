// کمبودهای گزارش دسترس‌پذیری: سطح عنوان قابل تغییر (1.3.1) و autocomplete حدسی (1.3.5)
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import * as K from "../dist/index.js";

const now = new Date(2026, 11, 21, 10);
const tags = (html, cls) => [...html.matchAll(new RegExp(`<(h[1-6]) class="${cls}"`, "g"))].map((m) => m[1]);

test("headingLevel: پیش‌فرض همان قبلی است و با prop عوض می‌شود", () => {
  const kanban = (p) => render(h(K.Kanban, { columns: [{ id: "a", title: "کارها", items: [] }], getId: String, getLabel: String, onChange() {}, ...p }));
  assert.deepEqual(tags(kanban(), "k-kanban__title"), ["h3"]);
  assert.deepEqual(tags(kanban({ headingLevel: 4 }), "k-kanban__title"), ["h4"]);

  const notif = (p) => render(h(K.NotificationList, { items: [{ id: "1", title: "سلام", time: now }], now, ...p }));
  assert.deepEqual([...tags(notif(), "k-notif__title"), ...tags(notif(), "k-notif__group-title")], ["h2", "h3"]);
  assert.deepEqual([...tags(notif({ headingLevel: 3 }), "k-notif__title"), ...tags(notif({ headingLevel: 3 }), "k-notif__group-title")], ["h3", "h4"]);

  const sched = (p) => render(h(K.Scheduler, { events: [], now, date: now, ...p }));
  assert.deepEqual(tags(sched(), "k-sched__title"), ["h2"]);
  assert.deepEqual(tags(sched({ headingLevel: 5 }), "k-sched__title"), ["h5"]);

  const party = { name: "فروشگاه" };
  const inv = (p) => render(h(K.Invoice, { number: "1", date: now, seller: party, buyer: party, items: [{ description: "کالا", quantity: 1, unitPrice: 1000 }], notes: "توضیح", ...p }));
  assert.deepEqual([...tags(inv(), "k-invoice__title"), ...new Set(tags(inv(), "k-invoice__party-title"))], ["h2", "h3"]);
  assert.deepEqual([...tags(inv({ headingLevel: 1 }), "k-invoice__title"), ...new Set(tags(inv({ headingLevel: 1 }), "k-invoice__party-title"))], ["h1", "h2"]);

  const rec = (p) => render(h(K.PaymentReceipt, { status: "success", amount: 1000, ...p }));
  assert.deepEqual(tags(rec(), "k-receipt__title"), ["h2"]);
  assert.deepEqual(tags(rec({ headingLevel: 3 }), "k-receipt__title"), ["h3"]);
});

test("headingLevel: زیرعنوان از h6 بیشتر نمی‌شود و عدد بیرون از بازه محدود می‌شود", () => {
  const notif = (p) => render(h(K.NotificationList, { items: [{ id: "1", title: "سلام", time: now }], now, ...p }));
  assert.deepEqual(tags(notif({ headingLevel: 6 }), "k-notif__group-title"), ["h6"]);
  assert.deepEqual(tags(render(h(K.PaymentReceipt, { status: "success", amount: 1, headingLevel: 9 })), "k-receipt__title"), ["h6"]);
});

test("Input: autocomplete از روی type حدس زده می‌شود و قابل عوض کردن است", () => {
  assert.match(render(h(K.Input, { label: "ایمیل", type: "email" })), /autoComplete="email"|autocomplete="email"/);
  assert.match(render(h(K.Input, { label: "تلفن", type: "tel" })), /autocomplete="tel"/i);
  assert.match(render(h(K.Input, { label: "سایت", type: "url" })), /autocomplete="url"/i);
  assert.match(render(h(K.Input, { label: "ایمیل دوست", type: "email", autoComplete: "off" })), /autocomplete="off"/i);
  assert.doesNotMatch(render(h(K.Input, { label: "نام", type: "text" })), /autocomplete=/i);
  assert.doesNotMatch(render(h(K.Input, { label: "رمز", type: "password" })), /autocomplete=/i);
  assert.match(render(h(K.Input, { label: "کد", type: "email", variant: "code" })), /autocomplete="off"/i);
});
