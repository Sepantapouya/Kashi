// پنج عنصر داده: فهرست توضیحات، انتخاب سلسله‌مراتبی، انتخاب درختی، فهرست انتقال و سازندهٔ فیلتر
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount, type } from "./setup.mjs";

const key = (el, k, init = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }));
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const click = (el) => el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
const events = (el, name) => {
  const out = [];
  el.addEventListener(name, (e) => out.push(e.detail));
  return out;
};

// ---------- DescriptionList ----------

test("kashi-description-list: dl/dt/dd، ستون، پهنا، عنوان و جای خالی", async () => {
  const el = mount('<kashi-description-list heading="سفارش" heading-level="2" columns="3" variant="bordered" size="sm" label-width="8rem" collapse-below="lg"><div data-label="شماره">۱۲۳</div><div data-label="توضیح" data-span="full"><b>فوری</b></div><div data-label="یادداشت"></div><div data-label="کد" data-copyable data-hint="رهگیری">A-12</div></kashi-description-list>');
  await tick();
  const sec = el.querySelector("section.k-dl");
  assert.match(sec.className, /k-dl--bordered/);
  assert.match(sec.className, /k-dl--sm/);
  assert.equal(sec.dataset.collapse, "lg");
  assert.match(sec.getAttribute("style"), /--k-dl-columns: 3; --k-dl-label-width: 8rem/);
  const h = el.querySelector("h2");
  assert.equal(h.textContent, "سفارش");
  assert.equal(sec.getAttribute("aria-labelledby"), h.id);
  assert.equal(el.querySelectorAll("dl > .k-dl__item > dt").length, 4);
  assert.match(el.querySelectorAll(".k-dl__item")[1].getAttribute("style"), /--k-dl-span: 3/, "full = همهٔ ستون‌ها");
  assert.equal(el.querySelector(".k-dl__item b").textContent, "فوری", "HTML غنی حفظ می‌شود");
  const empty = el.querySelectorAll(".k-dl__value")[2];
  assert.equal(empty.querySelector('[aria-hidden="true"]').textContent, "—");
  assert.equal(empty.querySelector(".k-sr-only").textContent, "ثبت نشده");
  assert.equal(el.querySelector(".k-dl__hint").textContent, "رهگیری");
  assert.equal(el.querySelectorAll(".k-dl__copy").length, 1, "دکمهٔ کپی فقط برای مقدار پر و کپی‌شدنی");
});

test("kashi-description-list: کپی با اعلام و رویداد؛ items با JavaScript", async () => {
  const written = [];
  Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => written.push(t) }, configurable: true });
  const el = mount('<kashi-description-list><div data-label="شبا" data-copy="IR120000">IR12 0000</div></kashi-description-list>');
  const got = events(el, "kashi-copy");
  await tick();
  const btn = el.querySelector(".k-dl__copy");
  assert.equal(btn.getAttribute("aria-label"), "کپی شبا");
  click(btn);
  await tick();
  assert.deepEqual(written, ["IR120000"], "data-copy متن کپی را جدا می‌کند");
  assert.deepEqual(got, [{ text: "IR120000", label: "شبا" }]);
  assert.ok(btn.hasAttribute("data-copied"));
  assert.match(el.querySelector(".k-dl > .k-sr-only").textContent, /شبا/);

  el.items = [{ label: "نام", value: "سارا", copyable: true }, { label: "خالی", value: "" }, { label: "وضعیت", html: "<span class='k-badge'>فعال</span>", span: 2 }];
  assert.equal(el.querySelectorAll("dt").length, 3);
  assert.equal(el.querySelector(".k-badge").textContent, "فعال");
  assert.equal(el.querySelectorAll(".k-dl__copy").length, 1);
  el.setAttribute("layout", "vertical");
  await tick();
  assert.match(el.querySelector(".k-dl").className, /k-dl--vertical/);
  assert.equal(el.querySelector(".k-badge").textContent, "فعال", "بازسازی، گره‌های غنی را نگه می‌دارد");
});

// ---------- Cascader ----------

const PLACES = '<ul><li data-value="teh">تهران<ul><li data-value="teh-c">تهران<ul><li data-value="d1">منطقهٔ ۱</li><li data-value="d2" data-disabled>منطقهٔ ۲</li><li data-value="d3">منطقهٔ ۳</li></ul></li><li data-value="shem">شمیرانات</li></ul></li><li data-value="isf">اصفهان<ul><li data-value="kash" data-keywords="kashan">کاشان</li></ul></li><li data-value="off" data-disabled>غیرفعال</li></ul>';

test("kashi-cascader: ستون‌ها، صفحه‌کلید راست‌به‌چپ و انتخاب برگ", async () => {
  const el = mount(`<kashi-cascader label="محل" name="place" level-labels="استان، شهر، منطقه">${PLACES}</kashi-cascader>`);
  await tick();
  const got = events(el, "kashi-change");
  const input = el.querySelector("input[role=combobox]");
  assert.equal(input.getAttribute("aria-haspopup"), "listbox");
  assert.equal(el.querySelector("label").getAttribute("for"), input.id);
  key(input, "ArrowDown");
  assert.equal(input.getAttribute("aria-expanded"), "true");
  const col0 = el.querySelector(".k-cascader__column");
  assert.equal(col0.getAttribute("role"), "listbox");
  assert.equal(col0.getAttribute("aria-label"), "استان");
  assert.equal(el.querySelector(`#${input.getAttribute("aria-activedescendant")}`).textContent.trim().startsWith("تهران"), true);
  // در راست‌به‌چپ فلش چپ به ستون بعد می‌رود
  key(input, "ArrowLeft");
  assert.equal(el.querySelectorAll(".k-cascader__column").length, 2);
  assert.ok(el.querySelector('[data-col="0"][data-i="0"]').hasAttribute("data-expanded"));
  assert.equal(el.querySelectorAll(".k-cascader__column")[1].getAttribute("aria-label"), "شهر");
  assert.match(input.getAttribute("aria-activedescendant"), /-1-0$/);
  key(input, "ArrowLeft");
  assert.equal(el.querySelectorAll(".k-cascader__column").length, 3);
  key(input, "ArrowDown");
  assert.match(input.getAttribute("aria-activedescendant"), /-2-2$/, "گزینهٔ غیرفعال رد می‌شود");
  key(input, "Home");
  assert.match(input.getAttribute("aria-activedescendant"), /-2-0$/);
  key(input, "End");
  assert.match(input.getAttribute("aria-activedescendant"), /-2-2$/);
  key(input, "ArrowRight");
  assert.match(input.getAttribute("aria-activedescendant"), /-1-0$/, "فلش راست به ستون والد برمی‌گردد");
  key(input, "ArrowLeft");
  key(input, "Enter");
  assert.deepEqual(got.at(-1).value, ["teh", "teh-c", "d1"]);
  assert.equal(got.at(-1).path.length, 3);
  assert.equal(input.getAttribute("aria-expanded"), "false");
  assert.equal(input.value, "تهران / تهران / منطقهٔ ۱");
  assert.equal(el.querySelector('input[type=hidden][name="place"]').value, "teh/teh-c/d1");
  assert.deepEqual(el.value, ["teh", "teh-c", "d1"]);
  assert.equal(el.selectedOptions.at(-1).label, "منطقهٔ ۱");
  // باز کردن دوباره، مسیر انتخاب‌شده را نشان می‌دهد
  key(input, "Enter");
  assert.equal(el.querySelectorAll(".k-cascader__column").length, 3);
  assert.equal(el.querySelector('[data-col="2"][data-i="0"]').getAttribute("aria-selected"), "true");
  key(input, "Escape");
  assert.equal(input.getAttribute("aria-expanded"), "false");
  key(input, "Escape");
  assert.deepEqual(el.value, [], "Escape روی فیلد بسته پاک می‌کند");
  assert.equal(input.value, "");
});

test("kashi-cascader: جست‌وجو در همهٔ سطح‌ها، کلیک و change-on-select", async () => {
  const el = mount(`<kashi-cascader aria-label="محل">${PLACES}</kashi-cascader>`);
  await tick();
  const got = events(el, "kashi-change");
  const input = el.querySelector("input");
  assert.equal(input.getAttribute("aria-label"), "محل");
  type(input, "منطقه");
  const results = el.querySelectorAll(".k-cascader__results [role=option]");
  assert.equal(results.length, 3);
  assert.equal(results[1].getAttribute("aria-disabled"), "true");
  assert.match(results[0].textContent, /تهران.*منطقهٔ ۱/);
  assert.ok(results[0].querySelector("mark"), "بخش جورشده برجسته است");
  key(input, "ArrowDown");
  assert.equal(input.getAttribute("aria-activedescendant"), results[1].id);
  key(input, "Enter");
  assert.equal(got.length, 0, "مسیر غیرفعال انتخاب نمی‌شود");
  type(input, "kashan");
  assert.equal(el.querySelectorAll(".k-cascader__results [role=option]").length, 1, "کلیدواژه");
  key(input, "Enter");
  assert.deepEqual(el.value, ["isf", "kash"]);
  type(input, "zzz");
  assert.match(el.querySelector(".k-cascader__empty").textContent, /نتیجه‌ای/);
  key(input, "Escape");
  assert.equal(input.value, "اصفهان / کاشان", "Escape جست‌وجو را پاک می‌کند");

  // کلیک روی والد فقط باز می‌کند؛ با change-on-select هم انتخاب می‌کند
  el.close();
  click(el.querySelector(".k-combobox__toggle"));
  click(el.querySelector('[data-col="0"][data-i="0"]'));
  assert.deepEqual(el.value, ["isf", "kash"]);
  assert.equal(el.querySelectorAll(".k-cascader__column").length, 2);
  el.setAttribute("change-on-select", "");
  click(el.querySelector(".k-combobox__toggle"));
  click(el.querySelector('[data-col="0"][data-i="1"]'));
  assert.deepEqual(el.value, ["isf"]);
  assert.equal(el.querySelector("input").getAttribute("aria-expanded"), "true", "والد انتخاب می‌شود و ستون بعد باز می‌ماند");
  click(el.querySelector('[data-col="0"][data-i="2"]'));
  assert.deepEqual(el.value, ["isf"], "غیرفعال کلیک نمی‌خورد");
});

test("kashi-cascader: زیرشاخهٔ async، بارگذاری، خطا و value از ویژگی", async () => {
  const el = mount('<kashi-cascader label="استان"></kashi-cascader>');
  await tick();
  el.options = [{ value: "a", label: "الف" }, { value: "b", label: "ب" }, { value: "leaf", label: "برگ", isLeaf: true }];
  let fail = true;
  const calls = [];
  el.loadChildren = async (o, path) => {
    calls.push([o.value, path.map((p) => p.value)]);
    await tick(5);
    if (o.value === "b" && fail) throw new Error("x");
    return o.value === "a" ? [{ value: "a1", label: "الف ۱" }] : [];
  };
  assert.equal(typeof el.loadChildren, "function");
  const input = el.querySelector("input");
  key(input, "ArrowDown");
  key(input, "ArrowLeft");
  assert.equal(el.querySelector(".k-cascader__column[aria-busy=true]") !== null, true, "ستون در حال بارگذاری");
  assert.equal(el.querySelector('[data-col="0"][data-i="0"]').getAttribute("aria-busy"), "true");
  assert.match(el.querySelector(".k-cascader > .k-sr-only").textContent, /بارگذاری/);
  await tick(20);
  assert.deepEqual(calls[0], ["a", ["a"]]);
  assert.equal(el.querySelectorAll(".k-cascader__column").length, 2);
  assert.match(input.getAttribute("aria-activedescendant"), /-1-0$/, "فوکوس به اولین فرزند بارشده");
  key(input, "Enter");
  await tick(20);
  assert.deepEqual(el.value, ["a", "a1"], "زیرشاخهٔ خالی یعنی برگ؛ همان Enter انتخاب می‌کند");
  // خطا
  key(input, "ArrowDown");
  key(input, "ArrowRight");
  key(input, "ArrowDown");
  key(input, "ArrowLeft");
  await tick(20);
  assert.match(el.querySelector(".k-cascader__columns").textContent, /بارگذاری نشد/);
  fail = false;
  key(input, "ArrowLeft");
  await tick(20);
  // فرزند خالی = برگ؛ Enter انتخاب می‌کند
  key(input, "Enter");
  assert.deepEqual(el.value, ["b"]);
  el.setAttribute("value", "leaf");
  assert.deepEqual(el.value, ["leaf"]);
  assert.equal(input.value, "برگ");
  el.value = "zz/yy";
  assert.equal(input.value, "zz / yy", "مسیر ناشناخته همان شناسه‌ها را نشان می‌دهد");
  el.setAttribute("disabled", "");
  assert.ok(el.querySelector("input").disabled);
});

// ---------- TreeSelect ----------

const UNITS = '<ul><li data-id="sales">فروش<ul><li data-id="east">شرق</li><li data-id="west">غرب</li><li data-id="north" data-disabled>شمال</li></ul></li><li data-id="hr" data-meta="۴ نفر">منابع انسانی</li></ul>';

test("kashi-tree-select: تک‌انتخابی، درخت با role=tree و صفحه‌کلید", async () => {
  const el = mount(`<kashi-tree-select label="واحد" name="unit">${UNITS}</kashi-tree-select>`);
  await tick();
  const got = events(el, "kashi-change");
  const input = el.querySelector("input[role=combobox]");
  assert.equal(input.getAttribute("aria-haspopup"), "tree");
  key(input, "ArrowDown");
  const tree = el.querySelector("[role=tree]");
  assert.equal(tree.hidden, false);
  assert.equal(tree.querySelectorAll("[role=treeitem]").length, 2, "شاخه‌ها بسته شروع می‌شوند");
  const sales = tree.querySelector('[role=treeitem][data-id="sales"]');
  assert.equal(sales.getAttribute("aria-expanded"), "false");
  assert.equal(sales.getAttribute("aria-level"), "1");
  key(input, "ArrowLeft");
  assert.equal(el.querySelector('[role=treeitem][data-id="sales"]').getAttribute("aria-expanded"), "true");
  key(input, "ArrowLeft");
  assert.match(input.getAttribute("aria-activedescendant"), /tree-east$/, "فلش داخل، به اولین فرزند");
  assert.equal(el.querySelector('[role=treeitem][data-id="east"]').getAttribute("aria-level"), "2");
  key(input, "ArrowRight");
  assert.match(input.getAttribute("aria-activedescendant"), /tree-sales$/, "فلش بیرون، به والد");
  key(input, "End");
  assert.match(input.getAttribute("aria-activedescendant"), /tree-hr$/);
  key(input, "Enter");
  assert.equal(got.at(-1).value, "hr");
  assert.equal(got.at(-1).nodes[0].label, "منابع انسانی");
  assert.equal(input.getAttribute("aria-expanded"), "false");
  assert.equal(input.value, "منابع انسانی");
  assert.equal(el.querySelector('input[type=hidden][name="unit"]').value, "hr");
  key(input, "Escape");
  assert.equal(el.value, "", "Escape روی فیلد بسته پاک می‌کند");
  // selectable-parents=false: Enter روی والد فقط باز و بسته می‌کند
  el.setAttribute("selectable-parents", "false");
  key(input, "ArrowDown");
  key(input, "Home");
  key(input, "Enter");
  assert.equal(el.value, "");
});

test("kashi-tree-select: چندتایی، تیک والد و فرزند، حالت mixed و check-strategy", async () => {
  const el = mount(`<kashi-tree-select label="واحد" multiple expanded="sales" name="u">${UNITS}</kashi-tree-select>`);
  await tick();
  const got = events(el, "kashi-change");
  const input = el.querySelector("input");
  key(input, "ArrowDown");
  assert.equal(el.querySelector("[role=tree]").getAttribute("aria-multiselectable"), "true");
  // تیک شرق → والد mixed
  key(input, "ArrowDown");
  key(input, " ");
  assert.deepEqual(got.at(-1).value, ["east"]);
  assert.equal(el.querySelector('[role=treeitem][data-id="sales"]').getAttribute("aria-checked"), "mixed");
  assert.equal(el.querySelector('[role=treeitem][data-id="east"]').getAttribute("aria-checked"), "true");
  assert.equal(input.getAttribute("aria-expanded"), "true", "چندتایی باز می‌ماند");
  // تیک غرب → همهٔ فرزندان فعال تیک خوردند؛ «child» فقط برگ‌ها
  key(input, "ArrowDown");
  key(input, " ");
  assert.deepEqual([...got.at(-1).value].sort(), ["east", "west"]);
  assert.equal(el.querySelector('[role=treeitem][data-id="north"]').getAttribute("aria-checked"), "false", "غیرفعال دست نمی‌خورد");
  // تیک والد همهٔ فرزندان فعال را می‌زند
  // همهٔ فرزندان فعال تیک دارند: تیک والد همه را برمی‌دارد، دوباره همه را می‌زند
  key(input, "Home");
  key(input, " ");
  assert.deepEqual(el.value, [], "برداشتن همه");
  key(input, " ");
  assert.deepEqual([...el.value].sort(), ["east", "west"]);
  assert.equal(el.querySelector('[role=treeitem][data-id="north"]').getAttribute("aria-checked"), "false", "غیرفعال تیک نمی‌خورد");
  // برچسب‌ها و Backspace
  el.value = ["east", "hr"];
  assert.equal(el.querySelectorAll(".k-tree-select__tags .k-badge, .k-tree-select .k-badge").length >= 2, true);
  key(input, "Backspace");
  assert.deepEqual(el.value, ["east"]);
  assert.equal(el.querySelectorAll('input[type=hidden][name="u"]').length, 1);
  // جست‌وجو والدها را برای نشان دادن نتیجه باز می‌کند
  el.close();
  type(input, "غرب");
  const rows = [...el.querySelectorAll("[role=treeitem]")].map((n) => n.dataset.id);
  assert.deepEqual(rows, ["sales", "west"]);
  assert.ok(el.querySelector('[role=treeitem][data-id="west"] mark'));
  key(input, "Escape");
  assert.equal(input.value, "");
});

test("kashi-tree-select: زیرشاخهٔ async با aria-busy", async () => {
  const el = mount('<kashi-tree-select label="پوشه"></kashi-tree-select>');
  await tick();
  el.items = [{ id: "root", label: "ریشه" }, { id: "f", label: "فایل", isLeaf: true }];
  el.loadChildren = async (n) => {
    await tick(5);
    return [{ id: `${n.id}-1`, label: "زیر ۱", isLeaf: true }];
  };
  const input = el.querySelector("input");
  key(input, "ArrowDown");
  assert.equal(el.querySelector('[role=treeitem][data-id="root"]').getAttribute("aria-expanded"), "false", "قابل باز شدن با loader");
  assert.equal(el.querySelector('[role=treeitem][data-id="f"]').hasAttribute("aria-expanded"), false);
  key(input, "ArrowLeft");
  assert.equal(el.querySelector('[role=treeitem][data-id="root"]').getAttribute("aria-busy"), "true");
  await tick(20);
  assert.ok(el.querySelector('[role=treeitem][data-id="root-1"]'));
  key(input, "ArrowDown");
  key(input, "Enter");
  assert.equal(el.value, "root-1");
});

// ---------- TransferList ----------

const ITEMS = '<option value="a">الف</option><option value="b" selected>ب</option><option value="c" disabled>ج</option><option value="d" data-description="توضیح">د</option>';

test("kashi-transfer-list: دو فهرست، شمارش، انتخاب و جابه‌جایی", async () => {
  const el = mount(`<kashi-transfer-list aria-label="دسترسی" name="perm" show-move-all source-title="همه" target-title="انتخاب‌شده">${ITEMS}</kashi-transfer-list>`);
  await tick();
  const got = events(el, "kashi-change");
  assert.deepEqual(el.value, ["b"]);
  const [src, dst] = el.querySelectorAll("[role=listbox]");
  assert.equal(src.getAttribute("aria-multiselectable"), "true");
  assert.equal(el.querySelector(".k-transfer").getAttribute("role"), "group");
  assert.match(el.querySelectorAll(".k-transfer__count")[0].textContent, /۳/);
  assert.equal(src.querySelectorAll("[role=option]").length, 3);
  assert.equal(src.querySelector('[aria-disabled="true"]').textContent.includes("ج"), true);
  assert.ok(el.querySelector('[data-move="f"]').disabled, "بی‌انتخاب، دکمهٔ انتقال غیرفعال");
  // صفحه‌کلید: پایین، فاصله، Shift+پایین برای بازه، Enter منتقل می‌کند
  const L = () => el.querySelectorAll("[role=listbox]")[0];
  src.focus();
  assert.match(L().getAttribute("aria-activedescendant"), /-a$/, "فوکوس، اولین مورد را فعال می‌کند");
  key(L(), "ArrowDown");
  assert.match(L().getAttribute("aria-activedescendant"), /-c$/, "مورد غیرفعال هم پیمایش می‌شود");
  key(L(), " ");
  assert.equal(el.querySelectorAll('[data-side="0"] [aria-selected="true"]').length, 0, "ولی انتخاب نمی‌شود");
  key(L(), "Home");
  key(L(), " ");
  assert.equal(el.querySelector('[data-side="0"] [aria-selected="true"]').textContent.includes("الف"), true);
  assert.ok(!el.querySelector('[data-move="f"]').disabled);
  key(L(), "End");
  key(L(), " ");
  key(L(), "Enter");
  assert.deepEqual([...got.at(-1).value].sort(), ["a", "b", "d"]);
  assert.deepEqual([...got.at(-1).moved].sort(), ["a", "d"]);
  assert.equal(got.at(-1).direction, "toTarget");
  assert.equal(el.querySelectorAll('input[type=hidden][name="perm"]').length, 3);
  assert.match(el.querySelector(".k-transfer > [aria-live]").textContent, /۲/);
  // برگرداندن همه
  click(el.querySelector('[data-move="b2"]'));
  assert.deepEqual(el.value, []);
  assert.equal(got.at(-1).direction, "toSource");
  // Ctrl+A و «ش» در صفحه‌کلید فارسی
  const s2 = el.querySelectorAll("[role=listbox]")[0];
  key(s2, "ش", { ctrlKey: true });
  assert.equal(el.querySelectorAll('[data-side="0"] [aria-selected="true"]').length, 3, "غیرفعال انتخاب نمی‌شود");
  click(el.querySelector('[data-move="f"]'));
  assert.deepEqual([...el.value].sort(), ["a", "b", "d"]);
  assert.ok(el.querySelector('[data-move="f2"]').disabled, "فقط مورد غیرفعال مانده");
});

test("kashi-transfer-list: جست‌وجو، انتخاب همه، دوبار کلیک و غیرفعال", async () => {
  const el = mount(`<kashi-transfer-list>${ITEMS}</kashi-transfer-list>`);
  await tick();
  assert.equal(el.querySelector(".k-transfer").hasAttribute("role"), false, "بدون aria-label نقش group نمی‌گیرد");
  const search = el.querySelector('[data-side="0"] input[type=search]');
  type(search, "د");
  assert.equal(el.querySelectorAll('[data-side="0"] [role=option]').length, 1);
  assert.equal(document.activeElement, el.querySelector('[data-side="0"] input[type=search]'), "فوکوس پس از بازسازی در جست‌وجو می‌ماند");
  type(el.querySelector('[data-side="0"] input[type=search]'), "zzz");
  assert.match(el.querySelector('[data-side="0"] .k-transfer__empty').textContent, /نتیجه‌ای/);
  type(el.querySelector('[data-side="0"] input[type=search]'), "");
  const all = el.querySelector('[data-side="0"] [data-all]');
  all.checked = true;
  all.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(el.querySelectorAll('[data-side="0"] [aria-selected="true"]').length, 2);
  assert.equal(el.querySelector('[data-side="0"] [data-all]').checked, true);
  const opt = el.querySelector('[data-side="0"] [role=option]');
  opt.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  assert.equal(el.value.length, 2);
  assert.match(el.querySelector('[data-side="1"] .k-transfer__count').textContent, /۲/);
  el.setAttribute("disabled", "");
  assert.ok([...el.querySelectorAll("[data-move]")].every((b) => b.disabled));
  assert.equal(el.querySelector("[role=listbox]").getAttribute("aria-disabled"), "true");
  el.value = ["a"];
  assert.equal(el.querySelectorAll('[data-side="1"] [role=option]').length, 1);
});

// ---------- FilterBuilder ----------

const FIELDS = JSON.stringify([
  { name: "status", label: "وضعیت", type: "select", options: [{ value: "on", label: "فعال" }, { value: "off", label: "غیرفعال" }] },
  { name: "amount", label: "مبلغ", type: "money" },
  { name: "name", label: "نام", type: "text" },
  { name: "date", label: "تاریخ", type: "date" },
]);

test("kashi-filter-builder: «وضعیت = فعال و مبلغ > ۱۰ میلیون»، خلاصه و JSON", async () => {
  const value = { combinator: "and", rules: [{ field: "status", operator: "eq", value: "on" }, { field: "amount", operator: "gt", value: 10_000_000 }] };
  const el = mount(`<kashi-filter-builder name="q" fields='${FIELDS}' value='${JSON.stringify(value)}'></kashi-filter-builder>`);
  await tick();
  assert.equal(el.summary, "وضعیت برابر فعال و مبلغ بیشتر از ۱۰ میلیون تومان");
  const root = el.querySelector(".k-filter");
  const sum = el.querySelector(".k-filter__summary");
  assert.equal(root.getAttribute("aria-describedby"), sum.id);
  assert.equal(sum.textContent, el.summary);
  assert.equal(el.querySelector(".k-filter__group").getAttribute("role"), "group");
  assert.equal(el.querySelectorAll("[data-rule]").length, 2);
  assert.equal(el.querySelector("[data-rule] .k-filter__controls").getAttribute("aria-label"), "شرط ۱");
  assert.equal(el.querySelectorAll("[data-rule] .k-filter__join")[1].textContent, "و");
  assert.equal(el.querySelector('[data-rule] .k-filter__input').value, "on");
  assert.equal(el.querySelectorAll("[data-rule]")[1].querySelector("input").value, "۱۰٬۰۰۰٬۰۰۰", "مبلغ با جداکننده");
  assert.equal(el.querySelector('[data-combinator][value="and"]').checked, true);
  const hidden = el.querySelector('input[type=hidden][name="q"]');
  assert.deepEqual(JSON.parse(hidden.value).rules.map((r) => r.field), ["status", "amount"]);
  el.setAttribute("symbols", "");
  assert.equal(el.summary, "وضعیت = فعال و مبلغ > ۱۰ میلیون تومان");
  // مقدار رونوشت است
  const v = el.value;
  v.rules = [];
  assert.equal(el.value.rules.length, 2);
});

test("kashi-filter-builder: افزودن، تغییر فیلد و عملگر، تایپ، تراشه، گروه و حذف", async () => {
  const el = mount(`<kashi-filter-builder fields='${FIELDS}' max-depth="2"></kashi-filter-builder>`);
  await tick();
  const got = events(el, "kashi-change");
  assert.equal(el.querySelector(".k-filter__empty").textContent, "هنوز شرطی نیست؛ «افزودن شرط» را بزنید.");
  assert.equal(el.summary, "بدون فیلتر");
  click(el.querySelector('[data-act="rule"]'));
  assert.equal(el.querySelectorAll("[data-rule]").length, 1);
  assert.equal(document.activeElement, el.querySelector("[data-rule] .k-filter__field"), "فوکوس به فیلد شرط تازه");
  assert.match(el.querySelector(".k-filter > [aria-live]").textContent, /اضافه/);
  // فیلد → مبلغ
  const field = el.querySelector(".k-filter__field");
  field.value = "amount";
  field.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(got.at(-1).value.rules[0].field, "amount");
  assert.equal(document.activeElement, el.querySelector(".k-filter__field"));
  const money = el.querySelector("[data-rule] .k-filter__input");
  money.value = "۱۲۵۰۰۰۰۰";
  money.dispatchEvent(new Event("input", { bubbles: true }));
  assert.equal(money.value, "۱۲٬۵۰۰٬۰۰۰", "جداکنندهٔ هزارگان هنگام تایپ");
  assert.equal(got.at(-1).value.rules[0].value, 12_500_000);
  assert.equal(got.at(-1).summary, "مبلغ بیشتر از ۱۲٫۵ میلیون تومان", "عملگر پیش‌فرض مبلغ «بیشتر از» است");
  // عملگر → بین: دو ورودی
  const op = el.querySelector(".k-filter__operator");
  op.value = "between";
  op.dispatchEvent(new Event("change", { bubbles: true }));
  assert.deepEqual(got.at(-1).value.rules[0].value, [12_500_000, null]);
  assert.equal(el.querySelectorAll("[data-rule] .k-filter__input").length, 2);
  assert.equal(el.querySelectorAll("[data-rule] .k-filter__input")[1].getAttribute("aria-label"), "مقدار تا");
  op.value = "empty";
  el.querySelector(".k-filter__operator").value = "empty";
  el.querySelector(".k-filter__operator").dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(el.querySelectorAll("[data-rule] .k-filter__input").length, 0, "خالی مقدار نمی‌خواهد");
  // شرط دوم: وضعیت با «یکی از» و تراشه
  click(el.querySelector('[data-act="rule"]'));
  const r2 = el.querySelectorAll("[data-rule]")[1];
  const op2 = r2.querySelector(".k-filter__operator");
  op2.value = "in";
  op2.dispatchEvent(new Event("change", { bubbles: true }));
  const chip = el.querySelectorAll("[data-rule]")[1].querySelector('[data-chip="off"]');
  click(chip);
  assert.deepEqual(got.at(-1).value.rules[1].value, ["off"]);
  assert.equal(el.querySelectorAll("[data-rule]")[1].querySelector('[data-chip="off"]').getAttribute("aria-pressed"), "true");
  assert.equal(document.activeElement, el.querySelectorAll("[data-rule]")[1].querySelector('[data-chip="off"]'));
  // «یا»
  const or = el.querySelector('[data-combinator][value="or"]');
  or.checked = true;
  or.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(got.at(-1).value.combinator, "or");
  assert.equal(el.querySelectorAll(".k-filter__join")[1].textContent, "یا");
  // گروه تودرتو؛ در max-depth=2 گروه داخلی دکمهٔ گروه ندارد
  click(el.querySelector('[data-act="group"]'));
  const inner = el.querySelector('.k-filter__group[data-depth="1"]');
  assert.ok(inner);
  assert.equal(inner.getAttribute("aria-label"), "گروه ۱");
  assert.equal(inner.querySelector('[data-act="group"]'), null);
  const name = inner.querySelector(".k-filter__field");
  name.value = "name";
  name.dispatchEvent(new Event("change", { bubbles: true }));
  const text = el.querySelector('.k-filter__group[data-depth="1"] .k-filter__input');
  text.value = "علی";
  text.dispatchEvent(new Event("input", { bubbles: true }));
  assert.match(got.at(-1).summary, /\(نام شامل «علی»\)$|نام شامل «علی»$/);
  // حذف گروه، حذف شرط و پاک کردن همه
  click(el.querySelector('.k-filter__group[data-depth="1"] [data-act="remove-group"]'));
  assert.equal(el.querySelector('.k-filter__group[data-depth="1"]'), null);
  assert.match(el.querySelector(".k-filter > [aria-live]").textContent, /حذف شد/);
  click(el.querySelector("[data-remove]"));
  assert.equal(el.querySelectorAll("[data-rule]").length, 1);
  click(el.querySelector('[data-act="clear"]'));
  assert.equal(el.querySelectorAll("[data-rule]").length, 0);
  assert.equal(el.querySelector(".k-filter > [aria-live]").textContent, "همهٔ شرط‌ها پاک شد.");
});

test("kashi-filter-builder: تاریخ با kashi-date-picker، fields با JavaScript و غیرفعال", async () => {
  const el = mount("<kashi-filter-builder></kashi-filter-builder>");
  await tick();
  assert.ok(el.querySelector('[data-act="rule"]').disabled, "بی‌فیلد، افزودن غیرفعال");
  el.fields = JSON.parse(FIELDS);
  el.value = { combinator: "and", rules: [{ field: "date", operator: "between", value: ["2026-12-01", null] }] };
  const pickers = el.querySelectorAll("kashi-date-picker.k-filter__date");
  assert.equal(pickers.length, 2);
  assert.equal(pickers[0].getAttribute("value"), "2026-12-01");
  const got = events(el, "kashi-change");
  pickers[1].dispatchEvent(new CustomEvent("kashi-change", { bubbles: true, detail: { value: "2026-12-31" } }));
  assert.deepEqual(got.at(-1).value.rules[0].value, ["2026-12-01", "2026-12-31"]);
  assert.equal(got.at(-1).summary, "تاریخ بین ۱۴۰۵/۰۹/۱۰ و ۱۴۰۵/۱۰/۱۰");
  assert.equal(got.length, 1, "رویداد داخلی date-picker بیرون نمی‌رود");
  el.setAttribute("disabled", "");
  await tick();
  assert.ok([...el.querySelectorAll("button, select, input")].every((n) => n.disabled));
  el.setAttribute("summary", "false");
  await tick();
  assert.equal(el.querySelector(".k-filter__summary"), null);
});
