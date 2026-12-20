// ویژگی‌ای که عنصر می‌خواند باید در observedAttributes باشد: manifest از آنجا ساخته می‌شود و Vue، Svelte، VS Code، MCP و
// افزونهٔ وردپرس فقط ویژگی‌های manifest را می‌شناسند (kashi-signature-pad «name» را می‌خواند ولی اعلام نکرده بود).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { K, mount } from "./setup.mjs";

const dir = new URL("../src/", import.meta.url);
const byName = Object.fromEntries(JSON.parse(readFileSync(new URL("../dist/manifest.json", import.meta.url), "utf8")).elements.map((e) => [e.name, e]));
// برای کلاس فرزند خوانده می‌شوند، نه برای خود عنصر
const INHERITED = { KashiInput: ["autoresize", "rows"] };

test("هر ویژگی‌ای که یک عنصر می‌خواند در manifest هست", () => {
  const missing = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
    const parts = readFileSync(new URL(file, dir), "utf8").split(/^(?:export )?(?:abstract )?class (\w+)/m);
    for (let i = 1; i < parts.length; i += 2) {
      const e = byName[parts[i]];
      if (!e) continue;
      for (const [, a] of parts[i + 1].matchAll(/(?:this\.(?:getAttribute|hasAttribute)\(|\b(?:bool|numAttr)\(this, )"([\w-]+)"/g)) {
        if (/^(aria|data)-|^(id|class|dir|lang|title|role|tabindex|hidden)$/.test(a) || INHERITED[parts[i]]?.includes(a)) continue;
        if (!e.attributes.includes(a)) missing.push(`${e.tag}: ${a}`);
      }
    }
  }
  assert.deepEqual([...new Set(missing)], []);
});

test("هر ویژگی‌ای که در مستندات هر کامپوننت نوشته شده واقعاً هست", () => {
  const data = readFileSync(new URL("../../../apps/docs/src/data/elements.ts", import.meta.url), "utf8");
  const byTag = Object.fromEntries(Object.values(byName).map((e) => [e.tag, e.attributes]));
  const CHILD = new Set(["disabled"]); // روی دکمه‌های فرزند منو هم مستند شده است
  const wrong = [];
  for (const [, tagList, rest] of data.matchAll(/tags: \[([^\]]+)\]([\s\S]*?)(?=\n {2}"\/docs|$)/g)) {
    const tags = tagList.match(/kashi-[\w-]+/g) ?? [];
    const known = new Set(tags.flatMap((t) => byTag[t] ?? []));
    const attrs = rest.match(/attrs: \[([\s\S]*?)\n {4}\],/)?.[1] ?? rest.match(/attrs: \[(\[.*\])\],/)?.[1] ?? "";
    for (const [, names] of attrs.matchAll(/\[\s*"([^"]+)",/g))
      for (const n of names.split(/\s*[/،,]\s*/))
        if (/^[a-z][a-z-]*$/.test(n) && !/^(data|kashi)-/.test(n) && !known.has(n) && !CHILD.has(n)) wrong.push(`${tags[0]}: ${n}`);
  }
  assert.deepEqual(wrong, []);
});

test("kashi-address-form: عوض‌شدن value فرم را پر می‌کند و JSON نادرست آن را نمی‌شکند", () => {
  const f = mount(`<kashi-address-form value='{"province":"اصفهان","city":"کاشان","street":"امیرکبیر"}'></kashi-address-form>`);
  assert.equal(f.value.city, "کاشان");
  f.setAttribute("value", '{"province":"فارس","city":"شیراز"}');
  assert.equal(f.value.city, "شیراز");
  assert.equal(f.value.street, "");
  f.setAttribute("value", "{نادرست");
  assert.equal(f.value.city, null);
});

test("kashi-signature-pad: name و required بعد از ساخته‌شدن هم اثر دارند", () => {
  const s = mount('<kashi-signature-pad label="امضا"></kashi-signature-pad>');
  assert.equal(s.querySelector(".k-label__required"), null);
  s.setAttribute("required", "");
  assert.ok(s.querySelector(".k-label__required"));
  s.setAttribute("name", "signature");
  assert.ok(s.querySelector('input[type="hidden"][name="signature"]'));
  // خطای سرور پس از امضا نباید مقدار را از فرم بردارد
  s.setAttribute("error", "امضا پذیرفته نشد");
  assert.ok(s.querySelector('input[type="hidden"][name="signature"]'), "بعد از error هم در فرم می‌ماند");
  assert.ok(K.KashiSignaturePad.observedAttributes.includes("export-color"));
});

test("عوض شدن error یا hint هنگام تایپ، کاربر را از فیلد بیرون نمی‌اندازد", () => {
  for (const tag of ["kashi-mobile", "kashi-date-picker", "kashi-number-input", "kashi-combobox", "kashi-persian-textarea", "kashi-mention-input"]) {
    const el = mount(`<${tag} label="فیلد" name="f"></${tag}>`);
    const find = () => el.querySelector("textarea, input:not([type=hidden])");
    const blurs = [];
    el.addEventListener("focusout", () => blurs.push(1));
    find().focus();
    find().value = "12";
    el.setAttribute("error", "نادرست است");
    assert.equal(document.activeElement, find(), `${tag}: فوکوس ماند`);
    assert.equal(find().value, "12", `${tag}: نوشته ماند`);
    el.setAttribute("hint", "راهنما");
    assert.equal(document.activeElement, find(), tag);
    assert.deepEqual(blurs, [], `${tag}: فرم blur ساختگی نمی‌بیند`);
  }
});

test("دادهٔ نادرست در ویژگی‌های JSON عنصر را از کار نمی‌اندازد", () => {
  const cal = mount(`<kashi-event-calendar now="2026-03-21" events='[{"id":"1","title":"خراب","start":"؟"},{"id":"2","title":"جلسه","start":"2026-03-22T10:00"}]'></kashi-event-calendar>`);
  assert.match(cal.textContent, /جلسه/);
  assert.doesNotMatch(cal.textContent, /خراب/);
  for (const v of ["{}", "5", "null", '"x"']) {
    cal.setAttribute("events", v);
    mount(`<kashi-menubar menus='${v}'></kashi-menubar>`);
  }
  const chart = mount(`<kashi-bar-chart data='[{"label":"الف"},{"label":"ب","value":"7"},null]'></kashi-bar-chart>`);
  assert.doesNotMatch(chart.innerHTML, /NaN/);
  const toc = mount('<kashi-toc headings="<b>"></kashi-toc>');
  assert.ok(toc);
});

test("نمودار خطی با سری کوتاه‌تر از برچسب‌ها، و فاکتور و منوی ناقص، خطا نمی‌دهند", () => {
  const line = mount(`<kashi-line-chart label="فروش" labels='["الف","ب","پ"]' series='[{"name":"امسال","values":[4,7]},{"name":"پارسال","values":[3,5,6]}]'></kashi-line-chart>`);
  line.querySelector(".k-chart__plot").dispatchEvent(new window.KeyboardEvent("keydown", { key: "End", bubbles: true }));
  assert.doesNotMatch(line.innerHTML, /NaN|undefined/);
  assert.match(line.querySelector("[aria-live]").textContent, /امسال —/);
  assert.ok(mount(`<kashi-invoice data='{"number":"1"}'></kashi-invoice>`));
  assert.match(mount(`<kashi-menubar menus='[{"label":"پرونده"},null]'></kashi-menubar>`).textContent, /پرونده/);
});
