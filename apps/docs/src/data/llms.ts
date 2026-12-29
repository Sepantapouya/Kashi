// متن llms.txt و llms-full.txt (llmstxt.org) از همان مبدل سرور MCP کاشی؛ هر دو همیشه یک متن دارند
// عددها، نسخه، مقاله‌ها و صفحه‌ها همه از روی خود پروژه ساخته می‌شوند تا با هر انتشار بدون دست زدن به این فایل تازه بمانند.
import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { icons } from "@kashi-ui/icons";
import reactPkg from "../../../../packages/react/package.json";
import { collectDocs, mdxToMarkdown } from "../../../../packages/mcp/src/docs-to-md.mjs";
import { featured } from "./featured";
import { nav } from "./nav";
import { ELEMENT_DOCS } from "./elements";
import { devicesOf } from "./devices";
import { GUIDELINES } from "./guidelines";

const site = "https://kashi.sepantapouya.com";

const intro = `# Kashi (کاشی)

> Kashi is an open-source, RTL-first Persian design system: accessible React components (@kashi-ui/react), framework-agnostic CSS (@kashi-ui/css), design tokens, ${Object.keys(icons).length} icons in six styles and Persian utilities such as Jalali dates and national ID, IBAN and card validation. MIT licensed.

Current version: ${reactPkg.version} ([changelog](${site}/docs/changelog/)). New in ${featured.since}: [${featured.title}](${site}${featured.href}). The pages below are in Persian; component pages also have an English version under ${site}/en/docs/.

Setup: \`npm i @kashi-ui/react @kashi-ui/css\`, import "@kashi-ui/css" once at the app root and set \`<html lang="fa" dir="rtl">\`. Without React, use the \`k-*\` CSS classes from each page's HTML example, and for interactive components the \`<kashi-*>\` web components from @kashi-ui/elements (each component page has a "وب کامپوننت" section with install, attributes and events). In Tailwind projects, \`@kashi-ui/tailwind\` exposes the same tokens as classes (\`bg-secondary\`, \`border-brand\`, \`rounded-lg\`). For form validation, \`@kashi-ui/schemas\` has ready Zod and Yup schemas (\`@kashi-ui/schemas/zod\`, \`/yup\`): nationalId(), iranMobile(), cardNumber(), iban(), postalCode(), jalaliDate(), price(), bill(), plate() with Persian messages and normalized output. To catch Persian-text and RTL mistakes (Arabic ي/ك, missing ZWNJ, Latin digits in Persian text, margin-left, ml-4, unmirrored arrows), add \`@kashi-ui/eslint-plugin\` (\`kashi.configs.react\`) and \`@kashi-ui/stylelint-plugin\` (\`extends: ["@kashi-ui/stylelint-plugin/config"]\`); both autofix. See /docs/lint/.

For coding assistants, the Kashi MCP server gives the same docs plus icon search, tokens and Persian utilities as tools: \`npx -y @kashi-ui/mcp\` (${site}/docs/ai/).
`;

type Doc = { slug: string; url: string; title: string; description: string; group: string; components: string[]; markdown: string };
const name = (d: Doc) => `${d.title}${d.components.length ? ` (${d.components.join(", ")})` : ""}`;

type Page = { url: string; title: string; description: string };

/** صفحه‌های طراحی‌شدهٔ ‎.astro متن MDX ندارند؛ دست‌کم عنوان، توضیح و نشانی‌شان در فهرست می‌آید */
function sitePages(root: string): Page[] {
  return globSync(`${root}/src/pages/docs/*.astro`).sort().map((file) => {
    const tag = /<Docs\b[^>]*>/.exec(readFileSync(file, "utf8"))?.[0] ?? "";
    const attr = (k: string) => new RegExp(`\\s${k}="([^"]*)"`).exec(tag)?.[1] ?? "";
    return { url: `${site}/docs/${basename(file, ".astro")}/`, title: attr("title"), description: attr("description") };
  }).filter((p) => p.title);
}

function articlePages(root: string): (Page & { markdown: string })[] {
  return globSync(`${root}/src/content/articles/*.mdx`).sort().map((file) => ({ url: `${site}/articles/${basename(file, ".mdx")}/`, ...mdxToMarkdown(readFileSync(file, "utf8")) }));
}

const listOf = (pages: Page[]) => pages.map((p) => `- [${p.title}](${p.url})${p.description ? `: ${p.description}` : ""}`).join("\n");

export function buildLlms() {
  // بیلد و dev از پوشهٔ apps/docs اجرا می‌شوند
  const docs: Doc[] = collectDocs(`${process.cwd()}/src/pages/docs`, nav, site, ELEMENT_DOCS, GUIDELINES, devicesOf);
  const pages = sitePages(process.cwd());
  const articles = articlePages(process.cwd());
  const groups: Record<string, Doc[]> = {};
  for (const d of docs) (groups[d.group || "Other"] ||= []).push(d);

  const index = `${intro}\n${Object.entries(groups)
    .map(([g, items]) => `## ${g}\n\n${items.map((d) => `- [${name(d)}](${d.url})${d.description ? `: ${d.description}` : ""}`).join("\n")}`)
    .join("\n\n")}\n\n## Site pages\n\n${listOf(pages)}\n\n## Articles (Persian how-to guides)\n\n${listOf(articles)}\n\n## Optional\n\n- [Full documentation in one file](${site}/llms-full.txt)\n- [Source code](https://github.com/Sepantapouya/Kashi)\n`;

  const full = `${intro}\n${docs.map((d) => `---\n\n# ${name(d)}\n\nURL: ${d.url}\n\n${d.description ? `${d.description}\n\n` : ""}${d.markdown}`).join("\n\n")}\n\n${articles.map((a) => `---\n\n# ${a.title}\n\nURL: ${a.url}\n\n${a.description}\n\n${a.markdown}`).join("\n\n")}\n`;
  return { index, full };
}

export const textResponse = (body: string) => new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
