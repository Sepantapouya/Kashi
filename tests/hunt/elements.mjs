// وب کامپوننت‌ها در مرورگر واقعی: ویژگی‌های خراب، دادهٔ null، و هشت بار ساختن و برداشتن هر عنصر.
// یافته: خطا، متن خراب، قفل شدن، یا شنونده، تایمر و لایه‌ای که پس از برداشتن عنصر می‌ماند (نشت حافظه).
import { pathToFileURL } from "node:url";
import { availableParallelism } from "node:os";
import { chromium } from "@playwright/test";
import { Findings, JUNK, ROOT, pool, random, serve } from "./lib.mjs";

const PAGE = `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><link rel="stylesheet" href="/packages/css/dist/kashi.css">
<script type="importmap">{"imports":{"@kashi-ui/persian":"/packages/persian/dist/index.js","@kashi-ui/icons":"/packages/icons/dist/index.js","@kashi-ui/schemas":"/packages/schemas/dist/index.js"}}</script>
<script type="module" src="/packages/elements/dist/index.js"></script><body><div id="root"></div>`;
const VALUES = ["", "NaN", "-1", "0", "1.5", "1e309", "5000", "null", "undefined", "[]", "[null]", "{}", "0001-01-01", "2026-13-45", "متن"];

/* پیش از هر اسکریپت: شنونده‌های سراسری و تایمرها شمرده می‌شوند */
function track() {
  const L = (window.__listeners = new Map()), ids = new WeakMap(), cap = (o) => (typeof o === "boolean" ? o : !!o?.capture);
  let c = 0;
  const id = (f) => { if (!ids.has(f)) ids.set(f, ++c); return ids.get(f); };
  for (const [name, T] of [["window", window], ["document", document], ["matchMedia", MediaQueryList.prototype]]) {
    const { addEventListener: add, removeEventListener: remove } = EventTarget.prototype;
    T.addEventListener = function (t, f, o) { if (f) { const k = `${name}:${t}|${id(f)}|${cap(o)}`; L.set(k, 1); o?.signal?.addEventListener("abort", () => L.delete(k)); } return add.call(this, t, f, o); };
    T.removeEventListener = function (t, f, o) { if (f) L.delete(`${name}:${t}|${id(f)}|${cap(o)}`); return remove.call(this, t, f, o); };
  }
  const I = (window.__intervals = new Set()), set = setInterval, clear = clearInterval;
  window.setInterval = (...a) => { const i = set(...a); I.add(i); return i; };
  window.clearInterval = (i) => { I.delete(i); clear(i); };
}

/* در صفحه اجرا می‌شود */
async function probe({ html, tags, attrs, junk, rolls }) {
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), root = document.getElementById("root"), bad = new RegExp(junk), out = [];
  for (let i = 0; i < 200 && !tags.every((t) => customElements.get(t)); i++) await wait(25);
  // ۱) نشت: یک بار برای گرم شدن، بعد هشت بار ساختن، باز کردن و برداشتن
  const cycle = async () => {
    root.innerHTML = html;
    await wait(30);
    for (const e of [...root.querySelectorAll("button,[role=button],[role=combobox],summary,input")].slice(0, 12)) if (e.type !== "submit" && e.type !== "file") { e.focus(); e.click(); }
    await wait(40);
    root.innerHTML = "";
    await wait(20);
  };
  const size = () => ({ شنونده: window.__listeners.size, تایمر: window.__intervals.size, "لایه در body": document.body.childElementCount });
  await cycle(); await wait(350);
  const before = size();
  for (let i = 0; i < 8; i++) await cycle();
  await wait(600);
  const after = size();
  for (const k in after) if (after[k] - before[k] >= 4) out.push(["leak", `${k} پس از برداشتن می‌ماند`, `${before[k]} → ${after[k]} پس از ۸ بار: ${[...new Set([...window.__listeners.keys()].map((x) => x.split("|")[0]))].join(" ")}`]);
  if (getComputedStyle(document.documentElement).overflowY === "hidden" || getComputedStyle(document.body).overflowY === "hidden") out.push(["leak", "اسکرول صفحه قفل ماند", ""]);
  // ۲) هر ویژگی با هر مقدار خراب، سپس چند ترکیب تصادفی
  root.innerHTML = html;
  await wait(20);
  const els = [...root.querySelectorAll("*")].filter((e) => tags.includes(e.localName)).slice(0, 2);
  const text = () => root.innerText + [...root.querySelectorAll("[aria-label],[aria-valuetext]")].map((e) => ` ${e.ariaLabel} ${e.ariaValueText}`).join("");
  const clean = bad.test(text());
  const lone = new Set(); // مقداری که به‌تنهایی خراب کرده در جفت‌ها تکرار نمی‌شود
  const attempt = async (el, list) => {
    const n = out.length, key = ([a, v]) => `${a}=${v}`;
    if (list.length > 1 && (list[0][0] === list[1][0] || list.some((x) => lone.has(key(x))))) return;
    const old = list.map(([a]) => el.getAttribute(a)), t = performance.now(), label = list.map(([a, v]) => `${a}="${v}"`).join(" ");
    for (const [a, v] of list) el.setAttribute(a, v);
    await wait(0);
    const m = text().match(bad), given = list.some(([, v]) => /NaN|undefined/.test(v));
    if (m && !clean && !given) out.push(["text", `${list.map(([a]) => a).join("+")} → ${m[0]}`, label]);
    if (performance.now() - t > 1500 || root.querySelectorAll("*").length > 60_000) out.push(["slow", `${list.map(([a]) => a).join("+")} صفحه را قفل می‌کند`, label]);
    if (list.length === 1 && out.length > n) lone.add(key(list[0]));
    list.forEach(([a], i) => (old[i] === null ? el.removeAttribute(a) : el.setAttribute(a, old[i])));
  };
  const V = /* values */ window.__values;
  window.__now = "";
  for (const el of els) {
    for (const a of attrs) for (const v of V) { window.__now = `${a}="${v}"`; await attempt(el, [[a, v]]); }
    for (let i = 0; i + 3 < rolls.length && attrs.length > 1; i += 4) { const p = [[attrs[Math.floor(rolls[i] * attrs.length)], V[Math.floor(rolls[i + 1] * V.length)]], [attrs[Math.floor(rolls[i + 2] * attrs.length)], V[Math.floor(rolls[i + 3] * V.length)]]]; window.__now = p.map((x) => x.join("=")).join(" "); await attempt(el, p); }
    // ۳) دادهٔ نرسیده از JavaScript
    for (let P = Object.getPrototypeOf(el); P && P !== HTMLElement.prototype; P = Object.getPrototypeOf(P)) for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(P))) {
      if (!d.set || k.startsWith("_")) continue;
      let was; try { was = el[k]; } catch { continue; }
      if (!Array.isArray(was) && !attrs.includes(k)) continue;
      for (const [l, v] of [["null", null], ["undefined", undefined], ...(Array.isArray(was) ? [["[null]", [null]]] : [])]) { window.__now = `.${k} = ${l}`; try { el[k] = v; await wait(0); } catch (e) { out.push(["error", e.message, window.__now]); } }
      try { el[k] = was; } catch { /* فقط خواندنی */ }
    }
  }
  root.innerHTML = "";
  await wait(30);
  return out;
}

export async function hunt({ base, docs, seed, workers = Math.max(2, Math.min(8, availableParallelism())) }) {
  const out = new Findings(), browser = await chromium.launch();
  let checked = 0;
  try {
    await pool(docs, workers, async ({ id, html, tags, attrs }) => {
      const page = await browser.newPage({ viewport: { width: 900, height: 800 }, locale: "fa-IR", timezoneId: "Asia/Tehran" });
      const add = (kind, message, detail) => out.add(`element/${id} ${kind}: ${message}`, detail, id);
      try {
        await page.addInitScript(track);
        await page.addInitScript((v) => { window.__values = v; window.__errors = []; window.addEventListener("error", (e) => window.__errors.push([e.message, window.__now ?? "", e.error?.stack?.split("\n")[1]?.trim() ?? ""])); window.addEventListener("unhandledrejection", (e) => window.__errors.push([String(e.reason?.message ?? e.reason), window.__now ?? "", ""])); }, VALUES);
        page.on("dialog", (d) => d.dismiss().catch(() => {}));
        await page.goto(`${base}/`);
        const r = random(seed, id), rolls = Array.from({ length: 80 }, r);
        let timer;
        const found = await Promise.race([page.evaluate(probe, { html, tags, attrs, junk: JUNK.source, rolls }), new Promise((_, no) => { timer = setTimeout(() => no(new Error("hang")), 60_000); })]).finally(() => clearTimeout(timer));
        for (const f of found) add(...f);
        for (const [m, now, at] of await page.evaluate(() => window.__errors)) if (!/ResizeObserver loop/.test(m)) add("error", m, `${now} ${at.replaceAll(base, "")}`);
        checked++;
      } catch (e) { add("hang", "پاسخ نداد", e.message.split("\n")[0]); }
      await page.close().catch(() => {});
    });
  } finally { await browser.close(); }
  return { findings: out.list(), checked };
}

export async function run({ seed }) {
  const { ELEMENT_DOCS } = await import(pathToFileURL(`${ROOT}/apps/docs/src/data/elements.ts`).href);
  const docs = Object.entries(ELEMENT_DOCS).filter(([, d]) => d.html && d.tags?.length).map(([, d]) => ({ id: d.tags[0], html: d.html, tags: d.tags, attrs: (d.attrs ?? []).map(([a]) => a).filter((a) => /^[a-z][a-z-]*$/.test(a)) }));
  const site = await serve(ROOT, { "/": PAGE });
  try {
    const { findings, checked } = await hunt({ base: site.url, docs, seed });
    return { findings, stats: { "وب کامپوننت": checked }, enough: checked >= 100 };
  } finally { site.close(); }
}
