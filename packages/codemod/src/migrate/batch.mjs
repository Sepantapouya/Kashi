// مهاجرت چند فایل در حافظه با دو گذر. خالص (بدون node:fs) تا در مرورگر هم اجرا شود (زمین بازی مستندات، رابط --ui).
import { migrateSource } from "./index.mjs";

/**
 * حقایق پروژه که روی تبدیل اثر دارند
 * @param {"mui"|"antd"} from
 * @param {{ file: string, code: string }[]} sources
 * @param {{ antdMajor?: number|null }} [o]
 */
export function projectFacts(from, sources, { antdMajor = null } = {}) {
  const all = sources.map((s) => s.code).join("\n");
  const facts = {};
  if (from === "mui") {
    facts.rtlFlip = /stylis-plugin-rtl|direction\s*:\s*["']rtl["']/.test(all);
    if (/AdapterDateFns/.test(all)) facts.muiDateAdapter = { kind: "date" };
    else if (/AdapterMomentJalaali/.test(all)) facts.muiDateAdapter = { kind: "moment", source: "moment-jalaali" };
    else if (/AdapterMoment/.test(all)) facts.muiDateAdapter = { kind: "moment", source: "moment" };
    else if (/AdapterDayjs/.test(all)) facts.muiDateAdapter = { kind: "dayjs", source: "dayjs" };
  } else {
    facts.antdRtl = /direction=\{?\s*["']rtl["']/.test(all);
    if (antdMajor != null) facts.antdMajor = antdMajor;
  }
  facts.hasToaster = /\bToaster\b[^;]*from\s*["']@kashi-ui\/react["']|import\s*\{[^}]*\bToaster\b[^}]*\}\s*from\s*["']@kashi-ui\/react["']/.test(all);
  return facts;
}

/**
 * گذر اول می‌فهمد چه از کتابخانه می‌ماند، گذر دوم با این حقایق
 * (مثلاً «Provider را بردار چون دیگر کامپوننتی نمانده») اجرا می‌شود.
 * @param {"mui"|"antd"} from
 * @param {{ file: string, code: string }[]} sources
 * @param {{ antdMajor?: number|null }} [o]
 */
export function migrateSources(from, sources, o = {}) {
  const facts0 = projectFacts(from, sources, o);
  const pass1 = sources.map((s) => migrateSource(s.code, s.file, { from, facts: facts0 }));
  const left = pass1.flatMap((r) => r.libraryRefs ?? []);
  const facts = {
    ...facts0,
    libGone: left.every((x) => x.infra),
    pickersGone: !left.some((x) => x.picker && !/LocalizationProvider|^Adapter/.test(x.name)),
    usedToast: pass1.some((r) => r.changes.some((c) => c.rule === "message" || c.rule === "notification")),
  };
  const outputs = sources.map((s) => migrateSource(s.code, s.file, { from, facts }));
  return { facts, outputs };
}
