import type { Rule } from "eslint";
import { findBidiControls } from "@kashi-ui/persian";
import { DOCS, metaMessages, reporter } from "../util.js";
import type { AnyNode } from "../text.js";

const MESSAGES = {
  control: [
    "نویسهٔ نامرئی کنترل جهت {{name}} در کد؛ کد را جور دیگری نشان می‌دهد که اجرا می‌شود (Trojan Source). اگر عمدی است escape بنویسید: {{escape}}",
    "Invisible bidi control {{name}} in source; it can make code display differently from how it runs (Trojan Source). If intended, write it escaped: {{escape}}",
  ],
  uselessMark: [
    "نشانهٔ نامرئی {{name}} این‌جا اثری ندارد (بین دو حرف یا تکراری)؛ معمولاً از کپی جا مانده است",
    "Invisible {{name}} has no effect here (between two letters or repeated); usually left over from copy-paste",
  ],
  markOutsideText: ["نشانهٔ نامرئی {{name}} بیرون از متن (در کد یا توضیح)", "Invisible {{name}} outside of text (in code or a comment)"],
  remove: ["حذف {{name}}", "Remove {{name}}"],
} as const;

const strong = (c: string | undefined) => !!c && /[A-Za-zؠ-يٮ-ۓەۺ-ۿ֐-׿]/.test(c);

/** آیا index داخل رشته یا متنی است که escape در آن معنا دارد */
function textContainer(source: Rule.RuleContext["sourceCode"], index: number): { node: AnyNode; escape: "js" | "html" | null; regex?: boolean } | null {
  const node = source.getNodeByRangeIndex(index) as AnyNode;
  if (!node) return null;
  // /[\u200E\u200F]/ با نویسهٔ خام: دادهٔ تطبیق است؛ escape همان معنا را دارد
  if (node.type === "Literal" && node.regex) return { node, escape: "js", regex: true };
  if (node.type === "Literal" && typeof node.value === "string") {
    const inJsxAttr = node.parent?.type === "JSXAttribute";
    return { node, escape: inJsxAttr ? "html" : "js" };
  }
  if (node.type === "TemplateElement") {
    const tagged = node.parent?.parent?.type === "TaggedTemplateExpression";
    return { node, escape: tagged ? null : "js" };
  }
  if (node.type === "JSXText") return { node, escape: "html" };
  return null;
}

export const noBidiControl: Rule.RuleModule = {
  meta: {
    type: "problem",
    fixable: "code",
    hasSuggestions: true,
    docs: {
      description: "Disallow raw invisible bidi control characters (Trojan Source) and useless LRM/RLM marks",
      descriptionFa: "نویسه‌های نامرئی جهت‌دهی (RLO، LRI، PDF…) در کد خطرناک‌اند؛ در رشته‌ها به escape تبدیل می‌شوند. LRM/RLM بی‌اثر یا تکراری حذف می‌شود.",
      recommended: true,
      url: `${DOCS}#no-bidi-control`,
    } as Rule.RuleMetaData["docs"],
    schema: [],
    messages: metaMessages(MESSAGES),
  },
  create(context) {
    const report = reporter(context, MESSAGES);
    const source = context.sourceCode;
    return {
      Program() {
        const text = source.text;
        const controls = findBidiControls(text);
        if (!controls.length) return;
        const comments = source.getAllComments();
        const inComment = (i: number) => comments.some((c) => c.range![0] <= i && i < c.range![1]);
        for (const c of controls) {
          const loc = { start: source.getLocFromIndex(c.index), end: source.getLocFromIndex(c.index + 1) };
          const range: [number, number] = [c.index, c.index + 1];
          const comment = inComment(c.index);
          const container = comment ? null : textContainer(source, c.index);
          const data = { name: c.name, escape: c.escape };
          if (c.kind !== "mark") {
            const esc = container?.escape === "js" ? c.escape : container?.escape === "html" ? `&#x${c.char.charCodeAt(0).toString(16).toUpperCase()};` : null;
            report({
              loc,
              messageId: "control",
              data: { ...data, escape: esc ?? c.escape },
              ...(esc
                ? { fix: (f: Rule.RuleFixer) => f.replaceTextRange(range, esc) }
                : { suggest: [{ messageId: "remove", data: { ...data, message: `Remove ${c.name}` }, fix: (f: Rule.RuleFixer) => f.removeRange(range) } as Rule.SuggestionReportDescriptor] }),
            });
            continue;
          }
          if (container?.regex) continue;
          if (!container && !comment) {
            report({ loc, messageId: "markOutsideText", data, fix: (f) => f.removeRange(range) });
            continue;
          }
          const prev = text[c.index - 1], next = text[c.index + 1];
          const duplicate = prev === c.char;
          const lineEnd = comment && (next === undefined || next === "\n" || next === "\r");
          if (duplicate || lineEnd || (strong(prev) && strong(next))) {
            report({ loc, messageId: "uselessMark", data, fix: (f) => f.removeRange(range) });
          }
        }
      },
    };
  },
};
