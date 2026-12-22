// نسخهٔ بعدی پکیج‌هایی را که changeset ندارند خودکار حساب و آماده می‌کند (همان قاعدهٔ ports-release.yml):
// اگر نسخهٔ داخل مخزن از آخرین نسخهٔ منتشرشده بزرگ‌تر باشد همان، وگرنه patch یکی بالا می‌رود؛ بدون تغییر در محتوا چیزی منتشر نمی‌شود.
//   node scripts/auto-release.mjs flutter            فقط گزارش (action و version برای GitHub Actions)
//   node scripts/auto-release.mjs flutter --write    نسخه و CHANGELOG را در packages/flutter می‌نویسد
//   node scripts/auto-release.mjs vscode             افزونهٔ ساخته‌شده را با نسخهٔ Open VSX مقایسه می‌کند و در صورت نیاز نسخه را بالا می‌برد
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(import.meta.url), "../..");
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

export function compare(a, b) {
  const [x, y] = [a, b].map((v) => v.match(SEMVER).slice(1).map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}
export const latest = (versions) => versions.filter((v) => SEMVER.test(v)).sort(compare).at(-1) ?? null;
export function bump(version) {
  const [, a, b, c] = version.match(SEMVER);
  return `${a}.${b}.${Number(c) + 1}`;
}

/**
 * repo: نسخهٔ نوشته‌شده در مخزن، published: آخرین نسخهٔ رجیستری، tagged: آخرین تگ، changed: محتوا از آخرین تگ (یا نسخه) عوض شده
 * publish: نسخهٔ تازه. retry: تگ خورده ولی به رجیستری نرسیده (مثلاً انتشار خودکار هنوز در pub.dev روشن نبوده). none: به‌روز است.
 */
export function plan({ repo, published = null, tagged = null, changed }) {
  if (!SEMVER.test(repo)) throw new Error(`version must be x.y.z: ${repo}`);
  const last = latest([published, tagged].filter(Boolean));
  if (!last || compare(repo, last) > 0) return { action: "publish", version: repo };
  if (changed) return { action: "publish", version: bump(last) };
  if (tagged && (!published || compare(tagged, published) > 0)) return { action: "retry", version: tagged };
  return { action: "none", version: last };
}

export function sections(changelog) {
  return changelog.split(/^(?=## )/m).filter((s) => s.startsWith("## ")).map((s) => ({ version: s.match(/^## (\S+)/)[1], text: `${s.trim()}\n` }));
}
/**
 * CHANGELOG مخزن + بخش نسخه‌های patch خودکار قبلی (که فقط در تگشان هستند) + بخش نسخهٔ تازه.
 * «## Unreleased» یادداشت دستی نسخهٔ تازه است و به‌جای فهرست commitها می‌نشیند. چون نسخهٔ خودکار فقط در تگ نوشته می‌شود،
 * همان متن در مخزن می‌ماند؛ اگر پیش‌تر منتشر شده باشد دوباره نمی‌آید.
 */
export function mergeChangelog(current, previous, version, notes) {
  const all = [...sections(previous), ...sections(current)];
  const byVersion = new Map(all.filter((s) => SEMVER.test(s.version)).map((s) => [s.version, s.text]));
  const body = (text) => text.replace(/^## .*\n+/, "").trim();
  const released = new Set([...byVersion.values()].map(body));
  const written = sections(current).filter((s) => /^\[?unreleased\]?$/i.test(s.version)).map((s) => body(s.text)).find((t) => t && !released.has(t));
  if (!byVersion.has(version)) byVersion.set(version, `## ${version}\n\n${written ?? (notes.length ? notes : ["Maintenance release."]).map((n) => `- ${n}`).join("\n")}\n`);
  return [...byVersion.keys()].sort(compare).reverse().map((v) => byVersion.get(v)).join("\n");
}

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
const output = (values) => {
  for (const [k, v] of Object.entries(values)) {
    console.log(`${k}=${v}`);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${v}\n`);
  }
};
async function registry(url) {
  const res = await fetch(url);
  if (res.status === 404) return null;
  // خطای موقت رجیستری نباید «منتشر نشده» خوانده شود
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

// ---------- Flutter ----------

const PKG = "packages/flutter";
// آنچه به دست کاربر پکیج می‌رسد؛ تغییر فقط در تست یا ابزار ساخت نسخهٔ تازه نمی‌سازد
const SHIPPED = ["lib", "fonts", "README.md", "LICENSE", "example/lib"].map((p) => `${PKG}/${p}`);
const withoutVersion = (pubspec) => pubspec.replace(/^version: .*$/m, "");

async function flutter(write) {
  const pubspec = readFileSync(join(ROOT, PKG, "pubspec.yaml"), "utf8");
  const repo = pubspec.match(/^version: (\S+)$/m)[1];
  const published = latest(((await registry("https://pub.dev/api/packages/kashi"))?.versions ?? []).map((v) => v.version));
  const tagged = latest(git("ls-remote", "--tags", "origin", "refs/tags/flutter-v*").split("\n").map((l) => l.split("refs/tags/flutter-v")[1] ?? ""));
  let changed = false;
  if (tagged) {
    const tag = `refs/tags/flutter-v${tagged}`;
    git("fetch", "--quiet", "origin", `${tag}:${tag}`);
    changed = git("diff", "--name-only", tag, "HEAD", "--", ...SHIPPED) !== "" || withoutVersion(git("show", `${tag}:${PKG}/pubspec.yaml`)) !== withoutVersion(git("show", `HEAD:${PKG}/pubspec.yaml`));
  }
  const next = plan({ repo, published, tagged, changed });
  console.log(`flutter: repo ${repo}, pub.dev ${published ?? "-"}, tag ${tagged ?? "-"}, changed since tag: ${changed}`);
  output({ ...next, tag: `flutter-v${next.version}` });
  if (!write || next.action !== "publish") return;
  const tag = tagged && `refs/tags/flutter-v${tagged}`;
  const notes = tag ? [...new Set(git("log", "--no-merges", "--format=%s", `${tag}..HEAD`, "--", ...SHIPPED, `${PKG}/pubspec.yaml`).split("\n").filter(Boolean))] : [];
  const path = join(ROOT, PKG, "CHANGELOG.md");
  writeFileSync(join(ROOT, PKG, "pubspec.yaml"), pubspec.replace(/^version: .*$/m, `version: ${next.version}`));
  writeFileSync(path, mergeChangelog(readFileSync(path, "utf8"), tag ? git("show", `${tag}:${PKG}/CHANGELOG.md`) : "", next.version, notes));
}

// ---------- VS Code ----------

/** محتوای افزونه بدون چیزهایی که با هر بسته‌بندی عوض می‌شوند: نسخه، manifest ساختهٔ vsce و CHANGELOG */
export function vsixDigest(files) {
  const hash = createHash("sha256");
  for (const name of Object.keys(files).sort()) {
    if (!name.startsWith("extension/") || /^extension\/changelog\.md$/i.test(name)) continue;
    let body = files[name];
    if (name === "extension/package.json") body = Buffer.from(JSON.stringify({ ...JSON.parse(body), version: undefined }));
    hash.update(`${name}\0${body.length}\0`).update(body);
  }
  return hash.digest("hex");
}
function unzip(path) {
  const run = (...args) => execFileSync("unzip", args, { maxBuffer: 1 << 28 });
  const names = run("-Z1", path).toString().split("\n").filter((n) => n.startsWith("extension/") && !n.endsWith("/"));
  return Object.fromEntries(names.map((n) => [n, run("-p", path, n.replace(/[[\]*?\\]/g, "\\$&"))]));
}

async function vscode() {
  const file = join(ROOT, "apps/vscode/package.json");
  const source = readFileSync(file, "utf8");
  const repo = JSON.parse(source).version;
  const live = await registry("https://open-vsx.org/api/kashi-ui/kashi-vscode");
  let changed = true;
  let previous = "";
  if (live) {
    const dir = mkdtempSync(join(tmpdir(), "kashi-vsix-"));
    try {
      const res = await fetch(live.files.download);
      if (!res.ok) throw new Error(`${live.files.download}: HTTP ${res.status}`);
      writeFileSync(join(dir, "live.vsix"), Buffer.from(await res.arrayBuffer()));
      const files = unzip(join(dir, "live.vsix"));
      previous = files[Object.keys(files).find((n) => /^extension\/changelog\.md$/i.test(n))]?.toString() ?? "";
      changed = vsixDigest(files) !== vsixDigest(unzip(join(ROOT, "apps/docs/public/downloads/kashi-vscode.vsix")));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  const next = plan({ repo, published: live?.version ?? null, changed });
  console.log(`vscode: repo ${repo}, Open VSX ${live?.version ?? "-"}, changed: ${changed}`);
  output(next);
  if (next.version === repo) return;
  writeFileSync(file, source.replace(/("version": ")[^"]+"/, `$1${next.version}"`));
  if (next.action !== "publish") return;
  const log = join(ROOT, "apps/vscode/CHANGELOG.md");
  const kashi = JSON.parse(readFileSync(join(ROOT, "packages/react/package.json"), "utf8")).version;
  writeFileSync(log, `# Changelog\n\n${mergeChangelog(readFileSync(log, "utf8"), previous, next.version, [`Completion, docs and snippets updated for Kashi ${kashi}.`])}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, flag] = process.argv.slice(2);
  if (command === "flutter") await flutter(flag === "--write");
  else if (command === "vscode") await vscode();
  else {
    console.error("usage: node scripts/auto-release.mjs flutter [--write] | vscode");
    process.exit(1);
  }
}
