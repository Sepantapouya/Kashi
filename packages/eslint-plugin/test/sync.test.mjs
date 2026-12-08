// تست هم‌خوانی: لینتر باید با هر قابلیت تازهٔ کاشی و هر نسخهٔ تازهٔ Tailwind هم‌قدم بماند.
// اگر کاشی اعتبارسنج، آیکون جهت‌دار یا توکن تازه‌ای بگیرد، یا Tailwind کلاس فیزیکی تازه‌ای اضافه کند،
// و لینتر آن را پوشش ندهد، این تست قرمز می‌شود و می‌گوید کجا را به‌روز کنید.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as persian from "@kashi-ui/persian";
import * as schemas from "@kashi-ui/schemas/zod";
import { iconNames } from "@kashi-ui/icons";
import { __unstable__loadDesignSystem as loadDesignSystem } from "tailwindcss";
import plugin, { RULE_GROUPS } from "../dist/index.js";
import { isDirectionalIconName } from "../dist/rules/directional-icon.js";
import { VALIDATORS, SUGGESTED_TOOLS } from "../dist/rules/prefer-kashi-validators.js";
import { KASHI_DATA } from "../dist/tokens.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

// اعتبارسنج‌هایی از @kashi-ui/persian که regex دستی‌شان قابل تشخیص نیست، با دلیل
const UNCOVERED = {
  isValidPlate: "پلاک حروف فارسی دارد و الگوی regex ثابتی ندارد",
  isValidBillId: "شناسهٔ قبض طول متغیر دارد؛ regex آن با هر عدد دیگری یکی است",
  isValidPaymentId: "شناسهٔ پرداخت طول متغیر دارد",
  isValidEconomicCode: "کد اقتصادی ۱۲ یا ۱۴ رقمی و بدون نشانهٔ متمایز",
  isValidTaxId: "شناسهٔ مالیاتی الگوی متمایز ندارد",
  isValidJalaliDate: "تاریخ با regex اعتبارسنجی نمی‌شود (روز ماه، سال کبیسه)",
  isValidTime: "ساعت الگوی رایج و بی‌خطری است",
};

test("هر اعتبارسنج @kashi-ui/persian یا در prefer-kashi-validators است یا در UNCOVERED با دلیل", () => {
  const covered = new Set(Object.values(VALIDATORS).flatMap((v) => v.tool.split(" / ")));
  const missing = Object.keys(persian).filter((k) => /^isValid/.test(k) && !covered.has(k) && !(k in UNCOVERED));
  assert.deepEqual(missing, [], `اعتبارسنج تازه در @kashi-ui/persian: ${missing.join("، ")}. به VALIDATORS در src/rules/prefer-kashi-validators.ts یا UNCOVERED این تست اضافه کنید.`);
  for (const k of Object.keys(UNCOVERED)) assert.ok(!(k in persian) || !covered.has(k), `${k} هم پوشش دارد و هم در UNCOVERED است`);
});

test("ابزارهایی که پیام‌ها پیشنهاد می‌دهند واقعاً در @kashi-ui/persian و @kashi-ui/schemas هستند", () => {
  for (const name of SUGGESTED_TOOLS.persian) assert.equal(typeof persian[name], "function", `@kashi-ui/persian ${name} ندارد`);
  for (const name of SUGGESTED_TOOLS.schemas) assert.equal(typeof schemas[name], "function", `@kashi-ui/schemas/zod ${name} ندارد`);
});

test("هر آیکون جهت‌دار کاشی (فلش، شورون، کرت) را directional-icon می‌شناسد", () => {
  const pascal = (n) => "Icon" + n.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join("");
  const directional = iconNames.filter((n) => /^(arrow|chevrons?|caret)(-[a-z]+)*-(left|right)$/.test(n) && !/(up|down)-(left|right)$|left-right|right-left/.test(n));
  assert.ok(directional.length >= 10, `فقط ${directional.length} آیکون جهت‌دار`);
  const missed = directional.map(pascal).filter((c) => !isDirectionalIconName(c));
  assert.deepEqual(missed, []);
  // و آیکون‌های غیرجهت‌دار هم‌نام گزارش نمی‌شوند
  for (const n of ["IconArrowUpRight", "IconArrowLeftRight", "IconChevronDown", "IconAlignLeft"]) assert.equal(isDirectionalIconName(n), false, n);
});

test("داده‌های توکن با @kashi-ui/tokens و @kashi-ui/css فعلی ساخته شده‌اند", () => {
  const tokensPkg = JSON.parse(readFileSync(join(root, "packages/tokens/package.json"), "utf8"));
  assert.equal(KASHI_DATA.version, tokensPkg.version, "داده‌ها کهنه‌اند؛ npm run build -w @kashi-ui/eslint-plugin");
  const css = readFileSync(join(root, "packages/tokens/dist/tokens.css"), "utf8");
  const names = new Set(KASHI_DATA.names);
  for (const m of css.matchAll(/(--k-[\w-]+)\s*:/g)) assert.ok(names.has(m[1]), `${m[1]} در داده‌ها نیست`);
  for (const t of ["--k-bg-brand", "--k-text-primary", "--k-space-4", "--k-radius-md", "--k-tooltip-bg"]) assert.ok(names.has(t), t);
});

test("Tailwind نصب‌شده: هر کلاسی که CSS فیزیکی (left/right) می‌سازد یا معادل منطقی درست دارد یا عمداً بی‌معادل است", async () => {
  const tw = join(root, "node_modules/tailwindcss");
  const ds = await loadDesignSystem('@import "tailwindcss/theme"; @import "tailwindcss/utilities";', {
    base: root,
    loadStylesheet: async (id, base) => ({ content: readFileSync(join(tw, id.replace(/^tailwindcss\/?/, "") + ".css"), "utf8"), base, path: id }),
  });
  const PHYSICAL = /(?:^|[\s;{])(?:-[a-z-]+-)?(?:(?:margin|padding|scroll-margin|scroll-padding|border)-(?:left|right)[a-z-]*|left|right|border-(?:top|bottom)-(?:left|right)-radius)\s*:|(?:text-align|float|clear)\s*:\s*(?:left|right)\b/;
  const LOGICAL = /inline-(start|end)|(start|end)-(start|end)-radius|:\s*(start|end|inline-start|inline-end)\b/;
  // کلاس‌هایی که CSS منطقی ندارند (یا دو طرف را با هم عوض می‌کنند و قرینه‌اند)
  const NO_EQUIVALENT = /^-?(bg|object|mask|break-(after|before)|origin|perspective-origin|mask-radial-at)-|^-?mask-x-|^-?(inset|scroll-m|scroll-p|m|p)x-|^-?inset-x-|^-?translate-x-|^-?space-x-|^-?divide-x-|^-?skew-x-|^-?scale-x-|^-?rounded-[tb](-|$)/;
  const classes = ds.getClassList().map(([c]) => c);
  const css = ds.candidatesToCss(classes);
  const physical = classes.filter((c, i) => css[i] && PHYSICAL.test(css[i]));
  assert.ok(physical.length > 200, `فقط ${physical.length} کلاس فیزیکی پیدا شد؛ تشخیص خراب است`);
  const problems = [];
  for (const c of physical) {
    const rep = persian.logicalTailwindClass(c);
    if (!rep) {
      if (!NO_EQUIVALENT.test(c)) problems.push(`${c}: معادل منطقی ندارد و در NO_EQUIVALENT هم نیست`);
      continue;
    }
    const [out] = ds.candidatesToCss([rep]);
    if (!out) problems.push(`${c} → ${rep}: Tailwind این کلاس را نمی‌شناسد`);
    else if (PHYSICAL.test(out) || !LOGICAL.test(out)) problems.push(`${c} → ${rep}: CSS منطقی نمی‌سازد`);
  }
  console.log(`  ${physical.length} کلاس فیزیکی در Tailwind ${JSON.parse(readFileSync(join(tw, "package.json"), "utf8")).version}`);
  assert.deepEqual(problems, []);
});

test("هر قانون در مستندات، README و دست‌کم یک پیکربندی آمده است", () => {
  const docs = readFileSync(join(root, "apps/docs/src/pages/docs/lint.mdx"), "utf8");
  const readme = readFileSync(join(root, "packages/eslint-plugin/README.md"), "utf8");
  const configured = new Set(["recommended", "react", "strict", "kashi"].flatMap((c) => Object.keys(plugin.configs[c].rules)));
  for (const name of Object.keys(plugin.rules)) {
    assert.ok(docs.includes(`kashi/${name}`), `kashi/${name} در apps/docs/src/pages/docs/lint.mdx نیست`);
    assert.ok(readme.includes(`kashi/${name}`), `kashi/${name} در README نیست`);
    assert.ok(configured.has(`kashi/${name}`), `kashi/${name} در هیچ پیکربندی‌ای نیست`);
    assert.ok(RULE_GROUPS[name], `گروه kashi/${name} مشخص نیست`);
    const meta = plugin.rules[name].meta;
    assert.ok(meta.docs.description && meta.docs.descriptionFa && meta.docs.url.endsWith(`#${name}`), `مستندات meta برای ${name}`);
  }
});
