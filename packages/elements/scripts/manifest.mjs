// فهرست ماشینی همهٔ عنصرها در dist/manifest.json: تگ، فایل ماژول، ویژگی‌ها، propertyها و مدل دوطرفه.
// از روی خود عنصرهای ساخته‌شده (در happy-dom) خوانده می‌شود تا با کد یکی بماند.
// @kashi-ui/vue و @kashi-ui/svelte کامپوننت‌هایشان را از همین فایل می‌سازند.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
await import(new URL("../test/setup.mjs", import.meta.url));
const { HTMLBase, attributeOnly } = await import(new URL("../dist/base.js", import.meta.url));
const { KASHI_ELEMENTS } = await import(new URL("../dist/index.js", import.meta.url));

// تگ ← ماژول (فایل src که define می‌کند)
const moduleOf = {};
// slotهایی که خود کلاس یا توضیحش نام برده است؛ Svelte فرزندِ slot="…" را جدا می‌فرستد و پوشش باید نام‌ها را بداند
const slotsOf = {};
// ویژگی‌هایی که پیش‌فرضشان روشن است و فقط با "false" خاموش می‌شوند (words، collapsible)؛ برداشتن ویژگی خاموششان نمی‌کند
const onOf = {};
const bodies = {};
for (const f of readdirSync(`${root}/src`).filter((f) => f.endsWith(".ts"))) {
  const src = readFileSync(`${root}/src/${f}`, "utf8");
  const starts = [...src.matchAll(/(?:\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*)?(?:export )?(?:abstract )?class (\w+)(?: extends (\w+))?/g)];
  starts.forEach((m, i) => { bodies[m[1]] = { text: src.slice(m.index, starts[i + 1]?.index), base: m[2] }; });
}
/** متن کلاس همراه کلاس‌های پایه‌اش */
const textOf = (c) => (bodies[c] ? bodies[c].text + textOf(bodies[c].base) : "");
const found = (text, re) => [...new Set([...text.matchAll(re)].map((x) => x.slice(1).find(Boolean)))].sort();
for (const f of readdirSync(`${root}/src`).filter((f) => f.endsWith(".ts"))) {
  const src = readFileSync(`${root}/src/${f}`, "utf8");
  for (const m of src.matchAll(/define\("(kashi-[a-z-]+)", *(\w+)/g)) {
    moduleOf[m[1]] = f.replace(/\.ts$/, "");
    const text = textOf(m[2]);
    slotsOf[m[1]] = found(text, /(?<![\w-])slot=["']([a-z-]+)["']|takeSlot\(this, "([a-z-]+)"\)|getAttribute\("slot"\) === "([a-z-]+)"/g);
    onOf[m[1]] = found(text, /getAttribute\("([a-z-]+)"\) [!=]== "false"|bool\(this, "([a-z-]+)", true\)/g);
  }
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
  // HTMLBase خودش property ندارد؛ در happy-dom چند روکش (innerHTML) دارد که API نیست
  for (let p = C.prototype; p && p !== HTMLBase.prototype; p = Object.getPrototypeOf(p)) {
    for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) if (d.set && !attributeOnly.has(d.set) && !LIFECYCLE.has(k) && !k.startsWith("_")) props.add(k);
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
    ...(slotsOf[tag]?.length ? { slots: slotsOf[tag] } : {}),
    ...(onOf[tag]?.length ? { onByDefault: onOf[tag] } : {}),
    // منسوخ: static deprecated = "پیام" روی کلاس عنصر، static deprecatedAttributes = ["…"] برای ویژگی‌ها و propertyها.
    // scripts/api-surface.mjs حذف این‌ها را در نسخهٔ اصلی بعدی مجاز می‌داند (/docs/versioning/)
    ...(C.deprecated ? { deprecated: String(C.deprecated) } : {}),
    ...(C.deprecatedAttributes?.length ? { deprecatedAttributes: [...C.deprecatedAttributes] } : {}),
  };
});

writeFileSync(`${root}/dist/manifest.json`, JSON.stringify({ version: JSON.parse(readFileSync(`${root}/package.json`, "utf8")).version, elements }, null, 2) + "\n");
console.log(`manifest: ${elements.length} elements, ${elements.filter((e) => e.model).length} with a two-way model`);
process.exit(0);
