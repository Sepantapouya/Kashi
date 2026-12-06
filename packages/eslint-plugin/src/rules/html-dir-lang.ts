import type { Rule } from "eslint";
import { DOCS, metaMessages, reporter, settings } from "../util.js";
import type { AnyNode } from "../text.js";

const MESSAGES = {
  missingDir: [
    "<html> بدون dir؛ مرورگر صفحه را چپ‌به‌راست می‌چیند. dir=\"{{dir}}\" بگذارید (نه direction در CSS)",
    "<html> has no dir; the browser lays the page out left-to-right. Add dir=\"{{dir}}\" (not CSS direction)",
  ],
  missingLang: [
    "<html> بدون lang؛ صفحه‌خوان، فونت، خط‌شکنی و ترجمهٔ خودکار زبان را نمی‌دانند. lang=\"{{lang}}\" بگذارید",
    "<html> has no lang; screen readers, fonts, hyphenation and translation can't tell the language. Add lang=\"{{lang}}\"",
  ],
  mismatch: [
    "lang=\"{{lang}}\" راست‌به‌چپ است ولی dir=\"{{dir}}\"",
    "lang=\"{{lang}}\" is a right-to-left language but dir=\"{{dir}}\"",
  ],
} as const;

const RTL_LANGS = /^(fa|ar|he|iw|ur|ps|ckb|ku-arab|yi|dv|sd|ug|syr|prs|glk|mzn|lrc|bqi)(-|$)/i;

export const htmlDirLang: Rule.RuleModule = {
  meta: {
    type: "problem",
    fixable: "code",
    docs: {
      description: "Require dir and lang on the root <html> element (Next.js app/layout, Remix root…)",
      descriptionFa: "ریشهٔ <html> (مثل app/layout.tsx در Next.js) باید dir و lang داشته باشد؛ و dir با زبان راست‌به‌چپ جور باشد.",
      recommended: true,
      url: `${DOCS}#html-dir-lang`,
    } as Rule.RuleMetaData["docs"],
    schema: [
      {
        type: "object",
        properties: { lang: { type: "string" }, dir: { enum: ["rtl", "ltr"] } },
        additionalProperties: false,
      },
    ],
    messages: metaMessages(MESSAGES),
  },
  create(context) {
    const opts = (context.options[0] ?? {}) as { lang?: string; dir?: "rtl" | "ltr" };
    const dir = opts.dir ?? settings(context).direction ?? "rtl";
    const lang = opts.lang ?? (dir === "rtl" ? "fa" : "en");
    const report = reporter(context, MESSAGES);
    return {
      JSXOpeningElement(node: AnyNode) {
        if (node.name.type !== "JSXIdentifier" || node.name.name !== "html") return;
        if (node.attributes.some((a: AnyNode) => a.type === "JSXSpreadAttribute")) return;
        const attr = (n: string) => node.attributes.find((a: AnyNode) => a.name?.name === n);
        const dirAttr = attr("dir"), langAttr = attr("lang");
        const insertAt = node.name.range[1];
        // هر دو در یک اصلاح، چون هر دو همان‌جا درج می‌شوند
        const both = `${langAttr ? "" : ` lang="${lang}"`}${dirAttr ? "" : ` dir="${dir}"`}`;
        const fix = (f: Rule.RuleFixer) => f.insertTextAfterRange([insertAt, insertAt], both);
        if (!langAttr) report({ node: node.name, messageId: "missingLang", data: { lang }, fix });
        if (!dirAttr) report({ node: node.name, messageId: "missingDir", data: { dir }, fix: langAttr ? fix : null });
        const lv = langAttr?.value?.type === "Literal" ? String(langAttr.value.value) : null;
        const dv = dirAttr?.value?.type === "Literal" ? String(dirAttr.value.value) : null;
        if (lv && dv && RTL_LANGS.test(lv) && dv === "ltr") {
          report({ node: dirAttr, messageId: "mismatch", data: { lang: lv, dir: dv }, fix: (f) => f.replaceText(dirAttr.value, '"rtl"') });
        }
      },
    };
  },
};
