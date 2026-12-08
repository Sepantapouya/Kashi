// نمای مشترک diff و گزارش برای رابط‌های بصری (migrate --ui و زمین بازی مستندات).
// خالص و بدون وابستگی: رشتهٔ HTML می‌سازد تا هم در صفحهٔ سادهٔ سرور محلی و هم در React به یک شکل دیده شود.
import { lineDiff } from "./diff.mjs";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/** عدد با ارقام فارسی */
export const fa = (n) => Number(n).toLocaleString("fa-IR", { useGrouping: false, maximumFractionDigits: 1 });

const TODO_RE = /TODO\(kashi-migrate\)/;

// هر تکهٔ فارسی درون کد چپ‌به‌راست جدا (isolate) می‌شود تا با گیومه و ? و : قاطی نشود و جابه‌جا دیده نشود
const RTL = "\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF";
const RTL_RUN = new RegExp(`[${RTL}](?:[${RTL}\u200C\u200F\\s.،؛؟!«»()-]*[${RTL}])?`, "g");
/** متن کد، escape‌شده و با تکه‌های فارسی جدا */
export const codeHtml = (s) => esc(s).replace(RTL_RUN, (m) => `<bdi dir="rtl">${m}</bdi>`);

/**
 * diff کنارهم: حذف‌ها و افزوده‌های پشت‌سرهم جفت می‌شوند، زمینهٔ دور از تغییر جمع می‌شود.
 * @returns {({ kind: "rows", rows: { l: Cell|null, r: Cell|null }[] } | { kind: "gap", count: number })[]}
 * Cell = { n: number, t: string, k: " "|"-"|"+" }
 */
export function splitDiff(oldText, newText, { context = 3 } = {}) {
  const ops = lineDiff(oldText.split("\n"), newText.split("\n"));
  const rows = [];
  let a = 1, b = 1;
  for (let i = 0; i < ops.length; ) {
    if (ops[i][0] === " ") { rows.push({ l: { n: a++, t: ops[i][1], k: " " }, r: { n: b++, t: ops[i][1], k: " " } }); i++; continue; }
    const del = [], add = [];
    while (i < ops.length && ops[i][0] === "-") del.push(ops[i++][1]);
    while (i < ops.length && ops[i][0] === "+") add.push(ops[i++][1]);
    // «+» پیش از «-» هم ممکن است (Myers)؛ دنبالهٔ بعدی را هم بگیر
    while (i < ops.length && ops[i][0] === "-") del.push(ops[i++][1]);
    for (let j = 0; j < Math.max(del.length, add.length); j++) {
      rows.push({ l: j < del.length ? { n: a++, t: del[j], k: "-" } : null, r: j < add.length ? { n: b++, t: add[j], k: "+" } : null });
    }
  }
  if (context === Infinity) return [{ kind: "rows", rows }];
  const keep = rows.map(() => false);
  rows.forEach((row, i) => {
    if (row.l?.k === " ") return;
    for (let j = Math.max(0, i - context); j <= Math.min(rows.length - 1, i + context); j++) keep[j] = true;
  });
  const blocks = [];
  for (let i = 0; i < rows.length; ) {
    if (keep[i]) {
      const block = { kind: "rows", rows: [] };
      while (i < rows.length && keep[i]) block.rows.push(rows[i++]);
      blocks.push(block);
    } else {
      let count = 0;
      while (i < rows.length && !keep[i]) { count++; i++; }
      blocks.push({ kind: "gap", count });
    }
  }
  return blocks;
}

/** شمار خط‌های افزوده و حذف‌شده (مثل +۱۲ −۸ در GitHub) */
export function diffStat(oldText, newText) {
  let add = 0, del = 0;
  for (const [t] of lineDiff(oldText.split("\n"), newText.split("\n"))) { if (t === "+") add++; else if (t === "-") del++; }
  return { add, del };
}

/** بخش عوض‌شدهٔ یک خط (پیشوند و پسوند مشترک بیرون) برای برجسته‌کردن درون خط */
function inline(t, other) {
  if (other == null) return codeHtml(t);
  let p = 0;
  while (p < t.length && p < other.length && t[p] === other[p]) p++;
  let s = 0;
  while (s < t.length - p && s < other.length - p && t[t.length - 1 - s] === other[other.length - 1 - s]) s++;
  const mid = t.slice(p, t.length - s);
  // اگر تقریباً همهٔ خط عوض شده، برجسته‌کردن کمکی نمی‌کند
  if (!mid || mid.length > t.length * 0.7) return codeHtml(t);
  return `${codeHtml(t.slice(0, p))}<mark>${codeHtml(mid)}</mark>${codeHtml(t.slice(t.length - s))}`;
}

const cellClass = (c) => (c ? (c.k === "+" ? "add" : c.k === "-" ? "del" : "ctx") + (c.k === "+" && TODO_RE.test(c.t) ? " todo" : "") : "empty");

/**
 * HTML جدول diff.
 * @param {string} oldText @param {string} newText
 * @param {{ mode?: "split"|"unified", context?: number, labels?: [string, string] }} [o]
 *   labels: عنوان ستون قبل و بعد (مثلاً نام فایل یا کتابخانه)، در سر جدول و چسبان
 */
export function diffHtml(oldText, newText, { mode = "split", context = 3, labels } = {}) {
  if (oldText === newText) return `<p class="kmv-empty">تغییری نیست.</p>`;
  const blocks = splitDiff(oldText, newText, { context });
  const gap = (n, cols) => `<tr class="kmv-gap"><td colspan="${cols}">⋯ ${fa(n)} خط بدون تغییر</td></tr>`;
  const body = [];
  if (mode === "unified") {
    for (const b of blocks) {
      if (b.kind === "gap") { body.push(gap(b.count, 3)); continue; }
      const dels = [], adds = [];
      const flush = () => { body.push(...dels, ...adds); dels.length = adds.length = 0; };
      for (const { l, r } of b.rows) {
        if (l?.k === " ") { flush(); body.push(`<tr class="ctx"><td class="n">${l.n}</td><td class="n">${r.n}</td><td class="c"><span class="s"> </span>${codeHtml(l.t)}</td></tr>`); continue; }
        if (l) dels.push(`<tr class="del"><td class="n">${l.n}</td><td class="n"></td><td class="c"><span class="s">-</span>${inline(l.t, r?.t)}</td></tr>`);
        if (r) adds.push(`<tr class="${cellClass(r)}" data-line="${r.n}"><td class="n"></td><td class="n">${r.n}</td><td class="c"><span class="s">+</span>${inline(r.t, l?.t)}</td></tr>`);
      }
      flush();
    }
    const head = labels ? `<thead><tr><th colspan="3"><span class="del">${esc(labels[0])}</span> → <span class="add">${esc(labels[1])}</span></th></tr></thead>` : "";
    return `<div class="kmv-diff" dir="ltr"><table class="unified">${head}<tbody>${body.join("")}</tbody></table></div>`;
  }
  for (const b of blocks) {
    if (b.kind === "gap") { body.push(gap(b.count, 4)); continue; }
    for (const { l, r } of b.rows) {
      const lc = cellClass(l), rc = cellClass(r);
      body.push(`<tr${r ? ` data-line="${r.n}"` : ""}><td class="n ${lc}">${l ? l.n : ""}</td><td class="c ${lc}">${l ? (l.k === " " ? codeHtml(l.t) : inline(l.t, r?.t)) : ""}</td><td class="n ${rc}">${r ? r.n : ""}</td><td class="c ${rc}">${r ? (r.k === " " ? codeHtml(r.t) : inline(r.t, l?.t)) : ""}</td></tr>`);
    }
  }
  const head = labels ? `<thead><tr><th colspan="2" class="del">${esc(labels[0])}</th><th colspan="2" class="add">${esc(labels[1])}</th></tr></thead>` : "";
  return `<div class="kmv-diff" dir="ltr"><table class="split"><colgroup><col class="cn"><col><col class="cn"><col></colgroup>${head}<tbody>${body.join("")}</tbody></table></div>`;
}

/**
 * فهرست کارهای دستی و موارد بازبینی.
 * @param {{ file?: string, line: number, column?: number, rule: string, message: string, guide?: string, severity?: string }[]} items
 * @param {{ showFile?: boolean, href?: (m) => string|null }} [o]
 */
export function manualHtml(items, { showFile = true, href } = {}) {
  if (!items.length) return `<p class="kmv-empty">کار دستی نمانده است.</p>`;
  return `<ul class="kmv-manual">${items.map((m) => {
    const where = `${showFile && m.file ? `${m.file}:` : "خط "}${m.line}`;
    const link = href?.(m);
    const loc = link ? `<a href="${esc(link)}" data-file="${esc(m.file ?? "")}" data-line="${m.line}"><code dir="ltr">${esc(where)}</code></a>` : `<code dir="ltr">${esc(where)}</code>`;
    const guide = m.guide && !m.message.includes(m.guide) ? `<div class="g">${esc(m.guide)}</div>` : "";
    return `<li class="${m.severity === "review" ? "review" : "todo"}"><div class="h">${loc}<span class="tag">${esc(m.rule)}</span>${m.severity === "review" ? `<span class="tag rv">بازبینی</span>` : ""}</div><div class="m">${esc(m.message)}</div>${guide}</li>`;
  }).join("")}</ul>`;
}

/** کارت‌های خلاصه (پوشش، فایل‌ها، تبدیل‌ها، کار دستی) */
export function summaryHtml(s, { label } = {}) {
  const card = (v, t, cls = "") => `<div class="kmv-card"><b class="${cls}">${v}</b><span>${t}</span></div>`;
  return `<div class="kmv-cards">
${card(`${fa(s.coverage)}٪`, `پوشش: ${fa(s.converted)} از ${fa(s.usages)} کاربرد${label ? ` ${esc(label)}` : ""}`, s.coverage >= 100 ? "ok" : "")}
${s.filesScanned > 1 ? card(fa(s.filesChanged), `فایل عوض شد (از ${fa(s.filesUsingLibrary)})`) : ""}
${card(fa(s.changes), "تبدیل خودکار")}
${card(fa(s.manual), "کار دستی", s.manual ? "todo" : "")}
${card(fa(s.review), "برای بازبینی", s.review ? "review" : "")}
</div><div class="kmv-bar" role="img" aria-label="پوشش ${fa(s.coverage)} درصد"><i style="width:${Math.max(0, Math.min(100, s.coverage))}%"></i></div>`;
}

/** CSS نما؛ اگر توکن‌های کاشی (--k-*) در صفحه باشند از آن‌ها استفاده می‌کند */
export const VIEW_CSS = `
.kmv-root { --kmv-fg: var(--k-text-primary, #18181b); --kmv-muted: var(--k-text-tertiary, #71717a); --kmv-line: var(--k-border-secondary, #e4e4e7);
  --kmv-soft: var(--k-bg-secondary, #f4f4f5); --kmv-bg: var(--k-bg-primary, #fff); --kmv-brand: var(--k-bg-brand, #0d9488);
  --kmv-add: var(--k-bg-success-subtle, #e7f7ed); --kmv-add-strong: color-mix(in srgb, var(--k-text-success, #15803d) 22%, transparent);
  --kmv-del: var(--k-bg-error-subtle, #fdecec); --kmv-del-strong: color-mix(in srgb, var(--k-text-error, #b91c1c) 20%, transparent);
  --kmv-todo: var(--k-text-error, #b91c1c); --kmv-review: var(--k-text-warning, #b45309); --kmv-warn-bg: var(--k-bg-warning-subtle, #fef6e7);
  --kmv-mono: var(--k-font-mono, ui-monospace, "SF Mono", Menlo, Consolas, monospace); color: var(--kmv-fg); }
@media (prefers-color-scheme: dark) { .kmv-root.kmv-auto { --kmv-fg: #f4f4f5; --kmv-muted: #a1a1aa; --kmv-line: #2a2a2e; --kmv-soft: #18181b; --kmv-bg: #0e0e10;
  --kmv-add: #10291b; --kmv-del: #331417; --kmv-warn-bg: #2d2210; --kmv-todo: #f87171; --kmv-review: #fbbf24; } }
.kmv-root code { font-family: var(--kmv-mono); font-size: .82em; unicode-bidi: isolate; }
/* فونت mono حرف فارسی ندارد و جایگزینش حرف‌ها را جدا از هم می‌کشد؛ متن فارسی درون کد با فونت متن */
.kmv-root bdi[dir="rtl"] { font-family: var(--k-font-sans, system-ui, Tahoma, sans-serif); }
.kmv-empty { color: var(--kmv-muted); margin: .75rem 0; }
.kmv-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr)); gap: .6rem; }
.kmv-card { border: 1px solid var(--kmv-line); border-radius: 12px; padding: .7rem .9rem; background: var(--kmv-bg); }
.kmv-card b { display: block; font-size: 1.35rem; line-height: 1.4; font-weight: 700; }
.kmv-card span { color: var(--kmv-muted); font-size: .8rem; }
.kmv-card b.ok { color: var(--k-text-success, #15803d); } .kmv-card b.todo { color: var(--kmv-todo); } .kmv-card b.review { color: var(--kmv-review); }
.kmv-bar { height: .45rem; border-radius: 99px; background: var(--kmv-soft); overflow: hidden; margin-top: .7rem; }
.kmv-bar i { display: block; height: 100%; background: var(--kmv-brand); transition: width .3s; }
.kmv-diff { overflow: auto; border: 1px solid var(--kmv-line); border-radius: 10px; background: var(--kmv-bg); text-align: left; }
.kmv-diff table { border-collapse: collapse; width: 100%; font: 12.5px/1.6 var(--kmv-mono); table-layout: fixed; }
.kmv-diff col.cn { width: 3.2em; } .kmv-diff table.unified td.n { width: 3.2em; }
.kmv-diff td { padding: 0 .5em; vertical-align: top; white-space: pre-wrap; word-break: break-word; tab-size: 2; }
.kmv-diff td.n { color: var(--kmv-muted); text-align: right; user-select: none; white-space: nowrap; opacity: .8; }
.kmv-diff td.c.empty, .kmv-diff td.n.empty { background: var(--kmv-soft); }
.kmv-diff .del td.c, .kmv-diff td.del { background: var(--kmv-del); } .kmv-diff .add td.c, .kmv-diff td.add, .kmv-diff tr.todo td.c { background: var(--kmv-add); }
.kmv-diff .del td.n, .kmv-diff td.n.del { background: var(--kmv-del); } .kmv-diff .add td.n, .kmv-diff td.n.add, .kmv-diff tr.todo td.n { background: var(--kmv-add); }
.kmv-diff td.c.todo, .kmv-diff tr.todo td.c { background: var(--kmv-warn-bg); color: var(--kmv-review); }
.kmv-diff td.n.todo, .kmv-diff tr.todo td.n { background: var(--kmv-warn-bg); }
.kmv-diff .s { display: inline-block; width: 1.1em; color: var(--kmv-muted); user-select: none; }
.kmv-diff mark { background: var(--kmv-add-strong); color: inherit; border-radius: 3px; }
.kmv-diff td.del mark, .kmv-diff tr.del mark { background: var(--kmv-del-strong); }
.kmv-diff table.split td.c.empty, .kmv-diff table.split td.n.empty { background: repeating-linear-gradient(135deg, var(--kmv-soft) 0 6px, transparent 6px 12px); }
.kmv-diff table.split tr > td:nth-child(3) { border-left: 1px solid var(--kmv-line); }
.kmv-diff thead th { position: sticky; top: 0; z-index: 1; background: var(--kmv-soft); color: var(--kmv-fg); font: 600 12px/2.2 var(--kmv-mono); text-align: left; padding: 0 .75em; border-bottom: 1px solid var(--kmv-line); }
.kmv-diff thead th.del::before, .kmv-diff thead span.del::before { content: "− "; color: var(--kmv-todo); }
.kmv-diff thead th.add::before, .kmv-diff thead span.add::before { content: "+ "; color: var(--k-text-success, #15803d); }
.kmv-diff table.split thead th.add { border-left: 1px solid var(--kmv-line); }
.kmv-diff tr:hover td.n { color: var(--kmv-fg); opacity: 1; }
.kmv-diff tr.kmv-gap td { background: var(--kmv-soft); color: var(--kmv-muted); text-align: center; font-size: 11.5px; padding: .15em; }
.kmv-diff tr.flash td { animation: kmv-flash 1.4s ease-out; }
@keyframes kmv-flash { from { box-shadow: inset 0 0 0 2px var(--kmv-brand); } to { box-shadow: inset 0 0 0 2px transparent; } }
.kmv-manual { list-style: none; margin: 0; padding: 0; display: grid; gap: .5rem; }
.kmv-manual li { border: 1px solid var(--kmv-line); border-inline-start: 3px solid var(--kmv-todo); border-radius: 10px; padding: .55rem .8rem; background: var(--kmv-bg); }
.kmv-manual li.review { border-inline-start-color: var(--kmv-review); }
.kmv-manual .h { display: flex; flex-wrap: wrap; gap: .4rem; align-items: center; margin-bottom: .2rem; }
.kmv-manual .h a { color: inherit; text-decoration: none; } .kmv-manual .h a:hover code { text-decoration: underline; }
.kmv-manual .tag { font-size: .72rem; border-radius: 6px; padding: 0 .4rem; background: var(--kmv-soft); color: var(--kmv-muted); }
.kmv-manual .tag.rv { color: var(--kmv-review); }
.kmv-manual .m { font-size: .88rem; line-height: 1.75; } .kmv-manual .g { font-size: .8rem; color: var(--kmv-muted); margin-top: .2rem; }
`;
