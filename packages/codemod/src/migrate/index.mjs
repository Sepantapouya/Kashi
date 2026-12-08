// مهاجرت یک فایل از MUI یا Ant Design به کاشی
import { FileMigration, Unsupported, walkAll, TODO_TAG } from "./engine.mjs";
import { buildElement, commitBuilt, jsxName } from "./jsx.mjs";
import { libName } from "./helpers.mjs";
import { sxToStyle } from "./sx.mjs";
import { muiMatch, antdMatch } from "./sources.mjs";
import { muiSpecs, MUI_GUIDES, muiIconSpec } from "./mui.mjs";
import { antdSpecs, ANTD_GUIDES } from "./antd.mjs";
import { providerSpecs, convertToastCalls } from "./providers.mjs";

const EXTRA_MUI = /^(@emotion\/(react|cache|styled)|stylis|stylis-plugin-rtl|@mui\/stylis-plugin-rtl)$/;

export const LIBRARIES = {
  mui: {
    label: "MUI",
    quick: /@mui\/|@material-ui\//,
    match: { test: (s) => muiMatch.test(s) || EXTRA_MUI.test(s), defaultName: muiMatch.defaultName },
    specs: () => ({ ...muiSpecs(sxToStyle), ...providerSpecs("mui") }),
    guides: MUI_GUIDES,
    packages: /^(@mui\/|@material-ui\/|@emotion\/(react|styled|cache)$|stylis-plugin-rtl$|@mui\/stylis-plugin-rtl$)/,
    types: { SelectChangeEvent: "ChangeEvent<HTMLSelectElement>" },
  },
  antd: {
    label: "Ant Design",
    quick: /["']antd(\/[^"']*)?["']|@ant-design\//,
    match: antdMatch,
    specs: () => ({ ...antdSpecs(), ...providerSpecs("antd") }),
    guides: ANTD_GUIDES,
    packages: /^(antd|@ant-design\/(cssinjs|pro-components|compatible))$/,
    types: { CheckboxChangeEvent: "ChangeEvent<HTMLInputElement>" },
  },
};

/** نام‌هایی که «Provider/زیرساخت»اند و برای «هنوز کامپوننت مانده؟» شمرده نمی‌شوند */
const INFRA = {
  mui: /^(ThemeProvider|CssVarsProvider|createTheme|CssBaseline|ScopedCssBaseline|CacheProvider|createCache|prefixer|rtlPlugin|default|StyledEngineProvider|LocalizationProvider|Adapter\w+|faIR|fa_IR)$/,
  antd: /^(ConfigProvider|App|StyleProvider|default|theme|fa_IR|faIR|locale)$/,
};
const ICONS = { mui: /^@mui\/icons-material|^@material-ui\/icons/, antd: /^@ant-design\/icons/ };

/** راهنمای ارجاع‌هایی که JSX نیستند */
const VALUE_GUIDES = {
  styled: "styled() را به CSS (فایل .css یا CSS Modules) با توکن‌های --k-* ببرید؛ کامپوننت پایه را با معادل کاشی عوض کنید.",
  makeStyles: "JSS (@mui/styles) را به CSS با توکن‌های --k-* ببرید.",
  withStyles: "JSS (@mui/styles) را به CSS با توکن‌های --k-* ببرید.",
  createStyles: "JSS را به CSS ببرید.",
  useTheme: "مقدارهای تم را از متغیرهای CSS بخوانید: var(--k-brand-500)، var(--k-space-4)، …",
  useMediaQuery: "window.matchMedia یا media query در CSS؛ نقطه‌های شکست کاشی در breakpoint از @kashi-ui/tokens.",
  alpha: "color-mix(in oklab, var(--k-brand-500) 20%, transparent)",
  darken: "color-mix(in oklab, … , black)", lighten: "color-mix(in oklab, … , white)",
  keyframes: "@keyframes در CSS.",
  css: "CSS معمولی با توکن‌های --k-*.",
  Global: "استایل سراسری در فایل CSS.",
  GlobalStyles: "استایل سراسری در فایل CSS.",
  SxProps: "نوع style: CSSProperties از react.",
  Theme: "تم کاشی متغیر CSS است، نه شیء JS.",
  useToken: "theme.useToken ← متغیرهای CSS ‏--k-*.",
  "Form.useForm": ANTD_GUIDES.Form,
  "Modal.confirm": ANTD_GUIDES["Modal.confirm"],
  "App.useApp": ANTD_GUIDES.App,
};

const STALE_LINE = /^[ \t]*(?:\/\/ TODO\(kashi-migrate\): (.*)|\{\/\* TODO\(kashi-migrate\): (.*) \*\/\})[ \t]*$/;
const STALE_TEXT = /^<[^>]+> (?:تبدیل نشد|معادل خودکار ندارد|بیرون از )|خودکار تبدیل نشد|دوباره تعریف شده؛ دست نزدیم/;
/** خط‌های TODO که خود ابزار برای «تبدیل نشد» نوشته است */
export function stripStaleTodos(code) {
  if (!code.includes("TODO(kashi-migrate)")) return code;
  return code.split(/(?<=\n)/).filter((l) => {
    const m = STALE_LINE.exec(l.replace(/\r?\n$/, ""));
    return !(m && STALE_TEXT.test(m[1] ?? m[2]));
  }).join("");
}

/**
 * مهاجرت یک فایل.
 * @param {string} code
 * @param {string} filename
 * @param {{ from: "mui"|"antd", facts?: object }} options
 * @returns {{ code, changes, manual, stats, removedImports, error? }}
 */
export function migrateSource(code, filename, options = {}) {
  const r = migrateFile(code, filename, options);
  // TODOهای باقی‌مانده از اجرای قبلی (مثل caption جدول) هم در گزارش بمانند
  if (r.code.includes(TODO_TAG)) {
    const known = new Set(r.manual.map((m) => m.message));
    const lines = r.code.split("\n");
    // مورد دارای کامنت: خط دقیق = خط زیر کامنت (عنصرهای درون عنصر بازنویسی‌شده جای تقریبی دارند)
    for (const m of r.manual) {
      const hits = [];
      lines.forEach((l, i) => { if (l.includes(`${TODO_TAG}: ${m.message}`)) hits.push(i); });
      if (!hits.length) continue;
      const i = hits.find((h) => h >= m.line - 1) ?? hits[hits.length - 1];
      m.line = i + 2;
      m.column = (/^\s*/.exec(lines[i + 1] ?? "")[0].length) + 1;
    }
    lines.forEach((l, i) => {
      const m = /TODO\(kashi-migrate\): (.*?)(?: \*\/\})?\s*$/.exec(l);
      if (m && !known.has(m[1])) r.manual.push({ line: i + 2, column: (/^\s*/.exec(lines[i + 1] ?? "")[0].length) + 1, rule: "TODO", message: m[1], severity: "todo" });
    });
    r.manual.sort((a, b) => a.line - b.line);
  }
  return r;
}

function migrateFile(code, filename, { from, facts = {} } = {}) {
  const lib = LIBRARIES[from];
  if (!lib) throw new Error(`--from باید mui یا antd باشد، نه «${from}»`);
  // TODOهای «تبدیل نشد» اجرای قبلی برداشته می‌شوند؛ اگر هنوز درست باشند دوباره نوشته می‌شوند (اجرای دوباره = یک بار)
  code = stripStaleTodos(code);
  const empty = { code, changes: [], manual: [], stats: { total: 0, converted: 0 }, removedImports: [], libraryRefs: [] };
  if (!lib.quick.test(code)) return empty;
  let fm;
  try {
    fm = new FileMigration(code, filename, { match: lib.match, facts, from });
  } catch (e) {
    return { ...empty, error: `فایل خوانده نشد: ${e.message}` };
  }
  if (fm.parseErrors.length) return { ...empty, error: `خطای نحوی در خط ${fm.parseErrors[0].loc?.line ?? "?"}: ${fm.parseErrors[0].message}؛ فایل دست نخورد` };
  if (!fm.bindings.size) return empty;

  // فراخوانی‌ها و نوع‌ها پیش از JSX: عنصر بیرونی متن تبدیل‌شدهٔ درونش را با rendered() برمی‌دارد
  if (from === "antd") convertToastCalls(fm);
  convertTypes(fm, lib);

  const specs = lib.specs();
  const guides = lib.guides;
  for (const el of fm.elements) {
    const name = libName(fm, el);
    if (!name) continue;
    const root = el.openingElement.name;
    const b = fm.bindings.get((root.type === "JSXMemberExpression" ? rootOf(root) : root).name);
    if (fm.covered(el)) continue;
    if (ICONS[from].test(b.source)) {
      // آیکون با معادل یکسان در @kashi-ui/icons؛ بقیه جدا گزارش می‌شوند
      const spec = from === "mui" && !b.shadowed ? muiIconSpec(b.imported) : null;
      if (!spec) continue;
      try {
        const built = buildElement(fm, el, spec, { rule: "icon", sxToStyle });
        commitBuilt(fm, el, built);
      } catch (e) { if (!(e instanceof Unsupported)) throw e; }
      continue;
    }
    if (b.shadowed) { fm.report(el, name, `نام «${b.local}» در این فایل دوباره تعریف شده؛ دست نزدیم`); continue; }
    const s = specs[name];
    if (!s) {
      const g = guides[name] ?? guides[name.split(".")[0]];
      fm.todo(el, name, `<${name}> معادل خودکار ندارد.${g ? ` ${g}` : ""}`, g ? { guide: g } : {});
      continue;
    }
    if (s.childOf) {
      if (hasLibAncestor(fm, el, s.childOf)) continue;
      fm.todo(el, name, `<${name}> بیرون از ${s.childOf.join(" یا ")}؛ دستی تبدیل کنید`);
      continue;
    }
    if (s.defer?.(fm, el)) continue;
    try {
      const opts = { rule: name, sxToStyle };
      const built = s.convert ? s.convert(fm, el, opts) : buildElement(fm, el, s.spec ?? s, opts);
      if (s.provider) commitProvider(fm, el, built);
      else commitBuilt(fm, el, built);
      for (const f of built.after ?? []) f();
    } catch (e) {
      if (!(e instanceof Unsupported)) throw e;
      const g = guides[name];
      fm.todo(el, name, `<${name}> تبدیل نشد: ${e.message}`, g ? { guide: g } : {});
    }
  }
  removeDroppedSxVars(fm);
  reportLeftovers(fm, from);
  scanClassNames(fm, from);

  const { code: out, removedImports } = fm.finish();
  // آمار: هر ارجاع (به‌جز تگ بسته) یک کاربرد است
  let total = 0, converted = 0;
  const libraryRefs = [];
  for (const b of fm.bindings.values()) {
    if (ICONS[from].test(b.source)) continue;
    for (const r of b.refs) {
      if (fm.parents.get(r)?.type === "JSXClosingElement") continue;
      if (b.virtual && false) continue;
      total++;
      const done = b.consumed.has(r);
      if (done) converted++;
      else libraryRefs.push({ name: b.imported, infra: INFRA[from].test(b.imported.split(".")[0]) || INFRA[from].test(b.imported), picker: /x-date-pickers|@mui\/lab\/(DatePicker|LocalizationProvider)/.test(b.source), source: b.source, line: fm.pos(r.start).line });
    }
  }
  const icons = [...fm.bindings.values()].filter((b) => ICONS[from].test(b.source) && !(b.refs.length && b.refs.every((r) => b.consumed.has(r)))).map((b) => b.source);
  if (icons.length) fm.report(fm.ast.program.body.find((d) => d.type === "ImportDeclaration" && ICONS[from].test(d.source.value)), "icons", `${icons.length} آیکون از ${from === "mui" ? "@mui/icons-material (که به @mui/material و emotion وابسته است)" : "@ant-design/icons"}؛ می‌توانید با @kashi-ui/icons عوض کنید`, { severity: "review" });
  return { code: out, changes: fm.changes, manual: fm.manual.sort((a, b) => a.line - b.line), stats: { total, converted }, removedImports, libraryRefs, iconImports: icons.length };
}

/** const fieldStyles = {…} که همهٔ ارجاع‌هایش sx کنار‌رفته بودند: خودش هم برود تا متغیر بی‌استفاده نماند */
function removeDroppedSxVars(fm) {
  for (const [name, d] of fm.sxVarDrops ?? []) {
    let refs = 0;
    walkAll(fm.ast.program, (n, parent, key) => {
      if (n.type !== "Identifier" || n.name !== name) return;
      if (parent?.type === "VariableDeclarator" && key === "id") return;
      if ((parent?.type === "MemberExpression" || parent?.type === "OptionalMemberExpression") && key === "property" && !parent.computed) return;
      if (parent?.type === "ObjectProperty" && key === "key" && !parent.computed && !parent.shorthand) return;
      refs++;
    });
    const keys = d.keys ? `${d.keys.map((k) => `«${k}»`).join("، ")}` : "";
    const msg = `sx={${name}} در ${d.n.toLocaleString("fa-IR")} جا کنار رفت${keys ? ` (${keys})` : ""}: ظاهر داخلی MUI است و کاشی رنگ و گوشه را از تم خودش (createTheme) می‌گیرد`;
    if (d.keys) fm.report(d.decl, "sx", msg, { severity: "review" });
    if (refs !== d.n) continue;
    try {
      const e = fm.removeStatementEdit(d.decl);
      fm.tx().replace(e.start, e.end, "").log(d.decl, "sx", `const ${name} برداشته شد: دیگر استفاده نمی‌شود`).commit();
    } catch (e) { if (!(e instanceof Unsupported)) throw e; }
  }
}

function rootOf(n) { while (n.type === "JSXMemberExpression") n = n.object; return n; }
function hasLibAncestor(fm, el, names) {
  let p = fm.parents.get(el);
  while (p) {
    if (p.type === "JSXElement") {
      const n = libName(fm, p);
      if (n) return names.includes(n) || names.some((x) => n.endsWith(`.${x}`));
    }
    p = fm.parents.get(p);
  }
  return false;
}

function commitProvider(fm, el, built) {
  const tx = fm.tx();
  const range = built.range ?? el;
  tx.replace(range.start, range.end, built.text);
  for (const e of built.extra) tx.replace(e.start, e.end, e.text);
  for (const n of built.consumes) tx.consume(n);
  for (const l of built.logs) tx.log(...l);
  for (const f of built.follows) tx.follow(...f);
  tx.commit();
}

/** SelectChangeEvent ← ChangeEvent<HTMLSelectElement> و مانند آن */
function convertTypes(fm, lib) {
  walkAll(fm.ast.program, (n) => {
    if (n.type !== "TSTypeReference" || n.typeName.type !== "Identifier") return;
    const b = fm.bindings.get(n.typeName.name);
    if (!b || b.shadowed) return;
    const target = lib.types[b.imported];
    if (!target) return;
    const [name, rest] = [target.split("<")[0], target.slice(target.indexOf("<"))];
    try {
      const tx = fm.tx();
      tx.replace(n.start, n.end, `${fm.k(name, "react", { type: true })}${rest}`);
      tx.consume(n.typeName);
      tx.log(n, "types", `${b.imported} → ${target}`);
      tx.commit();
    } catch (e) { if (!(e instanceof Unsupported)) throw e; }
  });
}

/** ارجاع‌های تبدیل‌نشده که JSX نیستند (styled، makeStyles، useTheme، نوع‌ها، …) */
function reportLeftovers(fm, from) {
  const seen = new Set();
  for (const b of fm.bindings.values()) {
    if (ICONS[from].test(b.source) || b.shadowed) continue;
    for (const r of b.refs) {
      if (b.consumed.has(r)) continue;
      const p = fm.parents.get(r);
      if (p?.type === "JSXOpeningElement" || p?.type === "JSXClosingElement" || p?.type === "JSXMemberExpression") continue;
      if (b.virtual && r === b.virtual.init) continue;
      const isType = p?.type === "TSTypeReference" || p?.type === "TSQualifiedName" || p?.type === "TSTypeQuery" || p?.type === "TSExpressionWithTypeArguments";
      // نام عضو: theme.useToken، Form.useForm
      const member = p?.type === "MemberExpression" && p.object === r && !p.computed ? `${b.imported}.${p.property.name}` : null;
      const key = member ?? b.imported;
      const guide = VALUE_GUIDES[key] ?? VALUE_GUIDES[member?.split(".")[1]] ?? VALUE_GUIDES[b.imported] ?? null;
      const line = fm.pos(r.start).line;
      const id = `${line}:${key}`;
      if (seen.has(id)) continue;
      seen.add(id);
      if (INFRA[from].test(b.imported) && !isType && fm.facts.libGone !== true) continue; // providerها جدا گزارش شده‌اند
      const msg = isType
        ? `نوع ${key} از ${b.source}${guide ? `: ${guide}` : ""}`
        : `${key} (${b.source}) خودکار تبدیل نشد.${guide ? ` ${guide}` : ""}`;
      const statementy = !isType && (key === "styled" || /^(makeStyles|withStyles|useTheme|useMediaQuery|createStyles)$/.test(b.imported) || member);
      if (statementy) fm.todo(r, key, msg, { guide });
      else fm.report(r, key, msg, { severity: isType ? "review" : "todo", guide });
    }
  }
}

/** className="MuiButton-root" یا "ant-btn": به CSS کتابخانه وابسته است */
function scanClassNames(fm, from) {
  const re = from === "mui" ? /\bMui[A-Z]\w*(-\w+)?/ : /\bant-[a-z][\w-]*/;
  walkAll(fm.ast.program, (n, parent) => {
    if (n.type !== "StringLiteral" && n.type !== "TemplateElement") return;
    const v = n.type === "StringLiteral" ? n.value : n.value.raw;
    const m = re.exec(v);
    if (!m) return;
    const attrName = parent?.type === "JSXAttribute" ? parent.name.name : null;
    if (n.type === "StringLiteral" && parent?.type === "ImportDeclaration") return;
    // در بازه‌ای که کامل برداشته شد (مثل const fieldStyles)؛ className درون عنصر بازنویسی‌شده هنوز گزارش می‌شود
    if (fm.edits.some((e) => e.text === "" && e.start <= n.start && e.end >= n.end)) return;
    fm.report(n, "className", `کلاس «${m[0]}» به CSS ${from === "mui" ? "MUI" : "antd"} وابسته است${attrName ? ` (${attrName})` : ""}؛ پس از مهاجرت بی‌اثر می‌شود. کلاس کاشی (k-*) یا متغیر --k-* بگذارید.`, { severity: "review" });
  });
}

export { Unsupported };
