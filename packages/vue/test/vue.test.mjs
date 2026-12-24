import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
// همان DOM تست عنصرها (happy-dom) پیش از Vue
import { type } from "../../elements/test/setup.mjs";
// Vue در runtime-dom به چند سازندهٔ DOM دیگر هم نیاز دارد
for (const k of ["SVGElement", "MathMLElement", "Text", "Comment", "DocumentFragment", "HTMLTemplateElement", "MutationObserver"])
  if (window[k] && !(k in globalThis)) Object.defineProperty(globalThis, k, { value: window[k], configurable: true, writable: true });
const { createApp, h, nextTick, ref } = await import("vue");
const KV = await import("../dist/index.js");

const require = createRequire(import.meta.url);
const manifest = JSON.parse(readFileSync(require.resolve("@kashi-ui/elements/manifest.json"), "utf8"));

/** کامپوننت را با یک ref به‌عنوان v-model در صفحه سوار می‌کند */
function mountModel(Comp, initial, extra = {}) {
  const model = ref(initial);
  const host = document.createElement("div");
  document.body.replaceChildren(host);
  const app = createApp({
    render: () => h(Comp, { modelValue: model.value, "onUpdate:modelValue": (v) => (model.value = v), ...extra }),
  });
  app.mount(host);
  return { model, host, el: host.firstElementChild, app };
}

test("برای هر عنصر manifest یک کامپوننت Vue هست، با همان نام", () => {
  assert.equal(KV.KASHI_VUE_COMPONENTS.length, manifest.elements.length);
  for (const e of manifest.elements) {
    assert.equal(typeof KV[e.name], "object", e.name);
    assert.equal(KV[e.name].name, e.name);
    assert.equal("modelValue" in (KV[e.name].props ?? {}), !!e.model, `${e.name}: v-model فقط وقتی عنصر مدل دارد`);
  }
});

test("همهٔ کامپوننت‌ها بدون خطا در صفحه سوار و پیاده می‌شوند", async () => {
  for (const e of manifest.elements) {
    const host = document.createElement("div");
    document.body.replaceChildren(host);
    const app = createApp({ render: () => h(KV[e.name], { "aria-label": "x" }) });
    app.mount(host);
    await nextTick();
    assert.equal(host.firstElementChild?.localName, e.tag, e.name);
    app.unmount();
  }
});

test("v-model: تایپ در فیلد موبایل مقدار خام را به ref می‌دهد و ref عنصر را به‌روز می‌کند", async () => {
  const seen = [];
  const { model, el } = mountModel(KV.KashiMobile, "", { digits: "latin", onKashiChange: (e) => seen.push(e.detail) });
  type(el.querySelector("input"), "+989123456789");
  assert.equal(model.value, "09123456789", "v-model مقدار خام عنصر را می‌گیرد، نه متن گروه‌بندی‌شده");
  assert.equal(seen.at(-1).operator, "همراه اول", "شنوندهٔ کاربر هم صدا زده می‌شود");
  model.value = "09351234567";
  await nextTick();
  assert.equal(el.value, "09351234567");
  assert.equal(el.querySelector("input").value, "0935 123 4567");
});

test("v-model روی open: پنجره با ref باز و با بستن عنصر، ref false می‌شود", async () => {
  const { model, el } = mountModel(KV.KashiDialog, false, { heading: "عنوان" });
  assert.equal(el.open, false);
  model.value = true;
  await nextTick();
  assert.equal(el.open, true);
  el.open = false;
  el.dispatchEvent(new CustomEvent("kashi-close", { bubbles: true, detail: {} }));
  await nextTick();
  assert.equal(model.value, false);
});

test("آرایه‌ها به شکل property می‌رسند (options) و v-model روی page صفحه‌بندی", async () => {
  const options = [{ value: "a", label: "الف" }, { value: "b", label: "ب" }];
  const { el } = mountModel(KV.KashiCombobox, null, { options, "aria-label": "انتخاب" });
  assert.deepEqual(el.options, options);
  const p = mountModel(KV.KashiPagination, 2, { total: 10 });
  assert.equal(p.el.page, 2);
  p.model.value = 5;
  await nextTick();
  assert.equal(p.el.page, 5);
});

test("رویداد فرزند حباب‌زده v-model عنصر بیرونی را عوض نمی‌کند", async () => {
  const { model, el } = mountModel(KV.KashiAddressForm, undefined);
  const inner = el.querySelector("kashi-mobile, kashi-postal-code, kashi-province-select");
  assert.ok(inner, "فرم نشانی فیلدهای داخلی دارد");
  // فرم نشانی با تغییر هر فیلد داخلی خودش هم kashi-change می‌فرستد؛ مدل باید کل نشانی باشد، نه مقدار فیلد داخلی
  inner.dispatchEvent(new CustomEvent("kashi-change", { bubbles: true, detail: { value: "x" } }));
  await nextTick();
  assert.notEqual(model.value, "x");
  assert.deepEqual(model.value, el.value);
  assert.equal(typeof model.value, "object");
});

test("گزینه‌هایی که بعداً از سرور می‌رسند در KashiSelect دیده می‌شوند و انتخاب کاربر می‌ماند", async () => {
  const cities = ref(["تهران"]), city = ref("تهران"), host = document.createElement("div");
  document.body.replaceChildren(host);
  const app = createApp({ render: () => h(KV.KashiSelect, { label: "شهر", modelValue: city.value }, () => cities.value.map((c) => h("option", { value: c, key: c }, c))) });
  app.mount(host);
  cities.value = ["تهران", "کاشان", "رشت"];
  await nextTick();
  await nextTick();
  assert.deepEqual(host.firstElementChild.options.map((o) => o.value), ["تهران", "کاشان", "رشت"]);
  assert.equal(host.firstElementChild.value, "تهران");
  app.unmount();
});

test(":words=\"false\" پیش‌فرضِ روشن را خاموش می‌کند و :required=\"false\" ویژگی را برمی‌دارد", () => {
  const { el } = mountModel(KV.KashiInput, "", { required: false });
  assert.equal(el.hasAttribute("required"), false);
  const host = document.createElement("div");
  document.body.replaceChildren(host);
  createApp({ render: () => h(KV.KashiMoney, { value: 1000, words: false }) }).mount(host);
  assert.doesNotMatch(host.textContent, /هزار/);
});
