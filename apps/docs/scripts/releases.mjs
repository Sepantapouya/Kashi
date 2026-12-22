// تاریخچهٔ نسخه‌ها را از گیت و CHANGELOG ها می‌سازد → src/data/releases.json
// هر کامیت به نسخه‌ای تعلق می‌گیرد که در همان لحظه در packages/react/package.json بود.
// روی کلون کم‌عمق (مثل Vercel) تاریخچهٔ کامل نیست؛ آن‌وقت فایل موجود دست نمی‌خورد.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");
const out = join(here, "../src/data/releases.json");
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

const isShallow = () => {
  try { return git("rev-parse", "--is-shallow-repository").trim() !== "false"; } catch { return true; /* گیت در دسترس نیست */ }
};
let shallow = isShallow();
// روی سرور ساخت (Vercel) مخزن کم‌عمق کلون می‌شود؛ تاریخچهٔ کامل را خودمان می‌گیریم تا فهرست نسخه‌ها
// همیشه با آخرین انتشار ساخته شود، نه اینکه به فایل ثبت‌شدهٔ قدیمی بسنده کند.
// اول از origin، و اگر نبود یا اجازه نداشت، از نشانی عمومی مخزن.
if (shallow) {
  for (const remote of ["origin", "https://github.com/Sepantapouya/Kashi.git"]) {
    try {
      execFileSync("git", ["fetch", "--unshallow", "--tags", "--quiet", remote], { cwd: root, stdio: "ignore", timeout: 120_000 });
    } catch { /* ریموت در دسترس نیست؛ بعدی */ }
    shallow = isShallow();
    if (!shallow) { console.log(`releases: fetched full git history from ${remote === "origin" ? "origin" : "GitHub"}`); break; }
  }
}
if (shallow) {
  console.log(`releases: no full git history${existsSync(out) ? ", keeping existing releases.json" : ""}`);
  if (!existsSync(out)) writeFileSync(out, JSON.stringify({ versions: [], unreleased: [] }));
  process.exit(0);
}

// ---------- کامیت‌ها ----------
const SEP = "\u001f", END = "\u001e";
const raw = git("log", "--reverse", `--format=%H${SEP}%h${SEP}%aI${SEP}%an${SEP}%s${SEP}%b${END}`, "--shortstat");
const commits = [];
for (const chunk of raw.split(END)) {
  const text = chunk.trim();
  if (!text) continue;
  // --shortstat بعد از END کامیت قبلی می‌آید
  const statMatch = /^(\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?/m.exec(text);
  if (statMatch && commits.length && !text.includes(SEP)) {
    Object.assign(commits[commits.length - 1], { files: +statMatch[1], added: +(statMatch[2] || 0), removed: +(statMatch[3] || 0) });
    continue;
  }
  let body = text;
  if (statMatch && commits.length) {
    const s = /^\s*(\d+) files? changed(?:, (\d+) insertions?\(\+\))?(?:, (\d+) deletions?\(-\))?\s*/.exec(body);
    if (s) {
      Object.assign(commits[commits.length - 1], { files: +s[1], added: +(s[2] || 0), removed: +(s[3] || 0) });
      body = body.slice(s[0].length);
    }
  }
  const [sha, short, date, author, subject, message = ""] = body.split(SEP);
  const details = message
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^Co-Authored-By:/i.test(l));
  commits.push({ sha, short, date, author, subject, details, files: 0, added: 0, removed: 0 });
}

// نسخهٔ هر کامیت، همه با یک بار صدا زدن گیت (برای هر کامیت جدا، یک دقیقه از بیلد را می‌گرفت)
const blobs = execFileSync("git", ["cat-file", "--batch"], { cwd: root, input: commits.map((c) => `${c.sha}:packages/react/package.json\n`).join(""), maxBuffer: 1 << 28 });
let at = 0;
for (const c of commits) {
  const eol = blobs.indexOf(10, at), size = /^[0-9a-f]+ blob (\d+)$/.exec(blobs.toString("utf8", at, eol))?.[1];
  at = eol + 1;
  c.version = null;
  if (size === undefined) continue; // این کامیت هنوز پکیج را نداشت
  try { c.version = JSON.parse(blobs.toString("utf8", at, at + +size)).version ?? null; } catch { /* فایل ناقص در آن کامیت */ }
  at += +size + 1;
}

// ---------- CHANGELOG ها ----------
// همهٔ پکیج‌هایی که با یک شماره منتشر می‌شوند؛ اول آن‌ها که خواننده بیشتر می‌شناسد (یادداشت یکسان یک بار می‌آید)
const FIRST = ["react", "css", "persian", "tokens", "bank-logos"];
const fixed = new Set(JSON.parse(readFileSync(join(root, ".changeset/config.json"), "utf8")).fixed.flat().map((n) => n.replace("@kashi-ui/", "")));
const PACKAGES = [...FIRST, ...readdirSync(join(root, "packages")).filter((p) => fixed.has(p) && !FIRST.includes(p)).sort()];
const notes = {};
for (const pkg of PACKAGES) {
  const file = join(root, "packages", pkg, "CHANGELOG.md");
  if (!existsSync(file)) continue;
  let version = null, kind = null, bullet = null, code = false;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (/^\s*```/.test(line)) { code = !code; continue; }
    if (code) continue;
    const v = /^## (\d+\.\d+\.\d+)/.exec(line);
    if (v) { version = v[1]; kind = null; bullet = null; continue; }
    const k = /^### (Major|Minor|Patch) Changes/.exec(line);
    if (k) { kind = k[1].toLowerCase(); bullet = null; continue; }
    if (!version || !kind) continue;
    if (/^- /.test(line)) {
      const text = line.slice(2).replace(/^[0-9a-f]{7}: /, "").trim();
      if (/^Updated dependencies/.test(text) || /^@kashi-ui\/[\w-]+@/.test(text)) { bullet = null; continue; }
      bullet = { kind, text, sub: [], packages: [pkg] };
      const list = (notes[version] = notes[version] || []);
      const dup = list.find((b) => b.text === text);
      if (dup) { if (!dup.packages.includes(pkg)) dup.packages.push(pkg); bullet = null; } else list.push(bullet);
    } else if (/^\s+- /.test(line) && bullet) {
      const sub = line.trim().slice(2);
      if (!/^@kashi-ui\//.test(sub)) bullet.sub.push(sub);
    } else if (/^\s+[^\s|]/.test(line) && bullet) bullet.sub.push(line.trim()); // پاراگراف‌های بعدی همان یادداشت
  }
}

// ---------- گروه‌بندی بر اساس نسخه ----------
// انتشار هر نسخه، اولین کامیتی است که نسخه را از همهٔ قبلی‌ها بالاتر برد. شاخه‌های موازی در فهرست زمانی قاطی می‌شوند و
// نسخهٔ قدیمی‌تر را دوباره نشان می‌دهند (۲٫۲۴٫۰ پنج بار در صفحه آمده بود)، پس برگشت به نسخهٔ قبلی انتشار حساب نمی‌شود.
// هر کامیت مال اولین انتشاری است که در تاریخچهٔ خودش آن را دارد؛ بقیه «منتشرنشده» هستند.
const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split(/[.-]/).map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
};
const versions = [];
const left = new Map(commits.map((c) => [c.sha, c]));
let top = null;
for (const c of commits) {
  if (!c.version || (top && !newer(c.version, top))) continue;
  const before = versions.at(-1)?.sha;
  const inside = new Set(git("rev-list", c.sha, ...(before ? [`^${before}`] : [])).split("\n"));
  const own = [...left.values()].filter((x) => inside.has(x.sha));
  own.forEach((x) => left.delete(x.sha));
  versions.push({ version: c.version, date: c.date, releaseCommit: c.short, commits: own, sha: c.sha });
  top = c.version;
}
versions.forEach((v) => delete v.sha);
const unreleased = [...left.values()];
for (const v of versions) v.notes = notes[v.version] || [];

const slim = (c) => ({ sha: c.sha, short: c.short, date: c.date, author: c.author, subject: c.subject, details: c.details, files: c.files, added: c.added, removed: c.removed });
const data = {
  generated: commits.length ? commits[commits.length - 1].date : null,
  totals: { commits: commits.length, versions: versions.length, added: commits.reduce((a, c) => a + c.added, 0), first: commits[0] && commits[0].date },
  unreleased: unreleased.reverse().map(slim),
  versions: versions.reverse().map((v) => Object.assign({}, v, { commits: v.commits.slice().reverse().map(slim) })),
};
writeFileSync(out, JSON.stringify(data, null, 1) + "\n");
console.log(`releases: ${versions.length} versions, ${commits.length} commits, ${unreleased.length} unreleased`);
