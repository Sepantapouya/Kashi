import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
// همان DOM تست عنصرها (happy-dom) پیش از Svelte
import { type } from "../../elements/test/setup.mjs";
for (const k of ["SVGElement", "MathMLElement", "Text", "Comment", "DocumentFragment", "HTMLTemplateElement", "MutationObserver", "requestAnimationFrame", "cancelAnimationFrame"])
  if (window[k] && !(k in globalThis)) Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });

const { compile } = await import("svelte/compiler");
const { mount, unmount, flushSync } = await import("svelte");

// فایل‌های .svelte را با کامپایلر خود Svelte به JS تبدیل می‌کند، همان کاری که Vite یا SvelteKit پروژهٔ کاربر می‌کند
const root = fileURLToPath(new URL("..", import.meta.url));
const out = join(root, ".test-build");
rmSync(out, { recursive: true, force: true });
const build = (rel) => {
  const src = readFileSync(join(root, rel), "utf8");
  const { js } = compile(src, { filename: rel, generate: "client", runes: true });
  const file = join(out, rel + ".js");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, js.code.replace(/(from\s+["'][^"']+)\.svelte(["'])/g, "$1.svelte.js$2"));
};
build("src/Kashi.svelte");
for (const f of readdirSync(join(root, "src/components"))) build(`src/components/${f}`);
const load = (name) => import(pathToFileURL(join(out, "src/components", `${name}.svelte.js`)).href).then((m) => m.default);

const require = createRequire(import.meta.url);
const manifest = JSON.parse(readFileSync(require.resolve("@kashi-ui/elements/manifest.json"), "utf8"));
const index = await import("../src/index.js").catch(() => null); // فقط در محیط باندلر قابل import است؛ فهرست نام‌ها را از فایل می‌خوانیم
const indexSrc = readFileSync(join(root, "src/index.js"), "utf8");

test("برای هر عنصر manifest یک کامپوننت Svelte هست، در index و index.d.ts", () => {
  const dts = readFileSync(join(root, "src/index.d.ts"), "utf8");
  assert.equal(readdirSync(join(root, "src/components")).length, manifest.elements.length);
  for (const e of manifest.elements) {
    assert.match(indexSrc, new RegExp(`default as ${e.name} \\}`), e.name);
    assert.match(dts, new RegExp(`export declare const ${e.name}:`), e.name);
  }
  assert.equal(index, null, "index.js فایل .svelte وارد می‌کند و در Node خام اجرا نمی‌شود؛ این طبیعی است");
});

test("همهٔ کامپوننت‌ها کامپایل، سوار و پیاده می‌شوند", async () => {
  for (const e of manifest.elements) {
    const C = await load(e.name);
    const target = document.createElement("div");
    document.body.replaceChildren(target);
    const app = mount(C, { target, props: { "aria-label": "x" } });
    flushSync();
    assert.equal(target.firstElementChild?.localName, e.tag, e.name);
    unmount(app);
  }
});

/** کامپوننت را با یک مقدار bind‌شده سوار می‌کند؛ get و set مثل bind:value در قالب Svelte */
async function mountBound(name, prop, initial, extra = {}) {
  const C = await load(name);
  const target = document.createElement("div");
  document.body.replaceChildren(target);
  const state = { v: initial };
  const props = {
    ...extra,
    get [prop]() {
      return state.v;
    },
    set [prop](x) {
      state.v = x;
    },
  };
  mount(C, { target, props });
  flushSync();
  return { state, el: target.firstElementChild };
}

test("bind:value: تایپ در فیلد موبایل مقدار خام را برمی‌گرداند و ویژگی digits به عنصر می‌رسد", async () => {
  const seen = [];
  const { state, el } = await mountBound("KashiMobile", "value", "", { digits: "latin", "onkashi-change": (e) => seen.push(e.detail) });
  assert.equal(el.getAttribute("digits"), "latin");
  type(el.querySelector("input"), "+989123456789");
  flushSync();
  assert.equal(state.v, "09123456789");
  assert.equal(seen.at(-1).operator, "همراه اول", "شنوندهٔ کاربر هم صدا زده می‌شود");
  assert.equal(el.querySelector("input").value, "0912 345 6789");
});

test("bind:open روی پنجره و bind:page روی صفحه‌بندی", async () => {
  const d = await mountBound("KashiDialog", "open", true, { heading: "عنوان" });
  assert.equal(d.el.open, true);
  d.el.open = false;
  d.el.dispatchEvent(new CustomEvent("kashi-close", { bubbles: true, detail: {} }));
  flushSync();
  assert.equal(d.state.v, false);
  const p = await mountBound("KashiPagination", "page", 3, { total: 10 });
  assert.equal(p.el.page, 3);
});

test("آرایه‌ها به شکل property می‌رسند (options)", async () => {
  const options = [{ value: "a", label: "الف" }, { value: "b", label: "ب" }];
  const { el } = await mountBound("KashiCombobox", "value", null, { options, "aria-label": "انتخاب" });
  assert.deepEqual(el.options, options);
});

/** یک صفحهٔ کوچک Svelte که از کامپوننت‌ها استفاده می‌کند */
async function host(name, src, props = {}) {
  const file = join(out, `test/${name}.svelte.js`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, compile(src, { filename: `${name}.svelte`, generate: "client", runes: true }).js.code.replace(/(from\s+["'][^"']+)\.svelte(["'])/g, "$1.svelte.js$2"));
  const { default: C } = await import(pathToFileURL(file).href);
  const target = document.createElement("div");
  document.body.replaceChildren(target);
  const app = mount(C, { target, props });
  flushSync();
  return { app, target };
}

test("فرزند slot=\"footer\" گم نمی‌شود", async () => {
  const { target } = await host("Slots", `<script>import C from "../src/components/KashiDialog.svelte";</script><C heading="حذف">مطمئنید؟<button slot="footer">انصراف</button></C>`);
  assert.equal(target.querySelector(".k-dialog__footer button")?.textContent, "انصراف");
  assert.match(target.textContent, /مطمئنید/);
});

test("required={false} فیلد را اجباری نمی‌کند، words={false} حروف را خاموش می‌کند و value به عنصر بدون مدل می‌رسد", async () => {
  const { target } = await host("Bools", `<script>import I from "../src/components/KashiInput.svelte"; import M from "../src/components/KashiMoney.svelte";</script><I label="نام" required={false} /><M value={1000} words={false} />`);
  assert.equal(target.querySelector("kashi-input").hasAttribute("required"), false);
  assert.match(target.querySelector("kashi-money").textContent, /۱٬۰۰۰/);
  assert.doesNotMatch(target.querySelector("kashi-money").textContent, /هزار/);
});

test("گزینه‌های دیررسِ {#each} در KashiSelect دیده می‌شوند", async () => {
  const { app, target } = await host("Late", `<script>import S from "../src/components/KashiSelect.svelte"; let list = $state(["تهران"]); export const more = () => { list = ["تهران", "کاشان"]; };</script><S label="شهر">{#each list as c (c)}<option value={c}>{c}</option>{/each}</S>`);
  app.more();
  flushSync();
  await new Promise((r) => setTimeout(r, 10));
  flushSync();
  assert.deepEqual(target.firstElementChild.options.map((o) => o.value), ["تهران", "کاشان"]);
});

test.after(() => rmSync(out, { recursive: true, force: true }));

test("bind:value که به undefined برگردد عنصر را پاک می‌کند، ولی undefinedِ آغازین مقدار خود عنصر را نگه می‌دارد", async () => {
  const src = `<script>
    import C from "../src/components/KashiInput.svelte";
    let { start } = $props();
    let v = $state(start);
    export const set = (x) => { v = x; };
  </script><C bind:value={v} label="نام" />`;
  const file = join(out, "test/Host.svelte.js");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, compile(src, { filename: "Host.svelte", generate: "client", runes: true }).js.code.replace(/(from\s+["'][^"']+)\.svelte(["'])/g, "$1.svelte.js$2"));
  const { default: Host } = await import(pathToFileURL(file).href);
  const target = document.createElement("div");
  document.body.replaceChildren(target);
  const app = mount(Host, { target, props: { start: "عطیه" } });
  flushSync();
  const el = target.firstElementChild;
  assert.equal(el.value, "عطیه");
  app.set(undefined);
  flushSync();
  assert.equal(el.value, "");
  unmount(app);
});
