// همان قابلیت‌های packages/react/test/component-gaps.test.mjs برای وب کامپوننت‌ها
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";
import "../dist/index.js";

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const make = async (html) => { const el = mount(html); await tick(); return el; };
const press = (el, key) => el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

test("kashi-badge: count و max", async () => {
  const el = await make('<kashi-badge count="120" removable>پیام</kashi-badge>');
  const n = () => el.querySelector(".k-badge__count")?.textContent;
  assert.equal(n(), "۹۹+");
  el.setAttribute("max", "999");
  assert.equal(n(), "۱۲۰");
  assert.equal(el.querySelectorAll(".k-badge__count").length, 1);
  assert.equal(el.querySelector(".k-badge__remove").getAttribute("aria-label"), "حذف پیام");
  el.removeAttribute("count");
  assert.equal(n(), undefined);
});

test("kashi-avatar: بدون نام آیکون کاربر", async () => {
  const el = await make("<kashi-avatar></kashi-avatar>");
  assert.ok(el.querySelector(".k-avatar__icon svg"));
  assert.equal(el.firstElementChild.getAttribute("aria-label"), "کاربر");
  el.setAttribute("name", "مریم");
  assert.equal(el.querySelector(".k-avatar__icon"), null);
});

test("kashi-card: disabled کلیک داخلی را نگه می‌دارد", async () => {
  const el = await make("<kashi-card heading='x' disabled><button>ب</button></kashi-card>");
  let hits = 0;
  el.querySelector("button").addEventListener("click", () => hits++);
  el.querySelector("button").click();
  assert.equal(hits, 0);
  el.removeAttribute("disabled");
  el.querySelector("button").click();
  assert.equal(hits, 1);
});

test("kashi-popover: open، offset و modal", async () => {
  const el = await make('<kashi-popover heading="x" open modal offset="20"><button>باز</button><input></kashi-popover>');
  const out = document.createElement("button");
  document.body.append(out);
  assert.equal(el.open, true);
  assert.equal(el.querySelector(".k-popover").style.getPropertyValue("--k-popover-offset"), "20px");
  assert.ok(el.querySelector("button").hasAttribute("inert"));
  el.close();
  assert.equal(document.querySelectorAll("[inert]").length, 0);
  assert.equal(document.activeElement, el.querySelector("button"));
  el.show();
  assert.ok(out.hasAttribute("inert"));
  el.remove();
  assert.ok(!out.hasAttribute("inert"), "با برداشتن عنصر، صفحه آزاد می‌شود");
});

test("kashi-segmented-control: multiple", async () => {
  const el = await make('<kashi-segmented-control multiple value="c" label="x"><option value="a">۱</option><option value="b">۲</option><option value="c">۳</option></kashi-segmented-control>');
  const seen = [];
  el.addEventListener("kashi-change", (e) => seen.push(e.detail.value));
  const [a, , c] = el.querySelectorAll("input");
  assert.equal(a.type, "checkbox");
  assert.deepEqual(el.value, ["c"]);
  a.click();
  c.click();
  assert.deepEqual(seen, [["a", "c"], ["a"]]);
  el.value = ["b"];
  assert.deepEqual([...el.querySelectorAll("input")].map((i) => i.checked), [false, true, false]);
  const one = await make('<kashi-segmented-control><option value="a">۱</option><option value="b" selected>۲</option></kashi-segmented-control>');
  assert.equal(one.value, "b");
});

test("kashi-tree-view: checkable و loadChildren", async () => {
  const el = await make('<kashi-tree-view checkable checked="a" expanded="p" label="x"><ul><li data-id="p">والد<ul><li data-id="a">الف</li><li data-id="b">ب</li></ul></li><li data-id="z">تنبل</li><li data-id="leaf" data-leaf>برگ</li></ul></kashi-tree-view>');
  const item = (id) => el.querySelector(`[data-id="${id}"]`);
  assert.equal(item("p").getAttribute("aria-checked"), "mixed");
  let last;
  el.addEventListener("kashi-change", (e) => (last = e.detail.value));
  item("p").querySelector(".k-tree__label").click();
  assert.deepEqual(last, ["a", "b"]);
  assert.equal(item("p").getAttribute("aria-expanded"), "true", "ردیف فقط تیک می‌زند");
  let asked = 0;
  el.loadChildren = async (n) => { asked++; if (asked === 1) throw new Error("offline"); return [{ id: `${n.id}1`, label: "فرزند", isLeaf: true }]; };
  assert.equal(item("leaf").hasAttribute("aria-expanded"), false);
  item("z").querySelector(".k-tree__toggle").click();
  assert.equal(item("z").getAttribute("aria-busy"), "true");
  await tick();
  assert.equal(item("z").getAttribute("aria-expanded"), "false", "پس از خطا بسته می‌شود");
  item("z").querySelector(".k-tree__toggle").click();
  await tick();
  assert.ok(item("z1"));
  assert.equal(asked, 2);
});

test("kashi-splitter: collapsible با Enter و برگشت به اندازهٔ قبلی", async () => {
  const el = await make('<kashi-splitter collapsible size="35"><div>۱</div><div>۲</div></kashi-splitter>');
  const handle = el.querySelector("[role=separator]"), seen = [];
  el.addEventListener("kashi-change", (e) => seen.push(e.detail.value));
  press(handle, "ArrowLeft");
  const open = el.value;
  press(handle, "Enter");
  assert.equal(el.collapsed, true);
  assert.ok(el.querySelector(".k-splitter__pane").hasAttribute("data-collapsed"));
  press(handle, "Enter");
  assert.deepEqual(seen, [open, 0, open]);
  el.collapsed = true;
  assert.equal(el.value, 0);
  el.setAttribute("collapsible", "end");
  el.value = 100;
  assert.equal(handle.dataset.collapsed, "end");
  const plain = await make('<kashi-splitter size="35"><div>۱</div><div>۲</div></kashi-splitter>');
  press(plain.querySelector("[role=separator]"), "Enter");
  assert.equal(plain.value, 35);
});
