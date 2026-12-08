// ورودی بدون node: برای مرورگر (زمین بازی مستندات) و هر محیطی که fs ندارد.
import { migrateSources } from "./migrate/batch.mjs";
import { buildReport } from "./migrate/report.mjs";

export { migrateSource, LIBRARIES } from "./migrate/index.mjs";
export { migrateSources, projectFacts } from "./migrate/batch.mjs";
export { buildReport } from "./migrate/report.mjs";
export { unifiedDiff } from "./migrate/diff.mjs";
export { splitDiff, diffStat, diffHtml, manualHtml, summaryHtml, codeHtml, VIEW_CSS, esc, fa } from "./migrate/view.mjs";

/**
 * مهاجرت یک تکه کد (یا چند فایل) در حافظه با همان دو گذر CLI، به‌همراه گزارش.
 * @param {{ file: string, code: string }[]} files
 * @param {"mui"|"antd"} from
 * @param {{ antdMajor?: number|null }} [o]
 */
export function migrateInMemory(files, from, o = {}) {
  const { facts, outputs } = migrateSources(from, files, o);
  const results = outputs.map((r, i) => ({ path: files[i].file, original: files[i].code, ...r, changed: r.code !== files[i].code }));
  const report = buildReport({
    from, root: "", version: "", dryRun: true, styleFindings: [], packages: [],
    files: results.map((r) => ({ path: r.path, package: null, changed: r.changed, stats: r.stats, changes: r.changes, manual: r.manual, error: r.error })),
  });
  return { facts, results, report };
}
