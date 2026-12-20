// افزونهٔ وردپرس با @kashi-ui/elements/manifest.json هم‌خوان است: هر عنصر manifest بلوک، شورت‌کد و ویجت المنتور دارد.
// اگر عنصری به manifest اضافه شود و ساخت افزونه آن را نیاورد، این تست شکست می‌خورد.
//   node --test apps/wordpress/test/*.test.mjs   (پس از npm run build)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const repo = (p) => fileURLToPath(new URL(`../../../${p}`, import.meta.url));

execFileSync(process.execPath, [here("scripts/build.mjs")], { stdio: "pipe" });

const manifest = JSON.parse(readFileSync(repo("packages/elements/dist/manifest.json"), "utf8"));
const elementsPhp = readFileSync(here("kashi/generated/elementor-widgets.php"), "utf8");
const defOf = (tag) => {
  const file = here(`kashi/generated/elements/${tag.replace(/^kashi-/, "")}.php`);
  return existsSync(file) ? readFileSync(file, "utf8") : "";
};
const report = JSON.parse(readFileSync(here("build-report.json"), "utf8"));

test("every element in the manifest is in the plugin (block, shortcode, widget)", () => {
  const missing = manifest.elements.filter((e) => !defOf(e.tag)).map((e) => e.tag);
  assert.deepEqual(missing, [], `در افزونه نیست: ${missing.join(", ")}`);
  const noWidget = manifest.elements.filter((e) => !elementsPhp.includes(`const KASHI_TAG = '${e.tag}';`)).map((e) => e.tag);
  assert.deepEqual(noWidget, [], `ویجت المنتور ندارد: ${noWidget.join(", ")}`);
  assert.equal(report.elements, manifest.elements.length);
  assert.equal(report.version, manifest.version);
});

test("every attribute of every element becomes a control", () => {
  for (const e of manifest.elements) {
    const block = defOf(e.tag);
    for (const a of e.attributes) assert.ok(block.includes(`'${a}' => array(`), `${e.tag}: ${a}`);
  }
});

test("hand-written code never names a component (all of it comes from the manifest)", () => {
  const dirs = ["kashi/includes", "kashi/includes/integrations", "kashi/assets/js"];
  const fieldKinds = new Set(["kashi-national-id", "kashi-legal-id", "kashi-mobile", "kashi-landline", "kashi-card-number", "kashi-iban", "kashi-postal-code", "kashi-date-picker", "kashi-province-select", "kashi-city-select"]);
  for (const dir of dirs) {
    for (const f of readdirSync(here(dir)).filter((f) => /\.(php|js)$/.test(f))) {
      // Form fields (class-kashi-fields.php) and WooCommerce pick specific fields on purpose.
      if (f === "class-kashi-fields.php" || f === "class-kashi-woocommerce.php") continue;
      const src = readFileSync(here(`${dir}/${f}`), "utf8");
      for (const e of manifest.elements) {
        if (fieldKinds.has(e.tag)) continue;
        assert.ok(!new RegExp(`['"]${e.tag}['"]`).test(src), `${dir}/${f} names ${e.tag}; generate it from the manifest instead`);
      }
    }
  }
});

test("every translatable string has a Persian translation", () => {
  assert.deepEqual(report.untranslated, [], "add these to apps/wordpress/i18n/fa_IR.json");
  const pot = readFileSync(here("kashi/languages/kashi.pot"), "utf8");
  const po = readFileSync(here("kashi/languages/kashi-fa_IR.po"), "utf8");
  assert.equal((pot.match(/^msgid /gm) ?? []).length, (po.match(/^msgid /gm) ?? []).length);
  assert.ok(!/^msgstr ""\n\n/m.test(po.split("\n\n").slice(1).join("\n\n") + "\n\n"), "empty msgstr in kashi-fa_IR.po");
});

test("every Persian block/widget title is a short component name, not a piece of a description", () => {
  const titles = report.titles ?? {};
  assert.deepEqual(Object.keys(titles).sort(), manifest.elements.map((e) => e.tag).sort());
  const bad = Object.entries(titles).filter(([, t]) => {
    if (!t || /^[0-9۰-۹]/.test(t)) return true; // «۳۱ استان»، «۱۲۷۸ شهر»
    if (/(^|\s)که(\s|$)/.test(t)) return true; // «فیلد متنی که…»
    if (/[«»"“”'<]/.test(t)) return true; // «در حال نوشتن…»، «تاریخ شمسی در یک <time>»
    return t.trim().split(/\s+/).length > 4;
  });
  assert.deepEqual(bad, [], "give these a short Persian name in apps/wordpress/i18n/fa_IR.json");
  const seen = {};
  for (const [tag, t] of Object.entries(titles)) (seen[t] ??= []).push(tag);
  const dup = Object.entries(seen).filter(([, tags]) => tags.length > 1);
  assert.deepEqual(dup, [], "two components share one Persian title");
  const po = readFileSync(here("kashi/languages/kashi-fa_IR.po"), "utf8");
  for (const t of Object.values(titles)) assert.ok(po.includes(`msgstr "${t}"`), `not in kashi-fa_IR.po: ${t}`);
});

/** سلکتورهای یک فایل CSS، بدون @media و @keyframes */
function selectorsOf(css) {
  const out = [];
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@(keyframes|font-face|property)[^{]*\{(?:[^{}]|\{[^{}]*\})*\}/g, "");
  for (const [, head] of clean.matchAll(/([^{};]+)\{/g)) {
    if (head.trim().startsWith("@")) continue;
    let depth = 0;
    let one = "";
    for (const ch of head + ",") {
      if (ch === "(") depth++;
      if (ch === ")") depth--;
      if (ch === "," && !depth) {
        out.push(one.trim());
        one = "";
      } else one += ch;
    }
  }
  return out;
}

test("Kashi CSS for WordPress never styles the theme (body, headings, buttons) outside Kashi elements", () => {
  const files = ["kashi-core.css", ...readdirSync(here("kashi/assets/vendor/css/c")).map((f) => `c/${f}`)];
  assert.ok(files.length > 80);
  for (const f of files) {
    for (const s of selectorsOf(readFileSync(here(`kashi/assets/vendor/css/${f}`), "utf8"))) {
      const scoped = /[.]k-|kashi-|\[data-(kashi|theme|contrast)/.test(s) || /^:(root|host|where\(:root)/.test(s) || /^::?(view-transition|selection)/.test(s);
      assert.ok(scoped, `${f}: unscoped rule: ${s}`);
    }
  }
});

test("component CSS beats theme styles on buttons, inputs and tables", () => {
  // لایهٔ CSS همیشه به استایل بی‌لایهٔ پوسته می‌بازد؛ با @layer دکمه‌ها رنگ و قاب پوسته را می‌گرفتند.
  for (const f of ["kashi-core.css", "c/button.css", "c/input.css", "c/table.css"]) {
    assert.ok(!/@layer/.test(readFileSync(here(`kashi/assets/vendor/css/${f}`), "utf8")), `${f} uses @layer`);
  }
  assert.match(readFileSync(here("kashi/assets/vendor/css/c/button.css"), "utf8"), /:not\(#_#_\)\.k-btn\{/);
});
