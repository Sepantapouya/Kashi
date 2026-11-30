// کشو، برگهٔ پایین، نوار ناوبری و اعلان‌ها
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

test("kashi-drawer و kashi-bottom-sheet: ساختار dialog، عنوان و پاورقی", () => {
  const d = mount('<kashi-drawer heading="فیلترها" description="محدود کنید" side="start" size="lg"><p>بدنه</p><div slot="footer"><button data-kashi-close="ok">اعمال</button></div></kashi-drawer>');
  const dlg = d.querySelector("dialog");
  assert.ok(dlg.classList.contains("k-drawer") && dlg.classList.contains("k-dialog--start") && dlg.classList.contains("k-drawer--lg"));
  assert.equal(dlg.querySelector(".k-dialog__title").textContent, "فیلترها");
  assert.equal(dlg.getAttribute("aria-describedby"), dlg.querySelector(".k-dialog__description").id);
  assert.equal(dlg.querySelector(".k-drawer__body").textContent, "بدنه");
  assert.ok(dlg.querySelector(".k-drawer__footer button"));
  assert.equal(dlg.querySelector(".k-dialog__close").getAttribute("aria-label"), "بستن");
  const s = mount('<kashi-bottom-sheet heading="پرداخت" snap-points="0.5, 0.9"><p>متن</p></kashi-bottom-sheet>');
  const sd = s.querySelector("dialog");
  assert.ok(sd.classList.contains("k-sheet--snap"));
  const handle = sd.querySelector("button.k-sheet__handle");
  assert.equal(handle.getAttribute("aria-expanded"), "false");
  handle.click();
  assert.equal(s.snap, 1);
  assert.equal(handle.getAttribute("aria-expanded"), "true");
  assert.match(sd.style.getPropertyValue("--k-sheet-height"), /90dvh/);
});

test("kashi-navbar: لوگو، پیوندها، نشان و منوی گوشی", () => {
  const n = mount('<kashi-navbar variant="pill"><b slot="brand">کاشی</b><a href="/" aria-current="page">خانه</a><a href="/p" data-badge="جدید">قیمت</a><a slot="actions" href="/login">ورود</a></kashi-navbar>');
  const h = n.querySelector("header.k-navbar");
  assert.ok(h.classList.contains("k-navbar--pill") && h.classList.contains("k-navbar--sticky"));
  assert.equal(h.querySelector(".k-navbar__brand").textContent, "کاشی");
  assert.equal(h.querySelectorAll(".k-navbar__nav .k-navbar__link").length, 2);
  assert.equal(h.querySelector(".k-navbar__badge").textContent, "جدید");
  assert.ok(h.querySelector(".k-navbar__actions a[href='/login']"));
  assert.equal(h.querySelectorAll(".k-navbar__mobile .k-navbar__mobile-link").length, 2);
  assert.equal(h.querySelector(".k-navbar__menu").getAttribute("aria-label"), "باز کردن منو");
  assert.ok(h.querySelector("kashi-drawer dialog.k-navbar__drawer"));
});

test("kashi-notification-center: شمار، زبانه‌ها، خوانده شدن و گروه امروز", () => {
  const items = JSON.stringify([
    { id: "1", title: "ارسال شد", time: "2026-11-07T10:00:00" },
    { id: "2", title: "پرداخت", time: "2026-11-06T10:00:00" },
    { id: "3", title: "قدیمی", time: "2026-10-01T10:00:00", read: true },
  ]);
  const c = mount(`<kashi-notification-center now="2026-11-07T12:00:00" items='${items}'></kashi-notification-center>`);
  const bell = c.querySelector(".k-notif__bell");
  assert.equal(bell.querySelector(".k-notif__badge").textContent, "۲");
  bell.click();
  assert.equal(bell.getAttribute("aria-expanded"), "true");
  const groups = [...c.querySelectorAll(".k-notif__group-title")].map((g) => g.textContent);
  assert.equal(groups.length, 3);
  let read;
  c.addEventListener("kashi-read", (e) => (read = e.detail.id));
  c.querySelector('[data-id="1"] .k-notif__dot').click();
  assert.equal(read, "1");
  assert.equal(c.unread, 1);
  assert.equal(c.querySelector(".k-notif__badge").textContent, "۱");
  c.querySelector('[data-tab="unread"]').click();
  assert.equal(c.querySelectorAll(".k-notif__item").length, 1);
  c.querySelector("[data-act=all]").click();
  assert.equal(c.unread, 0);
  assert.ok(c.querySelector(".k-notif__empty"));
  assert.equal(c.querySelector(".k-notif__badge"), null);
});
