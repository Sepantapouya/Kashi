// kashi-codemod migrate --from mui|antd [paths...]
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve, extname } from "node:path";
import { createInterface } from "node:readline/promises";
import { migrateProject, applyPackageSuggestions, VERSION } from "./run.mjs";
import { unifiedDiff } from "./diff.mjs";
import { reportHtml, reportText } from "./report.mjs";

export const MIGRATE_HELP = `Usage: kashi-codemod migrate --from <mui|antd> [paths...] [options]

  Move a React project from MUI (Material UI) or Ant Design to Kashi.

  --from <mui|antd>        source library (required)
  --dry-run                print a diff, write nothing
  --report[=<path>]        write <path>.json and <path>.html (default: kashi-migration-report)
  --interactive, -i        review each file's diff and accept or skip it
  --update-package-json    add @kashi-ui/react and @kashi-ui/css; remove libraries no longer imported
  --no-gitignore           also process files that .gitignore excludes
  --force                  write even when git has uncommitted changes
  --json                   print the JSON report to stdout

Files are found with git (respecting .gitignore) and every workspace of a monorepo is
handled. Nothing is changed that the tool is not sure about: those places get a
"TODO(kashi-migrate)" comment and show up in the report with file, line and a guide.`;

export async function runMigrate(argv) {
  const opts = { paths: [], from: null, dryRun: false, report: null, interactive: false, updatePkg: false, gitignore: true, force: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--from") opts.from = argv[++i];
    else if (a.startsWith("--from=")) opts.from = a.slice(7);
    else if (a === "--dry-run" || a === "--dry") opts.dryRun = true;
    else if (a === "--report") opts.report = "kashi-migration-report";
    else if (a.startsWith("--report=")) opts.report = a.slice(9).replace(/\.(json|html)$/, "");
    else if (a === "--interactive" || a === "-i") opts.interactive = true;
    else if (a === "--update-package-json") opts.updatePkg = true;
    else if (a === "--no-gitignore") opts.gitignore = false;
    else if (a === "--force") opts.force = true;
    else if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") { console.log(MIGRATE_HELP); return 0; }
    else if (a.startsWith("-")) { console.error(`Unknown option ${a}\n\n${MIGRATE_HELP}`); return 2; }
    else opts.paths.push(a);
  }
  if (opts.from !== "mui" && opts.from !== "antd") { console.error(`--from mui یا --from antd لازم است.\n\n${MIGRATE_HELP}`); return 2; }
  if (!opts.paths.length) opts.paths = ["."];
  const log = (...m) => { if (!opts.json) console.error(...m); };

  let run;
  try {
    run = migrateProject({ from: opts.from, paths: opts.paths, useGitignore: opts.gitignore, dryRun: opts.dryRun });
  } catch (e) {
    console.error(`✗ ${e.message}`);
    return 2;
  }
  const { results, report, packages } = run;
  const changed = results.filter((r) => r.changed);
  const writing = !opts.dryRun;

  if (report.gitDirty === null) log("! این پوشه در git نیست؛ پیش از اجرا یک نسخهٔ پشتیبان بگیرید تا بشود تغییرها را برگرداند.");
  else if (report.gitDirty.length && writing && !opts.force) {
    console.error(`✗ git تمیز نیست (${report.gitDirty.length} فایل ثبت‌نشده). اول commit یا stash کنید تا تغییرهای ابزار جدا دیده شوند، یا --force بدهید. برای دیدن تغییرها بدون نوشتن: --dry-run`);
    return 1;
  } else if (report.gitDirty.length) log(`! git تمیز نیست (${report.gitDirty.length} فایل ثبت‌نشده).`);

  let accepted = changed;
  if (opts.interactive && writing) {
    if (!process.stdin.isTTY) { console.error("✗ --interactive ترمینال تعاملی می‌خواهد"); return 2; }
    const rl = createInterface({ input: process.stdin, output: process.stderr });
    accepted = await pickInteractive(changed, ...terminalIO(rl, process.stderr));
    rl.close();
  }

  if (opts.dryRun) {
    for (const r of changed) process.stdout.write(unifiedDiff(r.original, r.code, r.path, { color: process.stdout.isTTY && !opts.json }));
  } else {
    for (const r of accepted) writeFileSync(r.file, r.code);
    if (opts.updatePkg) applyPackageSuggestions(packages);
  }

  for (const r of results) {
    if (r.error) log(`  ✗ ${r.path}: ${r.error}`);
    for (const m of r.manual) if (m.severity !== "review") log(`  ! ${r.path}:${m.line}:${m.column} ${m.message}`);
  }
  if (opts.report) {
    const base = resolve(opts.report);
    mkdirSync(dirname(base), { recursive: true });
    writeFileSync(base + ".json", JSON.stringify(report, null, 2) + "\n");
    writeFileSync(base + ".html", reportHtml(report));
    log(`\nگزارش: ${base}.html و ${base}.json`);
  }
  for (const p of packages) {
    if (p.add.length) log(`\n${p.path}: npm i ${p.add.map((a) => a.name).join(" ")}`);
    if (p.remove.length) log(`${p.path}: npm rm ${p.remove.join(" ")}`);
  }
  if (opts.json) process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  log(`\n@kashi-ui/codemod ${VERSION} · ${opts.from === "mui" ? "MUI" : "Ant Design"} ← کاشی${opts.dryRun ? " (اجرای آزمایشی، چیزی نوشته نشد)" : `، ${accepted.length} فایل نوشته شد`}`);
  log(reportText(report));
  return results.some((r) => r.error) ? 1 : 0;
}

/**
 * پرسش فایل‌به‌فایل در --interactive: diff رنگی، تعداد تبدیل و کار دستی، و پاسخ y / n / a / q.
 * ask(question) پاسخ کاربر را برمی‌گرداند و write(text) diff را چاپ می‌کند؛ جدا تا بی‌ترمینال هم تست شود.
 */
export async function pickInteractive(changed, ask, write) {
  const accepted = [];
  let all = false;
  for (const r of changed) {
    if (all) { accepted.push(r); continue; }
    write("\n" + unifiedDiff(r.original, r.code, r.path, { color: true }));
    const manual = r.manual.filter((m) => m.severity !== "review").length;
    const ans = (await ask(`${r.path}: ${r.changes.length} تبدیل${manual ? `، ${manual} کار دستی` : ""}. بنویسم؟ [y]es / [n]o / [a]ll / [q]uit `)).trim().toLowerCase();
    if (ans === "q") break;
    if (ans === "a") { all = true; accepted.push(r); }
    else if (ans === "y" || ans === "yes" || ans === "") accepted.push(r);
  }
  return accepted;
}

/** پرسش و چاپ برای pickInteractive روی یک readline و یک جریان خروجی */
export function terminalIO(rl, out) {
  return [(q) => rl.question(q), (t) => out.write(t)];
}
