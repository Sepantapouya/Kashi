// باگ‌هایی که با دادن ورودی خراب و مقدار پیش از اتصال به هر وب کامپوننت پیدا شدند
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";
import "../dist/index.js";

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

test("خانهٔ null در فهرست داده کنار می‌رود و بقیه نشان داده می‌شوند", async () => {
  for (const [tag, prop, item, sel] of [
    ["kashi-description-list", "items", { label: "نام", value: "عطیه" }, "dt"],
    ["kashi-timeline", "items", { title: "ثبت شد" }, "li"],
    ["kashi-stepper", "steps", { title: "نشانی" }, "li"],
    ["kashi-tree-view", "items", { id: "a", label: "پوشه" }, "[role=treeitem]"],
  ]) {
    const el = mount(`<${tag} label="x"></${tag}>`);
    await tick();
    el[prop] = [null, item, undefined];
    await tick();
    assert.equal(el.querySelectorAll(sel).length, 1, tag);
  }
});

test("داده‌ای که هنوز نرسیده (undefined یا null) خطا نمی‌دهد", async () => {
  for (const [tag, prop] of [["kashi-description-list", "items"], ["kashi-timeline", "items"], ["kashi-data-table", "rows"], ["kashi-transfer-list", "items"], ["kashi-tree-view", "items"], ["kashi-gantt", "tasks"]]) {
    const el = mount(`<${tag} label="x"></${tag}>`);
    await tick();
    for (const v of [undefined, null, []]) assert.doesNotThrow(() => { el[prop] = v; }, `${tag}.${prop} = ${v}`);
  }
});

test("مقداری که پیش از اتصال داده شده می‌ماند (Vue و Svelte همین کار را می‌کنند)", async () => {
  const build = (html, set) => {
    const box = document.createElement("div");
    box.innerHTML = html;
    const el = box.firstElementChild;
    customElements.upgrade?.(el);
    set(el);
    document.body.append(el);
    return el;
  };
  const chips = build('<kashi-chip-group label="دسته"><button data-value="a">الف</button><button data-value="b">ب</button></kashi-chip-group>', (e) => { e.value = ["b"]; });
  await tick();
  assert.deepEqual(chips.value, ["b"]);
  const range = build('<kashi-price-range label="قیمت" min="0" max="1000"></kashi-price-range>', (e) => { e.value = [200, 600]; });
  await tick();
  assert.deepEqual(range.value, [200, 600]);
});

test("kashi-code-block: بازهٔ عظیم highlight-lines صفحه را قفل نمی‌کند", async () => {
  const t = Date.now();
  const el = mount('<kashi-code-block highlight-lines="2-99999999999">الف\nب\nپ</kashi-code-block>');
  await tick();
  assert.ok(Date.now() - t < 1000);
  assert.match(el.textContent, /پ/);
});

test("kashi-gantt: تاریخ 0001-01-01 دات‌نت ده‌ها هزار گره نمی‌سازد", async () => {
  const el = mount(`<kashi-gantt label="برنامه" tasks='[{"id":"a","name":"طراحی","start":"0001-01-01","end":"2026-05-05"},{"id":"b","name":"ساخت","start":"2026-05-01","end":"2026-05-05"}]'></kashi-gantt>`);
  await tick();
  assert.ok(el.querySelectorAll("*").length < 2000);
  assert.match(el.textContent, /ساخت/);
});

test("سهمیهٔ صفر «۰ از ۰» است، نه «۰ از ۱۰۰» و نه پرشده", () => {
  const el = mount('<kashi-meter label="پیامک" value="0" max="0"></kashi-meter>');
  assert.equal(el.querySelector(".k-meter__value").textContent.trim(), "۰ از ۰");
  assert.equal(el.querySelector(".k-meter").dataset.status, "ok");
  assert.doesNotMatch(el.innerHTML, /NaN|Infinity/);
});

test("kashi-data-table: ردیف null کنار می‌رود و بقیهٔ جدول می‌ماند (یافتهٔ شکار خودکار)", async () => {
  const el = mount('<kashi-data-table label="سفارش‌ها"></kashi-data-table>');
  el.columns = [{ key: "name", header: "خریدار" }];
  el.rows = [null, { id: "1", name: "عطاری" }];
  await tick();
  assert.equal(el.querySelectorAll("tbody tr").length, 1);
  assert.match(el.textContent, /عطاری/);
});

test("کلیکی که به عنصر برداشته‌شده می‌رسد چیزی باز نمی‌کند و شنونده جا نمی‌گذارد", async () => {
  const live = new Set(), { addEventListener: add, removeEventListener: remove } = document;
  document.addEventListener = function (t, f, o) { if (t === "pointerdown") live.add(f); return add.call(this, t, f, o); };
  document.removeEventListener = function (t, f, o) { live.delete(f); return remove.call(this, t, f, o); };
  try {
    for (const html of [
      "<kashi-time-picker></kashi-time-picker>", "<kashi-date-picker></kashi-date-picker>", "<kashi-date-range-picker></kashi-date-range-picker>",
      '<kashi-select label="شهر"><option value="a">تهران</option></kashi-select>', "<kashi-notification-center></kashi-notification-center>", "<kashi-business-hours></kashi-business-hours>",
    ]) {
      const el = mount(html);
      await tick();
      const buttons = [...el.querySelectorAll("button")];
      const start = live.size;
      buttons.find((b) => !b.dataset.act)?.click();
      assert.equal(live.size, start + 1, `${html} در صفحه باز می‌شود`);
      el.remove();
      await tick();
      const before = live.size;
      for (const b of buttons) b.click();
      assert.equal(live.size, before, html);
    }
  } finally {
    document.addEventListener = add;
    document.removeEventListener = remove;
  }
});
