#!/usr/bin/env node
// نگهبان API عمومی: هر چیزی که در آخرین نسخهٔ منتشرشده روی npm بوده و در این کامیت حذف شده یا تغییر نام داده
// (یا prop اختیاری‌اش اجباری شده) فقط وقتی مجاز است که هر دو شرط سیاست تغییرات برقرار باشند (/docs/versioning/):
//   ۱. یک changeset از نوع major برای همان پکیج در .changeset/ هست (یا نسخهٔ پکیج همین حالا major بالاتری است)؛
//   ۲. همان چیز در نسخهٔ منتشرشده «منسوخ» اعلام شده بود.
// روی شاخه‌های پشتیبانی بلندمدت (release/vN) هیچ تغییر شکستنی مجاز نیست.
//
// چه چیزی سنجیده می‌شود (همان فهرست «API عمومی» در versioning.mdx):
//   - مسیرهای exports و فرمان‌های bin همهٔ پکیج‌های گروه fixed (از متادیتای رجیستری، بدون دانلود)؛ آیکون‌ها از همین راه
//   - نام‌های export‌شدهٔ TypeScript و propهای نوع‌های export‌شده (با اختیاری بودن‌شان)، در d.ts هر مسیر export
//   - کلاس‌های CSS ‏k-* و متغیرهای ‎--k-*‎ تعریف‌شده در CSS پکیج‌ها
//   - تگ‌ها، ویژگی‌ها، propertyها و رویدادهای وب کامپوننت‌ها (@kashi-ui/elements/manifest.json)
//   - نام توکن‌ها (tokens.json) و خروجی DTCG (dtcg/*.tokens.json)
//
// علامت منسوخ بودن: ‎@deprecated‎ در JSDoc (نوع‌ها و propها)، کامنت CSS که نام را با ‎@deprecated‎ بیاورد،
// ‎$deprecated‎ در DTCG، و static deprecated / deprecatedAttributes در کلاس وب کامپوننت (به manifest می‌رود).
//
//   node scripts/api-surface.mjs                     مقایسه با npm (پیش از آن npm run build)
//   node scripts/api-surface.mjs --against <dir>     مقایسه با پوشه‌ای که پکیج‌ها را مثل packages/<name> دارد (تست)
//   node scripts/api-surface.mjs --dump <name>       چاپ سطح API یک پکیج
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { execFileSync, execFile } from "node:child_process";
import { promisify } from "node:util";
import ts from "typescript";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "..");

// پکیج‌هایی که tarball‌شان کوچک است و محتوایشان سنجیده می‌شود؛ بقیه (مثل icons با ۶۳ هزار فایل) فقط exports و bin
const DEEP = new Set(["tokens", "persian", "schemas", "bank-logos", "css", "react", "elements", "vue", "svelte", "tailwind", "eslint-plugin", "stylelint-plugin"]);

// ------------------------------------------------------------ helpers
const readJson = (f) => JSON.parse(readFileSync(f, "utf8"));
const cmp = (a, b) => {
  const pa = a.split(/[.-]/).map(Number), pb = b.split(/[.-]/).map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
};
const isStable = (v) => /^\d+\.\d+\.\d+$/.test(v);
const walkFiles = (dir, ext, out = []) => {
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walkFiles(p, ext, out);
    else if (p.endsWith(ext)) out.push(p);
  }
  return out;
};

/** نام پکیج‌های گروه fixed (همهٔ @kashi-ui/* که با یک نسخه منتشر می‌شوند) */
export function fixedPackages(root = ROOT) {
  const cfg = readJson(join(root, ".changeset/config.json"));
  const names = new Set(cfg.fixed.flat());
  return readdirSync(join(root, "packages"))
    .filter((d) => existsSync(join(root, "packages", d, "package.json")))
    .map((d) => ({ dir: d, pkg: readJson(join(root, "packages", d, "package.json")) }))
    .filter(({ pkg }) => names.has(pkg.name) && !pkg.private);
}

// ------------------------------------------------------------ surface extraction
// هر عنصر سطح API: کلید یکتا ← { deprecated, optional? }
// کلیدها خوانا هستند تا پیام خطا دقیقاً بگوید چه چیزی: «export ‎.:Button‎»، «prop ‎.:ButtonProps.variant‎»، «class ‎.k-btn‎»

/** مسیرهای exports و bin از package.json (منتشرشده یا محلی) */
export function manifestSurface(pkg) {
  const out = new Map();
  const exp = pkg.exports;
  if (typeof exp === "string") out.set("exports .", {});
  else if (exp) for (const k of Object.keys(exp)) if (k.startsWith(".")) out.set(`exports ${k}`, {});
  const bin = typeof pkg.bin === "string" ? { [pkg.name.split("/").pop()]: pkg.bin } : pkg.bin || {};
  for (const k of Object.keys(bin)) out.set(`bin ${k}`, {});
  return out;
}

/** d.ts هر مسیر export (فقط مسیرهای بدون * ) */
function typeEntries(pkg) {
  const entries = new Map();
  const pick = (v) => {
    if (typeof v === "string") return v.endsWith(".d.ts") ? v : null;
    if (v && typeof v === "object") return v.types || pick(v.default) || pick(v.import) || null;
    return null;
  };
  if (pkg.exports && typeof pkg.exports === "object") {
    for (const [k, v] of Object.entries(pkg.exports)) {
      if (!k.startsWith(".") || k.includes("*")) continue;
      const t = pick(v);
      if (t) entries.set(k, t);
    }
  }
  if (!entries.has(".") && pkg.types) entries.set(".", pkg.types);
  return entries;
}

const hasDeprecatedTag = (sym, checker) => sym && sym.getJsDocTags(checker).some((t) => t.name === "deprecated");

export function typesSurface(dir, pkg) {
  const out = new Map();
  const entries = typeEntries(pkg);
  if (!entries.size) return out;
  const files = [...entries.values()].map((f) => resolve(dir, f)).filter(existsSync);
  if (!files.length) return out;
  const program = ts.createProgram(files, { noEmit: true, skipLibCheck: true, allowJs: false, moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX });
  const checker = program.getTypeChecker();
  const own = (decl) => {
    const f = decl.getSourceFile().fileName;
    const rel = relative(dir, f);
    return !rel.startsWith("..") && !rel.includes("node_modules");
  };
  for (const [sub, file] of entries) {
    const sf = program.getSourceFile(resolve(dir, file));
    if (!sf) continue;
    const modSym = checker.getSymbolAtLocation(sf);
    if (!modSym) continue;
    for (const exp of checker.getExportsOfModule(modSym)) {
      const sym = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp;
      const deprecated = hasDeprecatedTag(exp, checker) || hasDeprecatedTag(sym, checker);
      out.set(`export ${sub}:${exp.name}`, { deprecated });
      // propهای نوع‌های شیئی export‌شده (interface، type با شیء، class)؛ فقط آن‌هایی که در خود پکیج تعریف شده‌اند،
      // نه ده‌ها ویژگی DOM که از React به ارث می‌رسند
      if (!(sym.flags & (ts.SymbolFlags.Interface | ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Class))) continue;
      const type = checker.getDeclaredTypeOfSymbol(sym);
      if (!type || type.isUnion() || type.flags & ts.TypeFlags.Any) continue;
      let props;
      try { props = checker.getPropertiesOfType(type); } catch { continue; }
      for (const p of props) {
        const decls = p.getDeclarations() || [];
        if (!decls.length || !decls.every(own)) continue;
        if (p.name.startsWith("_") || p.name.startsWith("__")) continue;
        // private و protected در d.ts می‌آیند ولی TypeScript به مصرف‌کننده اجازهٔ استفاده نمی‌دهد؛ API عمومی نیستند
        if (decls.every((d) => ts.getCombinedModifierFlags(d) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected))) continue;
        out.set(`prop ${sub}:${exp.name}.${p.name}`, {
          deprecated: deprecated || hasDeprecatedTag(p, checker),
          optional: Boolean(p.flags & ts.SymbolFlags.Optional),
        });
      }
    }
  }
  return out;
}

export function cssSurface(dir) {
  const out = new Map();
  for (const f of walkFiles(join(dir, "dist"), ".css")) {
    const css = readFileSync(f, "utf8");
    const deprecated = new Set();
    for (const c of css.matchAll(/\/\*[\s\S]*?\*\//g)) {
      // ‎/* @deprecated .k-old و --k-old-gap: از .k-new استفاده کنید */‎ — فقط نام‌های پیش از اولین «: »
      const at = c[0].indexOf("@deprecated");
      if (at < 0) continue;
      const names = c[0].slice(at + 11).split(/:\s|\*\//)[0];
      for (const m of names.matchAll(/(?:\.(k-[\w-]+))|(--k-[\w-]+)/g)) deprecated.add(m[1] ? `class .${m[1]}` : `var ${m[2]}`);
    }
    const code = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\([^)]*\)/g, "").replace(/"[^"\n]*"|'[^'\n]*'/g, '""');
    for (const m of code.matchAll(/\.(k-[a-zA-Z][\w-]*)/g)) {
      const key = `class .${m[1]}`;
      out.set(key, { deprecated: deprecated.has(key) });
    }
    for (const m of code.matchAll(/(--k-[\w-]+)\s*:/g)) {
      const key = `var ${m[1]}`;
      out.set(key, { deprecated: deprecated.has(key) });
    }
  }
  return out;
}

export function elementsSurface(dir) {
  const out = new Map();
  const f = join(dir, "dist/manifest.json");
  if (!existsSync(f)) return out;
  for (const e of readJson(f).elements || []) {
    const dep = Boolean(e.deprecated);
    const depAttrs = new Set(e.deprecatedAttributes || []);
    out.set(`tag <${e.tag}>`, { deprecated: dep });
    for (const a of e.attributes || []) out.set(`attribute <${e.tag} ${a}>`, { deprecated: dep || depAttrs.has(a) });
    for (const p of e.properties || []) out.set(`property <${e.tag}>.${p}`, { deprecated: dep || depAttrs.has(p) });
    for (const ev of e.model?.events || []) out.set(`event <${e.tag}> ${ev}`, { deprecated: dep });
  }
  return out;
}

export function tokensSurface(dir) {
  const out = new Map();
  const flat = (obj, path, file, inheritedDep) => {
    if (!obj || typeof obj !== "object") return;
    const dep = inheritedDep || "$deprecated" in obj && obj.$deprecated !== false;
    if ("$value" in obj) { out.set(`token ${file}:${path.join(".")}`, { deprecated: dep }); return; }
    for (const [k, v] of Object.entries(obj)) if (!k.startsWith("$")) flat(v, [...path, k], file, dep);
  };
  const plain = join(dir, "dist/tokens.json");
  if (existsSync(plain)) {
    const walk = (o, path) => {
      for (const [k, v] of Object.entries(o)) {
        if (v && typeof v === "object") walk(v, [...path, k]);
        else out.set(`token tokens.json:${[...path, k].join(".")}`, { deprecated: false });
      }
    };
    walk(readJson(plain), []);
  }
  for (const f of walkFiles(join(dir, "dist/dtcg"), ".json")) flat(readJson(f), [], `dtcg/${relative(join(dir, "dist/dtcg"), f)}`, false);
  // در tokens.json ساده جای $deprecated نیست؛ اگر همان توکن در DTCG منسوخ است، اینجا هم منسوخ حساب شود
  const depPaths = new Set([...out].filter(([k, v]) => v.deprecated && k.startsWith("token dtcg/")).map(([k]) => k.split(":")[1]));
  for (const [k, v] of out) if (k.startsWith("token tokens.json:") && depPaths.has(k.split(":")[1])) v.deprecated = true;
  return out;
}

export function surfaceOf(dir, pkg, { deep = true } = {}) {
  const out = manifestSurface(pkg);
  if (!deep) return out;
  for (const part of [typesSurface(dir, pkg), cssSurface(dir), elementsSurface(dir), tokensSurface(dir)]) for (const [k, v] of part) out.set(k, v);
  return out;
}

// ------------------------------------------------------------ changesets
/** پکیج‌هایی که changeset منتشرنشده‌شان major است */
export function pendingMajors(root = ROOT) {
  const dir = join(root, ".changeset");
  const majors = new Set();
  if (!existsSync(dir)) return majors;
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md")) {
    const m = readFileSync(join(dir, f), "utf8").match(/^---\n([\s\S]*?)\n---/);
    if (!m) continue;
    for (const line of m[1].split("\n")) {
      const lm = line.match(/^\s*["']?([^"':]+)["']?\s*:\s*["']?(major|minor|patch)["']?\s*$/);
      if (lm && lm[2] === "major") majors.add(lm[1].trim());
    }
  }
  return majors;
}

/** شاخهٔ پشتیبانی بلندمدت؟ (release/v2 ← 2) */
export function ltsMajor(branch) {
  const m = /^release\/v(\d+)$/.exec(branch || "");
  return m ? Number(m[1]) : null;
}

// ------------------------------------------------------------ comparison
/**
 * @returns {string[]} یک خط برای هر تغییر شکستنی غیرمجاز
 */
export function compare(name, before, after, { baseVersion, version, majors, lts }) {
  const problems = [];
  const newMajor = Number(version.split(".")[0]) > Number(baseVersion.split(".")[0]);
  const announced = majors.has(name) || newMajor;
  const why = (item) => {
    const reasons = [];
    if (lts != null) reasons.push(`release/v${lts} is a long-term support branch: no breaking change is allowed there`);
    else {
      if (!announced) reasons.push(`no "major" changeset for ${name}`);
      if (!item.deprecated) reasons.push(`it was not marked @deprecated in ${baseVersion}`);
    }
    return reasons;
  };
  for (const [key, old] of before) {
    const now = after.get(key);
    if (!now) {
      const r = why(old);
      if (r.length) problems.push(`${name}: removed ${key} (published in ${baseVersion}); ${r.join("; ")}`);
      continue;
    }
    if (old.optional === true && now.optional === false) {
      const r = why(old);
      if (r.length) problems.push(`${name}: ${key} became required (optional in ${baseVersion}); ${r.join("; ")}`);
    }
  }
  return problems;
}

// ------------------------------------------------------------ npm baseline
const run = promisify(execFile);
async function npm(...args) {
  const { stdout } = await run("npm", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  return stdout;
}

/** آخرین نسخهٔ منتشرشده‌ای که با آن مقایسه می‌شود: بالاترین نسخهٔ پایدار ‎≤ version‎، اول در همان major */
export function pickBaseline(versions, version) {
  const stable = versions.filter(isStable).filter((v) => cmp(v, version) <= 0).sort(cmp);
  const major = version.split(".")[0];
  const same = stable.filter((v) => v.split(".")[0] === major);
  return (same.length ? same : stable).at(-1) || null;
}

async function fetchBaseline(name, ver, tmp) {
  const out = await npm("pack", `${name}@${ver}`, "--pack-destination", tmp, "--json", "--ignore-scripts");
  const file = JSON.parse(out)[0].filename;
  const dest = join(tmp, name.replace(/[@/]/g, "_"));
  execFileSync("mkdir", ["-p", dest]);
  execFileSync("tar", ["xzf", join(tmp, file), "-C", dest]);
  return join(dest, "package");
}

// ------------------------------------------------------------ main
async function main() {
  const args = process.argv.slice(2);
  const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
  const pkgs = fixedPackages();

  if (opt("--dump")) {
    const p = pkgs.find((x) => x.pkg.name === opt("--dump") || x.dir === opt("--dump"));
    for (const [k, v] of surfaceOf(join(ROOT, "packages", p.dir), p.pkg)) console.log(k, v.deprecated ? "(deprecated)" : "", v.optional === false ? "(required)" : "");
    return;
  }

  const branch = process.env.GITHUB_HEAD_REF || process.env.GITHUB_REF_NAME || (() => { try { return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { encoding: "utf8" }).trim(); } catch { return ""; } })();
  // روی PR، شاخهٔ مقصد تعیین می‌کند LTS است یا نه
  const lts = ltsMajor(process.env.GITHUB_BASE_REF || branch);
  const majors = pendingMajors();
  const against = opt("--against");
  // نسخهٔ منتشرشده زیر node_modules همین مخزن باز می‌شود تا import نوع‌هایش (مثل react) مثل نسخهٔ محلی حل شوند؛
  // در ‎/tmp‎ نوع‌هایی مثل ‎Omit<InputProps, …>‎ به any تبدیل می‌شدند و propهایشان از مقایسه جا می‌افتادند
  const cache = join(ROOT, "node_modules/.cache");
  execFileSync("mkdir", ["-p", cache]);
  const tmp = against ? null : mkdtempSync(join(cache, "kashi-api-"));
  const problems = [];
  let checked = 0;
  try {
    // دریافت نسخه‌های منتشرشده هم‌زمان (هر پکیج یک npm view و در صورت نیاز یک npm pack)
    const bases = await Promise.all(pkgs.map(async ({ dir, pkg }) => {
      const deep = DEEP.has(dir);
      if (against) {
        const baseDir = join(resolve(against), dir);
        if (!existsSync(join(baseDir, "package.json"))) return null;
        const basePkg = readJson(join(baseDir, "package.json"));
        return { baseDir, basePkg, baseVersion: basePkg.version };
      }
      let versions;
      try { versions = JSON.parse(await npm("view", pkg.name, "versions", "--json")); } catch (e) {
        if (/E404/.test(String(e.stderr))) return null; // هنوز منتشر نشده
        throw new Error(`${pkg.name}: could not read versions from npm: ${e.stderr || e.message}`);
      }
      if (!Array.isArray(versions)) versions = [versions];
      const baseVersion = pickBaseline(versions, pkg.version);
      if (!baseVersion) return null;
      if (!deep) return { baseVersion, basePkg: JSON.parse(await npm("view", `${pkg.name}@${baseVersion}`, "--json")) };
      const baseDir = await fetchBaseline(pkg.name, baseVersion, tmp);
      return { baseDir, baseVersion, basePkg: readJson(join(baseDir, "package.json")) };
    }));
    pkgs.forEach(({ dir, pkg }, i) => {
      const base = bases[i];
      if (!base) return;
      const deep = DEEP.has(dir);
      const here = join(ROOT, "packages", dir);
      const missing = [...typeEntries(pkg).values()].filter((f) => !existsSync(join(here, f)));
      if (deep && missing.length) throw new Error(`${pkg.name}: ${missing.join(", ")} missing; run npm run build first`);
      const before = deep ? surfaceOf(base.baseDir, base.basePkg) : manifestSurface(base.basePkg);
      const after = deep ? surfaceOf(here, pkg) : manifestSurface(pkg);
      problems.push(...compare(pkg.name, before, after, { baseVersion: base.baseVersion, version: pkg.version, majors, lts }));
      checked += before.size;
      console.log(`${pkg.name}: ${before.size} items in ${base.baseVersion} → ${after.size} now`);
    });
  } finally {
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  }
  if (problems.length) {
    console.error(`\npublic API: ${problems.length} unannounced breaking change(s):\n  ${problems.join("\n  ")}`);
    console.error(`\nA public name may only disappear in a major version, after it was deprecated in an earlier minor (/docs/versioning/).`);
    console.error(`Restore it (and mark it @deprecated if it should go), or, for the next major, add a "major" changeset once it is deprecated.`);
    process.exit(1);
  }
  console.log(`public API: ${checked} published items checked, no unannounced breaking change${lts != null ? ` (LTS branch release/v${lts})` : ""}`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  main().catch((e) => { console.error(e.message || e); process.exit(1); });
}
