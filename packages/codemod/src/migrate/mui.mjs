// نگاشت MUI (Material UI v5/v6/v7، ‏@mui/lab و ‏@mui/x-*) به کاشی؛ هر prop از API واقعی packages/react/src
import { Unsupported, walkAll } from "./engine.mjs";
import { DOM_PASS, KEY_ONLY, KEY_CLASS, adaptHandler, eventToValueHandler, staticValue, exprOf, meaningfulChildren, buildElement, jsxName, literalOf, rootIdent } from "./jsx.mjs";
import { mapTo, renameTo, flagTo, stash, keep, fail, dropNote, SIZE3, libName, asElement, childrenAsProp, childrenAsExpr, libChildren, onlyProps, attr, findConstDecl, shiftIndent, listText, rowTypeCandidates, fixRowInterface } from "./helpers.mjs";
import { spacing } from "./sx.mjs";
import { datePickerSpec } from "./dates.mjs";
import { persianFieldFor } from "./iran.mjs";

export { MUI_SOURCES, muiMatch } from "./sources.mjs";

const BUTTON_VARIANT = {
  contained: { primary: "primary", inherit: "secondary", secondary: "secondary", error: "danger" },
  outlined: { primary: "outline", inherit: "secondary", secondary: "secondary", error: "danger-secondary" },
  text: { primary: "tertiary", inherit: "tertiary", secondary: "tertiary", error: "danger-secondary" },
};
const RIPPLE = { disableRipple: null, disableFocusRipple: null, disableTouchRipple: null, centerRipple: null, focusRipple: null, TouchRippleProps: null, touchRippleRef: null, disableElevation: null, focusVisibleClassName: null };

const NATIVE_BUTTON = (n) => DOM_PASS(n) || ["href", "target", "rel", "type", "disabled", "name", "value", "form", "autoFocus", "download"].includes(n);

const button = {
  to: "Button",
  pass: NATIVE_BUTTON,
  spread: true,
  style: true,
  props: {
    ...RIPPLE,
    variant: stash("variant"),
    color: stash("color"),
    size: mapTo("size", SIZE3),
    fullWidth: flagTo("block"),
    startIcon: renameTo("iconStart"),
    endIcon: renameTo("iconEnd"),
    component: renameTo("as"),
    LinkComponent: renameTo("as"),
    loading: renameTo("loading"),
    loadingPosition: dropNote("جای اسپینر در کاشی ثابت است"),
    loadingIndicator: fail("loadingIndicator سفارشی"),
  },
  finalize(ctx) {
    const v = ctx.state.variant ? staticValue(ctx.state.variant) : "text";
    const c = ctx.state.color ? staticValue(ctx.state.color) : "primary";
    if (v === undefined || c === undefined) ctx.fail("variant یا color پویا است؛ گونهٔ کاشی را دستی انتخاب کنید");
    const row = BUTTON_VARIANT[v];
    if (!row) ctx.fail(`variant="${v}" در کاشی معادل ندارد`);
    if (!(c in row)) ctx.fail(`color="${c}": کاشی برای دکمه فقط برند، خنثی و خطر دارد`);
    ctx.str("variant", row[c]);
    if (v === "text" && c === "primary") ctx.note("دکمهٔ متنی کاشی (tertiary) خنثی است، نه رنگ برند");
  },
};

// ---------- آیکون‌ها (@mui/icons-material ← @kashi-ui/icons/react) ----------
// فقط آیکون‌هایی که معنایشان یکی است؛ فلش چپ و راست عمداً نیست (در راست‌به‌چپ جهتشان معنا دارد)
const MUI_ICONS = {
  Visibility: "IconEye", VisibilityOff: "IconEyeOff", Person: "IconUser", Email: "IconMail", Mail: "IconMail", Phone: "IconPhone",
  Lock: "IconLock", Search: "IconSearch", Close: "IconClose", Check: "IconCheck", Add: "IconPlus", Delete: "IconTrash", Edit: "IconEdit",
  Menu: "IconMenu", Home: "IconHome", Settings: "IconSettings", Info: "IconInfo", Warning: "IconWarning", Error: "IconError",
  ExpandMore: "IconChevronDown", ExpandLess: "IconChevronUp", KeyboardArrowDown: "IconChevronDown", KeyboardArrowUp: "IconChevronUp",
  CalendarToday: "IconCalendar", CalendarMonth: "IconCalendar", Event: "IconCalendar", Download: "IconDownload", FileDownload: "IconDownload",
  Upload: "IconUpload", FileUpload: "IconUpload", Logout: "IconLogout", Star: "IconStar", Favorite: "IconHeart", Share: "IconShare",
  FilterList: "IconFilter", Refresh: "IconRefresh", ContentCopy: "IconCopy", Notifications: "IconBell", ShoppingCart: "IconShoppingCart",
  MoreVert: "IconMoreVertical", MoreHoriz: "IconMore", Link: "IconLink", Send: "IconSend", Save: "IconSave", LocationOn: "IconMapPin",
  Place: "IconMapPin", CreditCard: "IconCreditCard", AccountBalanceWallet: "IconWallet", AccessTime: "IconClock", Schedule: "IconClock",
  Folder: "IconFolder", InsertDriveFile: "IconFile", Description: "IconFile", Image: "IconImage", PhotoCamera: "IconCamera", CameraAlt: "IconCamera",
  LightMode: "IconSun", DarkMode: "IconMoon", Language: "IconGlobe", Public: "IconGlobe", Remove: "IconMinus", People: "IconUsers", Group: "IconUsers",
};
const ICON_COLOR = {
  inherit: null, action: "var(--k-text-tertiary)", disabled: "var(--k-text-quaternary)", primary: "var(--k-text-brand)",
  error: "var(--k-text-error)", success: "var(--k-text-success)", warning: "var(--k-text-warning)", info: "var(--k-text-info)",
};
// اندازهٔ آیکون MUI: small ۲۰، medium ۲۴، large ۳۵ پیکسل؛ آیکون کاشی پیش‌فرض ۲۰ است
const ICON_SIZE = { small: null, medium: "{24}", large: "{35}", inherit: '"1em"' };

/** نام کاشی برای آیکون MUI (PersonOutline، MailOutlined، EditRounded ← نام پایه) یا null */
export function muiIconName(imported) {
  const base = imported.replace(/Icon$/, "").replace(/(Outlined|Rounded|Sharp|TwoTone)$/, "");
  return MUI_ICONS[base] ?? MUI_ICONS[base.replace(/Outline$/, "")] ?? null;
}

export function muiIconSpec(imported) {
  const to = muiIconName(imported);
  if (!to) return null;
  return {
    to, module: "@kashi-ui/icons/react", spread: false, style: true,
    pass: (n) => DOM_PASS(n) || n === "onClick" || n === "width" || n === "height",
    props: {
      fontSize: (ctx, a) => { const v = staticValue(a); if (!(v in ICON_SIZE)) ctx.fail(`fontSize="${v ?? "پویا"}"`); if (ICON_SIZE[v]) ctx.set("size", ICON_SIZE[v]); },
      color: (ctx, a) => { const v = staticValue(a); if (!(v in ICON_COLOR)) ctx.fail(`رنگ آیکون «${v ?? "پویا"}» معادل روشن ندارد`); if (ICON_COLOR[v]) ctx.sxExtra.push(`color: ${JSON.stringify(ICON_COLOR[v])}`); },
      htmlColor: (ctx, a) => ctx.sxExtra.push(`color: ${ctx.exprText(a)}`),
      titleAccess: renameTo("title"),
      inheritViewBox: null, shapeRendering: null,
    },
    // sx={{ fontSize: 32 }} ← size={32}؛ بقیهٔ کلیدها مثل همیشه به style
    sx(ctx, a) {
      const e = exprOf(a);
      if (e?.type !== "ObjectExpression") ctx.fail("sx آیکون شیء ثابت نیست");
      const rest = [];
      for (const p of e.properties) {
        const k = p.type === "ObjectProperty" && !p.computed ? (p.key.name ?? p.key.value) : null;
        const v = k === "fontSize" ? literalOf(p.value) : undefined;
        if (k === "fontSize" && (typeof v === "number" || typeof v === "string")) ctx.set("size", typeof v === "number" ? `{${v}}` : JSON.stringify(v));
        else rest.push(p);
      }
      if (rest.length) ctx.fail("sx آیکون جز fontSize");
    },
  };
}

/** فرزند تنهای دکمه: cond ? <VisibilityOff /> : <Visibility /> (هر دو آیکون چشم MUI) ← { test } */
function visibilityToggle(fm, el) {
  const kids = meaningfulChildren(el);
  if (kids.length !== 1 || kids[0].type !== "JSXExpressionContainer" || kids[0].expression.type !== "ConditionalExpression") return null;
  const c = kids[0].expression;
  const icon = (n) => {
    const e = asElement(n);
    const b = e && e.openingElement.name.type === "JSXIdentifier" ? fm.bindings.get(e.openingElement.name.name) : null;
    return b && /icons-material|material-ui\/icons/.test(b.source) ? b.imported.replace(/(Outlined|Rounded|Sharp|TwoTone)$/, "") : null;
  };
  const pair = [icon(c.consequent), icon(c.alternate)];
  if (!pair.every((x) => x === "Visibility" || x === "VisibilityOff") || pair[0] === pair[1]) return null;
  // test درست وقتی رمز دیده می‌شود: شاخهٔ «VisibilityOff» (دکمهٔ پنهان کردن)
  const test = fm.renderedNode(c.test);
  return { test: pair[0] === "VisibilityOff" ? test : `!(${test})` };
}

const iconButton = {
  to: "Button",
  pass: NATIVE_BUTTON,
  spread: true,
  style: true,
  props: { ...RIPPLE, size: mapTo("size", SIZE3), edge: null, color: stash("color"), component: renameTo("as") },
  finalize(ctx) {
    const c = ctx.state.color ? staticValue(ctx.state.color) : "default";
    const table = { default: "tertiary", inherit: "tertiary", primary: "tertiary", secondary: "tertiary", error: "danger-secondary" };
    if (c === undefined || !(c in table)) ctx.fail(`color="${c ?? "پویا"}" برای دکمهٔ آیکونی`);
    ctx.set("iconOnly", true);
    ctx.str("variant", table[c]);
    if (!ctx.has("aria-label") && !ctx.has("aria-labelledby")) {
      // {show ? <VisibilityOff /> : <Visibility />}: دکمهٔ نمایش رمز؛ همان برچسب‌های Input کاشی
      const toggle = visibilityToggle(ctx.fm, ctx.el);
      if (toggle) {
        ctx.set("aria-label", `{${toggle.test} ? "پنهان کردن رمز" : "نمایش رمز"}`);
        ctx.set("aria-pressed", `{${toggle.test}}`);
        ctx.note("برچسب صفحه‌خوان دکمهٔ نمایش رمز اضافه شد");
      } else ctx.todo("دکمهٔ فقط‌آیکون aria-label ندارد؛ برای صفحه‌خوان نام بدهید");
    }
  },
};

// ---------- فیلدها ----------
const FIELD_PASS = (n) => DOM_PASS(n) || ["value", "defaultValue", "onChange", "placeholder", "name", "type", "required", "disabled", "autoFocus", "autoComplete", "id", "label", "readOnly", "onBlur", "onFocus", "onKeyDown"].includes(n);

/** InputProps / slotProps.input / inputProps / slotProps.htmlInput ← propهای کاشی */
function inputExtras(ctx, a, kind) {
  const e = exprOf(a);
  if (!e || e.type !== "ObjectExpression") ctx.fail(`${a.name.name} شیء ثابت نیست`);
  for (const p of e.properties) {
    if (p.type !== "ObjectProperty" || p.computed) ctx.fail(`${a.name.name}: spread یا کلید پویا`);
    const key = p.key.name ?? p.key.value;
    if (kind === "slots") {
      if (key === "input" || key === "htmlInput") { inputExtras(ctx, { name: { name: `slotProps.${key}` }, value: { type: "JSXExpressionContainer", expression: p.value } }, key === "input" ? "input" : "html"); continue; }
      if (key === "inputLabel" || key === "formHelperText") { if (p.value.type === "ObjectExpression" && p.value.properties.every((q) => (q.key?.name ?? q.key?.value) === "shrink")) continue; }
      ctx.fail(`slotProps.${key}`);
    }
    if (kind === "input") {
      if (key === "startAdornment" || key === "endAdornment") { ctx.expr(key === "startAdornment" ? "addonStart" : "addonEnd", adornment(ctx, p.value)); continue; }
      if (key === "readOnly") { ctx.set("readOnly", `{${ctx.fm.renderedNode(p.value)}}`); continue; }
      if (key === "disableUnderline") continue;
      ctx.fail(`InputProps.${key}`);
    }
    if (kind === "html") {
      if (["maxLength", "minLength", "pattern", "inputMode", "min", "max", "step", "dir", "autoComplete", "aria-label", "aria-describedby", "enterKeyHint"].includes(key)) {
        const v = literalOf(p.value);
        ctx.set(key, typeof v === "string" ? JSON.stringify(v) : `{${ctx.fm.renderedNode(p.value)}}`);
        continue;
      }
      ctx.fail(`inputProps.${key}`);
    }
  }
}
function adornment(ctx, node) {
  const el = asElement(node);
  if (el && libName(ctx.fm, el) === "InputAdornment") {
    onlyProps(ctx.fm, el, ["position", "key", "disableTypography"], "InputAdornment");
    ctx.consumeEl(el);
    const inner = childrenAsExpr(ctx.fm, el);
    if (inner == null) ctx.fail("InputAdornment خالی");
    return inner;
  }
  return ctx.fm.renderedNode(node);
}

/** helperText + error (بولی MUI) ← hint و error (پیام کاشی) */
function helperAndError(ctx) {
  const { helperText, error } = ctx.state;
  if (!helperText && !error) return;
  const h = helperText ? ctx.exprText(helperText) : null;
  if (error) {
    const ev = staticValue(error);
    if (ev === false) { if (h) ctx.expr("hint", h); return; }
    const cond = ctx.exprText(error);
    if (ev === true) { ctx.expr("error", h ?? "true"); return; }
    // helperText={invalid ? "پیام خطا" : "راهنما"} با همان شرط error: هر شاخه به جای خودش
    const he = exprOf(helperText);
    const ee = exprOf(error);
    const norm = (n) => ctx.fm.src(n).replace(/\s+/g, "");
    const emptyText = (n) => (n.type === "StringLiteral" && n.value === "") || n.type === "NullLiteral" || (n.type === "Identifier" && n.name === "undefined");
    const unBang = (n) => (n.type === "UnaryExpression" && n.operator === "!" && n.argument.type === "UnaryExpression" && n.argument.operator === "!" ? n.argument.argument
      : n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === "Boolean" && n.arguments.length === 1 ? n.arguments[0] : n);
    // error={A && !!B} و helperText={A ? B : Y}: پیام خطا خودش B است (رشتهٔ خالی در کاشی یعنی بی‌خطا)
    if (h && he?.type === "ConditionalExpression" && ee?.type === "LogicalExpression" && ee.operator === "&&"
      && norm(ee.left) === norm(he.test) && norm(unBang(ee.right)) === norm(he.consequent)) {
      const t = ctx.fm.renderedNode(he.test);
      ctx.expr("error", `${paren(t)} ? ${ctx.fm.renderedNode(he.consequent)} : undefined`);
      if (!emptyText(he.alternate)) ctx.expr("hint", `${paren(t)} ? undefined : ${ctx.fm.renderedNode(he.alternate)}`);
    } else if (h && he?.type === "ConditionalExpression" && norm(he.test) === norm(ee)) {
      const [c, a] = [ctx.fm.renderedNode(he.consequent), ctx.fm.renderedNode(he.alternate)];
      ctx.expr("error", `${paren(cond)} ? ${c} : undefined`);
      if (!emptyText(he.alternate)) ctx.expr("hint", `${paren(cond)} ? undefined : ${a}`);
    } else if (h) { ctx.expr("error", `${paren(cond)} ? ${h} : undefined`); ctx.expr("hint", `${paren(cond)} ? undefined : ${h}`); }
    else ctx.expr("error", cond);
    return;
  }
  ctx.expr("hint", h);
}
const paren = (t) => (/^[\w$.!]+$/.test(t) ? t : `(${t})`);

const textFieldProps = {
  helperText: stash("helperText"),
  error: stash("error"),
  variant: dropNote("کاشی یک ظاهر فیلد دارد (outlined/filled/standard یکی می‌شوند)"),
  fullWidth: null,
  margin: dropNote("فاصلهٔ margin را با چیدمان والد بدهید"),
  color: null,
  focused: null,
  InputLabelProps: (ctx, a) => { const e = exprOf(a); if (!(e?.type === "ObjectExpression" && e.properties.every((p) => (p.key?.name ?? p.key?.value) === "shrink"))) ctx.fail("InputLabelProps"); },
  FormHelperTextProps: fail("FormHelperTextProps"),
  size: mapTo("size", { small: "sm", medium: null }),
  InputProps: (ctx, a) => inputExtras(ctx, a, "input"),
  inputProps: (ctx, a) => inputExtras(ctx, a, "html"),
  slotProps: (ctx, a) => inputExtras(ctx, a, "slots"),
  inputRef: renameTo("ref"),
  multiline: stash("multiline"),
  rows: stash("rows"), minRows: stash("rows"), maxRows: stash("maxRows"),
  select: stash("select"),
  SelectProps: stash("SelectProps"),
  hiddenLabel: null,
};

function textField(fm, el, opts) {
  const has = (n) => !!attr(el, n);
  // انتخاب‌گر: <TextField select> با MenuItem
  if (has("select") && staticValue(attr(el, "select")) !== false) return buildElement(fm, el, selectSpec({ fromTextField: true }), opts);
  // فیلدهای فارسی: کد ملی، موبایل، کارت، شبا (با regex اعتبارسنجی)
  const persian = persianFieldFor(fm, el, "mui");
  if (persian) return buildElement(fm, el, persian, opts);
  const multiline = has("multiline") && staticValue(attr(el, "multiline")) !== false;
  if (has("multiline") && staticValue(attr(el, "multiline")) === undefined) throw new Unsupported("multiline پویا");
  return buildElement(fm, el, {
    to: multiline ? "Textarea" : "Input",
    pass: FIELD_PASS,
    props: textFieldProps,
    finalize(ctx) {
      helperAndError(ctx);
      if (multiline) {
        const rows = ctx.state.rows, maxRows = ctx.state.maxRows;
        if (rows) ctx.set("rows", ctx.valueText(rows));
        if (maxRows) { ctx.set("autoResize", true); ctx.set("maxRows", ctx.valueText(maxRows)); }
        ctx.removeOut("type");
        if (ctx.out.some((o) => /^(addonStart|addonEnd|size)=/.test(o))) ctx.fail("Textarea کاشی addon و size ندارد");
      } else if (ctx.state.rows || ctx.state.maxRows) ctx.fail("rows بدون multiline");
      // type={show ? "text" : "password"}: برنامه خودش نمایش رمز را می‌گرداند؛ دکمهٔ داخلی کاشی دومی می‌شد
      const t = attr(el, "type");
      if (!multiline && t && staticValue(t) === undefined) {
        ctx.set("revealable", "{false}");
        ctx.note("type پویا است؛ دکمهٔ نمایش رمز خود کاشی خاموش شد (revealable={false}) تا با دکمهٔ شما دوتا نشود");
      }
    },
  }, opts);
}

// ---------- Select ----------
function selectSpec({ fromTextField = false, label } = {}) {
  return {
    to: "Select",
    pass: (n) => FIELD_PASS(n) && n !== "type",
    props: {
      ...(fromTextField ? textFieldProps : {}),
      select: null,
      // labelId فقط InputLabel همان FormControl را وصل می‌کرد؛ کاشی label را خودش وصل می‌کند
      labelId: (ctx) => { if (!label) ctx.fail("labelId بیرون از FormControl با InputLabel"); },
      label: fromTextField ? keep : null, // در Select خود MUI ‏label فقط برای شکاف حاشیه است؛ برچسب واقعی InputLabel است
      helperText: stash("helperText"), error: stash("error"),
      variant: null, fullWidth: null, autoWidth: null, displayEmpty: null, color: null,
      size: mapTo("size", { small: "sm", medium: null }),
      multiple: fail("multiple: از MultiSelect کاشی استفاده کنید (مقدار string[] و onChange(value))"),
      native: flagTo("native"),
      renderValue: fail("renderValue"),
      MenuProps: fail("MenuProps"),
      input: fail("input سفارشی"),
      IconComponent: fail("IconComponent"),
      SelectProps: (ctx, a) => {
        const e = exprOf(a);
        if (e?.type !== "ObjectExpression") ctx.fail("SelectProps");
        for (const p of e.properties) {
          const k = p.key?.name ?? p.key?.value;
          if (k === "native") ctx.set("native", `{${ctx.fm.renderedNode(p.value)}}`);
          else if (k !== "displayEmpty") ctx.fail(`SelectProps.${k}`);
        }
      },
    },
    finalize(ctx) {
      helperAndError(ctx);
      if (label) ctx.set("label", label);
    },
    children(ctx) {
      // MenuItem ← <option>؛ در map هم
      const fm = ctx.fm;
      const el = ctx.el;
      if (!el.closingElement) return "";
      const items = [];
      collectMenuItems(fm, el, items);
      const extra = items.map((it) => ({ start: it.start, end: it.end, text: option(ctx, it) }));
      return fm.renderedWith(el.openingElement.end, el.closingElement.start, extra);
    },
  };
}
function collectMenuItems(fm, el, out) {
  for (const c of el.children) {
    if (c.type === "JSXText") { if (c.value.trim()) throw new Unsupported("Select: متن مستقیم در فرزندان"); continue; }
    if (c.type === "JSXElement") {
      const n = libName(fm, c);
      if (n === "MenuItem") { out.push(c); continue; }
      if (jsxName(c.openingElement.name) === "option" || jsxName(c.openingElement.name) === "optgroup") continue;
      throw new Unsupported(`Select: فرزند <${jsxName(c.openingElement.name)}>`);
    }
    if (c.type === "JSXExpressionContainer") {
      if (c.expression.type === "JSXEmptyExpression") continue;
      // {items.map((x) => <MenuItem …>)} یا {cond && <MenuItem>}
      let found = 0;
      const visit = (n) => {
        if (!n || typeof n !== "object") return;
        if (n.type === "JSXElement") {
          const name = libName(fm, n);
          if (name === "MenuItem") { out.push(n); found++; return; }
          throw new Unsupported(`Select: <${jsxName(n.openingElement.name)}> درون عبارت`);
        }
        for (const k of Object.keys(n)) {
          if (k === "loc" || k === "start" || k === "end" || k.endsWith("Comments")) continue;
          const v = n[k];
          if (Array.isArray(v)) v.forEach(visit);
          else if (v && typeof v.type === "string") visit(v);
        }
      };
      visit(c.expression);
      if (!found) throw new Unsupported("Select: فرزندان پویا بدون MenuItem");
    }
  }
}
function option(ctx, item) {
  const fm = ctx.fm;
  onlyProps(fm, item, ["value", "key", "disabled"], "MenuItem");
  const kids = meaningfulChildren(item);
  if (kids.some((k) => k.type === "JSXElement")) throw new Unsupported("MenuItem با محتوای غیرمتنی؛ <option> فقط متن می‌پذیرد");
  ctx.consumeEl(item);
  const attrs = item.openingElement.attributes.map((a) => fm.renderedNode(a));
  const inner = item.closingElement ? fm.rendered(item.openingElement.end, item.closingElement.start) : "";
  return `<option${attrs.length ? " " + attrs.join(" ") : ""}>${inner}</option>`;
}

// ---------- چک‌باکس، سوییچ، رادیو ----------
const CHECK_PASS = (n) => DOM_PASS(n) || ["checked", "defaultChecked", "name", "value", "required", "disabled", "readOnly", "autoFocus", "id"].includes(n);
function checkSpec(kind, { label, labelPosition, disabled } = {}) {
  return {
    to: kind,
    pass: CHECK_PASS,
    props: {
      ...RIPPLE,
      onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["event"], rebuild: ["event", "event.target.checked"], label: "onChange" })),
      size: kind === "Switch" ? mapTo("size", { small: "sm", medium: null }) : mapTo("size", { small: null, medium: null, large: "lg" }, { note: "چک‌باکس کاشی اندازهٔ کوچک ندارد" }),
      color: dropNote("رنگ کنترل در کاشی رنگ برند است"),
      edge: null,
      indeterminate: kind === "Checkbox" ? keep : fail("indeterminate"),
      icon: fail("آیکون سفارشی"), checkedIcon: fail("آیکون سفارشی"), indeterminateIcon: fail("آیکون سفارشی"),
      inputProps: (ctx, a) => {
        const e = exprOf(a);
        if (e?.type !== "ObjectExpression") ctx.fail("inputProps");
        for (const p of e.properties) {
          const k = p.key?.name ?? p.key?.value;
          if (!/^aria-|^data-|^name$|^id$/.test(k ?? "")) ctx.fail(`inputProps.${k}`);
          const v = literalOf(p.value);
          ctx.set(k, typeof v === "string" ? JSON.stringify(v) : `{${ctx.fm.renderedNode(p.value)}}`);
        }
      },
      inputRef: renameTo("ref"),
    },
    finalize(ctx) {
      if (label) ctx.set("label", label);
      if (labelPosition) ctx.str("labelPosition", labelPosition);
      if (disabled) ctx.set("disabled", disabled);
    },
  };
}

/** <FormControlLabel control={<Checkbox/>} label="…" /> ← <Checkbox label="…" /> */
function formControlLabel(fm, el, opts) {
  const control = attr(el, "control");
  const ctrlEl = control && asElement(exprOf(control));
  if (!ctrlEl) throw new Unsupported("FormControlLabel بدون control");
  const kind = libName(fm, ctrlEl);
  if (!["Checkbox", "Switch", "Radio"].includes(kind)) throw new Unsupported(`FormControlLabel با control=<${jsxName(ctrlEl.openingElement.name)}>`);
  let labelText = null, labelPosition = null, disabled = null, value = null;
  for (const a of el.openingElement.attributes) {
    if (a.type !== "JSXAttribute") throw new Unsupported("FormControlLabel: spread");
    const n = a.name.name;
    if (n === "control" || n === "key") continue;
    if (n === "label") labelText = a.value ? fm.renderedNode(a.value) : null;
    else if (n === "labelPlacement") {
      const v = staticValue(a);
      if (v === "start") labelPosition = "start";
      else if (v !== "end") throw new Unsupported(`labelPlacement="${v}"`);
    } else if (n === "disabled") disabled = a.value ? fm.renderedNode(a.value) : true;
    else if (n === "value") value = fm.renderedNode(a.value);
    else if (n === "disableTypography" || n === "componentsProps" || n === "slotProps") throw new Unsupported(`FormControlLabel ${n}`);
    else throw new Unsupported(`FormControlLabel prop «${n}»`);
  }
  if (!labelText) throw new Unsupported("FormControlLabel بدون label");
  if (kind === "Radio") {
    if (labelPosition) throw new Unsupported("رادیوی کاشی برچسب را همیشه بعد از کنترل می‌گذارد");
    const spec = radioSpec({ label: labelText, value, disabled });
    const b = buildElement(fm, ctrlEl, spec, opts);
    b.consumes.push(...consumesOf(el));
    return b;
  }
  const b = buildElement(fm, ctrlEl, checkSpec(kind, { label: labelText, labelPosition, disabled }), opts);
  b.consumes.push(...consumesOf(el));
  return b;
}
function consumesOf(el) {
  const out = [];
  const r = rootIdent(el.openingElement.name);
  if (r) out.push(r);
  if (el.closingElement) { const c = rootIdent(el.closingElement.name); if (c) out.push(c); }
  return out;
}
function radioSpec({ label, value, disabled }) {
  return {
    to: "Radio",
    pass: (n) => CHECK_PASS(n) && n !== "checked" && n !== "defaultChecked",
    props: { ...RIPPLE, size: null, color: dropNote("رنگ کنترل در کاشی رنگ برند است"), checked: fail("Radio کنترل‌شده بیرون از RadioGroup"), onChange: fail("onChange روی Radio؛ آن را به RadioGroup ببرید") },
    finalize(ctx) {
      if (label) ctx.set("label", label);
      if (value && !ctx.has("value")) ctx.set("value", value);
      if (disabled) ctx.set("disabled", disabled);
      if (!ctx.has("value") && !value) ctx.fail("Radio بدون value");
    },
  };
}

function radioGroupSpec({ label, hint, error } = {}) {
  return {
    to: "RadioGroup",
    pass: (n) => n === "key" || n === "name" || n === "className" || n === "value" || n === "defaultValue",
    props: {
      onChange: (ctx, a) => {
        // onChange(event, value) ← onChange(value)؛ اگر handler از e.target.value می‌خواند همان را value می‌کنیم
        let t;
        try { t = adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: [null, "value"], label: "onChange" }); }
        catch (e) { if (!(e instanceof Unsupported)) throw e; t = eventToValueHandler(ctx, a, "onChange"); }
        ctx.expr("onChange", t);
      },
      row: (ctx, a) => { const v = staticValue(a); if (v === true) ctx.str("variant", "inline"); else if (v !== false) ctx.fail("row پویا"); },
      "aria-labelledby": null,
      "aria-label": stash("ariaLabel"),
    },
    finalize(ctx) {
      const l = label ?? (ctx.state.ariaLabel ? ctx.valueText(ctx.state.ariaLabel) : null);
      if (!l) ctx.fail("RadioGroup کاشی عنوان (label) لازم دارد؛ FormLabel یا aria-label نیست");
      ctx.set("label", l);
      if (hint) ctx.set("hint", hint);
      if (error) ctx.set("error", error);
    },
    children(ctx) {
      const fm = ctx.fm, el = ctx.el;
      const extra = [];
      for (const c of meaningfulChildren(el)) {
        if (c.type !== "JSXElement" || libName(fm, c) !== "FormControlLabel") throw new Unsupported("RadioGroup: فرزند غیر از FormControlLabel");
        extra.push({ start: c.start, end: c.end, text: ctx.absorb(formControlLabel(fm, c, {})) });
      }
      return fm.renderedWith(el.openingElement.end, el.closingElement.start, extra);
    },
  };
}

/** <FormControl><InputLabel/>|<FormLabel/> <Select/>|<RadioGroup/> <FormHelperText/></FormControl> */
function formControl(fm, el, opts) {
  const parts = libChildren(fm, el, ["InputLabel", "FormLabel", "Select", "RadioGroup", "FormHelperText", "TextField"], "FormControl");
  const fcAttrs = new Map();
  for (const a of el.openingElement.attributes) {
    if (a.type !== "JSXAttribute") throw new Unsupported("FormControl: spread");
    const n = a.name.name;
    if (["fullWidth", "variant", "size", "margin", "sx", "key", "component"].includes(n)) { if (n === "sx" || n === "component") throw new Unsupported(`FormControl ${n}`); continue; }
    if (["error", "required", "disabled"].includes(n)) { fcAttrs.set(n, a); continue; }
    throw new Unsupported(`FormControl prop «${n}»`);
  }
  const labelEl = parts.find((p) => p.name === "InputLabel" || p.name === "FormLabel")?.el;
  const field = parts.filter((p) => p.name === "Select" || p.name === "RadioGroup");
  const helper = parts.find((p) => p.name === "FormHelperText")?.el;
  if (field.length !== 1 || parts.length > (labelEl ? 1 : 0) + 1 + (helper ? 1 : 0)) throw new Unsupported("FormControl: ترکیب فرزندان پشتیبانی نمی‌شود");
  const label = labelEl ? childrenAsProp(fm, labelEl) : null;
  const helperText = helper ? childrenAsProp(fm, helper) : null;
  const err = fcAttrs.get("error");
  let hint = null, error = null;
  if (helperText) {
    if (err) {
      const ev = staticValue(err);
      const cond = err.value ? fm.renderedNode(exprOf(err)) : "true";
      const h = helperText.startsWith("{") ? helperText.slice(1, -1) : helperText;
      if (ev === true) error = helperText;
      else if (ev === false) hint = helperText;
      else { error = `{${paren(cond)} ? ${h} : undefined}`; hint = `{${paren(cond)} ? undefined : ${h}}`; }
    } else hint = helperText;
  } else if (err && staticValue(err) !== false) error = err.value ? fm.renderedNode(err.value) : "{true}";
  const f = field[0];
  let b;
  if (f.name === "Select") {
    const extraAttrs = [];
    if (hint) extraAttrs.push(["hint", hint]);
    if (error) extraAttrs.push(["error", error]);
    for (const n of ["required", "disabled"]) if (fcAttrs.has(n)) extraAttrs.push([n, fcAttrs.get(n).value ? fm.renderedNode(fcAttrs.get(n).value) : true]);
    b = buildElement(fm, f.el, selectSpec({ label }), { ...opts, extraAttrs });
  } else {
    b = buildElement(fm, f.el, radioGroupSpec({ label, hint, error }), opts);
  }
  for (const p of parts) if (p.el !== f.el) b.consumes.push(...consumesOf(p.el));
  b.consumes.push(...consumesOf(el));
  // فیلد جای FormControl می‌نشیند: خط‌های بعدی‌اش یک پله بیرون می‌آیند
  b.text = shiftIndent(b.text, fm.lineIndent(el.start).length - fm.lineIndent(f.el.start).length);
  return b;
}

// ---------- پنجره‌ها ----------
/** onClose(event, reason) ← onOpenChange(open) */
function onCloseToOpenChange(ctx, a) {
  const fm = ctx.fm;
  const e = exprOf(a);
  const body = adaptHandler(ctx, a, { kashiParams: [], rebuild: [null, null], label: "onClose" });
  // body یا یک تابع است: () => x، یا یک نام؛ فراخوانی در شرط بسته شدن
  let call;
  if (/^\(\) => /.test(body)) {
    const inner = body.slice(6);
    call = inner.startsWith("{") ? inner : `${inner};`;
    return `(${openName(body)}) => { if (!${openName(body)}) ${call} }`;
  }
  call = e.type === "Identifier" || e.type === "MemberExpression" ? `${body}()` : `(${body})()`;
  return `(${openName(body)}) => { if (!${openName(body)}) ${call}; }`;
}

const DIALOG_SIZE = { xs: "sm", sm: "sm", md: "md", lg: "lg", xl: "lg" };
const dialog = {
  to: "Dialog",
  pass: KEY_CLASS,
  props: {
    open: keep,
    onClose: (ctx, a) => ctx.expr("onOpenChange", onCloseToOpenChange(ctx, a)),
    maxWidth: (ctx, a) => { const v = staticValue(a); if (v === false || !(v in DIALOG_SIZE)) ctx.fail(`maxWidth=${ctx.valueText(a)}`); if (DIALOG_SIZE[v] !== "md") ctx.str("size", DIALOG_SIZE[v]); },
    fullScreen: (ctx, a) => { const v = staticValue(a); if (v === true) ctx.str("size", "full"); else if (v !== false) ctx.expr("size", `${paren(ctx.exprText(a))} ? "full" : undefined`); },
    fullWidth: null, scroll: null, "aria-labelledby": null, "aria-describedby": null,
    TransitionComponent: fail("TransitionComponent"), keepMounted: fail("keepMounted: پنجرهٔ کاشی بسته که باشد محتوا را نگه نمی‌دارد"),
    disableEscapeKeyDown: fail("disableEscapeKeyDown"), PaperProps: fail("PaperProps"), slotProps: fail("slotProps"),
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    const kids = meaningfulChildren(el);
    let title = null, footer = null;
    const body = [];
    for (const k of kids) {
      const n = k.type === "JSXElement" ? libName(fm, k) : null;
      if (n === "DialogTitle" && title == null) {
        onlyProps(fm, k, ["id", "key", "children"], "DialogTitle");
        title = childrenAsProp(fm, k);
        ctx.consumeEl(k);
      } else if (n === "DialogActions" && footer == null) {
        onlyProps(fm, k, ["key"], "DialogActions");
        footer = `{<>${fm.rendered(k.openingElement.end, k.closingElement?.start ?? k.openingElement.end)}</>}`;
        ctx.consumeEl(k);
      } else if (n === "DialogContent") {
        onlyProps(fm, k, ["key", "dividers"], "DialogContent");
        ctx.consumeEl(k);
        body.push(contentText(ctx, k));
      } else if (n === "DialogContentText") {
        body.push(contentText(ctx, k));
      } else body.push(fm.renderedNode(k));
    }
    if (title == null) ctx.fail("Dialog کاشی title لازم دارد و DialogTitle پیدا نشد");
    ctx.set("title", title);
    if (footer) ctx.set("footer", footer);
    const indent = fm.lineIndent(el.start);
    return body.length ? `\n${indent}  ${body.join(`\n${indent}  `)}\n${indent}` : "";
  },
};
/** DialogContent را باز و DialogContentText را <p> می‌کند */
function contentText(ctx, k) {
  const fm = ctx.fm;
  if (!k.closingElement) return "";
  const extra = [];
  for (const c of meaningfulChildren(k)) {
    if (c.type === "JSXElement" && libName(fm, c) === "DialogContentText") {
      onlyProps(fm, c, ["key", "id"], "DialogContentText");
      ctx.consumeEl(c);
      extra.push({ start: c.start, end: c.end, text: `<p>${fm.rendered(c.openingElement.end, c.closingElement.start)}</p>` });
    }
  }
  if (libName(fm, k) === "DialogContentText") {
    ctx.consumeEl(k);
    return `<p>${fm.rendered(k.openingElement.end, k.closingElement.start)}</p>`;
  }
  const kids = meaningfulChildren(k);
  const text = fm.renderedWith(k.openingElement.end, k.closingElement.start, extra).trim();
  // محتوا جای DialogContent می‌نشیند: یک پله بیرون
  return kids.length ? shiftIndent(text, fm.lineIndent(k.start).length - fm.lineIndent(kids[0].start).length) : text;
}

const drawer = {
  to: "Drawer",
  pass: KEY_CLASS,
  props: {
    open: keep,
    onClose: (ctx, a) => ctx.expr("onOpenChange", onCloseToOpenChange(ctx, a)),
    anchor: (ctx, a) => { const v = ctx.mapValue(a, { left: "start", right: "end" }); if (v !== "end") ctx.str("side", v); },
    variant: (ctx, a) => { if (staticValue(a) !== "temporary") ctx.fail(`variant="${staticValue(a)}": کشوی کاشی همیشه موقت (modal) است`); },
    ModalProps: fail("ModalProps"), PaperProps: fail("PaperProps"), SlideProps: fail("SlideProps"), hideBackdrop: fail("hideBackdrop"),
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    const kids = meaningfulChildren(el);
    const first = kids[0];
    let title = null, rest = kids;
    if (first?.type === "JSXElement") {
      const n = libName(fm, first);
      const tag = jsxName(first.openingElement.name);
      if ((n === "Typography" && /^"?h[1-6]"?$/.test(fm.src(attr(first, "variant")?.value ?? { start: 0, end: 0 }).replace(/"/g, ""))) || /^h[1-6]$/.test(tag)) {
        title = childrenAsProp(fm, first);
        if (n) ctx.consumeEl(first);
        rest = kids.slice(1);
      }
    }
    if (title == null) ctx.fail("Drawer کاشی title لازم دارد؛ اولین فرزند یک عنوان (Typography h* یا h1–h6) نیست");
    ctx.set("title", title);
    const indent = fm.lineIndent(el.start);
    return rest.length ? `\n${indent}  ${rest.map((k) => fm.renderedNode(k)).join(`\n${indent}  `)}\n${indent}` : "";
  },
};

const tooltip = {
  to: "Tooltip",
  pass: KEY_ONLY,
  props: {
    title: renameTo("content"),
    placement: mapTo("placement", { top: null, bottom: "bottom", "top-start": null, "top-end": null, "bottom-start": "bottom", "bottom-end": "bottom" }),
    arrow: null, describeChild: null,
    enterDelay: renameTo("delay"), leaveDelay: renameTo("closeDelay"),
    open: keep,
    onOpen: stash("onOpen"), onClose: stash("onClose"),
    disableInteractive: null,
    followCursor: fail("followCursor"), disableHoverListener: fail("disableHoverListener"), disableFocusListener: fail("disableFocusListener"), PopperProps: fail("PopperProps"), slotProps: fail("slotProps"),
  },
  finalize(ctx) {
    const { onOpen, onClose } = ctx.state;
    if (onOpen || onClose) {
      const call = (a) => adaptHandler(ctx, a, { kashiParams: [], rebuild: [null], label: a.name.name });
      const o = onOpen ? call(onOpen) : null, c = onClose ? call(onClose) : null;
      ctx.expr("onOpenChange", `(open) => (open ? ${o ? `(${o})()` : "undefined"} : ${c ? `(${c})()` : "undefined"})`);
    }
  },
};

// ---------- زبانه‌ها ----------
const tabs = {
  to: "Tabs",
  pass: (n) => n === "key" || n === "className" || n === "value",
  props: {
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: [null, "value"], label: "onChange" })),
    variant: (ctx, a) => { const v = staticValue(a); if (v === "fullWidth") ctx.set("block", true); else if (v !== "standard" && v !== "scrollable") ctx.fail(`variant=${ctx.valueText(a)}`); },
    orientation: keep,
    "aria-label": stash("ariaLabel"), "aria-labelledby": stash("ariaLabel"),
    centered: null, textColor: null, indicatorColor: null, scrollButtons: null, allowScrollButtonsMobile: null, selectionFollowsFocus: null,
  },
  finalize(ctx) {
    if (!ctx.state.ariaLabel) ctx.fail("TabList کاشی aria-label لازم دارد و Tabs آن را ندارد");
    const v = ctx.attrs.get("value");
    if (v && typeof staticValue(v) === "number") ctx.fail("مقدار زبانه عددی است؛ Tab کاشی value رشته‌ای می‌خواهد");
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    const tabsEls = libChildren(fm, el, ["Tab"], "Tabs");
    const items = tabsEls.map(({ el: t }) => {
      ctx.consumeEl(t);
      const out = [];
      let label = null;
      for (const a of t.openingElement.attributes) {
        if (a.type !== "JSXAttribute") ctx.fail("Tab: spread");
        const n = a.name.name;
        if (n === "value") { if (typeof staticValue(a) === "number" || staticValue(a) === undefined && a.value.type !== "JSXExpressionContainer") ctx.fail("Tab value عددی"); out.push(fm.renderedNode(a)); }
        else if (n === "label") label = a.value ? (a.value.type === "StringLiteral" ? a.value.value : fm.renderedNode(a.value)) : null;
        else if (["key", "disabled", "id", "className"].includes(n) || /^aria-|^data-/.test(n)) out.push(fm.renderedNode(a));
        else if (n === "disableRipple" || n === "wrapped") continue;
        else ctx.fail(`Tab prop «${n}»`);
      }
      if (!out.some((o) => o.startsWith("value="))) ctx.fail("Tab بدون value (اندیس عددی MUI)؛ Tab کاشی value رشته‌ای لازم دارد");
      return `<${fm.k("Tab")} ${out.join(" ")}>${label ?? ""}</${fm.k("Tab")}>`;
    });
    const al = ctx.state.ariaLabel;
    const ind = fm.lineIndent(el.start);
    const labelAttr = al.name.name === "aria-label" ? `aria-label=${ctx.valueText(al)}` : `aria-label="" aria-labelledby=${ctx.valueText(al)}`;
    return `\n${ind}  <${fm.k("TabList")} ${labelAttr}>\n${items.map((i) => `${ind}    ${i}`).join("\n")}\n${ind}  </${fm.k("TabList")}>\n${ind}`;
  },
};

// ---------- آکاردئون ----------
const accordion = {
  to: "Accordion",
  pass: KEY_ONLY,
  props: {
    defaultExpanded: stash("defaultOpen"),
    disabled: stash("disabled"),
    expanded: fail("expanded کنترل‌شده: در کاشی value و onValueChange روی Accordion والد است"),
    onChange: fail("onChange: در کاشی onValueChange روی Accordion والد است"),
    disableGutters: null, square: null, elevation: null, TransitionProps: fail("TransitionProps"), slotProps: fail("slotProps"),
    className: stash("className"),
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    const parts = libChildren(fm, el, ["AccordionSummary", "AccordionDetails"], "Accordion");
    const summary = parts.find((p) => p.name === "AccordionSummary")?.el;
    const details = parts.find((p) => p.name === "AccordionDetails")?.el;
    if (!summary || parts.length > 2) ctx.fail("Accordion بدون AccordionSummary");
    onlyProps(fm, summary, ["expandIcon", "aria-controls", "id", "key"], "AccordionSummary");
    const title = childrenAsProp(fm, summary);
    ctx.consumeEl(summary);
    let body = "";
    if (details) { onlyProps(fm, details, ["key"], "AccordionDetails"); ctx.consumeEl(details); body = details.closingElement ? fm.rendered(details.openingElement.end, details.closingElement.start) : ""; }
    const attrs = [`title=${title}`];
    if (ctx.state.defaultOpen) attrs.push(ctx.state.defaultOpen.value ? `defaultOpen=${fm.renderedNode(ctx.state.defaultOpen.value)}` : "defaultOpen");
    if (ctx.state.disabled) attrs.push(ctx.state.disabled.value ? `disabled=${fm.renderedNode(ctx.state.disabled.value)}` : "disabled");
    if (ctx.state.className) attrs.push(fm.renderedNode(ctx.state.className));
    ctx.note("هر Accordion MUI یک Accordion کاشی با یک بخش شد؛ بخش‌های کنار هم را می‌شود در یک Accordion گذاشت");
    return `<${fm.k("AccordionItem")} ${attrs.join(" ")}>${body}</${fm.k("AccordionItem")}>`;
  },
};

// ---------- جدول ساده ----------
const tableCell = {
  to: (ctx) => (ctx.state.head ? "th" : "td"),
  html: true,
  pass: (n) => DOM_PASS(n) || ["colSpan", "rowSpan", "scope"].includes(n),
  style: true,
  props: {
    align: (ctx, a) => {
      const v = staticValue(a);
      const rtl = ctx.fm.facts.rtlFlip;
      const t = { left: rtl ? "start" : "left", right: rtl ? "end" : "right", center: "center", justify: "justify", inherit: null };
      if (!(v in t)) ctx.fail(`align=${ctx.valueText(a)}`);
      if (t[v]) ctx.sxExtra.push(`textAlign: "${t[v]}"`);
    },
    padding: (ctx, a) => { if (staticValue(a) !== "normal") ctx.fail(`padding="${staticValue(a)}"`); },
    size: null, sortDirection: fail("sortDirection: برای مرتب‌سازی از DataTable کاشی استفاده کنید"), variant: (ctx, a) => { if (staticValue(a) === "head") ctx.state.forceHead = true; else ctx.fail("variant"); },
    component: (ctx, a) => { const v = staticValue(a); if (v === "th" || v === "td") ctx.state.component = v; else ctx.fail("component"); },
  },
  finalize(ctx) {
    ctx.state.head = ctx.state.component ? ctx.state.component === "th" : ctx.state.forceHead || insideLib(ctx.fm, ctx.el, "TableHead");
  },
};
function insideLib(fm, el, name) {
  let p = fm.parents.get(el);
  while (p) {
    if (p.type === "JSXElement" && libName(fm, p) === name) return true;
    p = fm.parents.get(p);
  }
  return false;
}
const htmlSpec = (tag, props = {}, extra = {}) => ({ to: tag, html: true, pass: DOM_PASS, style: true, props, ...extra });

// ---------- چیدمان: Box، Stack، Typography، Container، Divider، Paper ----------
const SYSTEM_KEYS = new Set(["m", "mt", "mb", "ml", "mr", "mx", "my", "p", "pt", "pb", "pl", "pr", "px", "py", "margin", "padding", "gap", "rowGap", "columnGap",
  "display", "flexDirection", "flexWrap", "alignItems", "justifyContent", "alignSelf", "flex", "flexGrow", "flexShrink", "flexBasis", "order",
  "width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight", "position", "top", "bottom", "left", "right", "zIndex", "overflow",
  "textAlign", "fontWeight", "fontSize", "color", "bgcolor", "border", "borderRadius", "borderColor", "gridTemplateColumns", "gridColumn", "gridRow", "whiteSpace"]);
/** propهای سیستمی MUI (<Box p={2} display="flex">) را مثل sx جمع می‌کند */
function systemProps(ctx, name, a) {
  if (!SYSTEM_KEYS.has(name)) return false;
  ctx.state.system ??= [];
  ctx.state.system.push([name, exprOf(a) ?? { type: "BooleanLiteral", value: true }]);
  return true;
}
const lit = (v) => (typeof v === "number" ? { type: "NumericLiteral", value: v } : { type: "StringLiteral", value: v });
/** propهای سیستمی و جفت‌های ساخته‌شده را با همان مترجم sx به style می‌برد */
function withSystem(ctx, sxToStyle, extraPairs = []) {
  const pairs = [...extraPairs.map(([k, v]) => [k, lit(v)]), ...(ctx.state.system ?? [])];
  if (!pairs.length) return;
  const obj = { type: "ObjectExpression", properties: pairs.map(([k, v]) => ({ type: "ObjectProperty", computed: false, key: { type: "Identifier", name: k }, value: v })) };
  const text = sxToStyle(ctx.fm, obj, {});
  if (text !== "{}") ctx.sxExtra.push(text.slice(1, -1).trim());
}

function box(sxToStyle) {
  return {
    to: (ctx) => ctx.state.tag ?? "div",
    html: true,
    pass: (n) => DOM_PASS(n) || ["href", "src", "alt", "htmlFor", "type", "disabled"].includes(n),
    style: true,
    spread: true,
    system: systemProps,
    props: { component: (ctx, a) => { const v = staticValue(a); if (typeof v !== "string") ctx.fail("component غیررشته‌ای"); ctx.state.tag = v; } },
    finalize(ctx) { withSystem(ctx, sxToStyle); },
  };
}
function stack(sxToStyle) {
  return {
    to: (ctx) => ctx.state.tag ?? "div",
    html: true,
    pass: DOM_PASS,
    style: true,
    system: systemProps,
    props: {
      component: (ctx, a) => { const v = staticValue(a); if (typeof v !== "string") ctx.fail("component غیررشته‌ای"); ctx.state.tag = v; },
      direction: (ctx, a) => { const v = staticValue(a); if (!["row", "column", "row-reverse", "column-reverse"].includes(v)) ctx.fail("direction واکنش‌گرا یا پویا"); ctx.state.direction = v; },
      spacing: (ctx, a) => { const v = staticValue(a); if (typeof v !== "number" && typeof v !== "string") ctx.fail("spacing واکنش‌گرا یا پویا"); ctx.state.gap = v; },
      divider: fail("divider: جداکننده را دستی بین فرزندان بگذارید"),
      useFlexGap: null,
    },
    finalize(ctx) {
      const pairs = [["display", "flex"], ["flexDirection", ctx.state.direction ?? "column"]];
      if (ctx.state.gap !== undefined) pairs.push(["gap", ctx.state.gap]);
      withSystem(ctx, sxToStyle, pairs);
    },
  };
}
const TYPO_TAG = { h1: "h1", h2: "h2", h3: "h3", h4: "h4", h5: "h5", h6: "h6", subtitle1: "h6", subtitle2: "h6", body1: "p", body2: "p", caption: "span", overline: "span", button: "span", inherit: "p" };
const TYPO_SIZE = { body2: "var(--k-text-sm)", caption: "var(--k-text-xs)", overline: "var(--k-text-xs)", subtitle2: "var(--k-text-sm)" };
function typography(sxToStyle) {
  return {
    to: (ctx) => ctx.state.tag,
    html: true,
    pass: DOM_PASS,
    style: true,
    system: systemProps,
    props: {
      variant: stash("variant"),
      component: (ctx, a) => { const v = staticValue(a); if (typeof v !== "string") ctx.fail("component غیررشته‌ای"); ctx.state.component = v; },
      gutterBottom: (ctx, a) => { if (staticValue(a) === true) ctx.state.gutter = true; else if (staticValue(a) !== false) ctx.fail("gutterBottom پویا"); },
      noWrap: (ctx, a) => { if (staticValue(a) === true) ctx.state.noWrap = true; else if (staticValue(a) !== false) ctx.fail("noWrap پویا"); },
      paragraph: (ctx, a) => { if (staticValue(a) === true) ctx.state.component ??= "p"; },
      align: (ctx, a) => { const v = staticValue(a); if (!["left", "right", "center", "justify", "inherit"].includes(v)) ctx.fail("align پویا"); ctx.state.align = v; },
      color: (ctx, a) => { const v = staticValue(a); if (typeof v !== "string") ctx.fail("color پویا"); ctx.state.color = v; },
    },
    finalize(ctx) {
      const v = ctx.state.variant ? staticValue(ctx.state.variant) : "body1";
      if (!(v in TYPO_TAG)) ctx.fail(`variant=${ctx.state.variant ? ctx.valueText(ctx.state.variant) : ""}`);
      ctx.state.tag = ctx.state.component ?? TYPO_TAG[v];
      const pairs = [];
      if (TYPO_SIZE[v]) pairs.push(["fontSize", TYPO_SIZE[v]]);
      if (v === "overline") pairs.push(["textTransform", "uppercase"]);
      if (ctx.state.gutter) pairs.push(["marginBottom", "0.35em"]);
      if (ctx.state.noWrap) pairs.push(["whiteSpace", "nowrap"], ["overflow", "hidden"], ["textOverflow", "ellipsis"]);
      if (ctx.state.align && ctx.state.align !== "inherit") pairs.push(["textAlign", ctx.state.align]);
      if (ctx.state.color) pairs.push(["color", ctx.state.color]);
      withSystem(ctx, sxToStyle, pairs);
    },
  };
}
const CONTAINER_MAX = { xs: "444px", sm: "600px", md: "900px", lg: "1200px", xl: "1536px" };
function container(sxToStyle) {
  return {
    to: (ctx) => ctx.state.tag ?? "div",
    html: true,
    pass: DOM_PASS,
    style: true,
    props: {
      maxWidth: (ctx, a) => { const v = staticValue(a); if (v !== false && !(v in CONTAINER_MAX)) ctx.fail("maxWidth"); ctx.state.max = v; },
      disableGutters: (ctx, a) => { if (staticValue(a) === true) ctx.state.noGutters = true; },
      fixed: fail("fixed"),
      component: (ctx, a) => { const v = staticValue(a); if (typeof v !== "string") ctx.fail("component"); ctx.state.tag = v; },
    },
    finalize(ctx) {
      const max = ctx.state.max === undefined ? "lg" : ctx.state.max;
      const pairs = [`width: "100%"`, `marginInline: "auto"`];
      if (max !== false) pairs.push(`maxWidth: "${CONTAINER_MAX[max]}"`);
      if (!ctx.state.noGutters) pairs.push(`paddingInline: "var(--k-space-6)"`);
      ctx.sxExtra.push(pairs.join(", "));
    },
  };
}

// ---------- نمایش داده ----------
const chip = {
  to: "Badge",
  pass: (n) => DOM_PASS(n) && !/^onClick$/.test(n),
  style: true,
  props: {
    label: stash("label"),
    color: mapTo("tone", { default: null, primary: "brand", error: "error", warning: "warning", success: "success", info: "info" }),
    variant: mapTo("variant", { filled: null, outlined: "outline" }),
    size: mapTo("size", { small: "sm", medium: null }),
    icon: renameTo("icon"),
    onDelete: (ctx, a) => ctx.expr("onRemove", adaptHandler(ctx, a, { kashiParams: [], rebuild: [null], label: "onDelete" })),
    deleteIcon: fail("deleteIcon"), avatar: fail("avatar"), clickable: fail("Chip قابل‌کلیک: از Button یا ChipGroup کاشی استفاده کنید"), onClick: fail("Chip قابل‌کلیک: از Button یا ChipGroup کاشی استفاده کنید"),
  },
  children(ctx) {
    const l = ctx.state.label;
    if (!l) ctx.fail("Chip بدون label");
    const v = exprOf(l);
    return v.type === "StringLiteral" ? v.value : `{${ctx.fm.renderedNode(v)}}`;
  },
};

const ALERT_TONE = { success: "success", info: "info", warning: "warning", error: "error" };
const alert = {
  to: "Alert",
  pass: DOM_PASS,
  style: true,
  props: {
    severity: stash("severity"),
    color: stash("color"),
    variant: stash("variant"),
    onClose: (ctx, a) => ctx.expr("onClose", adaptHandler(ctx, a, { kashiParams: [], rebuild: [null], label: "onClose" })),
    action: renameTo("actions"),
    icon: renameTo("icon"),
    iconMapping: fail("iconMapping"), slotProps: fail("slotProps"),
  },
  finalize(ctx) {
    const sev = ctx.state.color ?? ctx.state.severity;
    const t = sev ? staticValue(sev) : "success";
    if (!(t in ALERT_TONE)) ctx.fail(`severity=${sev ? ctx.valueText(sev) : ""}`);
    ctx.str("tone", ALERT_TONE[t]);
    const v = ctx.state.variant ? staticValue(ctx.state.variant) : "standard";
    if (v === "standard" || v === "filled") ctx.set("tinted", true);
    else if (v !== "outlined") ctx.fail(`variant=${ctx.valueText(ctx.state.variant)}`);
    if (v === "filled") ctx.note("Alert پُررنگ MUI در کاشی زمینهٔ کم‌رنگ (tinted) دارد");
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    if (!el.closingElement) return "";
    const kids = meaningfulChildren(el);
    const t = kids.find((k) => k.type === "JSXElement" && libName(fm, k) === "AlertTitle");
    if (!t) return fm.rendered(el.openingElement.end, el.closingElement.start);
    onlyProps(fm, t, ["key"], "AlertTitle");
    ctx.set("title", childrenAsProp(fm, t));
    ctx.consumeEl(t);
    return fm.renderedWith(el.openingElement.end, el.closingElement.start, [{ start: t.start, end: t.end, text: "" }]).replace(/^\s*\n/, "\n");
  },
};

const card = {
  to: "Card",
  pass: DOM_PASS,
  style: true,
  props: {
    variant: mapTo("variant", { outlined: null, elevation: "elevated" }),
    raised: (ctx, a) => { if (staticValue(a) === true) ctx.str("variant", "elevated"); },
    elevation: (ctx, a) => { const v = staticValue(a); if (v === 0) ctx.set("flat", true); else ctx.str("variant", "elevated"); },
    square: null,
    component: renameTo("as"),
  },
};
const cardHeader = {
  to: "CardHeader",
  pass: DOM_PASS,
  props: { title: stash("title"), subheader: stash("subheader"), action: renameTo("actions"), avatar: fail("avatar در CardHeader"), titleTypographyProps: fail("titleTypographyProps"), subheaderTypographyProps: fail("subheaderTypographyProps"), disableTypography: fail("disableTypography") },
  children(ctx) {
    const fm = ctx.fm;
    const part = (a, comp) => { const e = exprOf(a); return `<${fm.k(comp)}>${e.type === "StringLiteral" ? e.value : `{${fm.renderedNode(e)}}`}</${fm.k(comp)}>`; };
    const out = [];
    if (ctx.state.title) out.push(part(ctx.state.title, "CardTitle"));
    if (ctx.state.subheader) out.push(part(ctx.state.subheader, "CardDescription"));
    return out.join("");
  },
};
const cardMedia = {
  to: "CardMedia",
  pass: (n) => DOM_PASS(n) || ["src", "alt", "loading", "width", "height"].includes(n),
  props: {
    image: renameTo("src"),
    component: (ctx, a) => { if (staticValue(a) !== "img") ctx.fail("CardMedia فقط تصویر (component=\"img\")"); },
  },
  finalize(ctx) { if (!ctx.has("alt")) ctx.todo("تصویر کارت alt ندارد"); },
};

function avatarSize(px) {
  if (typeof px !== "number") return null;
  return px <= 24 ? "xs" : px <= 32 ? "sm" : px <= 40 ? "md" : px <= 48 ? "lg" : px <= 64 ? "xl" : "2xl";
}
const avatar = {
  to: "Avatar",
  pass: (n) => DOM_PASS(n) && n !== "style",
  props: {
    src: keep,
    alt: renameTo("name"),
    variant: mapTo("square", { circular: null, rounded: true, square: true }),
    imgProps: fail("imgProps"), srcSet: fail("srcSet"), sizes: fail("sizes"),
  },
  finalize(ctx) {
    if (!ctx.has("alt")) {
      const kids = meaningfulChildren(ctx.el);
      if (kids.length === 1 && kids[0].type === "JSXText") ctx.fail("Avatar کاشی name (نام کامل) لازم دارد؛ حروف اول را از name می‌سازد");
      ctx.fail("Avatar بدون alt: Avatar کاشی name لازم دارد");
    }
    if (meaningfulChildren(ctx.el).length) ctx.fail("Avatar با فرزند");
  },
};

const skeleton = {
  to: "Skeleton",
  pass: KEY_CLASS,
  props: {
    variant: stash("variant"),
    width: keep, height: keep,
    animation: null,
  },
  finalize(ctx) {
    const v = ctx.state.variant ? staticValue(ctx.state.variant) : "text";
    if (v === "circular") ctx.set("circle", true);
    else if (v === "text") { if (!ctx.has("height")) ctx.set("lines", "{1}"); }
    else if (v !== "rectangular" && v !== "rounded") ctx.fail(`variant=${ctx.valueText(ctx.state.variant)}`);
  },
};

const PROGRESS_TONE = { primary: null, success: "success", warning: "warning", error: "error" };
const linearProgress = {
  to: "Progress",
  pass: DOM_PASS,
  style: true,
  props: {
    value: keep,
    variant: (ctx, a) => { const v = staticValue(a); if (v === "indeterminate") ctx.state.indeterminate = true; else if (v !== "determinate") ctx.fail(`variant=${ctx.valueText(a)}`); },
    color: mapTo("tone", PROGRESS_TONE),
    valueBuffer: fail("valueBuffer"),
  },
  finalize(ctx) { if (ctx.state.indeterminate) ctx.removeOut("value"); },
};
const circularProgress = {
  to: (ctx) => (ctx.state.determinate ? "Progress" : "Spinner"),
  pass: DOM_PASS,
  style: true,
  props: {
    value: stash("value"),
    variant: (ctx, a) => { const v = staticValue(a); if (v === "determinate") ctx.state.determinate = true; else if (v !== "indeterminate") ctx.fail("variant پویا"); },
    color: (ctx, a) => { ctx.state.color = a; },
    size: (ctx, a) => { const v = staticValue(a); const s = typeof v === "number" ? (v <= 20 ? "sm" : v <= 32 ? "md" : "lg") : v === undefined ? null : null; if (!s) ctx.fail("size پویا یا رشته‌ای"); if (s !== "md") ctx.str("size", s); },
    thickness: null, disableShrink: null,
  },
  finalize(ctx) {
    if (ctx.state.determinate) {
      ctx.str("variant", "circular");
      if (ctx.state.value) ctx.keep(ctx.state.value);
      if (ctx.state.color) { const t = ctx.mapValue(ctx.state.color, PROGRESS_TONE); if (t) ctx.str("tone", t); }
    } else {
      if (ctx.state.color && staticValue(ctx.state.color) !== "primary" && staticValue(ctx.state.color) !== "inherit") ctx.fail("رنگ اسپینر");
      if (ctx.state.value) ctx.fail("value بدون variant=\"determinate\"");
    }
  },
};

const pagination = {
  to: "Pagination",
  pass: (n) => n === "key" || n === "className" || n === "page",
  props: {
    count: renameTo("total"),
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["page"], rebuild: [null, "page"], label: "onChange" })),
    siblingCount: renameTo("siblings"),
    color: null, shape: null, variant: null, size: null, boundaryCount: null, showFirstButton: null, showLastButton: null,
    "aria-label": (ctx, a) => ctx.set("labels", `{{ nav: ${ctx.exprText(a)} }}`),
    defaultPage: fail("defaultPage: Pagination کاشی کنترل‌شده است (page و onChange)"),
    disabled: fail("disabled"), hidePrevButton: fail("hidePrevButton"), hideNextButton: fail("hideNextButton"), renderItem: fail("renderItem"), getItemAriaLabel: fail("getItemAriaLabel"),
  },
  finalize(ctx) { if (!ctx.has("page")) ctx.fail("Pagination بدون page: کاشی کنترل‌شده است"); if (!ctx.has("count")) ctx.fail("Pagination بدون count"); },
};

const slider = {
  to: "Slider",
  pass: (n) => ["key", "className", "value", "defaultValue", "min", "max", "step", "disabled", "name"].includes(n),
  props: {
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: [null, "value", null], label: "onChange" })),
    "aria-label": (ctx, a) => { ctx.rename(a, "label"); ctx.note("aria-label به برچسب دیدنی (label) تبدیل شد"); },
    valueLabelDisplay: null, color: null, size: null, track: null,
    marks: (ctx, a) => {
      const e = exprOf(a);
      if (e?.type !== "ArrayExpression") ctx.fail("marks پویا یا true");
      const vals = e.elements.map((m) => {
        if (m?.type === "NumericLiteral") return m.value;
        if (m?.type !== "ObjectExpression") ctx.fail("marks");
        const vp = m.properties.find((p) => (p.key?.name ?? p.key?.value) === "value");
        const v = vp && literalOf(vp.value);
        if (typeof v !== "number") ctx.fail("marks با value غیرعددی");
        return v;
      });
      ctx.set("marks", `{[${vals.join(", ")}]}`);
      if (e.elements.some((m) => m.type === "ObjectExpression" && m.properties.some((p) => (p.key?.name ?? p.key?.value) === "label"))) ctx.note("برچسب‌های marks؛ کاشی خود عددها را با ارقام فارسی نشان می‌دهد");
    },
    valueLabelFormat: (ctx, a) => { const e = exprOf(a); if (e.type !== "ArrowFunctionExpression" || e.params.length > 1) ctx.fail("valueLabelFormat"); ctx.rename(a, "format"); },
    orientation: (ctx, a) => { if (staticValue(a) !== "horizontal") ctx.fail("اسلایدر عمودی"); },
    onChangeCommitted: fail("onChangeCommitted"), getAriaValueText: fail("getAriaValueText"), disableSwap: null,
  },
};

const rating = {
  to: "Rating",
  pass: (n) => ["key", "className", "value", "defaultValue", "max", "readOnly", "name", "disabled"].includes(n),
  props: {
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: [null, "value"], label: "onChange" })),
    precision: (ctx, a) => { if (staticValue(a) !== 1) ctx.fail("precision کسری: ستارهٔ کاشی گام ۱ دارد"); },
    size: mapTo("size", { small: "sm", medium: null, large: "lg" }),
    "aria-label": renameTo("label"),
    icon: fail("icon"), emptyIcon: fail("emptyIcon"), getLabelText: fail("getLabelText"), highlightSelectedOnly: fail("highlightSelectedOnly"), onChangeActive: fail("onChangeActive"),
  },
};

const divider = {
  to: "Divider",
  pass: DOM_PASS,
  props: {
    orientation: (ctx, a) => { const v = staticValue(a); if (v === "vertical") ctx.set("vertical", true); else if (v !== "horizontal") ctx.fail("orientation پویا"); },
    flexItem: null, variant: null, light: null, textAlign: null, component: null,
  },
  children(ctx) {
    const l = childrenAsProp(ctx.fm, ctx.el);
    if (l) ctx.set("label", l);
    return "";
  },
};

const stepper = {
  to: "Stepper",
  pass: (n) => n === "key" || n === "className" || n === "orientation",
  props: {
    activeStep: renameTo("current"),
    alternativeLabel: null, connector: fail("connector"), nonLinear: fail("nonLinear"),
    "aria-label": renameTo("label"),
  },
  finalize(ctx) { if (!ctx.has("activeStep")) ctx.set("current", "{0}"); },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    const kids = meaningfulChildren(el);
    const stepObj = (step) => {
      if (libName(fm, step) !== "Step") ctx.fail("Stepper: فرزند غیر از Step");
      onlyProps(fm, step, ["key", "completed"], "Step");
      if (attr(step, "completed")) ctx.note("completed در کاشی از current حساب می‌شود");
      const parts = libChildren(fm, step, ["StepLabel", "StepContent"], "Step");
      const label = parts.find((p) => p.name === "StepLabel")?.el;
      if (!label || parts.length > 1) ctx.fail("Step فقط با StepLabel پشتیبانی می‌شود");
      onlyProps(fm, label, ["optional", "key", "error"], "StepLabel");
      ctx.consumeEl(step); ctx.consumeEl(label);
      const title = childrenAsExpr(fm, label);
      const opt = attr(label, "optional");
      return `{ title: ${title}${opt ? `, description: ${fm.renderedNode(exprOf(opt))}` : ""} }`;
    };
    if (kids.length === 1 && kids[0].type === "JSXExpressionContainer") {
      const call = kids[0].expression;
      if (call.type !== "CallExpression" || call.callee.type !== "MemberExpression" || call.callee.property.name !== "map") ctx.fail("Stepper: فرزند پویا");
      const fn = call.arguments[0];
      if (!fn || fn.type !== "ArrowFunctionExpression") ctx.fail("Stepper: map بدون تابع پیکانی");
      let body = fn.body;
      if (body.type === "BlockStatement") { const ret = body.body.length === 1 && body.body[0].type === "ReturnStatement" ? body.body[0].argument : null; if (!ret) ctx.fail("Stepper: بدنهٔ map ساده نیست"); body = ret; }
      const step = asElement(body);
      if (!step) ctx.fail("Stepper: map عنصر Step برنمی‌گرداند");
      const params = fn.params.map((p) => fm.renderedNode(p)).join(", ");
      ctx.set("steps", `{${fm.renderedNode(call.callee.object)}.map((${params}) => (${stepObj(step)}))}`);
      return "";
    }
    const steps = kids.map((k) => { if (k.type !== "JSXElement") ctx.fail("Stepper: فرزند غیرعنصر"); return stepObj(k); });
    ctx.set("steps", `{[${steps.join(", ")}]}`);
    return "";
  },
};

const breadcrumbs = {
  to: "Breadcrumb",
  pass: KEY_CLASS,
  props: {
    separator: (ctx, a) => { const v = staticValue(a); if (v === "/") ctx.str("separator", "slash"); else if (v !== "›" && v !== ">") ctx.fail("separator سفارشی"); },
    maxItems: keep,
    "aria-label": renameTo("label"),
    itemsBeforeCollapse: null, itemsAfterCollapse: null, expandText: renameTo("expandLabel"),
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    const items = meaningfulChildren(el).map((k) => {
      if (k.type !== "JSXElement") ctx.fail("Breadcrumbs: فرزند پویا");
      const n = libName(fm, k);
      const tag = jsxName(k.openingElement.name);
      if (n === "Link" || tag === "a") {
        onlyProps(fm, k, ["href", "key", "underline", "color"], "Link");
        if (n) ctx.consumeEl(k);
        const href = attr(k, "href");
        if (!href) ctx.fail("Link بدون href");
        return `{ label: ${childrenAsExpr(fm, k)}, href: ${fm.renderedNode(exprOf(href))} }`;
      }
      if (n === "Typography" || tag === "span") {
        onlyProps(fm, k, ["key", "color", "aria-current", "sx"].filter((p) => p !== "sx"), "Typography");
        if (n) ctx.consumeEl(k);
        return `{ label: ${childrenAsExpr(fm, k)} }`;
      }
      ctx.fail(`Breadcrumbs: فرزند <${tag}>`);
    });
    ctx.set("items", `{[${items.join(", ")}]}`);
    return "";
  },
};

const link = {
  to: "a",
  html: true,
  pass: (n) => DOM_PASS(n) || ["href", "target", "rel", "download"].includes(n),
  style: true,
  props: {
    underline: (ctx, a) => { const v = staticValue(a); if (v === "none") ctx.sxExtra.push(`textDecoration: "none"`); else if (v !== "always" && v !== "hover") ctx.fail("underline پویا"); },
    color: (ctx, a) => { if (staticValue(a) !== "primary") ctx.fail("رنگ لینک"); },
    variant: fail("variant روی Link"),
    component: fail("component روی Link: Link روتر را مستقیم استفاده کنید"),
  },
};

const autocomplete = {
  to: (ctx) => (ctx.state.multiple ? "MultiSelect" : "Combobox"),
  pass: (n) => ["key", "className", "disabled", "id", "readOnly", "loading"].includes(n),
  props: {
    options: (ctx, a) => {
      const e = exprOf(a);
      const strings = (n) => n?.type === "ArrayExpression" && n.elements.every((x) => x?.type === "StringLiteral");
      if (strings(e)) return ctx.set("options", `{[${e.elements.map((x) => `{ value: ${JSON.stringify(x.value)}, label: ${JSON.stringify(x.value)} }`).join(", ")}]}`);
      // const fruits = ["…", "…"] در سطح فایل: گزینه‌ها از همان آرایه ساخته می‌شوند
      if (e?.type === "Identifier") {
        const d = topConst(ctx.fm, e.name);
        if (strings(d?.init)) return ctx.set("options", `{${e.name}.map((o) => ({ value: o, label: o }))}`);
      }
      ctx.fail("options فقط آرایهٔ ثابت رشته‌ها پشتیبانی می‌شود (گزینهٔ شیء: value و label بسازید)");
    },
    multiple: (ctx, a) => { const v = staticValue(a); if (v === true) ctx.state.multiple = true; else if (v !== false) ctx.fail("multiple پویا"); },
    value: keep, defaultValue: keep,
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: [null, "value"], label: "onChange" })),
    onInputChange: (ctx, a) => ctx.expr("onInputChange", adaptHandler(ctx, a, { kashiParams: ["query"], rebuild: [null, "query"], label: "onInputChange" })),
    renderInput: (ctx, a) => {
      // (params) => <TextField {...params} label="…" placeholder="…" />
      const fn = exprOf(a);
      const body = fn?.type === "ArrowFunctionExpression" ? asElement(fn.body) : null;
      if (!body || libName(ctx.fm, body) !== "TextField") ctx.fail("renderInput سفارشی");
      for (const p of body.openingElement.attributes) {
        if (p.type === "JSXSpreadAttribute") continue;
        const n = p.name.name;
        if (["label", "placeholder", "name", "required", "error"].includes(n)) ctx.keep(p);
        else if (n === "helperText") ctx.rename(p, "hint");
        else if (n === "fullWidth" || n === "variant" || n === "size") continue;
        else ctx.fail(`renderInput: TextField ${n}`);
      }
      ctx.consumeEl(body);
    },
    noOptionsText: renameTo("emptyMessage"),
    disablePortal: null, fullWidth: null, size: null, autoHighlight: null, disableClearable: null, clearOnEscape: null, filterSelectedOptions: null,
    freeSolo: fail("freeSolo: Combobox کاشی فقط از میان گزینه‌ها انتخاب می‌کند"), getOptionLabel: fail("getOptionLabel: گزینه‌ها را { value, label } کنید"),
    renderOption: fail("renderOption"), groupBy: fail("groupBy: در کاشی group روی هر گزینه"), isOptionEqualToValue: fail("isOptionEqualToValue"), filterOptions: renameTo("filter"),
    limitTags: null, renderTags: fail("renderTags"),
  },
  finalize(ctx) {
    if (!ctx.out.some((o) => o.startsWith("options="))) ctx.fail("Autocomplete بدون options");
    if (ctx.state.multiple) { ctx.removeOut("onInputChange"); if (ctx.has("onInputChange")) ctx.fail("onInputChange در MultiSelect"); }
  },
};

/** DataGrid با ستون‌های ثابت ← DataTable */
const dataGrid = {
  to: "DataTable",
  pass: KEY_CLASS,
  props: {
    rows: keep,
    columns: (ctx, a) => ctx.set("columns", `{${gridColumns(ctx, exprOf(a))}}`),
    getRowId: (ctx, a) => ctx.expr("getRowId", `(row) => String((${ctx.exprText(a)})(row))`),
    checkboxSelection: flagTo("selectable"),
    rowSelectionModel: renameTo("selected"),
    onRowSelectionModelChange: (ctx, a) => ctx.expr("onSelectedChange", adaptHandler(ctx, a, { kashiParams: ["ids"], rebuild: ["ids", null], label: "onRowSelectionModelChange" })),
    loading: keep,
    density: (ctx, a) => { const v = staticValue(a); if (v === "compact") ctx.set("compact", true); else if (v !== "standard" && v !== "comfortable") ctx.fail("density پویا"); },
    "aria-label": (ctx, a) => { ctx.rename(a, "caption"); ctx.set("hideCaption", true); },
    disableRowSelectionOnClick: null, autoHeight: null, disableColumnMenu: null, hideFooter: null,
    pageSizeOptions: fail("صفحه‌بندی DataGrid: DataTable کاشی صفحه‌بندی داخلی ندارد؛ با Pagination کاشی بسازید"),
    initialState: fail("initialState"), paginationModel: fail("paginationModel"), onRowClick: fail("onRowClick: امضای (params) ← (row)"),
  },
  finalize(ctx) {
    if (!ctx.has("getRowId")) ctx.set("getRowId", "{(row) => String(row.id)}");
    fixRowInterface(ctx, rowTypeCandidates(ctx.fm, ctx.el, { rows: exprOf(ctx.attrs.get("rows")), columnsDecl: ctx.state.columnsDecl }));
    if (!ctx.has("aria-label")) { ctx.str("caption", "جدول"); ctx.set("hideCaption", true); ctx.todo("caption جدول را با عنوان واقعی عوض کنید (برای صفحه‌خوان)"); }
    if (!ctx.has("hideFooter")) ctx.todo("DataGrid صفحه‌بندی داخلی داشت؛ DataTable همهٔ ردیف‌ها را نشان می‌دهد؛ در صورت نیاز Pagination کاشی را اضافه کنید یا virtual بدهید");
  },
};
function gridColumns(ctx, e) {
  const fm = ctx.fm;
  let arr = e;
  if (e?.type === "Identifier") {
    // const columns: GridColDef[] = [...] در همین فایل
    let decl = null;
    decl = findConstDecl(fm, e.name);
    if (!decl?.init || decl.init.type !== "ArrayExpression") ctx.fail("columns تعریف ثابت در همین فایل ندارد");
    arr = decl.init;
    ctx.state.columnsDecl = decl;
  }
  if (arr?.type !== "ArrayExpression") ctx.fail("columns پویا");
  const cols = arr.elements.map((c) => {
    if (c?.type !== "ObjectExpression") ctx.fail("ستون غیرثابت");
    const out = [];
    for (const p of c.properties) {
      if (p.type !== "ObjectProperty") ctx.fail("ستون با spread یا متد");
      const k = p.key.name ?? p.key.value;
      const v = fm.renderedNode(p.value);
      if (k === "field") out.push(`key: ${v}`);
      else if (k === "headerName") out.push(`header: ${v}`);
      else if (k === "sortable") out.push(`sortable: ${v}`);
      else if (k === "width") out.push(`width: ${typeof literalOf(p.value) === "number" ? JSON.stringify(literalOf(p.value) + "px") : v}`);
      else if (k === "type") { if (literalOf(p.value) === "number") out.push("numeric: true"); else if (literalOf(p.value) !== "string") ctx.fail(`ستون type=${v}`); }
      else if (k === "align" || k === "headerAlign") { const t = { left: "start", right: "end", center: "center" }[literalOf(p.value)]; if (!t) ctx.fail("align ستون"); if (k === "align") out.push(`align: "${t}"`); }
      else if (k === "flex" || k === "minWidth" || k === "disableColumnMenu" || k === "filterable" || k === "hideable" || k === "resizable") continue;
      else ctx.fail(`ستون DataGrid: ${k} (renderCell و valueGetter امضای دیگری دارند)`);
    }
    if (!out.some((o) => o.startsWith("header:"))) {
      const f = out.find((o) => o.startsWith("key:"));
      out.push(`header: ${f.slice(5)}`);
    }
    return `{ ${out.join(", ")} }`;
  });
  if (ctx.state.columnsDecl) {
    // تعریف ستون‌ها در فایل هم استفاده شده؟ اگر جای دیگری هم هست دست نمی‌زنیم
    const name = e.name;
    let uses = 0;
    walkAll(fm.ast.program, (n, parent, key) => { if (n.type === "Identifier" && n.name === name && !(parent?.type === "MemberExpression" && key === "property")) uses++; });
    if (uses > 2) ctx.fail("columns جای دیگری هم استفاده شده");
    // نوع GridColDef از تعریف برداشته و آرایه بازنویسی می‌شود (در همان تراکنش، با جذب)
    const decl = ctx.state.columnsDecl;
    ctx.extraEdits.push({ start: decl.init.start, end: decl.init.end, text: listText(fm, arr, cols) });
    const ann = decl.id.typeAnnotation;
    if (ann) {
      walkAll(ann, (n) => { if (n.type === "Identifier" && fm.bindings.has(n.name)) ctx.consumed.push(n); });
      // GridColDef<Row>[] ← Column<Row>[]
      const t = ann.typeAnnotation;
      const el = t?.type === "TSArrayType" ? t.elementType : null;
      const arg = el?.type === "TSTypeReference" && el.typeParameters?.params.length === 1 ? el.typeParameters.params[0] : null;
      ctx.extraEdits.push({ start: ann.start, end: ann.end, text: arg ? `: ${fm.k("Column", "@kashi-ui/react", { type: true })}<${fm.renderedNode(arg)}>[]` : "" });
    }
    return name;
  }
  return listText(fm, arr, cols);
}

export function muiSpecs(sxToStyle) {
  return {
    Button: button, LoadingButton: button,
    IconButton: iconButton,
    TextField: { convert: textField, defer: inRenderInput },
    Select: { spec: selectSpec(), defer: (fm, el) => parentLib(fm, el) === "FormControl" },
    FormControl: { convert: formControl },
    Checkbox: { spec: checkSpec("Checkbox"), defer: deferToFCL },
    Switch: { spec: checkSpec("Switch"), defer: deferToFCL },
    Radio: { spec: radioSpec({}), defer: deferToFCL },
    FormControlLabel: { convert: formControlLabel, defer: (fm, el) => parentLib(fm, el) === "RadioGroup" },
    RadioGroup: { spec: radioGroupSpec(), defer: (fm, el) => parentLib(fm, el) === "FormControl" },
    Slider: slider,
    Rating: rating,
    Dialog: dialog,
    Drawer: drawer, SwipeableDrawer: { ...drawer, props: { ...drawer.props, onOpen: null, disableSwipeToOpen: null, disableBackdropTransition: null, disableDiscovery: null } },
    Tooltip: tooltip,
    Tabs: tabs,
    Accordion: accordion,
    TableContainer: htmlSpec("div", { component: (ctx, a) => { const e = exprOf(a); if (e?.type === "Identifier" && ctx.fm.bindings.has(e.name)) ctx.consumed.push(e); else if (staticValue(a) !== "div") ctx.fail("component"); } }, { finalize(ctx) { ctx.set("className", ctx.has("className") ? `{\`k-table-wrap \${${ctx.exprText(ctx.attrs.get("className"))}}\`}` : '"k-table-wrap"'); } }),
    Table: htmlSpec("table", {
      size: (ctx, a) => { const v = staticValue(a); if (v === "small") ctx.state.compact = true; else if (v !== "medium") ctx.fail("size پویا"); },
      stickyHeader: fail("stickyHeader: از DataTable کاشی (stickyHeader) استفاده کنید"),
      padding: fail("padding"),
    }, { finalize(ctx) { const cls = `k-table${ctx.state.compact ? " k-table--compact" : ""}`; ctx.set("className", ctx.has("className") ? `{\`${cls} \${${ctx.exprText(ctx.attrs.get("className"))}}\`}` : JSON.stringify(cls)); } }),
    TableHead: htmlSpec("thead"), TableBody: htmlSpec("tbody"), TableFooter: htmlSpec("tfoot"),
    TableRow: htmlSpec("tr", { hover: null, selected: (ctx, a) => ctx.set("aria-selected", ctx.valueText(a)) }),
    TableCell: tableCell,
    DataGrid: dataGrid,
    Pagination: pagination,
    Avatar: avatar,
    Chip: chip,
    Alert: alert,
    Card: card, Paper: { ...card, props: { ...card.props, variant: mapTo("variant", { outlined: null, elevation: "elevated" }) } },
    CardContent: { to: "CardBody", pass: DOM_PASS, style: true, props: { component: null } },
    CardHeader: cardHeader,
    CardActions: { to: "CardFooter", pass: DOM_PASS, style: true, props: { disableSpacing: null } },
    CardMedia: cardMedia,
    Skeleton: skeleton,
    LinearProgress: linearProgress,
    CircularProgress: circularProgress,
    Stepper: stepper,
    Breadcrumbs: breadcrumbs,
    Divider: divider,
    Link: link,
    Box: box(sxToStyle),
    Stack: stack(sxToStyle),
    Typography: typography(sxToStyle),
    Container: container(sxToStyle),
    Autocomplete: autocomplete,
    DatePicker: datePickerSpec("mui"), DesktopDatePicker: datePickerSpec("mui"), MobileDatePicker: datePickerSpec("mui"),
    // فرزندانی که والدشان تبدیلشان می‌کند
    MenuItem: { childOf: ["Select", "TextField", "Menu"] },
    DialogTitle: { childOf: ["Dialog"] }, DialogContent: { childOf: ["Dialog"] }, DialogActions: { childOf: ["Dialog"] }, DialogContentText: { childOf: ["Dialog", "DialogContent"] },
    InputLabel: { childOf: ["FormControl"] }, FormLabel: { childOf: ["FormControl"] }, FormHelperText: { childOf: ["FormControl"] },
    Tab: { childOf: ["Tabs"] }, AccordionSummary: { childOf: ["Accordion"] }, AccordionDetails: { childOf: ["Accordion"] },
    Step: { childOf: ["Stepper"] }, StepLabel: { childOf: ["Stepper", "Step"] }, AlertTitle: { childOf: ["Alert"] }, InputAdornment: { childOf: ["TextField"] },
  };
}
/** const name = … در سطح فایل (نه let، نه درون تابع) */
function topConst(fm, name) {
  for (const st of fm.ast.program.body) {
    const d = st.type === "ExportNamedDeclaration" ? st.declaration : st;
    if (d?.type === "VariableDeclaration" && d.kind === "const") for (const v of d.declarations) if (v.id.type === "Identifier" && v.id.name === name) return v;
  }
  return null;
}
/** TextField درون renderInput یک Autocomplete: خود Autocomplete آن را تبدیل یا گزارش می‌کند */
function inRenderInput(fm, el) {
  let p = fm.parents.get(el);
  for (let i = 0; p && i < 4; i++, p = fm.parents.get(p)) {
    if (p.type === "JSXAttribute") return p.name.name === "renderInput";
  }
  return false;
}
function parentLib(fm, el) {
  const p = fm.parents.get(el);
  return p?.type === "JSXElement" ? libName(fm, p) : null;
}
/** Checkbox درون control={…} یک FormControlLabel: والد آن را تبدیل می‌کند */
function deferToFCL(fm, el) {
  const c = fm.parents.get(el);
  const a = c?.type === "JSXExpressionContainer" ? fm.parents.get(c) : null;
  if (a?.type === "JSXAttribute" && a.name.name === "control") return true;
  return parentLib(fm, el) === "RadioGroup";
}

/** راهنمای کامپوننت‌هایی که خودکار تبدیل نمی‌شوند */
export const MUI_GUIDES = {
  Snackbar: "اعلان موقت در کاشی دستوری است: یک بار <Toaster /> در ریشه و هر جا لازم است toast({ title, tone }) را صدا بزنید؛ state باز و بسته لازم نیست.",
  Menu: "منوی کاشی DropdownMenu است با trigger={<Button>…</Button>} و MenuItem با onSelect؛ anchorEl و state باز بودن لازم نیست.",
  Popover: "Popover کاشی trigger می‌گیرد (نه anchorEl): <Popover trigger={<Button>…</Button>} title=\"…\">محتوا</Popover>.",
  Popper: "Popover یا Tooltip کاشی.",
  Modal: "Dialog کاشی (با title) یا BottomSheet.",
  Badge: "Badge در MUI عدد روی آیکون است؛ Badge کاشی برچسب مستقل است. برای وضعیت کاربر Avatar status و برای شمارش، Badge کنار آیکون بگذارید.",
  Grid: "Grid را با CSS grid بنویسید: style={{ display: \"grid\", gridTemplateColumns: \"repeat(12, 1fr)\", gap: \"var(--k-space-4)\" }}.",
  Grid2: "Grid را با CSS grid بنویسید.",
  List: "فهرست را با <ul> یا SideNav/TreeView کاشی بسازید.",
  ListItem: "فهرست را با <ul>/<li> یا SideNav کاشی بسازید.",
  ListItemButton: "SideNav کاشی یا <button> در <li>.",
  ListItemText: "متن ساده در <li>.",
  ListItemIcon: "آیکون در <li>.",
  AppBar: "Navbar کاشی.",
  Toolbar: "Navbar کاشی یا <div style={{ display: \"flex\" }}>.",
  ToggleButtonGroup: "SegmentedControl کاشی (options و value و onChange(value)).",
  ToggleButton: "SegmentedControl کاشی.",
  ButtonGroup: "ButtonGroup کاشی.",
  Fab: "Button کاشی با shape=\"pill\" و جای ثابت با CSS.",
  SpeedDial: "DropdownMenu کاشی.",
  Backdrop: "Dialog کاشی پس‌زمینه دارد؛ برای بارگذاری Spinner.",
  TablePagination: "Pagination کاشی با pageSize و onPageSizeChange.",
  TableSortLabel: "DataTable کاشی (sortable روی ستون).",
  ImageList: "Gallery کاشی.",
  TreeView: "TreeView کاشی.",
  SimpleTreeView: "TreeView کاشی.",
  RichTreeView: "TreeView کاشی.",
  Timeline: "Timeline کاشی.",
  StaticDatePicker: "Calendar کاشی.",
  DateRangePicker: "DateRangePicker کاشی (شمسی).",
  TimePicker: "TimePicker کاشی.",
  DateTimePicker: "DatePicker و TimeInput کاشی کنار هم.",
  LocalizationProvider: "تقویم کاشی خودش شمسی است و adapter نمی‌خواهد؛ وقتی همهٔ DatePickerهای MUI تبدیل شدند حذفش کنید.",
  ThemeProvider: "تم کاشی با createTheme از @kashi-ui/tokens (رنگ برند، گردی، فونت)؛ وقتی دیگر کامپوننت MUI نماند خودکار تبدیل می‌شود.",
  CssBaseline: "CSS پایهٔ کاشی (@kashi-ui/css) این کار را می‌کند؛ وقتی دیگر کامپوننت MUI نماند حذف می‌شود.",
  StyledEngineProvider: "وقتی دیگر کامپوننت MUI نماند لازم نیست.",
  GlobalStyles: "استایل سراسری را در فایل CSS بنویسید؛ از توکن‌های --k-* استفاده کنید.",
  TabContext: "Tabs کاشی همین ساختار را دارد: <Tabs value onChange><TabList aria-label><Tab value/></TabList><TabPanel value/></Tabs>.",
  TabList: "Tabs/TabList کاشی.",
  TabPanel: "TabPanel کاشی.",
  Masonry: "CSS columns.",
  Collapse: "<details> یا Accordion کاشی.",
  Fade: "حرکت‌های کاشی با CSS ساخته شده‌اند؛ انیمیشن ورود را با کلاس و --k-ease-* بنویسید.",
  Grow: "حرکت‌های کاشی با CSS ساخته شده‌اند.",
  Slide: "حرکت‌های کاشی با CSS ساخته شده‌اند.",
  Zoom: "حرکت‌های کاشی با CSS ساخته شده‌اند.",
  ClickAwayListener: "Popover و DropdownMenu کاشی بستن با کلیک بیرون را خودشان دارند.",
  Portal: "createPortal از react-dom.",
  NativeSelect: "Select کاشی با native.",
  OutlinedInput: "Input کاشی.",
  FilledInput: "Input کاشی.",
  InputBase: "Input کاشی.",
  Input: "Input کاشی.",
  SvgIcon: "آیکون‌های @kashi-ui/icons.",
  Icon: "آیکون‌های @kashi-ui/icons.",
  BottomNavigation: "Navbar کاشی یا نوار پایین با Button.",
  MobileStepper: "Stepper یا Pagination کاشی.",
  AvatarGroup: "AvatarGroup کاشی (max).",
  FormGroup: "چند Checkbox کاشی زیر یک <fieldset>.",
  StepContent: "Stepper کاشی فقط عنوان و توضیح دارد؛ محتوای هر مرحله را بیرون از آن بر اساس current نشان دهید.",
};

/** نام پارامتر onOpenChange که با نامی در handler برخورد نکند */
function openName(text) {
  for (const n of ["open", "nextOpen", "isOpen", "opened"]) if (!new RegExp(`(^|[^\\w$.])${n}(?![\\w$])`).test(text)) return n;
  return "open_";
}
