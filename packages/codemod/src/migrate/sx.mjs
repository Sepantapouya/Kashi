// sx در MUI ← style معمولی با توکن‌های کاشی، فقط وقتی معنای هر کلید روشن است.
// قواعد MUI: کلیدهای فاصله عدد را × ۸px (theme.spacing) می‌کنند، اندازه‌ها عدد ۰ تا ۱ را درصد و بقیه را px،
// borderRadius عدد را × ۴px (theme.shape.borderRadius)، و رنگ‌های «primary.main» از palette می‌آیند.
// selector تودرتو ("&:hover")، مقدار واکنش‌گرا ({ xs, md } یا آرایه)، تابع و کلید تم ناشناخته ← دست نمی‌زنیم.
import { literalOf, exprOf } from "./jsx.mjs";
import { Unsupported, walkAll } from "./engine.mjs";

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
export function sxToStyle(fm, expr, opts = {}) {
  const { text, skipped } = sxToStyleParts(fm, expr, opts);
  const todo = skipped.find((x) => x.kind !== "skin");
  if (todo) throw new Unsupported(todo.reason);
  return text;
}

/** کلاس‌های داخلی MUI (ظاهر خود MUI) که در کاشی معنایی ندارند: "& .MuiOutlinedInput-root"، "&.Mui-focused" */
export const isMuiSkinKey = (key) => /(^|[\s.&])\.?Mui[A-Z-]/.test(key) || /\.Mui-|& \.Mui|&\.Mui/.test(key);
const STATE_SELECTOR = /^&:(hover|focus|focus-visible|focus-within|active|visited|disabled)$/;
/** کلیدهای فقط ظاهری (رنگ، گوشه، سایه، گذار) که کاشی از تم خودش می‌دهد */
const VISUAL_KEYS = new Set(["color", "bgcolor", "backgroundColor", "background", "borderColor", "borderRadius", "boxShadow", "transition", "border", "borderWidth", "outline", "opacity"]);

/**
 * sx ← { text, skipped }: کلیدهای مطمئن به style می‌روند؛ بقیه با دلیل و متن اصلی در skipped:
 *   kind "skin": ظاهر داخلی MUI (کلاس‌های Mui*) که در کاشی بی‌معناست؛ فقط برای بازبینی گزارش می‌شود
 *   kind "todo": حالت تعاملی (hover، focus)، نقطهٔ شکستِ فاصله و اندازه، یا مقدار پویا؛ TODO با متن اصلی کنار عنصر می‌ماند
 *   kind "block": selector فرزند، media یا display واکنش‌گرا؛ عنصر تبدیل نمی‌شود
 * مقدار واکنش‌گرا با مقدار پایه (xs یا عضو اول آرایه) نوشته می‌شود و بقیهٔ نقطه‌ها TODO می‌شوند.
 */
export function sxToStyleParts(fm, expr, { existing } = {}) {
  expr = resolveSxObject(fm, expr)?.obj ?? expr;
  if (!expr || expr.type !== "ObjectExpression") throw new Unsupported("sx شیء ثابت نیست (آرایه، تابع یا متغیر)؛ آن را به style یا CSS ببرید");
  const rtl = !!fm.facts.rtlFlip;
  const out = [];
  const skipped = [];
  const short = (n) => fm.src(n).replace(/\s+/g, " ").slice(0, 160);
  for (const prop of expr.properties) {
    if (prop.type !== "ObjectProperty" || prop.computed) { skipped.push({ kind: "todo", key: "…", src: short(prop), reason: "sx: کلید پویا یا spread" }); continue; }
    const key = prop.key.type === "Identifier" ? prop.key.name : prop.key.type === "StringLiteral" ? prop.key.value : null;
    if (!key) { skipped.push({ kind: "todo", key: "?", src: short(prop), reason: "sx: کلید ناشناخته" }); continue; }
    if (/[&:@.\s>]/.test(key) || key.startsWith("@")) {
      if (isMuiSkinKey(key)) skipped.push({ kind: "skin", key, src: short(prop), reason: `«${key}» ظاهر داخلی MUI است` });
      // فقط حالت‌های تعاملی (hover، focus…) ظاهری‌اند و می‌شود TODO گذاشت؛ selector فرزند یا media ممکن است چیزی را پنهان یا جابه‌جا کند
      else if (STATE_SELECTOR.test(key)) skipped.push({ kind: "todo", key, src: short(prop), reason: `sx: حالت «${key}» در style درون‌خطی ممکن نیست؛ با className و CSS بنویسید` });
      else skipped.push({ kind: "block", key, src: short(prop), reason: `sx: selector یا media «${key}» در style درون‌خطی ممکن نیست؛ به CSS ببرید` });
      continue;
    }
    let vNode = prop.value;
    if (vNode.type === "ObjectExpression" || vNode.type === "ArrayExpression") {
      // { xs: 3, sm: 4 } یا [3, 4]: مقدار پایه درون‌خطی، بقیه به media query
      const base = vNode.type === "ArrayExpression" ? vNode.elements[0] : vNode.properties.find((q) => q.type === "ObjectProperty" && !q.computed && (q.key.name ?? q.key.value) === "xs")?.value;
      const rest = vNode.type === "ArrayExpression" ? vNode.elements.length > 1 : vNode.properties.length > 1;
      // مقدار پایه فقط برای فاصله و اندازه (ظاهری)؛ display یا flexDirection واکنش‌گرا ممکن است چیزی را در دسکتاپ پنهان کند
      const safe = key in SPACING_KEYS || SIZING.has(key) || key === "fontSize";
      if (!safe || !base || literalOf(base) === undefined) { skipped.push({ kind: "block", key, src: short(prop), reason: `sx.${key}: مقدار واکنش‌گرا (breakpoint) را با media query در CSS بنویسید` }); continue; }
      if (rest) skipped.push({ kind: "todo", key, src: short(prop), reason: `sx.${key}: فقط مقدار پایه (xs) نوشته شد؛ نقطه‌های شکست دیگر را با media query در CSS بنویسید` });
      vNode = base;
    }
    try {
      const line = sxEntry(fm, key, vNode, rtl);
      if (line) out.push(line);
    } catch (e) {
      if (!(e instanceof Unsupported)) throw e;
      skipped.push({ kind: "todo", key, src: short(prop), reason: e.message });
    }
  }
  const obj = out.length ? `{ ${out.join(", ")} }` : "{}";
  if (!existing) return { text: obj, skipped };
  const ex = exprOf(existing);
  if (!out.length) return { text: fm.renderedNode(ex), skipped };
  if (ex?.type === "ObjectExpression") {
    const inner = fm.renderedNode(ex).slice(1, -1).trim().replace(/,$/, "");
    return { text: inner ? `{ ${inner}, ${out.join(", ")} }` : obj, skipped };
  }
  return { text: `{ ...(${fm.renderedNode(ex)}), ${out.join(", ")} }`, skipped };
}

/** یک کلید sx با مقدار ثابت ← «cssKey: value»؛ null برای مقدار null */
function sxEntry(fm, key, vNode, rtl) {
  const v = literalOf(vNode);
  if (vNode.type === "ArrowFunctionExpression" || vNode.type === "FunctionExpression") throw new Unsupported(`sx.${key}: مقدار تابعی از theme است`);
  if (v === undefined) throw new Unsupported(`sx.${key}: مقدار پویا (${fm.src(vNode).slice(0, 30)}) را نمی‌شود با اطمینان ترجمه کرد`);
  if (v === null) return null;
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
  return `${/^[A-Za-z_$][\w$]*$/.test(cssKey) ? cssKey : JSON.stringify(cssKey)}: ${typeof val === "number" ? val : JSON.stringify(val)}`;
}

/**
 * sx={fieldStyles} ← شیء ثابت همان فایل (const fieldStyles = { … })؛ { obj, name, decl } یا null.
 * فقط const با یک declarator و مقدار شیء (یا «as const»).
 */
export function resolveSxObject(fm, expr) {
  if (!expr) return null;
  if (expr.type === "ObjectExpression") return { obj: expr };
  if (expr.type !== "Identifier") return null;
  let found = null;
  walkAll(fm.ast.program, (n, parent) => {
    if (found || n.type !== "VariableDeclarator" || n.id.type !== "Identifier" || n.id.name !== expr.name || !n.init) return;
    let init = n.init;
    while (init.type === "TSAsExpression" || init.type === "TSSatisfiesExpression") init = init.expression;
    if (init.type !== "ObjectExpression" || parent?.kind !== "const" || parent.declarations.length !== 1) return;
    found = { obj: init, name: expr.name, decl: parent };
  });
  return found;
}

/**
 * sx روی کامپوننتی که style کاشی ندارد (مثل Input): فقط وقتی کنار گذاشتنی است که همه‌اش ظاهر داخلی MUI یا رنگ و گوشه باشد
 * (کاشی همین‌ها را از تم خودش می‌دهد)؛ چیدمان (فاصله، اندازه، display) هرگز دور ریخته نمی‌شود.
 * برمی‌گرداند { keys, name, decl } یا null
 */
export function droppableSx(fm, expr) {
  const r = resolveSxObject(fm, expr);
  if (!r) return null;
  const keys = [];
  for (const prop of r.obj.properties) {
    if (prop.type !== "ObjectProperty" || prop.computed) return null;
    const key = prop.key.name ?? prop.key.value;
    if (typeof key !== "string") return null;
    if (isMuiSkinKey(key) || VISUAL_KEYS.has(key)) { keys.push(key); continue; }
    return null;
  }
  return { ...r, keys };
}

function color(v, table, key) {
  if (typeof v !== "string") throw new Unsupported(`sx.${key}: رنگ عددی`);
  if (v in table) return table[v];
  if (PALETTE_ROOTS.test(v)) throw new Unsupported(`sx.${key}="${v}": رنگ palette بدون معادل روشن در توکن‌های کاشی`);
  return v;
}
