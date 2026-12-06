// قانون‌های RTL: خاصیت و مقدار منطقی، translateX، direction روی ریشه، @apply کلاس‌های فیزیکی Tailwind
import type { Declaration, AtRule, Rule as PostcssRule } from "postcss";
import valueParser from "postcss-value-parser";
import { logicalProperty, logicalValue, logicalTailwindClass, splitTailwindClass } from "@kashi-ui/persian";
import { createRule, isDirectionAware, namesPhysicalSide, isCentering, inKeyframes, siblingDecls, valueOffset, tailwindVersion, hasFixedDirection, stripDirection, inLtrContext, type CommonOptions } from "../util.js";

const fn = (v: string) => /^(?:var|env|calc|min|max|clamp)\(/i.test(v);

/** مقدارهای فاصله‌دار سطح اول (بدون شکستن داخل پرانتز) */
function topLevelValues(value: string): string[] {
  const parsed = valueParser(value);
  return parsed.nodes.filter((n) => n.type !== "space" && n.type !== "comment").map((n) => valueParser.stringify(n));
}

const SHORTHAND_4 = /^(margin|padding|inset|scroll-margin|scroll-padding|border-width|border-style|border-color)$/i;
const blockInline = (prop: string) => {
  const m = /^(border)-(width|style|color)$/i.exec(prop);
  return m ? [`border-block-${m[2]}`, `border-inline-${m[2]}`] : [`${prop}-block`, `${prop}-inline`];
};

interface LogicalPropsOptions extends CommonOptions {
  ignoreProperties?: string[];
  /** left/right با متغیر محلی (نه توکن --k-*) را مختصات اندازه‌گیری‌شده با JS بداند و نادیده بگیرد @default true */
  ignoreLocalVariables?: boolean;
}

export const useLogicalProperties = createRule<LogicalPropsOptions>({
  name: "use-logical-properties",
  description: "Use logical properties (margin-inline-start, inset-inline-end…) instead of physical left/right ones",
  descriptionFa: "خاصیت فیزیکی (margin-left، padding-right، left، border-left، border-top-left-radius…) و میان‌برهای چهارمقداری نامتقارن (margin: 0 1rem 0 2rem) ← معادل منطقی؛ با اصلاح خودکار.",
  fixable: true,
  messages: {
    property: ["«{{prop}}» فیزیکی است؛ «{{logical}}» بنویسید", "“{{prop}}” is physical; use “{{logical}}”"],
    shorthand: [
      "«{{prop}}: {{value}}» چپ و راست متفاوت دارد؛ با {{block}} و {{inline}} بنویسید",
      "“{{prop}}: {{value}}” has different left and right values; use {{block}} and {{inline}}",
    ],
    radius: ["گوشه‌های چپ و راست border-radius متفاوت‌اند؛ گوشه‌های منطقی (border-start-start-radius…) بنویسید", "border-radius has different left and right corners; use logical corners (border-start-start-radius…)"],
  },
  optionSchema: {
    ignoreProperties: [(v: unknown) => typeof v === "string"],
    ignoreLocalVariables: [(v: unknown) => typeof v === "boolean"],
  },
  run(root, { options, report, ignored }) {
    const dir = options.direction ?? "rtl";
    const ignoreProps = new Set((options.ignoreProperties ?? []).map((p) => p.toLowerCase()));
    const ignoreLocal = options.ignoreLocalVariables ?? true;
    const side = (physical: "left" | "right") => ((physical === "left") === (dir === "ltr") ? "start" : "end");
    root.walkDecls((decl: Declaration) => {
      const prop = decl.prop.toLowerCase();
      if (prop.startsWith("--") || ignoreProps.has(prop) || ignored(decl) || isDirectionAware(decl)) return;
      // direction ثابت در همین عنصر margin/padding/border را ثابت می‌کند؛ left/right اما با جهت قاب والد سنجیده می‌شوند
      if ((hasFixedDirection(decl) || inLtrContext(decl)) && !/^(left|right|inset)/.test(prop)) return;
      const logical = logicalProperty(prop, dir);
      if (logical) {
        const physicalSide = /left/.test(prop) ? "left" : "right";
        if (namesPhysicalSide(decl, physicalSide)) return;
        if (/^(left|right)$/.test(prop)) {
          if (isCentering(decl)) return;
          // left: auto قاعدهٔ فیزیکی دیگری را خنثی می‌کند؛ نسخهٔ منطقی‌اش آن را خنثی نمی‌کند
          if (/^auto$/i.test(decl.value.trim())) return;
          if (ignoreLocal && /var\(\s*--(?!k-)/.test(decl.value)) return;
        }
        report({ node: decl, messageId: "property", data: { prop: decl.prop, logical }, word: decl.prop, fix: () => void (decl.prop = logical) });
        return;
      }
      if (SHORTHAND_4.test(prop)) {
        const v = topLevelValues(decl.value);
        if (v.length !== 4 || v[1] === v[3] || namesPhysicalSide(decl)) return;
        if (prop === "inset" && isCentering(decl)) return;
        // بخش افقی را declaration بعدی (padding-inline: …) بازنویسی می‌کند؛ سمت فیزیکی اثری ندارد
        const after = siblingDecls(decl).slice(siblingDecls(decl).indexOf(decl) + 1);
        if (after.some((d) => d.prop.toLowerCase() === blockInline(prop)[1])) return;
        const [block, inline] = blockInline(prop);
        const [top, right, bottom, left] = v;
        const start = side("left") === "start" ? left : right;
        const end = side("left") === "start" ? right : left;
        const blockValue = top === bottom ? top : `${top} ${bottom}`;
        report({
          node: decl,
          messageId: "shorthand",
          data: { prop: decl.prop, value: decl.value, block, inline },
          word: decl.prop,
          fix: () => {
            decl.cloneBefore({ prop: block, value: blockValue });
            decl.prop = inline;
            decl.value = `${start} ${end}`;
          },
        });
        return;
      }
      if (prop === "border-radius") {
        if (decl.value.includes("/")) {
          const [h] = decl.value.split("/");
          const hv = topLevelValues(h);
          if (hv.length === 4 && (hv[0] !== hv[1] || hv[2] !== hv[3]) && !namesPhysicalSide(decl)) report({ node: decl, messageId: "radius", word: decl.prop });
          return;
        }
        const v = topLevelValues(decl.value);
        let [tl, tr, br, bl] = v;
        if (v.length === 3) bl = tr;
        if (v.length < 3 || (tl === tr && br === bl) || namesPhysicalSide(decl)) return;
        // top-left: start-? ؛ در rtl چپ «پایان» است
        const corner = (block: "start" | "end", phys: "left" | "right") => `border-${block}-${side(phys)}-radius`;
        report({
          node: decl,
          messageId: "radius",
          word: decl.prop,
          fix: () => {
            const pairs: [string, string][] = [
              [corner("start", "left"), tl],
              [corner("start", "right"), tr],
              [corner("end", "right"), br],
              [corner("end", "left"), bl],
            ];
            pairs.sort((a, b) => a[0].localeCompare(b[0]));
            for (const [p, val] of pairs) decl.cloneBefore({ prop: p, value: val });
            decl.remove();
          },
        });
      }
    });
  },
});

export const useLogicalValues = createRule<CommonOptions>({
  name: "use-logical-values",
  description: "Use logical values for text-align, float and clear (start/end, inline-start/inline-end)",
  descriptionFa: "text-align: left/right ← start/end، و float/clear: left/right ← inline-start/inline-end؛ با اصلاح خودکار.",
  fixable: true,
  messages: {
    value: ["«{{prop}}: {{value}}» فیزیکی است؛ «{{logical}}» بنویسید", "“{{prop}}: {{value}}” is physical; use “{{logical}}”"],
  },
  run(root, { options, report, ignored }) {
    const dir = options.direction ?? "rtl";
    root.walkDecls(/^(text-align|text-align-last|float|clear)$/i, (decl) => {
      if (ignored(decl) || isDirectionAware(decl) || hasFixedDirection(decl) || inLtrContext(decl)) return;
      const value = decl.value.replace(/\s*!important\s*$/i, "");
      const logical = logicalValue(decl.prop, value, dir);
      if (!logical || namesPhysicalSide(decl, value.trim().toLowerCase())) return;
      report({
        node: decl,
        messageId: "value",
        data: { prop: decl.prop, value: value.trim(), logical },
        index: valueOffset(decl),
        endIndex: valueOffset(decl) + value.length,
        fix: () => void (decl.value = decl.value.replace(/left|right/i, logical)),
      });
    });
  },
});

export const noPhysicalTransform = createRule<CommonOptions>({
  name: "no-physical-transform",
  description: "Flag horizontal translations that don't flip for right-to-left layouts",
  descriptionFa: "translateX و translate افقی در صفحهٔ راست‌به‌چپ به سمت اشتباه حرکت می‌کنند؛ مگر در :dir()، وسط‌چینی left: 50%، یا با متغیر.",
  fixable: false,
  messages: {
    translate: [
      "«{{value}}» در جهت مخالف به سمت اشتباه حرکت می‌کند؛ برای :dir(rtl) قرینه‌اش را بگذارید یا مقدار را از متغیری بگیرید که با جهت عوض می‌شود",
      "“{{value}}” moves the wrong way when direction flips; mirror it under :dir(rtl) or take the distance from a direction-aware variable",
    ],
  },
  run(root, { report, ignored }) {
    // انیمیشن‌هایی که در :dir() برعکس یا عوض می‌شوند (مثل skeleton کاشی)
    let animationHandled = false;
    root.walkDecls(/^(animation|animation-name|animation-direction)$/i, (d) => {
      if (isDirectionAware(d)) animationHandled = true;
    });
    // ‎±50%‎ نصف پهنای خود عنصر است (وسط‌چینی دور یک نقطه)، نه حرکت به یک سمت
    const nonZero = (v: string) => !/^[-+]?0(\.0*)?([a-z%]*)$/i.test(v.trim()) && !/var\(/.test(v) && !/^[-+]?50%$/.test(v.trim());
    const xOf = (d: Declaration): string | undefined => {
      if (/^translate$/i.test(d.prop)) return topLevelValues(d.value)[0];
      const m = /translate(?:x|3d)?\(\s*([^,\s)]+)/i.exec(d.value);
      return m?.[1];
    };
    // قاعده‌هایی که نسخهٔ جهت‌دارشان ([dir="ltr"] .x، .x:dir(rtl)) جای دیگری از همین فایل آمده
    const mirrored = new Set<string>();
    root.walkRules((r) => {
      if (/:dir\(|\[dir\b|\.(rtl|ltr)\b/.test(r.selector)) for (const sel of r.selectors) mirrored.add(stripDirection(sel));
    });
    root.walkDecls(/^(transform|translate)$/i, (decl) => {
      if (ignored(decl) || isDirectionAware(decl) || namesPhysicalSide(decl) || isCentering(decl)) return;
      const rule = decl.parent?.type === "rule" ? (decl.parent as unknown as { selectors: string[] }) : undefined;
      if (rule && rule.selectors.every((sel) => mirrored.has(stripDirection(sel)))) return;
      const frames = inKeyframes(decl);
      if (frames && animationHandled) return;
      if (frames) {
        // لرزش (shake) به هر دو سمت می‌رود و جهت ندارد
        const signs = new Set<string>();
        frames.walkDecls(/^(transform|translate)$/i, (d) => {
          const x = xOf(d);
          if (x && nonZero(x)) signs.add(x.trim().startsWith("-") ? "-" : "+");
        });
        if (signs.size === 2) return;
      }
      if (/^translate$/i.test(decl.prop)) {
        const [x] = topLevelValues(decl.value);
        if (x && nonZero(x) && !/^none$/i.test(x)) report({ node: decl, messageId: "translate", data: { value: `translate: ${decl.value}` }, word: decl.value });
        return;
      }
      valueParser(decl.value).walk((n) => {
        if (n.type !== "function") return;
        const name = n.value.toLowerCase();
        const args = n.nodes.filter((a) => a.type !== "div" && a.type !== "space").map((a) => valueParser.stringify(a));
        if ((name === "translatex" || name === "translate" || name === "translate3d") && args[0] && nonZero(args[0])) {
          const text = valueParser.stringify(n);
          report({ node: decl, messageId: "translate", data: { value: text }, index: valueOffset(decl) + n.sourceIndex, endIndex: valueOffset(decl) + n.sourceIndex + text.length });
        }
      });
    });
  },
});

export const noRootDirection = createRule<CommonOptions>({
  name: "no-root-direction",
  description: "Disallow setting the page direction with CSS (direction on html/body/:root); use the dir attribute",
  descriptionFa: "direction: rtl روی html، body یا :root؛ جهت صفحه را با <html dir=\"rtl\"> بدهید تا صفحه‌خوان، ترتیب Tab، اسکرول‌بار و input ها هم بدانند. direction: ltr روی یک جزء (کد، شماره) مجاز است.",
  fixable: false,
  messages: {
    root: [
      "جهت صفحه با CSS («{{selector}} { direction: {{value}} }»)؛ <html dir=\"{{value}}\"> بنویسید. CSS برای مرورگر و صفحه‌خوان جهت سند را عوض نمی‌کند",
      "Page direction set in CSS (“{{selector}} { direction: {{value}} }”); use <html dir=\"{{value}}\">. CSS doesn't change the document direction for the browser and assistive tech",
    ],
  },
  run(root, { report, ignored }) {
    root.walkDecls(/^direction$/i, (decl) => {
      if (ignored(decl) || !/^(rtl|ltr)$/i.test(decl.value.trim())) return;
      const rule = decl.parent as PostcssRule | undefined;
      if (rule?.type !== "rule") return;
      const roots = rule.selectors.filter((s) => /^\s*(html|body|:root|\*)\s*$/i.test(s));
      if (roots.length) report({ node: decl, messageId: "root", data: { selector: roots.join(", "), value: decl.value.trim() }, word: decl.prop });
    });
  },
});

interface TailwindOptions extends CommonOptions {
  tailwindVersion?: string | number;
  prefix?: string;
}

export const tailwindLogical = createRule<TailwindOptions>({
  name: "tailwind-logical",
  description: "Use logical Tailwind classes in @apply",
  descriptionFa: "@apply با کلاس فیزیکی Tailwind (ml-4، text-right، rounded-l…) ← کلاس منطقی؛ با اصلاح خودکار.",
  fixable: true,
  messages: {
    physical: ["@apply «{{found}}» فیزیکی است؛ «{{replacement}}» بنویسید", "@apply “{{found}}” is physical; use “{{replacement}}”"],
  },
  optionSchema: {
    tailwindVersion: [(v: unknown) => typeof v === "string" || typeof v === "number"],
    prefix: [(v: unknown) => typeof v === "string"],
  },
  run(root, { options, report, ignored }) {
    const dir = options.direction ?? "rtl";
    const version = tailwindVersion(options.tailwindVersion);
    const modern = !version || version[0] > 4 || (version[0] === 4 && version[1] >= 2);
    root.walkAtRules(/^apply$/i, (at: AtRule) => {
      if (ignored(at) || isDirectionAware(at)) return;
      const classes = at.params.split(/\s+/).filter(Boolean);
      if (classes.some((c) => /(^|:)(rtl|ltr):/.test(c))) return;
      const centered = classes.some((c) => /^-translate-x-1\/2$/.test(splitTailwindClass(c).negative ? "-" + splitTailwindClass(c).base : c));
      let offset = 0;
      for (const cls of classes) {
        const at0 = at.params.indexOf(cls, offset);
        offset = at0 + cls.length;
        if (centered && /^(left|right)-1\/2$/.test(splitTailwindClass(cls).base)) continue;
        const rep = logicalTailwindClass(cls, { dir, inset: modern ? "inset-s" : "start", prefix: options.prefix ?? "" });
        if (!rep) continue;
        const index = `@${at.name}${at.raws.afterName ?? " "}`.length + at0;
        report({
          node: at,
          messageId: "physical",
          data: { found: cls, replacement: rep },
          index,
          endIndex: index + cls.length,
          fix: () => void (at.params = at.params.split(/(\s+)/).map((p) => (p === cls ? rep : p)).join("")),
        });
      }
    });
  },
});

export { siblingDecls };
