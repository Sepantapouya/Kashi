// پروژه: پیدا کردن فایل‌ها با احترام به .gitignore، بسته‌های monorepo، وضعیت git و پیشنهاد package.json
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";
import { join, relative, dirname, resolve, sep, extname } from "node:path";
import { execFileSync } from "node:child_process";

export const CODE_EXT = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".mts", ".cts"]);
export const STYLE_EXT = new Set([".css", ".scss", ".sass", ".less"]);
const ALWAYS_SKIP = new Set(["node_modules", ".git", "dist", "build", ".next", ".nuxt", ".astro", "coverage", "out", ".turbo", ".vercel", ".cache", "storybook-static"]);

function git(args, cwd) {
  try { return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 }); } catch { return null; }
}
export function gitRoot(cwd) {
  const out = git(["rev-parse", "--show-toplevel"], cwd);
  return out ? out.trim() : null;
}
/** فایل‌های تغییرکرده یا ثبت‌نشده (git status --porcelain) */
export function gitDirty(cwd) {
  const out = git(["status", "--porcelain"], cwd);
  if (out == null) return null;
  return out.split("\n").filter(Boolean).map((l) => l.slice(3));
}

// ---------- .gitignore ----------
/** الگوی gitignore ← RegExp روی مسیر نسبی با / */
export function gitignoreToRegExp(pattern) {
  let p = pattern.trim();
  if (!p || p.startsWith("#")) return null;
  let negate = false;
  if (p.startsWith("!")) { negate = true; p = p.slice(1); }
  p = p.replace(/\\(.)/g, "$1");
  let dirOnly = false;
  if (p.endsWith("/")) { dirOnly = true; p = p.slice(0, -1); }
  const anchored = p.includes("/") && !p.startsWith("**/");
  if (p.startsWith("/")) p = p.slice(1);
  let re = "";
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === "*") {
      if (p[i + 1] === "*") {
        const slashAfter = p[i + 2] === "/";
        re += slashAfter ? "(?:.*/)?" : ".*";
        i += slashAfter ? 2 : 1;
      } else re += "[^/]*";
    } else if (c === "?") re += "[^/]";
    else if (c === "[") { const j = p.indexOf("]", i); if (j < 0) re += "\\["; else { re += p.slice(i, j + 1); i = j; } }
    else re += c.replace(/[.+^${}()|\\]/g, "\\$&");
  }
  const prefix = anchored ? "^" : "(?:^|/)";
  return { re: new RegExp(`${prefix}${re}(?:/.*)?$`), negate, dirOnly };
}
function loadIgnore(dir) {
  const f = join(dir, ".gitignore");
  if (!existsSync(f)) return [];
  return readFileSync(f, "utf8").split(/\r?\n/).map(gitignoreToRegExp).filter(Boolean).map((r) => ({ ...r, base: dir }));
}
function ignored(rules, abs, isDir) {
  let out = false;
  for (const r of rules) {
    if (r.dirOnly && !isDir) {
      // الگوی پوشه روی فایل‌های درونش هم اثر دارد
      const rel = relative(r.base, dirname(abs)).split(sep).join("/");
      if (rel && !rel.startsWith("..") && r.re.test(rel)) out = !r.negate;
      continue;
    }
    const rel = relative(r.base, abs).split(sep).join("/");
    if (rel.startsWith("..")) continue;
    if (r.re.test(rel)) out = !r.negate;
  }
  return out;
}

/** همهٔ فایل‌های کد و استایل زیر مسیرها؛ در git با ls-files و بیرون از git با خواندن .gitignore */
export function findFiles(paths, { cwd = process.cwd(), useGitignore = true, extra = new Set() } = {}) {
  const files = new Set();
  const root = gitRoot(cwd);
  const want = (f) => CODE_EXT.has(extname(f)) || STYLE_EXT.has(extname(f)) || extra.has(extname(f));
  const skipPath = (f) => f.split(/[\\/]/).some((p) => ALWAYS_SKIP.has(p)) || /\.d\.[cm]?ts$/.test(f);
  if (root && useGitignore) {
    const abs = paths.map((p) => resolve(cwd, p));
    const out = git(["ls-files", "-co", "--exclude-standard", "-z", "--", ...abs.map((a) => relative(root, a) || ".")], root);
    if (out != null) {
      for (const f of out.split("\0").filter(Boolean)) {
        const a = join(root, f);
        if (want(a) && !skipPath(f) && existsSync(a)) files.add(a);
      }
      return [...files].sort();
    }
  }
  const walk = (abs, rules) => {
    const st = statSync(abs);
    if (st.isFile()) { if (want(abs) && !skipPath(abs)) files.add(abs); return; }
    const own = useGitignore ? [...rules, ...loadIgnore(abs)] : rules;
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      if (ALWAYS_SKIP.has(e.name) || (e.name.startsWith(".") && e.name !== ".storybook")) continue;
      const child = join(abs, e.name);
      if (useGitignore && ignored(own, child, e.isDirectory())) continue;
      if (e.isDirectory()) walk(child, own);
      // پیوند شکسته ابزار را می‌انداخت؛ خود فایل اصلی از مسیر خودش خوانده می‌شود
      else if (!e.isSymbolicLink() && want(child) && !skipPath(child)) files.add(child);
    }
  };
  for (const p of paths) {
    const abs = resolve(cwd, p);
    if (!existsSync(abs)) throw new Error(`مسیر پیدا نشد: ${p}`);
    // .gitignoreهای پوشه‌های بالاتر تا ریشهٔ پروژه
    const rules = [];
    if (useGitignore) {
      let d = statSync(abs).isDirectory() ? dirname(abs) : dirname(abs);
      const chain = [];
      while (true) { chain.unshift(d); if (existsSync(join(d, "package.json")) && !existsSync(join(dirname(d), "package.json"))) break; const up = dirname(d); if (up === d) break; d = up; }
      for (const c of chain) rules.push(...loadIgnore(c));
    }
    walk(abs, rules);
  }
  return [...files].sort();
}

// ---------- monorepo ----------
/** نزدیک‌ترین package.json بالای فایل */
export function packageOf(file, stopAt) {
  let d = dirname(file);
  while (true) {
    if (existsSync(join(d, "package.json"))) return join(d, "package.json");
    const up = dirname(d);
    if (up === d || (stopAt && relative(stopAt, up).startsWith(".."))) return null;
    d = up;
  }
}
/** فهرست workspaceها (npm/yarn/pnpm/lerna) برای گزارش */
export function workspaces(root) {
  const out = [];
  const pj = join(root, "package.json");
  let globs = [];
  if (existsSync(pj)) {
    try {
      const j = JSON.parse(readFileSync(pj, "utf8"));
      globs = Array.isArray(j.workspaces) ? j.workspaces : j.workspaces?.packages ?? [];
    } catch { /* نادیده */ }
  }
  const pnpm = join(root, "pnpm-workspace.yaml");
  if (existsSync(pnpm)) globs.push(...[...readFileSync(pnpm, "utf8").matchAll(/^\s*-\s*['"]?([^'"\n]+)['"]?\s*$/gm)].map((m) => m[1]).filter((g) => !g.startsWith("!")));
  const lerna = join(root, "lerna.json");
  if (existsSync(lerna)) { try { globs.push(...(JSON.parse(readFileSync(lerna, "utf8")).packages ?? [])); } catch { /* نادیده */ } }
  for (const g of globs) {
    const base = g.replace(/\/\*\*?$/, "");
    const abs = join(root, base);
    if (!existsSync(abs)) continue;
    if (g.endsWith("*")) for (const e of readdirSync(abs, { withFileTypes: true })) { if (e.isDirectory() && existsSync(join(abs, e.name, "package.json"))) out.push(join(abs, e.name)); }
    else if (existsSync(join(abs, "package.json"))) out.push(abs);
  }
  return out;
}

/** پیشنهاد تغییر وابستگی‌های یک package.json */
export function packageSuggestions(pkgPath, { from, libPackagesRe, stillImported, needs, kashiVersion }) {
  let j;
  try { j = JSON.parse(readFileSync(pkgPath, "utf8")); } catch { return null; }
  const deps = { ...j.dependencies, ...j.devDependencies, ...j.peerDependencies };
  const add = [];
  for (const n of ["@kashi-ui/react", "@kashi-ui/css", ...needs]) if (!deps[n]) add.push(n);
  const remove = [], keep = [];
  for (const n of Object.keys(deps)) {
    if (!libPackagesRe.test(n)) continue;
    const users = stillImported.get(n) ?? 0;
    if (users) keep.push({ name: n, reason: `${users} import هنوز مانده` });
    else remove.push(n);
  }
  // وابستگی‌های هم‌تا: تا وقتی بسته‌ای مانده، پیش‌نیازهایش هم بمانند
  if (from === "mui") {
    const peers = (n) => (n === "@mui/icons-material" || /^@mui\/(x-|lab)/.test(n) ? ["@mui/material", "@emotion/react", "@emotion/styled"] : n === "@mui/material" || n === "@mui/system" ? ["@emotion/react", "@emotion/styled"] : []);
    for (let changed = true; changed; ) {
      changed = false;
      for (const k of [...keep]) for (const n of peers(k.name)) {
        const i = remove.indexOf(n);
        if (i >= 0) { remove.splice(i, 1); keep.push({ name: n, reason: `پیش‌نیاز ${k.name}` }); changed = true; }
      }
    }
  } else if (keep.length) {
    for (const n of ["@ant-design/cssinjs", "dayjs"]) { const i = remove.indexOf(n); if (i >= 0) { remove.splice(i, 1); keep.push({ name: n, reason: "پیش‌نیاز antd" }); } }
  }
  return { path: pkgPath, add: add.map((n) => ({ name: n, version: n.startsWith("@kashi-ui/") ? `^${kashiVersion}` : "latest" })), remove, keep };
}

/** نسخهٔ اصلی antd در package.json (برای نوع تاریخ dayjs یا moment) */
export function antdMajor(pkgPath) {
  try {
    const j = JSON.parse(readFileSync(pkgPath, "utf8"));
    const v = { ...j.dependencies, ...j.devDependencies }.antd;
    const m = v && /(\d+)/.exec(v);
    return m ? Number(m[1]) : null;
  } catch { return null; }
}
