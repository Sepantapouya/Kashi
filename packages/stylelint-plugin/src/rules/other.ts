// متن فارسی در content، تایپوگرافی فارسی، و توکن‌های کاشی
import type { Declaration, Root } from "postcss";
import valueParser from "postcss-value-parser";
import { lintPersianText, type PersianTextIssue } from "@kashi-ui/persian";
import { createRule, valueOffset, hasFixedDirection, siblingDecls, inLtrContext, type CommonOptions } from "../util.js";
import { closestToken, isColorProperty, isKnownToken, sizeKindOf, tokenForSize, tokensForColor } from "../generated/tokens.js";

const LABEL: Record<string, string> = {
  "arabic-char": "حرف عربی / Arabic letter",
  digit: "رقم / digit",
  "missing-zwnj": "نیم‌فاصله / ZWNJ",
  zwsp: "ZWSP",
  "invalid-zwnj": "نیم‌فاصلهٔ بی‌جا / misplaced ZWNJ",
  "space-before-punctuation": "فاصلهٔ علامت / punctuation spacing",
  "missing-space-after-punctuation": "فاصلهٔ علامت / punctuation spacing",
  "latin-punctuation": "علامت لاتین / Latin punctuation",
  kashida: "کشیده / kashida",
  diacritic: "اعراب / diacritic",
  "bidi-mark": "LRM/RLM",
};

export const persianText = createRule<CommonOptions & { digits?: "fa" | "latin" | false }>({
  name: "persian-text",
  description: "Check Persian text in content and quotes strings (Arabic letters, digits, ZWNJ, punctuation)",
  descriptionFa: "متن فارسی رشته‌های content و quotes: همان بررسی‌های قانون‌های متنی ESLint («ي/ك»، ارقام، نیم‌فاصله، علامت‌ها، کشیده، اعراب)؛ با اصلاح خودکار.",
  fixable: true,
  messages: {
    issue: ["{{label}}: «{{found}}» ← «{{replacement}}»", "{{label}}: “{{found}}” → “{{replacement}}”"],
  },
  optionSchema: { digits: [(v: unknown) => v === "fa" || v === "latin" || v === false] },
  run(root, { options, report, ignored }) {
    root.walkDecls(/^(content|quotes|--.*)$/i, (decl: Declaration) => {
      if (ignored(decl)) return;
      const base = valueOffset(decl);
      const fixes: { node: { sourceIndex: number; quote: string; value: string }; issues: PersianTextIssue[] }[] = [];
      valueParser(decl.value).walk((n) => {
        if (n.type !== "string") return;
        const issues = lintPersianText(n.value, { digits: options.digits ?? "fa" });
        if (issues.length) fixes.push({ node: n, issues });
      });
      let applied = false;
      const applyAll = () => {
        if (applied) return;
        applied = true;
        const parsed = valueParser(decl.value);
        parsed.walk((n) => {
          if (n.type !== "string") return;
          // تا پایدار شدن: «سلام ,» ← «سلام ،» ← «سلام،»
          let out = n.value;
          for (let round = 0; round < 5; round++) {
            const issues = lintPersianText(out, { digits: options.digits ?? "fa" });
            if (!issues.length) break;
            let last = Infinity;
            for (const i of [...issues].reverse()) {
              if (i.end > last) continue; // هم‌پوشانی: دور بعد
              out = out.slice(0, i.start) + i.replacement + out.slice(i.end);
              last = i.start;
            }
          }
          n.value = out;
        });
        decl.value = parsed.toString();
      };
      for (const { node, issues } of fixes) {
        for (const i of issues) {
          const index = base + node.sourceIndex + 1 + i.start;
          report({
            node: decl,
            messageId: "issue",
            data: { label: LABEL[i.type] ?? i.type, found: i.found.replace(/‌/g, "[ZWNJ]"), replacement: i.replacement.replace(/‌/g, "[ZWNJ]") },
            index,
            endIndex: Math.max(index + 1, base + node.sourceIndex + 1 + i.end),
            fix: applyAll,
          });
        }
      }
    });
  },
});


/** قاعده‌ای که متنش لاتین یا رقم است: فونت mono، حروف بزرگ لاتین، یا direction ثابت */
function latinOnly(decl: Declaration): boolean {
  if (hasFixedDirection(decl)) return true;
  return siblingDecls(decl).some(
    (d) => (/^font(-family)?$/i.test(d.prop) && /mono|monospace|courier|consolas/i.test(d.value)) || (/^text-transform$/i.test(d.prop) && /uppercase|capitalize/i.test(d.value)),
  );
}

export const persianTypography = createRule<CommonOptions & { negativeLetterSpacing?: boolean }>({
  name: "persian-typography",
  description: "Flag positive letter-spacing and italics, which break or fake-slant connected Persian script",
  descriptionFa: "letter-spacing مثبت بین حروف پیوستهٔ فارسی فاصله می‌اندازد و فارسی ایتالیک ندارد (مرورگر حروف را کج می‌کند)؛ مگر در selector لاتین/کد، فونت mono یا direction ثابت. فشرده‌سازی کم (منفی) اتصال را نمی‌شکند و فقط با negativeLetterSpacing: true گزارش می‌شود.",
  fixable: false,
  messages: {
    letterSpacing: [
      "letter-spacing: {{value}} بین حروف پیوستهٔ فارسی فاصله می‌اندازد؛ برای متن فارسی حذفش کنید یا فقط روی :lang(en) بگذارید",
      "letter-spacing: {{value}} pulls apart the joined letters of Persian; remove it for Persian text or scope it to :lang(en)",
    ],
    italic: [
      "فارسی ایتالیک ندارد؛ font-style: {{value}} حروف را مصنوعی کج می‌کند. برای تأکید از وزن (font-weight) یا رنگ استفاده کنید",
      "Persian has no italics; font-style: {{value}} fake-slants the letters. Use font-weight or color for emphasis",
    ],
  },
  optionSchema: { negativeLetterSpacing: [(v: unknown) => typeof v === "boolean"] },
  run(root, { options, report, ignored }) {
    root.walkDecls(/^(letter-spacing|font-style)$/i, (decl) => {
      if (ignored(decl) || inLtrContext(decl) || latinOnly(decl)) return;
      const v = decl.value.trim().toLowerCase();
      if (/^letter-spacing$/i.test(decl.prop)) {
        if (/^(normal|inherit|initial|unset|revert|revert-layer|0([a-z%]*)?|0?\.0+[a-z]*)$/.test(v) || /var\(/.test(v)) return;
        if (v.startsWith("-") && !options.negativeLetterSpacing) return;
        report({ node: decl, messageId: "letterSpacing", data: { value: decl.value }, word: decl.prop });
      } else if (/^(italic|oblique)/.test(v)) {
        report({ node: decl, messageId: "italic", data: { value: decl.value }, word: decl.value });
      }
    });
  },
});

/** متغیرهای --k-* که خود این stylesheet تعریف می‌کند */
function definedHere(root: Root): Set<string> {
  const out = new Set<string>();
  root.walkDecls(/^--k-/, (d) => void out.add(d.prop));
  return out;
}

export const useTokens = createRule<CommonOptions>({
  name: "use-tokens",
  description: "Prefer Kashi tokens over hard-coded colors and sizes that equal a token",
  descriptionFa: "رنگ hex یا اندازهٔ ثابتی که دقیقاً یک توکن کاشی است (#0fa89b، 1rem در padding، 12px در border-radius) ← var(--k-…)، تا با تم تیره، برند و تراکم عوض شود.",
  fixable: false,
  messages: {
    color: ["{{found}} همان توکن {{tokens}} کاشی است؛ var() بنویسید تا با تم تیره و برند عوض شود", "{{found}} is Kashi's {{tokens}}; use var() so it follows dark mode and the brand"],
    size: ["{{found}} همان توکن {{tokens}} کاشی است؛ var({{tokens}}) بنویسید", "{{found}} equals Kashi's {{tokens}}; use var({{tokens}})"],
  },
  run(root, { report, ignored }) {
    root.walkDecls((decl) => {
      if (decl.prop.startsWith("--") || ignored(decl)) return;
      const base = valueOffset(decl);
      const color = isColorProperty(decl.prop.toLowerCase());
      const kind = sizeKindOf(decl.prop.toLowerCase());
      if (!color && !kind) return;
      valueParser(decl.value).walk((n) => {
        // var() فقط پیش‌فرض است؛ calc و color-mix محاسبه‌اند، نه مقدار طراحی
        if (n.type === "function" && /^(var|calc|min|max|clamp|color-mix)$/i.test(n.value)) return false;
        if (n.type !== "word") return;
        if (color && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(n.value)) {
          const tokens = tokensForColor(n.value);
          if (tokens.length) report({ node: decl, messageId: "color", data: { found: n.value, tokens: tokens.join("، ") }, index: base + n.sourceIndex, endIndex: base + n.sourceIndex + n.value.length });
        } else if (kind) {
          const token = tokenForSize(kind, n.value);
          if (token) report({ node: decl, messageId: "size", data: { found: n.value, tokens: token }, index: base + n.sourceIndex, endIndex: base + n.sourceIndex + n.value.length });
        }
        return undefined;
      });
    });
  },
});

export const noUnknownToken = createRule<CommonOptions & { allow?: string[] }>({
  name: "no-unknown-token",
  description: "Disallow var(--k-*) references to tokens that don't exist in Kashi",
  descriptionFa: "var(--k-…) با نامی که در کاشی نیست (غلط تایپی یا توکن حذف‌شده)؛ متغیری که خود فایل تعریف می‌کند مجاز است.",
  fixable: false,
  messages: {
    unknown: ["توکن «{{name}}» در کاشی نیست؛ var() خالی می‌ماند.{{hint}}", "“{{name}}” is not a Kashi token; the var() resolves to nothing.{{hint}}"],
  },
  optionSchema: { allow: [(v: unknown) => typeof v === "string"] },
  run(root, { options, report, ignored }) {
    const own = definedHere(root);
    const allow = (options.allow ?? []).map((s) => new RegExp(s));
    const check = (node: Parameters<typeof report>[0]["node"], value: string, base: number) => {
      for (const m of value.matchAll(/var\(\s*(--k-[\w-]+)/g)) {
        const name = m[1];
        if (isKnownToken(name) || own.has(name) || allow.some((r) => r.test(name))) continue;
        const closest = closestToken(name);
        const index = base + m.index! + m[0].indexOf(name);
        report({ node, messageId: "unknown", data: { name, hint: closest ? ` ${closest}?` : "" }, index, endIndex: index + name.length });
      }
    };
    root.walkDecls((decl) => {
      if (!ignored(decl)) check(decl, decl.value, valueOffset(decl));
    });
    root.walkAtRules((at) => {
      if (!ignored(at)) check(at, at.params, `@${at.name}${at.raws.afterName ?? " "}`.length);
    });
  },
});
