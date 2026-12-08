// ابزار بازنویسی عنصرهای JSX: هر prop یا شناخته و تبدیل می‌شود یا کل عنصر دست‌نخورده می‌ماند (با TODO و گزارش)
import { Unsupported, walkAll } from "./engine.mjs";
import { sxToStyleParts, droppableSx, resolveSxObject } from "./sx.mjs";

/** نام کامل عنصر: "Button"، "Form.Item"، "Input.Password" */
export function jsxName(n) {
  if (n.type === "JSXIdentifier") return n.name;
  if (n.type === "JSXMemberExpression") return `${jsxName(n.object)}.${n.property.name}`;
  if (n.type === "JSXNamespacedName") return `${n.namespace.name}:${n.name.name}`;
  return "";
}
/** شناسهٔ ریشه: Form در Form.Item */
export function rootIdent(n) {
  while (n.type === "JSXMemberExpression") n = n.object;
  return n.type === "JSXIdentifier" ? n : null;
}

export function attrsOf(el) {
  const list = el.openingElement.attributes;
  const map = new Map();
  const spreads = [];
  for (const a of list) {
    if (a.type === "JSXSpreadAttribute") spreads.push(a);
    else map.set(a.name.type === "JSXNamespacedName" ? `${a.name.namespace.name}:${a.name.name.name}` : a.name.name, a);
  }
  return { list, map, spreads };
}

/** مقدار ایستای یک prop: رشته، عدد، بولی؛ برای عبارت پویا undefined */
export function staticValue(attr) {
  if (!attr) return undefined;
  const v = attr.value;
  if (v == null) return true;
  if (v.type === "StringLiteral") return v.value;
  if (v.type === "JSXExpressionContainer") return literalOf(v.expression);
  return undefined;
}
export function literalOf(e) {
  if (!e) return undefined;
  switch (e.type) {
    case "StringLiteral": return e.value;
    case "NumericLiteral": return e.value;
    case "BooleanLiteral": return e.value;
    case "NullLiteral": return null;
    case "TemplateLiteral": return e.expressions.length ? undefined : e.quasis[0].value.cooked;
    case "UnaryExpression": return e.operator === "-" && e.argument.type === "NumericLiteral" ? -e.argument.value : undefined;
    case "TSAsExpression": case "TSSatisfiesExpression": case "TSNonNullExpression": case "ParenthesizedExpression": return literalOf(e.expression);
    case "BinaryExpression": {
      // حساب ثابت: 1 / 2، 8 * 2
      const [l, r] = [literalOf(e.left), literalOf(e.right)];
      if (typeof l !== "number" || typeof r !== "number") return undefined;
      const v = { "+": l + r, "-": l - r, "*": l * r, "/": r ? l / r : undefined }[e.operator];
      return Number.isFinite(v) ? v : undefined;
    }
    default: return undefined;
  }
}
export const isDynamic = (attr) => attr && staticValue(attr) === undefined;
/** عبارت درون prop (گره)؛ برای رشتهٔ ساده خود StringLiteral */
export function exprOf(attr) {
  const v = attr?.value;
  if (!v) return null;
  if (v.type === "JSXExpressionContainer") return v.expression.type === "JSXEmptyExpression" ? null : v.expression;
  return v;
}

/** فرزندان معنادار (بدون فاصلهٔ خالی و کامنت) */
export function meaningfulChildren(el) {
  return el.children.filter((c) => !(c.type === "JSXText" && !c.value.trim()) && !(c.type === "JSXExpressionContainer" && c.expression.type === "JSXEmptyExpression"));
}

export const DOM_PASS = (name) =>
  name === "key" || name === "ref" || name === "id" || name === "className" || name === "style" || name === "title" || name === "role" ||
  name === "tabIndex" || name === "hidden" || name === "lang" || name === "dir" || name === "translate" ||
  /^aria-/.test(name) || /^data-/.test(name) || (/^on[A-Z]/.test(name) && name !== "onChange");
export const KEY_ONLY = (name) => name === "key";
export const KEY_CLASS = (name) => name === "key" || name === "className";

/**
 * تبدیل یک عنصر بر پایهٔ spec:
 *   to: نام کامپوننت کاشی (یا تگ HTML با html: true)
 *   pass(name): propهایی که بی‌تغییر می‌مانند
 *   props: { name: (ctx, attr) => void }  تبدیل هر prop؛ Unsupported یعنی «مطمئن نیستم»
 *   finalize(ctx): ترکیب‌ها و propهای اجباری
 *   children(ctx): بازنویسی فرزندان (اختیاری)
 *   style: true اگر sx/style روی ریشهٔ DOM می‌نشیند
 * خروجی: true اگر تبدیل شد؛ وگرنه دلیل (رشته)
 */
export function convertElement(fm, el, spec, opts = {}) {
  try {
    const b = buildElement(fm, el, spec, opts);
    commitBuilt(fm, el, b);
    return true;
  } catch (e) {
    if (e instanceof Unsupported) return e.message;
    throw e;
  }
}

/** ثبت نتیجهٔ buildElement روی کل بازهٔ عنصر (یا بازهٔ دلخواه) */
export function commitBuilt(fm, el, b, range = el) {
  const tx = fm.tx();
  tx.replace(range.start, range.end, b.text);
  for (const e of b.extraEdits ?? []) tx.replace(e.start, e.end, e.text);
  for (const n of b.consumes) tx.consume(n);
  for (const l of b.logs) tx.log(...l);
  for (const f of b.follows) tx.follow(...f);
  tx.commit();
}

/** همهٔ propها و فرزندان را بررسی و متن تازهٔ عنصر را می‌سازد؛ Unsupported اگر جایی مطمئن نیست */
export function buildElement(fm, el, spec, { rule, sxToStyle, extraAttrs = [], extraConsumes = [] } = {}) {
  const opening = el.openingElement;
  const name = jsxName(opening.name);
  const { list, map, spreads } = attrsOf(el);
  const ctx = new ElementCtx(fm, el, spec, map);
  if (spreads.length && spec.spread === false) throw new Unsupported(`{...spread}: propهای پخش‌شده را نمی‌شود بررسی کرد`);
  for (const a of list) {
    if (a.type === "JSXSpreadAttribute") {
      if (!spec.spread) throw new Unsupported(`{...${fm.src(a.argument).slice(0, 30)}}: propهای پخش‌شده ممکن است propهای ${fm.from === "antd" ? "antd" : "MUI"} داشته باشند`);
      ctx.out.push(fm.renderedNode(a));
      continue;
    }
    const pname = a.name.type === "JSXNamespacedName" ? `${a.name.namespace.name}:${a.name.name.name}` : a.name.name;
    if (pname === "sx" && spec.sx) { spec.sx(ctx, a); continue; }
    if (pname === "sx") {
      if (!spec.style || !sxToStyle) {
        // فقط ظاهر داخلی MUI یا رنگ و گوشه: کاشی خودش می‌دهد، کنار می‌رود (با گزارش بازبینی)
        const d = droppableSx(fm, exprOf(a));
        if (!d) throw new Unsupported(`sx روی این کامپوننت جای معادلی در کاشی ندارد`);
        // sx={متغیر}: یک بار برای خود متغیر گزارش می‌شود (removeDroppedSxVars)، نه برای هر فیلد
        if (d.name) ctx.sxVar = d;
        else ctx.todo(`sx کنار رفت (${d.keys.map((k) => `«${k}»`).join("، ")}): ظاهر داخلی MUI است و کاشی رنگ و گوشه را از تم خودش (createTheme) می‌گیرد`, { severity: "review", comment: false });
        continue;
      }
      ctx.sx = a;
      continue;
    }
    const h = spec.props?.[pname];
    if (h === null) { ctx.dropped.push(pname); continue; }
    if (h) { h(ctx, a); continue; }
    if (spec.pass?.(pname)) { ctx.keep(a); continue; }
    if (spec.system && spec.system(ctx, pname, a)) continue;
    ctx.unknown.push(pname);
  }
  if (ctx.unknown.length) throw new Unsupported(`propهای ${ctx.unknown.map((p) => `«${p}»`).join("، ")} معادل مطمئنی در کاشی ندارند`);
  for (const [k, v] of extraAttrs) ctx.set(k, v);
  spec.finalize?.(ctx);
  if (ctx.sx || ctx.sxExtra.length) {
    let styleText = null;
    if (ctx.sx) {
      const sxExpr = exprOf(ctx.sx);
      const parts = sxToStyleParts(fm, sxExpr, { existing: map.get("style") });
      const block = parts.skipped.find((x) => x.kind === "block");
      if (block) throw new Unsupported(block.reason);
      for (const x of parts.skipped) {
        if (x.kind === "skin") ctx.todo(`sx ${x.src} کنار رفت: ظاهر داخلی MUI است و در کاشی معنایی ندارد`, { severity: "review", comment: false });
        else ctx.todo(`${x.reason}: ${x.src}`);
      }
      const r = resolveSxObject(fm, sxExpr);
      if (r?.name) ctx.sxVar = r;
      styleText = parts.text === "{}" && !map.get("style") ? null : parts.text;
    }
    if (ctx.sxExtra.length) {
      const extra = ctx.sxExtra.join(", ");
      if (styleText) styleText = styleText === "{}" ? `{ ${extra} }` : styleText.replace(/^\{ /, `{ ${extra}, `);
      else {
        const ex = map.get("style");
        const exExpr = ex && exprOf(ex);
        if (!exExpr) styleText = `{ ${extra} }`;
        else if (exExpr.type === "ObjectExpression") {
          const inner = fm.renderedNode(exExpr).slice(1, -1).trim().replace(/,$/, "");
          styleText = inner ? `{ ${extra}, ${inner} }` : `{ ${extra} }`;
        } else styleText = `{ ${extra}, ...(${fm.renderedNode(exExpr)}) }`;
      }
    }
    ctx.removeOut("style");
    if (styleText) ctx.out.push(`style={${styleText}}`);
  }
  const children = spec.children ? spec.children(ctx) : el.closingElement ? fm.rendered(opening.end, el.closingElement.start) : "";
  const consumes = [...extraConsumes, ...ctx.consumed];
  const root = rootIdent(opening.name);
  if (root) consumes.push(root);
  if (el.closingElement) { const r = rootIdent(el.closingElement.name); if (r) consumes.push(r); }
  const target = typeof spec.to === "function" ? spec.to(ctx) : spec.to;
  const html = spec.html || ctx.html;
  const tag = html ? target : fm.k(target, spec.module);
  const multiline = fm.code.slice(opening.start, opening.end).includes("\n") && ctx.out.length > 1;
  const indent = fm.lineIndent(opening.start) + "  ";
  const attrsText = ctx.out.length ? (multiline ? `\n${ctx.out.map((x) => indent + x).join("\n")}\n${fm.lineIndent(opening.start)}` : " " + ctx.out.join(" ")) : "";
  let text = children === "" || children == null
    ? `<${tag}${attrsText}${multiline ? "/>" : " />"}`
    : `<${tag}${attrsText}>${children}</${tag}>`;
  if (ctx.wrap) text = ctx.wrap(text);
  const logs = [[el, rule ?? name, `<${name}> → <${target}>${ctx.notes.length ? ` (${ctx.notes.join("؛ ")})` : ""}`], ...ctx.childLogs];
  const follows = [...ctx.childFollows, ...ctx.follow.map((f) => [el, rule ?? name, f.message, f.opts])];
  // sx={متغیر}: پس از ثبت، شمرده می‌شود تا اگر همهٔ ارجاع‌ها رفتند، خود const هم برداشته شود
  const after = ctx.sxVar ? [() => { (fm.sxVarDrops ??= new Map()).set(ctx.sxVar.name, { ...ctx.sxVar, n: (fm.sxVarDrops.get(ctx.sxVar.name)?.n ?? 0) + 1 }); }] : [];
  return { text, consumes, logs, follows, ctx, extraEdits: ctx.extraEdits, after };
}

/** نتیجهٔ نگاشت مقدار پویا (عبارت) */
export class MappedExpr { constructor(text) { this.text = text; } }

export class ElementCtx {
  constructor(fm, el, spec, map) {
    this.fm = fm; this.el = el; this.spec = spec; this.attrs = map;
    this.out = []; this.unknown = []; this.notes = []; this.follow = []; this.state = {}; this.consumed = [];
    this.dropped = []; this.sxExtra = []; this.childLogs = []; this.childFollows = []; this.extraEdits = [];
    this.ts = fm.ts;
  }
  /** متن prop همان‌طور که هست (با تبدیل‌های درونی) */
  keep(attr) { this.out.push(this.fm.renderedNode(attr)); }
  /** prop تازه با متن مقدار کامل: set("variant", '"primary"') یا set("onChange", "{fn}") */
  set(name, valueText) { this.removeOut(name); this.out.push(valueText === true ? name : `${name}=${valueText}`); }
  str(name, value) { this.set(name, value instanceof MappedExpr ? `{${value.text}}` : JSON.stringify(value)); }
  /** prop با عبارت؛ رشتهٔ سادهٔ بدون نویسهٔ خاص به‌شکل name="…" نوشته می‌شود */
  expr(name, text) { this.set(name, /^"[^"\\{}\n]*"$/.test(text) ? text : `{${text}}`); }
  /** همان مقدار با نام تازه */
  rename(attr, newName) { this.out.push(attr.value ? `${newName}=${this.fm.renderedNode(attr.value)}` : newName); }
  removeOut(name) { this.out = this.out.filter((x) => !(x === name || x.startsWith(name + "="))); }
  has(name) { return this.attrs.has(name); }
  value(name) { return staticValue(this.attrs.get(name)); }
  /** متن عبارت prop (رندرشده)؛ برای رشته "\"…\"" */
  exprText(attr) {
    const e = exprOf(attr);
    if (!e) return "true";
    return this.fm.renderedNode(e);
  }
  valueText(attr) { return attr.value ? this.fm.renderedNode(attr.value) : "{true}"; }
  note(text) { this.notes.push(text); }
  /** پس از تبدیل یک TODO کنار عنصر بماند */
  todo(message, opts) { this.follow.push({ message, opts }); }
  fail(reason) { throw new Unsupported(reason); }
  /** نگاشت مقدار ایستا؛ برای مقدار پویا یا ناشناخته Unsupported */
  mapValue(attr, table, propName) {
    const v = staticValue(attr);
    if (v === undefined) {
      // شرط با شاخه‌های ثابت: cond ? "green" : "red" ← cond ? "success" : "error"
      const m = this.#mapCond(exprOf(attr), table);
      if (m) return m;
      this.fail(`${propName ?? attr.name.name} پویا است (${this.fm.src(attr.value)})؛ نگاشت مقدارش را دستی انجام دهید`);
    }
    if (!(String(v) in table)) this.fail(`${propName ?? attr.name.name}="${v}" معادل مطمئنی در کاشی ندارد`);
    return table[String(v)];
  }
  #mapCond(e, table) {
    const branch = (n) => {
      if (n?.type === "ConditionalExpression") { const c = branch(n.consequent), a = branch(n.alternate); return c != null && a != null ? `${this.fm.renderedNode(n.test)} ? ${c} : ${a}` : null; }
      const v = literalOf(n);
      if (v === undefined || !(String(v) in table)) return null;
      const out = table[String(v)];
      return out === null ? "undefined" : typeof out === "string" ? JSON.stringify(out) : null;
    };
    if (e?.type !== "ConditionalExpression") return null;
    const t = branch(e);
    return t ? new MappedExpr(t) : null;
  }
  /** نتیجهٔ ساخت یک عنصر فرزند را در همین تبدیل جذب می‌کند (ارجاع‌ها، گزارش‌ها) */
  absorb(built) {
    this.consumed.push(...built.consumes);
    this.childLogs.push(...built.logs);
    this.childFollows.push(...built.follows);
    return built.text;
  }
  /** ارجاع شناسهٔ عنصر فرزندی که در تبدیل حذف یا باز می‌شود */
  consumeEl(child) {
    const r = rootIdent(child.openingElement.name);
    if (r) this.consumed.push(r);
    if (child.closingElement) { const c = rootIdent(child.closingElement.name); if (c) this.consumed.push(c); }
  }
  childrenText() {
    const el = this.el;
    if (!el.closingElement) return "";
    return this.fm.rendered(el.openingElement.end, el.closingElement.start);
  }
}

// ---------- امضای رویدادها ----------

/** شناسه‌هایی که در بدنه استفاده شده‌اند */
function usesName(node, name) {
  let used = false;
  walkAll(node, (n, parent, key) => {
    if (used) return;
    if (n.type === "Identifier" && n.name === name) {
      if ((parent?.type === "MemberExpression" || parent?.type === "OptionalMemberExpression") && key === "property" && !parent.computed) return;
      if (parent?.type === "ObjectProperty" && key === "key" && !parent.computed && !parent.shorthand) return;
      used = true;
    }
  });
  return used;
}

/** تابع درون‌خطی یا تابع محلی تعریف‌شده در همین فایل که این عبارت به آن اشاره می‌کند */
export function resolveFunction(fm, expr) {
  if (!expr) return null;
  if (expr.type === "ArrowFunctionExpression" || expr.type === "FunctionExpression") return { fn: expr, inline: true };
  if (expr.type !== "Identifier") return null;
  let found = null;
  walkAll(fm.ast.program, (n) => {
    if (found) return;
    if (n.type === "FunctionDeclaration" && n.id?.name === expr.name) found = n;
    else if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.id.name === expr.name && n.init) {
      let init = n.init;
      // useCallback(fn, deps)
      if (init.type === "CallExpression" && /^(useCallback|React\.useCallback)$/.test(fm.src(init.callee)) && init.arguments[0]) init = init.arguments[0];
      if (init.type === "ArrowFunctionExpression" || init.type === "FunctionExpression") found = init;
    }
  });
  return found ? { fn: found, inline: false } : null;
}

const paramName = (p) => (p?.type === "Identifier" ? p.name : p?.type === "AssignmentPattern" && p.left.type === "Identifier" ? p.left.name : null);

/**
 * کتابخانهٔ مبدأ handler را با آرگومان‌های old صدا می‌زد، کاشی با new. اگر بشود آرگومان‌های old را از new ساخت،
 * یک تابع واسط می‌سازیم؛ اگر نه و handler از آرگومانی که دیگر نیست استفاده نمی‌کند، همان را با آرگومان‌های کمتر می‌دهیم.
 *   kashiParams: نام پارامترهای تابع واسط، مثل ["value"]
 *   rebuild: آرگومان‌های قدیمی بر حسب پارامترهای تازه؛ null یعنی «قابل ساختن نیست» (مثل event در Pagination)
 * برمی‌گرداند متن عبارت تازه یا Unsupported
 */
/** const [x, setX] = useState(…) (یا React.useState) */
export function isStateSetter(fm, name) {
  let found = false;
  walkAll(fm.ast.program, (n) => {
    if (found || n.type !== "VariableDeclarator" || n.id.type !== "ArrayPattern" || n.id.elements[1]?.type !== "Identifier" || n.id.elements[1].name !== name) return;
    const c = n.init?.type === "CallExpression" ? n.init.callee : null;
    if (c && ((c.type === "Identifier" && c.name === "useState") || (c.type === "MemberExpression" && c.property.name === "useState"))) found = true;
  });
  return found;
}
export function adaptHandler(ctx, attr, { kashiParams, rebuild, label }) {
  const fm = ctx.fm;
  const expr = exprOf(attr);
  if (!expr) ctx.fail(`${label}: مقدار ندارد`);
  const text = fm.renderedNode(expr);
  const identity = rebuild.length <= kashiParams.length && rebuild.every((r, i) => r === kashiParams[i]);
  if (identity) return text;
  const resolved = resolveFunction(fm, expr);
  // setter یک useState فقط آرگومان اول را می‌خواند: onChange={setTags}
  if (!resolved && expr.type === "Identifier" && isStateSetter(fm, expr.name) && rebuild[0]) {
    if (rebuild[0] === kashiParams[0]) return text;
    return `(${kashiParams.slice(0, paramsFor([rebuild[0]], kashiParams)).join(", ")}) => ${text}(${rebuild[0]})`;
  }
  if (!resolved) {
    if (rebuild.some((r) => r === null)) ctx.fail(`${label}: امضای «${fm.src(expr).slice(0, 40)}» دیده نمی‌شود (تعریفش در فایل دیگری است) و کاشی همهٔ آرگومان‌های قبلی را نمی‌دهد`);
    return wrapCall(text, expr, kashiParams, rebuild);
  }
  const fn = resolved.fn;
  const used = fn.params.map((_, i) => isParamUsed(fn, i));
  const missing = used.map((u, i) => (u && (i >= rebuild.length || rebuild[i] === null) ? paramName(fn.params[i]) ?? `#${i + 1}` : null)).filter(Boolean);
  if (missing.length) ctx.fail(`${label}: handler از ${missing.map((m) => `«${m}»`).join("، ")} استفاده می‌کند که کاشی نمی‌دهد`);
  const lastUsed = used.lastIndexOf(true) + 1;
  // درون‌خطی: پارامترها با عبارت معادل جایگزین می‌شوند: (e, c) => setOk(c) ← (event) => setOk(event.target.checked)
  if (resolved.inline) {
    const sub = substituteParams(fm, fn, used, rebuild, kashiParams);
    if (sub) return sub;
  }
  // درون‌خطی با نگاشت یک‌به‌یک: (e, v) => setPage(v) ← (v) => setPage(v)
  if (resolved.inline) {
    const map = new Map(); // kashi index → old param
    let ok = true;
    for (let i = 0; i < lastUsed; i++) {
      if (!used[i]) continue;
      const j = kashiParams.indexOf(rebuild[i]);
      if (j < 0 || fn.params[i].type === "RestElement") { ok = false; break; }
      map.set(j, fn.params[i]);
    }
    if (ok) {
      const n = map.size ? Math.max(...map.keys()) + 1 : 0;
      const params = Array.from({ length: n }, (_, j) => (map.has(j) ? fm.renderedNode(map.get(j)) : `_${kashiParams[j]}`));
      const body = fm.renderedNode(fn.body);
      const asyncKw = fn.async ? "async " : "";
      if (fn.type === "ArrowFunctionExpression") return `${asyncKw}(${params.join(", ")}) => ${body}`;
      return `${asyncKw}function${fn.generator ? "*" : ""}${fn.id ? " " + fn.id.name : ""}(${params.join(", ")}) ${body}`;
    }
  }
  const args = rebuild.slice(0, lastUsed).map((r) => (r === null ? (fm.ts ? "undefined as never" : "undefined") : r));
  return wrapCall(text, expr, kashiParams.slice(0, paramsFor(args, kashiParams)), args);
}
/** نام‌های شناسه در یک گره */
export function namesIn(node) {
  const out = new Set();
  walkAll(node, (n) => { if (n.type === "Identifier" || n.type === "JSXIdentifier") out.add(n.name); });
  return out;
}
export function substituteParams(fm, fn, used, rebuild, kashiParams) {
  if (fn.params.some((p, i) => used[i] && p.type !== "Identifier")) return null;
  const bodyNames = namesIn(fn.body);
  const oldNames = fn.params.map(paramName);
  // نام پارامترهای تازه نباید با نامی در بدنه برخورد کند (مگر خودِ همان پارامتر قدیمی هم‌نام)
  const rename = new Map();
  for (const k of kashiParams) {
    let q = k;
    while (bodyNames.has(q) && !(oldNames.includes(q) && rebuild[oldNames.indexOf(q)] === k)) q += "_";
    rename.set(k, q);
  }
  const word = (p) => new RegExp(`(^|[^\\w$.])${p.replace(/\$/g, "\\$")}(?=[^\\w$]|$)`, "g");
  const exprFor = (i) => {
    let t = rebuild[i];
    for (const [k, q] of rename) if (k !== q) t = t.replace(word(k), (_, pre) => pre + q);
    return t;
  };
  const subst = new Map();
  fn.params.forEach((p, i) => { if (used[i]) subst.set(paramName(p), exprFor(i)); });
  // پارامتر در بدنه دوباره تعریف یا مقداردهی شده؟
  let bad = false;
  const extra = [];
  walkAll(fn.body, (n, parent, key) => {
    if (bad) return;
    if ((n.type === "VariableDeclarator" || n.type === "FunctionDeclaration") && n.id && subst.has(n.id.name)) bad = true;
    if ((n.type === "ArrowFunctionExpression" || n.type === "FunctionExpression") && n.params.some((q) => subst.has(paramName(q)))) bad = true;
    if (n.type !== "Identifier" || !subst.has(n.name)) return;
    if ((parent?.type === "MemberExpression" || parent?.type === "OptionalMemberExpression") && key === "property" && !parent.computed) return;
    if (parent?.type === "ObjectProperty" && key === "key" && !parent.computed) return;
    if ((parent?.type === "AssignmentExpression" && key === "left") || parent?.type === "UpdateExpression") { bad = true; return; }
    if (parent?.type === "ObjectProperty" && parent.shorthand && key === "value") { extra.push({ start: parent.start, end: parent.end, text: `${n.name}: ${subst.get(n.name)}` }); return; }
    const t = subst.get(n.name);
    // در جایگاه آرگومان، عضو آرایه یا مقدار، پرانتز لازم نیست: setDate(d) ← setDate(date ? dayjs(date) : null)
    const bare = /^[\w$.]+$/.test(t)
      || ((parent?.type === "CallExpression" || parent?.type === "NewExpression") && key !== "callee")
      || parent?.type === "ArrayExpression" || parent?.type === "JSXExpressionContainer" || parent?.type === "ReturnStatement"
      || (parent?.type === "ObjectProperty" && key === "value") || (parent?.type === "VariableDeclarator" && key === "init");
    extra.push({ start: n.start, end: n.end, text: bare ? t : `(${t})` });
  });
  if (bad) return null;
  let body;
  try { body = fm.renderedWith(fn.body.start, fn.body.end, extra); } catch { return null; }
  const all = [...subst.values()].join(" ");
  let n = 0;
  kashiParams.forEach((k, i) => { if (word(rename.get(k)).test(all)) n = i + 1; });
  const params = kashiParams.slice(0, n).map((k) => rename.get(k));
  const asyncKw = fn.async ? "async " : "";
  if (fn.type === "ArrowFunctionExpression") return `${asyncKw}(${params.join(", ")}) => ${body}`;
  return `${asyncKw}function${fn.generator ? "*" : ""}${fn.id ? " " + fn.id.name : ""}(${params.join(", ")}) ${body}`;
}
export function isParamUsed(fn, i) {
  const p = fn.params[i];
  if (!p) return false;
  if (p.type === "RestElement") return true;
  const n = paramName(p);
  return n === null || usesName(fn.body, n);
}
function paramsFor(args, kashiParams) {
  let n = 0;
  kashiParams.forEach((p, i) => { if (args.some((a) => new RegExp(`(^|[^\\w$.])${p.replace(/\$/g, "\\$")}([^\\w$]|$)`).test(a))) n = i + 1; });
  return n;
}
function wrapCall(text, expr, params, args) {
  const callee = expr.type === "Identifier" || expr.type === "MemberExpression" ? text : `(${text})`;
  // اگر نام پارامتر واسط در خود handler هم هست، نام دیگری بگیرد تا سایه نیندازد
  const word = (p) => new RegExp(`(^|[^\\w$.])${p.replace(/\$/g, "\\$")}(?=[^\\w$]|$)`, "g");
  for (const p of params) {
    if (!word(p).test(callee)) continue;
    let q = `${p}_`;
    while (word(q).test(callee)) q += "_";
    params = params.map((x) => (x === p ? q : x));
    args = args.map((a) => a.replace(word(p), (_, pre) => pre + q));
  }
  return `(${params.join(", ")}) => ${callee}(${args.join(", ")})`;
}

/**
 * onChange={(e) => setX(e.target.value)} ← onValueChange={(value) => setX(value)}
 * فقط وقتی همهٔ استفاده‌های پارامتر رویداد e.target.value یا e.currentTarget.value است
 */
export function eventToValueHandler(ctx, attr, label) {
  const fm = ctx.fm;
  const expr = exprOf(attr);
  const resolved = resolveFunction(fm, expr);
  if (!resolved || !resolved.inline) ctx.fail(`${label}: handler باید درون‌خطی باشد تا e.target.value به مقدار تبدیل شود`);
  const fn = resolved.fn;
  if (fn.params.length === 0) return fm.renderedNode(expr);
  if (fn.params.length > 1 || fn.params[0].type !== "Identifier") ctx.fail(`${label}: امضای handler ساده نیست`);
  const p = fn.params[0].name;
  const uses = [];
  let bad = false;
  walkAll(fn.body, (n, parent, key) => {
    if (n.type !== "Identifier" || n.name !== p) return;
    if ((parent?.type === "MemberExpression" || parent?.type === "OptionalMemberExpression") && key === "property" && !parent.computed) return;
    const m1 = parent && (parent.type === "MemberExpression" || parent.type === "OptionalMemberExpression") && key === "object" ? parent : null;
    const m2 = m1 && fm.parents.get(m1);
    if (m1 && !m1.computed && /^(target|currentTarget)$/.test(m1.property.name) && m2 && (m2.type === "MemberExpression" || m2.type === "OptionalMemberExpression") && !m2.computed && m2.property.name === "value") uses.push(m2);
    else bad = true;
  });
  if (bad) ctx.fail(`${label}: handler از رویداد چیزی جز e.target.value می‌خواند`);
  const valueName = fm.declared.has("value") ? "nextValue" : "value";
  // بدنه با جایگزینی e.target.value ← value
  const body = fn.body;
  let out = "", at = body.start;
  for (const u of uses.sort((a, b) => a.start - b.start)) {
    out += fm.rendered(at, u.start) + valueName;
    at = u.end;
  }
  out += fm.rendered(at, body.end);
  return `${fn.async ? "async " : ""}(${valueName}) => ${out}`;
}
