// خود شکارچی سالم است؟ باگ‌هایی که عمداً کاشته‌ایم باید پیدا شوند و نمونهٔ سالم نباید یافته بدهد.
//   npm run hunt:test
import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { random, serve, weekSeed } from "./lib.mjs";
import { fuzz } from "./props.mjs";
import { patrol, visit } from "./pages.mjs";
import { hunt } from "./elements.mjs";
import { report } from "./report.mjs";

const ids = (r) => r.findings.map((f) => f.id);

test("شمارهٔ هفته و ترتیب تصادفی تکرارپذیرند", () => {
  assert.equal(weekSeed(new Date("2026-12-23")), 202652);
  assert.equal(weekSeed(new Date("2027-01-01")), 202653);
  assert.deepEqual(Array.from({ length: 5 }, random(1, "a")), Array.from({ length: 5 }, random(1, "a")));
  assert.notEqual(random(1, "a")(), random(2, "a")());
});

test("دادهٔ خراب: خطا، متن خراب و خروجی غول‌آسا پیدا می‌شود؛ کامپوننت سالم یافته ندارد", () => {
  const render = (C, p) => C(p), one = (C, p) => new Map([["X", { C, props: [p] }]]);
  assert.deepEqual(ids(fuzz(one((p) => `<ul>${p.items.map((i) => `<li>${i.t}</li>`).join("")}</ul>`, { items: [{ t: "الف" }] }), render, { seed: 1 })), ["react/X.items", "react/X.items[].t"]);
  assert.deepEqual(ids(fuzz(one((p) => `<b>${p.n * 2}</b>`, { n: 2 }), render, { seed: 1 })), ["react/X.n"]);
  assert.deepEqual(ids(fuzz(one((p) => "<i></i>".repeat(p.n > 1000 ? 5e5 : 1), { n: 2 }), render, { seed: 1 })), ["react/X.n"]);
  assert.deepEqual(ids(fuzz(one((p) => `<b max="${p.n}">${Number.isFinite(p.n) ? p.n : 0}</b>`, { n: 2 }), render, { seed: 1 })), [], "ویژگی فنی متن کاربر نیست");
  // فقط با خراب شدن دو prop با هم
  const two = (p) => { if (p.a === 0 && p.b === 0) throw new Error("هر دو صفر"); return "<b></b>"; };
  assert.deepEqual(ids(fuzz(one(two, { a: 1, b: 1 }), render, { seed: 1, pairs: 4000 })), ["react/X.a+b"]);
});

const wrap = (body) => `<!doctype html><html lang="fa"><meta charset="utf-8"><main><h1>صفحهٔ نمونه برای آزمودن خود شکارچی باگ</h1>${body}</main>`;
test("گشت صفحه‌ها: هر نوع خرابی کاشته‌شده پیدا می‌شود و صفحهٔ سالم پاک است", async () => {
  const site = await serve(process.cwd(), {
    "/ok/": wrap('<button onclick="this.textContent=1">بزن</button><input><p>توضیح: NaN یعنی عدد نیست</p>'),
    "/error/": wrap('<button onclick="null.x">بزن</button>'),
    "/text/": wrap('<button onclick="this.textContent=0/0">بزن</button>'),
    "/scroll/": wrap('<button onclick="document.body.style.overflow=\'hidden\'">بزن</button>'),
    "/blank/": wrap('<button onclick="document.querySelector(\'main\').innerHTML=\'\'">بزن</button>'),
    "/reload/": wrap('<form><button>بزن</button></form>'),
  });
  try {
    const { findings, clicks } = await patrol({ base: site.url, urls: ["/ok/", "/error/", "/text/", "/scroll/", "/blank/", "/reload/"], seed: 1, widths: [360] });
    assert.ok(clicks >= 7, `${clicks} تعامل`);
    for (const k of ["error", "text", "scroll", "blank", "reload"]) assert.ok(findings.some((f) => f.id.startsWith(`page/${k}:`) && f.where.every((w) => w.startsWith(`/${k}/`))), `${k} پیدا نشد: ${JSON.stringify(findings)}`);
    assert.ok(!findings.some((f) => f.where.some((w) => w.startsWith("/ok/"))), JSON.stringify(findings));
    // ساعت مرورگر واقعاً عوض می‌شود
    const browser = await chromium.launch();
    try { const days = new Set(); for (let s = 0; s < 8; s++) days.add((await visit(browser, site.url, "/ok/", 360, s)).day); assert.ok(days.size > 1); } finally { await browser.close(); }
  } finally { site.close(); }
});

test("وب کامپوننت: نشت، خطا و متن خراب پیدا می‌شود", async () => {
  const site = await serve(process.cwd(), { "/": `<!doctype html><meta charset="utf-8"><body><div id="root"></div><script>
    customElements.define("x-ok", class extends HTMLElement { connectedCallback() { this.textContent = "سالم"; } });
    customElements.define("x-leak", class extends HTMLElement { connectedCallback() { addEventListener("resize", () => this); } });
    customElements.define("x-bad", class extends HTMLElement { static observedAttributes = ["max"]; attributeChangedCallback() { this.textContent = 5 / this.getAttribute("max"); if (this.getAttribute("max") === "[]") null.x; } });
  </script>` });
  try {
    const doc = (t, attrs = []) => ({ id: t, html: `<${t}></${t}>`, tags: [t], attrs });
    const { findings, checked } = await hunt({ base: site.url, docs: [doc("x-ok", ["max"]), doc("x-leak"), doc("x-bad", ["max"])], seed: 1 });
    assert.equal(checked, 3);
    assert.ok(findings.some((f) => f.id.startsWith("element/x-leak leak")), JSON.stringify(findings));
    assert.ok(findings.some((f) => f.id.startsWith("element/x-bad text")) && findings.some((f) => f.id.startsWith("element/x-bad error")), JSON.stringify(findings));
    assert.ok(!findings.some((f) => f.where.includes("x-ok")), JSON.stringify(findings));
  } finally { site.close(); }
});

test("گزارش: یافتهٔ شناخته‌شده حذف می‌شود، اجرای ناقص «پاک» حساب نمی‌شود و @ در issue زنده نمی‌شود", () => {
  const r = (findings, enough = true) => [{ part: "props", findings, stats: { رندر: 3000 }, enough, took: 1 }];
  const f = (id) => ({ id, detail: "@someone `x`", where: ["null"] });
  const a = report(r([f("react/A.b"), f("react/C.d")]), { "react/A.b": "دلیل", "react/Old.x": "دلیل" }, { seed: 1, full: true });
  assert.deepEqual([a.fresh.length, a.broken, a.stale], [1, [], ["react/Old.x"]]);
  assert.match(a.markdown, /`@someone ˋxˋ`/);
  const b = report(r([], false), {}, { seed: 1, full: true });
  assert.deepEqual(b.broken, ["props"]);
  assert.match(b.markdown, /کامل اجرا نشد/);
});
