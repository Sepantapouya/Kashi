// نگاشت Ant Design (v4 و v5) به کاشی؛ هر prop از API واقعی packages/react/src
import { Unsupported, walkAll } from "./engine.mjs";
import { DOM_PASS, KEY_ONLY, KEY_CLASS, adaptHandler, eventToValueHandler, staticValue, exprOf, meaningfulChildren, buildElement, jsxName, literalOf, resolveFunction, isParamUsed } from "./jsx.mjs";
import { mapTo, renameTo, flagTo, stash, keep, fail, dropNote, libName, asElement, childrenAsProp, childrenAsExpr, libChildren, onlyProps, attr, findConstDecl, shiftIndent, statusToError, listText, rowTypeCandidates, fixRowInterface } from "./helpers.mjs";
import { datePickerSpec } from "./dates.mjs";
import { persianFieldFor, suggestPersianField } from "./iran.mjs";

export { ANTD_SOURCES, antdMatch } from "./sources.mjs";

const SIZE = { small: "sm", middle: null, default: null, large: "lg" };
const NATIVE_BUTTON = (n) => DOM_PASS(n) || ["href", "target", "rel", "disabled", "name", "value", "form", "autoFocus", "download"].includes(n);

/** آیا عنصر مستقیم درون <Form.Item name> است؟ (Form.Item مقدار و onChange را تزریق می‌کند) */
export function formItemOf(fm, el) {
  const p = fm.parents.get(el);
  if (p?.type !== "JSXElement") return null;
  const n = libName(fm, p);
  if (n !== "Form.Item" && n !== "FormItem") return null;
  return p;
}
const boundFormItem = (fm, el) => {
  const fi = formItemOf(fm, el);
  return fi && attr(fi, "name") ? fi : null;
};

// ---------- دکمه ----------
const button = {
  to: "Button",
  pass: NATIVE_BUTTON,
  spread: true,
  style: true,
  props: {
    type: stash("type"), danger: stash("danger"), ghost: stash("ghost"), variant: stash("variant"), color: stash("color"),
    size: mapTo("size", SIZE),
    shape: (ctx, a) => { const v = staticValue(a); if (v === "round" || v === "circle") ctx.str("shape", "pill"); else if (v !== "default") ctx.fail(`shape=${ctx.valueText(a)}`); if (v === "circle") ctx.state.circle = true; },
    icon: stash("icon"), iconPosition: stash("iconPosition"),
    loading: (ctx, a) => { const v = staticValue(a); if (v === undefined && exprOf(a)?.type === "ObjectExpression") ctx.fail("loading={{ delay }}"); ctx.rename(a, "loading"); },
    block: flagTo("block"),
    htmlType: renameTo("type"),
    autoInsertSpace: null,
  },
  finalize(ctx) {
    const s = ctx.state;
    const val = (a, d) => (a ? staticValue(a) : d);
    let t = val(s.type, "default"), danger = val(s.danger, false), variant = val(s.variant), color = val(s.color);
    if (t === undefined || danger === undefined || variant === undefined && s.variant || color === undefined && s.color) ctx.fail("type/danger/variant پویا است؛ گونهٔ کاشی را دستی انتخاب کنید");
    if (val(s.ghost, false)) ctx.fail("ghost (دکمهٔ شفاف روی زمینهٔ رنگی) معادل ندارد");
    let out;
    if (variant) {
      const tone = color ?? (t === "primary" ? "primary" : danger ? "danger" : "default");
      const T = { solid: { primary: "primary", danger: "danger", default: "secondary" }, outlined: { primary: "outline", danger: "danger-secondary", default: "secondary" }, dashed: { primary: "outline", danger: "danger-secondary", default: "secondary" }, filled: { primary: "outline", danger: "danger-secondary", default: "secondary" }, text: { primary: "tertiary", danger: "danger-secondary", default: "tertiary" }, link: { primary: "link", danger: "danger-secondary", default: "link" } };
      out = T[variant]?.[tone];
      if (!out) ctx.fail(`variant="${variant}" color="${tone}"`);
    } else {
      const T = { primary: danger ? "danger" : "primary", default: danger ? "danger-secondary" : "secondary", dashed: danger ? "danger-secondary" : "secondary", text: danger ? "danger-secondary" : "tertiary", link: danger ? "danger-secondary" : "link" };
      out = T[t];
      if (!out) ctx.fail(`type="${t}"`);
      if (t === "dashed") ctx.note("حاشیهٔ خط‌چین در کاشی ساده است");
    }
    ctx.str("variant", out);
    if (s.icon) {
      const end = s.iconPosition && staticValue(s.iconPosition) === "end";
      const hasChildren = meaningfulChildren(ctx.el).length > 0;
      if (!hasChildren) {
        ctx.set("iconOnly", true);
        ctx.set("iconStart", ctx.valueText(s.icon));
        if (!ctx.has("aria-label")) ctx.todo("دکمهٔ فقط‌آیکون aria-label ندارد؛ برای صفحه‌خوان نام بدهید");
      } else ctx.set(end ? "iconEnd" : "iconStart", ctx.valueText(s.icon));
    }
  },
};

// ---------- فیلدها ----------
const INPUT_PASS = (n) => DOM_PASS(n) || ["value", "defaultValue", "onChange", "placeholder", "name", "type", "required", "disabled", "autoFocus", "autoComplete", "id", "readOnly", "maxLength", "minLength", "onBlur", "onFocus", "onKeyDown", "onKeyUp", "inputMode", "pattern", "dir"].includes(n);
const inputProps = {
  size: mapTo("size", SIZE),
  prefix: renameTo("addonStart"), addonBefore: renameTo("addonStart"),
  suffix: renameTo("addonEnd"), addonAfter: renameTo("addonEnd"),
  allowClear: (ctx, a) => { if (exprOf(a)?.type === "ObjectExpression") ctx.fail("allowClear با آیکون سفارشی"); ctx.rename(a, "clearable"); },
  showCount: (ctx, a) => { if (exprOf(a)?.type === "ObjectExpression") ctx.fail("showCount سفارشی"); ctx.rename(a, "showCount"); },
  status: statusToError,

  bordered: (ctx, a) => { if (staticValue(a) === false) ctx.fail("bordered={false}"); },
  variant: (ctx, a) => { const v = staticValue(a); if (v !== "outlined") ctx.fail(`variant="${v}"`); },
  onPressEnter: (ctx, a) => {
    const h = ctx.exprText(a);
    const call = /^[\w$.]+$/.test(h) ? h : `(${h})`;
    ctx.state.pressEnter = `(event) => { if (event.key === "Enter") ${call}(event); }`;
  },
  onClear: keep,
};
function withPressEnter(ctx) {
  if (!ctx.state.pressEnter) return;
  if (ctx.has("onKeyDown")) ctx.fail("onPressEnter و onKeyDown با هم");
  ctx.expr("onKeyDown", ctx.state.pressEnter);
}

function input(fm, el, opts) {
  const fi = formItemOf(fm, el);
  const persian = persianFieldFor(fm, el, "antd", { formItem: fi });
  if (persian) {
    if (fi && attr(fi, "name")) {
      fm.report(el, "Input", `این فیلد ${persian.to} کاشی است (regex)، ولی درون Form.Item با name است که onChange رویدادی می‌خواهد؛ پس از بردن فرم به useForm کاشی، ${persian.to} بگذارید.`, { severity: "review" });
    } else return buildElement(fm, el, persian, opts);
  } else {
    const s = suggestPersianField(fm, el, fi);
    if (s) fm.report(el, "Input", `برچسب این فیلد «${s.label}» است؛ ${s.to} کاشی اعتبارسنجی واقعی دارد. اگر مناسب است دستی عوض کنید.`, { severity: "review" });
  }
  if (attr(el, "addonBefore") && attr(el, "prefix")) throw new Unsupported("prefix و addonBefore با هم");
  if (attr(el, "addonAfter") && attr(el, "suffix")) throw new Unsupported("suffix و addonAfter با هم");
  return buildElement(fm, el, { to: "Input", pass: INPUT_PASS, style: false, props: inputProps, finalize: withPressEnter }, opts);
}
const password = {
  to: "Input",
  pass: INPUT_PASS,
  props: { ...inputProps, visibilityToggle: (ctx, a) => { const v = staticValue(a); if (v === false) ctx.set("revealable", "{false}"); else if (v !== true) ctx.fail("visibilityToggle"); }, iconRender: fail("iconRender") },
  finalize(ctx) { withPressEnter(ctx); ctx.removeOut("type"); ctx.str("type", "password"); },
};
const textArea = {
  to: "Textarea",
  pass: INPUT_PASS,
  props: {
    rows: keep,
    autoSize: (ctx, a) => {
      const e = exprOf(a);
      const v = staticValue(a);
      if (v === true || a.value == null) return ctx.set("autoResize", true);
      if (v === false) return;
      if (e?.type !== "ObjectExpression") ctx.fail("autoSize پویا");
      ctx.set("autoResize", true);
      for (const p of e.properties) {
        const k = p.key?.name ?? p.key?.value;
        if (k === "minRows") ctx.set("rows", `{${ctx.fm.renderedNode(p.value)}}`);
        else if (k === "maxRows") ctx.set("maxRows", `{${ctx.fm.renderedNode(p.value)}}`);
        else ctx.fail(`autoSize.${k}`);
      }
    },
    showCount: inputProps.showCount, status: inputProps.status, bordered: inputProps.bordered, variant: inputProps.variant,
    allowClear: fail("allowClear روی Textarea"),
    onPressEnter: fail("onPressEnter روی Textarea"),
  },
};

const inputNumber = {
  to: "NumberInput",
  pass: (n) => ["key", "className", "value", "defaultValue", "min", "max", "step", "disabled", "readOnly", "name", "id"].includes(n),
  props: {
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: ["value"], label: "onChange" })),
    addonAfter: renameTo("unit"), suffix: renameTo("unit"),
    controls: null, keyboard: null, bordered: null, variant: null,
    size: (ctx, a) => { if (staticValue(a) !== "middle") ctx.fail("NumberInput کاشی size ندارد"); },
    status: inputProps.status,
    precision: fail("precision"), formatter: fail("formatter: NumberInput کاشی خودش جداکنندهٔ هزارگان (thousands) و ارقام فارسی دارد"), parser: fail("parser"), stringMode: fail("stringMode"), placeholder: fail("placeholder"), prefix: fail("prefix"), addonBefore: fail("addonBefore"),
  },
  finalize(ctx) { ctx.note("ارقام فارسی نمایش داده می‌شود"); },
};

// ---------- Select ----------
/** options={[{ value, label }]} را بررسی می‌کند: مقدارها باید رشته باشند */
function checkOptions(ctx, a) {
  const e = exprOf(a);
  if (e?.type === "ArrayExpression") {
    for (const o of e.elements) {
      if (o?.type !== "ObjectExpression") ctx.fail("گزینهٔ غیرثابت");
      for (const p of o.properties) {
        const k = p.key?.name ?? p.key?.value;
        if (k === "value") { const v = literalOf(p.value); if (typeof v === "number") ctx.fail("مقدار عددی گزینه: گزینه‌های کاشی value رشته‌ای دارند"); }
        else if (!["label", "disabled", "key", "title"].includes(k)) ctx.fail(`گزینه با کلید ${k} (مثل options تودرتو)`);
      }
    }
  } else ctx.todo("مقدار (value) گزینه‌ها باید رشته باشد؛ گزینه‌های عددی را String کنید", { severity: "review", comment: false });
  ctx.keep(a);
}
function select(fm, el, opts) {
  const mode = attr(el, "mode") ? staticValue(attr(el, "mode")) : null;
  if (mode === undefined) throw new Unsupported("mode پویا");
  if (mode === "tags") throw new Unsupported("mode=\"tags\": از TagInput کاشی استفاده کنید");
  const search = attr(el, "showSearch") && staticValue(attr(el, "showSearch")) !== false;
  const multiple = mode === "multiple";
  const kind = multiple ? "MultiSelect" : search ? "Combobox" : "Select";
  const inForm = boundFormItem(fm, el);
  const onChange = (ctx, a) => {
    if (kind === "Select") ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["event"], rebuild: ["event.target.value", null], label: "onChange" }));
    else ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: ["value", null], label: "onChange" }));
  };
  return buildElement(fm, el, {
    to: kind,
    pass: (n) => ["key", "className", "value", "defaultValue", "disabled", "id", "placeholder", "loading", "name"].includes(n) || (kind === "Select" && (DOM_PASS(n) && n !== "style")),
    props: {
      mode: null, showSearch: null,
      options: checkOptions,
      onChange,
      size: kind === "Select" ? mapTo("size", SIZE) : (ctx, a) => { if (staticValue(a) !== "middle") ctx.fail(`${kind} کاشی size ندارد`); },
      allowClear: kind === "Select" ? fail("allowClear: Select کاشی با گزینهٔ placeholder خالی می‌شود") : null,
      notFoundContent: renameTo("emptyMessage"),
      status: inputProps.status,
      maxCount: kind === "MultiSelect" ? renameTo("max") : fail("maxCount"),
      optionFilterProp: kind === "Combobox" ? null : fail("optionFilterProp"),
      filterOption: (ctx, a) => { const v = staticValue(a); if (v === true || (kind !== "Select" && v === undefined && false)) return; ctx.fail("filterOption سفارشی: Combobox کاشی جستجوی فارسی دارد؛ در صورت نیاز filter بدهید"); },
      onSearch: kind === "Combobox" ? renameTo("onInputChange") : fail("onSearch"),
      bordered: null, variant: null, popupMatchSelectWidth: null, dropdownMatchSelectWidth: null, getPopupContainer: null, listHeight: null, placement: null, suffixIcon: fail("suffixIcon"),
      labelInValue: fail("labelInValue"), fieldNames: fail("fieldNames"), dropdownRender: fail("dropdownRender"), optionRender: fail("optionRender"), tagRender: fail("tagRender"), maxTagCount: null, virtual: null,
      onSelect: fail("onSelect"), onDeselect: fail("onDeselect"),
    },
    finalize(ctx) {
      if (kind !== "Select" && !ctx.has("options")) ctx.fail(`${kind} کاشی options لازم دارد (Select.Option پشتیبانی نمی‌شود)`);
      if (inForm && kind === "Select") ctx.note("Form.Item مقدار را از event.target.value می‌خواند");
    },
    children(ctx) {
      if (!el.closingElement) return "";
      const extra = [];
      for (const c of meaningfulChildren(el)) {
        if (c.type !== "JSXElement") ctx.fail("Select: فرزند پویا");
        const n = libName(fm, c);
        if (n !== "Select.Option" && n !== "Option") ctx.fail(`Select: فرزند <${jsxName(c.openingElement.name)}>`);
        onlyProps(fm, c, ["value", "key", "disabled"], "Option");
        if (typeof staticValue(attr(c, "value")) === "number") ctx.fail("Option با value عددی");
        ctx.consumeEl(c);
        const attrs = c.openingElement.attributes.map((x) => fm.renderedNode(x));
        extra.push({ start: c.start, end: c.end, text: `<option ${attrs.join(" ")}>${c.closingElement ? fm.rendered(c.openingElement.end, c.closingElement.start) : ""}</option>` });
      }
      if (kind !== "Select" && extra.length) ctx.fail("Select.Option در Combobox");
      return fm.renderedWith(el.openingElement.end, el.closingElement.start, extra);
    },
  }, opts);
}

// ---------- انتخاب‌ها ----------
const CHECK_PASS = (n) => DOM_PASS(n) || ["checked", "defaultChecked", "name", "value", "disabled", "autoFocus", "id"].includes(n);
const checkbox = {
  to: "Checkbox",
  pass: CHECK_PASS,
  props: { onChange: keep, indeterminate: keep },
  children(ctx) {
    const l = childrenAsProp(ctx.fm, ctx.el);
    if (l) ctx.set("label", l);
    return "";
  },
};
const switchSpec = {
  to: "Switch",
  pass: CHECK_PASS,
  props: {
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["event"], rebuild: ["event.target.checked", "event"], label: "onChange" })),
    size: mapTo("size", { small: "sm", default: null }),
    checkedChildren: fail("checkedChildren"), unCheckedChildren: fail("unCheckedChildren"), loading: fail("loading"),
    onClick: fail("onClick (امضای (checked, event))"),
  },
};
function radioGroup(fm, el, opts) {
  return buildElement(fm, el, {
    to: "RadioGroup",
    pass: (n) => ["key", "className", "value", "defaultValue", "name", "disabled"].includes(n),
    props: {
      onChange: (ctx, a) => ctx.expr("onChange", eventToValueHandler(ctx, a, "onChange")),
      options: stash("options"),
      optionType: (ctx, a) => { if (staticValue(a) !== "default") ctx.fail("optionType=\"button\": از SegmentedControl کاشی استفاده کنید"); },
      buttonStyle: null, size: null,
      "aria-label": stash("label"),
    },
    finalize(ctx) {
      if (!ctx.state.label) ctx.fail("RadioGroup کاشی عنوان (label) لازم دارد؛ برچسب Form.Item را به label آن ببرید");
      ctx.set("label", ctx.valueText(ctx.state.label));
    },
    children(ctx) {
      if (ctx.state.options) {
        const e = exprOf(ctx.state.options);
        if (e?.type !== "ArrayExpression") ctx.fail("options پویا");
        return e.elements.map((o) => {
          if (o.type === "StringLiteral") return `<${fm.k("Radio")} value=${JSON.stringify(o.value)} label=${JSON.stringify(o.value)} />`;
          if (o.type !== "ObjectExpression") ctx.fail("گزینهٔ غیرثابت");
          const get = (k) => o.properties.find((p) => (p.key?.name ?? p.key?.value) === k)?.value;
          const v = get("value"), l = get("label");
          if (!v || typeof literalOf(v) === "number") ctx.fail("گزینه با value عددی");
          return `<${fm.k("Radio")} value={${fm.renderedNode(v)}} label={${fm.renderedNode(l ?? v)}}${get("disabled") ? ` ${boolAttr(fm, "disabled", get("disabled"))}` : ""} />`;
        }).join("");
      }
      const extra = [];
      for (const c of meaningfulChildren(el)) {
        if (c.type !== "JSXElement" || libName(fm, c) !== "Radio") ctx.fail("Radio.Group: فرزند غیر از Radio");
        onlyProps(fm, c, ["value", "key", "disabled"], "Radio");
        if (typeof staticValue(attr(c, "value")) === "number") ctx.fail("Radio با value عددی");
        ctx.consumeEl(c);
        const attrs = c.openingElement.attributes.map((x) => fm.renderedNode(x));
        extra.push({ start: c.start, end: c.end, text: `<${fm.k("Radio")} ${attrs.join(" ")} label=${childrenAsProp(fm, c) ?? '""'} />` });
      }
      return fm.renderedWith(el.openingElement.end, el.closingElement.start, extra);
    },
  }, opts);
}

const slider = {
  to: "Slider",
  pass: (n) => ["key", "className", "value", "defaultValue", "min", "max", "step", "disabled", "range"].includes(n) && n !== "range",
  props: {
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: ["value"], label: "onChange" })),
    range: null,
    marks: (ctx, a) => {
      const e = exprOf(a);
      if (e?.type !== "ObjectExpression") ctx.fail("marks پویا");
      const keys = e.properties.map((p) => (p.key.type === "NumericLiteral" ? p.key.value : Number(p.key.value ?? p.key.name)));
      if (keys.some((k) => Number.isNaN(k))) ctx.fail("marks");
      ctx.set("marks", `{[${keys.join(", ")}]}`);
      ctx.note("برچسب marks؛ کاشی خود عددها را نشان می‌دهد");
    },
    tooltip: null, tipFormatter: (ctx, a) => ctx.rename(a, "format"),
    vertical: fail("اسلایدر عمودی"), onChangeComplete: fail("onChangeComplete"), onAfterChange: fail("onAfterChange"), included: fail("included"), dots: fail("dots"), reverse: fail("reverse"),
    "aria-label": renameTo("label"),
  },
};
const rate = {
  to: "Rating",
  pass: (n) => ["key", "className", "value", "defaultValue", "disabled", "id"].includes(n),
  props: {
    count: renameTo("max"),
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: ["value"], label: "onChange" })),
    allowHalf: (ctx, a) => { if (staticValue(a) !== false) ctx.fail("allowHalf: ستارهٔ کاشی گام ۱ دارد"); },
    allowClear: null, tooltips: fail("tooltips"), character: fail("character"), onHoverChange: fail("onHoverChange"),
  },
};
const segmented = {
  to: "SegmentedControl",
  pass: (n) => ["key", "className", "value", "defaultValue", "disabled", "name", "aria-label", "aria-labelledby"].includes(n),
  props: {
    options: (ctx, a) => {
      const e = exprOf(a);
      if (e?.type !== "ArrayExpression") ctx.fail("options پویا");
      ctx.set("options", `{[${e.elements.map((o) => {
        if (o.type === "StringLiteral") return `{ value: ${JSON.stringify(o.value)}, label: ${JSON.stringify(o.value)} }`;
        if (o.type === "ObjectExpression" && !o.properties.some((p) => typeof literalOf(p.value) === "number" && (p.key?.name ?? p.key?.value) === "value")) return ctx.fm.renderedNode(o);
        ctx.fail("گزینهٔ عددی یا پویا");
      }).join(", ")}]}`);
    },
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: ["value"], label: "onChange" })),
    block: flagTo("block"),
    size: mapTo("size", { small: "sm", middle: null, large: null }),
  },
  finalize(ctx) { if (!ctx.has("aria-label") && !ctx.has("aria-labelledby")) ctx.todo("SegmentedControl نام دسترس‌پذیر (aria-label) ندارد"); },
};

// ---------- پنجره‌ها ----------
function onCancelToOpenChange(ctx, a) {
  const body = adaptHandler(ctx, a, { kashiParams: [], rebuild: [null], label: a.name.name });
  if (/^\(\) => /.test(body)) {
    const inner = body.slice(6);
    return `(${openName(body)}) => { if (!${openName(body)}) ${inner.startsWith("{") ? inner : `${inner};`} }`;
  }
  const e = exprOf(a);
  return `(${openName(body)}) => { if (!${openName(body)}) ${e.type === "Identifier" || e.type === "MemberExpression" ? body : `(${body})`}(); }`;
}
const widthSize = (ctx, a, table) => {
  const v = staticValue(a);
  const n = typeof v === "number" ? v : typeof v === "string" && /^\d+(px)?$/.test(v) ? parseInt(v, 10) : NaN;
  if (Number.isNaN(n)) ctx.fail(`width=${ctx.valueText(a)}`);
  const s = table.find(([max]) => n <= max);
  if (!s) ctx.fail(`width=${n} بزرگ‌تر از بزرگ‌ترین اندازهٔ کاشی`);
  if (s[1] !== "md") ctx.str("size", s[1]);
};
const modal = {
  to: "Dialog",
  pass: KEY_CLASS,
  props: {
    open: keep, visible: renameTo("open"),
    onCancel: (ctx, a) => { ctx.state.onCancel = a; ctx.expr("onOpenChange", onCancelToOpenChange(ctx, a)); },
    title: keep,
    footer: (ctx, a) => { if (staticValue(a) === null) ctx.state.noFooter = true; else ctx.keep(a); ctx.state.footer = true; },
    onOk: stash("onOk"), okText: stash("okText"), cancelText: stash("cancelText"), confirmLoading: stash("loading"),
    okType: (ctx, a) => { if (staticValue(a) === "danger") ctx.state.danger = true; else if (staticValue(a) !== "primary") ctx.fail("okType"); },
    width: (ctx, a) => widthSize(ctx, a, [[400, "sm"], [640, "md"], [900, "lg"]]),
    maskClosable: (ctx, a) => { if (staticValue(a) === false) ctx.set("dismissible", "{false}"); else if (staticValue(a) !== true) ctx.fail("maskClosable پویا"); },
    centered: null, destroyOnClose: null, destroyOnHidden: null, forceRender: fail("forceRender"), getContainer: null, zIndex: fail("zIndex"),
    closable: (ctx, a) => { if (staticValue(a) !== true) ctx.fail("closable={false}: پنجرهٔ کاشی دکمهٔ بستن دارد"); },
    keyboard: (ctx, a) => { if (staticValue(a) !== true) ctx.fail("keyboard={false}"); },
    afterClose: fail("afterClose"), afterOpenChange: fail("afterOpenChange"), okButtonProps: stash("okButtonProps"), cancelButtonProps: stash("cancelButtonProps"), closeIcon: fail("closeIcon"), modalRender: fail("modalRender"), styles: fail("styles"), classNames: fail("classNames"), mask: fail("mask"),
  },
  finalize(ctx) {
    const fm = ctx.fm;
    if (!ctx.has("title")) ctx.fail("Dialog کاشی title لازم دارد");
    if (!ctx.state.onCancel) ctx.fail("Modal بدون onCancel: Dialog کاشی onOpenChange لازم دارد");
    if (!ctx.state.footer && !ctx.state.noFooter) {
      // دکمه‌های پیش‌فرض antd: «لغو» و «تأیید»
      // okButtonProps / cancelButtonProps: فقط danger، loading و disabled
      const btnProps = (a, label) => {
        const out = { danger: false, attrs: [] };
        if (!a) return out;
        const e = exprOf(a);
        if (e?.type !== "ObjectExpression") ctx.fail(`${label} پویا`);
        for (const p of e.properties) {
          const k = p.type === "ObjectProperty" && !p.computed ? p.key.name ?? p.key.value : null;
          if (k === "danger") { const v = literalOf(p.value); if (typeof v !== "boolean") ctx.fail(`${label}.danger پویا`); out.danger = v; }
          else if (k === "loading" || k === "disabled") out.attrs.push(literalOf(p.value) === true ? k : `${k}={${fm.renderedNode(p.value)}}`);
          else ctx.fail(`${label}.${k ?? "…"}`);
        }
        return out;
      };
      const label = (a, d) => { if (!a) return d; const v = staticValue(a); return typeof v === "string" && !/[{}<>]/.test(v) ? v : `{${ctx.exprText(a)}}`; };
      const okP = btnProps(ctx.state.okButtonProps, "okButtonProps"), cancelP = btnProps(ctx.state.cancelButtonProps, "cancelButtonProps");
      const cancelAttrs = [`onClick={() => ${callOf(ctx, ctx.state.onCancel)}}`, ...(cancelP.danger ? ['variant="danger-secondary"'] : []), ...cancelP.attrs];
      const cancel = `<${fm.k("Button")} ${cancelAttrs.join(" ")}>${label(ctx.state.cancelText, "انصراف")}</${fm.k("Button")}>`;
      const okAttrs = [`variant="${ctx.state.danger || okP.danger ? "danger" : "primary"}"`];
      if (ctx.state.onOk) okAttrs.push(`onClick={${ctx.exprText(ctx.state.onOk)}}`);
      if (ctx.state.loading) okAttrs.push(`loading={${ctx.exprText(ctx.state.loading)}}`);
      okAttrs.push(...okP.attrs);
      const ok = `<${fm.k("Button")} ${okAttrs.join(" ")}>${label(ctx.state.okText, "تأیید")}</${fm.k("Button")}>`;
      ctx.set("footer", `{<>${cancel}${ok}</>}`);
      ctx.note("دکمه‌های پیش‌فرض Modal به footer کاشی آمد");
    } else if (ctx.state.onOk || ctx.state.okText || ctx.state.loading || ctx.state.okButtonProps || ctx.state.cancelButtonProps) ctx.fail("onOk/okText با footer سفارشی");
  },
};
function callOf(ctx, a) {
  const e = exprOf(a);
  const body = adaptHandler(ctx, a, { kashiParams: [], rebuild: [null], label: a.name.name });
  if (/^\(\) => /.test(body)) { const inner = body.slice(6); return inner.startsWith("{") ? `{ (${body})(); }`.slice(2, -2) : inner; }
  return `${e.type === "Identifier" || e.type === "MemberExpression" ? body : `(${body})`}()`;
}
const drawer = {
  to: "Drawer",
  pass: KEY_CLASS,
  props: {
    open: keep, visible: renameTo("open"),
    onClose: (ctx, a) => ctx.expr("onOpenChange", onCancelToOpenChange(ctx, a)),
    title: keep, footer: keep,
    placement: (ctx, a) => {
      const v = staticValue(a);
      const rtl = ctx.fm.facts.antdRtl;
      const t = { right: rtl ? "start" : "end", left: rtl ? "end" : "start" };
      if (!(v in t)) ctx.fail(`placement="${v}": کشوی کاشی فقط کناری است (برای پایین BottomSheet)`);
      if (t[v] !== "end") ctx.str("side", t[v]);
    },
    width: (ctx, a) => widthSize(ctx, a, [[320, "sm"], [416, "md"], [576, "lg"]]),
    size: (ctx, a) => { const v = staticValue(a); if (v === "large") ctx.str("size", "lg"); else if (v !== "default") ctx.fail("size"); },
    maskClosable: modal.props.maskClosable,
    destroyOnClose: null, destroyOnHidden: null, getContainer: null,
    closable: modal.props.closable, extra: fail("extra: دکمه‌های سربرگ را به footer ببرید"), push: null, keyboard: modal.props.keyboard, mask: fail("mask"), zIndex: fail("zIndex"), afterOpenChange: fail("afterOpenChange"), styles: fail("styles"), rootClassName: fail("rootClassName"), height: fail("height"),
  },
  finalize(ctx) { if (!ctx.has("title")) ctx.fail("Drawer کاشی title لازم دارد"); if (!ctx.has("onClose")) ctx.fail("Drawer بدون onClose"); },
};

const tooltip = {
  to: "Tooltip",
  pass: KEY_ONLY,
  props: {
    title: renameTo("content"),
    placement: mapTo("placement", { top: null, bottom: "bottom", topLeft: null, topRight: null, bottomLeft: "bottom", bottomRight: "bottom" }),
    mouseEnterDelay: (ctx, a) => { const v = staticValue(a); if (typeof v !== "number") ctx.fail("mouseEnterDelay پویا"); ctx.set("delay", `{${Math.round(v * 1000)}}`); },
    mouseLeaveDelay: (ctx, a) => { const v = staticValue(a); if (typeof v !== "number") ctx.fail("mouseLeaveDelay پویا"); ctx.set("closeDelay", `{${Math.round(v * 1000)}}`); },
    open: keep, visible: renameTo("open"), onOpenChange: keep, onVisibleChange: renameTo("onOpenChange"),
    arrow: null, arrowPointAtCenter: null, destroyTooltipOnHide: null, getPopupContainer: null, autoAdjustOverflow: null,
    trigger: (ctx, a) => { if (staticValue(a) !== "hover") ctx.fail("trigger غیر از hover"); },
    color: fail("color"), overlayClassName: fail("overlayClassName"), overlayStyle: fail("overlayStyle"),
  },
};
const popover = {
  to: "Popover",
  pass: KEY_CLASS,
  props: {
    content: stash("content"), title: keep,
    trigger: (ctx, a) => { if (staticValue(a) !== "click") ctx.fail("trigger غیر از click: Popover کاشی با کلیک باز می‌شود"); },
    open: keep, onOpenChange: keep, visible: renameTo("open"), onVisibleChange: renameTo("onOpenChange"),
    placement: mapTo("placement", { bottom: null, bottomLeft: null, bottomRight: "bottom-end", top: "top-start", topLeft: "top-start", topRight: "top-end" }, { note: "جای Popover بر پایهٔ ابتدا/انتها" }),
    arrow: null, getPopupContainer: null, destroyTooltipOnHide: null,
  },
  finalize(ctx) { if (!ctx.has("trigger")) ctx.fail("Popover در antd پیش‌فرض با hover باز می‌شود؛ Popover کاشی با کلیک"); },
  children(ctx) {
    const kids = meaningfulChildren(ctx.el);
    if (kids.length !== 1 || kids[0].type !== "JSXElement") ctx.fail("Popover باید یک عنصر trigger داشته باشد");
    ctx.set("trigger", `{${ctx.fm.renderedNode(kids[0])}}`);
    const c = ctx.state.content;
    if (!c) ctx.fail("Popover بدون content");
    const e = exprOf(c);
    return e.type === "StringLiteral" ? e.value : e.type === "JSXElement" || e.type === "JSXFragment" ? ctx.fm.renderedNode(e) : `{${ctx.fm.renderedNode(e)}}`;
  },
};

/** <Dropdown menu={{ items, onClick }}> ← DropdownMenu با MenuItem */
const dropdown = {
  to: "DropdownMenu",
  pass: KEY_ONLY,
  props: {
    menu: stash("menu"), overlay: fail("overlay (antd v4): منو را با menu={{ items }} بنویسید یا دستی به DropdownMenu ببرید"),
    trigger: (ctx, a) => { const e = exprOf(a); if (!(e?.type === "ArrayExpression" && e.elements.length === 1 && literalOf(e.elements[0]) === "click")) ctx.state.hoverNote = true; },
    placement: (ctx, a) => { const v = staticValue(a); if (v === "bottomRight") ctx.str("align", "end"); else if (v !== "bottomLeft" && v !== "bottom") ctx.fail(`placement="${v}"`); },
    arrow: null, getPopupContainer: null, destroyPopupOnHide: null, disabled: fail("disabled"), open: fail("open کنترل‌شده"), onOpenChange: fail("onOpenChange"),
  },
  finalize(ctx) {
    if (!ctx.state.menu) ctx.fail("Dropdown بدون menu");
    if (ctx.state.hoverNote || !ctx.has("trigger")) ctx.note("منوی کاشی با کلیک باز می‌شود (نه hover)");
  },
  children(ctx) {
    const fm = ctx.fm;
    const kids = meaningfulChildren(ctx.el);
    if (kids.length !== 1 || kids[0].type !== "JSXElement") ctx.fail("Dropdown باید یک عنصر trigger داشته باشد");
    ctx.set("trigger", `{${fm.renderedNode(kids[0])}}`);
    const m = exprOf(ctx.state.menu);
    if (m?.type !== "ObjectExpression") ctx.fail("menu پویا");
    let items = null, onClick = null;
    for (const p of m.properties) {
      const k = p.key?.name ?? p.key?.value;
      if (k === "items") items = p.value;
      else if (k === "onClick") onClick = p.value;
      else ctx.fail(`menu.${k}`);
    }
    if (items?.type !== "ArrayExpression") ctx.fail("menu.items پویا");
    // menu.onClick({ key }) ← onSelect هر گزینه، با key همان گزینه
    const clickArg = (key) => {
      if (!onClick) return null;
      const r = resolveFunction(fm, onClick);
      if (!r) ctx.fail("menu.onClick در فایل دیگری است");
      const fn = r.fn, p0 = fn.params[0];
      if (fn.params.length > 1) ctx.fail("menu.onClick با چند پارامتر");
      const extras = [];
      let local = null, eventName = null;
      if (!p0) { /* بی پارامتر */ }
      else if (p0.type === "ObjectPattern") {
        if (!p0.properties.every((pp) => pp.type === "ObjectProperty" && !pp.computed && (pp.key.name ?? pp.key.value) === "key" && pp.value.type === "Identifier")) ctx.fail("menu.onClick از چیزی جز key استفاده می‌کند");
        local = p0.properties[0]?.value.name ?? null;
      } else if (p0.type === "Identifier") eventName = p0.name;
      else ctx.fail("menu.onClick با پارامتر پیچیده");
      walkAll(fn.body, (n, parent, k) => {
        if (n.type !== "Identifier") return;
        if ((parent?.type === "MemberExpression" || parent?.type === "OptionalMemberExpression") && k === "property" && !parent.computed) return;
        if (parent?.type === "ObjectProperty" && k === "key" && !parent.computed && !parent.shorthand) return;
        if (eventName && n.name === eventName) {
          if ((parent?.type === "MemberExpression" || parent?.type === "OptionalMemberExpression") && k === "object" && !parent.computed && parent.property.name === "key") extras.push({ start: parent.start, end: parent.end, text: key });
          else ctx.fail("menu.onClick از چیزی جز e.key استفاده می‌کند");
        } else if (local && n.name === local) {
          if (parent?.type === "ObjectProperty" && parent.shorthand) extras.push({ start: parent.start, end: parent.end, text: `${local}: ${key}` });
          else if ((parent?.type === "AssignmentExpression" && k === "left") || parent?.type === "UpdateExpression") ctx.fail("menu.onClick به key مقدار می‌دهد");
          else extras.push({ start: n.start, end: n.end, text: key });
        }
      });
      if (r.inline) {
        // درون‌خطی: بدنه با key ثابت همان گزینه
        let body;
        try { body = fm.renderedWith(fn.body.start, fn.body.end, extras); } catch { ctx.fail("menu.onClick پیچیده"); }
        return `${fn.async ? "async " : ""}() => ${body}`;
      }
      // تابع نام‌دار که فقط key را می‌خواند
      const callee = fm.renderedNode(onClick);
      return `() => ${callee}(${p0 ? `{ key: ${key} }${fm.ts ? ` as Parameters<typeof ${callee}>[0]` : ""}` : ""})`;
    };
    const out = items.elements.map((it) => {
      if (it?.type !== "ObjectExpression") ctx.fail("گزینهٔ پویا");
      const get = (k) => it.properties.find((p) => (p.key?.name ?? p.key?.value) === k)?.value;
      for (const p of it.properties) if (!["key", "label", "onClick", "danger", "disabled", "icon", "type"].includes(p.key?.name ?? p.key?.value)) ctx.fail(`گزینهٔ منو با ${p.key?.name ?? "?"} (زیرمنو؟)`);
      if (get("type") && literalOf(get("type")) === "divider") return `<${fm.k("MenuSeparator")} />`;
      if (get("type")) ctx.fail("گزینهٔ group");
      const attrs = [];
      const key = get("key");
      if (key) attrs.push(key.type === "StringLiteral" ? `key=${fm.renderedNode(key)}` : `key={${fm.renderedNode(key)}}`);
      const own = get("onClick");
      const viaMenu = key ? clickArg(fm.renderedNode(key)) : null;
      if (own) {
        // onClick خود گزینه: فقط بی پارامتر (onSelect کاشی آرگومان ندارد)
        const r = resolveFunction(fm, own);
        if (!r || r.fn.params.length) ctx.fail("onClick گزینه با پارامتر یا تعریف‌نشده در این فایل");
        attrs.push(`onSelect={${fm.renderedNode(own)}}`);
      }
      if (viaMenu) attrs.push(own ? ctx.fail("onClick روی گزینه و منو با هم") : `onSelect={${viaMenu}}`);
      if (get("danger") && literalOf(get("danger")) !== false) attrs.push(`tone="danger"`);
      if (get("disabled")) attrs.push(boolAttr(fm, "disabled", get("disabled")));
      if (get("icon")) attrs.push(`icon={${fm.renderedNode(get("icon"))}}`);
      const label = get("label");
      if (!label) ctx.fail("گزینه بدون label");
      const l = label.type === "StringLiteral" ? label.value : label.type === "JSXElement" ? fm.renderedNode(label) : `{${fm.renderedNode(label)}}`;
      return `<${fm.k("MenuItem")} ${attrs.join(" ")}>${l}</${fm.k("MenuItem")}>`;
    });
    const ind = fm.lineIndent(ctx.el.start);
    return `\n${out.map((o) => `${ind}  ${o}`).join("\n")}\n${ind}`;
  },
};

// ---------- زبانه، آکاردئون، مراحل ----------
/** items={[{ key, label, children }]} ثابت */
function literalItems(ctx, a, allowed) {
  const e = exprOf(a);
  if (e?.type !== "ArrayExpression") ctx.fail(`${a.name.name} پویا (آرایهٔ ثابت در همین JSX لازم است)`);
  return e.elements.map((it) => {
    if (it?.type !== "ObjectExpression") ctx.fail("آیتم پویا");
    const o = {};
    for (const p of it.properties) {
      if (p.type !== "ObjectProperty" || p.computed) ctx.fail("آیتم با spread");
      const k = p.key.name ?? p.key.value;
      if (!allowed.includes(k)) ctx.fail(`آیتم با ${k}`);
      o[k] = p.value;
    }
    return o;
  });
}
/**
 * render(value, record) در antd ← render(row) در کاشی، بی دست زدن به متن بدنه (که شاید پیش‌تر تبدیل شده):
 * (s) => …        ← ({ status: s }) => …
 * (_, record) => … ← (record) => …
 * (s, record) => … ← (record) => { const s = record.status; … }
 */
function columnRender(fm, ctx, r, di, val) {
  const [p0, p1] = r.params;
  const u0 = isParamUsed(r, 0), u1 = isParamUsed(r, 1);
  const body = fm.renderedNode(r.body);
  const asyncKw = r.async ? "async " : "";
  if (r.type !== "ArrowFunctionExpression") return `(row) => (${fm.renderedNode(r)})(${val}${r.params.length > 1 ? ", row" : ""})`;
  if (u0 && !di) ctx.fail("render از مقدار ستون استفاده می‌کند ولی dataIndex ندارد");
  if (!u0 && !u1) return `${asyncKw}() => ${body}`;
  if (u0 && !u1) {
    const key = /^[A-Za-z_$][\w$]*$/.test(di) ? di : JSON.stringify(di);
    return `${asyncKw}({ ${key === p0.name ? key : `${key}: ${p0.name}`} }) => ${body}`;
  }
  if (!u0) return `${asyncKw}(${p1.name}) => ${body}`;
  const decl = `const ${p0.name} = ${rowField(di).replace(/^row/, p1.name)};`;
  if (r.body.type === "BlockStatement") return `${asyncKw}(${p1.name}) => {\n${decl}${body.slice(1)}`.replace("{\n" + decl, `{ ${decl}`);
  return `${asyncKw}(${p1.name}) => { ${decl} return ${body}; }`;
}
/** prop بولی از گره: true ← نام خالی، وگرنه name={…} */
const boolAttr = (fm, name, node) => (literalOf(node) === true ? name : `${name}={${fm.renderedNode(node)}}`);
const rowField = (f) => (/^[A-Za-z_$][\w$]*$/.test(f) ? `row.${f}` : `row[${JSON.stringify(f)}]`);
const nodeText = (fm, n) => (n.type === "StringLiteral" ? JSON.stringify(n.value) : `{${fm.renderedNode(n)}}`);
const nodeChild = (fm, n) => (n.type === "StringLiteral" ? n.value : n.type === "JSXElement" || n.type === "JSXFragment" ? fm.renderedNode(n) : `{${fm.renderedNode(n)}}`);
const tabs = {
  to: "Tabs",
  pass: KEY_CLASS,
  props: {
    items: stash("items"),
    activeKey: renameTo("value"), defaultActiveKey: renameTo("defaultValue"),
    onChange: (ctx, a) => ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: ["value"], label: "onChange" })),
    type: (ctx, a) => { const v = staticValue(a); if (v === "card") { ctx.str("variant", "pill"); ctx.note("زبانهٔ کارتی ← pill"); } else if (v !== "line") ctx.fail(`type="${v}"`); },
    size: mapTo("size", { small: "sm", middle: null, large: null }),
    tabPosition: (ctx, a) => { const v = staticValue(a); if (v === "left" || v === "right") ctx.str("orientation", "vertical"); else if (v !== "top") ctx.fail(`tabPosition="${v}"`); },
    centered: null, animated: null, destroyInactiveTabPane: null, tabBarGutter: null,
    tabBarExtraContent: fail("tabBarExtraContent"), onTabClick: fail("onTabClick"), renderTabBar: fail("renderTabBar"),
    "aria-label": stash("ariaLabel"),
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    let items;
    if (ctx.state.items) items = literalItems(ctx, ctx.state.items, ["key", "label", "children", "disabled", "forceRender", "icon"]).map((o) => ({ key: o.key, label: o.label, children: o.children, disabled: o.disabled, icon: o.icon }));
    else items = libChildren(fm, el, ["Tabs.TabPane", "TabPane"], "Tabs").map(({ el: p }) => {
      onlyProps(fm, p, ["tab", "key", "disabled", "forceRender"], "TabPane");
      ctx.consumeEl(p);
      const keyAttr = attr(p, "key");
      if (!keyAttr) ctx.fail("TabPane بدون key");
      return { key: exprOf(keyAttr), label: exprOf(attr(p, "tab")), childrenText: p.closingElement ? fm.rendered(p.openingElement.end, p.closingElement.start) : "", disabled: attr(p, "disabled") && exprOf(attr(p, "disabled")) };
    });
    if (!items.length) ctx.fail("Tabs خالی");
    for (const it of items) { if (!it.key || typeof literalOf(it.key) === "number") ctx.fail("کلید زبانه باید رشته باشد"); if (it.icon) ctx.fail("آیکون زبانه"); }
    if (!ctx.has("activeKey") && !ctx.has("defaultActiveKey")) ctx.set("defaultValue", nodeText(fm, items[0].key));
    const ind = fm.lineIndent(el.start);
    const al = ctx.state.ariaLabel ? `aria-label=${ctx.valueText(ctx.state.ariaLabel)}` : `aria-label="زبانه‌ها"`;
    if (!ctx.state.ariaLabel) ctx.todo("aria-label فهرست زبانه‌ها را با نام واقعی عوض کنید");
    const tabsText = items.map((it) => `${ind}    <${fm.k("Tab")} value=${nodeText(fm, it.key)}${it.disabled ? ` ${boolAttr(fm, "disabled", it.disabled)}` : ""}>${it.label ? nodeChild(fm, it.label) : ""}</${fm.k("Tab")}>`).join("\n");
    const panels = items.map((it) => `${ind}  <${fm.k("TabPanel")} value=${nodeText(fm, it.key)}>${it.childrenText ?? (it.children ? nodeChild(fm, it.children) : "")}</${fm.k("TabPanel")}>`).join("\n");
    return `\n${ind}  <${fm.k("TabList")} ${al}>\n${tabsText}\n${ind}  </${fm.k("TabList")}>\n${panels}\n${ind}`;
  },
};
const collapse = {
  to: "Accordion",
  pass: KEY_CLASS,
  props: {
    items: stash("items"),
    accordion: (ctx, a) => { const v = staticValue(a); if (v === true) ctx.str("type", "single"); else if (v !== false) ctx.fail("accordion پویا"); },
    activeKey: (ctx, a) => ctx.expr("value", arrayOf(ctx, a)),
    defaultActiveKey: (ctx, a) => ctx.expr("defaultValue", arrayOf(ctx, a)),
    onChange: (ctx, a) => ctx.expr("onValueChange", adaptHandler(ctx, a, { kashiParams: ["value"], rebuild: ["value"], label: "onChange" })),
    ghost: (ctx, a) => { if (staticValue(a) === true) ctx.set("flush", true); },
    bordered: (ctx, a) => { if (staticValue(a) === false) ctx.set("flush", true); },
    size: mapTo("size", { small: "sm", middle: null, large: null }),
    expandIcon: fail("expandIcon"), expandIconPosition: null, destroyInactivePanel: null, collapsible: fail("collapsible"),
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    let items;
    if (ctx.state.items) items = literalItems(ctx, ctx.state.items, ["key", "label", "children", "extra", "showArrow", "forceRender"]).map((o) => { if (o.extra) ctx.fail("extra"); return { key: o.key, label: o.label, children: o.children ? nodeChild(fm, o.children) : "" }; });
    else items = libChildren(fm, el, ["Collapse.Panel", "Panel"], "Collapse").map(({ el: p }) => {
      onlyProps(fm, p, ["header", "key", "forceRender"], "Panel");
      ctx.consumeEl(p);
      return { key: exprOf(attr(p, "key")), label: exprOf(attr(p, "header")), children: p.closingElement ? fm.rendered(p.openingElement.end, p.closingElement.start) : "" };
    });
    const ind = fm.lineIndent(el.start);
    return `\n${items.map((it) => {
      if (!it.key || typeof literalOf(it.key) === "number") ctx.fail("کلید بخش باید رشته باشد");
      return `${ind}  <${fm.k("AccordionItem")} value=${nodeText(fm, it.key)} title=${it.label ? nodeText(fm, it.label) : '""'}>${it.children}</${fm.k("AccordionItem")}>`;
    }).join("\n")}\n${ind}`;
  },
};
function arrayOf(ctx, a) {
  const e = exprOf(a);
  const v = literalOf(e);
  if (typeof v === "string") return `[${JSON.stringify(v)}]`;
  if (e?.type === "ArrayExpression" && e.elements.every((x) => typeof literalOf(x) === "string")) return ctx.fm.renderedNode(e);
  const t = ctx.fm.renderedNode(e);
  return `[${t}].flat()`;
}
const steps = {
  to: "Stepper",
  pass: KEY_CLASS,
  props: {
    current: keep,
    items: stash("items"),
    direction: (ctx, a) => { const v = staticValue(a); if (v === "vertical") ctx.str("orientation", "vertical"); else if (v !== "horizontal") ctx.fail("direction پویا"); },
    size: null, labelPlacement: null, progressDot: null, responsive: null, type: (ctx, a) => { if (staticValue(a) !== "default") ctx.fail(`type="${staticValue(a)}"`); },
    status: fail("status"), onChange: fail("onChange: Stepper کاشی قابل‌کلیک نیست"), initial: fail("initial"), percent: fail("percent"),
  },
  finalize(ctx) { if (!ctx.has("current")) ctx.set("current", "{0}"); },
  children(ctx) {
    const fm = ctx.fm;
    let list;
    if (ctx.state.items) list = literalItems(ctx, ctx.state.items, ["title", "description", "key", "subTitle", "icon", "status"]).map((o) => { if (o.icon || o.status || o.subTitle) ctx.fail("آیتم مرحله با icon/status/subTitle"); return o; });
    else list = libChildren(fm, ctx.el, ["Steps.Step", "Step"], "Steps").map(({ el: s }) => { onlyProps(fm, s, ["title", "description", "key"], "Step"); ctx.consumeEl(s); return { title: exprOf(attr(s, "title")), description: attr(s, "description") && exprOf(attr(s, "description")) }; });
    ctx.set("steps", `{[${list.map((o) => `{ title: ${o.title ? fm.renderedNode(o.title) : '""'}${o.description ? `, description: ${fm.renderedNode(o.description)}` : ""} }`).join(", ")}]}`);
    return "";
  },
};

// ---------- نمایش داده ----------
const TAG_TONE = { success: "success", processing: "info", error: "error", warning: "warning", default: null, green: "success", red: "error", blue: "info", orange: "warning", gold: "warning" };
const tag = {
  to: "Badge",
  pass: (n) => DOM_PASS(n) && n !== "onClick",
  style: false,
  props: {
    color: mapTo("tone", TAG_TONE),
    closable: stash("closable"), onClose: stash("onClose"),
    icon: renameTo("icon"), bordered: (ctx, a) => { if (staticValue(a) === false) ctx.note("Badge کاشی soft است"); },
    closeIcon: fail("closeIcon"), visible: fail("visible"),
  },
  finalize(ctx) {
    const c = ctx.state.closable ? staticValue(ctx.state.closable) : false;
    if (c === undefined) ctx.fail("closable پویا");
    if (c) {
      if (!ctx.state.onClose) ctx.fail("Tag بستنی بدون onClose (antd خودش پنهانش می‌کرد)");
      ctx.expr("onRemove", adaptHandler(ctx, ctx.state.onClose, { kashiParams: [], rebuild: [null], label: "onClose" }));
    } else if (ctx.state.onClose) ctx.fail("onClose بدون closable");
  },
};
function avatarPx(v) {
  if (v === "small") return "xs";
  if (v === "default") return null;
  if (v === "large") return "md";
  if (typeof v === "number") return v <= 24 ? "xs" : v <= 32 ? "sm" : v <= 40 ? "md" : v <= 48 ? "lg" : v <= 64 ? "xl" : "2xl";
  return undefined;
}
const avatar = {
  to: "Avatar",
  pass: (n) => DOM_PASS(n) && n !== "style",
  props: {
    src: keep, alt: renameTo("name"),
    shape: (ctx, a) => { const v = staticValue(a); if (v === "square") ctx.set("square", true); else if (v !== "circle") ctx.fail("shape پویا"); },
    size: (ctx, a) => { const s = avatarPx(staticValue(a)); if (s === undefined) ctx.fail("size پویا یا واکنش‌گرا"); if (s) ctx.str("size", s); },
    icon: fail("Avatar با icon: Avatar کاشی name لازم دارد"), gap: null, draggable: null, crossOrigin: null, srcSet: fail("srcSet"),
  },
  finalize(ctx) {
    if (meaningfulChildren(ctx.el).length) ctx.fail("Avatar با متن: Avatar کاشی name (نام کامل) می‌خواهد و حروف اول را خودش می‌سازد");
    if (!ctx.has("alt")) ctx.fail("Avatar بدون alt: Avatar کاشی name لازم دارد");
  },
};
const skeleton = {
  to: "Skeleton",
  pass: KEY_CLASS,
  props: {
    active: null, title: null, round: null,
    paragraph: (ctx, a) => {
      const e = exprOf(a);
      const v = staticValue(a);
      if (v === false) { ctx.state.rows = 0; return; }
      if (e?.type !== "ObjectExpression") ctx.fail("paragraph پویا");
      for (const p of e.properties) { const k = p.key?.name ?? p.key?.value; const lv = literalOf(p.value); if (k === "rows" && typeof lv === "number") ctx.state.rows = lv; else if (k !== "width") ctx.fail(`paragraph.${k}`); }
    },
    avatar: fail("avatar در Skeleton"), loading: fail("loading با فرزند: {loading ? <Skeleton /> : …} بنویسید"),
  },
  finalize(ctx) {
    if (meaningfulChildren(ctx.el).length) ctx.fail("Skeleton با فرزند");
    ctx.set("lines", `{${(ctx.state.rows ?? 3) + 1}}`);
  },
};
const progress = {
  to: "Progress",
  pass: DOM_PASS,
  style: false,
  props: {
    percent: renameTo("value"),
    type: (ctx, a) => { const v = staticValue(a); if (v === "circle") ctx.str("variant", "circular"); else if (v !== "line") ctx.fail(`type="${v}"`); },
    status: (ctx, a) => { const t = { success: "success", exception: "error", normal: null, active: null }; const v = ctx.mapValue(a, t); if (v) ctx.str("tone", v); },
    showInfo: (ctx, a) => { ctx.state.showInfo = staticValue(a); if (ctx.state.showInfo === undefined) ctx.fail("showInfo پویا"); },
    size: (ctx, a) => { const v = staticValue(a); if (v === "small") ctx.str("size", "sm"); else if (v !== "default") ctx.fail("size"); },
    strokeColor: fail("strokeColor"), trailColor: fail("trailColor"), steps: fail("steps"), format: fail("format"), strokeLinecap: null, strokeWidth: null, width: fail("width"), success: fail("success"), gapDegree: fail("gapDegree"),
  },
  finalize(ctx) { if (ctx.state.showInfo !== false) ctx.set("showValue", true); },
};
const spin = {
  to: "Spinner",
  pass: DOM_PASS,
  props: {
    size: mapTo("size", { small: "sm", default: null, large: "lg" }),
    tip: (ctx, a) => ctx.rename(a, "label"),
    spinning: fail("spinning: {loading && <Spinner />} بنویسید"), delay: fail("delay"), indicator: fail("indicator"), fullscreen: fail("fullscreen"),
  },
  finalize(ctx) { if (meaningfulChildren(ctx.el).length) ctx.fail("Spin با فرزند (پوشش روی محتوا)"); },
};
const ALERT_TONE = { success: "success", info: "info", warning: "warning", error: "error" };
const alert = {
  to: "Alert",
  pass: DOM_PASS,
  props: {
    type: (ctx, a) => ctx.str("tone", ctx.mapValue(a, ALERT_TONE)),
    message: stash("message"), description: stash("description"),
    showIcon: stash("showIcon"),
    closable: stash("closable"), onClose: stash("onClose"), afterClose: fail("afterClose"),
    banner: (ctx, a) => { if (staticValue(a) === true) ctx.str("layout", "banner"); },
    action: renameTo("actions"), icon: renameTo("icon"), closeIcon: fail("closeIcon"), closeText: fail("closeText"),
  },
  finalize(ctx) {
    if (!ctx.has("type")) ctx.str("tone", ctx.has("banner") ? "warning" : "info");
    ctx.set("tinted", true);
    const si = ctx.state.showIcon ? staticValue(ctx.state.showIcon) : ctx.has("banner");
    if (si === undefined) ctx.fail("showIcon پویا");
    if (!si && !ctx.has("icon")) ctx.set("icon", "{false}");
    const c = ctx.state.closable ? staticValue(ctx.state.closable) : false;
    if (c === undefined) ctx.fail("closable پویا");
    if (c || ctx.state.onClose) {
      if (!ctx.state.onClose) ctx.fail("Alert بستنی بدون onClose (antd خودش پنهانش می‌کرد)");
      ctx.expr("onClose", adaptHandler(ctx, ctx.state.onClose, { kashiParams: [], rebuild: [null], label: "onClose" }));
    }
  },
  children(ctx) {
    const fm = ctx.fm;
    const { message, description } = ctx.state;
    if (!message) ctx.fail("Alert بدون message");
    const m = exprOf(message);
    if (description) { ctx.set("title", nodeText(fm, m)); return nodeChild(fm, exprOf(description)); }
    return nodeChild(fm, m);
  },
};
const empty = {
  to: "EmptyState",
  pass: DOM_PASS,
  props: {
    description: (ctx, a) => { if (staticValue(a) === false) ctx.state.noDesc = true; else ctx.keep(a); },
    image: (ctx, a) => { const e = exprOf(a); if (!(e?.type === "MemberExpression" && /PRESENTED_IMAGE_(SIMPLE|DEFAULT)/.test(e.property.name))) ctx.fail("image سفارشی: آن را icon کنید"); if (e.object.type === "Identifier" && ctx.fm.bindings.has(e.object.name)) ctx.consumed.push(e.object); },
    imageStyle: null,
  },
  finalize(ctx) { if (!ctx.has("description")) ctx.str("preset", "noData"); },
  children(ctx) {
    const kids = meaningfulChildren(ctx.el);
    if (kids.length) ctx.set("actions", `{<>${ctx.fm.rendered(ctx.el.openingElement.end, ctx.el.closingElement.start)}</>}`);
    return "";
  },
};
const result = {
  to: "Result",
  pass: DOM_PASS,
  props: {
    status: (ctx, a) => {
      const v = staticValue(a);
      if (v === undefined || !["success", "error", "info", "warning", "404", "403", "500", 404, 403, 500].includes(v)) return ctx.fail("status پویا یا ناشناخته");
      ctx.str("status", String(v));
    },
    title: keep, subTitle: renameTo("description"), extra: renameTo("actions"), icon: keep,
  },
  // status پیش‌فرض antd هم info است
  finalize(ctx) { if (!ctx.has("status")) ctx.str("status", "info"); },
  children(ctx) { if (meaningfulChildren(ctx.el).length) ctx.fail("Result با فرزند (در کاشی details={…})"); return ""; },
};
const card = {
  to: "Card",
  pass: DOM_PASS,
  props: {
    title: stash("title"), extra: stash("extra"), actions: stash("actions"), cover: stash("cover"),
    bordered: (ctx, a) => { if (staticValue(a) === false) ctx.str("variant", "filled"); },
    variant: (ctx, a) => { const v = staticValue(a); if (v === "borderless") ctx.str("variant", "filled"); else if (v !== "outlined") ctx.fail("variant"); },
    hoverable: flagTo("interactive"),
    size: (ctx, a) => { const v = staticValue(a); if (v === "small") ctx.str("padding", "sm"); else if (v !== "default") ctx.fail("size"); },
    type: null,
    loading: fail("loading: Skeleton کاشی را جای محتوا بگذارید"), tabList: fail("tabList"), headStyle: fail("headStyle"), bodyStyle: fail("bodyStyle"), styles: fail("styles"),
  },
  children(ctx) {
    const fm = ctx.fm, el = ctx.el;
    const out = [];
    if (ctx.state.cover) out.push(nodeChild(fm, exprOf(ctx.state.cover)));
    if (ctx.state.title || ctx.state.extra) {
      const t = ctx.state.title ? `<${fm.k("CardTitle")}>${nodeChild(fm, exprOf(ctx.state.title))}</${fm.k("CardTitle")}>` : "";
      out.push(`<${fm.k("CardHeader")}${ctx.state.extra ? ` actions=${ctx.valueText(ctx.state.extra)}` : ""}>${t}</${fm.k("CardHeader")}>`);
    }
    const body = el.closingElement ? fm.rendered(el.openingElement.end, el.closingElement.start) : "";
    const ind0 = fm.lineIndent(el.start);
    // محتوای چندخطی یک پله درون CardBody می‌رود
    if (body.trim()) out.push(body.includes("\n") ? `<${fm.k("CardBody")}>${shiftIndent(body.replace(/\n[ \t]*$/, ""), 2)}\n${ind0}  </${fm.k("CardBody")}>` : `<${fm.k("CardBody")}>${body}</${fm.k("CardBody")}>`);
    if (ctx.state.actions) {
      const e = exprOf(ctx.state.actions);
      if (e?.type !== "ArrayExpression") ctx.fail("actions پویا");
      out.push(`<${fm.k("CardFooter")}>${e.elements.map((x) => nodeChild(fm, x)).join("")}</${fm.k("CardFooter")}>`);
    }
    const ind = fm.lineIndent(el.start);
    return `\n${out.map((o) => `${ind}  ${o}`).join("\n")}\n${ind}`;
  },
};
const descriptions = {
  to: "DescriptionList",
  pass: KEY_CLASS,
  props: {
    title: renameTo("title"), items: stash("items"), extra: renameTo("extra"),
    column: (ctx, a) => { const v = staticValue(a); if (typeof v !== "number") ctx.fail("column واکنش‌گرا (DescriptionList کاشی خودش زیر عرض کم یک‌ستونی می‌شود)"); ctx.set("columns", `{${v}}`); },
    bordered: (ctx, a) => { const v = staticValue(a); if (v === true) ctx.str("variant", "bordered"); else if (v !== false) ctx.fail("bordered پویا"); },
    size: mapTo("size", { small: "sm", middle: null, default: null, large: "lg" }),
    layout: (ctx, a) => { const v = staticValue(a); if (v === "vertical") ctx.str("layout", "vertical"); else if (v !== "horizontal") ctx.fail("layout پویا"); },
    colon: null,
    labelStyle: fail("labelStyle"), contentStyle: fail("contentStyle"), styles: fail("styles"), classNames: fail("classNames"),
  },
  finalize(ctx) { if (!ctx.has("column")) ctx.set("columns", "{3}"); },
  children(ctx) {
    const fm = ctx.fm;
    const span = (n) => {
      if (!n) return "";
      const v = literalOf(n);
      if (v === "filled") return `, span: "full"`;
      if (typeof v !== "number") ctx.fail("span پویا");
      return `, span: ${v}`;
    };
    const text = (t) => {
      const x = t.trim();
      if (!x) return "";
      if (/^\{[^{}]*\}$/.test(x)) return x.slice(1, -1).trim();
      if (!/[<{]/.test(x)) return JSON.stringify(x.replace(/\s+/g, " "));
      // یک عنصر تنها (یک بار باز و یک بار بسته در انتها) بدون fragment
      // نام عنصر در این مرحله ممکن است جانشین کاشی باشد (با \0 و :)
      const one = x.match(/^<([^\s>]+)[\s>]/);
      if (one && x.endsWith(`</${one[1]}>`) && x.split(`<${one[1]}`).length === 2 && x.split(`</${one[1]}>`).length === 2) return x;
      return `<>${x}</>`;
    };
    let items;
    if (ctx.state.items) items = literalItems(ctx, ctx.state.items, ["key", "label", "children", "span"]).map((o) => `{ ${o.key ? `key: ${fm.renderedNode(o.key)}, ` : ""}label: ${o.label ? fm.renderedNode(o.label) : '""'}${o.children ? `, value: ${fm.renderedNode(o.children)}` : ""}${span(o.span)} }`);
    else items = libChildren(fm, ctx.el, ["Descriptions.Item"], "Descriptions").map(({ el: it }) => {
      onlyProps(fm, it, ["label", "key", "span"], "Descriptions.Item");
      ctx.consumeEl(it);
      const label = attr(it, "label") && exprOf(attr(it, "label"));
      const value = it.closingElement ? text(fm.rendered(it.openingElement.end, it.closingElement.start)) : "";
      return `{ label: ${label ? fm.renderedNode(label) : '""'}${value ? `, value: ${value}` : ""}${span(attr(it, "span") && exprOf(attr(it, "span")))} }`;
    });
    ctx.set("items", `{[${items.join(", ")}]}`);
    ctx.note("Descriptions به DescriptionList کاشی تبدیل شد (مقدار خالی «—» و «ثبت نشده» برای صفحه‌خوان)");
    return "";
  },
};
const cascader = {
  to: "Cascader",
  pass: (n) => ["key", "className", "id", "value", "defaultValue", "options", "disabled", "placeholder", "changeOnSelect", "displayRender", "aria-label", "aria-labelledby"].includes(n),
  props: {
    onChange: keep,
    showSearch: (ctx, a) => { const v = staticValue(a); if (v === true) ctx.set("searchable", true); else if (v !== false) ctx.fail("showSearch با تنظیمات (filter/render)"); },
    allowClear: null, expandTrigger: null, size: null, bordered: null, variant: null, popupClassName: null, getPopupContainer: null, suffixIcon: null,
    status: (ctx, a) => { if (staticValue(a) === "error") ctx.todo(ctx.el, "status", "پیام خطا را در error بدهید"); },
    notFoundContent: renameTo("emptyMessage"),
    multiple: fail("multiple: Cascader کاشی تک‌انتخابی است؛ برای چندتایی TreeSelect با multiple"),
    loadData: fail("loadData: در کاشی loadChildren(option, path) => Promise<CascaderOption[]> که فرزندان را برمی‌گرداند (گزینه را تغییر نمی‌دهد)"),
    fieldNames: fail("fieldNames: گزینه‌ها را به { value, label, children } تبدیل کنید"),
    open: fail("open"), onDropdownVisibleChange: fail("onDropdownVisibleChange"), dropdownRender: fail("dropdownRender"), tagRender: fail("tagRender"), showCheckedStrategy: fail("showCheckedStrategy"),
  },
  finalize(ctx) { ctx.note("Cascader کاشی: onChange(value, path) مثل antd؛ مقدار پاک‌شده null است نه آرایهٔ خالی"); },
};
const pagination = {
  to: "Pagination",
  pass: KEY_CLASS,
  props: {
    current: renameTo("page"),
    total: stash("total"), pageSize: stash("pageSize"),
    onChange: stash("onChange"),
    showQuickJumper: flagTo("jumper"),
    simple: null, size: null, showLessItems: null, responsive: null,
    defaultCurrent: fail("defaultCurrent: Pagination کاشی کنترل‌شده است (page و onChange)"), defaultPageSize: fail("defaultPageSize"),
    showSizeChanger: fail("showSizeChanger: در کاشی pageSize و onPageSizeChange"), onShowSizeChange: fail("onShowSizeChange"), showTotal: fail("showTotal: در کاشی summary"), hideOnSinglePage: fail("hideOnSinglePage"), itemRender: fail("itemRender"), disabled: fail("disabled"),
  },
  finalize(ctx) {
    if (!ctx.has("current")) ctx.fail("Pagination بدون current: کاشی کنترل‌شده است");
    if (!ctx.state.total) ctx.fail("Pagination بدون total");
    const size = ctx.state.pageSize ? ctx.exprText(ctx.state.pageSize) : "10";
    const t = ctx.exprText(ctx.state.total);
    const [lt, ls] = [staticValue(ctx.state.total), ctx.state.pageSize ? staticValue(ctx.state.pageSize) : 10];
    if (typeof lt === "number" && typeof ls === "number" && ls > 0) ctx.expr("total", String(Math.max(1, Math.ceil(lt / ls))));
    else ctx.expr("total", `Math.max(1, Math.ceil(${/^[\w$.]+$/.test(t) ? t : `(${t})`} / ${/^[\w$.]+$/.test(size) ? size : `(${size})`}))`);
    ctx.note("total در antd تعداد ردیف‌ها و در کاشی تعداد صفحه‌هاست");
    if (ctx.state.onChange) ctx.expr("onChange", adaptHandler(ctx, ctx.state.onChange, { kashiParams: ["page"], rebuild: ["page", size], label: "onChange" }));
  },
};
const breadcrumb = {
  to: "Breadcrumb",
  pass: KEY_CLASS,
  props: {
    items: (ctx, a) => {
      const list = literalItems(ctx, a, ["title", "href", "key"]);
      ctx.set("items", `{[${list.map((o) => `{ label: ${o.title ? ctx.fm.renderedNode(o.title) : '""'}${o.href ? `, href: ${ctx.fm.renderedNode(o.href)}` : ""} }`).join(", ")}]}`);
    },
    separator: (ctx, a) => { const v = staticValue(a); if (v === "/") ctx.str("separator", "slash"); else if (v !== ">") ctx.fail("separator سفارشی"); },
    itemRender: fail("itemRender"), params: fail("params"),
  },
  finalize(ctx) { if (!ctx.has("separator")) ctx.str("separator", "slash"); },
  children(ctx) {
    const fm = ctx.fm;
    const kids = meaningfulChildren(ctx.el);
    if (!kids.length) return "";
    if (ctx.has("items")) ctx.fail("items و فرزند با هم");
    const list = kids.map((k) => {
      if (k.type !== "JSXElement" || !["Breadcrumb.Item", "BreadcrumbItem"].includes(libName(fm, k))) ctx.fail("Breadcrumb: فرزند غیر از Breadcrumb.Item");
      onlyProps(fm, k, ["href", "key"], "Breadcrumb.Item");
      ctx.consumeEl(k);
      const inner = meaningfulChildren(k);
      if (inner.length === 1 && inner[0].type === "JSXElement" && jsxName(inner[0].openingElement.name) === "a" && attr(inner[0], "href")) {
        return `{ label: ${childrenAsExpr(fm, inner[0])}, href: ${fm.renderedNode(exprOf(attr(inner[0], "href")))} }`;
      }
      const href = attr(k, "href");
      return `{ label: ${childrenAsExpr(fm, k)}${href ? `, href: ${fm.renderedNode(exprOf(href))}` : ""} }`;
    });
    ctx.set("items", `{[${list.join(", ")}]}`);
    return "";
  },
};
const divider = {
  to: "Divider",
  pass: DOM_PASS,
  props: {
    type: (ctx, a) => { const v = staticValue(a); if (v === "vertical") ctx.set("vertical", true); else if (v !== "horizontal") ctx.fail("type پویا"); },
    orientation: null, orientationMargin: null, plain: null, dashed: dropNote("خط جداکنندهٔ کاشی ساده است"), variant: null,
  },
  children(ctx) { const l = childrenAsProp(ctx.fm, ctx.el); if (l) ctx.set("label", l); return ""; },
};
const SPACE = { small: "var(--k-space-2)", middle: "var(--k-space-4)", large: "var(--k-space-6)" };
const space = {
  to: "div",
  html: true,
  pass: DOM_PASS,
  props: {
    direction: (ctx, a) => { const v = staticValue(a); if (v !== "vertical" && v !== "horizontal") ctx.fail("direction پویا"); ctx.state.vertical = v === "vertical"; },
    size: (ctx, a) => {
      const v = staticValue(a);
      if (typeof v === "number") ctx.state.gap = `${v}px`;
      else if (v in SPACE) ctx.state.gap = SPACE[v];
      else ctx.fail("size پویا یا آرایه");
    },
    align: (ctx, a) => { const v = staticValue(a); const t = { start: "flex-start", end: "flex-end", center: "center", baseline: "baseline" }; if (!(v in t)) ctx.fail("align"); ctx.state.align = t[v]; },
    wrap: (ctx, a) => { if (staticValue(a) === true) ctx.state.wrap = true; },
    split: fail("split: جداکننده را دستی بگذارید"),
  },
  finalize(ctx) {
    const parts = [`display: "${ctx.state.vertical ? "flex" : "inline-flex"}"`, `gap: "${ctx.state.gap ?? SPACE.small}"`];
    if (ctx.state.vertical) parts.push(`flexDirection: "column"`);
    parts.push(`alignItems: "${ctx.state.align ?? (ctx.state.vertical ? "stretch" : "center")}"`);
    if (ctx.state.wrap) parts.push(`flexWrap: "wrap"`);
    ctx.sxExtra.push(parts.join(", "));
  },
};
const TEXT_COLOR = { secondary: "var(--k-text-secondary)", success: "var(--k-text-success)", warning: "var(--k-text-warning)", danger: "var(--k-text-error)" };
const typography = (tag) => ({
  to: (ctx) => ctx.state.tag ?? tag,
  html: true,
  pass: DOM_PASS,
  props: {
    level: (ctx, a) => { const v = staticValue(a); if (![1, 2, 3, 4, 5].includes(v)) ctx.fail("level پویا"); ctx.state.tag = `h${v}`; },
    type: (ctx, a) => { const v = staticValue(a); if (!(v in TEXT_COLOR)) ctx.fail("type پویا"); ctx.sxExtra.push(`color: "${TEXT_COLOR[v]}"`); },
    strong: (ctx, a) => { if (staticValue(a) === true) ctx.sxExtra.push(`fontWeight: "var(--k-weight-semibold)"`); else if (staticValue(a) !== false) ctx.fail("strong پویا"); },
    italic: (ctx, a) => { if (staticValue(a) === true) ctx.sxExtra.push(`fontStyle: "italic"`); },
    underline: (ctx, a) => { if (staticValue(a) === true) ctx.sxExtra.push(`textDecoration: "underline"`); },
    delete: (ctx, a) => { if (staticValue(a) === true) ctx.state.tag = "del"; },
    mark: (ctx, a) => { if (staticValue(a) === true) ctx.state.tag = "mark"; },
    code: (ctx, a) => { if (staticValue(a) === true) ctx.state.tag = "code"; },
    keyboard: (ctx, a) => { if (staticValue(a) === true) ctx.state.tag = "kbd"; },
    disabled: (ctx, a) => { if (staticValue(a) === true) ctx.sxExtra.push(`color: "var(--k-text-quaternary)"`); },
    href: (ctx, a) => ctx.keep(a), target: (ctx, a) => ctx.keep(a), rel: (ctx, a) => ctx.keep(a),
    copyable: fail("copyable: CopyButton کاشی"), ellipsis: fail("ellipsis"), editable: fail("editable: InlineEdit کاشی"),
  },
  finalize(ctx) {
    const merged = ctx.sxExtra.join(", ");
    ctx.sxExtra = merged ? [merged] : [];
  },
});

// ---------- جدول ----------
const table = {
  to: "DataTable",
  pass: KEY_CLASS,
  props: {
    dataSource: renameTo("rows"),
    columns: (ctx, a) => ctx.set("columns", `{${tableColumns(ctx, exprOf(a))}}`),
    rowKey: (ctx, a) => {
      const v = staticValue(a);
      if (typeof v === "string") ctx.expr("getRowId", `(row) => String(${rowField(v)})`);
      else { const t = ctx.exprText(a); ctx.expr("getRowId", `(row) => String((${t})(row))`); }
    },
    loading: (ctx, a) => { if (exprOf(a)?.type === "ObjectExpression") ctx.fail("loading شیء"); ctx.keep(a); },
    size: (ctx, a) => { const v = staticValue(a); if (v === "small" || v === "middle") ctx.set("compact", true); else if (v !== "large" && v !== "default") ctx.fail("size"); },
    pagination: (ctx, a) => { if (staticValue(a) !== false) ctx.fail("pagination سفارشی: DataTable کاشی صفحه‌بندی داخلی ندارد؛ Pagination کاشی را کنارش بگذارید"); ctx.state.noPagination = true; },
    rowSelection: (ctx, a) => {
      const e = exprOf(a);
      if (e?.type !== "ObjectExpression") ctx.fail("rowSelection پویا");
      ctx.set("selectable", true);
      for (const p of e.properties) {
        const k = p.key?.name ?? p.key?.value;
        if (k === "selectedRowKeys") ctx.set("selected", `{${ctx.fm.renderedNode(p.value)}}`);
        else if (k === "onChange") {
          const fake = { name: { name: "rowSelection.onChange" }, value: { type: "JSXExpressionContainer", expression: p.value } };
          ctx.expr("onSelectedChange", adaptHandler(ctx, fake, { kashiParams: ["ids"], rebuild: ["ids", null, null], label: "rowSelection.onChange" }));
        } else if (k === "type") { if (literalOf(p.value) !== "checkbox") ctx.fail("انتخاب تکی (radio)"); }
        else ctx.fail(`rowSelection.${k}`);
      }
    },
    onRow: fail("onRow: در کاشی onRowClick(row)"),
    title: fail("title تابعی: caption بدهید"),
    bordered: null, scroll: null, sticky: (ctx, a) => { if (staticValue(a) === true) ctx.set("stickyHeader", true); },
    "aria-label": (ctx, a) => { ctx.rename(a, "caption"); ctx.set("hideCaption", true); },
    expandable: fail("expandable"), summary: fail("summary"), components: fail("components"), onChange: fail("onChange (sort/filter/pagination)"), locale: null, showHeader: fail("showHeader"), footer: fail("footer تابعی"),
  },
  finalize(ctx) {
    if (!ctx.has("rowKey")) ctx.set("getRowId", "{(row) => String(row.key)}");
    fixRowInterface(ctx, rowTypeCandidates(ctx.fm, ctx.el, { rows: exprOf(ctx.attrs.get("dataSource")), columnsDecl: ctx.state.columnsDecl }));
    if (!ctx.has("aria-label")) { ctx.str("caption", "جدول"); ctx.set("hideCaption", true); ctx.todo("caption جدول را با عنوان واقعی عوض کنید (برای صفحه‌خوان)"); }
    if (!ctx.state.noPagination) ctx.fail("Table در antd پیش‌فرض صفحه‌بندی دارد (۱۰ ردیف)؛ DataTable کاشی ندارد. pagination={false} بدهید یا Pagination کاشی را کنارش بگذارید");
  },
};
function tableColumns(ctx, e) {
  const fm = ctx.fm;
  let arr = e, decl = null;
  if (e?.type === "Identifier") {
    decl = findConstDecl(fm, e.name);
    if (!decl?.init || decl.init.type !== "ArrayExpression") ctx.fail("columns تعریف ثابت در همین فایل ندارد");
    arr = decl.init;
    ctx.state.columnsDecl = decl;
  }
  if (arr?.type !== "ArrayExpression") ctx.fail("columns پویا");
  const cols = arr.elements.map((c) => {
    if (c?.type !== "ObjectExpression") ctx.fail("ستون غیرثابت");
    const o = {};
    for (const p of c.properties) {
      if (p.type !== "ObjectProperty" && p.type !== "ObjectMethod") ctx.fail("ستون با spread");
      o[p.key.name ?? p.key.value] = p;
    }
    const out = [];
    const di = o.dataIndex && literalOf(o.dataIndex.value);
    if (o.dataIndex && typeof di !== "string") ctx.fail("dataIndex مسیر (آرایه) یا پویا");
    const key = o.key ? literalOf(o.key.value) : di;
    if (typeof key !== "string") ctx.fail("ستون بدون key/dataIndex رشته‌ای");
    out.push(`key: ${JSON.stringify(key)}`);
    out.push(`header: ${o.title ? fm.renderedNode(o.title.value) : JSON.stringify(key)}`);
    let rendered = false;
    for (const [k, p] of Object.entries(o)) {
      if (["key", "dataIndex", "title", "ellipsis", "fixed", "responsive", "className"].includes(k)) { if (k === "fixed") { const f = literalOf(p.value); if (f === "left" || f === "right") out.push(`pin: "${f === (fm.facts.antdRtl ? "right" : "left") ? "start" : "end"}"`); } continue; }
      if (k === "width") { const w = literalOf(p.value); out.push(`width: ${typeof w === "number" ? JSON.stringify(`${w}px`) : fm.renderedNode(p.value)}`); }
      else if (k === "align") { const t = { left: fm.facts.antdRtl ? "end" : "start", right: fm.facts.antdRtl ? "start" : "end", center: "center" }[literalOf(p.value)]; if (!t) ctx.fail("align ستون"); out.push(`align: "${t}"`); }
      else if (k === "sorter") {
        const s = p.value;
        if (literalOf(s) === true) out.push(di && di !== key ? `sortable: true, sortValue: (row) => ${rowField(di)}` : "sortable: true");
        else if (s.type === "ArrowFunctionExpression" && s.params.length === 2 && s.body.type === "BinaryExpression" && s.body.operator === "-") {
          // (a, b) => a.age - b.age ← sortValue: (row) => row.age
          const [pa, pb] = s.params.map((x) => x.name);
          const L = fm.src(s.body.left), R = fm.src(s.body.right);
          if (L.replace(new RegExp(`^${pa}\\b`), "§") !== R.replace(new RegExp(`^${pb}\\b`), "§")) ctx.fail("sorter پیچیده");
          out.push(`sortable: true, sortValue: (row) => ${L.replace(new RegExp(`^${pa}\\b`), "row")}`);
        } else ctx.fail("sorter سفارشی");
      } else if (k === "render") {
        const r = p.value;
        if (r.type !== "ArrowFunctionExpression" && r.type !== "FunctionExpression") ctx.fail("render غیرتابعی");
        const used = r.params.map((x) => x.type === "Identifier" ? x.name : null);
        if (r.params.length > 2 || used.includes(null)) ctx.fail("render با index یا الگوی پیچیده");
        // render(value, record) ← render(row): پارامترها با row.<dataIndex> و row جایگزین می‌شوند
        const val = di ? rowField(di) : "undefined";
        out.push(`render: ${columnRender(fm, ctx, r, di, val)}`);
        rendered = true;
      } else ctx.fail(`ستون antd: ${k}`);
    }
    // کاشی بی render مقدار row[key] را نشان می‌دهد؛ اگر key با dataIndex فرق دارد، صریح بگوییم
    if (!rendered && di && di !== key) out.push(`render: (row) => ${rowField(di)}`);
    if (!rendered && !di && !o.render) ctx.fail("ستون بدون dataIndex و render");
    return `{ ${out.join(", ")} }`;
  });
  if (decl) {
    let uses = 0;
    walkAll(fm.ast.program, (n, parent, key) => { if (n.type === "Identifier" && n.name === e.name && !(parent?.type === "MemberExpression" && key === "property")) uses++; });
    if (uses > 2) ctx.fail("columns جای دیگری هم استفاده شده");
    ctx.extraEdits.push({ start: decl.init.start, end: decl.init.end, text: listText(fm, arr, cols) });
    const ann = decl.id.typeAnnotation;
    if (ann) {
      walkAll(ann, (n) => { if (n.type === "Identifier" && fm.bindings.has(n.name)) ctx.consumed.push(n); });
      // ColumnsType<Row> ← Column<Row>[] تا render(row) نوع داشته باشد
      const t = ann.typeAnnotation;
      const arg = t?.type === "TSTypeReference" && t.typeParameters?.params.length === 1 ? t.typeParameters.params[0]
        : t?.type === "TSArrayType" && t.elementType.type === "TSTypeReference" && t.elementType.typeParameters?.params.length === 1 ? t.elementType.typeParameters.params[0] : null;
      ctx.extraEdits.push({ start: ann.start, end: ann.end, text: arg ? `: ${fm.k("Column", "@kashi-ui/react", { type: true })}<${fm.renderedNode(arg)}>[]` : "" });
    }
    return e.name;
  }
  return listText(fm, arr, cols);
}

export function antdSpecs() {
  return {
    Button: button,
    Input: { convert: input },
    "Input.Password": password, Password: password,
    "Input.TextArea": textArea, TextArea: textArea,
    InputNumber: inputNumber,
    Select: { convert: select },
    Checkbox: checkbox,
    Switch: switchSpec,
    "Radio.Group": { convert: radioGroup }, RadioGroup: { convert: radioGroup },
    Slider: slider,
    Rate: rate,
    Segmented: segmented,
    DatePicker: datePickerSpec("antd"),
    Modal: modal,
    Drawer: drawer,
    Tooltip: tooltip,
    Popover: popover,
    Dropdown: dropdown,
    Tabs: tabs,
    Collapse: collapse,
    Steps: steps,
    Tag: tag,
    Avatar: avatar,
    Skeleton: skeleton,
    Progress: progress,
    Spin: spin,
    Alert: alert,
    Empty: empty,
    Result: result,
    Card: card,
    Descriptions: descriptions,
    Cascader: cascader,
    Pagination: pagination,
    Breadcrumb: breadcrumb,
    Divider: divider,
    Space: space,
    "Typography.Title": typography("h1"), Title: typography("h1"),
    "Typography.Text": typography("span"), Text: typography("span"),
    "Typography.Paragraph": typography("p"), Paragraph: typography("p"),
    "Typography.Link": typography("a"),
    Table: table,
    "Select.Option": { childOf: ["Select"] }, Option: { childOf: ["Select"] },
    "Tabs.TabPane": { childOf: ["Tabs"] }, TabPane: { childOf: ["Tabs"] },
    "Collapse.Panel": { childOf: ["Collapse"] }, Panel: { childOf: ["Collapse"] },
    "Steps.Step": { childOf: ["Steps"] }, Step: { childOf: ["Steps"] },
    "Descriptions.Item": { childOf: ["Descriptions"] },
    "Breadcrumb.Item": { childOf: ["Breadcrumb"] },
    Radio: { childOf: ["Radio.Group", "RadioGroup"] },
  };
}

export const ANTD_GUIDES = {
  Form: "فرم antd (Form و Form.Item با name و rules) state خودش را دارد. در کاشی: useForm({ initialValues, rules }) و برای هر فیلد {...form.field(\"name\")}؛ برچسب و پیام خطا روی خود فیلد (label و error) است. قواعد آماده: rules.required، rules.nationalId، rules.mobile، … تا فرم کامل منتقل نشده، فیلدهای داخلش (Input، Select، Checkbox، Switch، Radio) کاشی شده‌اند و با Form.Item کار می‌کنند.",
  "Form.Item": "همان راهنمای Form.",
  "Form.List": "آرایه‌ای از فیلدها را با state خودتان و useForm کاشی بسازید.",
  Upload: "FileUpload کاشی: accept، multiple، maxSize، maxFiles و uploader={(file, onProgress) => Promise}؛ برای فرم معمولی name بدهید. action و customRequest را به uploader ببرید.",
  "Upload.Dragger": "FileUpload کاشی (کشیدن و رها کردن دارد).",
  "Input.Search": "Input کاشی با addonEnd={<Button iconOnly aria-label=\"جستجو\" …/>} یا SearchSuggest کاشی.",
  "Input.Group": "چند فیلد کنار هم با flex؛ یا addonStart/addonEnd.",
  "Input.OTP": "OtpInput کاشی.",
  message: "اعلان در کاشی: یک بار <Toaster /> در ریشه و toast({ title, tone }).",
  notification: "اعلان در کاشی: toast({ title, description, tone }).",
  "Modal.confirm": "Dialog کاشی با tone=\"danger\" و footer دکمه‌ها؛ state باز بودن را خودتان نگه دارید.",
  "DatePicker.RangePicker": "DateRangePicker کاشی (شمسی، value: { from, to } با Date).",
  RangePicker: "DateRangePicker کاشی.",
  TimePicker: "TimePicker یا TimeInput کاشی.",
  Badge: "Badge در antd عدد روی عنصر است؛ Badge کاشی برچسب مستقل است. Avatar کاشی status دارد؛ برای شمارش Badge را کنار آیکون بگذارید.",
  Row: "چیدمان را با CSS grid بنویسید: style={{ display: \"grid\", gridTemplateColumns: \"repeat(24, 1fr)\", gap }}.",
  Col: "همان راهنمای Row.",
  Layout: "چیدمان صفحه را با CSS grid و Navbar و SideNav کاشی بسازید.",
  "Layout.Header": "Navbar کاشی.", "Layout.Sider": "SideNav کاشی.", "Layout.Content": "<main>.", "Layout.Footer": "<footer>.",
  Header: "Navbar کاشی.", Sider: "SideNav کاشی.", Content: "<main>.", Footer: "<footer>.",
  Menu: "منوی ناوبری: SideNav یا Navbar کاشی؛ منوی کشویی: DropdownMenu.",
  "Checkbox.Group": "چند Checkbox کاشی زیر یک <fieldset>، یا ChipGroup برای انتخاب چندتایی.",
  "Radio.Button": "SegmentedControl کاشی.",
  Statistic: "StatCard کاشی.",
  List: "فهرست را با <ul> یا VirtualList کاشی بسازید.",
  Timeline: "Timeline کاشی (items: { title, time, tone }).",
  Tree: "TreeView کاشی.",
  TreeSelect: "TreeSelect کاشی: treeData ← items با گره‌های { id, label, children, disabled } (title ← label و value ← id)؛ treeCheckable یا multiple ← multiple؛ showCheckedStrategy: SHOW_CHILD/SHOW_PARENT/SHOW_ALL ← checkStrategy=\"child\"/\"parent\"/\"all\"؛ showSearch ← searchable؛ onChange(value) همان است.",
  Cascader: "Cascader کاشی (options با { value, label, children } مثل antd). برای استان و شهر، options را از PROVINCES و getCities در @kashi-ui/persian بسازید.",
  Transfer: "TransferList کاشی: dataSource ← items با { key, label, description, disabled } (title ← label)؛ targetKeys ← value؛ onChange(targetKeys, direction, moveKeys) ← onChange(value, moved, direction) که direction آن \"toTarget\" یا \"toSource\" است (به‌جای right و left)؛ titles، showSearch ← searchable، render ← renderItem، oneWay پشتیبانی نمی‌شود.",
  AutoComplete: "Combobox یا SearchSuggest کاشی.",
  Mentions: "MentionInput کاشی: options={[{ id, label, description }]} یا تابع async برای جستجو از سرور، و onChange(text, mentions).",
  Image: "Lightbox یا Gallery کاشی.",
  Carousel: "Carousel کاشی.",
  Calendar: "Calendar کاشی (شمسی).",
  ColorPicker: "ColorPicker کاشی.",
  QRCode: "QRCode کاشی.",
  Popconfirm: "Dialog کاشی با tone=\"danger\".",
  FloatButton: "Button کاشی با shape=\"pill\" و جای ثابت با CSS.",
  Affix: "position: sticky در CSS.",
  Anchor: "TableOfContents کاشی: items={[{ id, label, level }]} یا container برای خواندن خودکار headingها؛ offset همان targetOffset است.",
  BackTop: "Button کاشی و window.scrollTo.",
  Watermark: "CSS background.",
  Tour: "Tour کاشی.",
  Splitter: "Splitter کاشی.",
  Flex: "<div style={{ display: \"flex\", gap }}>.",
  App: "App در antd برای message و modal با context است؛ در کاشی toast سراسری است و App لازم نیست (پس از مهاجرت همهٔ antd حذفش کنید).",
  ConfigProvider: "KashiProvider کاشی (locale و ارقام)؛ رنگ برند، گردی و فونت با createTheme از @kashi-ui/tokens. وقتی دیگر کامپوننت antd نماند خودکار تبدیل می‌شود.",
  theme: "توکن‌های antd (colorPrimary، borderRadius، fontFamily) ← createTheme({ brand, radius, fontFamily }) از @kashi-ui/tokens؛ theme.useToken ← متغیرهای CSS --k-*.",
};

/** نام پارامتر onOpenChange که با نامی در handler برخورد نکند */
function openName(text) {
  for (const n of ["open", "nextOpen", "isOpen", "opened"]) if (!new RegExp(`(^|[^\\w$.])${n}(?![\\w$])`).test(text)) return n;
  return "open_";
}
