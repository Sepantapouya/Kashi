import type { Rule } from "eslint";
import { DOCS, metaMessages, reporter } from "../util.js";
import type { AnyNode } from "../text.js";
import { closestToken, isColorProperty, isKnownToken, sizeKindOf, tokenForSize, tokensForColor } from "../tokens.js";

const UNKNOWN = {
  unknown: [
    "توکن «{{name}}» در کاشی نیست؛ مقدار var() خالی می‌ماند و خاصیت بی‌اثر می‌شود.{{hint}}",
    "“{{name}}” is not a Kashi token; the var() resolves to nothing and the declaration is dropped.{{hint}}",
  ],
  replace: ["{{name}} را {{closest}} کن", "Replace {{name}} with {{closest}}"],
} as const;

/** همهٔ رشته‌ها و template literalها (شامل className="bg-[var(--k-…)]" و style) */
export const noUnknownToken: Rule.RuleModule = {
  meta: {
    type: "problem",
    hasSuggestions: true,
    docs: {
      description: "Disallow var(--k-*) references to tokens that don't exist in Kashi (typos, removed tokens)",
      descriptionFa: "var(--k-…) با نامی که در کاشی نیست (غلط تایپی یا توکن حذف‌شده)؛ فهرست از خود توکن‌ها و CSS کاشی ساخته می‌شود.",
      recommended: false,
      url: `${DOCS}#no-unknown-token`,
    } as Rule.RuleMetaData["docs"],
    schema: [{ type: "object", properties: { allow: { type: "array", items: { type: "string" } } }, additionalProperties: false }],
    messages: metaMessages(UNKNOWN),
  },
  create(context) {
    const allow = ((context.options[0] as { allow?: string[] })?.allow ?? []).map((s) => new RegExp(s));
    const report = reporter(context, UNKNOWN);
    const text = context.sourceCode.text;
    const check = (start: number, raw: string) => {
      for (const m of raw.matchAll(/var\(\s*(--k-[\w-]+)/g)) {
        const name = m[1];
        // نام پویا: `var(--k-chart-${i})` یا "var(--k-text-" + tone + ")"
        const after = raw.slice(m.index! + m[0].length);
        if (name.endsWith("-") || after.startsWith("${") || /^["'`]\s*\+/.test(after)) continue;
        if (isKnownToken(name) || allow.some((r) => r.test(name))) continue;
        // متغیری که همین فایل تعریف می‌کند (مثلاً style={{"--k-my-x": …}}) مال خود کاربر است
        if (new RegExp(`["'\`]?${name.replace(/[-]/g, "\\-")}["'\`]?\\s*:`).test(text)) continue;
        const at = start + m.index! + m[0].indexOf(name);
        const closest = closestToken(name);
        const range: [number, number] = [at, at + name.length];
        report({
          loc: { start: context.sourceCode.getLocFromIndex(range[0]), end: context.sourceCode.getLocFromIndex(range[1]) },
          messageId: "unknown",
          data: { name, hint: closest ? ` ${closest}?` : "" },
          suggest: closest
            ? [{ messageId: "replace", data: { name, closest, message: `${name} → ${closest}` }, fix: (f: Rule.RuleFixer) => f.replaceTextRange(range, closest) } as Rule.SuggestionReportDescriptor]
            : [],
        });
      }
    };
    return {
      Literal(node: AnyNode) {
        if (typeof node.value === "string" && node.value.includes("--k-")) check(node.range[0], text.slice(node.range[0], node.range[1]));
      },
      TemplateElement(node: AnyNode) {
        const raw = text.slice(node.range[0], node.range[1]);
        if (raw.includes("--k-")) check(node.range[0], raw);
      },
    };
  },
};

const PREFER = {
  color: [
    "رنگ {{found}} همان توکن {{tokens}} کاشی است؛ با var() از توکن استفاده کنید تا با تم تیره و رنگ برند عوض شود",
    "{{found}} is Kashi's {{tokens}}; use the token via var() so it follows dark mode and the brand color",
  ],
  size: [
    "{{found}} همان توکن {{tokens}} کاشی است؛ var({{tokens}}) بنویسید تا با تراکم و گردی تم هماهنگ بماند",
    "{{found}} equals Kashi's {{tokens}}; use var({{tokens}}) so it follows the theme's density and radius",
  ],
  use: ["جایگزینی با var({{token}})", "Replace with var({{token}})"],
} as const;

/** مقدار ثابت در style درون‌خطی که توکن کاشی برایش هست */
export const preferTokens: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    hasSuggestions: true,
    docs: {
      description: "Prefer Kashi tokens (var(--k-*)) over hard-coded colors and sizes that equal a token, in inline styles",
      descriptionFa: "رنگ hex یا اندازهٔ ثابت در style درون‌خطی که دقیقاً یک توکن کاشی است ← var(--k-…)، تا با تم تیره، برند و تراکم عوض شود.",
      recommended: false,
      url: `${DOCS}#prefer-tokens`,
    } as Rule.RuleMetaData["docs"],
    schema: [],
    messages: metaMessages(PREFER),
  },
  create(context) {
    const report = reporter(context, PREFER);
    return {
      "JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property"(p: AnyNode) {
        if (p.computed || p.value.type !== "Literal" || typeof p.value.value !== "string") return;
        const key = p.key.type === "Identifier" ? p.key.name : String(p.key.value);
        const v = p.value.value.trim();
        const raw = context.sourceCode.getText(p.value);
        const q = raw[0];
        if (isColorProperty(key)) {
          for (const m of v.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)) {
            const tokens = tokensForColor(m[0]);
            if (!tokens.length) continue;
            report({
              node: p.value,
              messageId: "color",
              data: { found: m[0], tokens: tokens.join("، ") },
              suggest: tokens.map((t) => ({ messageId: "use", data: { token: t, message: `var(${t})` }, fix: (f: Rule.RuleFixer) => f.replaceText(p.value, q + v.replace(m[0], `var(${t})`) + q) }) as Rule.SuggestionReportDescriptor),
            });
          }
          return;
        }
        const kind = sizeKindOf(key);
        const token = kind && tokenForSize(kind, v);
        if (token) {
          report({
            node: p.value,
            messageId: "size",
            data: { found: v, tokens: token },
            suggest: [{ messageId: "use", data: { token, message: `var(${token})` }, fix: (f: Rule.RuleFixer) => f.replaceText(p.value, `${q}var(${token})${q}`) } as Rule.SuggestionReportDescriptor],
          });
        }
      },
    };
  },
};
