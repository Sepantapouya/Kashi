// کامل‌تر شدن عنصرهای موجود (docs-plan/roadmap.md)
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

test("kashi-tooltip: heading، shortcut، open کنترل‌شده و disabled", () => {
  const t = mount('<kashi-tooltip content="فایل‌ها پس از ۳۰ روز پاک می‌شوند." heading="سطل زباله" shortcut="Del"><button>حذف</button></kashi-tooltip>');
  const tip = t.querySelector('[role="tooltip"]');
  const btn = t.querySelector("button");
  assert.ok(tip.classList.contains("k-tooltip--rich"));
  assert.equal(tip.querySelector(".k-tooltip__title").textContent, "سطل زباله");
  assert.equal(tip.querySelector("kbd").textContent, "Del");
  assert.equal(btn.getAttribute("aria-describedby"), tip.id);

  const events = [];
  t.addEventListener("kashi-toggle", (e) => events.push(e.detail.open));
  t.setAttribute("open", "");
  assert.equal(tip.hidden, false);
  t.dispatchEvent(new Event("focusout"));
  assert.equal(tip.hidden, false, "با open، خروج فوکوس آن را نمی‌بندد");
  t.setAttribute("disabled", "");
  assert.equal(tip.hidden, true);
  assert.equal(btn.hasAttribute("aria-describedby"), false, "غیرفعال از عنصر جدا می‌شود");
  t.removeAttribute("disabled");
  assert.equal(btn.getAttribute("aria-describedby"), tip.id);
  t.removeAttribute("open");
  assert.equal(tip.hidden, true);
  assert.deepEqual(events, [true, false, true, false]);
});

test("kashi-accordion: data-description، data-disabled، data-value و size", () => {
  const a = mount('<kashi-accordion size="sm"><div data-title="ارسال" data-description="۲ تا ۴ روز کاری" data-value="ship">متن</div><div data-title="بازگشت" data-disabled>متن</div></kashi-accordion>');
  assert.ok(a.querySelector(".k-accordion--sm"));
  const [one, two] = a.querySelectorAll("details");
  assert.equal(one.querySelector(".k-accordion__description").textContent, "۲ تا ۴ روز کاری");
  assert.equal(one.dataset.value, "ship");
  const s2 = two.querySelector("summary");
  assert.equal(s2.getAttribute("aria-disabled"), "true");
  assert.equal(s2.tabIndex, -1);
  const ev = new MouseEvent("click", { bubbles: true, cancelable: true });
  s2.dispatchEvent(ev);
  assert.equal(ev.defaultPrevented, true, "کلیک روی بخش غیرفعال بازش نمی‌کند");
});

test("kashi-meter: «از» محلی به‌جای «/»", () => {
  const m = mount('<kashi-meter label="فضا" value="70"></kashi-meter>');
  assert.match(m.querySelector(".k-meter__value").textContent, /۷۰ از ۱۰۰/);
});

test("kashi-notification-list: خوانده‌نشده برای صفحه‌خوان", () => {
  const el = mount('<kashi-notification-list></kashi-notification-list>');
  el.items = [{ id: "a", title: "ارسال شد", time: new Date() }, { id: "b", title: "پرداخت", time: new Date(), read: true }];
  const srs = [...el.querySelectorAll(".k-notif__main .k-sr-only")].map((x) => x.textContent);
  assert.deepEqual(srs, [" خوانده‌نشده"]);
});
