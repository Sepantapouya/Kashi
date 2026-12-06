// DatePicker (MUI X و antd، میلادی یا جلالی با dayjs/moment) ← DatePicker شمسی کاشی.
// DatePicker کاشی با Date کار می‌کند؛ اگر کد با dayjs یا moment است، مرز را با .toDate() و dayjs(date) می‌سازیم
// تا بقیهٔ کد (state، اعتبارسنجی، ارسال به سرور) همان نوع قبلی را ببیند.
import { Unsupported } from "./engine.mjs";
import { DOM_PASS, adaptHandler, staticValue, exprOf, literalOf, buildElement } from "./jsx.mjs";
import { asElement, libName, mapTo, dropNote, fail } from "./helpers.mjs";

/** نوع مقدار تاریخ در این فایل: "date" | "dayjs" | "moment" و نام محلی سازنده */
export function dateLib(fm, lib) {
  // فقط import مقدار پیش‌فرض یا namespace سازنده است (import type { Dayjs } نه)
  const isCtor = ({ spec, decl }) => decl.importKind !== "type" && spec.importKind !== "type" && (spec.type === "ImportDefaultSpecifier" || spec.type === "ImportNamespaceSpecifier");
  let typeOnly = null;
  for (const [local, info] of fm.otherImports) {
    const { source } = info;
    if (!isCtor(info)) {
      if (/^(dayjs|jalaliday|dayjs\/esm)$/.test(source)) typeOnly ??= { kind: "dayjs", local: null, source: "dayjs" };
      else if (/^(moment-jalaali|jalali-moment|moment)$/.test(source)) typeOnly ??= { kind: "moment", local: null, source };
      continue;
    }
    if (source === "dayjs" || source === "jalaliday" || source === "dayjs/esm") return { kind: "dayjs", local, source: "dayjs" };
    if (source === "moment-jalaali" || source === "jalali-moment" || source === "moment") return { kind: "moment", local, source };
  }
  if (typeOnly) return typeOnly; // سازنده با import پیش‌فرض تازه اضافه می‌شود
  for (const b of fm.bindings.values()) {
    if (/AdapterDateFns/.test(b.imported) || /AdapterDateFns/.test(b.source)) return { kind: "date" };
    if (/AdapterDayjs/.test(b.imported) || /AdapterDayjs/.test(b.source)) return { kind: "dayjs", local: null, source: "dayjs" };
    if (/AdapterMoment/.test(b.imported) || /AdapterMoment/.test(b.source)) return { kind: "moment", local: null, source: /Jalaali/.test(b.imported + b.source) ? "moment-jalaali" : "moment" };
  }
  for (const [, { source }] of fm.otherImports) if (/^date-fns(-jalali)?(\/|$)/.test(source)) return { kind: "date" };
  const f = fm.facts;
  if (lib === "mui" && f.muiDateAdapter) return { kind: f.muiDateAdapter.kind, local: null, source: f.muiDateAdapter.source };
  if (lib === "antd" && f.antdMajor) return f.antdMajor >= 5 ? { kind: "dayjs", local: null, source: "dayjs" } : { kind: "moment", local: null, source: "moment" };
  return null;
}

export function datePickerSpec(lib) {
  return {
    convert(fm, el, opts) {
      const dl = dateLib(fm, lib);
      const usesValues = ["value", "defaultValue", "onChange", "minDate", "maxDate", "shouldDisableDate", "disabledDate"].some((n) => el.openingElement.attributes.some((a) => a.type === "JSXAttribute" && a.name.name === n));
      if (usesValues && !dl) throw new Unsupported("نوع مقدار تاریخ (Date، dayjs یا moment) در این فایل معلوم نیست؛ DatePicker کاشی Date می‌گیرد و می‌دهد");
      const ctor = () => {
        if (dl.kind === "date") return null;
        if (dl.local) return dl.local;
        const n = dl.kind === "dayjs" ? "dayjs" : "moment";
        return fm.k(n, dl.source, { default: true, local: n });
      };
      const toDate = (ctx, a) => {
        const t = ctx.exprText(a);
        if (!dl || dl.kind === "date") return `{${t}}`;
        return `{${/^[\w$.]+$/.test(t) ? t : `(${t})`}?.toDate() ?? ${a.name.name === "value" || a.name.name === "defaultValue" ? "null" : "undefined"}}`;
      };
      const fromDate = (v) => (!dl || dl.kind === "date" ? v : `${v} ? ${ctor()}(${v}) : null`);
      const spec = {
        to: "DatePicker",
        pass: (n) => DOM_PASS(n) || ["label", "name", "disabled", "readOnly", "placeholder", "required", "id", "autoFocus"].includes(n),
        props: {
          value: (ctx, a) => ctx.set("value", toDate(ctx, a)),
          defaultValue: (ctx, a) => ctx.set("defaultValue", toDate(ctx, a)),
          minDate: (ctx, a) => ctx.set("min", toDate(ctx, a)),
          maxDate: (ctx, a) => ctx.set("max", toDate(ctx, a)),
          disableFuture: (ctx, a) => { if (staticValue(a) !== false) ctx.set("max", staticValue(a) === true ? "{new Date()}" : `{${ctx.exprText(a)} ? new Date() : undefined}`); },
          disablePast: (ctx, a) => { if (staticValue(a) !== false) ctx.set("min", staticValue(a) === true ? "{new Date()}" : `{${ctx.exprText(a)} ? new Date() : undefined}`); },
          shouldDisableDate: (ctx, a) => ctx.expr("isDateDisabled", adaptHandler(ctx, a, { kashiParams: ["date"], rebuild: [fromDate("date")], label: "shouldDisableDate" })),
          disabledDate: (ctx, a) => ctx.expr("isDateDisabled", adaptHandler(ctx, a, { kashiParams: ["date"], rebuild: [fromDate("date")], label: "disabledDate" })),
          onChange: (ctx, a) => {
            let rebuild;
            if (lib === "antd") {
              const fmt = ctx.state.format ?? (dl?.kind === "moment" ? "YYYY-MM-DD" : "YYYY-MM-DD");
              rebuild = [fromDate("date"), dl.kind === "date" ? null : `date ? ${ctor()}(date).format(${JSON.stringify(fmt)}) : ""`];
            } else rebuild = [fromDate("date"), null];
            ctx.expr("onChange", adaptHandler(ctx, a, { kashiParams: ["date"], rebuild, label: "onChange" }));
          },
          format: (ctx, a) => { const v = staticValue(a); if (typeof v !== "string") ctx.fail("format پویا"); ctx.state.format = v; ctx.note("قالب نمایش در کاشی شمسی yyyy/mm/dd است"); },
          // MUI X
          slotProps: (ctx, a) => textFieldSlot(ctx, a),
          renderInput: (ctx, a) => renderInput(ctx, a),
          views: (ctx, a) => { const e = exprOf(a); if (!(e?.type === "ArrayExpression" && e.elements.every((x) => ["year", "month", "day"].includes(literalOf(x))) && e.elements.some((x) => literalOf(x) === "day"))) ctx.fail("views بدون روز: از MonthPicker کاشی استفاده کنید"); },
          openTo: null, closeOnSelect: null, reduceAnimations: null, showDaysOutsideCurrentMonth: null, desktopModeMediaQuery: null, localeText: null, timezone: fail("timezone"),
          inputFormat: (ctx, a) => ctx.note("قالب نمایش در کاشی شمسی yyyy/mm/dd است"),
          // antd
          size: mapTo("size", { small: "sm", middle: null, large: "lg" }),
          allowClear: dropNote("پاک کردن در DatePicker کاشی با پاک کردن متن فیلد است"),
          status: (ctx, a) => { const v = staticValue(a); if (v === "error") ctx.set("error", "{true}"); else if (v !== "" && v !== undefined) ctx.fail(`status="${v}"`); },
          picker: (ctx, a) => { if (staticValue(a) !== "date") ctx.fail(`picker="${staticValue(a)}": از MonthPicker یا TimePicker کاشی استفاده کنید`); },
          bordered: null, variant: null, placement: null, getPopupContainer: null, popupClassName: null, suffixIcon: null, locale: dropNote("تقویم کاشی شمسی است؛ locale لازم نیست"),
          inputReadOnly: null, showToday: null, showNow: null, needConfirm: null,
          showTime: fail("showTime: تاریخ و ساعت را با DatePicker و TimeInput کاشی کنار هم بسازید"),
          onOk: fail("onOk"), panelRender: fail("panelRender"), dateRender: fail("dateRender"), cellRender: fail("cellRender"), presets: fail("presets"),
        },
        finalize(ctx) {
          ctx.note("تقویم شمسی");
          if (ctx.state.slotHelper) for (const [k, v] of ctx.state.slotHelper) ctx.set(k, v);
        },
      };
      // format باید پیش از onChange خوانده شود
      const fmtAttr = el.openingElement.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === "format");
      const b = buildElement(fm, el, { ...spec, props: { ...spec.props, onChange: (ctx, a) => { if (fmtAttr && staticValue(fmtAttr) !== undefined) ctx.state.format = staticValue(fmtAttr); return spec.props.onChange(ctx, a); } } }, opts);
      return b;
    },
  };
}

/** slotProps={{ textField: { helperText, error, fullWidth, size, required } }} */
function textFieldSlot(ctx, a) {
  const e = exprOf(a);
  if (e?.type !== "ObjectExpression") ctx.fail("slotProps پویا");
  ctx.state.slotHelper ??= [];
  for (const p of e.properties) {
    const k = p.key?.name ?? p.key?.value;
    if (k !== "textField" || p.value.type !== "ObjectExpression") ctx.fail(`slotProps.${k}`);
    let helper = null, error = null;
    for (const q of p.value.properties) {
      const kk = q.key?.name ?? q.key?.value;
      const t = ctx.fm.renderedNode(q.value);
      if (kk === "helperText") helper = t;
      else if (kk === "error") error = t;
      else if (kk === "required" || kk === "placeholder" || kk === "name") ctx.state.slotHelper.push([kk, `{${t}}`]);
      else if (kk === "fullWidth" || kk === "size" || kk === "variant") continue;
      else ctx.fail(`slotProps.textField.${kk}`);
    }
    if (helper && error) { ctx.state.slotHelper.push(["error", `{${error} ? ${helper} : undefined}`], ["hint", `{${error} ? undefined : ${helper}}`]); }
    else if (helper) ctx.state.slotHelper.push(["hint", `{${helper}}`]);
    else if (error) ctx.state.slotHelper.push(["error", `{${error}}`]);
  }
}

/** renderInput={(params) => <TextField {...params} label="…" helperText="…" />} (MUI X v5) */
function renderInput(ctx, a) {
  const fn = exprOf(a);
  const body = fn?.type === "ArrowFunctionExpression" ? asElement(fn.body) : null;
  if (!body || libName(ctx.fm, body) !== "TextField") ctx.fail("renderInput سفارشی");
  for (const p of body.openingElement.attributes) {
    if (p.type === "JSXSpreadAttribute") { if (fn.params[0]?.name !== p.argument.name) ctx.fail("renderInput: spread دیگر"); continue; }
    const n = p.name.name;
    if (n === "label" || n === "placeholder" || n === "name" || n === "required") ctx.keep(p);
    else if (n === "helperText") ctx.rename(p, "hint");
    else if (n === "fullWidth" || n === "size" || n === "variant") continue;
    else ctx.fail(`renderInput: TextField ${n}`);
  }
  ctx.consumeEl(body);
}
