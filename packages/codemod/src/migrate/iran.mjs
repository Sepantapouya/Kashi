// فیلدهای ایرانی: TextField یا Input که با regex کد ملی، موبایل، کارت، شبا یا کد پستی اعتبارسنجی می‌شود
// ← NationalIdInput، MobileInput، CardNumberInput، IbanInput، PostalCodeInput کاشی (با اعتبارسنجی واقعی، نه فقط الگو:
// رقم کنترل کد ملی، الگوریتم لون کارت، mod-97 شبا).
// فقط وقتی تبدیل می‌شود که هم regex مشخص باشد و هم (برای الگوهای مبهم مثل ۱۰ رقم) برچسب یا نام فیلد معنا را تأیید کند.
import { walkAll } from "./engine.mjs";
import { DOM_PASS, eventToValueHandler, staticValue, exprOf, attrsOf } from "./jsx.mjs";
import { dropNote, statusToError } from "./helpers.mjs";

const KINDS = {
  nationalId: { to: "NationalIdInput", hint: /ملی|national|melli|meli|\bnid\b|codemelli|kodmeli/i, label: "کد ملی" },
  mobile: { to: "MobileInput", hint: /موبایل|همراه|تلفن|mobile|phone|cell|tel/i, label: "موبایل" },
  card: { to: "CardNumberInput", hint: /کارت|card|pan\b/i, label: "شمارهٔ کارت" },
  iban: { to: "IbanInput", hint: /شبا|sheba|shaba|iban/i, label: "شبا" },
  postal: { to: "PostalCodeInput", hint: /پستی|postal|zip|post.?code/i, label: "کد پستی" },
};

/** نوع یک regex (متن الگو) */
export function classifyRegex(src) {
  const s = src.replace(/\[0-9\]|\\d|\[۰-۹0-9\]|\[0-9۰-۹\]/g, "D");
  if (/IR/i.test(src) && /D\{24\}|D\{22\}/.test(s)) return "iban";
  // این regex الگوی regex کاربر را دسته‌بندی می‌کند، نه شمارهٔ موبایل را؛ اعتبارسنجی با فیلد کاشی است
  // eslint-disable-next-line kashi/prefer-kashi-validators
  if (/(09|\(\\\+98\|0\)\??9|\(\?:\\\+98\|0\)\??9|\+?98|0\?9)/.test(src) && /D\{9\}|D\{8,9\}/.test(s)) return "mobile";
  if (/^\^?9D\{9\}\$?$/.test(s)) return "mobile";
  if (/D\{16\}/.test(s) || /(D\{4\}[- ]?\??){3}D\{4\}/.test(s) || /\(D\{4\}\[- \]\?\)\{3\}D\{4\}/.test(s)) return "card";
  if (/^\^?D\{10\}\$?$/.test(s)) return "ten"; // کد ملی یا کد پستی: با برچسب معلوم می‌شود
  return null;
}

/** همهٔ regexهایی که اعتبارسنجی این فیلد را می‌سازند */
export function fieldRegexes(fm, el, { formItem } = {}) {
  const out = [];
  const consts = regexConsts(fm);
  const scan = (node) => walkAll(node, (n) => {
    if (n.type === "RegExpLiteral") out.push(n.pattern);
    if (n.type === "NewExpression" && n.callee.name === "RegExp" && n.arguments[0]?.type === "StringLiteral") out.push(n.arguments[0].value);
    if (n.type === "Identifier" && consts.has(n.name)) out.push(consts.get(n.name));
  });
  for (const a of el.openingElement.attributes) {
    if (a.type !== "JSXAttribute") continue;
    const n = a.name.name;
    if (n === "pattern" && a.value?.type === "StringLiteral") out.push(a.value.value);
    else if (["inputProps", "slotProps", "error", "helperText", "rules", "status"].includes(n) && a.value) {
      scan(a.value);
      if (n === "inputProps" || n === "slotProps") walkAll(a.value, (x) => { if (x.type === "ObjectProperty" && (x.key.name ?? x.key.value) === "pattern" && x.value.type === "StringLiteral") out.push(x.value.value); });
    }
  }
  if (formItem) {
    const rules = formItem.openingElement.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === "rules");
    if (rules?.value) scan(rules.value);
  }
  return out;
}
function regexConsts(fm) {
  if (fm.__regexConsts) return fm.__regexConsts;
  const m = new Map();
  walkAll(fm.ast.program, (n) => {
    if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.init) {
      if (n.init.type === "RegExpLiteral") m.set(n.id.name, n.init.pattern);
      else if (n.init.type === "NewExpression" && n.init.callee.name === "RegExp" && n.init.arguments[0]?.type === "StringLiteral") m.set(n.id.name, n.init.arguments[0].value);
    }
  });
  return (fm.__regexConsts = m);
}

/** متنی که معنای فیلد را می‌گوید: label، name، id، placeholder و برچسب Form.Item */
function contextText(fm, el, formItem) {
  const parts = [];
  const take = (e) => {
    for (const a of e.openingElement.attributes) {
      if (a.type !== "JSXAttribute" || !["label", "name", "id", "placeholder", "aria-label", "autoComplete"].includes(a.name.name) || !a.value) continue;
      parts.push(fm.src(a.value));
    }
  };
  take(el);
  if (formItem) take(formItem);
  return parts.join(" ");
}

/** نوع فیلد ایرانی، یا null */
export function detectPersianField(fm, el, opts = {}) {
  const regexes = fieldRegexes(fm, el, opts);
  if (!regexes.length) return null;
  const ctxText = contextText(fm, el, opts.formItem);
  for (const r of regexes) {
    const k = classifyRegex(r);
    if (!k) continue;
    if (k === "ten") {
      if (KINDS.nationalId.hint.test(ctxText)) return { kind: "nationalId", regex: r };
      if (KINDS.postal.hint.test(ctxText)) return { kind: "postal", regex: r };
      continue;
    }
    return { kind: k, regex: r };
  }
  return null;
}

/** فقط برای گزارش: فیلدی که برچسبش ایرانی است ولی regex ندارد */
export function suggestPersianField(fm, el, formItem) {
  const t = contextText(fm, el, formItem);
  for (const [k, v] of Object.entries(KINDS)) if (v.hint.test(t) && k !== "mobile") return v;
  if (/موبایل|mobile/i.test(t)) return KINDS.mobile;
  return null;
}

const STRIP_PATTERN = (ctx, a) => {
  // pattern/maxLength/inputMode را کاشی خودش می‌گذارد؛ بقیهٔ inputProps را نمی‌شناسیم
  const e = exprOf(a);
  if (e?.type !== "ObjectExpression") ctx.fail(`${a.name.name} پویا`);
  walkAll(e, (x) => {
    if (x.type !== "ObjectProperty") return;
    const k = x.key.name ?? x.key.value;
    if (["pattern", "maxLength", "inputMode", "htmlInput", "dir"].includes(k)) return;
    if (x.value.type === "ObjectExpression") return;
    ctx.fail(`${a.name.name}.${k}`);
  });
};

/** spec تبدیل یک TextField/Input به فیلد ایرانی کاشی؛ null اگر فیلد ایرانی نیست */
export function persianFieldFor(fm, el, lib, { formItem } = {}) {
  const found = detectPersianField(fm, el, { formItem });
  if (!found) return null;
  const kind = KINDS[found.kind];
  const { map } = attrsOf(el);
  const helperText = map.get("helperText"), error = map.get("error");
  return {
    to: kind.to,
    pass: (n) => DOM_PASS(n) && n !== "style" || ["value", "defaultValue", "placeholder", "name", "required", "disabled", "autoFocus", "id", "label", "readOnly", "onBlur", "onFocus"].includes(n),
    props: {
      onChange: (ctx, a) => ctx.expr("onValueChange", eventToValueHandler(ctx, a, "onChange")),
      inputProps: STRIP_PATTERN, slotProps: STRIP_PATTERN,
      pattern: null, maxLength: null, inputMode: null, type: null,
      helperText: () => {}, error: () => {},
      variant: dropNote("کاشی یک ظاهر فیلد دارد"), fullWidth: null, margin: null, color: null,
      size: (ctx, a) => { const v = staticValue(a); const t = { small: "sm", medium: null, middle: null, large: "lg" }; if (!(v in t)) ctx.fail("size"); if (t[v]) ctx.str("size", t[v]); },
      InputLabelProps: null,
      allowClear: (ctx) => ctx.fail("allowClear"),
      status: statusToError,
    },
    finalize(ctx) {
      // helperText + error همان قاعدهٔ TextField
      if (helperText || error) {
        const h = helperText ? ctx.exprText(helperText) : null;
        const ev = error ? staticValue(error) : undefined;
        if (error && ev !== false) {
          const cond = ctx.exprText(error);
          if (h) { ctx.expr("error", `(${cond}) ? ${h} : undefined`); ctx.expr("hint", `(${cond}) ? undefined : ${h}`); }
          else ctx.expr("error", cond);
        } else if (h) ctx.expr("hint", h);
      }
      ctx.note(`فیلد ${kind.label} با اعتبارسنجی کاشی (regex ‏/${found.regex}/)؛ ارقام فارسی نمایش داده می‌شود و مقدار لاتین برمی‌گردد`);
    },
  };
}
