// گزارش مهاجرت: JSON (برای CI و ابزار) و HTML (برای آدم): درصد پوشش، تغییرها، کارهای دستی با فایل و خط
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// عدد با ارقام فارسی (Intl؛ codemod به @kashi-ui/persian وابسته نیست)
const fa = (n) => Number(n).toLocaleString("fa-IR", { useGrouping: false, maximumFractionDigits: 1 });

export function buildReport({ from, root, files, packages, styleFindings, dryRun, gitDirty, version, workspaces }) {
  const usages = files.reduce((s, f) => s + f.stats.total, 0);
  const converted = files.reduce((s, f) => s + f.stats.converted, 0);
  const manual = files.flatMap((f) => f.manual.map((m) => ({ ...m, file: f.path })));
  return {
    tool: "@kashi-ui/codemod",
    version,
    from,
    root,
    generatedAt: new Date().toISOString(),
    dryRun,
    gitDirty: gitDirty ?? null,
    summary: {
      filesScanned: files.length,
      filesUsingLibrary: files.filter((f) => f.stats.total > 0 || f.manual.length).length,
      filesChanged: files.filter((f) => f.changed).length,
      usages,
      converted,
      coverage: usages ? Math.round((converted / usages) * 1000) / 10 : 100,
      changes: files.reduce((s, f) => s + f.changes.length, 0),
      manual: manual.filter((m) => m.severity !== "review").length,
      review: manual.filter((m) => m.severity === "review").length + styleFindings.length,
      parseErrors: files.filter((f) => f.error).length,
    },
    files: files.filter((f) => f.changes.length || f.manual.length || f.error).map((f) => ({ path: f.path, package: f.package, changed: f.changed, coverage: f.stats.total ? Math.round((f.stats.converted / f.stats.total) * 1000) / 10 : null, stats: f.stats, error: f.error, changes: f.changes, manual: f.manual })),
    styles: styleFindings,
    packages,
    workspaces: workspaces ?? [],
  };
}

export function reportHtml(r) {
  const s = r.summary;
  const label = r.from === "mui" ? "MUI" : "Ant Design";
  const pct = s.coverage;
  const rows = (items, render) => items.map(render).join("");
  const manualRows = r.files.flatMap((f) => f.manual.map((m) => ({ ...m, file: f.path })));
  const todos = manualRows.filter((m) => m.severity !== "review");
  const reviews = manualRows.filter((m) => m.severity === "review");
  const loc = (m) => `<code dir="ltr">${esc(m.file)}:${m.line}${m.column ? `:${m.column}` : ""}</code>`;
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>گزارش مهاجرت از ${esc(label)} به کاشی</title>
<style>
  :root { color-scheme: light dark; --bg: #fff; --fg: #18181b; --muted: #71717a; --line: #e4e4e7; --soft: #f4f4f5; --brand: #0d9488; --warn: #b45309; --err: #b91c1c; }
  @media (prefers-color-scheme: dark) { :root { --bg: #0b0b0d; --fg: #f4f4f5; --muted: #a1a1aa; --line: #27272a; --soft: #18181b; } }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 15px/1.7 Vazirmatn, "Segoe UI", Tahoma, sans-serif; }
  main { max-width: 72rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
  h1 { font-size: 1.6rem; margin: 0 0 .25rem; } h2 { font-size: 1.15rem; margin: 2.5rem 0 .75rem; }
  .meta { color: var(--muted); font-size: .85rem; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: .75rem; margin-top: 1.5rem; }
  .card { border: 1px solid var(--line); border-radius: 12px; padding: .9rem 1rem; }
  .card b { display: block; font-size: 1.5rem; }
  .card span { color: var(--muted); font-size: .85rem; }
  .bar { height: .6rem; border-radius: 99px; background: var(--soft); overflow: hidden; margin-top: 1rem; }
  .bar i { display: block; height: 100%; background: var(--brand); }
  table { width: 100%; border-collapse: collapse; font-size: .9rem; }
  th, td { text-align: start; padding: .5rem .6rem; border-bottom: 1px solid var(--line); vertical-align: top; }
  th { color: var(--muted); font-weight: 500; background: var(--soft); }
  code { font: .82rem ui-monospace, SFMono-Regular, Menlo, monospace; unicode-bidi: isolate; }
  .tag { display: inline-block; border-radius: 6px; padding: 0 .4rem; font-size: .75rem; background: var(--soft); }
  .todo { color: var(--err); } .review { color: var(--warn); }
  details { border: 1px solid var(--line); border-radius: 10px; padding: .5rem .8rem; margin-block: .5rem; }
  summary { cursor: pointer; }
  ul { padding-inline-start: 1.2rem; }
  .guide { color: var(--muted); font-size: .85rem; }
  .warn { border: 1px solid var(--warn); color: var(--warn); border-radius: 10px; padding: .6rem .9rem; margin-top: 1rem; }
</style>
</head>
<body><main>
<h1>مهاجرت از ${esc(label)} به کاشی</h1>
<p class="meta">${esc(r.tool)} ${esc(r.version)} · <span dir="ltr">${esc(r.root)}</span> · ${esc(new Date(r.generatedAt).toLocaleString("fa-IR"))}${r.dryRun ? " · اجرای آزمایشی (چیزی نوشته نشد)" : ""}</p>
${r.gitDirty?.length ? `<p class="warn">پیش از اجرا ${fa(r.gitDirty.length)} فایل در git ثبت‌نشده بود؛ تغییرهای ابزار با تغییرهای شما قاطی شده است.</p>` : ""}
<div class="cards">
  <div class="card"><b>${fa(pct)}٪</b><span>پوشش: ${fa(s.converted)} از ${fa(s.usages)} کاربرد</span></div>
  <div class="card"><b>${fa(s.filesChanged)}</b><span>فایل عوض شد (از ${fa(s.filesUsingLibrary)} فایل ${esc(label)})</span></div>
  <div class="card"><b>${fa(s.changes)}</b><span>تبدیل خودکار</span></div>
  <div class="card"><b class="todo">${fa(s.manual)}</b><span>کار دستی</span></div>
  <div class="card"><b class="review">${fa(s.review)}</b><span>برای بازبینی</span></div>
</div>
<div class="bar" role="img" aria-label="پوشش ${fa(pct)} درصد"><i style="width:${pct}%"></i></div>

<h2>کارهای دستی (${fa(todos.length)})</h2>
${todos.length ? `<p class="meta">کنار هر کدام در کد یک کامنت <code>TODO(kashi-migrate)</code> هست؛ با جستجوی همین عبارت پیدایشان کنید.</p>
<table><thead><tr><th>جا</th><th>مورد</th><th>چه باید کرد</th></tr></thead><tbody>
${rows(todos, (m) => `<tr><td>${loc(m)}</td><td><span class="tag">${esc(m.rule)}</span></td><td>${esc(m.message)}${m.guide && !m.message.includes(m.guide) ? `<div class="guide">${esc(m.guide)}</div>` : ""}</td></tr>`)}
</tbody></table>` : "<p>کار دستی نمانده است.</p>"}

<h2>برای بازبینی (${fa(reviews.length + r.styles.length)})</h2>
${reviews.length + r.styles.length ? `<table><thead><tr><th>جا</th><th>مورد</th><th>توضیح</th></tr></thead><tbody>
${rows(reviews, (m) => `<tr><td>${loc(m)}</td><td><span class="tag">${esc(m.rule)}</span></td><td>${esc(m.message)}</td></tr>`)}
${rows(r.styles, (m) => `<tr><td>${loc(m)}</td><td><span class="tag">CSS</span></td><td>${esc(m.message)}</td></tr>`)}
</tbody></table>` : "<p>موردی نیست.</p>"}

<h2>وابستگی‌ها</h2>
${r.packages.length ? r.packages.map((p) => `<details open><summary><code dir="ltr">${esc(p.path)}</code></summary>
${p.add.length ? `<p>نصب:</p><pre dir="ltr"><code>npm i ${p.add.map((a) => esc(a.name)).join(" ")}</code></pre>` : ""}
${p.remove.length ? `<p>حذف (دیگر import نمی‌شوند):</p><pre dir="ltr"><code>npm rm ${p.remove.map(esc).join(" ")}</code></pre>` : ""}
${p.keep.length ? `<p>فعلاً بماند:</p><ul>${p.keep.map((k) => `<li><code dir="ltr">${esc(k.name)}</code>: ${esc(k.reason)}</li>`).join("")}</ul>` : ""}
</details>`).join("") : "<p>package.json پیدا نشد.</p>"}

<h2>تغییرها به تفکیک فایل</h2>
${rows(r.files.filter((f) => f.changes.length || f.error), (f) => `<details><summary><code dir="ltr">${esc(f.path)}</code> · ${fa(f.changes.length)} تغییر${f.coverage != null ? ` · پوشش ${fa(f.coverage)}٪` : ""}${f.error ? ` · <span class="todo">${esc(f.error)}</span>` : ""}</summary>
<ul>${f.changes.map((c) => `<li><code dir="ltr">${c.line}</code> ${esc(c.message)}</li>`).join("")}</ul></details>`)}
</main></body></html>
`;
}

/** خلاصهٔ متنی برای ترمینال */
export function reportText(r) {
  const s = r.summary;
  const lines = [
    `پوشش: ${s.coverage}% (${s.converted} از ${s.usages} کاربرد) · ${s.filesChanged} فایل عوض شد · ${s.changes} تبدیل · ${s.manual} کار دستی · ${s.review} بازبینی${s.parseErrors ? ` · ${s.parseErrors} فایل خوانده نشد` : ""}`,
  ];
  return lines.join("\n");
}
