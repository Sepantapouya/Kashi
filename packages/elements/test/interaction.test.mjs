// تغییر وضعیت، نوار ابزار، کارت شناور، نتیجه، فهرست مطالب، اشاره، اموجی، تاریخ و ساعت، تقویم رویداد، تفاوت و JSON
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount, type } from "./setup.mjs";

const key = (el, k, extra = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
const tick = () => new Promise((r) => setTimeout(r, 0));

test("kashi-toggle و kashi-toggle-group: aria-pressed، تک و چندانتخابی و کلیدهای RTL", async () => {
  const t = mount('<kashi-toggle label="پررنگ" pressed>ب</kashi-toggle>');
  const b = t.querySelector("button");
  assert.equal(b.getAttribute("aria-pressed"), "true");
  b.click();
  assert.equal(b.getAttribute("aria-pressed"), "false");
  assert.equal(t.pressed, false);

  const g = mount('<kashi-toggle-group label="چینش" type="single" value="r"><kashi-toggle value="r">راست</kashi-toggle><kashi-toggle value="c">وسط</kashi-toggle><kashi-toggle value="l">چپ</kashi-toggle></kashi-toggle-group>');
  await tick();
  assert.equal(g.getAttribute("role"), "group");
  assert.equal(g.getAttribute("aria-label"), "چینش");
  const btns = [...g.querySelectorAll("button")];
  assert.deepEqual(btns.map((x) => x.tabIndex), [0, -1, -1]);
  let got;
  g.addEventListener("kashi-change", (e) => (got = e.detail.value));
  btns[1].click();
  assert.equal(g.value, "c");
  assert.equal(got, "c");
  assert.deepEqual(btns.map((x) => x.getAttribute("aria-pressed")), ["false", "true", "false"]);
  btns[1].focus();
  key(btns[1], "ArrowLeft");
  assert.ok(document.activeElement === btns[2], "در RTL ← دکمهٔ بعدی");
  key(btns[2], "Home");
  assert.ok(document.activeElement === btns[0]);

  const m = mount('<kashi-toggle-group label="قالب" type="multiple" value="b"><kashi-toggle value="b">ب</kashi-toggle><kashi-toggle value="i">ک</kashi-toggle></kashi-toggle-group>');
  await tick();
  m.querySelectorAll("button")[1].click();
  assert.deepEqual(m.value, ["b", "i"]);
  m.querySelectorAll("button")[0].click();
  assert.deepEqual(m.value, ["i"]);
});

test("kashi-toolbar و kashi-menubar: نقش‌ها، جداکنندهٔ عمود و باز کردن منو", async () => {
  const tb = mount('<kashi-toolbar label="ابزار"><button>الف</button><div class="k-toolbar__separator"></div><button>ب</button></kashi-toolbar>');
  await tick();
  assert.equal(tb.getAttribute("role"), "toolbar");
  assert.equal(tb.getAttribute("aria-orientation"), "horizontal");
  assert.equal(tb.querySelector(".k-toolbar__separator").getAttribute("aria-orientation"), "vertical");
  const [a, b] = tb.querySelectorAll("button");
  assert.deepEqual([a.tabIndex, b.tabIndex], [0, -1]);
  a.focus();
  key(a, "ArrowLeft");
  assert.ok(document.activeElement === b);

  const mb = mount(`<kashi-menubar label="منو" menus='[{"label":"فایل","items":[{"label":"ذخیره","value":"save","shortcut":"Ctrl+S"},"separator",{"label":"چاپ","disabled":true}]},{"label":"نما","items":[{"label":"تیره","checked":true}]}]'></kashi-menubar>`);
  await tick();
  assert.equal(mb.querySelector("[role=menubar]").getAttribute("aria-label"), "منو");
  const triggers = mb.querySelectorAll(".k-menubar__trigger");
  assert.equal(triggers.length, 2);
  triggers[0].focus();
  key(triggers[0], "ArrowDown");
  assert.equal(triggers[0].getAttribute("aria-expanded"), "true");
  assert.match(document.activeElement.textContent, /ذخیره/);
  let picked;
  mb.addEventListener("kashi-select", (e) => (picked = e.detail.value));
  document.activeElement.click();
  assert.equal(picked, "save");
  assert.equal(triggers[0].getAttribute("aria-expanded"), "false");
});

test("kashi-hover-card: کارت از slot، باز با فوکوس و بستن با Escape", async () => {
  const hc = mount('<kashi-hover-card><a href="#a">عطیه</a><div slot="card">طراح محصول</div></kashi-hover-card>');
  await tick();
  const card = hc.querySelector(".k-hovercard");
  assert.ok(card);
  assert.equal(card.getAttribute("role"), "group");
  assert.match(card.textContent, /طراح محصول/);
  assert.equal(card.hidden, true);
  const link = hc.querySelector("a");
  link.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  await tick();
  assert.equal(card.hidden, false);
  assert.match(link.getAttribute("aria-describedby") ?? "", new RegExp(card.id));
  key(link, "Escape");
  assert.equal(card.hidden, true);
});

test("kashi-hover-card: تپ اول کارت، تپ دوم پیوند و حالت غیرفعال آزاد است", async () => {
  const real = globalThis.matchMedia;
  globalThis.matchMedia = (q) => ({ matches: q === "(hover: none)", media: q, addEventListener() {}, removeEventListener() {} });
  try {
    const hc = mount('<kashi-hover-card><a href="#a">عطیه</a><div slot="card">طراح محصول</div></kashi-hover-card>');
    await tick();
    const card = hc.querySelector(".k-hovercard");
    const link = hc.querySelector("a");
    const tap = () => {
      const e = new MouseEvent("click", { bubbles: true, cancelable: true });
      link.dispatchEvent(e);
      return e.defaultPrevented;
    };
    assert.equal(tap(), true, "تپ اول جلوی پیوند را می گیرد");
    await tick();
    assert.equal(card.hidden, false, "تپ اول کارت را باز می کند");
    assert.equal(tap(), false, "تپ دوم به پیوند می رسد");

    const off = mount('<kashi-hover-card disabled><a href="#a">عطیه</a><div slot="card">طراح محصول</div></kashi-hover-card>');
    await tick();
    const e = new MouseEvent("click", { bubbles: true, cancelable: true });
    off.querySelector("a").dispatchEvent(e);
    assert.equal(e.defaultPrevented, false, "در حالت غیرفعال پیوند آزاد است");
    assert.equal(off.querySelector(".k-hovercard").hidden, true);
  } finally {
    globalThis.matchMedia = real;
  }
});

test("kashi-result: متن پیش‌فرض، نقش و slotها", async () => {
  const r = mount('<kashi-result status="payment-success"><button slot="actions">مشاهدهٔ سفارش</button></kashi-result>');
  await tick();
  assert.match(r.textContent, /پرداخت موفق/);
  assert.ok(r.querySelector("[role=status]"));
  assert.match(r.querySelector(".k-result__actions").textContent, /مشاهدهٔ سفارش/);
  const nf = mount('<kashi-result status="404" heading-level="1"></kashi-result>');
  await tick();
  assert.ok(nf.querySelector("h1"));
  assert.match(nf.textContent, /۴۰۴/);
  const bad = mount('<kashi-result status="payment-failed"></kashi-result>');
  await tick();
  assert.ok(bad.querySelector("[role=alert]"));
});

test("kashi-toc: فهرست از headingها با سطح و پیوند", async () => {
  document.body.innerHTML = '<main><h2 id="a">معرفی</h2><h3 id="b">جزئیات</h3><h2>بی‌شناسه</h2></main><kashi-toc container="main"></kashi-toc>';
  const toc = document.querySelector("kashi-toc");
  await tick();
  const links = [...toc.querySelectorAll("a")];
  assert.deepEqual(links.map((a) => a.getAttribute("href")), ["#a", "#b", `#${document.querySelectorAll("main h2")[1].id}`]);
  assert.ok(document.querySelectorAll("main h2")[1].id, "شناسه برای heading بی‌شناسه ساخته می‌شود");
  assert.equal(links[1].dataset.level, "2");
  assert.equal(toc.querySelector("nav").getAttribute("aria-label"), "در این صفحه");
});

test("kashi-mention-input: @ فهرست را باز می‌کند و Enter درج می‌کند", async () => {
  const m = mount('<kashi-mention-input label="نظر"></kashi-mention-input>');
  m.options = [{ id: "u1", label: "عطیه_عبائیان" }, { id: "u2", label: "سپنتا_پویا" }];
  await tick();
  const ta = m.querySelector("textarea");
  assert.equal(ta.getAttribute("role"), "combobox");
  assert.equal(ta.labels?.[0]?.textContent ?? m.querySelector("label").textContent, "نظر");
  type(ta, "سلام @سپ");
  await tick();
  assert.equal(ta.getAttribute("aria-expanded"), "true");
  const opts = m.querySelectorAll("[role=option]");
  assert.equal(opts.length, 1);
  let got;
  m.addEventListener("kashi-change", (e) => (got = e.detail));
  key(ta, "Enter");
  assert.equal(ta.value, "سلام @سپنتا_پویا ");
  assert.equal(ta.getAttribute("aria-expanded"), "false");
  assert.deepEqual(got.mentions.map((x) => x.id), ["u2"]);
});

test("kashi-emoji-picker: جستجوی فارسی و انتخاب", async () => {
  const e = mount('<kashi-emoji-picker recent-key="false"></kashi-emoji-picker>');
  await tick();
  const search = e.querySelector("input[type=search]");
  type(search, "هندوانه");
  await tick();
  const cells = e.querySelectorAll(".k-emoji__cell");
  assert.ok(cells.length >= 1);
  assert.equal(cells[0].textContent, "🍉");
  let got;
  e.addEventListener("kashi-select", (ev) => (got = ev.detail));
  cells[0].click();
  assert.equal(got.emoji, "🍉");
  assert.match(got.name, /هندوانه/);
});

test("kashi-date-time-picker: مقدار محلی و valueAsDate", async () => {
  const d = mount('<form><kashi-date-time-picker label="زمان نوبت" name="at" value="2026-12-15T10:30"></kashi-date-time-picker></form>').firstElementChild;
  await tick();
  assert.equal(d.querySelector("legend").textContent, "زمان نوبت");
  assert.equal(d.value, "2026-12-15T10:30");
  const v = d.valueAsDate;
  assert.deepEqual([v.getFullYear(), v.getMonth(), v.getDate(), v.getHours(), v.getMinutes()], [2026, 11, 15, 10, 30]);
  assert.equal(new FormData(d.closest("form")).get("at"), "2026-12-15T10:30");
  d.value = "";
  assert.equal(d.valueAsDate, null);
});

test("kashi-event-calendar: ماه شمسی، امروز، رویداد و کلیدها", async () => {
  const c = mount('<kashi-event-calendar date="2026-12-15" now="2026-12-15T09:00"></kashi-event-calendar>');
  c.events = [{ id: "e1", title: "جلسه", start: "2026-12-15T10:00", end: "2026-12-15T11:00" }];
  await tick();
  assert.match(c.querySelector(".k-evcal__title").textContent, /آذر ۱۴۰۵/);
  const today = c.querySelector('[aria-current="date"]');
  assert.equal(today.dataset.day, "2026-12-15");
  // نام خانه از محتوایش می‌آید (aria-label ندارد تا متن دیدنی رویدادها هم جزو نامش باشد)
  assert.equal(today.hasAttribute("aria-label"), false);
  assert.match(today.querySelector(".k-evcal__date .k-sr-only").textContent, /۱ رویداد/);
  let ev;
  c.addEventListener("kashi-event-click", (e) => (ev = e.detail.event));
  today.querySelector(".k-evcal__event").click();
  assert.equal(ev.id, "e1");
  today.focus();
  key(today, "ArrowLeft");
  assert.equal(document.activeElement.dataset.day, "2026-12-16", "در RTL ← روز بعد");
  key(document.activeElement, "PageDown");
  assert.match(c.querySelector(".k-evcal__title").textContent, /دی ۱۴۰۵/);
});

test("kashi-diff-viewer و kashi-json-viewer", async () => {
  const d = mount('<kashi-diff-viewer title="a.txt"><template data-before>a\nb</template><template data-after>a\nB</template></kashi-diff-viewer>');
  await tick();
  assert.ok(d.querySelector('[data-kind="add"]'));
  assert.ok(d.querySelector('[data-kind="del"]'));
  assert.match(d.querySelector(".k-diff__stat").textContent, /۱ خط افزوده/);
  d.setAttribute("layout", "split");
  await tick();
  assert.equal(d.querySelector(".k-diff").dataset.layout, "split");

  const j = mount('<kashi-json-viewer title="پاسخ">{"name":"عطیه","list":[1,2],"ok":true}</kashi-json-viewer>');
  await tick();
  assert.equal(j.querySelector("[role=tree]") !== null, true);
  assert.match(j.textContent, /"عطیه"/);
  const rows = j.querySelectorAll("[role=treeitem]");
  assert.ok(rows.length >= 3);
  const bad = mount("<kashi-json-viewer>{ bad</kashi-json-viewer>");
  await tick();
  assert.ok(bad.querySelector("[role=alert]"));
});
