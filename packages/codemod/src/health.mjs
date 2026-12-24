// گزارش سلامت پروژه: چه کامپوننت‌هایی از کاشی استفاده شده، چه چیزی منسوخ یا عقب است و قدم بعدی چیست.
// همه‌چیز روی همین کامپیوتر خوانده می‌شود: نه اتصال اینترنت، نه حساب کاربری و نه نوشتن در پروژه.
// «آخرین نسخه» همان نسخهٔ خود این دستور است؛ npx @kashi-ui/codemod@latest همیشه تازه‌ترین را می‌آورد.
import { readFileSync, existsSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { parseSource, walk } from "./ast.mjs";
import { presets, applyTransform } from "./index.mjs";
import { classifyRegex } from "./migrate/iran.mjs";
import { ANTD_SOURCES, MUI_SOURCES } from "./migrate/sources.mjs";
import { CODE_EXT, STYLE_EXT, findFiles, gitRoot, packageOf } from "./migrate/project.mjs";

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const VERSION = read(new URL("../package.json", import.meta.url)).version;
const CATALOG = read(new URL("./catalog.json", import.meta.url));
const SITE = "https://kashi.sepantapouya.com/docs";
const TEMPLATE_EXT = new Set([".html", ".vue", ".svelte", ".astro", ".mdx", ".php"]);
const CLASSES = new Set(CATALOG.classes);

/** React یا نصب با shadcn (مثل @/components/kashi/Button) */
const KASHI_REACT = /^@kashi-ui\/react(\/|$)|\/kashi\//;
/** تگ خام که کاشی جایگزین کاملش را دارد */
const RAW = { button: "Button", select: "Select", textarea: "Textarea", table: "Table", dialog: "Modal", progress: "Progress" };
const RAW_INPUT = { checkbox: "Checkbox", radio: "Radio", range: "Slider", file: "FileUpload", date: "DatePicker", time: "TimePicker", number: "NumberInput" };
const REGEX = {
  iban: ["شبا", "isValidIban", "IbanInput"], mobile: ["موبایل", "isValidMobile", "MobileInput"], card: ["کارت بانکی", "isValidCardNumber", "CardNumberInput"],
};

const parts = (v) => String(v).match(/\d+/g)?.slice(0, 3).map(Number) ?? [];
/** a قدیمی‌تر از b است؟ */
export function older(a, b) {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0);
  return false;
}

/** نسخهٔ نصب‌شده در نزدیک‌ترین node_modules؛ اگر نصب نشده، بازهٔ package.json */
function installed(name, dir) {
  for (let d = dir; ; d = dirname(d)) {
    const p = join(d, "node_modules", name, "package.json");
    if (existsSync(p)) try { return read(p).version; } catch { return null; }
    if (dirname(d) === d) return null;
  }
}

const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " ")).replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
const lineAt = (code, i) => code.slice(0, i).split("\n").length;

/** یک فایل JSX: کامپوننت‌های کاشی، تگ‌های خام و regexهای اعتبارسنجی */
function scanCode(code, file, add) {
  const ast = parseSource(code, file);
  const names = new Map(), spaces = new Set();
  const libs = new Set();
  walk(ast.program, (n) => {
    if (n.type !== "ImportDeclaration") return;
    const from = n.source.value;
    if (MUI_SOURCES.test(from)) libs.add("mui");
    if (ANTD_SOURCES.test(from)) libs.add("antd");
    if (!KASHI_REACT.test(from) || n.importKind === "type") return;
    for (const s of n.specifiers) {
      if (s.type === "ImportNamespaceSpecifier") spaces.add(s.local.name);
      else names.set(s.local.name, s.type === "ImportSpecifier" ? s.imported.name ?? s.imported.value : basename(from));
    }
  });
  walk(ast.program, (n) => {
    if (n.type === "RegExpLiteral") {
      const kind = REGEX[classifyRegex(n.pattern)];
      if (kind) add.regex({ kind, line: n.loc.start.line });
    }
    if (n.type !== "JSXOpeningElement") return;
    const name = n.name, line = n.loc.start.line;
    if (name.type === "JSXMemberExpression") {
      if (spaces.has(name.object.name)) add.react(name.property.name, line);
      else if (names.has(name.object.name)) add.react(names.get(name.object.name), line);
    } else if (name.type === "JSXIdentifier") {
      if (names.has(name.name)) add.react(names.get(name.name), line);
      else if (RAW[name.name]) add.raw(name.name, RAW[name.name], line);
      else if (name.name === "input") {
        const type = n.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === "type")?.value?.value;
        if (type !== "hidden" && type !== "submit") add.raw(type ? `input type="${type}"` : "input", RAW_INPUT[type] ?? "Input", line);
      }
    }
  });
  return { kashi: names.size > 0 || spaces.size > 0, libs };
}

const push = (map, key, file, line) => {
  const e = map.get(key) ?? { count: 0, files: new Set(), at: `${file}:${line}` };
  e.count++;
  e.files.add(file);
  map.set(key, e);
};

/**
 * @param {{ paths?: string[], cwd?: string, latest?: string }} [o]
 * @returns گزارش به شکل داده؛ healthText و healthHtml آن را نمایش می‌دهند
 */
export function projectHealth({ paths = ["."], cwd = process.cwd(), latest = VERSION } = {}) {
  const all = findFiles(paths, { cwd, extra: TEMPLATE_EXT });
  const root = gitRoot(cwd) ?? cwd;
  const rel = (f) => (relative(cwd, f) || f).split("\\").join("/");
  const react = new Map(), tags = new Map(), classes = new Map(), raw = new Map(), regex = [];
  const deprecated = [], unread = [], libs = new Set();
  const seen = { css: false, rtl: false, fa: false };
  const pkgPaths = new Set();
  let kashiFiles = 0;

  for (const abs of all) {
    const file = rel(abs), ext = extname(abs);
    const pkg = packageOf(abs, root);
    if (pkg) pkgPaths.add(pkg);
    let code;
    try { code = readFileSync(abs, "utf8"); } catch { unread.push(file); continue; }
    if (/@kashi-ui\/css|@kashi-ui\/tailwind|kashi(\.min)?\.css/.test(code)) seen.css = true;
    if (STYLE_EXT.has(ext)) continue;
    if (/\bdir=(["'{\s]*)rtl|\.dir\s*=\s*["']rtl/.test(code)) seen.rtl = true;
    if (/\blang=(["'{\s]*)fa\b|\.lang\s*=\s*["']fa/.test(code)) seen.fa = true;

    let used = false;
    const localRaw = [];
    if (CODE_EXT.has(ext)) {
      try {
        const r = scanCode(code, abs, {
          react: (n, line) => { used = true; push(react, n, file, line); },
          raw: (tag, to, line) => localRaw.push([tag, to, line]),
          regex: (x) => regex.push({ file, ...x }),
        });
        used ||= r.kashi;
        for (const l of r.libs) libs.add(l);
        for (const t of new Set(Object.values(presets).flat())) {
          const d = applyTransform(t, code, abs);
          if (d.changes || d.warnings.length) deprecated.push({ transform: t, file, count: d.changes + d.warnings.length, manual: d.warnings.length });
        }
      } catch { unread.push(file); }
    }
    const clean = stripComments(code);
    for (const m of clean.matchAll(/<(kashi-[a-z0-9-]+)|<(Kashi[A-Z]\w*)/g)) {
      const tag = m[1] ?? m[2].replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
      if (!CATALOG.tags[tag]) continue;
      used = true;
      push(tags, tag, file, lineAt(clean, m.index));
    }
    for (const m of clean.matchAll(/\b(?:class|className)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*["'`]([^"'`]*)["'`])/g)) {
      for (const c of new Set((m[1] ?? m[2] ?? m[3]).split(/\s+/))) if (CLASSES.has(c)) { used = true; push(classes, c, file, lineAt(clean, m.index)); }
    }
    // تگ خام فقط در فایلی پیشنهاد می‌شود که از قبل کاشی دارد
    if (used) { kashiFiles++; for (const [tag, to, line] of localRaw) push(raw, `${tag}|${to}`, file, line); }
  }

  // پکیج‌ها: package.json پوشهٔ اجرا هم خوانده می‌شود، حتی اگر فایل کدی کنارش نباشد
  for (const p of [cwd, ...paths.map((x) => resolve(cwd, x))]) { const own = packageOf(join(p, "x"), root); if (own) pkgPaths.add(own); }
  const packages = [], devDeps = new Set();
  for (const p of [...pkgPaths].sort()) {
    let j;
    try { j = read(p); } catch { unread.push(rel(p)); continue; }
    const deps = { ...j.peerDependencies, ...j.devDependencies, ...j.dependencies };
    for (const n of Object.keys(deps)) devDeps.add(n);
    for (const [name, range] of Object.entries(deps)) {
      if (!name.startsWith("@kashi-ui/")) continue;
      const version = installed(name, dirname(p)), known = version ?? (parts(range).length ? parts(range).join(".") : null);
      packages.push({ name, file: rel(p), range, installed: version, behind: known ? older(known, latest) : false });
    }
  }

  const list = (map, meta) => [...map].map(([name, e]) => ({ name, ...meta(name), count: e.count, files: e.files.size, at: e.at })).sort((a, b) => b.count - a.count || (a.name < b.name ? -1 : 1));
  const doc = (slug) => (slug ? { title: CATALOG.titles[slug], url: `${SITE}/${slug}/` } : {});
  const agentFiles = ["AGENTS.md", "CLAUDE.md"].filter((f) => existsSync(join(root, f)) || existsSync(join(cwd, f)));
  const mcp = [".mcp.json", ".cursor/mcp.json", ".vscode/mcp.json", ".gemini/settings.json", ".codex/config.toml"]
    .some((f) => [root, cwd].some((d) => { try { return readFileSync(join(d, f), "utf8").includes("@kashi-ui/mcp"); } catch { return false; } }));
  const report = {
    version: 1, latest, root: basename(cwd),
    scanned: all.length, kashiFiles, unread: [...new Set(unread)],
    packages,
    components: list(react, (n) => doc(CATALOG.react[n])),
    elements: list(tags, (n) => doc(CATALOG.tags[n])),
    classes: list(classes, () => ({})),
    deprecated,
    raw: list(raw, (n) => ({ name: n.split("|")[0], to: n.split("|")[1] })),
    regex: regex.map(({ file, kind, line }) => ({ at: `${file}:${line}`, title: kind[0], use: kind[1], input: kind[2] })),
    setup: { css: seen.css, rtl: seen.rtl, fa: seen.fa, eslint: devDeps.has("@kashi-ui/eslint-plugin"), stylelint: devDeps.has("@kashi-ui/stylelint-plugin"), mcp, agentFiles },
    otherLibraries: [...libs],
  };
  report.steps = steps(report, devDeps);
  report.prompt = prompt(report);
  return report;
}

// این پکیج وابستگی به @kashi-ui/persian ندارد و ورودی‌اش فقط عدد خودمان است
// eslint-disable-next-line kashi/prefer-kashi-validators
const fa = (v) => String(v).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const some = (items, max = 4) => items.slice(0, max).join("، ") + (items.length > max ? ` و ${fa(items.length - max)} مورد دیگر` : "");

/** قدم‌ها به ترتیب اهمیت: اول چیزی که خراب است یا خراب می‌شود، بعد پیشنهادها */
const LIB = { mui: "MUI", antd: "Ant Design" };
function steps(r, deps) {
  const out = [];
  const step = (level, id, title, why, more = {}) => out.push({ level, id, title, why, ...more });
  const uses = r.components.length + r.elements.length + r.classes.length;
  if (!r.packages.length && !uses) {
    step("fix", "install", "کاشی را نصب کنید", "در این مسیر نه پکیج کاشی پیدا شد و نه کامپوننتی از آن.", { command: "npm i @kashi-ui/react @kashi-ui/css", url: `${SITE}/installation/` });
    for (const l of r.otherLibraries) step("improve", `migrate-${l}`, `پروژهٔ ${LIB[l]} را به کاشی ببرید`, "کامپوننت‌ها، تم و فیلدهای فارسی خودکار تبدیل می‌شوند. اول فقط گزارش بگیرید؛ چیزی نوشته نمی‌شود.", { command: `npx @kashi-ui/codemod migrate --from ${l} . --dry-run --report`, url: `${SITE}/migrate-from-${l}/` });
    return out;
  }
  if (!r.setup.css && uses) step("fix", "css", "استایل کاشی را وارد کنید", "هیچ فایلی @kashi-ui/css را وارد نمی‌کند؛ کامپوننت‌ها بی‌استایل دیده می‌شوند.", { code: 'import "@kashi-ui/css";', url: `${SITE}/installation/` });
  if (r.deprecated.length) {
    const manual = r.deprecated.reduce((n, d) => n + d.manual, 0);
    step("fix", "deprecated", `${fa(r.deprecated.reduce((n, d) => n + d.count, 0))} کاربرد منسوخ را عوض کنید`, `در نسخهٔ اصلی بعدی حذف می‌شود: ${some(r.deprecated.map((d) => d.file))}.${manual ? ` ${fa(manual)} مورد را باید دستی درست کنید.` : ""}`, { command: `npx @kashi-ui/codemod ${[...new Set(r.deprecated.map((d) => d.transform))][0]} .`, url: `${SITE}/migration/` });
  }
  const behind = r.packages.filter((p) => p.behind);
  if (behind.length) step("fix", "update", `${fa(behind.length)} پکیج را به ${fa(r.latest)} برسانید`, some(behind.map((p) => `${p.name} ${p.installed ?? p.range}`)) + ".", { command: `npm i ${[...new Set(behind.map((p) => `${p.name}@latest`))].join(" ")}`, url: `${SITE}/changelog/` });
  const versions = new Set(r.packages.map((p) => p.installed).filter(Boolean));
  if (versions.size > 1 && !behind.length) step("fix", "mixed", "نسخهٔ پکیج‌های کاشی را یکی کنید", `نسخه‌های نصب‌شده: ${[...versions].join("، ")}. پکیج‌های کاشی با هم منتشر می‌شوند و باید هم‌نسخه باشند.`);
  if (uses && !(r.setup.rtl && r.setup.fa)) step("check", "rtl", "جهت و زبان صفحه را بگذارید", `${[!r.setup.rtl && 'dir="rtl"', !r.setup.fa && 'lang="fa"'].filter(Boolean).join(" و ")} در فایل‌ها پیدا نشد. اگر سایتتان فارسی است، روی تگ html بگذارید.`, { code: '<html lang="fa" dir="rtl">' });
  for (const [title, use, input] of [...new Map(r.regex.map((x) => [x.title, [x.title, x.use, x.input]])).values()]) {
    step("improve", `regex-${use}`, `اعتبارسنجی ${title} را به کاشی بسپارید`, `الگوی دستی رقم کنترل یا سرشماره را نمی‌سنجد: ${some(r.regex.filter((x) => x.use === use).map((x) => x.at))}. به‌جایش ${use} از @kashi-ui/persian یا فیلد ${input}.`);
  }
  if (r.raw.length) step("improve", "raw", `${fa(r.raw.reduce((n, x) => n + x.count, 0))} تگ خام را بازبینی کنید`, `کنار کامپوننت‌های کاشی، این‌ها هنوز HTML خام‌اند: ${some(r.raw.map((x) => `<${x.name}> ← ${x.to} (${fa(x.count)})`))}.`);
  for (const l of r.otherLibraries) step("improve", `migrate-${l}`, `باقی‌ماندهٔ ${LIB[l]} را ببرید`, "دو کتابخانهٔ رابط کنار هم، هم حجم را بالا می‌برد و هم ظاهر را دوتکه می‌کند. اول فقط گزارش بگیرید.", { command: `npx @kashi-ui/codemod migrate --from ${l} . --dry-run --report`, url: `${SITE}/migrate-from-${l}/` });
  if (deps.has("eslint") && !r.setup.eslint) step("improve", "lint", "خطاهای فارسی و راست‌به‌چپ را خودکار بگیرید", "ESLint دارید ولی افزونهٔ کاشی نصب نیست.", { command: "npm i -D @kashi-ui/eslint-plugin", url: `${SITE}/lint/` });
  if (!r.setup.mcp || !r.setup.agentFiles.length) step("improve", "agent", "دستیار هوش مصنوعی را با پروژه آشنا کنید", r.setup.mcp ? "فایل AGENTS.md یا CLAUDE.md در پروژه نیست." : "سرور MCP کاشی در تنظیمات پروژه نیست؛ دستیار propها را حدس می‌زند.", { url: `${SITE}/agent-setup/` });
  return out;
}

/** جمله‌ای آماده برای سپردن قدم‌ها به دستیار */
function prompt(r) {
  const todo = r.steps.filter((s) => s.id !== "agent");
  if (!todo.length || todo[0].id === "install") return null;
  return ["این پروژه از سیستم طراحی کاشی (@kashi-ui) استفاده می‌کند. این کارها را به ترتیب و هر کدام را در یک کامیت جدا انجام بده:", ...todo.map((s, i) => `${fa(i + 1)}. ${s.title}: ${s.why}${s.command ? ` دستور: ${s.command}` : s.code ? ` کد: ${s.code}` : ""}`), "پیش از تغییر هر کامپوننت، propهای آن را از مستندات کاشی (سرور MCP یا kashi.sepantapouya.com/llms.txt) بخوان و پس از هر قدم، بیلد و تست‌ها را اجرا کن."].join("\n");
}

const LEVEL = { fix: "باید", check: "بررسی", improve: "بهتر است" };
const row = (c) => `${c.name}${c.title ? ` (${c.title})` : ""}: ${fa(c.count)} بار در ${fa(c.files)} فایل`;

/** @param {ReturnType<typeof projectHealth>} r */
export function healthText(r, { all = false } = {}) {
  const max = all ? Infinity : 12;
  const section = (title, items) => (items.length ? ["", `■ ${title}`, ...items.slice(0, max).map((x) => `  ${x}`), ...(items.length > max ? [`  … و ${fa(items.length - max)} مورد دیگر (--all)`] : [])] : []);
  return [
    `گزارش سلامت کاشی · ${r.root}`,
    `${fa(r.scanned)} فایل خوانده شد · کاشی در ${fa(r.kashiFiles)} فایل · همه‌چیز روی همین کامپیوتر`,
    ...section("پکیج‌ها", r.packages.map((p) => `${p.name} ${p.installed ?? `${p.range} (نصب نیست)`}${p.behind ? ` ← ${r.latest}` : " ✓"}`)),
    ...section("کامپوننت‌های React", r.components.map(row)),
    ...section("وب کامپوننت‌ها", r.elements.map(row)),
    ...section("کلاس‌های CSS", r.classes.map(row)),
    ...section("منسوخ", r.deprecated.map((d) => `${d.file}: ${d.transform} (${fa(d.count)})`)),
    ...section("خوانده نشد", r.unread),
    "", "■ قدم بعدی",
    ...(r.steps.length ? r.steps.flatMap((s, i) => [`  ${fa(i + 1)}. [${LEVEL[s.level]}] ${s.title}`, `     ${s.why}`, ...(s.command ? [`     $ ${s.command}`] : s.code ? [`     ${s.code}`] : []), ...(s.url ? [`     ${s.url}`] : [])]) : ["  چیزی نمانده؛ همه‌چیز به‌روز است."]),
    ...(r.prompt ? ["", "■ برای دستیار هوش مصنوعی (کپی کنید)", ...r.prompt.split("\n").map((l) => `  ${l}`)] : []),
  ].join("\n");
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** همان گزارش در یک فایل HTML بی‌نیاز از اینترنت؛ برای ترمینال‌هایی که فارسی را درست نشان نمی‌دهند */
export function healthHtml(r) {
  const table = (title, head, rows) => (rows.length ? `<h2>${title}</h2><div class="wrap"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((c) => `<tr>${c.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : "");
  const code = (s) => `<code dir="ltr">${esc(s)}</code>`;
  const uses = (list) => list.map((c) => [code(c.name), c.url ? `<a href="${esc(c.url)}">${esc(c.title)}</a>` : "", fa(c.count), fa(c.files), code(c.at)]);
  const head = ["نام", "صفحه", "تعداد", "فایل", "اولین جا"];
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>گزارش سلامت کاشی · ${esc(r.root)}</title>
<style>
  :root { color-scheme: light dark; --bg: #fff; --fg: #18181b; --muted: #62626b; --line: #e4e4e7; --soft: #f4f4f5; --brand: #0b7a70; --fix: #b91c1c; }
  @media (prefers-color-scheme: dark) { :root { --bg: #0b0b0d; --fg: #f4f4f5; --muted: #a1a1aa; --line: #27272a; --soft: #18181b; --brand: #4fd1c5; --fix: #f87171; } }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.8 Kashi, Vazirmatn, "Segoe UI", Tahoma, sans-serif; }
  main { max-width: 64rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
  h1 { margin: 0; font-size: 1.6rem; } h2 { margin: 2.5rem 0 .75rem; font-size: 1.15rem; }
  p { margin: 0; } .meta { color: var(--muted); } a { color: var(--brand); }
  .steps { display: grid; gap: .75rem; margin: 0; padding: 0; list-style: none; }
  .steps li { display: grid; gap: .25rem; padding: 1rem; border: 1px solid var(--line); border-radius: 12px; }
  .steps li > * { min-width: 0; overflow-wrap: anywhere; } .steps [data-level="fix"] small { color: var(--fix); } small { color: var(--muted); }
  code, pre { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: .85em; }
  pre { margin: .25rem 0; padding: .75rem 1rem; overflow: auto; border-radius: 8px; background: var(--soft); }
  pre.prompt { font: inherit; white-space: pre-wrap; }
  .wrap { overflow-x: auto; } table { width: 100%; border-collapse: collapse; } th, td { padding: .5rem .75rem; border-bottom: 1px solid var(--line); text-align: start; vertical-align: top; } th { color: var(--muted); font-weight: 500; }
</style>
</head>
<body><main>
<h1>گزارش سلامت کاشی</h1>
<p class="meta">${esc(r.root)} · ${fa(r.scanned)} فایل خوانده شد · کاشی در ${fa(r.kashiFiles)} فایل</p>
<h2>قدم بعدی</h2>
${r.steps.length ? `<ol class="steps">${r.steps.map((s) => `<li data-level="${s.level}"><small>${LEVEL[s.level]}</small><strong>${esc(s.title)}</strong><p>${esc(s.why)}</p>${s.command || s.code ? `<pre dir="ltr">${esc(s.command ?? s.code)}</pre>` : ""}${s.url ? `<a href="${esc(s.url)}">راهنما</a>` : ""}</li>`).join("")}</ol>` : "<p>چیزی نمانده؛ همه‌چیز به‌روز است.</p>"}
${r.prompt ? `<h2>برای دستیار هوش مصنوعی</h2><pre class="prompt">${esc(r.prompt)}</pre>` : ""}
${table("پکیج‌ها", ["پکیج", "نصب‌شده", "آخرین", "کجا"], r.packages.map((p) => [code(p.name), code(p.installed ?? p.range), p.behind ? code(r.latest) : "✓", code(p.file)]))}
${table("کامپوننت‌های React", head, uses(r.components))}
${table("وب کامپوننت‌ها", head, uses(r.elements))}
${table("کلاس‌های CSS", head, uses(r.classes))}
${table("خوانده نشد", ["فایل"], r.unread.map((f) => [code(f)]))}
</main></body>
</html>
`;
}

export const HEALTH_HELP = `Usage: kashi-codemod health [paths...] [options]

  Report which Kashi components a project uses, what is deprecated or outdated, and
  what to do next. Everything runs on this computer: no network, no account, and your
  project files are never changed.

  --html[=<file>]   also write the report as one HTML file (default: kashi-health.html)
  --json            print the report as JSON
  --all             print every component instead of the first 12
  --strict          exit with code 1 when something must be fixed (for CI)`;

export async function runHealth(argv, { cwd = process.cwd(), log = console.log, error = console.error } = {}) {
  const paths = argv.filter((a) => !a.startsWith("-")), flags = argv.filter((a) => a.startsWith("-"));
  const bad = flags.find((f) => !/^(--html(=.+)?|--json|--all|--strict|--help|-h)$/.test(f));
  if (bad) { error(`Unknown option ${bad}\n\n${HEALTH_HELP}`); return 1; }
  if (flags.includes("--help") || flags.includes("-h")) { log(HEALTH_HELP); return 0; }
  const lost = paths.find((p) => !existsSync(resolve(cwd, p)));
  if (lost) { error(`  ✗ ${lost}: no such file or directory`); return 1; }
  const r = projectHealth({ paths: paths.length ? paths : ["."], cwd });
  log(flags.includes("--json") ? JSON.stringify(r, null, 2) : healthText(r, { all: flags.includes("--all") }));
  const html = flags.find((f) => f.startsWith("--html"));
  if (html) {
    const file = html.split("=")[1] ?? "kashi-health.html";
    const { writeFileSync } = await import("node:fs");
    writeFileSync(resolve(cwd, file), healthHtml(r));
    error(`HTML: ${file}`);
  }
  return flags.includes("--strict") && r.steps.some((s) => s.level === "fix") ? 1 : 0;
}
