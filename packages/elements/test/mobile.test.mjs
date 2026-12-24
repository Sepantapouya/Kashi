// نوار پیمایش پایین، فهرست، دکمه‌های دوبخشی و شناور، گیج‌ها، چرخ‌ها، پیوند و برچسب؛ و زیرمنو و سرریز عنصرهای قبلی
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const listen = (el, type) => {
  const got = [];
  el.addEventListener(type, (e) => got.push(e.detail));
  return got;
};
const tick = () => new Promise((r) => setTimeout(r, 0));

test("نوار پیمایش: مقصد فعال، شمارنده و kashi-change", () => {
  const el = mount(`<kashi-navigation-bar value="home"><a href="#h" data-value="home"><svg></svg>خانه</a><button data-value="cart" data-badge="120"><svg></svg>سبد</button><button data-value="me" data-badge disabled><svg></svg>من</button></kashi-navigation-bar>`);
  assert.equal(el.getAttribute("role"), "navigation");
  assert.equal(el.getAttribute("aria-label"), "پیمایش اصلی");
  const [home, cart, me] = el.querySelectorAll(".k-navigation__item");
  assert.equal(home.getAttribute("aria-current"), "page");
  assert.equal(cart.querySelector(".k-navigation__badge").textContent, "۹۹+");
  assert.equal(cart.querySelector(".k-sr-only").textContent, "۱۲۰ مورد تازه");
  assert.ok(me.querySelector(".k-navigation__badge--dot"));
  const got = listen(el, "kashi-change");
  cart.click();
  me.click();
  assert.deepEqual(got, [{ value: "cart" }]);
  assert.equal(el.value, "cart");
  assert.equal(home.hasAttribute("aria-current"), false);
});

test("فهرست: نقش‌ها، کارهای پشت ردیف، حذف قابل لغو و فوکوس ردیف بعد", async () => {
  const el = mount(`<kashi-list header="پیام‌ها"><kashi-list-item heading="سارا" interactive removable value="1"><button slot="action" data-value="archive">بایگانی</button></kashi-list-item><kashi-list-item heading="علی" interactive removable value="2"></kashi-list-item></kashi-list>`);
  assert.equal(el.getAttribute("role"), "list");
  assert.equal(el.getAttribute("aria-label"), "پیام‌ها");
  const [a, b] = el.querySelectorAll("kashi-list-item");
  assert.equal(a.getAttribute("role"), "listitem");
  const more = a.querySelector(".k-list__more");
  assert.equal(more.getAttribute("aria-label"), "کارهای سارا");
  more.click();
  assert.equal(more.getAttribute("aria-expanded"), "true");
  key(more, "Escape");
  assert.equal(a.open, false);
  const acts = listen(el, "kashi-action"), rows = listen(el, "kashi-select");
  a.querySelector(".k-list__action").click();
  a.querySelector(".k-list__main").click();
  assert.deepEqual(acts, [{ value: "archive" }]);
  assert.deepEqual(rows, [{ value: "1" }]);
  const stop = (e) => e.preventDefault();
  el.addEventListener("kashi-remove", stop);
  a.querySelector(".k-list__action--danger").click();
  assert.ok(a.isConnected, "با لغو می‌ماند");
  el.removeEventListener("kashi-remove", stop);
  const del = a.querySelector(".k-list__action--danger");
  del.focus();
  del.click();
  await tick();
  assert.equal(a.isConnected, false);
  assert.equal(document.activeElement, b.querySelector(".k-list__main"));
});

test("فهرست: ردیفی که بعداً به ظرف اضافه شود هم ساخته می‌شود", () => {
  const el = mount(`<kashi-list><kashi-list-item heading="یک"></kashi-list-item></kashi-list>`);
  el.insertAdjacentHTML("beforeend", `<kashi-list-item heading="دو" href="/x"></kashi-list-item>`);
  const last = el.lastElementChild;
  assert.equal(last.querySelector("a.k-list__main").getAttribute("href"), "/x");
  assert.ok(last.querySelector(".k-list__chevron"));
  last.setAttribute("disabled", "");
  assert.equal(last.querySelector("button.k-list__main").getAttribute("aria-disabled"), "true");
});

test("دکمهٔ دوبخشی: کار اصلی و گزینهٔ منو رویداد جدا دارند", () => {
  const el = mount(`<kashi-split-button label="انتشار"><button data-value="draft">پیش‌نویس</button></kashi-split-button>`);
  const main = listen(el, "kashi-action"), items = listen(el, "kashi-select");
  const [a, b] = el.querySelectorAll(".k-btn");
  assert.equal(b.getAttribute("aria-label"), "گزینه‌های بیشتر");
  a.click();
  b.click();
  el.querySelector('[role="menuitem"]').click();
  assert.equal(main.length, 1);
  assert.equal(items[0].value, "draft");
  assert.equal(document.activeElement, b);
  el.setAttribute("loading", "");
  a.click();
  assert.equal(main.length, 1, "هنگام بارگذاری کار دوباره انجام نمی‌شود");
  assert.equal(a.querySelector('[role="status"]').textContent, "در حال بارگذاری");
  assert.equal(a.disabled, false, "فوکوس می‌ماند");
  el.setAttribute("label", "ارسال");
  assert.equal(a.querySelector("span").textContent, "ارسال");
  el.removeAttribute("loading");
  assert.equal(a.querySelector('[role="status"]'), null);
  el.setAttribute("disabled", "");
  assert.ok(a.disabled && b.disabled);
});

test("دکمهٔ شناور: نام، متن کنار آیکون، پیوند و منو", async () => {
  const el = mount(`<kashi-fab label="سفارش تازه"></kashi-fab>`);
  await tick();
  assert.equal(el.firstElementChild.getAttribute("aria-label"), "سفارش تازه");
  el.setAttribute("extended", "");
  assert.equal(el.firstElementChild.hasAttribute("aria-label"), false);
  assert.equal(el.firstElementChild.textContent, "سفارش تازه");
  el.setAttribute("href", "/new");
  assert.equal(el.firstElementChild.tagName, "A");
  assert.equal(el.querySelectorAll("svg").length, 1);
  const m = mount(`<kashi-fab-menu label="افزودن" fixed="end"><button data-value="a">فاکتور</button></kashi-fab-menu>`);
  const fab = m.querySelector(".k-fab");
  assert.ok(fab.classList.contains("k-fab--fixed"));
  fab.click();
  assert.equal(fab.getAttribute("aria-expanded"), "true");
  assert.ok(m.querySelector(".k-menu").classList.contains("k-fab-menu"));
  const got = listen(m, "kashi-select");
  m.querySelector('[role="menuitem"]').click();
  assert.equal(got[0].value, "a");
});

test("زیرمنو: کلید جهت باز می‌کند، Esc فقط همان را می‌بندد و انتخاب همه را", () => {
  const el = mount(`<kashi-dropdown-menu><button>سند</button><button data-value="x">تغییر نام</button><div data-submenu="هم‌رسانی"><button data-value="copy">رونوشت پیوند</button><div data-submenu="پیام‌رسان‌ها"><button data-value="tg">تلگرام</button></div></div></kashi-dropdown-menu>`);
  const trigger = el.firstElementChild;
  const got = listen(el, "kashi-select");
  trigger.click();
  key(document.activeElement, "ArrowDown");
  const share = document.activeElement;
  assert.equal(share.getAttribute("aria-haspopup"), "menu");
  key(share, "ArrowLeft");
  assert.equal(document.activeElement.dataset.value, "copy");
  key(document.activeElement, "ArrowDown");
  key(document.activeElement, "ArrowLeft");
  assert.equal(document.activeElement.dataset.value, "tg");
  key(document.activeElement, "Escape");
  assert.equal(document.activeElement.textContent, "پیام‌رسان‌ها");
  key(document.activeElement, "ArrowRight");
  assert.equal(document.activeElement, share);
  assert.equal(share.getAttribute("aria-expanded"), "false");
  assert.ok(el.open);
  key(share, "ArrowLeft");
  document.activeElement.click();
  assert.equal(got[0].value, "copy");
  assert.equal(el.open, false);
  assert.equal(document.activeElement, trigger);
});

test("گیج: وضعیت در متن، جهت «کم بودن بد است» و مقدار بیرون از دامنه", () => {
  const el = mount(`<kashi-gauge label="باتری" value="12" unit="درصد" warning="40" critical="15"></kashi-gauge>`);
  const m = () => el.querySelector('[role="meter"]');
  assert.equal(m().getAttribute("aria-valuetext"), "۱۲ درصد، بحرانی");
  el.value = 250;
  assert.equal(m().getAttribute("aria-valuenow"), "100");
  assert.equal(el.querySelector("[data-status]").dataset.status, "ok");
});

test("حلقه‌ها: راهنمای متنی و رنگ امن", () => {
  const el = mount(`<kashi-activity-rings></kashi-activity-rings>`);
  el.rings = [{ label: "آب", value: 4, max: 8, unit: "لیوان", color: "red;} x{" }, { label: "خواب", value: NaN }];
  assert.match(el.textContent, /۴ لیوان از ۸ لیوان/);
  assert.equal(el.querySelectorAll(".k-rings__fill").length, 2);
  assert.ok(!el.innerHTML.includes("red;}"));
});

test("معرفی شخص و پیوند: نام یک بار، وضعیت خوانده می‌شود و پیوند بیرونی خبر می‌دهد", () => {
  const p = mount(`<kashi-persona name="عطیه عبائیان" secondary="مدیر" status="busy" href="/u"></kashi-persona>`);
  assert.equal(p.querySelector("kashi-avatar").getAttribute("aria-hidden"), "true");
  assert.match(p.querySelector("a .k-persona__text").textContent, /عطیه عبائیان.*مدیر/);
  const l = mount(`<kashi-link href="https://a.ir" external>نماد</kashi-link>`);
  const a = l.querySelector("a");
  assert.equal(a.rel, "noopener noreferrer");
  assert.match(a.textContent, /صفحهٔ تازه/);
  l.setAttribute("disabled", "");
  assert.equal(a.hasAttribute("href"), false);
  assert.equal(a.getAttribute("role"), "link");
  assert.equal(l.querySelectorAll("svg").length, 1);
});

test("برچسب با توضیح: پنجره با نام برچسب باز و با Esc بسته می‌شود", () => {
  const el = mount(`<div><kashi-info-label label="نرخ سود" for="r" required>سالانه <a href="#">بیشتر</a></kashi-info-label><input id="r"></div>`);
  const btn = el.querySelector(".k-info-label__button");
  assert.equal(el.querySelector("label").getAttribute("for"), "r");
  assert.equal(btn.getAttribute("aria-label"), "توضیح نرخ سود");
  btn.click();
  assert.equal(document.activeElement.tagName, "A");
  key(document.activeElement, "Escape");
  assert.equal(document.activeElement, btn);
});

test("چرخ تاریخ: طول ماه، مرز max و مقدار فرم", () => {
  const el = mount(`<kashi-date-wheel-picker name="d" value="1996-04-19" max="1997-01-01"></kashi-date-wheel-picker>`);
  const [day, month, year] = el.querySelectorAll('[role="spinbutton"]');
  assert.equal(day.getAttribute("aria-valuetext"), "۳۱");
  const got = listen(el, "kashi-change");
  key(month, "End");
  assert.equal(month.getAttribute("aria-valuetext"), "دی", "از max جلوتر نمی‌رود");
  key(month, "PageUp");
  assert.equal(month.getAttribute("aria-valuetext"), "مرداد");
  key(year, "Home");
  assert.equal(el.querySelector("input[type=hidden]").value, el.value);
  assert.ok(got.length >= 2 && got[0].date instanceof Date);
  assert.equal(document.contains(day), true, "ستون‌ها از نو ساخته نشدند");
});

test("چرخ ساعت و چرخ دلخواه: گام، ارقام و مقدار شیء", () => {
  const t = mount(`<kashi-time-wheel-picker value="14:32" step="15"></kashi-time-wheel-picker>`);
  const [, minute] = t.querySelectorAll('[role="spinbutton"]');
  assert.equal(minute.getAttribute("aria-valuemax"), "5", "دقیقهٔ فعلی بیرون از گام هم در فهرست است");
  key(minute, "End");
  assert.equal(t.value, "14:45");
  const w = mount(`<kashi-wheel-picker label="وزن" ltr separator="٫" value='{"kg":"70","g":"7"}' columns='[{"key":"kg","label":"کیلو","options":["69","70","71"]},{"key":"g","label":"دهم","options":["6","7"]}]'></kashi-wheel-picker>`);
  assert.equal(w.querySelector(".k-wheels").dir, "ltr");
  key(w.querySelector('[role="spinbutton"]'), "ArrowDown");
  assert.deepEqual(w.value, { kg: "71", g: "7" });
  w.setAttribute("disabled", "");
  key(w.querySelector('[role="spinbutton"]'), "ArrowUp");
  assert.equal(w.value.kg, "71");
});

test("سرریز: زبانه‌ها و نوار ابزار ساختار «بیشتر» می‌گیرند و با برداشتن overflow برمی‌گردند", () => {
  const t = mount(`<kashi-tabs overflow="menu"><section data-tab="یک">۱</section><section data-tab="دو">۲</section></kashi-tabs>`);
  assert.ok(t.querySelector(".k-tabs__bar > .k-tabs__list"));
  assert.ok(t.querySelector(".k-tabs__more[data-empty]"));
  t.removeAttribute("overflow");
  assert.ok(t.querySelector(":scope > .k-tabs__list"));
  assert.equal(t.querySelector(".k-tabs__bar"), null);
  const b = mount(`<kashi-toolbar label="ابزار" overflow="menu"><button>الف</button><button>ب</button></kashi-toolbar>`);
  assert.equal(b.querySelector(".k-toolbar__more").getAttribute("aria-label"), "ابزارهای بیشتر");
  assert.equal(b.querySelectorAll(".k-toolbar__strip > button").length, 2);
  b.removeAttribute("overflow");
  assert.equal(b.querySelectorAll(":scope > button").length, 2);
});

test("wheel-picker: مکث وسط حرکت نرم، گزینهٔ میانی را انتخاب نمی‌کند", async () => {
  const el = mount(`<kashi-wheel-picker label="عدد" value='{"a":"1"}' columns='[{"key":"a","label":"عدد","options":["1","2","3","4","5","6","7","8","9"]}]'></kashi-wheel-picker>`);
  const s = el.querySelector(".k-wheel__scroll");
  for (const o of s.children) Object.defineProperty(o, "offsetHeight", { value: 40, configurable: true });
  s.scrollTo = ({ top, behavior }) => { s.scrollTop = behavior === "smooth" ? top / 2 : top; s.dispatchEvent(new Event("scroll")); };
  await new Promise((r) => setTimeout(r, 50));
  let n = 0;
  el.addEventListener("kashi-change", () => n++);
  el.setAttribute("value", '{"a":"9"}');
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(n, 0);
  assert.deepEqual(el.value, { a: "9" });
  assert.equal(s.scrollTop, 320);
  // کاربر که خودش بچرخاند، انتخاب می‌شود
  s.dispatchEvent(new Event("wheel"));
  s.scrollTop = 80;
  s.dispatchEvent(new Event("scroll"));
  await new Promise((r) => setTimeout(r, 300));
  assert.equal(n, 1);
  assert.deepEqual(el.value, { a: "3" });
});

test("ویژگی‌هایی که بعداً عوض می‌شوند: ltr چرخ، align منوی شناور، variant زبانه", () => {
  const w = mount(`<kashi-wheel-picker label="عدد" columns='[{"key":"a","label":"عدد","options":["1"]}]'></kashi-wheel-picker>`);
  w.setAttribute("ltr", "");
  assert.equal(w.querySelector(".k-wheels").getAttribute("dir"), "ltr");
  w.removeAttribute("ltr");
  assert.equal(w.querySelector(".k-wheels").hasAttribute("dir"), false);
  const f = mount(`<kashi-fab-menu label="افزودن" align="start"><button>یک</button></kashi-fab-menu>`);
  f.removeAttribute("align");
  assert.ok(f.querySelector(".k-menu--end"));
  const t = mount(`<kashi-tabs label="x"><div data-label="یک">۱</div></kashi-tabs>`);
  assert.doesNotThrow(() => t.setAttribute("variant", "دو بخشی"));
});
