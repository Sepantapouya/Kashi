// sx در MUI ← style معمولی با توکن‌های کاشی، فقط وقتی معنای هر کلید روشن است.
// قواعد MUI: کلیدهای فاصله عدد را × ۸px (theme.spacing) می‌کنند، اندازه‌ها عدد ۰ تا ۱ را درصد و بقیه را px،
// borderRadius عدد را × ۴px (theme.shape.borderRadius)، و رنگ‌های «primary.main» از palette می‌آیند.
// selector تودرتو ("&:hover")، مقدار واکنش‌گرا ({ xs, md } یا آرایه)، تابع و کلید تم ناشناخته ← دست نمی‌زنیم.
import { Unsupported } from "./engine.mjs";
import { literalOf, exprOf } from "./jsx.mjs";

const SPACE_STEPS = new Set([0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]);
/** n واحد MUI (۸px) ← توکن فاصلهٔ کاشی (۴px)؛ اگر پله‌ای نیست px */
export function spacing(n) {
  if (typeof n !== "number") return n;
  const step = n * 2;
  if (Number.isInteger(step) && step >= 0 && SPACE_STEPS.has(step)) return `var(--k-space-${step})`;
  if (step < 0 && SPACE_STEPS.has(-step)) return `calc(-1 * var(--k-space-${-step}))`;
  return `${n * 8}px`;
}

const PALETTE_TEXT = {
  "primary.main": "var(--k-text-brand)", primary: "var(--k-text-brand)",
  "text.primary": "var(--k-text-primary)", "text.secondary": "var(--k-text-secondary)", "text.disabled": "var(--k-text-quaternary)",
  "error.main": "var(--k-text-error)", error: "var(--k-text-error)",
  "warning.main": "var(--k-text-warning)", warning: "var(--k-text-warning)",
  "success.main": "var(--k-text-success)", success: "var(--k-text-success)",
  "info.main": "var(--k-text-info)", info: "var(--k-text-info)",
  "primary.contrastText": "var(--k-text-on-brand)", "common.white": "#fff", "common.black": "#000",
};
const PALETTE_BG = {
  "primary.main": "var(--k-bg-brand)", primary: "var(--k-bg-brand)", "primary.light": "var(--k-bg-brand-subtle)",
  "background.paper": "var(--k-bg-elevated)", "background.default": "var(--k-bg-primary)",
  "error.main": "var(--k-bg-error)", error: "var(--k-bg-error)", "error.light": "var(--k-bg-error-subtle)",
  "success.light": "var(--k-bg-success-subtle)", "warning.light": "var(--k-bg-warning-subtle)", "info.light": "var(--k-bg-info-subtle)",
  "action.hover": "var(--k-bg-hover)", "action.selected": "var(--k-bg-active)", "grey.100": "var(--k-bg-secondary)", "grey.50": "var(--k-bg-secondary)",
  "common.white": "#fff", "common.black": "#000",
};
const PALETTE_BORDER = { divider: "var(--k-border-secondary)", "primary.main": "var(--k-border-brand)", primary: "var(--k-border-brand)", "error.main": "var(--k-border-error)", error: "var(--k-border-error)" };
const PALETTE_ROOTS = /^(primary|secondary|error|warning|info|success|text|background|grey|divider|action|common)(\.|$)/;

const SPACING_KEYS = {
  m: "margin", p: "padding", gap: "gap", rowGap: "rowGap", columnGap: "columnGap",
  mt: "marginTop", mb: "marginBottom", pt: "paddingTop", pb: "paddingBottom",
  mx: "marginInline", my: "marginBlock", px: "paddingInline", py: "paddingBlock",
  margin: "margin", padding: "padding", marginTop: "marginTop", marginBottom: "marginBottom", paddingTop: "paddingTop", paddingBottom: "paddingBottom",
  marginX: "marginInline", marginY: "marginBlock", paddingX: "paddingInline", paddingY: "paddingBlock",
  marginInline: "marginInline", marginBlock: "marginBlock", paddingInline: "paddingInline", paddingBlock: "paddingBlock",
  marginInlineStart: "marginInlineStart", marginInlineEnd: "marginInlineEnd", paddingInlineStart: "paddingInlineStart", paddingInlineEnd: "paddingInlineEnd",
};
/** کلیدهای چپ/راست؛ با افزونهٔ RTL در MUI (stylis-plugin-rtl) برعکس می‌شدند، پس منطقی‌اند؛ بی‌آن فیزیکی می‌مانند */
const SIDE_KEYS = {
  ml: ["marginLeft", "marginInlineStart"], mr: ["marginRight", "marginInlineEnd"], pl: ["paddingLeft", "paddingInlineStart"], pr: ["paddingRight", "paddingInlineEnd"],
  marginLeft: ["marginLeft", "marginInlineStart"], marginRight: ["marginRight", "marginInlineEnd"], paddingLeft: ["paddingLeft", "paddingInlineStart"], paddingRight: ["paddingRight", "paddingInlineEnd"],
  left: ["left", "insetInlineStart"], right: ["right", "insetInlineEnd"],
};
const SIZING = new Set(["width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight", "inlineSize", "blockSize", "minInlineSize", "maxInlineSize", "minBlockSize", "maxBlockSize"]);
const THEME_STRING_KEYS = new Set(["typography", "boxShadow", "zIndex", "fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing"]);

function sizing(v) {
  if (typeof v !== "number") return v;
  return v > 0 && v <= 1 ? `${+(v * 100).toFixed(4)}%` : `${v}px`;
}

/** شیء sx ← متن شیء style؛ Unsupported اگر هر کلیدی نامطمئن است */
export function sxToStyle(fm, expr, { existing } = {}) {
  if (!expr || expr.type !== "ObjectExpression") throw new Unsupported("sx شیء ثابت نیست (آرایه، تابع یا متغیر)؛ آن را به style یا CSS ببرید");
  const rtl = !!fm.facts.rtlFlip;
  const out = [];
  for (const prop of expr.properties) {
    if (prop.type !== "ObjectProperty" || prop.computed) throw new Unsupported("sx: کلید پویا یا spread");
    const key = prop.key.type === "Identifier" ? prop.key.name : prop.key.type === "StringLiteral" ? prop.key.value : null;
    if (!key) throw new Unsupported("sx: کلید ناشناخته");
    if (/[&:@.\s>]/.test(key) || key.startsWith("@")) throw new Unsupported(`sx: selector یا media «${key}» در style درون‌خطی ممکن نیست؛ به CSS ببرید`);
    const vNode = prop.value;
    const v = literalOf(vNode);
    if (vNode.type === "ObjectExpression" || vNode.type === "ArrayExpression") throw new Unsupported(`sx.${key}: مقدار واکنش‌گرا (breakpoint) را با media query در CSS بنویسید`);
    if (vNode.type === "ArrowFunctionExpression" || vNode.type === "FunctionExpression") throw new Unsupported(`sx.${key}: مقدار تابعی از theme است`);
    if (v === undefined) throw new Unsupported(`sx.${key}: مقدار پویا (${fm.src(vNode).slice(0, 30)}) را نمی‌شود با اطمینان ترجمه کرد`);
    if (v === null) continue;
    let cssKey = key, val = v;
    if (key in SPACING_KEYS) { cssKey = SPACING_KEYS[key]; val = spacing(v); }
    else if (key in SIDE_KEYS) { cssKey = SIDE_KEYS[key][rtl ? 1 : 0]; val = key === "left" || key === "right" ? v : spacing(v); if (!rtl && /^(m|p)[lr]$/.test(key)) fm.facts.physicalNote = true; }
    else if (SIZING.has(key)) val = sizing(v);
    else if (key === "bgcolor" || key === "backgroundColor") { cssKey = "backgroundColor"; val = color(v, PALETTE_BG, key); }
    else if (key === "color") val = color(v, PALETTE_TEXT, key);
    else if (key === "borderColor") val = color(v, PALETTE_BORDER, key);
    else if (key === "borderRadius") val = typeof v === "number" ? `${v * 4}px` : v;
    else if (key === "border" || key === "borderTop" || key === "borderBottom" || key === "borderLeft" || key === "borderRight") {
      if (typeof v === "number") val = `${v}px solid`;
      if (typeof v === "string" && PALETTE_ROOTS.test(v.split(" ").at(-1))) throw new Unsupported(`sx.${key}: رنگ از palette`);
      if (rtl && (key === "borderLeft" || key === "borderRight")) cssKey = key === "borderLeft" ? "borderInlineStart" : "borderInlineEnd";
    } else if (key === "textAlign" && rtl && (v === "left" || v === "right")) val = v === "left" ? "start" : "end";
    else if (key === "boxShadow" && typeof v === "number") throw new Unsupported("sx.boxShadow: سایهٔ شماره‌دار تم MUI؛ از --k-shadow-* استفاده کنید");
    else if (key === "zIndex" && typeof v === "string") throw new Unsupported(`sx.zIndex="${v}": لایهٔ تم؛ از --k-z-* استفاده کنید`);
    else if (key === "typography") throw new Unsupported(`sx.typography="${v}": گونهٔ متن تم MUI`);
    else if (THEME_STRING_KEYS.has(key) && typeof v === "string" && /^(h[1-6]|body[12]|subtitle[12]|caption|overline|button|fontWeight\w+)$/.test(v)) throw new Unsupported(`sx.${key}="${v}": مقدار از تم MUI`);
    else if (key === "display" || /^[a-z][a-zA-Z]*$/.test(key)) { /* CSS معمولی؛ عدد را React مثل MUI با px می‌نویسد */ }
    else throw new Unsupported(`sx.${key}: کلید ناشناخته`);
    out.push(`${/^[A-Za-z_$][\w$]*$/.test(cssKey) ? cssKey : JSON.stringify(cssKey)}: ${typeof val === "number" ? val : JSON.stringify(val)}`);
  }
  const obj = out.length ? `{ ${out.join(", ")} }` : "{}";
  if (!existing) return obj;
  const ex = exprOf(existing);
  if (ex?.type === "ObjectExpression") {
    const inner = fm.renderedNode(ex).slice(1, -1).trim().replace(/,$/, "");
    return inner ? `{ ${inner}, ${out.join(", ")} }` : obj;
  }
  return `{ ...(${fm.renderedNode(ex)}), ${out.join(", ")} }`;
}

function color(v, table, key) {
  if (typeof v !== "string") throw new Unsupported(`sx.${key}: رنگ عددی`);
  if (v in table) return table[v];
  if (PALETTE_ROOTS.test(v)) throw new Unsupported(`sx.${key}="${v}": رنگ palette بدون معادل روشن در توکن‌های کاشی`);
  return v;
}
