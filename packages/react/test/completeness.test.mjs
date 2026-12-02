// کامل‌تر شدن کامپوننت‌های موجود (docs-plan/roadmap.md): قابلیت‌هایی که نسبت به Radix، Material و Polaris کم بود
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import * as K from "../dist/index.js";

test("Tooltip: کنترل‌شده، پیش‌فرض باز، غیرفعال، میان‌بر و راهنمای غنی", () => {
  const open = render(h(K.Tooltip, { content: "ذخیرهٔ تغییرات", open: true, shortcut: "Ctrl+S" }, h("button", null, "ذخیره")));
  assert.doesNotMatch(open, /role="tooltip"[^>]*hidden/);
  assert.match(open, /<kbd class="k-tooltip__kbd" dir="ltr">Ctrl\+S<\/kbd>/);

  assert.doesNotMatch(render(h(K.Tooltip, { content: "x", defaultOpen: true }, h("button", null, "b"))), /role="tooltip"[^>]*hidden=""/);
  assert.match(render(h(K.Tooltip, { content: "x" }, h("button", null, "b"))), /hidden=""/);

  const off = render(h(K.Tooltip, { content: "x", open: true, disabled: true }, h("button", null, "b")));
  assert.match(off, /hidden=""/, "غیرفعال حتی با open نمایش داده نمی‌شود");
  assert.doesNotMatch(off, /aria-describedby/, "غیرفعال به عنصر وصل نیست");

  const rich = render(h(K.Tooltip, { content: "فایل‌ها پس از ۳۰ روز پاک می‌شوند.", title: "سطل زباله" }, h("button", null, "؟")));
  assert.match(rich, /k-tooltip--rich/);
  assert.match(rich, /<span class="k-tooltip__title">سطل زباله<\/span><span class="k-tooltip__body">/);
});

test("Accordion: value کنترل‌شده، آیتم غیرفعال، آیکون و توضیح، اندازهٔ sm", () => {
  const html = render(h(K.Accordion, { value: ["b"], size: "sm" },
    h(K.AccordionItem, { title: "الف", value: "a" }, "۱"),
    h(K.AccordionItem, { title: "ب", value: "b", description: "توضیح کوتاه", icon: h("svg") }, "۲"),
    h(K.AccordionItem, { title: "پ", value: "c", disabled: true }, "۳")));
  assert.match(html, /k-accordion k-accordion--sm/);
  const items = html.split("<details").slice(1);
  assert.doesNotMatch(items[0], /^[^>]*open=""/);
  assert.match(items[1], /^[^>]*open=""/, "value=[b] بخش دوم را باز می‌کند");
  assert.match(items[1], /k-accordion__icon" aria-hidden="true"><svg/);
  assert.match(items[1], /<span class="k-accordion__description">توضیح کوتاه<\/span>/);
  assert.match(items[2], /k-accordion__item--disabled/);
  assert.match(items[2], /aria-disabled="true" tabindex="-1"/);

  // بدون value و defaultValue، رفتار قبلی (defaultOpen) دست‌نخورده است
  assert.match(render(h(K.Accordion, null, h(K.AccordionItem, { title: "x", defaultOpen: true }, "y"))), /open=""/);
  assert.match(render(h(K.Accordion, { defaultValue: ["k"] }, h(K.AccordionItem, { title: "x", value: "k" }, "y"))), /open=""/);
});

test("RadioGroup: خطای گروه روی هر رادیو aria-invalid می‌گذارد (مثل kashi-radio-group)", () => {
  const html = render(h(K.RadioGroup, { label: "ارسال", error: "یکی را انتخاب کنید." }, h(K.Radio, { value: "a", label: "الف" }), h(K.Radio, { value: "b", label: "ب" })));
  assert.equal((html.match(/class="k-radio"[^>]*aria-invalid="true"/g) ?? []).length, 2);
  assert.doesNotMatch(render(h(K.RadioGroup, { label: "ارسال" }, h(K.Radio, { value: "a", label: "الف" }))), /class="k-radio"[^>]*aria-invalid/);
});

test("Meter: مقدار «۷۰ از ۱۰۰» نوشته می‌شود، نه «۷۰ ۱۰۰»", () => {
  const html = render(h(K.Meter, { label: "فضا", value: 70 }));
  assert.match(html, /class="k-meter__value">۷۰ <span>از ۱۰۰<\/span>/);
  assert.match(render(h(K.Meter, { label: "x", value: 1, labels: { of: "/" } })), /<span>\/ ۱۰۰<\/span>/);
});

test("NotificationList: خوانده‌نشده برای صفحه‌خوان در نام اعلان", () => {
  const now = new Date("2026-11-07T10:00:00Z");
  const html = render(h(K.NotificationList, { now, items: [{ id: "a", title: "ارسال شد", time: now }, { id: "b", title: "پرداخت", time: now, read: true }] }));
  assert.equal((html.match(/<span class="k-sr-only"> خوانده‌نشده<\/span>/g) ?? []).length, 1);
});

test("DataTable: متن ساده در empty فاصله و تراز پیام پیش‌فرض را می‌گیرد", () => {
  const html = render(h(K.DataTable, { columns: [{ key: "a", header: "الف" }], rows: [], getRowId: (r) => r.a, empty: "سفارشی پیدا نشد." }));
  assert.match(html, /<p style="padding:2rem;margin:0;text-align:center">سفارشی پیدا نشد.<\/p>/);
});
