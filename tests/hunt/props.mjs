// دادهٔ خراب به همهٔ کامپوننت‌های React: propهای واقعیِ نمونه‌های مستندات یکی‌یکی و دوتادوتا خراب می‌شوند.
// یافته: خطا (صفحهٔ سفید)، متن خرابی که کاربر می‌بیند (NaN، undefined…)، یا خروجی چنان بزرگ که مرورگر را قفل کند.
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { Findings, JUNK, ROOT, random } from "./lib.mjs";

const EPOCH = new Date(-62135596800000); // 0001-01-01، مقدار خالی تاریخ در ‎.NET
const kindOf = (v) => (Array.isArray(v) ? "array" : v instanceof Date ? "date" : v == null ? "none" : typeof v);
const BAD = {
  array: [["undefined", undefined], ["null", null], ["[]", []], ["[null]", [null]]],
  date: [["undefined", undefined], ["null", null], ["Invalid Date", new Date(NaN)], ["0001-01-01", EPOCH]],
  number: [["undefined", undefined], ["null", null], ["NaN", NaN], ["-1", -1], ["0", 0], ["1.5", 1.5], ["5000", 5000], ["Infinity", Infinity]],
  string: [["undefined", undefined], ["null", null], ['""', ""]],
};
/** فقط آنچه کاربر می‌بیند یا می‌شنود: متن و نام دسترس‌پذیری، نه ویژگی‌های فنی مثل max */
const seen = (html) => [html.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>/g, " "), ...[...html.matchAll(/\saria-(?:label|valuetext|description)="([^"]*)"/g)].map((m) => m[1])].join(" ¦ ");

/** cases: نام کامپوننت ← { C, props: [نمونه‌های prop] }؛ render: (C, props) → HTML */
export function fuzz(cases, render, { seed, pairs = 12 } = {}) {
  const out = new Findings();
  let renders = 0;
  const probe = (C, props, clean) => {
    renders++;
    const t = performance.now();
    let html;
    try { html = render(C, props); } catch (e) { return `خطا: ${e.message.slice(0, 160)}`; }
    const m = seen(html).match(JUNK);
    if (m && !clean) return `متن خراب: …${seen(html).slice(Math.max(0, m.index - 40), m.index + 24)}…`;
    if (html.length > 3e6 || performance.now() - t > 3000) return `خروجی خیلی بزرگ یا کند: ${html.length} نویسه`;
    return null;
  };
  for (const [name, { C, props: samples }] of [...cases].sort(([a], [b]) => a.localeCompare(b))) {
    const best = new Map(); // هر prop یک بار، از نمونه‌ای که واقعاً مقدار دارد
    for (const p of samples) for (const k of Object.keys(p)) if (!best.has(k) || best.get(k)[k] == null) best.set(k, p);
    const singles = [];
    for (const [k, p] of best) {
      const list = BAD[kindOf(p[k])];
      if (!list || k === "children" || k === "key" || k === "ref") continue;
      let base;
      try { base = render(C, p); } catch { continue; } // بیرون از والدش ساخته نمی‌شود
      const clean = JUNK.test(seen(base));
      for (const [label, v] of list) {
        const bad = probe(C, { ...p, [k]: v }, clean);
        if (bad) out.add(`react/${name}.${k}`, bad, label); else singles.push([k, p, label, v]);
      }
      const item = kindOf(p[k]) === "array" ? p[k][0] : null;
      if (item && kindOf(item) === "object" && !item.$$typeof) for (const f of Object.keys(item)) for (const [label, v] of BAD[kindOf(item[f])] ?? []) {
        const bad = probe(C, { ...p, [k]: [{ ...item, [f]: v }, ...p[k].slice(1)] }, clean);
        if (bad) out.add(`react/${name}.${k}[].${f}`, bad, label);
      }
    }
    // دو prop با هم: فقط جفت‌هایی که تک‌تکشان سالم بودند؛ هر هفته جفت‌های دیگر
    const r = random(seed, name), pick = () => singles[Math.floor(r() * singles.length)];
    for (let i = 0; i < pairs && singles.length > 1; i++) {
      const a = pick(), b = pick();
      if (a[0] === b[0] || a[1] !== b[1]) continue;
      const bad = probe(C, { ...a[1], [a[0]]: a[3], [b[0]]: b[3] }, JUNK.test(seen(render(C, a[1]))));
      if (bad) out.add(`react/${name}.${[a[0], b[0]].sort().join("+")}`, bad, `${a[0]}=${a[2]}, ${b[0]}=${b[2]}`);
    }
  }
  return { findings: out.list(), renders };
}

/** همهٔ کامپوننت‌هایی که نمونه‌های مستندات می‌سازند */
export async function docsCases() {
  const need = createRequire(`${ROOT}/apps/docs/src/x.mjs`);
  const load = (p) => import(pathToFileURL(need.resolve(p)).href);
  const { createElement } = await load("react"), { renderToString } = await load("react-dom/server"), K = await load("@kashi-ui/react");
  const render = (C, props) => renderToString(createElement(C, props));
  const names = new Map(Object.entries(K).map(([n, C]) => [C, n]));
  const dir = `${ROOT}/apps/docs/src/components/`;
  let demos = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".tsx"))) {
    const mod = await import(pathToFileURL(dir + f).href);
    const all = f === "Previews.tsx" ? Object.values(mod.previews).map((el) => () => el) : Object.entries(mod).filter(([n, C]) => typeof C === "function" && /^([A-Z]|default$)/.test(n)).map(([, C]) => C);
    for (const C of all) try { render(C, {}); demos++; } catch { /* نمونه‌ای که prop لازم دارد یا فقط در مرورگر است */ }
  }
  const cases = new Map();
  for (const [C, props] of globalThis.__rendered) if (names.has(C)) (cases.get(names.get(C)) ?? cases.set(names.get(C), { C, props: [] }).get(names.get(C))).props.push(props);
  return { cases, render, demos };
}

export async function run({ seed }) {
  const { cases, render, demos } = await docsCases();
  const quiet = [console.error, console.warn];
  console.error = console.warn = () => {};
  try {
    const { findings, renders } = fuzz(cases, render, { seed });
    return { findings, stats: { نمونه: demos, کامپوننت: cases.size, "رندر با دادهٔ خراب": renders }, enough: cases.size >= 120 && renders >= 2500 };
  } finally { [console.error, console.warn] = quiet; }
}
