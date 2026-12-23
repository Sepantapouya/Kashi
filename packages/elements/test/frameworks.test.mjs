// رفتاری که React، Vue، Svelte، Angular و htmx از عنصرها می‌خواهند: فرزند و ویژگیِ دیررس، property متنی و پاک نشدن فرزندان
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";
for (const k of ["MutationObserver", "DocumentFragment"]) if (!(k in globalThis)) Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });

const wait = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

test("propertyِ فهرست، شیء و بولی متن HTML را هم می‌فهمد (React 19، Vue و Svelte ویژگی را property می‌دهند)", async () => {
  const map = mount("<kashi-iran-map></kashi-iran-map>");
  map.data = '{"تهران":1200}';
  assert.match(map.textContent, /۱٬۲۰۰/);
  const dialog = mount('<kashi-dialog heading="عنوان">متن</kashi-dialog>');
  dialog.open = "";
  assert.equal(dialog.open, true);
  const chart = document.createElement("kashi-org-chart");
  chart.items = '[{"id":"a","name":"نرگس"}]';
  document.body.replaceChildren(chart);
  await wait();
  assert.match(chart.textContent, /نرگس/);
});

test("فریمورک فرزند را از خود عنصر برمی‌دارد و کنار گرهٔ جابه‌جاشده می‌گذارد", () => {
  const card = mount('<kashi-card heading="کارت"><p id="a">یک</p><p id="b">دو</p></kashi-card>');
  const a = card.querySelector("#a"), b = card.querySelector("#b"), c = document.createElement("p");
  c.textContent = "سه";
  card.insertBefore(c, b);
  assert.deepEqual([...b.parentNode.querySelectorAll("p")].filter((p) => [a, b, c].includes(p)), [a, c, b]);
  card.removeChild(a);
  assert.equal(a.parentNode, null);
});

test("کاروسل با عوض شدن per-view و label به‌روز می‌شود و اسلایدها همان گره‌ها می‌مانند", () => {
  const el = mount('<kashi-carousel label="محصولات"><p>یک</p><p>دو</p><p>سه</p></kashi-carousel>');
  const first = [...el.querySelectorAll("p")].find((p) => p.textContent === "یک");
  el.setAttribute("label", "پیشنهادها");
  el.setAttribute("per-view", "2");
  assert.equal(el.querySelector("section").getAttribute("aria-label"), "پیشنهادها");
  assert.equal(el.querySelectorAll(".k-carousel__dot").length, 2);
  assert.ok(el.contains(first));
  assert.equal(el.querySelectorAll(".k-carousel__slide").length, 3);
});

test("ردیف و سرستونی که بعداً می‌رسد چک‌باکس و دکمهٔ مرتب‌سازی می‌گیرد", async () => {
  const el = mount('<kashi-data-table selectable><table><thead><tr><th data-sort>نام</th></tr></thead><tbody><tr><td>مینا</td></tr></tbody></table></kashi-data-table>');
  const tr = document.createElement("tr"), td = document.createElement("td");
  td.textContent = "رضا";
  tr.append(td);
  el.querySelector("tbody").append(tr);
  await wait(5);
  assert.equal(el.querySelectorAll("tbody .k-table__check input").length, 2);
  el.querySelector("th[data-sort]").textContent = "نام کامل";
  await wait(5);
  assert.equal(el.querySelector("th[data-sort] .k-table__sort")?.textContent, "نام کامل");
});

test("اندازه و غیرفعال بودن گروه به دکمه‌های آن می‌رسد", () => {
  const el = mount('<kashi-toggle-group label="قالب"><kashi-toggle value="b">ب</kashi-toggle></kashi-toggle-group>');
  el.setAttribute("size", "sm");
  el.toggleAttribute("disabled", true);
  assert.ok(el.querySelector("button").classList.contains("k-toggle--sm"));
  assert.equal(el.querySelector("button").disabled, true);
});

test("جستجوی فروشگاه داخل فرم دیگر کرش نمی‌کند و Enter جستجو می‌کند", () => {
  const form = mount('<form><kashi-search-suggest placeholder="جستجو"></kashi-search-suggest></form>');
  const el = form.firstElementChild, got = [];
  el.addEventListener("kashi-search", (e) => got.push(e.detail.query));
  assert.equal(form.querySelector("form"), null);
  el.setAttribute("placeholder", "نام کالا");
  assert.equal(el.querySelector("input").placeholder, "نام کالا");
  el.querySelector("input").value = "ساعت";
  key(el.querySelector("input"), "Enter");
  assert.deepEqual(got, ["ساعت"]);
});

test("template که فرزندانش را فریمورک گذاشته (نه content) خوانده می‌شود", () => {
  const el = document.createElement("kashi-diff-viewer");
  for (const [k, v] of [["before", "یک"], ["after", "دو"]]) {
    const t = document.createElement("template");
    t.setAttribute(`data-${k}`, "");
    t.appendChild(document.createTextNode(v));
    el.append(t);
  }
  document.body.replaceChildren(el);
  assert.match(el.textContent, /یک/);
  assert.match(el.textContent, /دو/);
});

test("نام دکمهٔ حذف نشان با متن آن عوض می‌شود", async () => {
  const el = mount("<kashi-badge removable>تهران</kashi-badge>");
  [...el.querySelectorAll("*")].flatMap((n) => [...n.childNodes]).find((n) => n.nodeType === 3 && n.nodeValue === "تهران").nodeValue = "کاشان";
  await wait(5);
  assert.match(el.querySelector(".k-badge__remove").getAttribute("aria-label"), /کاشان/);
});

test("گزینه‌ای که بعداً می‌رسد یا می‌رود (React، v-for، {#each}) در عنصر دیده می‌شود؛ انتخاب کاربر و شنونده‌ها می‌مانند", async () => {
  const el = mount('<kashi-select label="شهر" placeholder="انتخاب"><option value="t">تهران</option></kashi-select>');
  el.value = "t";
  const add = (v, before = null) => { const o = document.createElement("option"); o.value = v; o.textContent = v; el.insertBefore(o, before); return o; };
  const k = add("k");
  add("r", k);
  await wait(5);
  assert.deepEqual(el.options.map((o) => o.value), ["t", "r", "k"]);
  assert.equal(el.value, "t");
  el.removeChild(k);
  await wait(5);
  assert.deepEqual(el.options.map((o) => o.value), ["t", "r"]);
});

test("منویی که گزینهٔ دیررس می‌گیرد با یک کلیک باز می‌ماند و گزینه‌ها دوباره آراسته نمی‌شوند", async () => {
  const el = mount("<kashi-dropdown-menu><button>منو</button><button data-value='a'>الف</button></kashi-dropdown-menu>");
  const b = document.createElement("button");
  b.dataset.value = "b";
  b.textContent = "ب";
  el.appendChild(b);
  await wait(5);
  assert.deepEqual([...el.querySelectorAll('[role="menuitem"]')].map((x) => x.innerHTML), ["<span>الف</span>", "<span>ب</span>"]);
  el.querySelector("button").click();
  assert.equal(el.open, true, "شنوندهٔ دکمه دو تا نشده است");
});

test("متن تازهٔ دیالوگ باز آن را نمی‌بندد و دکمهٔ footer دیررس در جای خودش می‌نشیند", async () => {
  const el = mount('<kashi-dialog heading="عنوان"><p>متن</p></kashi-dialog>');
  el.open = true;
  const p = document.createElement("p");
  p.textContent = "دوم";
  el.appendChild(p);
  await wait(5);
  assert.equal(el.open, true);
  assert.ok(el.querySelector(".k-dialog__body").contains(p));
  const b = document.createElement("button");
  b.slot = "footer";
  b.textContent = "بستن";
  el.appendChild(b);
  await wait(5);
  assert.equal(el.open, true);
  assert.ok(el.querySelector(".k-dialog__footer").contains(b));
});

test("فیلدی که با ویژگی تازه دوباره ساخته می‌شود، کنار نشانه‌های فریمورک هم دو تا نمی‌شود", async () => {
  for (const [a, b] of [["\n  ", "\n"], ["<!---->", "<!---->"]]) {
    const el = await mount(`<kashi-tree-select label="واحد" multiple value="a">${a}<ul><li data-id="a">الف</li><li data-id="b">ب</li></ul>${b}</kashi-tree-select>`);
    el.setAttribute("label", "واحدها");
    await new Promise((r) => setTimeout(r, 5));
    el.appendChild(document.createElement("p"));
    await new Promise((r) => setTimeout(r, 5));
    el.removeAttribute("multiple");
    await new Promise((r) => setTimeout(r, 5));
    assert.equal(el.querySelectorAll(".k-field").length, 1);
  }
});

test("اسلایدر با ویژگی یا اسلاید تازه رویداد نمی‌فرستد و سر جایش می‌ماند", async () => {
  const el = await mount(`<kashi-carousel label="محصول"><div>۱</div><div>۲</div><div>۳</div></kashi-carousel>`);
  el.go(1);
  const seen = [];
  el.addEventListener("kashi-change", (e) => seen.push(e.detail.index));
  el.setAttribute("label", "محصولات");
  el.appendChild(Object.assign(document.createElement("div"), { textContent: "۴" }));
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(seen, []);
  assert.equal(el.querySelectorAll(".k-carousel__slide").length, 4);
  assert.equal([...el.querySelectorAll(".k-carousel__dot")].findIndex((d) => d.getAttribute("aria-current") === "true"), 1);
});

test("دکمهٔ اصلاح متن پس از عوض شدن ویژگی‌ها هم یک بار کار می‌کند", async () => {
  for (const html of ['<kashi-persian-textarea value="علي و كتاب"></kashi-persian-textarea>', '<kashi-keyboard-fix value="sghl"></kashi-keyboard-fix>']) {
    const el = await mount(html);
    for (const label of ["یک", "دو", "سه"]) el.setAttribute("label", label);
    const seen = [];
    el.addEventListener("kashi-change", (e) => seen.push(e.detail.value));
    el.querySelector("[data-fix]").click();
    assert.equal(seen.length, 1, html);
  }
});
