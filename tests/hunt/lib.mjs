// ابزار مشترک شکار باگ: تصادفی قابل تکرار، یافته‌ها، و سرور ایستا
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";

export const ROOT = process.cwd();
/** متنی که کاربر هرگز نباید ببیند */
export const JUNK = /\bNaN\b|\bInfinity\b|\[object |Invalid Date|\bundefined\b/;

/** شمارهٔ هفته، مثل 202652؛ هر هفته ترتیب تازه، و با همان شماره دوباره همان ترتیب */
export function weekSeed(d = new Date()) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return t.getUTCFullYear() * 100 + Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
}

/** تصادفی با دانه؛ key هر صفحه یا کامپوننت را از بقیه مستقل می‌کند تا تنها هم همان‌طور تکرار شود */
export function random(seed, key = "") {
  let a = 2166136261;
  for (const c of `${seed}|${key}`) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** یافته‌ها با شناسهٔ پایدار: یک باگ در ده صفحه یک یافته است، نه ده تا */
export class Findings {
  map = new Map();
  add(id, detail, where) {
    id = id.replace(/\s+/g, " ").trim().slice(0, 200);
    const f = this.map.get(id) ?? this.map.set(id, { id, detail: String(detail).replace(/\s+/g, " ").slice(0, 400), where: [] }).get(id);
    if (!f.where.includes(where)) f.where.push(where);
  }
  list() {
    return [...this.map.values()].sort((a, b) => a.id.localeCompare(b.id));
  }
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".xml": "text/xml", ".wasm": "application/wasm" };
/** سرور ایستا روی پورت آزاد؛ pages صفحه‌های ساختگی را جلوتر از فایل‌ها می‌دهد */
export async function serve(dir, pages = {}) {
  const server = createServer((q, r) => {
    const path = decodeURIComponent(new URL(q.url, "http://x").pathname);
    if (path in pages) return r.writeHead(200, { "content-type": TYPES[".html"] }).end(pages[path]);
    let file = normalize(join(dir, path));
    if (file !== dir && !file.startsWith(dir + sep)) return r.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) return r.writeHead(404).end("not found");
    r.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/** کارها را با چند کارگر هم‌زمان انجام می‌دهد */
export async function pool(jobs, size, fn) {
  const left = [...jobs];
  await Promise.all(Array.from({ length: size }, async () => { while (left.length) await fn(left.shift()); }));
}
