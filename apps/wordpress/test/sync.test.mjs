// افزونهٔ وردپرس با @kashi-ui/elements/manifest.json هم‌خوان است: هر عنصر manifest بلوک، شورت‌کد و ویجت المنتور دارد.
// اگر عنصری به manifest اضافه شود و ساخت افزونه آن را نیاورد، این تست شکست می‌خورد.
//   node --test apps/wordpress/test/*.test.mjs   (پس از npm run build)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const repo = (p) => fileURLToPath(new URL(`../../../${p}`, import.meta.url));

execFileSync(process.execPath, [here("scripts/build.mjs")], { stdio: "pipe" });

const manifest = JSON.parse(readFileSync(repo("packages/elements/dist/manifest.json"), "utf8"));
const elementsPhp = readFileSync(here("kashi/generated/elementor-widgets.php"), "utf8");
const defsPhp = readFileSync(here("kashi/generated/elements.php"), "utf8");
const report = JSON.parse(readFileSync(here("build-report.json"), "utf8"));

test("every element in the manifest is in the plugin (block, shortcode, widget)", () => {
  const missing = manifest.elements.filter((e) => !defsPhp.includes(`\t'${e.tag}' => array(`)).map((e) => e.tag);
  assert.deepEqual(missing, [], `در افزونه نیست: ${missing.join(", ")}`);
  const noWidget = manifest.elements.filter((e) => !elementsPhp.includes(`const KASHI_TAG = '${e.tag}';`)).map((e) => e.tag);
  assert.deepEqual(noWidget, [], `ویجت المنتور ندارد: ${noWidget.join(", ")}`);
  assert.equal(report.elements, manifest.elements.length);
  assert.equal(report.version, manifest.version);
});

test("every attribute of every element becomes a control", () => {
  for (const e of manifest.elements) {
    const start = defsPhp.indexOf(`\t'${e.tag}' => array(`);
    const block = defsPhp.slice(start, defsPhp.indexOf("\n\t),", start));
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

test("Kashi CSS for WordPress never styles the theme (body, headings, buttons) outside Kashi elements", () => {
  const css = readFileSync(here("kashi/assets/vendor/css/kashi-wp.css"), "utf8");
  const base = css.slice(css.indexOf("@layer kashi.base {") + "@layer kashi.base {".length, css.indexOf("@layer kashi.components {")).replace(/\/\*[\s\S]*?\*\//g, "");
  assert.ok(base.length > 100);
  for (const rule of base.matchAll(/([^{};]+)\{/g)) {
    const selectors = rule[1].trim();
    if (!selectors || selectors.startsWith("@")) continue;
    for (const s of selectors.split(/,(?![^(]*\))/).map((x) => x.trim())) {
      assert.ok(s.startsWith(".k-") || s.startsWith(":where(kashi-"), `unscoped base rule: ${s}`);
    }
  }
});
