// قانون‌های نگارش فارسی؛ همه روی lintPersianText از @kashi-ui/persian ساخته شده‌اند.

import type { Rule } from "eslint";

type JSONSchema4 = Record<string, any>;
import type { LintPersianTextOptions, PersianTextIssue, PersianTextIssueType } from "@kashi-ui/persian";
import { DOCS, metaMessages, reporter, visible, type Bilingual } from "../util.js";
import { issuesOf, textVisitors } from "../text.js";

interface TextRuleSpec<T extends string> {
  name: string;
  description: string;
  /** توضیح فارسی برای مستندات */
  descriptionFa: string;
  types: PersianTextIssueType[];
  messages: Record<T, Bilingual>;
  messageFor: (issue: PersianTextIssue) => T;
  /** گزینه‌های اختصاصی قانون (کنار ignoreAttributes) */
  schema?: Record<string, JSONSchema4>;
  lintOptions?: (options: Record<string, unknown>) => LintPersianTextOptions;
}

const IGNORE_ATTRIBUTES: JSONSchema4 = { type: "array", items: { type: "string" }, description: "attributeهای اضافه‌ای که متن نیستند" };

function textRule<T extends string>(spec: TextRuleSpec<T>): Rule.RuleModule {
  return {
    meta: {
      type: "suggestion",
      fixable: "code",
      docs: { description: spec.description, descriptionFa: spec.descriptionFa, recommended: true, url: `${DOCS}#${spec.name}` } as Rule.RuleMetaData["docs"],
      schema: [{ type: "object", properties: { ignoreAttributes: IGNORE_ATTRIBUTES, ...spec.schema }, additionalProperties: false }],
      messages: metaMessages(spec.messages),
    },
    create(context) {
      const options = (context.options[0] ?? {}) as Record<string, unknown>;
      const lintOptions = spec.lintOptions?.(options) ?? {};
      const report = reporter(context, spec.messages);
      return textVisitors(context, { ignoreAttributes: options.ignoreAttributes as string[] | undefined }, (segment) => {
        // اشتباه‌های چسبیده به هم (مثل «يك») یک گزارش با یک اصلاح می‌شوند؛ ESLint اصلاح‌های هم‌مرز را در یک دور اعمال نمی‌کند
        const groups: PersianTextIssue[][] = [];
        for (const issue of issuesOf(segment, lintOptions)) {
          if (!spec.types.includes(issue.type)) continue;
          const last = groups[groups.length - 1];
          const prev = last?.[last.length - 1];
          if (prev && issue.start <= prev.end && spec.messageFor(issue) === spec.messageFor(prev)) last.push(issue);
          else groups.push([issue]);
        }
        for (const group of groups) {
          const first = group[0];
          const from = first.start;
          const to = Math.max(...group.map((i) => i.end));
          let replacement = "";
          let pos = from;
          for (const i of group) {
            replacement += segment.text.slice(pos, Math.max(pos, i.start)) + (i.start >= pos ? i.replacement : "");
            pos = Math.max(pos, i.end);
          }
          replacement += segment.text.slice(pos, to);
          const found = segment.text.slice(from, to);
          const start = segment.start + from;
          const end = segment.start + to;
          const loc = {
            start: context.sourceCode.getLocFromIndex(start),
            end: context.sourceCode.getLocFromIndex(Math.max(end, start + 1)),
          };
          report({
            loc,
            messageId: spec.messageFor(first),
            data: { found: visible(found), replacement: visible(replacement), context: visible(segment.text.slice(Math.max(0, from - 8), to + 8).trim()) },
            fix: (fixer) => fixer.replaceTextRange([start, end], replacement),
          });
        }
      });
    },
  };
}

export const noArabicChars = textRule({
  name: "no-arabic-chars",
  description: "Disallow Arabic Yeh/Kaf (ي ى ك) and Arabic presentation forms in Persian text",
  descriptionFa: "«ي»، «ى» و «ك» عربی و شکل‌های نمایشی عربی (کپی از PDF) در متن فارسی ممنوع است.",
  types: ["arabic-char"],
  messages: {
    arabic: ["«{{found}}» عربی است؛ «{{replacement}}» فارسی بنویسید", "“{{found}}” is an Arabic letter; use the Persian “{{replacement}}”"],
  },
  messageFor: () => "arabic",
});

export const persianDigits = textRule({
  name: "persian-digits",
  description: "Use one script for digits in Persian text (Persian digits by default)",
  descriptionFa: "ارقام عربی (٤٥٦) و ارقام لاتین کنار متن فارسی ← ارقام فارسی؛ یا با prefer: \"latin\" برعکس.", // eslint-disable-line kashi/persian-digits -- نمونهٔ غلط در توضیح قانون
  types: ["digit"],
  messages: {
    toPersian: ["رقم «{{found}}» در متن فارسی؛ «{{replacement}}» بنویسید", "Digits “{{found}}” in Persian text; use “{{replacement}}”"],
    toLatin: ["رقم «{{found}}»؛ این پروژه ارقام لاتین «{{replacement}}» می‌خواهد", "Digits “{{found}}”; this project uses Latin digits “{{replacement}}”"],
  },
  schema: { prefer: { enum: ["fa", "latin"], description: "خط ارقام" } },
  lintOptions: (o) => ({ digits: o.prefer === "latin" ? "latin" : "fa" }),
  messageFor: (i) => (/[0-9]/.test(i.replacement) ? "toLatin" : "toPersian"),
});

export const zwnj = textRule({
  name: "zwnj",
  description: "Require a zero-width non-joiner (half-space) in می/نمی prefixes and ها/تر/ترین suffixes",
  descriptionFa: "نیم‌فاصلهٔ جاافتاده: «می شود»، «کتاب ها»، «بزرگ تر»، «خسته ام»؛ و فاصلهٔ صفرعرض (ZWSP) به‌جای نیم‌فاصله.", // eslint-disable-line kashi/zwnj -- نمونهٔ غلط در توضیح قانون
  types: ["missing-zwnj", "zwsp"],
  messages: {
    missing: ["«{{context}}»: این‌جا نیم‌فاصله لازم است، نه فاصله", "“{{context}}”: use a half-space (ZWNJ) here, not a space"],
    zwsp: ["«{{context}}»: فاصلهٔ صفرعرض (U+200B) به‌جای نیم‌فاصله (U+200C)", "“{{context}}”: zero-width space (U+200B) used instead of ZWNJ (U+200C)"],
  },
  messageFor: (i) => (i.type === "zwsp" ? "zwsp" : "missing"),
});

export const noInvalidZwnj = textRule({
  name: "no-invalid-zwnj",
  description: "Disallow repeated or misplaced zero-width non-joiners",
  descriptionFa: "نیم‌فاصلهٔ تکراری، یا نیم‌فاصله کنار فاصله، علامت، رقم یا حرف لاتین.",
  types: ["invalid-zwnj"],
  messages: {
    invalid: ["«{{context}}»: نیم‌فاصلهٔ بی‌جا یا تکراری", "“{{context}}”: misplaced or repeated ZWNJ"],
  },
  messageFor: () => "invalid",
});

export const punctuationSpacing = textRule({
  name: "punctuation-spacing",
  description: "Enforce Persian spacing around punctuation: no space before «،» «؛» «؟» «!», one space after",
  descriptionFa: "فاصلهٔ اضافه پیش از «،» «؛» «؟» «!» «.» «:» و بستن پرانتز/گیومه، فاصلهٔ اضافه پس از باز کردنشان، و فاصلهٔ جاافتاده پس از «،» «؛» «؟» «!».",
  types: ["space-before-punctuation", "missing-space-after-punctuation"],
  messages: {
    before: ["«{{context}}»: فاصلهٔ اضافه کنار علامت", "“{{context}}”: extra space next to punctuation"],
    after: ["«{{context}}»: پس از علامت یک فاصله لازم است", "“{{context}}”: add a space after the punctuation mark"],
  },
  messageFor: (i) => (i.type === "missing-space-after-punctuation" ? "after" : "before"),
});

export const persianPunctuation = textRule({
  name: "persian-punctuation",
  description: "Use Persian comma, question mark and semicolon (، ؟ ؛) in Persian text",
  descriptionFa: "«,» «?» «;» لاتین کنار متن فارسی ← «،» «؟» «؛».",
  types: ["latin-punctuation"],
  messages: {
    latin: ["«{{found}}» لاتین در متن فارسی؛ «{{replacement}}» بنویسید", "Latin “{{found}}” in Persian text; use “{{replacement}}”"],
  },
  messageFor: () => "latin",
});

export const noKashida = textRule({
  name: "no-kashida",
  description: "Disallow kashida (tatweel, ـ) between letters",
  descriptionFa: "کشیده (ـ) بین حروف؛ کشیدهٔ آغاز کلمه (مثل «ـها» برای نشان دادن پسوند) مجاز است.",
  types: ["kashida"],
  messages: {
    kashida: ["«{{context}}»: کشیده (ـ) را حذف کنید", "“{{context}}”: remove the kashida (tatweel)"],
  },
  messageFor: () => "kashida",
});

export const noExtraDiacritics = textRule({
  name: "no-extra-diacritics",
  description: "Disallow repeated or orphan diacritics (and, with mode \"all\", optional harakat)",
  descriptionFa: "اعراب تکراری یا بی‌پایه؛ با mode: \"all\" هر اعرابی جز «ً» «ّ» «ٔ» (یا allow).", // eslint-disable-line kashi/no-extra-diacritics -- نمونه‌های اعراب در توضیح قانون
  types: ["diacritic"],
  messages: {
    diacritic: ["«{{context}}»: اعراب اضافه", "“{{context}}”: extra diacritic"],
  },
  schema: {
    mode: { enum: ["invalid", "all"] },
    allow: { type: "string", description: "اعراب مجاز با mode: all" },
  },
  lintOptions: (o) => ({ diacritics: o.mode === "all" ? "all" : "invalid", ...(typeof o.allow === "string" ? { allowedDiacritics: o.allow } : {}) }),
  messageFor: () => "diacritic",
});
