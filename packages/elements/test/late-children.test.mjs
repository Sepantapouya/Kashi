// Angular اول عنصر خالی را به صفحه وصل می‌کند و بعد فرزندانش را می‌گذارد. نتیجه باید با HTML آماده یکی باشد
// (گزارش کاربر: متن <kashi-button> در Angular بیرون دکمه می‌ماند). همهٔ نمونه‌های مستندات سنجیده می‌شوند.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mount } from "./setup.mjs";
import "../dist/index.js";

const samples = [...readFileSync(new URL("../../../apps/docs/src/data/elements.ts", import.meta.url), "utf8").matchAll(/`([^`]*<kashi-[^`]*)`/g)]
  .map((m) => m[1]).filter((s) => !s.includes("${"));
const tick = () => new Promise((r) => setTimeout(r, 2));

/** مثل Angular: هر گره اول به پدرِ وصل‌شده اضافه و بعد فرزندانش ساخته می‌شوند */
function mountLate(html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  document.body.replaceChildren();
  const walk = (from, to) => {
    for (const n of from.childNodes) {
      if (n.nodeType === 3) to.appendChild(document.createTextNode(n.data));
      if (n.nodeType !== 1) continue;
      // آیکون‌ها را هم Angular با createElementNS می‌سازد
      const c = n.namespaceURI?.endsWith("/svg") ? document.createElementNS(n.namespaceURI, n.localName) : document.createElement(n.localName);
      for (const a of n.attributes) c.setAttribute(a.name, a.value);
      to.appendChild(c);
      if (n.localName === "template") c.innerHTML = n.innerHTML;
      else walk(n, c);
    }
  };
  walk(t.content, document.body);
  return document.body.firstElementChild;
}

/** HTML صفحه بدون شناسه‌های خودکار، که در هر بار ساختن فرق دارند */
function snapshot() {
  const ids = new Map();
  const id = (x) => (ids.has(x) || ids.set(x, `#${ids.size}`), ids.get(x));
  return document.body.innerHTML
    .replace(/<!--.*?-->/g, "")
    .replace(/((?:id|for|name|aria-[a-z]+|list|popovertarget|href)="#?)((?:kashi|k)-[^"]*)"/g, (_, p, v) => `${p}${v.split(" ").map(id).join(" ")}"`)
    .replace(/data-(rule|group|combinator|parent|remove)="[^"]*"|(position-anchor|anchor-name): [^;"]*/g, "")
    .replace(/>\s+/g, ">").replace(/\s+</g, "<");
}

test(`هر ${samples.length} نمونهٔ مستندات، با فرزندانِ دیررسیده همان خروجی HTML آماده را می‌دهد`, async () => {
  assert.ok(samples.length > 100);
  for (const html of samples) {
    mount(html);
    await tick();
    const ready = snapshot();
    mountLate(html);
    await tick();
    assert.equal(snapshot(), ready, html);
  }
});

test("kashi-button: متنی که دیر می‌رسد داخل <button> می‌نشیند، با toast", async () => {
  const el = mountLate('<kashi-button variant="outline" data-kashi-toast="دریافت شد">درخواست ثبت رایگان</kashi-button>');
  await tick();
  assert.equal(el.childNodes.length, 1);
  assert.equal(el.querySelector("button.k-btn--outline").textContent, "درخواست ثبت رایگان");
});

test("عنصر خالی: خواندن متد، ویژگی یا querySelector منتظر نمی‌ماند؛ فیلدها همان لحظه ساخته می‌شوند", () => {
  const add = (tag) => {
    const el = document.createElement(tag);
    document.body.append(el);
    return el;
  };
  assert.ok(add("kashi-button").control);
  assert.ok(add("kashi-button").querySelector("button"));
  const b = add("kashi-button");
  b.click();
  assert.deepEqual(Object.keys(Object.getOwnPropertyDescriptors(b)).filter((k) => ["control", "click", "querySelector"].includes(k)), [], "بعد از ساختن، اثری روی نمونه نمی‌ماند");
  assert.ok(add("kashi-national-id").children.length, "فیلد فرزند نمی‌گیرد و صبر نمی‌کند");
});

test("عنصری که پیش از رسیدن فرزندانش برداشته و دوباره وصل شود، یک بار و درست ساخته می‌شود", async () => {
  const el = document.createElement("kashi-button");
  document.body.replaceChildren(el);
  el.remove();
  await tick();
  assert.equal(el.childNodes.length, 0);
  el.append("ذخیره");
  document.body.append(el);
  await tick();
  assert.equal(el.querySelectorAll("button").length, 1);
  assert.equal(el.querySelector("button").textContent, "ذخیره");
});
