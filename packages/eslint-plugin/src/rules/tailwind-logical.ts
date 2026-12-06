import type { Rule } from "eslint";
import { logicalTailwindClass, splitTailwindClass } from "@kashi-ui/persian";
import { DOCS, metaMessages, reporter, settings, tailwindVersion } from "../util.js";
import type { AnyNode } from "../text.js";

const MESSAGES = {
  physical: [
    "کلاس فیزیکی «{{found}}»؛ در جهت مخالف سمت اشتباه می‌نشیند. «{{replacement}}» بنویسید",
    "Physical class “{{found}}” lands on the wrong side when direction flips; use “{{replacement}}”",
  ],
  removed: [
    "«{{found}}» در Tailwind ۴٫۳ حذف شده و هیچ CSSی نمی‌سازد؛ «{{replacement}}» بنویسید",
    "“{{found}}” was removed in Tailwind 4.3 and generates no CSS; use “{{replacement}}”",
  ],
  translate: [
    "«{{found}}» در صفحهٔ راست‌به‌چپ به سمت اشتباه حرکت می‌کند؛ برای rtl قرینه‌اش را هم بگذارید (مثل rtl:{{mirror}})",
    "“{{found}}” moves the wrong way in right-to-left pages; add the mirrored class for rtl (e.g. rtl:{{mirror}})",
  ],
  spaceX: [
    "«{{found}}» در Tailwind 3 با margin-left کار می‌کند و در صفحهٔ راست‌به‌چپ فاصله را سمت اشتباه می‌گذارد؛ gap-x یا rtl:space-x-reverse",
    "“{{found}}” uses margin-left in Tailwind 3 and puts the space on the wrong side in RTL; use gap-x or rtl:space-x-reverse",
  ],
} as const;

const DEFAULT_CALLEES = ["cn", "clsx", "classnames", "classNames", "cx", "twMerge", "twJoin", "cva", "tv", "ctl", "tw", "twc", "classList"];
const DEFAULT_ATTRIBUTES = "^(class|className|class:list|[a-zA-Z]+ClassName)$";

export interface ClassString {
  node: AnyNode;
  /** جای شروع متن در کد */
  start: number;
  text: string;
}

/** همهٔ رشته‌های کلاس فایل: attribute کلاس، و آرگومان cn/clsx/cva/… (شامل شرط‌ها، آرایه‌ها، کلید و مقدار شیء) */
export function classStringVisitors(
  context: Rule.RuleContext,
  options: { callees?: string[]; attributes?: string },
  onString: (s: ClassString, owner: AnyNode) => void,
): Rule.RuleListener {
  const callees = new Set(options.callees ?? DEFAULT_CALLEES);
  const attrRe = new RegExp(options.attributes ?? DEFAULT_ATTRIBUTES);
  const text = context.sourceCode.text;
  const walk = (n: AnyNode, owner: AnyNode, depth = 0): void => {
    if (!n || depth > 8) return;
    switch (n.type) {
      case "Literal":
        if (typeof n.value === "string") onString({ node: n, start: n.range[0] + 1, text: text.slice(n.range[0] + 1, n.range[1] - 1) }, owner);
        return;
      case "TemplateLiteral":
        for (const q of n.quasis) onString({ node: q, start: q.range[0] + 1, text: text.slice(q.range[0] + 1, q.range[1] - (q.tail ? 1 : 2)) }, owner);
        for (const e of n.expressions) walk(e, owner, depth + 1);
        return;
      case "JSXExpressionContainer":
        return walk(n.expression, owner, depth + 1);
      case "ConditionalExpression":
        walk(n.consequent, owner, depth + 1);
        return walk(n.alternate, owner, depth + 1);
      case "LogicalExpression":
        return walk(n.right, owner, depth + 1);
      case "ArrayExpression":
        for (const e of n.elements) walk(e, owner, depth + 1);
        return;
      case "ObjectExpression":
        for (const p of n.properties) {
          if (p.type !== "Property") continue;
          if (!p.computed && p.key.type === "Literal") walk(p.key, owner, depth + 1);
          walk(p.value, owner, depth + 1);
        }
        return;
      case "CallExpression":
        if (n.callee.type === "Identifier" && callees.has(n.callee.name)) for (const a of n.arguments) walk(a, owner, depth + 1);
        return;
      case "TSAsExpression":
      case "TSSatisfiesExpression":
        return walk(n.expression, owner, depth + 1);
    }
  };
  return {
    JSXAttribute(node: AnyNode) {
      const name = node.name?.type === "JSXNamespacedName" ? `${node.name.namespace.name}:${node.name.name.name}` : node.name?.name;
      if (typeof name === "string" && attrRe.test(name)) walk(node.value, node.parent);
    },
    CallExpression(node: AnyNode) {
      // فقط فراخوانی بیرونی؛ cn داخل className از مسیر JSXAttribute دیده می‌شود
      if (node.callee.type !== "Identifier" || !callees.has(node.callee.name)) return;
      let p = node.parent;
      while (p && p.type !== "JSXAttribute" && p.type !== "Program") {
        if (p.type === "CallExpression" && p.callee.type === "Identifier" && callees.has(p.callee.name)) return;
        p = p.parent;
      }
      if (p?.type === "JSXAttribute") return;
      for (const a of node.arguments) walk(a, node);
    },
  };
}

const mirrorTranslate = (base: string) => (base.startsWith("-") ? base.slice(1) : "-" + base);

export const tailwindLogical: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    fixable: "code",
    docs: {
      description: "Use logical Tailwind classes (ms-, pe-, inset-s-, text-start, rounded-s…) instead of physical ones",
      descriptionFa: "کلاس‌های فیزیکی Tailwind (ml-، pr-، left-، text-right، rounded-l، border-r، float-left…) ← معادل منطقی (ms-، pe-، inset-s-، text-start…)؛ translate-x بدون قرینهٔ rtl؛ و در Tailwind 3، space-x.",
      recommended: true,
      url: `${DOCS}#tailwind-logical`,
    } as Rule.RuleMetaData["docs"],
    schema: [
      {
        type: "object",
        properties: {
          callees: { type: "array", items: { type: "string" } },
          attributes: { type: "string", description: "regex نام attributeهای کلاس" },
          translate: { type: "boolean", description: "گزارش translate-x بدون قرینهٔ rtl؛ پیش‌فرض true" },
        },
        additionalProperties: false,
      },
    ],
    messages: metaMessages(MESSAGES),
  },
  create(context) {
    const opts = (context.options[0] ?? {}) as { callees?: string[]; attributes?: string; translate?: boolean };
    const s = settings(context);
    const dir = s.direction ?? "rtl";
    const prefix = s.tailwind?.prefix ?? "";
    const version = tailwindVersion(context);
    // start-*/end-* از 3.3 تا 4.2؛ inset-s-*/inset-e-* از 4.2؛ start-* در 4.3 حذف شد
    const modern = !version || version[0] > 4 || (version[0] === 4 && version[1] >= 2);
    const removedStart = !!version && (version[0] > 4 || (version[0] === 4 && version[1] >= 3));
    const v3 = !!version && version[0] === 3;
    const report = reporter(context, MESSAGES);

    return classStringVisitors(context, opts, (str) => {
      const classes = [...str.text.matchAll(/\S+/g)];
      const names = classes.map((m) => m[0]);
      // کسی که خودش rtl:/ltr: نوشته جهت را دستی مدیریت می‌کند
      const manual = names.some((c) => /(^|:)(rtl|ltr):/.test(c) || /(^|:)\[dir=/.test(c));
      const bases = names.map((c) => splitTailwindClass(c));
      const centerX = bases.some((b) => b.negative && /^translate-x-1\/2$/.test(b.base)) || bases.some((b) => !b.negative && b.base === "translate-x-1/2");
      for (let k = 0; k < classes.length; k++) {
        const cls = names[k];
        const at = str.start + classes[k].index!;
        const range: [number, number] = [at, at + cls.length];
        const loc = { start: context.sourceCode.getLocFromIndex(range[0]), end: context.sourceCode.getLocFromIndex(range[1]) };
        const b = bases[k];
        const base = b.base.slice(prefix.length);
        if (prefix && !b.base.startsWith(prefix)) continue;
        if (/(^|:)(rtl|ltr):/.test(b.variants)) continue;

        if (removedStart && /^(start|end)-.+/.test(base)) {
          const rep = cls.replace(/(start|end)-/, (m) => (m === "start-" ? "inset-s-" : "inset-e-"));
          report({ loc, messageId: "removed", data: { found: cls, replacement: rep }, fix: (f) => f.replaceTextRange(range, rep) });
          continue;
        }
        if (manual) continue;
        if (centerX && /^(left|right)-1\/2$/.test(base)) continue;
        const rep = logicalTailwindClass(cls, { dir, inset: modern ? "inset-s" : "start", prefix });
        if (rep) {
          report({ loc, messageId: "physical", data: { found: cls, replacement: rep }, fix: (f) => f.replaceTextRange(range, rep) });
          continue;
        }
        if ((opts.translate ?? true) && /^translate-x-(?!0$)/.test(base) && !(centerX && base === "translate-x-1/2")) {
          report({ loc, messageId: "translate", data: { found: cls, mirror: mirrorTranslate((b.negative ? "-" : "") + b.base) } });
          continue;
        }
        if (v3 && /^(space|divide)-x-(?!reverse)/.test(base)) report({ loc, messageId: "spaceX", data: { found: cls } });
      }
    });
  },
};
