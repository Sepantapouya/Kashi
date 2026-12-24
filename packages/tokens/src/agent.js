// راه‌اندازی دستیار هوش مصنوعی: از رنگ برند، فونت و گردی، فایل‌هایی می‌سازد که دستیار در هر گفتگو می‌خواند.
//   const { files } = agentKit({ name: "فروشگاه", brand: "#7c3aed", radius: 1.5, agents: ["claude", "cursor"] });
// صفحهٔ /docs/agent-setup/ و ابزار kashi_setup_project در سرور MCP هر دو همین تابع را صدا می‌زنند.
import { palette } from "./tokens.js";
import { createTheme } from "./theme.js";
import { brandHexScale, checkContrast, suggestBrand } from "./contrast.js";

const MCP = { command: "npx", args: ["-y", "@kashi-ui/mcp"] };
const json = (v) => JSON.stringify(v, null, 2) + "\n";
const DEFAULT_BRAND = "#0fa89b";

/** دستیارها و فایل تنظیم سرور MCP هر کدام. همه AGENTS.md را می‌خوانند؛ Claude Code از راه CLAUDE.md */
export const AGENTS = {
  claude: { name: "Claude Code", mcp: { path: ".mcp.json", lang: "json", content: json({ mcpServers: { kashi: MCP } }) } },
  codex: { name: "Codex", mcp: { path: ".codex/config.toml", lang: "toml", content: '[mcp_servers.kashi]\ncommand = "npx"\nargs = ["-y", "@kashi-ui/mcp"]\n' } },
  cursor: { name: "Cursor", mcp: { path: ".cursor/mcp.json", lang: "json", content: json({ mcpServers: { kashi: MCP } }) } },
  vscode: { name: "VS Code (Copilot)", mcp: { path: ".vscode/mcp.json", lang: "json", content: json({ servers: { kashi: MCP } }) } },
  gemini: { name: "Gemini CLI", mcp: { path: ".gemini/settings.json", lang: "json", content: json({ context: { fileName: ["AGENTS.md", "DESIGN.md"] }, mcpServers: { kashi: MCP } }) } },
};

const FRAMEWORKS = {
  react: { name: "React", pkg: "@kashi-ui/react", lang: "tsx", sample: 'import { Button } from "@kashi-ui/react";\n\n<Button variant="primary">{label}</Button>' },
  vue: { name: "Vue", pkg: "@kashi-ui/vue", lang: "vue", sample: '<script setup>\nimport { KashiButton } from "@kashi-ui/vue";\n</script>\n\n<template><KashiButton variant="primary">{label}</KashiButton></template>' },
  svelte: { name: "Svelte", pkg: "@kashi-ui/svelte", lang: "svelte", sample: '<script>\n  import { KashiButton } from "@kashi-ui/svelte";\n</script>\n\n<KashiButton variant="primary">{label}</KashiButton>' },
  html: { name: "HTML", pkg: "@kashi-ui/elements", lang: "html", sample: '<kashi-button variant="primary">{label}</kashi-button>', also: 'import "@kashi-ui/elements";\n' },
};

// این پکیج وابستگی به @kashi-ui/persian ندارد و ورودی‌اش فقط عدد خودمان است
// eslint-disable-next-line kashi/prefer-kashi-validators
const fa = (v) => String(v).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]).replace(/(?<=[۰-۹])\.(?=[۰-۹])/g, "٫");
/** نام پروژه و فونت داخل Markdown و CSS می‌روند؛ نشانه‌های هر دو برداشته می‌شود */
const clean = (s, max = 60) => String(s ?? "").replace(/[\u0000-\u001f`<>{}[\]\\;"|*#@]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const num = (v, min, max, name) => {
  if (v == null) return 1;
  if (typeof v !== "number" || !(v >= min && v <= max)) throw new RangeError(`${name} must be a number from ${min} to ${max}`);
  return v;
};

const T = {
  fa: {
    n: fa,
    radius: (r) => (r === 0 ? "تیز" : r < 1 ? "کمی گرد" : r === 1 ? "پیش‌فرض کاشی" : r <= 1.5 ? "گرد" : "خیلی گرد"),
    label: "ثبت سفارش",
    project: "این پروژه",
    design: (o) => `# زبان طراحی ${o.name}

این فایل می‌گوید رابط ${o.name} چه شکلی است. پیش از ساختن یا عوض کردن هر صفحه آن را بخوانید. سیستم طراحی [کاشی](https://kashi.sepantapouya.com) است و این تصمیم‌ها روی آن نشسته‌اند.

## رنگ برند

رنگ پایه:

\`${o.brand}\`

| پله | رنگ |
| --- | --- |
${o.scale.map(([k, v]) => `| \`--k-brand-${k}\` | \`${v}\` |`).join("\n")}

${o.pass ? "متن و دکمه‌های این رنگ در تم روشن و تیره کنتراست کافی دارند (WCAG AA)." : `**هشدار کنتراست:** ${fa(o.failed)} جفت از رنگ‌های برند به حد WCAG AA نمی‌رسد.${o.suggestion ? ` نزدیک‌ترین رنگی که می‌رسد \`${o.suggestion}\` است.` : ""} تا رنگ عوض نشده، با این رنگ متن کوچک ننویسید.`}

در کد، نام پله را ننویسید؛ توکن معنایی بنویسید تا تم تیره خودش درست شود:

| کجا | توکن |
| --- | --- |
| زمینهٔ صفحه و کارت | \`--k-bg-primary\`، \`--k-bg-secondary\`، \`--k-bg-elevated\` |
| متن | \`--k-text-primary\`، \`--k-text-secondary\`، \`--k-text-tertiary\` |
| برند | \`--k-bg-brand\` با \`--k-text-on-brand\`، \`--k-text-brand\`، \`--k-bg-brand-subtle\` |
| خط و حاشیه | \`--k-border-primary\`، \`--k-border-secondary\` |
| خطا، هشدار، موفق | \`--k-text-error\`، \`--k-text-warning\`، \`--k-text-success\` |

## فونت

متن و عنوان با \`var(--k-font-sans)\`${o.font ? `، یعنی ${o.font}. فایل فونت باید در پروژه بارگذاری شده باشد؛ اگر نبود، فونت کاشی جایش می‌نشیند` : "، یعنی فونت کاشی که همراه پکیج CSS است"}. اندازه‌ها از \`--k-text-xs\` تا \`--k-text-3xl\` می‌آیند. فاصلهٔ حروف متن فارسی را عوض نکنید؛ حروف از هم جدا می‌شوند.

## گوشه و تراکم

- گردی: ${o.radiusLabel} (ضریب ${fa(o.radius)}). مقدار ثابت ننویسید؛ \`--k-radius-sm\` تا \`--k-radius-2xl\` با همین ضریب عوض می‌شوند.
- تراکم: ضریب ${fa(o.density)}. فاصله‌ها از \`--k-space-1\` (۴ پیکسل) تا \`--k-space-16\`.

## چیدمان

- هر بخش یک کار اصلی دارد، پس یک دکمهٔ \`primary\`. بقیه \`secondary\` یا \`tertiary\`.
- صفحه از ۳۲۰ پیکسل به بالا بدون اسکرول افقی کار می‌کند.
- برای بارگذاری \`Skeleton\`، برای نبود داده \`EmptyState\` و برای خطا پیامی با راه‌حل بگذارید.
- حرکت فقط با \`--k-duration-*\` و \`--k-ease-*\`، و خاموش در \`prefers-reduced-motion\`.

## متن

- لحن: کوتاه، محترمانه و مستقیم. دکمه فعل دارد: «ثبت سفارش»، نه «تأیید».
- رقم‌ها فارسی، تاریخ شمسی، مبلغ با جداکننده و واحد: «۱٬۲۵۰٬۰۰۰ تومان».
- ی و ک فارسی و نیم‌فاصله: «می‌شود»، «کتاب‌ها».
`,
    agents: (o) => `# راهنمای دستیار برای ${o.name}

رابط این پروژه با سیستم طراحی فارسی کاشی و ${o.fw.name} ساخته می‌شود. تصمیم‌های ظاهری در [DESIGN.md](DESIGN.md) است.

## راه‌اندازی

\`\`\`bash
${o.install}
\`\`\`

یک بار در ریشهٔ برنامه، با همین ترتیب:

\`\`\`js
${o.entry}
\`\`\`

تگ اصلی صفحه \`<html lang="fa" dir="rtl">\` است.

## پیش از نوشتن کد

1. ببینید کاشی برای این کار کامپوننت دارد یا نه: ابزار \`kashi_search_docs\`.
2. مستندات هر کامپوننتی را که استفاده می‌کنید با \`kashi_get_docs\` بخوانید. نام ویژگی‌ها را حدس نزنید.
3. آیکون را با \`kashi_search_icons\` پیدا کنید و از \`@kashi-ui/icons\` بیاورید؛ SVG دستی نکشید.

اگر سرور MCP در دسترس نیست، https://kashi.sepantapouya.com/llms.txt را بخوانید.

\`\`\`${o.fw.lang}
${o.sample}
\`\`\`

## قاعده‌ها

- اول کامپوننت کاشی، بعد ترکیب چند کامپوننت، و فقط در آخر CSS تازه.
- رنگ، فاصله، گردی و سایه فقط با \`var(--k-…)\`؛ نه hex و نه عدد پیکسلی.
- CSS منطقی: \`margin-inline-start\`، \`inset-inline-end\`، \`text-align: start\`؛ نه left و right.
- کد ملی، موبایل، شبا، کارت و تاریخ شمسی: فیلدهای آمادهٔ کاشی و \`@kashi-ui/persian\`؛ نه regex دستی.
- هر فیلد برچسب دارد، هر دکمهٔ آیکونی \`aria-label\`، و همه‌چیز با صفحه‌کلید کار می‌کند.
- کلاس‌های داخلی \`k-*\` را بازنویسی نکنید؛ متغیرهای CSS هر کامپوننت در مستنداتش آمده است.
- فایل \`${o.cssPath}\` را دستی عوض نکنید؛ تم را از نو بسازید.

## پیش از تمام شدن

- صفحه را در تم روشن و تیره، و در عرض موبایل ببینید.
- بیلد و تست‌های پروژه را اجرا کنید.
- \`npx @kashi-ui/codemod@latest health\` می‌گوید چیزی منسوخ یا جا مانده یا نه. روی همین کامپیوتر اجرا می‌شود و فایلی را عوض نمی‌کند.
`,
    css: (o) => `/* تم ${o.name}، ساختهٔ کاشی. بعد از "@kashi-ui/css" وارد شود. */\n`,
    contrast: (o) => `${fa(o.failed)} جفت از رنگ‌های برند کنتراست کافی ندارد.${o.suggestion ? ` نزدیک‌ترین رنگ مناسب: ${o.suggestion}` : ""}`,
    fontNote: (f) => `فایل فونت ${f} را خودتان در پروژه بارگذاری کنید؛ این بسته فقط نامش را می‌گذارد.`,
    empty: "/* همهٔ مقدارها پیش‌فرض کاشی است. */\n",
  },
  en: {
    n: String,
    radius: (r) => (r === 0 ? "sharp" : r < 1 ? "slightly rounded" : r === 1 ? "Kashi default" : r <= 1.5 ? "rounded" : "very rounded"),
    label: "ثبت سفارش",
    project: "this project",
    design: (o) => `# ${o.name} design language

This file describes how the ${o.name} interface looks. Read it before you build or change a screen. The design system is [Kashi](https://kashi.sepantapouya.com); these decisions sit on top of it.

## Brand colour

Base colour: \`${o.brand}\`

| Step | Colour |
| --- | --- |
${o.scale.map(([k, v]) => `| \`--k-brand-${k}\` | \`${v}\` |`).join("\n")}

${o.pass ? "Text and buttons in this colour have enough contrast in the light and dark themes (WCAG AA)." : `**Contrast warning:** ${o.failed} brand colour pairs do not reach WCAG AA.${o.suggestion ? ` The nearest colour that does is \`${o.suggestion}\`.` : ""} Until the colour changes, do not set small text in it.`}

In code, use semantic tokens instead of a step, so the dark theme works by itself:

| Where | Token |
| --- | --- |
| Page and card backgrounds | \`--k-bg-primary\`, \`--k-bg-secondary\`, \`--k-bg-elevated\` |
| Text | \`--k-text-primary\`, \`--k-text-secondary\`, \`--k-text-tertiary\` |
| Brand | \`--k-bg-brand\` with \`--k-text-on-brand\`, \`--k-text-brand\`, \`--k-bg-brand-subtle\` |
| Lines and borders | \`--k-border-primary\`, \`--k-border-secondary\` |
| Error, warning, success | \`--k-text-error\`, \`--k-text-warning\`, \`--k-text-success\` |

## Font

Text and headings use \`var(--k-font-sans)\`${o.font ? `, which is ${o.font}. The project must load the font file; without it the Kashi font takes its place` : ", which is the Kashi font shipped with the CSS package"}. Sizes run from \`--k-text-xs\` to \`--k-text-3xl\`. Never set letter-spacing on Persian text; it breaks the joined letters.

## Corners and density

- Radius: ${o.radiusLabel} (factor ${o.radius}). Do not write fixed values; \`--k-radius-sm\` to \`--k-radius-2xl\` follow this factor.
- Density: factor ${o.density}. Spacing runs from \`--k-space-1\` (4px) to \`--k-space-16\`.

## Layout

- Each section has one main action, so one \`primary\` button. The rest are \`secondary\` or \`tertiary\`.
- Screens work from 320px up with no horizontal scrolling.
- Use \`Skeleton\` while loading, \`EmptyState\` when there is no data, and an error message that says how to fix the problem.
- Animate only with \`--k-duration-*\` and \`--k-ease-*\`, and switch motion off for \`prefers-reduced-motion\`.

## Text

- Tone: short, polite and direct. Buttons carry a verb: «ثبت سفارش» (place order), not «تأیید» (OK).
- Persian digits, Jalali dates, and amounts with separators and a unit: «۱٬۲۵۰٬۰۰۰ تومان».
- Persian ی and ک, and the zero-width non-joiner: «می‌شود», «کتاب‌ها».
`,
    agents: (o) => `# Agent guide for ${o.name}

The interface is built with Kashi, a Persian right-to-left design system, and ${o.fw.name}. Visual decisions are in [DESIGN.md](DESIGN.md).

## Setup

\`\`\`bash
${o.install}
\`\`\`

Once at the root of the app, in this order:

\`\`\`js
${o.entry}
\`\`\`

The root tag is \`<html lang="fa" dir="rtl">\`.

## Before you write code

1. Check whether Kashi already has a component for the job: \`kashi_search_docs\`.
2. Read the docs of every component you use with \`kashi_get_docs\`. Never guess attribute names.
3. Find icons with \`kashi_search_icons\` and import them from \`@kashi-ui/icons\`; do not draw SVGs by hand.

If the MCP server is not available, read https://kashi.sepantapouya.com/llms.txt.

\`\`\`${o.fw.lang}
${o.sample}
\`\`\`

## Rules

- First a Kashi component, then a combination of components, and only then new CSS.
- Colour, spacing, radius and shadow only through \`var(--k-…)\`; no hex values and no pixel numbers.
- Logical CSS: \`margin-inline-start\`, \`inset-inline-end\`, \`text-align: start\`; not left and right.
- National ID, mobile, IBAN, card and Jalali dates: use Kashi's ready-made fields and \`@kashi-ui/persian\`, not a hand-written regex.
- Every field has a label, every icon button an \`aria-label\`, and everything works from the keyboard.
- Do not override internal \`k-*\` classes; each component's CSS variables are in its docs.
- Do not edit \`${o.cssPath}\` by hand; generate the theme again.

## Before you finish

- Look at the screen in the light and dark themes and at a phone width.
- Run the project's build and tests.
- \`npx @kashi-ui/codemod@latest health\` tells you whether anything is deprecated or missing. It runs on this computer and changes no files.
`,
    css: (o) => `/* ${o.name} theme, generated by Kashi. Import after "@kashi-ui/css". */\n`,
    contrast: (o) => `${o.failed} brand colour pairs do not have enough contrast.${o.suggestion ? ` The nearest colour that does: ${o.suggestion}` : ""}`,
    fontNote: (f) => `Load the ${f} font file in your project yourself; this kit only sets its name.`,
    empty: "/* Every value is Kashi's default. */\n",
  },
};

/**
 * فایل‌های راه‌اندازی دستیار: AGENTS.md، DESIGN.md، CSS برند، CLAUDE.md (برای Claude Code) و تنظیم سرور MCP هر دستیار.
 * @param {object} [o]
 * @param {string} [o.name] نام پروژه
 * @param {string} [o.brand] رنگ برند، مثل "#7c3aed"
 * @param {number} [o.radius] ضریب گردی، ۰ تا ۳
 * @param {number} [o.density] ضریب تراکم، ۰٫۷۵ تا ۱٫۲۵
 * @param {string} [o.fontFamily]
 * @param {keyof typeof FRAMEWORKS} [o.framework]
 * @param {(keyof typeof AGENTS)[]} [o.agents]
 * @param {"fa"|"en"} [o.lang] زبان راهنماها
 */
export function agentKit({ name, brand, radius, density, fontFamily, framework = "react", agents = ["claude"], lang = "fa" } = {}) {
  const t = Object.hasOwn(T, lang) ? T[lang] : null, fw = Object.hasOwn(FRAMEWORKS, framework) ? FRAMEWORKS[framework] : null;
  if (!t) throw new RangeError(`Unknown lang "${lang}". Use fa or en.`);
  if (!fw) throw new RangeError(`Unknown framework "${framework}". Use one of: ${Object.keys(FRAMEWORKS).join(", ")}.`);
  const unknown = agents.find((a) => !Object.hasOwn(AGENTS, a));
  if (unknown !== undefined) throw new RangeError(`Unknown agent "${unknown}". Use one of: ${Object.keys(AGENTS).join(", ")}.`);
  if (brand && !/^#[0-9a-f]{6}$/i.test(brand)) throw new RangeError(`brand must be a six-digit hex color such as #7c3aed`);
  const own = brand && brand.toLowerCase() !== DEFAULT_BRAND ? brand.toLowerCase() : undefined;
  const font = clean(fontFamily) || undefined;
  const r = num(radius, 0, 3, "radius"), d = num(density, 0.75, 1.25, "density");
  const { results, pass } = checkContrast({ brand: own });
  const cssPath = "kashi-theme.css";
  const o = {
    name: clean(name) || t.project, fw, cssPath, font, radius: r, density: d, radiusLabel: t.radius(r),
    brand: own ?? DEFAULT_BRAND, scale: Object.entries(own ? brandHexScale(own) : palette.firoozeh),
    pass, failed: results.filter((x) => !x.high && !x.pass).length, suggestion: pass ? null : suggestBrand(own),
    install: `npm i ${fw.pkg} @kashi-ui/css`,
    entry: `import "@kashi-ui/css";\n${fw.also ?? ""}import "./${cssPath}";`,
    sample: fw.sample.replace("{label}", t.label),
  };
  const css = createTheme({ brand: own, radius: r === 1 ? undefined : r, density: d === 1 ? undefined : d, fontFamily: font });
  const files = [
    { path: "AGENTS.md", lang: "md", content: t.agents(o) },
    { path: "DESIGN.md", lang: "md", content: t.design(o) },
    { path: cssPath, lang: "css", content: t.css(o) + (css || t.empty) },
  ];
  const picked = [...new Set(agents)];
  // Claude Code خودش CLAUDE.md را می‌خواند؛ با @ همان دو فایل وارد می‌شوند تا متن دو جا نباشد
  if (picked.includes("claude")) files.push({ path: "CLAUDE.md", lang: "md", content: "@AGENTS.md\n@DESIGN.md\n" });
  for (const a of picked) files.push({ ...AGENTS[a].mcp });
  return { files, install: o.install, warnings: [!pass && t.contrast(o), font && t.fontNote(font)].filter(Boolean), suggestion: o.suggestion };
}
