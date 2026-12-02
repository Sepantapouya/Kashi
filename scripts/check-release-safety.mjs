// نگهبان ریلیز: جلوی تکرار شکست بی‌صدای «Version PR or publish» را می‌گیرد.
// ۱. changesets/action باید commit نسخه را با git push بفرستد، نه با API گیت‌هاب: commit نسخه خروجی پلاگین فیگما
//    (~۲۵ مگابایت) را دارد و مسیر API آن را در یک درخواست می‌فرستد که بی هیچ پیامی شکست خورد (دسامبر ۲۰۲۶، اجرای #301).
// ۲. هیچ فایلی در مخزن نباید از ۵۰ مگابایت بزرگ‌تر شود؛ git push برای هر فایل سقف ۱۰۰ مگابایت دارد.
import { readFileSync, statSync } from "node:fs";
import { execSync } from "node:child_process";

const problems = [];
const release = readFileSync(".github/workflows/release.yml", "utf8");
if (!/^\s*push-with-git-cli:\s*true\s*$/m.test(release)) problems.push("release.yml: changesets/action needs `push-with-git-cli: true`");

const LIMIT = 50 * 1024 * 1024;
for (const f of execSync("git ls-files -z").toString().split("\0").filter(Boolean)) {
  let size = 0;
  try { size = statSync(f).size; } catch { continue; }
  if (size > LIMIT) problems.push(`${f}: ${(size / 1048576).toFixed(1)} MB (limit 50 MB)`);
}

if (problems.length) {
  console.error("release safety:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log("release safety: git push mode on, no file over 50 MB");
