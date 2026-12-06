import type { Rule } from "eslint";
import { DOCS, metaMessages, reporter } from "../util.js";
import type { AnyNode } from "../text.js";

const MESSAGES = {
  unmirrored: [
    "آیکون جهت‌دار «{{name}}» با جهت صفحه عوض نمی‌شود و در یکی از دو جهت برعکس معنا می‌دهد (فلش «بعدی» به عقب اشاره می‌کند). قرینه‌اش کنید: {{hint}}",
    "Directional icon “{{name}}” does not follow the page direction, so it points the wrong way in one of them (a “next” arrow points back). Mirror it: {{hint}}",
  ],
} as const;

/**
 * نام کامپوننت آیکون جهت‌دار: فلش، شورون، کرت و زاویهٔ چپ/راست در کتابخانه‌های رایج
 * (کاشی IconArrowLeft، lucide ChevronRight، heroicons ArrowLeftIcon، tabler IconArrowRight،
 * MUI ArrowBack/ArrowForwardIos/NavigateNext، react-icons FaArrowLeft/MdChevronRight…).
 * فلش‌های مورب (ArrowUpRight) و دوطرفه (ArrowLeftRight) جهت خواندن ندارند.
 */
export const DIRECTIONAL_ICON =
  /(?:Arrow|Chevrons?|Caret|Angles?|Triangle)[A-Za-z]*?(?:Left|Right)(?:Icon|Outline[d]?|Rounded|Sharp|Solid|Filled|Fill|Bold|Light|Thin|Regular|Duotone|TwoTone|Line|Mini|Micro|Small|Large|Alt|\d+)*$|^(?:Md|Io|Fa|Bi|Ri|Hi|Tb|Lu|Pi|Fi)?(?:ArrowBack|ArrowForward|ArrowBackIos|ArrowBackIosNew|ArrowForwardIos|NavigateNext|NavigateBefore|FirstPage|LastPage)(?:Icon|Outlined|Rounded|Sharp|TwoTone)?$/;
const NOT_DIRECTIONAL = /(Up|Down)(Left|Right)|LeftRight|RightLeft|Chevrons?UpDown|ArrowsLeftRight/;

/** نام آیکون در props مثل name="arrow-left" یا icon="chevron-right" */
const DIRECTIONAL_NAME = /(^|[-_:])(arrow|chevrons?|caret|angles?|triangle)([-_][a-z]+)*?[-_](left|right|back|forward|next|prev|previous)$/i;
const NOT_DIRECTIONAL_NAME = /(up|down)[-_](left|right)$|left[-_]right|right[-_]left/i;

export function isDirectionalIconName(component: string): boolean {
  return DIRECTIONAL_ICON.test(component) && !NOT_DIRECTIONAL.test(component);
}

const MIRROR_PROPS = new Set(["mirror", "mirrored", "flip", "flipped", "flipRtl", "rtl", "autoMirror", "data-k-mirror", "data-mirror", "data-flip", "data-rtl-flip"]);
const MIRROR_CLASS = /(^|\s|:)(rtl:(-?scale-x-|rotate-180|-rotate-180|\[transform)|k-mirror|mirror|flip|rtl-flip|flip-rtl|rtl-mirror|icon-rtl)\b/;

function jsxName(n: AnyNode): string {
  if (!n) return "";
  if (n.type === "JSXIdentifier") return n.name;
  if (n.type === "JSXMemberExpression") return jsxName(n.property);
  return "";
}

export const directionalIcon: Rule.RuleModule = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Require arrow and chevron icons to be mirrored in right-to-left layouts",
      descriptionFa: "آیکون فلش/شورون چپ و راست باید در صفحهٔ راست‌به‌چپ قرینه شود (mirror، data-k-mirror یا کلاس rtl:-scale-x-100).",
      recommended: true,
      url: `${DOCS}#directional-icon`,
    } as Rule.RuleMetaData["docs"],
    schema: [
      {
        type: "object",
        properties: {
          components: { type: "array", items: { type: "string" }, description: "نام کامپوننت‌های جهت‌دار دیگر (regex)" },
          ignore: { type: "array", items: { type: "string" }, description: "نام کامپوننت‌هایی که خودشان قرینه می‌شوند (regex)" },
          mirrorProps: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    messages: metaMessages(MESSAGES),
  },
  create(context) {
    const opts = (context.options[0] ?? {}) as { components?: string[]; ignore?: string[]; mirrorProps?: string[] };
    const extra = (opts.components ?? []).map((s) => new RegExp(s));
    const ignore = (opts.ignore ?? []).map((s) => new RegExp(s));
    const mirrorProps = new Set([...MIRROR_PROPS, ...(opts.mirrorProps ?? [])]);
    const report = reporter(context, MESSAGES);
    const source = context.sourceCode;
    return {
      JSXOpeningElement(node: AnyNode) {
        const name = jsxName(node.name);
        if (!name || ignore.some((r) => r.test(name))) return;
        let directional = isDirectionalIconName(name) || extra.some((r) => r.test(name));
        let label = name;
        if (!directional) {
          // <Icon name="arrow-left" />
          const named = node.attributes.find((a: AnyNode) => a.type === "JSXAttribute" && ["name", "icon", "iconName", "type"].includes(a.name?.name) && a.value?.type === "Literal");
          const v = named ? String(named.value.value) : "";
          if (/^[A-Z]/.test(name) && DIRECTIONAL_NAME.test(v) && !NOT_DIRECTIONAL_NAME.test(v)) {
            directional = true;
            label = `${name} ${named.name.name}="${v}"`;
          }
        }
        if (!directional) return;
        for (const a of node.attributes) {
          if (a.type === "JSXSpreadAttribute") return; // ممکن است mirror از props بیاید
          const an = a.name?.type === "JSXIdentifier" ? a.name.name : "";
          if (mirrorProps.has(an)) return;
          if (/^(className|class|style|sx|css)$/.test(an) && a.value) {
            const t = source.getText(a.value);
            if (MIRROR_CLASS.test(t.replace(/["'`{}]/g, " ")) || /scaleX\(\s*-1|rotate\(\s*180|rotateY\(\s*180/.test(t)) return;
            if (an === "className" && a.value.type === "JSXExpressionContainer" && a.value.expression.type !== "Literal" && a.value.expression.type !== "TemplateLiteral") return;
          }
        }
        // داخل عنصری با dir ثابت (مثلاً dir="ltr") جهت عوض نمی‌شود
        for (let p = node.parent?.parent; p; p = p.parent) {
          if (p.type === "JSXElement" && p.openingElement.attributes.some((a: AnyNode) => a.name?.name === "dir")) return;
        }
        report({ node: node.name, messageId: "unmirrored", data: { name: label, hint: name.startsWith("Icon") ? "mirror یا className=\"rtl:-scale-x-100\"" : "className=\"rtl:-scale-x-100\"" } });
      },
    };
  },
};
