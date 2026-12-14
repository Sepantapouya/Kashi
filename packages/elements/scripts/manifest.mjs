// فهرست ماشینی همهٔ عنصرها در dist/manifest.json: تگ، فایل ماژول، ویژگی‌ها، propertyها و مدل دوطرفه.
// از روی خود عنصرهای ساخته‌شده (در happy-dom) خوانده می‌شود تا با کد یکی بماند.
// @kashi-ui/vue و @kashi-ui/svelte کامپوننت‌هایشان را از همین فایل می‌سازند.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
await import(new URL("../test/setup.mjs", import.meta.url));
const { KASHI_ELEMENTS } = await import(new URL("../dist/index.js", import.meta.url));

// تگ ← ماژول (فایل src که define می‌کند)
const moduleOf = {};
for (const f of readdirSync(`${root}/src`).filter((f) => f.endsWith(".ts"))) {
  for (const m of readFileSync(`${root}/src/${f}`, "utf8").matchAll(/define\("(kashi-[a-z-]+)"/g)) moduleOf[m[1]] = f.replace(/\.ts$/, "");
}

const LIFECYCLE = new Set(["constructor", "connectedCallback", "disconnectedCallback", "attributeChangedCallback", "adoptedCallback"]);
/** مدل دوطرفه: کدام property مقدار است و پس از کدام رویدادها دوباره خوانده می‌شود */
const MODEL_OVERRIDES = {
  "kashi-dialog": { prop: "open", events: ["kashi-open", "kashi-close"] },
  "kashi-popover": { prop: "open", events: ["kashi-open", "kashi-close"] },
  "kashi-pagination": { prop: "page", events: ["kashi-change"] },
  "kashi-drawer": { prop: "open", events: ["kashi-open", "kashi-close"] },
  "kashi-bottom-sheet": { prop: "open", events: ["kashi-open", "kashi-close"] },
  "kashi-notification-center": { prop: "open", events: ["kashi-open", "kashi-close"] },
  "kashi-checkbox": { prop: "checked", events: ["kashi-change"] },
  "kashi-switch": { prop: "checked", events: ["kashi-change"] },
};

const elements = KASHI_ELEMENTS.map((tag) => {
  const C = customElements.get(tag);
  const props = new Set();
  for (let p = C.prototype; p && p !== HTMLElement.prototype; p = Object.getPrototypeOf(p)) {
    for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) if (d.set && !LIFECYCLE.has(k) && !k.startsWith("_")) props.add(k);
  }
  if (!moduleOf[tag]) throw new Error(`${tag}: no define() found in src`);
  const model = MODEL_OVERRIDES[tag] ?? (props.has("value") ? { prop: "value", events: ["kashi-change"] } : null);
  if (model && !props.has(model.prop)) throw new Error(`${tag}: model property ${model.prop} is not settable`);
  return {
    tag,
    name: tag.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase()),
    module: moduleOf[tag],
    attributes: [...(C.observedAttributes ?? [])],
    properties: [...props].sort(),
    model,
    // منسوخ: static deprecated = "پیام" روی کلاس عنصر، static deprecatedAttributes = ["…"] برای ویژگی‌ها و propertyها.
    // scripts/api-surface.mjs حذف این‌ها را در نسخهٔ اصلی بعدی مجاز می‌داند (/docs/versioning/)
    ...(C.deprecated ? { deprecated: String(C.deprecated) } : {}),
    ...(C.deprecatedAttributes?.length ? { deprecatedAttributes: [...C.deprecatedAttributes] } : {}),
  };
});

writeFileSync(`${root}/dist/manifest.json`, JSON.stringify({ version: JSON.parse(readFileSync(`${root}/package.json`, "utf8")).version, elements }, null, 2) + "\n");
console.log(`manifest: ${elements.length} elements, ${elements.filter((e) => e.model).length} with a two-way model`);
process.exit(0);
