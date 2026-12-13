// نگهبان ریلیز: جلوی تکرار شکست بی‌صدای «Version PR or publish» را می‌گیرد.
// ۱. changesets/action باید commit نسخه را با git push بفرستد، نه با API گیت‌هاب: commit نسخه خروجی پلاگین فیگما
//    (~۲۵ مگابایت) را دارد و مسیر API آن را در یک درخواست می‌فرستد که بی هیچ پیامی شکست خورد (دسامبر ۲۰۲۶، اجرای #301).
// ۲. هیچ فایلی در مخزن نباید از ۵۰ مگابایت بزرگ‌تر شود؛ git push برای هر فایل سقف ۱۰۰ مگابایت دارد.
// ۳. هیچ فایل commit‌شده‌ای (جز CHANGELOG) نسخهٔ یک پکیج کاشی را ثابت نکند (مثل «@kashi-ui/persian@‏<نسخه>»): PR نسخه
//    آن را عوض می‌کند و هر بررسی «فایل تولیدی به‌روز است» روی همهٔ PRهای نسخه می‌شکند (vectors.json، PR #73).
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { execSync } from "node:child_process";

const problems = [];
const release = readFileSync(".github/workflows/release.yml", "utf8");
if (!/^\s*push-with-git-cli:\s*true\s*$/m.test(release)) problems.push("release.yml: changesets/action needs `push-with-git-cli: true`");
// ۴. dist-tag از scripts/release-channel.mjs می‌آید (main ← latest، release/vN ← vN-lts) و به changeset publish می‌رسد؛
//    بدون آن، وصلهٔ نسخهٔ اصلی قدیمی روی latest می‌نشیند و نصب پیش‌فرض همه را به عقب برمی‌گرداند.
if (!/^\s*publish-script:\s*npm run release -- --tag \$\{\{\s*steps\.channel\.outputs\.tag\s*\}\}\s*$/m.test(release) || !/release-channel\.mjs --branch/.test(release)) {
  problems.push("release.yml: publish needs the dist-tag from scripts/release-channel.mjs (`publish-script: npm run release -- --tag ${{ steps.channel.outputs.tag }}`)");
}
const releaseScript = JSON.parse(readFileSync("package.json", "utf8")).scripts?.release || "";
if (!/changeset publish$/.test(releaseScript.trim())) problems.push("package.json: the release script must end with `changeset publish`, so the --tag from release.yml reaches it");

const LIMIT = 50 * 1024 * 1024;
for (const f of execSync("git ls-files -z", { maxBuffer: 256 * 1024 * 1024 }).toString().split("\0").filter(Boolean)) {
  let size = 0;
  try { size = statSync(f).size; } catch { continue; }
  if (size > LIMIT) problems.push(`${f}: ${(size / 1048576).toFixed(1)} MB (limit 50 MB)`);
}

const names = readdirSync("packages").filter((p) => existsSync(`packages/${p}/package.json`)).map((p) => JSON.parse(readFileSync(`packages/${p}/package.json`, "utf8")).name).filter((n) => n?.startsWith("@kashi-ui/"));
const pinned = new RegExp(`(${names.map((n) => n.replace(/[/@-]/g, "\\$&")).join("|")})@\\d+\\.\\d+\\.\\d+`);
for (const f of execSync("git ls-files -z", { maxBuffer: 256 * 1024 * 1024 }).toString().split("\0").filter(Boolean)) {
  if (/(^|\/)CHANGELOG\.md$/.test(f) || /\.(png|jpe?g|webp|gif|mp4|webm|ttf|otf|woff2?|zip|glif)$/.test(f)) continue;
  let text;
  try { if (statSync(f).size > 20 * 1024 * 1024) continue; text = readFileSync(f, "utf8"); } catch { continue; }
  const m = text.match(pinned);
  if (m) problems.push(`${f}: pins a package version (${m[0]}); the version PR changes it. Drop the version or regenerate the file in version-packages.`);
}

if (problems.length) {
  console.error("release safety:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log("release safety: git push mode on, dist-tag from the release channel, no file over 50 MB, no pinned package versions");
