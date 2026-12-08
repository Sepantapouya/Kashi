// اجرای مهاجرت روی یک پروژه: دو گذر (اول برای فهمیدن اینکه چه می‌ماند، بعد برای Providerها)، گزارش و package.json
import { readFileSync, writeFileSync, existsSync, realpathSync } from "node:fs";
import { relative, dirname, join, extname, resolve } from "node:path";
import { LIBRARIES } from "./index.mjs";
import { migrateSources as migrateSourcesPure, projectFacts } from "./batch.mjs";
import { findFiles, gitRoot, gitDirty, packageOf, packageSuggestions, antdMajor, workspaces, CODE_EXT, STYLE_EXT } from "./project.mjs";
import { buildReport } from "./report.mjs";

const VERSION = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version;
export { VERSION };

/** همان migrateSources خالص، با خواندن نسخهٔ antd از package.json */
export function migrateSources(from, sources, { pkg } = {}) {
  return migrateSourcesPure(from, sources, { antdMajor: from === "antd" && pkg ? antdMajor(pkg) : null });
}
export { projectFacts };

/**
 * @param {object} o
 * @param {"mui"|"antd"} o.from
 * @param {string[]} o.paths
 * @param {string} [o.cwd]
 * @param {boolean} [o.useGitignore]
 * @returns {{ results, report, facts }}
 */
export function migrateProject({ from, paths = ["."], cwd = process.cwd(), useGitignore = true, dryRun = true }) {
  const lib = LIBRARIES[from];
  if (!lib) throw new Error(`--from باید mui یا antd باشد`);
  // git مسیر واقعی را می‌دهد (مثلاً /private/var به‌جای /var در macOS)؛ cwd هم واقعی تا مسیرهای نسبی درست باشند
  try { cwd = realpathSync(cwd); } catch { /* پوشه نیست؛ findFiles خطای روشن می‌دهد */ }
  const files = findFiles(paths, { cwd, useGitignore });
  const root = gitRoot(cwd) ?? resolve(cwd);
  const code = files.filter((f) => CODE_EXT.has(extname(f))).map((f) => ({ file: f, code: readFileSync(f, "utf8") }));
  const styles = files.filter((f) => STYLE_EXT.has(extname(f)));
  const firstPkg = packageOf(resolve(cwd, paths[0] ?? "."), null) ?? (existsSync(join(root, "package.json")) ? join(root, "package.json") : null);
  const { facts, outputs } = migrateSources(from, code, { pkg: firstPkg });
  const results = outputs.map((r, i) => ({ file: code[i].file, path: relative(root, code[i].file), original: code[i].code, ...r, changed: r.code !== code[i].code }));
  for (const r of results) r.package = packageOf(r.file, root) ? relative(root, packageOf(r.file, root)) : null;

  // CSS که به کلاس‌های کتابخانه وابسته است
  const styleFindings = [];
  const re = from === "mui" ? /\.Mui[A-Z][\w-]*/g : /\.ant-[a-z][\w-]*/g;
  for (const f of styles) {
    const lines = readFileSync(f, "utf8").split("\n");
    lines.forEach((l, i) => {
      const m = l.match(re);
      if (m) styleFindings.push({ file: relative(root, f), line: i + 1, message: `انتخاب‌گر ${[...new Set(m)].join("، ")} به CSS ${lib.label} وابسته است؛ پس از مهاجرت بی‌اثر می‌شود. کلاس‌های k-* یا متغیرهای --k-* کاشی را هدف بگیرید.` });
    });
  }

  // package.json هر بسته
  const byPkg = new Map();
  for (const r of results) {
    const p = packageOf(r.file, root);
    if (!p) continue;
    if (!byPkg.has(p)) byPkg.set(p, []);
    byPkg.get(p).push(r);
  }
  const packages = [];
  for (const [p, rs] of byPkg) {
    if (!rs.some((r) => r.changes.length || r.stats.total)) continue;
    const still = new Map();
    const needs = new Set();
    for (const r of rs) {
      for (const m of r.code.matchAll(/(?:from\s*|import\s*\(?\s*|require\(\s*)["']([^"']+)["']/g)) {
        const name = m[1].startsWith("@") ? m[1].split("/").slice(0, 2).join("/") : m[1].split("/")[0];
        if (lib.packages.test(name) || /^@mui\/|^@ant-design\//.test(name)) still.set(name, (still.get(name) ?? 0) + 1);
        if (name === "@kashi-ui/tokens" || name === "@kashi-ui/icons" || ((name === "dayjs" || name === "moment" || name === "moment-jalaali") && !r.original.includes(`"${m[1]}"`) && !r.original.includes(`'${m[1]}'`))) needs.add(name);
      }
    }
    const s = packageSuggestions(p, { from, libPackagesRe: lib.packages, stillImported: still, needs: [...needs], kashiVersion: VERSION });
    if (s) packages.push({ ...s, path: relative(root, p) || "package.json", abs: p });
  }

  const report = buildReport({
    from, root, version: VERSION, dryRun,
    files: results.map((r) => ({ path: r.path, package: r.package, changed: r.changed, stats: r.stats, changes: r.changes, manual: r.manual, error: r.error })),
    packages: packages.map(({ abs, ...p }) => p),
    styleFindings,
    gitDirty: gitDirty(root),
    workspaces: workspaces(root).map((w) => relative(root, w)),
  });
  return { results, report, facts, packages, root };
}

/** اعمال پیشنهاد package.json (با حفظ تورفتگی) */
export function applyPackageSuggestions(packages) {
  for (const p of packages) {
    const text = readFileSync(p.abs, "utf8");
    const indent = /^(\s+)"/m.exec(text)?.[1] ?? "  ";
    const j = JSON.parse(text);
    j.dependencies ??= {};
    for (const a of p.add) if (!j.dependencies[a.name]) j.dependencies[a.name] = a.version;
    for (const n of p.remove) for (const k of ["dependencies", "devDependencies", "peerDependencies"]) if (j[k]) delete j[k][n];
    j.dependencies = Object.fromEntries(Object.entries(j.dependencies).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(p.abs, JSON.stringify(j, null, indent) + (text.endsWith("\n") ? "\n" : ""));
  }
}
