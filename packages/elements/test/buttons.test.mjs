// دکمه، گروه دکمه، کنترل تکه‌ای، مسیر صفحه و آکاردئون
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

test("kashi-button: دکمهٔ واقعی، loading، تبدیل به پیوند و ارسال فرم", () => {
  assert.match(mount('<kashi-button variant="ghost">افزودن ردیف</kashi-button>').innerHTML, /class="k-btn k-btn--ghost"/);
  const b = mount('<kashi-button variant="primary" size="lg">ذخیره</kashi-button>');
  const btn = b.querySelector("button");
  assert.equal(btn.className, "k-btn k-btn--primary k-btn--lg");
  assert.equal(btn.type, "button");
  assert.equal(btn.textContent, "ذخیره");
  b.setAttribute("loading", "");
  assert.equal(b.querySelector("button"), btn, "همان دکمه می‌ماند");
  assert.equal(btn.getAttribute("aria-busy"), "true");
  assert.equal(btn.getAttribute("aria-disabled"), "true");
  let clicks = 0;
  b.addEventListener("click", () => clicks++);
  btn.click();
  assert.equal(clicks, 0, "در حال بارگذاری کلیک نمی‌گیرد");
  b.setAttribute("href", "/docs/");
  const a = b.querySelector("a");
  assert.ok(a && !b.querySelector("button"));
  assert.equal(a.textContent.includes("ذخیره"), true);
  b.removeAttribute("loading");
  assert.equal(a.getAttribute("href"), "/docs/");
  const f = mount('<form><kashi-button type="submit" name="act" value="save">ثبت</kashi-button></form>');
  const sb = f.querySelector("button");
  assert.equal(sb.type, "submit");
  assert.equal(sb.form, f);
  assert.equal(sb.getAttribute("name"), "act");
});

test("kashi-button-group: نقش گروه و toggle تکی", () => {
  const g = mount('<kashi-button-group label="تراز" toggle="single"><button class="k-btn" data-value="r">راست</button><button class="k-btn" data-value="l">چپ</button></kashi-button-group>');
  const box = g.querySelector(".k-btn-group");
  assert.equal(box.getAttribute("role"), "group");
  assert.equal(box.getAttribute("aria-label"), "تراز");
  let got;
  g.addEventListener("kashi-change", (e) => (got = e.detail.value));
  const [r, l] = box.querySelectorAll("button");
  l.click();
  assert.equal(got, "l");
  assert.equal(l.getAttribute("aria-pressed"), "true");
  r.click();
  assert.equal(l.getAttribute("aria-pressed"), "false");
  assert.equal(g.value, "r");
});

test("kashi-segmented-control: رادیوهای بومی، name و رویداد", () => {
  const s = mount('<form><kashi-segmented-control name="view" label="نمایش" value="b"><option value="a">فهرست</option><option value="b">کارت</option><option value="c" disabled>جدول</option></kashi-segmented-control></form>');
  const seg = s.querySelector("kashi-segmented-control");
  const inputs = s.querySelectorAll("input[type=radio]");
  assert.equal(inputs.length, 3);
  assert.equal(s.querySelector(".k-segmented").getAttribute("role"), "radiogroup");
  assert.ok(inputs[1].checked);
  assert.ok(inputs[2].disabled);
  assert.equal(new FormData(s).get("view"), "b");
  let got;
  seg.addEventListener("kashi-change", (e) => (got = e.detail.value));
  inputs[0].click();
  assert.equal(got, "a");
  assert.equal(seg.value, "a");
  seg.setAttribute("disabled", "");
  assert.ok([...inputs].every((i) => i.disabled));
  seg.removeAttribute("disabled");
  assert.ok(!inputs[0].disabled && inputs[2].disabled, "گزینهٔ غیرفعال غیرفعال می‌ماند");
});

test("kashi-breadcrumb: صفحهٔ فعلی و جمع شدن مسیر بلند", () => {
  const b = mount('<kashi-breadcrumb max-items="3"><a href="/">خانه</a><a href="/a">الف</a><a href="/b">ب</a><a href="/c">پ</a><span>اکنون</span></kashi-breadcrumb>');
  assert.equal(b.querySelector("nav").getAttribute("aria-label"), "مسیر");
  let lis = b.querySelectorAll("li");
  assert.equal(lis.length, 4);
  assert.equal(lis[1].querySelector("button").textContent, "…");
  assert.equal(b.querySelector('[aria-current="page"]').textContent, "اکنون");
  lis[1].querySelector("button").click();
  lis = b.querySelectorAll("li");
  assert.equal(lis.length, 5);
  assert.equal(document.activeElement, lis[1].querySelector("a"), "فوکوس به اولین مورد نمایان‌شده");
});

test("kashi-accordion: details بومی، data-title و حالت تکی", () => {
  const a = mount('<kashi-accordion type="single"><details open><summary>یک</summary>متن یک</details><section data-title="دو">متن دو</section></kashi-accordion>');
  const d = a.querySelectorAll("details");
  assert.equal(d.length, 2);
  assert.ok(d[0].classList.contains("k-accordion__item"));
  assert.ok(d[1].querySelector("summary.k-accordion__trigger").textContent === "دو");
  assert.equal(d[1].querySelector(".k-accordion__content").textContent, "متن دو");
  assert.equal(d[0].getAttribute("name"), d[1].getAttribute("name"));
  d[1].open = true;
  d[1].dispatchEvent(new Event("toggle"));
  assert.equal(d[0].open, false);
});
