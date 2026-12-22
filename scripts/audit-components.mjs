// هر صفحهٔ کامپوننت در مستندات را با همهٔ جاهایی که یک کامپوننت باید باشد مقایسه می‌کند:
// منو، کارت گالری، توضیح انگلیسی، راهنمای استفاده، فیگما، وب کامپوننت (و در نتیجه Vue و Svelte)، Flutter.
//   node scripts/audit-components.mjs            جدول کامل
//   node scripts/audit-components.mjs --missing  فقط کمبودها
import { readFileSync, readdirSync, existsSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const docs = "apps/docs/src";
const pages = ["components", "persian"].flatMap((sec) =>
  readdirSync(`${docs}/pages/docs/${sec}`).filter((f) => f.endsWith(".mdx")).map((f) => ({ sec, slug: f.replace(".mdx", "") })),
);
const nav = read(`${docs}/data/nav.ts`);
const gallery = read(`${docs}/components/Gallery.astro`);
const previews = read(`${docs}/components/Previews.tsx`);
const en = read(`${docs}/data/en.ts`);
const guide = read(`${docs}/data/guidelines.ts`);
const elements = read(`${docs}/data/elements.ts`);
const figma = readdirSync("apps/figma-plugin/src").filter((f) => f.endsWith(".js")).map((f) => read(`apps/figma-plugin/src/${f}`)).join("\n");
const vue = existsSync("packages/vue/src/index.ts") ? read("packages/vue/src/index.ts") : "";
const flutterDoc = existsSync(`${docs}/pages/docs/flutter.mdx`) ? read(`${docs}/pages/docs/flutter.mdx`) : "";
// Persian pages the Flutter package covers today
const FLUTTER = {
  "persian/input": "NationalIdField…PriceField", "persian/date-picker": "showJalaliDatePicker, JalaliDateField", "persian/utilities": "persian.dart",
  "persian/otp": "KashiOtp", "persian/price-range": "KashiPriceRange", "persian/time-picker": "KashiTimeField, showKashiTimePicker", "persian/date-range": "JalaliDateRangeField, showJalaliDateRangePicker",
  "components/button": "KashiButton", "components/card": "KashiCard", "components/input": "KashiField", "components/select": "KashiSelect", "components/checkbox": "KashiCheckbox",
  "components/radio": "KashiRadioGroup", "components/switch": "KashiSwitch", "components/number-input": "KashiNumberInput", "components/slider": "KashiRangeSlider",
  "components/dialog": "showKashiDialog, KashiDialog", "components/drawer": "showKashiDrawer", "components/bottom-sheet": "showKashiBottomSheet", "components/toast": "KashiToaster, showKashiToast",
  "components/tooltip": "KashiTooltip", "components/popover": "KashiPopover", "components/dropdown-menu": "KashiMenu",
  "components/tabs": "KashiTabs", "components/segmented-control": "KashiSegmentedControl", "components/badge": "KashiBadge", "components/alert": "KashiAlert", "components/banner": "KashiBanner",
  "components/avatar": "KashiAvatar, KashiAvatarGroup", "components/divider": "KashiDivider", "components/skeleton": "KashiSkeleton", "components/progress": "KashiProgress, KashiProgressRing, KashiSpinner",
  "components/empty-state": "KashiEmptyState", "components/accordion": "KashiAccordion", "components/table": "KashiDataTable", "components/description-list": "KashiDescriptionList", "components/pagination": "KashiPagination",
  "components/navigation-bar": "KashiNavigationBar", "components/list": "KashiList, KashiListItem", "components/fab": "KashiFab, KashiFabMenu", "components/split-button": "KashiSplitButton",
  "components/gauge": "KashiGauge", "components/activity-rings": "KashiActivityRings", "components/wheel-picker": "JalaliWheelPicker, KashiTimeWheelPicker", "components/persona": "KashiPersona",
  "components/info-label": "KashiInfoLabel", "components/link": "KashiLink", "components/toolbar": "KashiToolbar",
};

const pascal = (t) => t.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());
const q = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const has = (src, re) => new RegExp(re).test(src);
const rows = pages.map(({ sec, slug }) => {
  const path = `${sec}/${slug}`;
  // a page with no interactive behaviour (pure display or a guide) may legitimately have no web component
  const el = has(elements, `["'\`]/docs/${q(path)}/?["'\`]`) || has(elements, `["'\`]${q(path)}["'\`]`);
  const tags = el ? [...elements.split(new RegExp(`["'\`](?:/docs/)?${q(path)}/?["'\`]`))[1].slice(0, 400).matchAll(/kashi-[a-z-]+/g)].map((m) => m[0]) : [];
  return {
    page: path,
    nav: has(nav, `/docs/${q(path)}/`),
    gallery: has(gallery, `["']${q(slug)}["']`) && has(previews, `(^|\\s)(["']${q(slug)}["']|${q(slug)}):\\s*[<(]`),
    en: has(en, `["']${q(slug)}["']`),
    guide: has(guide, `\\[\`\\$\\{[PC]\\}${q(slug)}/\`\\]`),
    webComponent: el,
    flutter: Boolean(FLUTTER[path]) && flutterDoc.length > 0,
  };
});

const cols = ["nav", "gallery", "en", "guide", "webComponent", "flutter"];
const only = process.argv.includes("--missing");
const shown = only ? rows.filter((r) => cols.slice(0, 5).some((c) => !r[c])) : rows;
console.log(["page".padEnd(28), ...cols.map((c) => c.padEnd(12))].join(""));
for (const r of shown) console.log([r.page.padEnd(28), ...cols.map((c) => (r[c] ? "✓" : "·").padEnd(12))].join(""));
console.log(`\n${rows.length} pages (Figma: every page is checked by apps/figma-plugin/test/run.mjs)`);
// every web component must have a Vue and a Svelte wrapper
const els = [...read("packages/elements/src/index.ts").matchAll(/["'](kashi-[a-z-]+)["']/g)].map((m) => m[1]);
const svelte = readdirSync("packages/svelte/src/components").join(" ");
const tagSet = [...new Set(els)];
const noVue = tagSet.filter((t) => !vue.includes(pascal(t)));
const noSvelte = tagSet.filter((t) => !svelte.includes(pascal(t)));
console.log(`web components ${tagSet.length}; without Vue: ${noVue.join(", ") || "none"}; without Svelte: ${noSvelte.join(", ") || "none"}`);
for (const c of cols) console.log(`${c.padEnd(13)} ${rows.filter((r) => r[c]).length}/${rows.length}`);
