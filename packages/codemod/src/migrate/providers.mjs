// Providerها و تم: فقط وقتی برداشته می‌شوند که در کل پروژه دیگر کامپوننتی از MUI/antd نمانده باشد
// (facts.libGone از گذر اول)، چون ConfigProvider و ThemeProvider راست‌به‌چپ و تم بقیهٔ کامپوننت‌ها را می‌دهند.
//   ThemeProvider + createTheme (MUI)  ← KashiProvider + createTheme از @kashi-ui/tokens (برند، گردی، فونت)
//   ConfigProvider direction/locale/theme.token (antd) ← همان
//   CacheProvider (rtl)، CssBaseline، StyledEngineProvider، LocalizationProvider، App ← برداشته می‌شوند
import { Unsupported, walkAll } from "./engine.mjs";
import { staticValue, exprOf, meaningfulChildren, rootIdent, literalOf, attrsOf } from "./jsx.mjs";
import { libName, shiftIndent } from "./helpers.mjs";

const MUI_DEFAULT_RADIUS = 4;
const ANTD_DEFAULT_RADIUS = 6;
const round2 = (n) => Math.round(n * 100) / 100;

/** متن createTheme کاشی از گزینه‌ها */
function kashiThemeCall(fm, opts) {
  const parts = [];
  if (opts.brand) parts.push(`brand: ${opts.brand}`);
  if (opts.radius != null) parts.push(`radius: ${opts.radius}`);
  if (opts.fontFamily) parts.push(`fontFamily: ${opts.fontFamily}`);
  return `${fm.k("createTheme", "@kashi-ui/tokens")}({ ${parts.join(", ")} })`;
}

/** مقدار یک مسیر در شیء ثابت: get(obj, ["palette","primary","main"]) */
function getPath(obj, path) {
  let n = obj;
  for (const key of path) {
    if (n?.type !== "ObjectExpression") return undefined;
    const p = n.properties.find((q) => q.type === "ObjectProperty" && !q.computed && (q.key.name ?? q.key.value) === key);
    if (!p) return undefined;
    n = p.value;
  }
  return n;
}
/** همهٔ مسیرهای برگ یک شیء ثابت */
function leafPaths(obj, prefix = []) {
  const out = [];
  for (const p of obj.properties) {
    if (p.type !== "ObjectProperty" || p.computed) { out.push([...prefix, "…"].join(".")); continue; }
    const k = p.key.name ?? p.key.value;
    if (p.value.type === "ObjectExpression") out.push(...leafPaths(p.value, [...prefix, k]));
    else out.push([...prefix, k].join("."));
  }
  return out;
}

/** تم MUI ← گزینه‌های createTheme کاشی؛ کلیدهای دیگر در گزارش */
export function muiThemeOptions(fm, obj) {
  const known = new Set(["palette.primary.main", "shape.borderRadius", "typography.fontFamily", "direction", "palette.mode"]);
  const opts = {};
  const main = getPath(obj, ["palette", "primary", "main"]);
  if (main) { if (typeof literalOf(main) !== "string") throw new Unsupported("palette.primary.main پویا"); opts.brand = JSON.stringify(literalOf(main)); }
  const r = getPath(obj, ["shape", "borderRadius"]);
  if (r) { const v = literalOf(r); if (typeof v !== "number") throw new Unsupported("shape.borderRadius پویا"); opts.radius = round2(v / MUI_DEFAULT_RADIUS); }
  const f = getPath(obj, ["typography", "fontFamily"]);
  if (f) { if (typeof literalOf(f) !== "string") throw new Unsupported("typography.fontFamily پویا"); opts.fontFamily = JSON.stringify(literalOf(f)); }
  const mode = getPath(obj, ["palette", "mode"]);
  const rest = leafPaths(obj).filter((p) => !known.has(p));
  return { opts, rest, dark: mode && literalOf(mode) === "dark" };
}
/** theme.token در antd ← گزینه‌های createTheme کاشی */
export function antdThemeOptions(fm, obj) {
  const opts = {};
  const token = getPath(obj, ["token"]);
  const c = getPath(obj, ["token", "colorPrimary"]);
  if (c) { if (typeof literalOf(c) !== "string") throw new Unsupported("token.colorPrimary پویا"); opts.brand = JSON.stringify(literalOf(c)); }
  const r = getPath(obj, ["token", "borderRadius"]);
  if (r) { const v = literalOf(r); if (typeof v !== "number") throw new Unsupported("token.borderRadius پویا"); opts.radius = round2(v / ANTD_DEFAULT_RADIUS); }
  const f = getPath(obj, ["token", "fontFamily"]);
  if (f) { if (typeof literalOf(f) !== "string") throw new Unsupported("token.fontFamily پویا"); opts.fontFamily = JSON.stringify(literalOf(f)); }
  const algo = getPath(obj, ["algorithm"]);
  const known = new Set(["token.colorPrimary", "token.borderRadius", "token.fontFamily", "algorithm", "cssVar", "hashed"]);
  const rest = leafPaths(obj).filter((p) => !known.has(p));
  return { opts, rest, dark: algo && /darkAlgorithm/.test(fm.src(algo)), token };
}

/** تعریف سطح بالای یک متغیر: const theme = … */
function topDecl(fm, name) {
  for (const s of fm.ast.program.body) {
    const d = s.type === "ExportNamedDeclaration" ? s.declaration : s;
    if (d?.type !== "VariableDeclaration") continue;
    for (const v of d.declarations) if (v.id.type === "Identifier" && v.id.name === name) return { stmt: s, decl: d, declarator: v, exported: s.type === "ExportNamedDeclaration" };
  }
  return null;
}
function countRefs(fm, name) {
  let n = 0;
  walkAll(fm.ast.program, (x, parent, key) => {
    if ((x.type === "Identifier" || x.type === "JSXIdentifier") && x.name === name) {
      if ((parent?.type === "MemberExpression" || parent?.type === "OptionalMemberExpression") && key === "property" && !parent.computed) return;
      if (parent?.type === "ObjectProperty" && key === "key" && !parent.computed) return;
      if (parent?.type === "JSXAttribute") return;
      n++;
    }
  });
  return n;
}
function consumeAll(ctx, node) {
  walkAll(node, (n) => { if ((n.type === "Identifier" || n.type === "JSXIdentifier") && ctx.fm.bindings.has(n.name)) ctx.consumes.push(n); });
}

/** متن فرزندان یک Provider برای باز کردن؛ در جای عبارت (return (…)) با یک فرزند یا <>…</> */
function unwrapText(fm, el) {
  const kids = meaningfulChildren(el);
  const inner = el.closingElement ? fm.rendered(el.openingElement.end, el.closingElement.start) : "";
  const parent = fm.parents.get(el);
  const inJsx = parent?.type === "JSXElement" || parent?.type === "JSXFragment";
  // فرزندان جای Provider می‌نشینند: یک پله بیرون
  const shift = kids.length ? fm.lineIndent(el.start).length - fm.lineIndent(kids[0].start).length : 0;
  if (inJsx) return shiftIndent(inner.trim(), shift);
  if (kids.length === 1 && kids[0].type === "JSXElement") return shiftIndent(fm.renderedNode(kids[0]), shift);
  if (!kids.length) throw new Unsupported("Provider خالی در جای عبارت");
  return `<>${inner}</>`;
}

class ProviderCtx {
  constructor(fm, el) { this.fm = fm; this.el = el; this.consumes = []; this.extra = []; this.logs = []; this.follows = []; this.after = []; }
  consumeEl(e) {
    const r = rootIdent(e.openingElement.name);
    if (r) this.consumes.push(r);
    if (e.closingElement) { const c = rootIdent(e.closingElement.name); if (c) this.consumes.push(c); }
  }
}

/** ریشهٔ برنامهٔ کاشی: KashiProvider + CSS + تم + Toaster */
function kashiRoot(fm, ctx, { locale, themeVar, children }) {
  const attrs = locale && locale !== "fa" ? ` locale="${locale}"` : "";
  const extras = [];
  if (themeVar) extras.push(`<style>{${themeVar}}</style>`);
  if (fm.facts.usedToast && !fm.facts.hasToaster) extras.push(`<${fm.k("Toaster")} />`);
  ctx.after.push(() => fm.need("@kashi-ui/css", "@kashi-ui/css", { sideEffect: true }));
  // هر افزوده روی خط خودش، با تورفتگی فرزندان
  const sep = /^\r?\n[ \t]*/.exec(children)?.[0] ?? "";
  return `<${fm.k("KashiProvider")}${attrs}>${extras.map((x) => sep + x).join("")}${children}</${fm.k("KashiProvider")}>`;
}

export function providerSpecs(lib) {
  const gone = (fm) => fm.facts.libGone === true;
  const notYet = (what) => `${what}: هنوز کامپوننت ${lib === "mui" ? "MUI" : "antd"} در پروژه مانده؛ پس از مهاجرت بقیه، دوباره اجرا کنید تا خودکار برداشته شود`;
  const specs = {};
  if (lib === "mui") {
    specs.ThemeProvider = {
      provider: true,
      convert(fm, el) {
        if (!gone(fm)) throw new Unsupported(notYet("ThemeProvider"));
        const ctx = new ProviderCtx(fm, el);
        const { map } = attrsOf(el);
        const themeAttr = map.get("theme");
        const themeExpr = exprOf(themeAttr);
        let themeVar = null;
        ctx.consumeEl(el);
        if (themeExpr?.type === "Identifier") {
          const d = topDecl(fm, themeExpr.name);
          const call = d?.declarator.init;
          if (!d || call?.type !== "CallExpression" || call.callee.type !== "Identifier" || fm.bindings.get(call.callee.name)?.imported !== "createTheme") throw new Unsupported("تم با createTheme در همین فایل ساخته نشده");
          if (d.exported || countRefs(fm, themeExpr.name) !== 2) throw new Unsupported("متغیر تم جای دیگری هم استفاده شده (export یا useTheme)");
          const obj = call.arguments[0];
          if (call.arguments.length !== 1 || obj?.type !== "ObjectExpression") throw new Unsupported("createTheme با چند آرگومان یا شیء پویا");
          const { opts, rest, dark } = muiThemeOptions(fm, obj);
          consumeAll(ctx, call);
          ctx.extra.push({ start: call.start, end: call.end, text: kashiThemeCall(fm, opts) });
          if (d.declarator.id.typeAnnotation) { consumeAll(ctx, d.declarator.id.typeAnnotation); ctx.extra.push({ start: d.declarator.id.typeAnnotation.start, end: d.declarator.id.typeAnnotation.end, text: "" }); }
          themeVar = themeExpr.name;
          if (rest.length) ctx.follows.push([el, "theme", `این کلیدهای تم MUI معادل خودکار ندارند: ${rest.join("، ")}. رنگ‌ها و اندازه‌ها را با متغیرهای --k-* یا createTheme کاشی تنظیم کنید.`, { severity: "review", comment: false }]);
          if (dark) ctx.follows.push([el, "theme", "palette.mode تیره بود: data-theme=\"dark\" را روی <html> بگذارید (تم پیش‌فرض کاشی تیره است؛ برای روشن data-theme=\"light\").", { severity: "review", comment: false }]);
          ctx.logs.push([el, "theme", `createTheme (MUI) ← createTheme کاشی ({ ${Object.keys(opts).join(", ")} })`]);
        } else if (themeExpr) throw new Unsupported("theme پویا");
        const text = kashiRoot(fm, ctx, { themeVar, children: el.closingElement ? fm.rendered(el.openingElement.end, el.closingElement.start) : "" });
        ctx.logs.push([el, "ThemeProvider", "<ThemeProvider> → <KashiProvider> (و import \"@kashi-ui/css\")"]);
        return { text, ...ctx };
      },
    };
    specs.CssVarsProvider = specs.ThemeProvider;
    specs.CacheProvider = { provider: true, convert: unwrapProvider("CacheProvider", (fm, el, ctx) => {
      const v = exprOf(attrsOf(el).map.get("value"));
      if (v?.type === "Identifier") {
        const d = topDecl(fm, v.name);
        if (d && countRefs(fm, v.name) === 2 && !d.exported && d.decl.declarations.length === 1) {
          consumeAll(ctx, d.declarator.init);
          let end = d.stmt.end;
          if (fm.code[end] === "\n") end++;
          // بین دو خط خالی بود؟ یکی‌شان هم برود
          if (fm.code[end] === "\n" && fm.code[d.stmt.start - 1] === "\n" && fm.code[d.stmt.start - 2] === "\n") end++;
          ctx.extra.push({ start: d.stmt.start, end, text: "" });
        }
      }
    }) };
    specs.StyledEngineProvider = { provider: true, convert: unwrapProvider("StyledEngineProvider") };
    specs.CssBaseline = { provider: true, convert: removeElement("CssBaseline") };
    specs.ScopedCssBaseline = { provider: true, convert: unwrapProvider("ScopedCssBaseline") };
    specs.LocalizationProvider = { provider: true, convert: unwrapProvider("LocalizationProvider", null, (fm) => fm.facts.pickersGone === true) };
  } else {
    specs.ConfigProvider = {
      provider: true,
      convert(fm, el) {
        if (!gone(fm)) throw new Unsupported(notYet("ConfigProvider"));
        const ctx = new ProviderCtx(fm, el);
        ctx.consumeEl(el);
        let locale = null, themeVar = null;
        for (const a of el.openingElement.attributes) {
          if (a.type !== "JSXAttribute") throw new Unsupported("ConfigProvider: spread");
          const n = a.name.name;
          if (n === "direction") { const v = staticValue(a); if (v !== "rtl" && v !== "ltr") throw new Unsupported("direction پویا"); if (v === "ltr") ctx.follows.push([el, "ConfigProvider", "جهت ltr بود؛ کاشی راست‌به‌چپ است مگر dir=\"ltr\" بدهید", { severity: "review", comment: false }]); continue; }
          if (n === "locale") {
            const e = exprOf(a);
            const b = e?.type === "Identifier" ? fm.bindings.get(e.name) : null;
            const src = b?.source ?? "";
            if (/fa_IR/.test(src) || /fa_IR|faIR/.test(e?.name ?? "")) locale = "fa";
            else if (/en_(US|GB)/.test(src) || /enUS|en_US/.test(e?.name ?? "")) locale = "en";
            else throw new Unsupported(`locale ${fm.src(a.value)}: کاشی فارسی و انگلیسی دارد`);
            if (b) ctx.consumes.push(e);
            continue;
          }
          if (n === "theme") {
            const e = exprOf(a);
            let obj = e, declInfo = null;
            if (e?.type === "Identifier") {
              declInfo = topDecl(fm, e.name);
              if (!declInfo || declInfo.exported || countRefs(fm, e.name) !== 2) throw new Unsupported("theme در همین فایل تعریف نشده یا جای دیگری هم استفاده شده");
              obj = declInfo.declarator.init;
            }
            if (obj?.type !== "ObjectExpression") throw new Unsupported("theme پویا");
            const { opts, rest, dark } = antdThemeOptions(fm, obj);
            consumeAll(ctx, obj);
            if (declInfo) {
              ctx.extra.push({ start: obj.start, end: obj.end, text: kashiThemeCall(fm, opts) });
              if (declInfo.declarator.id.typeAnnotation) { consumeAll(ctx, declInfo.declarator.id.typeAnnotation); ctx.extra.push({ start: declInfo.declarator.id.typeAnnotation.start, end: declInfo.declarator.id.typeAnnotation.end, text: "" }); }
              themeVar = e.name;
            } else {
              themeVar = kashiThemeCall(fm, opts);
            }
            if (rest.length) ctx.follows.push([el, "theme", `این توکن‌های antd معادل خودکار ندارند: ${rest.join("، ")}. با متغیرهای --k-* تنظیم کنید.`, { severity: "review", comment: false }]);
            if (dark) ctx.follows.push([el, "theme", "darkAlgorithm: data-theme=\"dark\" را روی <html> بگذارید.", { severity: "review", comment: false }]);
            ctx.logs.push([el, "theme", `theme.token (antd) ← createTheme کاشی ({ ${Object.keys(opts).join(", ")} })`]);
            continue;
          }
          if (["componentSize", "prefixCls", "iconPrefixCls", "getPopupContainer", "virtual", "wave", "csp", "autoInsertSpaceInButton", "button", "input", "space"].includes(n)) continue;
          throw new Unsupported(`ConfigProvider prop «${n}»`);
        }
        const inner = el.closingElement ? fm.rendered(el.openingElement.end, el.closingElement.start) : "";
        // تم درون‌خطی هم مستقیم: <style>{createTheme(...)}</style>
        const finalText = kashiRoot(fm, ctx, { locale, themeVar, children: inner });
        ctx.logs.push([el, "ConfigProvider", `<ConfigProvider> → <KashiProvider${locale && locale !== "fa" ? ` locale="${locale}"` : ""}> (و import "@kashi-ui/css")`]);
        return { text: finalText, ...ctx };
      },
    };
    specs.App = { provider: true, convert: unwrapProvider("App") };
    specs.StyleProvider = { provider: true, convert: unwrapProvider("StyleProvider") };
  }
  return specs;
}

function unwrapProvider(name, extraFn, cond) {
  return (fm, el) => {
    if (cond ? !cond(fm) : fm.facts.libGone !== true) throw new Unsupported(`${name}: هنوز کامپوننت کتابخانه در پروژه مانده؛ پس از مهاجرت بقیه دوباره اجرا کنید`);
    const ctx = new ProviderCtx(fm, el);
    ctx.consumeEl(el);
    for (const a of el.openingElement.attributes) if (a.type === "JSXAttribute" && a.value) consumeAll(ctx, a.value);
    extraFn?.(fm, el, ctx);
    ctx.logs.push([el, name, `<${name}> برداشته شد`]);
    return { text: unwrapText(fm, el), ...ctx };
  };
}
function removeElement(name) {
  return (fm, el) => {
    if (fm.facts.libGone !== true) throw new Unsupported(`${name}: هنوز کامپوننت MUI در پروژه مانده`);
    const parent = fm.parents.get(el);
    if (parent?.type !== "JSXElement" && parent?.type !== "JSXFragment") throw new Unsupported(`${name} در جای عبارت`);
    const ctx = new ProviderCtx(fm, el);
    ctx.consumeEl(el);
    // خط خالی نماند
    let start = el.start, end = el.end;
    const lineStart = fm.code.lastIndexOf("\n", start - 1) + 1;
    if (/^[ \t]*$/.test(fm.code.slice(lineStart, start)) && fm.code[end] === "\n") { start = lineStart; end++; }
    ctx.range = { start, end };
    ctx.logs.push([el, name, `<${name}> برداشته شد (CSS پایهٔ کاشی)`]);
    return { text: "", ...ctx };
  };
}

// ---------- message و notification در antd ← toast ----------
const TONES = { success: "success", error: "error", warning: "warning", info: "info", warn: "warning" };
/** message.success("…", 3) و notification.error({ message, description }) ← toast({ title, tone, duration }) */
export function convertToastCalls(fm) {
  let count = 0;
  for (const call of fm.calls) {
    const c = call.callee;
    if (c.type !== "MemberExpression" || c.computed || c.object.type !== "Identifier") continue;
    const b = fm.bindings.get(c.object.name);
    if (!b || (b.imported !== "message" && b.imported !== "notification") || b.shadowed) continue;
    const kind = b.imported, method = c.property.name;
    const parent = fm.parents.get(call);
    const fail = (why) => fm.todo(call, kind, `${kind}.${method}: ${why}. ${kind === "message" ? "toast({ title, tone })" : "toast({ title, description, tone })"} کاشی را دستی بگذارید.`);
    if (parent?.type !== "ExpressionStatement" && !(parent?.type === "ArrowFunctionExpression" && parent.body === call)) { fail("مقدار برگشتی استفاده شده"); continue; }
    const tone = method === "open" ? null : TONES[method];
    if (method !== "open" && !tone) { fail(`متد ${method} معادل ندارد`); continue; }
    const args = call.arguments;
    const r = (n) => fm.renderedNode(n);
    let fields = [];
    let ok = true;
    if (kind === "message" && args[0] && args[0].type !== "ObjectExpression") {
      if (args.length > 2) { fail("onClose"); continue; }
      fields.push(`title: ${r(args[0])}`);
      if (tone) fields.push(`tone: "${tone}"`);
      if (args[1]) { const d = literalOf(args[1]); fields.push(`duration: ${typeof d === "number" ? (d === 0 ? "Infinity" : d * 1000) : `(${r(args[1])}) * 1000`}`); }
    } else if (args.length === 1 && args[0].type === "ObjectExpression") {
      for (const p of args[0].properties) {
        if (p.type !== "ObjectProperty" || p.computed) { ok = false; break; }
        const k = p.key.name ?? p.key.value;
        const v = r(p.value);
        if ((kind === "message" && k === "content") || (kind === "notification" && k === "message")) fields.push(`title: ${v}`);
        else if (k === "description" && kind === "notification") fields.push(`description: ${v}`);
        else if (k === "duration") { const d = literalOf(p.value); fields.push(`duration: ${typeof d === "number" ? (d === 0 ? "Infinity" : d * 1000) : d === null ? "Infinity" : `(${v}) * 1000`}`); }
        else if (k === "key") fields.push(`id: ${v}`);
        else if (k === "type" && method === "open") { const t = TONES[literalOf(p.value)]; if (!t) { ok = false; break; } fields.push(`tone: "${t}"`); }
        else if (k === "placement" || k === "className" || k === "style") continue;
        else { ok = false; break; }
      }
      if (tone) fields.push(`tone: "${tone}"`);
    } else ok = false;
    if (!ok || !fields.some((f) => f.startsWith("title:"))) { fail("آرگومان‌ها ساده نیستند"); continue; }
    const tx = fm.tx();
    tx.replace(call.start, call.end, `${fm.k("toast")}({ ${fields.join(", ")} })`);
    tx.consume(c.object);
    tx.log(call, kind, `${kind}.${method}() → toast()`);
    tx.commit();
    count++;
  }
  return count;
}
