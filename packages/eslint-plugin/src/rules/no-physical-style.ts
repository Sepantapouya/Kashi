import type { Rule } from "eslint";
import { logicalProperty, logicalValue } from "@kashi-ui/persian";
import { DOCS, metaMessages, reporter, settings } from "../util.js";
import type { AnyNode } from "../text.js";

const MESSAGES = {
  property: [
    "{{found}} فیزیکی است و در صفحهٔ چپ‌به‌راست جای اشتباه می‌نشیند؛ {{replacement}} بنویسید",
    "{{found}} is physical and lands on the wrong side when direction flips; use {{replacement}}",
  ],
  value: ["{{prop}}: \"{{found}}\" فیزیکی است؛ \"{{replacement}}\" بنویسید", "{{prop}}: \"{{found}}\" is physical; use \"{{replacement}}\""],
  direction: [
    "direction در style؛ جهت را با attribute dir روی عنصر بدهید تا صفحه‌خوان و مرورگر هم بدانند",
    "direction in style; set the dir attribute on the element instead so assistive tech and the browser know it",
  ],
} as const;

function keyName(p: AnyNode): string | null {
  if (p.type !== "Property" || p.computed) return null;
  if (p.key.type === "Identifier") return p.key.name;
  if (p.key.type === "Literal" && typeof p.key.value === "string") return p.key.value;
  return null;
}

const isLiteral = (n: AnyNode) => n?.type === "Literal" || (n?.type === "TemplateLiteral" && n.expressions.length === 0) || (n?.type === "UnaryExpression" && n.argument?.type === "Literal");
const strValue = (n: AnyNode): string | null =>
  n?.type === "Literal" ? String(n.value) : n?.type === "TemplateLiteral" && n.expressions.length === 0 ? n.quasis[0].value.cooked : null;

export const noPhysicalStyle: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description: "Use logical properties in inline styles (marginInlineStart, not marginLeft)",
      descriptionFa: "style درون‌خطی با خاصیت فیزیکی (marginLeft، paddingRight، left، textAlign: \"left\"، float) ← معادل منطقی؛ و direction در style ← attribute dir.",
      recommended: true,
      url: `${DOCS}#no-physical-style`,
    } as Rule.RuleMetaData["docs"],
    schema: [
      {
        type: "object",
        properties: {
          attributes: { type: "array", items: { type: "string" }, description: "attributeهای style (پیش‌فرض: style)" },
          ignoreComputedPosition: { type: "boolean", description: "left/right با مقدار محاسبه‌شده (مختصات اندازه‌گیری‌شده با JS) نادیده گرفته شود؛ پیش‌فرض true" },
        },
        additionalProperties: false,
      },
    ],
    messages: metaMessages(MESSAGES),
  },
  create(context) {
    const opts = (context.options[0] ?? {}) as { attributes?: string[]; ignoreComputedPosition?: boolean };
    const attributes = new Set(opts.attributes ?? ["style"]);
    const ignoreComputed = opts.ignoreComputedPosition ?? true;
    const projectDir = settings(context).direction ?? "rtl";
    const report = reporter(context, MESSAGES);
    const source = context.sourceCode;

    const check = (obj: AnyNode, elementDir: string | null) => {
      const props = obj.properties.filter((p: AnyNode) => keyName(p) !== null);
      const valueOf = (name: string) => strValue(props.find((p: AnyNode) => keyName(p) === name)?.value);
      // جهتِ خود عنصر (dir="ltr" یا direction در همین style) بر جهت پروژه مقدم است: left در عنصر ltr یعنی start
      const own = elementDir ?? valueOf("direction");
      const dir = own === "ltr" || own === "rtl" ? own : projectDir;
      // left: 50% + translate(-50%) یعنی وسط‌چین، که به جهت ربطی ندارد
      const transform = `${valueOf("transform") ?? ""} ${valueOf("translate") ?? ""}`;
      const centered = /translate(X|3d)?\(\s*-50%|^\s*-50%/.test(transform.trim()) || /(^|\s)-50%/.test(valueOf("translate") ?? "");
      for (const p of props) {
        const name = keyName(p)!;
        if (name === "direction" && isLiteral(p.value)) {
          report({ node: p, messageId: "direction" });
          continue;
        }
        const kebabOut = logicalProperty(name, dir);
        // در style شیء React همه‌چیز camelCase است، حتی left ← insetInlineEnd
        const logical = kebabOut && !name.includes("-") ? kebabOut.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()) : kebabOut;
        if (logical) {
          if ((name === "left" || name === "right") && ((ignoreComputed && !isLiteral(p.value)) || (centered && strValue(p.value) === "50%"))) continue;
          const keyText = source.getText(p.key);
          const quote = p.key.type === "Literal" ? keyText[0] : "";
          const newKey = quote ? `${quote}${logical}${quote}` : /-/.test(logical) ? `"${logical}"` : logical;
          report({
            node: p.key,
            messageId: "property",
            data: { found: name, replacement: logical },
            fix: (f) => (p.shorthand ? f.replaceText(p, `${newKey}: ${keyText}`) : f.replaceText(p.key, newKey)),
          });
          continue;
        }
        const v = strValue(p.value);
        if (v !== null) {
          const lv = logicalValue(name, v, dir);
          if (lv) {
            const raw = source.getText(p.value);
            report({ node: p.value, messageId: "value", data: { prop: name, found: v, replacement: lv }, fix: (f) => f.replaceText(p.value, raw[0] + lv + raw[raw.length - 1]) });
          }
        }
      }
    };

    return {
      JSXAttribute(node: AnyNode) {
        const name = node.name?.type === "JSXIdentifier" ? node.name.name : null;
        if (!name || !attributes.has(name)) return;
        let expr = node.value?.type === "JSXExpressionContainer" ? node.value.expression : null;
        while (expr && (expr.type === "TSAsExpression" || expr.type === "TSSatisfiesExpression")) expr = expr.expression;
        if (expr?.type !== "ObjectExpression") return;
        const dirAttr = node.parent?.attributes?.find((a: AnyNode) => a.type === "JSXAttribute" && a.name?.name === "dir");
        const elementDir = dirAttr?.value?.type === "Literal" && typeof dirAttr.value.value === "string" ? dirAttr.value.value.toLowerCase() : null;
        check(expr, elementDir);
      },
    };
  },
};
