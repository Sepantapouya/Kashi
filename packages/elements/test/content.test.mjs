// عنصرهای نمایشی: نشان، آواتار، کارت، هشدار، سنجه، پیشرفت، خط زمانی و مراحل
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

test("kashi-badge: کلاس‌ها، به‌روزرسانی درجا و حذف قابل لغو", () => {
  const b = mount('<kashi-badge tone="success" dot removable>تهران</kashi-badge>');
  const box = b.querySelector(".k-badge");
  assert.ok(box.classList.contains("k-badge--success") && box.classList.contains("k-badge--removable"));
  assert.ok(box.querySelector(".k-badge__dot"));
  assert.equal(box.querySelector(".k-badge__remove").getAttribute("aria-label"), "حذف تهران");
  b.setAttribute("variant", "solid");
  assert.equal(b.querySelector(".k-badge"), box, "همان عنصر می‌ماند");
  assert.ok(box.classList.contains("k-badge--solid"));
  b.addEventListener("kashi-remove", (e) => e.preventDefault(), { once: true });
  box.querySelector(".k-badge__remove").click();
  assert.ok(b.isConnected, "با preventDefault حذف نمی‌شود");
  box.querySelector(".k-badge__remove").click();
  assert.ok(!b.isConnected);
});

test("kashi-avatar و گروه: حروف اول، وضعیت، رنگ خودکار و «+n»", () => {
  const a = mount('<kashi-avatar name="سارا محمدی" status="online" color="auto"></kashi-avatar>');
  const el = a.querySelector(".k-avatar");
  assert.equal(el.getAttribute("role"), "img");
  assert.match(el.getAttribute("aria-label"), /سارا محمدی.*آنلاین/);
  assert.equal(el.textContent, "س‌م");
  assert.ok(el.querySelector(".k-avatar__status--online"));
  assert.match(el.className, /k-avatar--(brand|info|success|warning|error)/);
  const g = mount('<kashi-avatar-group max="2"><kashi-avatar name="الف"></kashi-avatar><kashi-avatar name="ب"></kashi-avatar><kashi-avatar name="پ"></kashi-avatar><kashi-avatar name="ت"></kashi-avatar></kashi-avatar-group>');
  assert.equal(g.querySelectorAll("kashi-avatar:not([hidden])").length, 2);
  assert.equal(g.querySelector("[data-more]").textContent, "+۲");
  assert.equal(g.querySelector("[data-more]").getAttribute("aria-label"), "۲ نفر دیگر");
});

test("kashi-divider، kashi-skeleton و kashi-card", () => {
  assert.equal(mount('<kashi-divider label="یا"></kashi-divider>').querySelector('[role="separator"]').textContent, "یا");
  const s = mount('<kashi-skeleton lines="3" width="200"></kashi-skeleton>');
  assert.equal(s.querySelectorAll(".k-skeleton--text").length, 3);
  assert.match(s.querySelector(".k-skeleton-group").getAttribute("style"), /200px/);
  const c = mount('<kashi-card heading="اشتراک" description="سالانه"><button slot="actions">ویرایش</button><p>بدنه</p><div slot="footer">پا</div></kashi-card>');
  assert.equal(c.querySelector("h3.k-card__title").textContent, "اشتراک");
  assert.ok(c.querySelector(".k-card__header--actions .k-card__actions button"));
  assert.equal(c.querySelector(".k-card__body").textContent, "بدنه");
  assert.equal(c.querySelector(".k-card__footer").textContent, "پا");
  c.setAttribute("variant", "elevated");
  assert.ok(c.querySelector(".k-card--elevated"));
});

test("kashi-empty-state و kashi-stat-card", () => {
  const e = mount('<kashi-empty-state preset="no-results"><button slot="actions">پاک کردن</button></kashi-empty-state>');
  assert.ok(e.querySelector(".k-empty__icon svg"));
  assert.ok(e.querySelector(".k-empty__title").textContent.length > 0);
  assert.ok(e.querySelector(".k-empty__actions button"));
  const s = mount('<kashi-stat-card label="فروش" value="1200" unit="تومان" change="-4.5" invert-trend></kashi-stat-card>');
  assert.equal(s.querySelector(".k-stat__value > span").textContent, "۱۲۰۰");
  assert.ok(s.querySelector(".k-trend--up"), "کاهش با invert-trend خوب است");
  assert.match(s.querySelector(".k-trend .k-sr-only").textContent, /۴٫۵.*کاهش/);
});

test("kashi-alert: نقش، آیکون، بستن قابل لغو", () => {
  const a = mount('<kashi-alert tone="error" heading="خطا" dismissible>متن <a slot="actions" href="#">بیشتر</a></kashi-alert>');
  const box = a.querySelector(".k-alert");
  assert.equal(box.getAttribute("role"), "alert");
  assert.equal(box.querySelector(".k-alert__title").textContent, "خطا");
  assert.ok(box.querySelector(".k-alert__actions a"));
  a.setAttribute("tone", "success");
  assert.equal(box.getAttribute("role"), "status");
  box.querySelector(".k-alert__close").click();
  assert.ok(a.hidden);
});

test("kashi-meter و kashi-progress: وضعیت، aria و حلقه", () => {
  const m = mount('<kashi-meter label="فضا" value="9.7" max="10" unit="گیگابایت"></kashi-meter>');
  assert.equal(m.querySelector(".k-meter").dataset.status, "critical");
  const track = m.querySelector('[role="meter"]');
  assert.equal(track.getAttribute("aria-valuemax"), "10");
  assert.match(track.getAttribute("aria-valuetext"), /۹۷٪/);
  m.setAttribute("value", "2");
  assert.equal(m.querySelector(".k-meter").dataset.status, "ok");
  const p = mount('<kashi-progress label="بارگذاری" value="25" show-value></kashi-progress>');
  const bar = p.querySelector('[role="progressbar"]');
  assert.equal(bar.getAttribute("aria-label"), "بارگذاری");
  assert.equal(p.querySelector(".k-progress-field__value").textContent, "۲۵٪");
  p.removeAttribute("value");
  assert.equal(bar.hasAttribute("aria-valuenow"), false, "نامعین");
  const r = mount('<kashi-progress variant="circular" value="50" aria-label="دوره"></kashi-progress>');
  assert.ok(r.querySelector(".k-progress-ring .k-progress-ring__bar"));
});

test("kashi-timeline و kashi-stepper", () => {
  const iso = new Date(Date.now() - 5 * 60000).toISOString();
  const t = mount(`<kashi-timeline><div data-title="ثبت" data-time="${iso}" data-tone="success">یادداشت</div><div data-title="ارسال" data-time="امروز"></div></kashi-timeline>`);
  const items = t.querySelectorAll(".k-timeline__item");
  assert.equal(items.length, 2);
  assert.equal(items[0].dataset.tone, "success");
  assert.match(items[0].querySelector("time").textContent, /۵ دقیقه/);
  assert.equal(items[0].querySelector(".k-timeline__content").textContent, "یادداشت");
  assert.equal(items[1].querySelector(".k-timeline__time").textContent, "امروز");
  const s = mount('<kashi-stepper current="1"><li>سبد</li><li data-description="تهران">نشانی</li><li>پرداخت</li></kashi-stepper>');
  const steps = s.querySelectorAll(".k-steps__step");
  assert.deepEqual([...steps].map((x) => x.dataset.status), ["complete", "current", "upcoming"]);
  assert.equal(steps[1].getAttribute("aria-current"), "step");
  assert.equal(steps[1].querySelector(".k-steps__description").textContent, "تهران");
  s.current = 2;
  assert.equal(s.querySelectorAll(".k-steps__step")[2].dataset.status, "current");
  void key;
});

test.after(() => document.body.replaceChildren());
