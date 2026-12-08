// رابط بصری محلی: kashi-codemod migrate --from mui|antd --ui
// یک سرور HTTP فقط روی 127.0.0.1 (بدون وابستگی) که diff هر فایل، کارهای دستی و وابستگی‌ها را نشان می‌دهد
// و فایل‌های پذیرفته‌شده را می‌نویسد. هر درخواست باید توکن تصادفی همین اجرا را داشته باشد.
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { diffHtml, manualHtml, summaryHtml, VIEW_CSS, esc } from "./view.mjs";
import { reportHtml } from "./report.mjs";
import { applyPackageSuggestions } from "./run.mjs";

/**
 * @param {object} o
 * @param {ReturnType<import("./run.mjs").migrateProject>} o.run
 * @param {"mui"|"antd"} o.from
 * @param {boolean} [o.dryRun]   فقط نمایش؛ نوشتن غیرفعال
 * @param {boolean} [o.force]    نوشتن با git نا‌تمیز
 * @param {number} [o.port]      0 = درگاه آزاد
 * @param {boolean} [o.open]     باز کردن مرورگر
 * @param {(msg: string) => void} [o.log]
 * @returns {Promise<{ url: string, server: import("node:http").Server, done: Promise<{ written: string[] }> }>}
 */
export async function startUi({ run, from, dryRun = false, force = false, port = 0, open = true, log = () => {} }) {
  const token = randomBytes(18).toString("base64url");
  const { results, report, packages } = run;
  const label = from === "mui" ? "MUI" : "Ant Design";
  const files = results
    .filter((r) => r.changed || r.manual.length || r.error)
    .map((r, i) => ({
      id: String(i),
      r,
      status: r.error ? "error" : r.changed ? "pending" : "manual-only",
    }));
  const byId = new Map(files.map((f) => [f.id, f]));
  const blocked = dryRun ? "dry-run" : report.gitDirty?.length && !force ? "dirty" : null;
  let pkgApplied = false;
  const written = [];

  const editorHref = (abs, line) => `vscode://file/${encodeURI(abs)}:${line}`;
  const fileJson = (f) => {
    const { r } = f;
    return {
      id: f.id, path: r.path, status: f.status, changed: r.changed, error: r.error ?? null,
      coverage: r.stats.total ? Math.round((r.stats.converted / r.stats.total) * 1000) / 10 : null,
      changes: r.changes.length,
      todo: r.manual.filter((m) => m.severity !== "review").length,
      review: r.manual.filter((m) => m.severity === "review").length,
      editor: editorHref(r.file, 1),
    };
  };
  const allManual = files.flatMap((f) => f.r.manual.map((m) => ({ ...m, file: f.r.path, id: f.id, abs: f.r.file })));
  const state = () => ({
    from, label, root: run.root, version: report.version, blocked,
    gitDirty: report.gitDirty, summary: report.summary,
    summaryHtml: summaryHtml(report.summary, { label }),
    files: files.map(fileJson),
    manualHtml: manualHtml(
      [...allManual.filter((m) => m.severity !== "review"), ...allManual.filter((m) => m.severity === "review"), ...report.styles.map((s) => ({ ...s, rule: "CSS", severity: "review" }))],
      { href: (m) => (m.id != null ? `#f=${m.id}&l=${m.line}` : null) },
    ),
    packages: packages.map(({ abs, ...p }) => p),
    pkgApplied, written,
  });

  let finish;
  const done = new Promise((res) => { finish = res; });

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const send = (code, type, body, extra = {}) => {
      res.writeHead(code, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", ...extra });
      res.end(body);
    };
    const json = (code, body) => send(code, "application/json; charset=utf-8", JSON.stringify(body));
    // فقط از همین ماشین و با توکن همین اجرا (جلوی صفحه‌های دیگر مرورگر و DNS rebinding را می‌گیرد)
    const host = req.headers.host ?? "";
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)) return send(403, "text/plain; charset=utf-8", "forbidden host");
    const t = url.searchParams.get("t") ?? req.headers["x-kashi-token"];
    if (t !== token) return send(403, "text/html; charset=utf-8", `<!doctype html><meta charset="utf-8"><p dir="rtl" style="font-family:system-ui;padding:2rem">پیوند این صفحه توکن ندارد. نشانی کامل را از ترمینال باز کنید.</p>`);

    try {
      if (req.method === "GET" && url.pathname === "/") {
        return send(200, "text/html; charset=utf-8", pageHtml({ label, token }), {
          "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'",
        });
      }
      if (req.method === "GET" && url.pathname === "/api/state") return json(200, state());
      if (req.method === "GET" && url.pathname === "/api/file") {
        const f = byId.get(url.searchParams.get("id") ?? "");
        if (!f) return json(404, { error: "not found" });
        const mode = url.searchParams.get("mode") === "unified" ? "unified" : "split";
        const ctx = url.searchParams.get("context") === "all" ? Infinity : 3;
        return json(200, {
          ...fileJson(f),
          diffHtml: f.r.changed ? diffHtml(f.r.original, f.r.code, { mode, context: ctx, labels: [`${f.r.path} · ${label}`, `${f.r.path} · کاشی`] }) : `<p class="kmv-empty">این فایل تغییر خودکار ندارد؛ فقط کار دستی دارد.</p>`,
          manualHtml: manualHtml(f.r.manual, { showFile: false, href: (m) => editorHref(f.r.file, m.line) }),
          changeList: f.r.changes.map((c) => ({ line: c.line, message: c.message, rule: c.rule })),
        });
      }
      if (req.method === "GET" && (url.pathname === "/api/report.html" || url.pathname === "/api/report.json")) {
        const html = url.pathname.endsWith(".html");
        return send(200, html ? "text/html; charset=utf-8" : "application/json; charset=utf-8", html ? reportHtml(report) : JSON.stringify(report, null, 2) + "\n", {
          "content-disposition": `attachment; filename="kashi-migration-report.${html ? "html" : "json"}"`,
        });
      }
      if (req.method === "POST" && url.pathname === "/api/apply") {
        if (req.headers["x-kashi-token"] !== token) return json(403, { error: "token" });
        if (blocked) return json(409, { error: blocked });
        const body = JSON.parse((await readBody(req)) || "{}");
        const out = [];
        for (const id of body.accept ?? []) {
          const f = byId.get(String(id));
          if (!f || f.status !== "pending") continue;
          // اگر کاربر در این فاصله فایل را عوض کرده، روی کارش نمی‌نویسیم
          let now;
          try { now = readFileSync(f.r.file, "utf8"); } catch { now = null; }
          if (now !== f.r.original) { f.status = "conflict"; out.push({ id: f.id, status: f.status }); continue; }
          writeFileSync(f.r.file, f.r.code);
          f.status = "written";
          written.push(f.r.path);
          out.push({ id: f.id, status: f.status });
        }
        for (const id of body.reject ?? []) {
          const f = byId.get(String(id));
          if (f && f.status === "pending") { f.status = "skipped"; out.push({ id: f.id, status: f.status }); }
        }
        if (body.updatePackageJson && !pkgApplied && packages.length) { applyPackageSuggestions(packages); pkgApplied = true; }
        log(`  ${out.filter((o) => o.status === "written").length} فایل از رابط بصری نوشته شد`);
        return json(200, { results: out, state: state() });
      }
      if (req.method === "POST" && url.pathname === "/api/quit") {
        if (req.headers["x-kashi-token"] !== token) return json(403, { error: "token" });
        json(200, { ok: true });
        setImmediate(() => { server.close(); server.closeAllConnections?.(); finish({ written, pkgApplied }); });
        return;
      }
      return json(404, { error: "not found" });
    } catch (e) {
      return json(500, { error: String(e?.message ?? e) });
    }
  });

  await new Promise((res, rej) => { server.once("error", rej); server.listen(port, "127.0.0.1", res); });
  const url = `http://127.0.0.1:${server.address().port}/?t=${token}`;
  server.on("close", () => finish({ written, pkgApplied }));
  if (open) openBrowser(url);
  return { url, server, done };
}

function readBody(req) {
  return new Promise((res, rej) => {
    let s = "";
    req.setEncoding("utf8");
    req.on("data", (c) => { s += c; if (s.length > 1e6) { rej(new Error("body too large")); req.destroy(); } });
    req.on("end", () => res(s));
    req.on("error", rej);
  });
}

function openBrowser(url) {
  const [cmd, args] = process.platform === "darwin" ? ["open", [url]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", url]] : ["xdg-open", [url]];
  try { spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref(); } catch { /* نشانی در ترمینال چاپ شده است */ }
}

// ---------- صفحه ----------
function pageHtml({ label, token }) {
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>مهاجرت از ${esc(label)} به کاشی</title>
<style>${VIEW_CSS}${PAGE_CSS}</style>
</head>
<body class="kmv-root kmv-auto">
<header class="top">
  <div class="brand"><span class="logo" aria-hidden="true">ک</span><div><h1>مهاجرت از ${esc(label)} به کاشی</h1><p class="meta" id="meta">در حال خواندن…</p></div></div>
  <nav class="tabs" role="tablist">
    <button role="tab" data-view="files" aria-selected="true">فایل‌ها</button>
    <button role="tab" data-view="manual">کارهای دستی <span class="count" id="manualCount"></span></button>
    <button role="tab" data-view="packages">وابستگی‌ها</button>
  </nav>
</header>
<div id="banner"></div>
<section id="summary" class="summary"></section>
<main id="view-files" class="files">
  <aside class="list">
    <div class="tools">
      <input id="q" type="search" placeholder="جستجوی فایل…" aria-label="جستجوی فایل" dir="auto">
      <div class="chips" role="group" aria-label="صافی">
        <button data-filter="all" aria-pressed="true">همه</button>
        <button data-filter="todo" aria-pressed="false">کار دستی</button>
        <button data-filter="error" aria-pressed="false">خطا</button>
      </div>
    </div>
    <ul id="fileList" role="listbox" aria-label="فایل‌ها"></ul>
    <p class="keys">کلیدها: <kbd>j</kbd>/<kbd>k</kbd> فایل بعدی و قبلی · <kbd>a</kbd> پذیرفتن · <kbd>x</kbd> رد · <kbd>s</kbd> کنارهم/یکپارچه</p>
  </aside>
  <section class="detail" id="detail" aria-live="polite"></section>
</main>
<main id="view-manual" class="pane" hidden><div id="manualAll"></div></main>
<main id="view-packages" class="pane" hidden><div id="pkgs"></div></main>
<footer class="bar">
  <div class="sel" id="selInfo"></div>
  <label class="pkgopt"><input type="checkbox" id="pkgJson"> package.json را هم به‌روز کن</label>
  <a class="btn ghost" id="repHtml" download>گزارش HTML</a>
  <a class="btn ghost" id="repJson" download>JSON</a>
  <button class="btn primary" id="apply">نوشتن فایل‌ها</button>
  <button class="btn ghost" id="quit" title="بستن سرور">پایان</button>
</footer>
<dialog id="confirm" aria-labelledby="confirmText"><p id="confirmText"></p><div class="acts"><button class="btn primary" value="ok" id="confirmOk">بنویس</button><button class="btn" value="cancel" id="confirmNo">انصراف</button></div></dialog>
<div id="toast" role="status" aria-live="polite"></div>
<script>
const TOKEN = ${JSON.stringify(token)};
${clientScript.toString().replace(/^function clientScript\(\) \{|\}$/g, "")}
</script>
</body>
</html>`;
}

const PAGE_CSS = `
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html, body { margin: 0; height: 100%; }
body { background: var(--kmv-soft); font: 14px/1.7 "Kashi", Vazirmatn, "Segoe UI", Tahoma, system-ui, sans-serif; display: flex; flex-direction: column; }
button, input { font: inherit; color: inherit; }
kbd { font: 11px var(--kmv-mono); border: 1px solid var(--kmv-line); border-bottom-width: 2px; border-radius: 4px; padding: 0 .3em; background: var(--kmv-bg); }
.top { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .7rem 1.2rem; background: var(--kmv-bg); border-bottom: 1px solid var(--kmv-line); flex-wrap: wrap; }
.brand { display: flex; gap: .7rem; align-items: center; }
.logo { width: 2.2rem; height: 2.2rem; display: grid; place-items: center; border-radius: 10px; background: var(--kmv-brand); color: #fff; font-weight: 800; font-size: 1.1rem; }
h1 { font-size: 1.05rem; margin: 0; } .meta { margin: 0; color: var(--kmv-muted); font-size: .78rem; }
.tabs { display: flex; gap: .25rem; background: var(--kmv-soft); padding: .2rem; border-radius: 10px; }
.tabs button { border: 0; background: none; padding: .3rem .8rem; border-radius: 8px; cursor: pointer; color: var(--kmv-muted); }
.tabs button[aria-selected="true"] { background: var(--kmv-bg); color: var(--kmv-fg); box-shadow: 0 1px 2px #0001; }
.count { font-size: .72rem; background: var(--kmv-todo); color: #fff; border-radius: 99px; padding: 0 .4rem; }
.count:empty { display: none; }
#banner:not(:empty) { padding: .55rem 1.2rem; background: var(--kmv-warn-bg); color: var(--kmv-review); border-bottom: 1px solid var(--kmv-line); font-size: .88rem; }
#banner code { font-family: var(--kmv-mono); }
.summary { padding: .8rem 1.2rem 0; }
.files { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(16rem, 22rem) 1fr; gap: .8rem; padding: .8rem 1.2rem; }
.pane { flex: 1; min-height: 0; overflow: auto; padding: .8rem 1.2rem; }
.pane > div { max-width: 60rem; }
.list { display: flex; flex-direction: column; min-height: 0; background: var(--kmv-bg); border: 1px solid var(--kmv-line); border-radius: 12px; overflow: hidden; }
.tools { padding: .6rem; border-bottom: 1px solid var(--kmv-line); display: grid; gap: .45rem; }
.tools input { width: 100%; border: 1px solid var(--kmv-line); border-radius: 8px; padding: .3rem .6rem; background: var(--kmv-soft); }
.chips { display: flex; gap: .3rem; }
.chips button { border: 1px solid var(--kmv-line); background: none; border-radius: 99px; padding: 0 .7rem; font-size: .8rem; cursor: pointer; }
.chips button[aria-pressed="true"] { background: var(--kmv-fg); color: var(--kmv-bg); border-color: var(--kmv-fg); }
#fileList { list-style: none; margin: 0; padding: .3rem; overflow: auto; flex: 1; }
#fileList li { display: grid; grid-template-columns: auto 1fr; gap: .1rem .5rem; align-items: center; padding: .4rem .5rem; border-radius: 8px; cursor: pointer; }
#fileList li:hover { background: var(--kmv-soft); }
#fileList li[aria-selected="true"] { background: color-mix(in srgb, var(--kmv-brand) 12%, transparent); }
#fileList .p { font: 12px var(--kmv-mono); direction: ltr; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#fileList .b { grid-column: 2; display: flex; gap: .35rem; font-size: .72rem; color: var(--kmv-muted); }
#fileList .b .t { color: var(--kmv-todo); } #fileList .b .e { color: var(--kmv-todo); font-weight: 600; }
#fileList input { margin: 0; accent-color: var(--kmv-brand); width: 1rem; height: 1rem; }
.st { font-size: .7rem; border-radius: 6px; padding: 0 .35rem; background: var(--kmv-soft); }
.st.written { background: var(--kmv-add); color: var(--k-text-success, #15803d); } .st.conflict, .st.error { background: var(--kmv-del); color: var(--kmv-todo); } .st.skipped { opacity: .7; }
.keys { margin: 0; padding: .45rem .6rem; border-top: 1px solid var(--kmv-line); font-size: .72rem; color: var(--kmv-muted); }
.detail { min-width: 0; overflow: auto; display: flex; flex-direction: column; gap: .7rem; }
.dh { display: flex; align-items: center; gap: .6rem; flex-wrap: wrap; background: var(--kmv-bg); border: 1px solid var(--kmv-line); border-radius: 12px; padding: .55rem .8rem; position: sticky; top: 0; z-index: 1; }
.dh .p { font: 13px var(--kmv-mono); direction: ltr; flex: 1; min-width: 10rem; overflow-wrap: anywhere; text-align: left; }
.seg { display: inline-flex; border: 1px solid var(--kmv-line); border-radius: 8px; overflow: hidden; }
.seg button { border: 0; background: none; padding: .15rem .6rem; font-size: .8rem; cursor: pointer; }
.seg button[aria-pressed="true"] { background: var(--kmv-soft); font-weight: 600; }
.btn { border: 1px solid var(--kmv-line); background: var(--kmv-bg); border-radius: 8px; padding: .3rem .9rem; cursor: pointer; text-decoration: none; color: inherit; font-size: .88rem; white-space: nowrap; }
.btn:hover { background: var(--kmv-soft); }
.btn.primary { background: var(--kmv-brand); border-color: var(--kmv-brand); color: #fff; font-weight: 600; }
.btn.primary:hover { filter: brightness(1.08); }
.btn[disabled] { opacity: .45; cursor: not-allowed; filter: none; }
.btn.ok { border-color: var(--k-text-success, #15803d); color: var(--k-text-success, #15803d); }
.btn.no { border-color: var(--kmv-todo); color: var(--kmv-todo); }
h2 { font-size: .95rem; margin: .4rem 0 .2rem; }
.changes { margin: 0; padding-inline-start: 1.1rem; font-size: .85rem; color: var(--kmv-muted); }
.changes code { color: var(--kmv-fg); }
details.box { background: var(--kmv-bg); border: 1px solid var(--kmv-line); border-radius: 12px; padding: .5rem .8rem; }
details.box summary { cursor: pointer; font-weight: 600; font-size: .9rem; }
.bar { display: flex; align-items: center; gap: .6rem; padding: .6rem 1.2rem; background: var(--kmv-bg); border-top: 1px solid var(--kmv-line); flex-wrap: wrap; }
.bar .sel { flex: 1; font-size: .88rem; color: var(--kmv-muted); }
.pkgopt { font-size: .85rem; display: flex; gap: .35rem; align-items: center; }
.pkg { background: var(--kmv-bg); border: 1px solid var(--kmv-line); border-radius: 12px; padding: .7rem 1rem; margin-bottom: .7rem; }
.pkg pre { background: var(--kmv-soft); border-radius: 8px; padding: .5rem .7rem; overflow: auto; font: 12.5px var(--kmv-mono); margin: .3rem 0; }
.empty-state { text-align: center; color: var(--kmv-muted); padding: 3rem 1rem; }
dialog { border: 1px solid var(--kmv-line); border-radius: 14px; padding: 1.1rem 1.3rem; background: var(--kmv-bg); color: var(--kmv-fg); max-width: 28rem; box-shadow: 0 10px 40px #0003; }
dialog::backdrop { background: #0005; } dialog p { margin: 0 0 1rem; } dialog .acts { display: flex; gap: .5rem; }
#toast { position: fixed; inset-inline: 0; bottom: 4.5rem; margin: auto; width: fit-content; max-width: 90vw; background: var(--kmv-fg); color: var(--kmv-bg); padding: .5rem 1rem; border-radius: 10px; font-size: .9rem; opacity: 0; transform: translateY(.5rem); transition: .2s; pointer-events: none; }
#toast.on { opacity: 1; transform: none; }
.summary .kmv-card { padding: .45rem .8rem; } .summary .kmv-card b { font-size: 1.15rem; }
@media (min-width: 64rem) { .summary .kmv-cards { grid-template-columns: repeat(5, 1fr); } }
@media (max-width: 52rem) {
  html, body { height: auto; } body { display: block; }
  .files { display: block; } .list { max-height: 45vh; margin-bottom: .8rem; } .detail { overflow: visible; }
  .summary .kmv-cards { grid-template-columns: repeat(3, 1fr); } .bar { position: sticky; bottom: 0; } .keys { display: none; }
}
`;

/* اسکریپت سمت مرورگر؛ به صورت متن در صفحه گذاشته می‌شود (بدون باندل) */
function clientScript() {
  const $ = (s) => document.querySelector(s);
  const api = (p, o = {}) => fetch(p + (p.includes("?") ? "&" : "?") + "t=" + encodeURIComponent(TOKEN), { ...o, headers: { "x-kashi-token": TOKEN, "content-type": "application/json", ...(o.headers || {}) } }).then(async (r) => { const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.error || r.status), { status: r.status }); return j; });
  const fa = (n) => Number(n).toLocaleString("fa-IR", { useGrouping: false, maximumFractionDigits: 1 });
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const STATUS = { pending: "", "manual-only": "فقط دستی", written: "نوشته شد", skipped: "رد شد", conflict: "تداخل", error: "خطا" };

  let S = null, current = null, mode = localStorage.getItem("kmv-mode") || "split", fullCtx = false, filter = "all", q = "";
  const accept = new Map();

  function ask(text) {
    const d = $("#confirm");
    $("#confirmText").textContent = text;
    return new Promise((res) => {
      const done = (v) => { d.close(); $("#confirmOk").onclick = $("#confirmNo").onclick = null; res(v); };
      $("#confirmOk").onclick = () => done(true);
      $("#confirmNo").onclick = () => done(false);
      d.oncancel = () => done(false);
      d.showModal(); $("#confirmOk").focus();
    });
  }

  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove("on"), 2600); }

  function visible() {
    return S.files.filter((f) => (filter === "all" || (filter === "todo" ? f.todo > 0 : !!f.error)) && (!q || f.path.toLowerCase().includes(q)));
  }

  function renderHeader() {
    $("#meta").innerHTML = '<bdi dir="ltr">' + esc(S.root) + '</bdi> · <bdi dir="ltr">@kashi-ui/codemod ' + esc(S.version) + "</bdi>";
    $("#summary").innerHTML = S.summaryHtml;
    $("#manualCount").textContent = S.summary.manual ? fa(S.summary.manual) : "";
    const b = $("#banner");
    if (S.blocked === "dry-run") b.innerHTML = "اجرای آزمایشی (<code>--dry-run</code>): فقط می‌بینید؛ چیزی نوشته نمی‌شود.";
    else if (S.blocked === "dirty") b.innerHTML = "git تمیز نیست (" + fa(S.gitDirty.length) + " فایل ثبت‌نشده)؛ نوشتن بسته است تا تغییرهای ابزار با کار شما قاطی نشود. commit کنید و دوباره اجرا کنید، یا <code>--force</code> بدهید.";
    else if (S.gitDirty === null) b.innerHTML = "این پوشه در git نیست؛ پیش از نوشتن یک نسخهٔ پشتیبان بگیرید.";
    else b.innerHTML = "";
    $("#manualAll").innerHTML = '<h2>همهٔ کارهای دستی و موارد بازبینی</h2><p class="meta">کنار هر کدام در کد یک کامنت <code>TODO(kashi-migrate)</code> هست. روی جای هر مورد بزنید تا در diff دیده شود.</p>' + S.manualHtml;
    $("#pkgs").innerHTML = S.packages.length ? S.packages.map((p) => '<div class="pkg"><h2 dir="ltr" style="text-align:left"><code>' + esc(p.path) + "</code></h2>" +
      (p.add.length ? "<p>نصب:</p><pre dir=\"ltr\">npm i " + p.add.map((a) => esc(a.name)).join(" ") + "</pre>" : "") +
      (p.remove.length ? "<p>حذف (دیگر import نمی‌شوند):</p><pre dir=\"ltr\">npm rm " + p.remove.map(esc).join(" ") + "</pre>" : "") +
      (p.keep.length ? "<p>فعلاً بماند:</p><ul>" + p.keep.map((k) => '<li><code dir="ltr">' + esc(k.name) + "</code>: " + esc(k.reason) + "</li>").join("") + "</ul>" : "") +
      "</div>").join("") + (S.pkgApplied ? '<p class="meta">package.json به‌روز شد؛ <code>npm install</code> را اجرا کنید.</p>' : "")
      : '<p class="empty-state">package.json پیدا نشد.</p>';
    $("#repHtml").href = "/api/report.html?t=" + encodeURIComponent(TOKEN);
    $("#repJson").href = "/api/report.json?t=" + encodeURIComponent(TOKEN);
    $("#pkgJson").disabled = !!S.blocked || S.pkgApplied || !S.packages.some((p) => p.add.length || p.remove.length);
  }

  function renderList() {
    const ul = $("#fileList");
    const items = visible();
    ul.innerHTML = items.length ? items.map((f) => {
      const can = f.status === "pending" && !S.blocked;
      return '<li role="option" data-id="' + f.id + '" aria-selected="' + (current === f.id) + '">' +
        (f.status === "pending" ? '<input type="checkbox" aria-label="پذیرفتن ' + esc(f.path) + '" ' + (accept.get(f.id) ? "checked" : "") + (can ? "" : " disabled") + ">" : "<span></span>") +
        '<span class="p" title="' + esc(f.path) + '">' + esc(f.path) + "</span>" +
        '<span class="b">' + (f.changes ? "<span>" + fa(f.changes) + " تبدیل</span>" : "") + (f.todo ? '<span class="t">' + fa(f.todo) + " دستی</span>" : "") +
        (f.coverage != null ? "<span>" + fa(f.coverage) + "٪</span>" : "") + (f.error ? '<span class="e">خطای نحوی</span>' : "") +
        (STATUS[f.status] ? '<span class="st ' + f.status + '">' + STATUS[f.status] + "</span>" : "") + "</span></li>";
    }).join("") : '<li class="empty-state" style="display:block">فایلی با این صافی نیست.</li>';
    renderBar();
  }

  function renderBar() {
    const pending = S.files.filter((f) => f.status === "pending");
    const n = pending.filter((f) => accept.get(f.id)).length;
    const written = S.files.filter((f) => f.status === "written").length;
    $("#selInfo").textContent = pending.length ? fa(n) + " از " + fa(pending.length) + " فایل برای نوشتن انتخاب شده" + (written ? " · " + fa(written) + " فایل نوشته شد" : "") : written ? fa(written) + " فایل نوشته شد. پس از کارهای دستی یک بار دیگر اجرا کنید." : "فایلی برای نوشتن نیست.";
    const btn = $("#apply");
    btn.disabled = !!S.blocked || (!n && !($("#pkgJson").checked && !S.pkgApplied));
    btn.textContent = n ? "نوشتن " + fa(n) + " فایل" : "نوشتن فایل‌ها";
  }

  async function select(id, line) {
    current = id;
    for (const li of document.querySelectorAll("#fileList li")) li.setAttribute("aria-selected", String(li.dataset.id === id));
    document.querySelector('#fileList li[data-id="' + id + '"]')?.scrollIntoView({ block: "nearest" });
    const d = await api("/api/file?id=" + id + "&mode=" + mode + (fullCtx ? "&context=all" : ""));
    if (current !== id) return;
    const f = S.files.find((x) => x.id === id);
    const can = f.status === "pending" && !S.blocked;
    $("#detail").innerHTML =
      '<div class="dh"><span class="p">' + esc(d.path) + "</span>" +
      (STATUS[f.status] ? '<span class="st ' + f.status + '">' + STATUS[f.status] + "</span>" : "") +
      '<span class="seg" role="group" aria-label="نوع نمایش"><button data-mode="split" aria-pressed="' + (mode === "split") + '">کنارهم</button><button data-mode="unified" aria-pressed="' + (mode === "unified") + '">یکپارچه</button></span>' +
      '<button class="btn" id="ctx">' + (fullCtx ? "فقط تغییرها" : "همهٔ فایل") + "</button>" +
      '<a class="btn" href="' + esc(d.editor) + '">باز کردن در ویرایشگر</a>' +
      (f.status === "pending" ? '<button class="btn ' + (accept.get(id) ? "ok" : "") + '" id="acc"' + (can ? "" : " disabled") + ">" + (accept.get(id) ? "✓ پذیرفته" : "پذیرفتن") + '</button><button class="btn ' + (accept.get(id) ? "" : "no") + '" id="rej"' + (can ? "" : " disabled") + ">" + (accept.get(id) ? "رد" : "✕ رد شده") + "</button>" : "") +
      "</div>" +
      (d.error ? '<p class="kmv-empty" style="color:var(--kmv-todo)">این فایل خوانده نشد: ' + esc(d.error) + " (فایل دست نخورد)</p>" : "") +
      (d.todo + d.review ? '<details class="box" open><summary>کارهای دستی این فایل (' + fa(d.todo + d.review) + ")</summary>" + d.manualHtml + "</details>" : "") +
      d.diffHtml +
      (d.changeList.length ? '<details class="box"><summary>فهرست تبدیل‌ها (' + fa(d.changeList.length) + ')</summary><ul class="changes">' + d.changeList.map((c) => '<li><code dir="ltr">' + c.line + "</code> " + esc(c.message) + "</li>").join("") + "</ul></details>" : "");
    if (line) flash(line);
  }

  function flash(line) {
    // خط TODO پس از تبدیل؛ نزدیک‌ترین ردیف هم‌شماره یا بعدی
    const rows = [...document.querySelectorAll("#detail tr[data-line]")];
    const row = rows.find((r) => Number(r.dataset.line) >= Number(line));
    if (!row) return;
    row.scrollIntoView({ block: "center", behavior: "smooth" });
    row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash");
  }

  function show(view) {
    for (const b of document.querySelectorAll(".tabs button")) b.setAttribute("aria-selected", String(b.dataset.view === view));
    for (const v of ["files", "manual", "packages"]) $("#view-" + v).hidden = v !== view;
  }

  function setAccept(id, v) { accept.set(id, v); renderList(); if (current === id) select(id); }

  // ---------- رویدادها ----------
  document.addEventListener("click", (e) => {
    const t = e.target;
    const tab = t.closest(".tabs button"); if (tab) return show(tab.dataset.view);
    const chip = t.closest(".chips button"); if (chip) { filter = chip.dataset.filter; for (const c of document.querySelectorAll(".chips button")) c.setAttribute("aria-pressed", String(c === chip)); return renderList(); }
    const box = t.closest("#fileList input"); if (box) return setAccept(box.closest("li").dataset.id, box.checked);
    const li = t.closest("#fileList li[data-id]"); if (li) return select(li.dataset.id);
    const m = t.closest("[data-mode]"); if (m) { mode = m.dataset.mode; localStorage.setItem("kmv-mode", mode); return select(current); }
    if (t.closest("#ctx")) { fullCtx = !fullCtx; return select(current); }
    if (t.closest("#acc")) return setAccept(current, true);
    if (t.closest("#rej")) return setAccept(current, false);
    const jump = t.closest('a[href^="#f="]');
    if (jump) { e.preventDefault(); const p = new URLSearchParams(jump.getAttribute("href").slice(1)); show("files"); filter = "all"; renderList(); return select(p.get("f"), p.get("l")); }
  });
  $("#q").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); renderList(); });
  $("#pkgJson").addEventListener("change", renderBar);
  $("#apply").addEventListener("click", async () => {
    const pending = S.files.filter((f) => f.status === "pending");
    const acc = pending.filter((f) => accept.get(f.id)).map((f) => f.id);
    const rej = pending.filter((f) => !accept.get(f.id)).map((f) => f.id);
    const upd = $("#pkgJson").checked;
    if (!(await ask("نوشتن " + fa(acc.length) + " فایل" + (upd ? " و به‌روزرسانی package.json" : "") + "؟" + (rej.length ? " " + fa(rej.length) + " فایل ردشده دست نمی‌خورد." : "")))) return;
    $("#apply").disabled = true;
    try {
      const r = await api("/api/apply", { method: "POST", body: JSON.stringify({ accept: acc, reject: rej, updatePackageJson: upd }) });
      S = r.state; renderHeader(); renderList(); if (current) select(current);
      const w = r.results.filter((x) => x.status === "written").length, c = r.results.filter((x) => x.status === "conflict").length;
      toast(fa(w) + " فایل نوشته شد" + (c ? " · " + fa(c) + " فایل در این فاصله عوض شده بود و دست نخورد" : ""));
    } catch (err) { toast("نوشتن نشد: " + err.message); renderBar(); }
  });
  $("#quit").addEventListener("click", async () => {
    await api("/api/quit", { method: "POST" }).catch(() => {});
    document.body.innerHTML = '<p class="empty-state">سرور بسته شد. می‌توانید این زبانه را ببندید.</p>';
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea") || e.metaKey || e.ctrlKey || e.altKey || !S) return;
    const items = visible(); const i = items.findIndex((f) => f.id === current);
    if (e.key === "j" || e.key === "ArrowDown") { const n = items[Math.min(items.length - 1, i + 1)]; if (n) { e.preventDefault(); select(n.id); } }
    else if (e.key === "k" || e.key === "ArrowUp") { const n = items[Math.max(0, i - 1)]; if (n) { e.preventDefault(); select(n.id); } }
    else if (e.key === "a" && current) setAccept(current, true);
    else if (e.key === "x" && current) setAccept(current, false);
    else if (e.key === "s" && current) { mode = mode === "split" ? "unified" : "split"; localStorage.setItem("kmv-mode", mode); select(current); }
  });

  api("/api/state").then((s) => {
    S = s;
    for (const f of S.files) if (f.status === "pending") accept.set(f.id, true);
    renderHeader(); renderList();
    const first = S.files.find((f) => f.changed) || S.files[0];
    if (first) select(first.id); else $("#detail").innerHTML = '<p class="empty-state">هیچ فایلی از ' + esc(S.label) + " استفاده نمی‌کند.</p>";
  }).catch((e) => { document.body.innerHTML = '<p class="empty-state">خطا: ' + esc(e.message) + "</p>"; });
}
