#!/usr/bin/env node
// کانال انتشار: از کدام شاخه با کدام dist-tag در npm منتشر شود (RELEASING.md، «وصلهٔ نسخهٔ اصلی قدیمی»).
//
//   main          ← latest   (نسخهٔ اصلی فعلی)
//   release/vN    ← vN-lts   (پشتیبانی بلندمدت نسخهٔ اصلی قبلی؛ هرگز latest، تا نصب پیش‌فرض کاربران به نسخهٔ قدیمی برنگردد)
//
// پیش از انتشار و در CI این‌ها را هم می‌سنجد و با پیام روشن شکست می‌خورد:
//   - baseBranch در ‎.changeset/config.json‎ همین شاخه است (وگرنه changeset تغییرها را با شاخهٔ اشتباه می‌سنجد)؛
//   - روی release/vN همهٔ پکیج‌های گروه fixed در نسخهٔ N.x هستند و هیچ changeset از نوع major منتظر نیست.
//
//   node scripts/release-channel.mjs                    چاپ dist-tag شاخهٔ فعلی
//   node scripts/release-channel.mjs --github-output    همان، به‌علاوهٔ tag=… در ‎$GITHUB_OUTPUT‎
//   node scripts/release-channel.mjs --branch release/v2
import { readFileSync, appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fixedPackages, pendingMajors, ltsMajor } from "./api-surface.mjs";

/** @returns {{ tag: string, problems: string[] }} */
export function channel({ branch, baseBranch, versions, majors }) {
  const problems = [];
  const lts = ltsMajor(branch);
  if (branch !== "main" && lts == null) {
    return { tag: null, problems: [`${branch}: packages are published only from main (dist-tag latest) or release/vN (dist-tag vN-lts)`] };
  }
  if (baseBranch !== branch) {
    problems.push(`.changeset/config.json has baseBranch "${baseBranch}" but this is ${branch}; set it to "${branch}" on this branch`);
  }
  if (lts == null) return { tag: "latest", problems };
  const off = Object.entries(versions).filter(([, v]) => Number(v.split(".")[0]) !== lts);
  for (const [name, v] of off) problems.push(`${name} is ${v} on release/v${lts}; a long-term support branch only publishes ${lts}.x`);
  for (const name of majors) problems.push(`.changeset has a "major" change for ${name}; release/v${lts} takes only patch and minor fixes (major changes go to main)`);
  return { tag: `v${lts}-lts`, problems };
}

function currentBranch() {
  // روی PR شاخهٔ مقصد مهم است (PR به release/v2 همان قانون‌های release/v2 را دارد)
  if (process.env.GITHUB_BASE_REF) return process.env.GITHUB_BASE_REF;
  if (process.env.GITHUB_REF_NAME) return process.env.GITHUB_REF_NAME;
  try { return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { encoding: "utf8" }).trim(); } catch { return ""; }
}

function main() {
  const args = process.argv.slice(2);
  const cfg = JSON.parse(readFileSync(".changeset/config.json", "utf8"));
  // شاخهٔ کاری محلی (feat/…) نه main است و نه release/vN: آن را با شاخه‌ای که changeset به آن تکیه دارد می‌سنجیم
  let branch = args.includes("--branch") ? args[args.indexOf("--branch") + 1] : currentBranch();
  if (branch !== "main" && ltsMajor(branch) == null && !args.includes("--branch")) branch = cfg.baseBranch;
  const versions = Object.fromEntries(fixedPackages().map(({ pkg }) => [pkg.name, pkg.version]));
  const { tag, problems } = channel({ branch, baseBranch: cfg.baseBranch, versions, majors: pendingMajors() });
  if (problems.length) {
    console.error(`release channel (${branch}):\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  console.log(tag);
  if (args.includes("--github-output")) appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) main();
