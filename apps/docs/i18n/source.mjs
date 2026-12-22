// فایل‌های منبع صفحه‌های انگلیسی و هرس داده‌ها: فهرست‌هایی مثل specs.ts داده‌های همهٔ صفحه‌ها را دارند و demos.tsx نمونه‌های
// همه را؛ فقط آنچه این صفحه‌ها استفاده می‌کنند در درخت انگلیسی می‌آید (پس ترجمهٔ بقیه هم لازم نیست).
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { PAGES, ROUTES } from "./pages.mjs";

export const DOCS = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const SRC = join(DOCS, "src");
const EXT = ["", ".ts", ".tsx", ".astro", ".mjs", ".js", "/index.ts"];
const BY_ROUTE = /data\/(specs|guidelines|elements|devices)\.ts$/;
const BY_USE = /components\/(demos[\w-]*|Previews)\.tsx$/;

const parse = (path, text) => ts.createSourceFile("x.tsx", text, ts.ScriptTarget.Latest, true, path.endsWith(".ts") ? ts.ScriptKind.TS : ts.ScriptKind.TSX);
const cut = (text, ranges) => ranges.sort((a, b) => b[0] - a[0]).reduce((t, [a, b]) => t.slice(0, a) + t.slice(b), text);

// کلید هر صفحه: "/docs/x/"، یا [C + "x/"] و [`${C}x/`] با ثابت‌های بالای guidelines.ts
const PREFIX = { C: "/docs/components/", P: "/docs/persian/" };
function routeOf(name, file) {
  const text = name.getText(file).replace(/^\[|\]$/g, "").replace(/\$\{(\w)\}/g, (_, v) => PREFIX[v] ?? "").replace(/^(\w)\s*\+\s*/, (_, v) => PREFIX[v] ?? "").replace(/["'`]/g, "");
  return /^\/docs\//.test(text) ? text : null;
}

function pruneRoutes(path, text) {
  const file = parse(path, text), drop = [];
  (function visit(n) {
    const name = ts.isPropertyAssignment(n) && routeOf(n.name, file);
    if (name) {
      if (!ROUTES.includes(name)) drop.push([n.getFullStart(), text[n.getEnd()] === "," ? n.getEnd() + 1 : n.getEnd()]);
      return;
    }
    ts.forEachChild(n, visit);
  })(file);
  return cut(text, drop);
}

function pruneUnused(path, text, roots) {
  const file = parse(path, text);
  const names = (s) => ts.isVariableStatement(s) ? s.declarationList.declarations.flatMap((d) => (ts.isIdentifier(d.name) ? [d.name.text] : d.name.elements.map((e) => e.name?.text))) : s.name ? [s.name.text] : [];
  const used = new Map(file.statements.map((s) => {
    const ids = new Set();
    (function visit(n) { if (ts.isIdentifier(n)) ids.add(n.text); ts.forEachChild(n, visit); })(s);
    return [s, ids];
  }));
  const keep = new Set(), queue = [...roots], seen = new Set();
  for (const s of file.statements) if (!ts.isImportDeclaration(s) && !names(s).length) { keep.add(s); queue.push(...used.get(s)); }
  while (queue.length) {
    const id = queue.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    for (const s of file.statements) if (!keep.has(s) && names(s).includes(id)) { keep.add(s); queue.push(...used.get(s)); }
  }
  return cut(text, file.statements.filter((s) => !ts.isImportDeclaration(s) && !keep.has(s)).map((s) => [s.getFullStart(), s.getEnd()]));
}

const IMPORT = /import\s+(?:type\s+)?([\w*\s{},$]*?)\s*from\s*["'](\.[^"']+)["']|import\s*["'](\.[^"']+)["']/g;

/** Map ‏مسیر نسبی → متن هرس‌شده، برای صفحه‌ها و همهٔ چیزهایی که import می‌کنند */
export function sources(pages = PAGES.map((p) => `pages/${p}`)) {
  const files = new Map(), imported = new Map();
  const resolveFrom = (from, spec) => EXT.map((e) => resolve(dirname(from), spec + e)).find((p) => existsSync(p) && statSync(p).isFile());
  const load = (abs) => {
    const path = relative(SRC, abs);
    if (files.has(path) || path.startsWith("..") || !/\.(ts|tsx|astro|mdx|mjs|js)$/.test(path)) return;
    const text = readFileSync(abs, "utf8");
    files.set(path, BY_ROUTE.test(path) ? pruneRoutes(path, text) : text);
    follow(abs, text);
  };
  const follow = (abs, text) => {
    for (const m of text.matchAll(IMPORT)) {
      const target = resolveFrom(abs, m[2] ?? m[3]);
      if (!target) continue;
      const t = relative(SRC, target);
      if (!imported.has(t)) imported.set(t, new Set());
      for (const n of (m[1] ?? "").replace(/[{}]/g, ",").split(",").map((x) => x.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0])) if (n) imported.get(t).add(n);
      load(target);
    }
    const layout = text.match(/^layout:\s*["']?(\S+?)["']?\s*$/m);
    if (layout) load(resolve(dirname(abs), layout[1]));
  };
  for (const p of pages) load(join(SRC, p));
  for (const [path, text] of files) if (BY_USE.test(path)) files.set(path, pruneUnused(path, text, imported.get(path) ?? []));
  // فایل demos هم فایل‌های demos دیگر را import می‌کند؛ پس از هرس فقط نام‌های مانده شمرده می‌شوند
  return files;
}
