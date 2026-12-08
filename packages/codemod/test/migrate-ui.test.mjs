// رابط‌های بصری مهاجرت: نمای مشترک diff، ورودی مرورگر (بدون node:) و سرور محلی --ui
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { execFileSync } from "node:child_process";
import { request } from "node:http";
import { splitDiff, diffStat, diffHtml, manualHtml, codeHtml, summaryHtml } from "../src/migrate/view.mjs";
import { migrateInMemory } from "../src/browser.mjs";
import { migrateProject } from "../src/migrate/run.mjs";
import { startUi } from "../src/migrate/ui.mjs";

const ANTD = `import { Button } from "antd";\nexport const A = () => <Button type="primary">ok</Button>;\n`;
const ANTD2 = `import { Tag } from "antd";\nexport const B = () => <Tag color="green">«فعال»</Tag>;\n`;

test("splitDiff: حذف و افزوده کنار هم جفت و زمینهٔ دور جمع می‌شود", () => {
  const a = Array.from({ length: 20 }, (_, i) => `l${i}`);
  const b = [...a];
  b[10] = "L10";
  const blocks = splitDiff(a.join("\n"), b.join("\n"));
  assert.deepEqual(blocks.map((x) => x.kind), ["gap", "rows", "gap"]);
  const row = blocks[1].rows.find((r) => r.l?.k === "-");
  assert.deepEqual([row.l.n, row.l.t, row.r.n, row.r.t, row.r.k], [11, "l10", 11, "L10", "+"]);
  assert.equal(blocks[0].count, 7);
  assert.equal(splitDiff("a\nb", "a\nc", { context: Infinity }).length, 1);
  assert.deepEqual(diffStat("a\nb\nc", "a\nB\nc\nd"), { add: 2, del: 1 });
});

test("diffHtml: escape، برجسته‌کردن درون خط، TODO و جدا کردن متن فارسی", () => {
  const html = diffHtml(`<b title="x">سلام</b>\n`, `<b title="y">سلام</b>\n{/* TODO(kashi-migrate): x */}\n`);
  assert.ok(!html.includes("<b title"), "کد باید escape شود");
  assert.match(html, /&lt;b title=&quot;<mark>y<\/mark>&quot;&gt;/);
  assert.match(html, /<bdi dir="rtl">سلام<\/bdi>/);
  assert.match(html, /class="n add todo"/);
  assert.match(diffHtml("a\n", "b\n", { mode: "unified" }), /<table class="unified">/);
  assert.match(diffHtml("a\n", "b\n", { labels: ["MUI · a.tsx", "<کاشی>"] }), /<th colspan="2" class="del">MUI · a.tsx<\/th><th colspan="2" class="add">&lt;کاشی&gt;<\/th>/);
  assert.match(diffHtml("a\nb\n", "a\nc\nd\n"), /td class="c empty"/);
  assert.match(diffHtml("same", "same"), /تغییری نیست/);
  assert.equal(codeHtml(`t("در انتظار") <x>`), `t(&quot;<bdi dir="rtl">در انتظار</bdi>&quot;) &lt;x&gt;`);
});

test("manualHtml و summaryHtml: escape و ارقام فارسی", () => {
  const h = manualHtml([{ file: "a.tsx", line: 3, rule: "<Grid>", message: "<img onerror=x>", severity: "todo" }], { href: (m) => `#l=${m.line}` });
  assert.ok(!h.includes("<img"));
  assert.match(h, /href="#l=3"/);
  assert.match(manualHtml([]), /کار دستی نمانده/);
  const s = summaryHtml({ coverage: 87.5, converted: 7, usages: 8, filesScanned: 1, filesChanged: 1, filesUsingLibrary: 1, changes: 7, manual: 1, review: 0 });
  assert.match(s, /۸۷٫۵٪/);
  assert.match(s, /width:87.5%/);
});

test("ورودی مرورگر: هیچ ماژول node: در گراف import نیست و دو گذر اجرا می‌شود", () => {
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const src = readFileSync(file, "utf8");
    for (const m of src.matchAll(/(?:^|\n)\s*(?:import|export)[^;]*?from\s*["']([^"']+)["']/g)) {
      const spec = m[1];
      assert.ok(!spec.startsWith("node:") && !["fs", "path", "child_process", "os", "http"].includes(spec), `${file} → ${spec}`);
      if (spec.startsWith(".")) walk(join(dirname(file), spec));
    }
  };
  walk(new URL("../src/browser.mjs", import.meta.url).pathname);
  assert.ok(seen.size > 10);
  const { results, report } = migrateInMemory([{ file: "a.tsx", code: ANTD }, { file: "b.tsx", code: ANTD2 }], "antd");
  assert.equal(report.summary.coverage, 100);
  assert.match(results[0].code, /from "@kashi-ui\/react"/);
  assert.match(results[1].code, /<Badge tone="success">/);
});

// ---------- سرور --ui ----------
function project(t, files) {
  const dir = mkdtempSync(join(tmpdir(), "kashi-ui-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [f, c] of Object.entries(files)) { mkdirSync(join(dir, f, ".."), { recursive: true }); writeFileSync(join(dir, f), c); }
  const git = (...a) => execFileSync("git", a, { cwd: dir, env: { ...process.env, GIT_CONFIG_NOSYSTEM: "1" } });
  git("init", "-q");
  git("add", "-A");
  git("-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "init");
  return dir;
}

function http(url, { method = "GET", headers = {}, body } = {}) {
  return new Promise((res, rej) => {
    const req = request(url, { method, headers }, (r) => {
      let s = "";
      r.setEncoding("utf8");
      r.on("data", (c) => { s += c; });
      r.on("end", () => res({ status: r.statusCode, headers: r.headers, body: s, json: () => JSON.parse(s) }));
    });
    req.on("error", rej);
    if (body) req.write(body);
    req.end();
  });
}

async function serve(t, dir, opts = {}) {
  const run = migrateProject({ from: "antd", paths: ["."], cwd: dir, dryRun: false });
  const ui = await startUi({ run, from: "antd", open: false, port: 0, ...opts });
  t.after(() => ui.server.close());
  const u = new URL(ui.url);
  const token = u.searchParams.get("t");
  const base = `${u.origin}`;
  return { ui, base, token, run };
}

test("--ui: فقط با توکن و Host محلی پاسخ می‌دهد", async (t) => {
  const dir = project(t, { "package.json": `{"dependencies":{"antd":"^5"}}`, "src/a.tsx": ANTD });
  const { base, token } = await serve(t, dir);
  assert.equal((await http(`${base}/`)).status, 403);
  assert.equal((await http(`${base}/api/state?t=wrong`)).status, 403);
  assert.equal((await http(`${base}/api/state?t=${token}`, { headers: { host: "evil.example:80" } })).status, 403);
  const page = await http(`${base}/?t=${token}`);
  assert.equal(page.status, 200);
  assert.match(page.headers["content-security-policy"], /default-src 'none'/);
  assert.match(page.body, /مهاجرت از Ant Design به کاشی/);
  // POST بدون سرآیند توکن (مثلاً فرم از سایت دیگر) رد می‌شود حتی با t در نشانی
  const post = await http(`${base}/api/apply?t=${token}`, { method: "POST", body: JSON.stringify({ accept: ["0"] }) });
  assert.equal(post.status, 403);
  assert.equal(readFileSync(join(dir, "src/a.tsx"), "utf8"), ANTD);
});

test("--ui: diff هر فایل، نوشتن پذیرفته‌ها، رد بقیه، تداخل و پایان", async (t) => {
  const dir = project(t, { "package.json": `{"dependencies":{"antd":"^5"}}`, "src/a.tsx": ANTD, "src/b.tsx": ANTD2, "src/c.tsx": ANTD });
  const { ui, base, token } = await serve(t, dir);
  const H = { "x-kashi-token": token, "content-type": "application/json" };
  const state = (await http(`${base}/api/state?t=${token}`)).json();
  assert.equal(state.blocked, null);
  assert.deepEqual(state.files.map((f) => [f.path, f.status]), [["src/a.tsx", "pending"], ["src/b.tsx", "pending"], ["src/c.tsx", "pending"]]);
  const id = (p) => state.files.find((f) => f.path === p).id;

  const file = (await http(`${base}/api/file?t=${token}&id=${id("src/b.tsx")}&mode=split`)).json();
  assert.match(file.diffHtml, /<table class="split">/);
  assert.ok(file.changeList.length > 0);

  // کاربر c را در این فاصله دستی عوض کرده است
  writeFileSync(join(dir, "src/c.tsx"), ANTD + "// edited\n");
  const r = (await http(`${base}/api/apply?t=${token}`, { method: "POST", headers: H, body: JSON.stringify({ accept: [id("src/a.tsx"), id("src/c.tsx")], reject: [id("src/b.tsx")] }) })).json();
  assert.deepEqual(Object.fromEntries(r.results.map((x) => [x.id, x.status])), { [id("src/a.tsx")]: "written", [id("src/c.tsx")]: "conflict", [id("src/b.tsx")]: "skipped" });
  assert.match(readFileSync(join(dir, "src/a.tsx"), "utf8"), /@kashi-ui\/react/);
  assert.equal(readFileSync(join(dir, "src/b.tsx"), "utf8"), ANTD2);
  assert.equal(readFileSync(join(dir, "src/c.tsx"), "utf8"), ANTD + "// edited\n");
  // نوشتن دوباره همان فایل کاری نمی‌کند
  const again = (await http(`${base}/api/apply?t=${token}`, { method: "POST", headers: H, body: JSON.stringify({ accept: [id("src/a.tsx")] }) })).json();
  assert.deepEqual(again.results, []);

  const rep = await http(`${base}/api/report.json?t=${token}`);
  assert.match(rep.headers["content-disposition"], /attachment/);
  assert.equal(rep.json().from, "antd");

  assert.equal((await http(`${base}/api/quit?t=${token}`, { method: "POST", headers: H })).status, 200);
  const done = await ui.done;
  assert.deepEqual(done.written, ["src/a.tsx"]);
});

test("--ui: با git نا‌تمیز یا --dry-run فقط نمایش می‌دهد", async (t) => {
  const dir = project(t, { "package.json": `{"dependencies":{"antd":"^5"}}`, "src/a.tsx": ANTD });
  writeFileSync(join(dir, "notes.txt"), "wip\n");
  const { base, token } = await serve(t, dir);
  const H = { "x-kashi-token": token, "content-type": "application/json" };
  assert.equal((await http(`${base}/api/state?t=${token}`)).json().blocked, "dirty");
  const r = await http(`${base}/api/apply?t=${token}`, { method: "POST", headers: H, body: JSON.stringify({ accept: ["0"] }) });
  assert.equal(r.status, 409);
  assert.equal(readFileSync(join(dir, "src/a.tsx"), "utf8"), ANTD);

  const forced = await serve(t, dir, { force: true });
  assert.equal((await http(`${forced.base}/api/state?t=${forced.token}`)).json().blocked, null);
  const dry = await serve(t, dir, { dryRun: true, force: true });
  assert.equal((await http(`${dry.base}/api/state?t=${dry.token}`)).json().blocked, "dry-run");
});
