// سایت ساخته‌شده را می‌سنجد: هر صفحهٔ انگلیسی همان عنصرها و کلاس‌های صفحهٔ فارسی را به همان ترتیب دارد، و پیوندها و
// لنگرهایش به جایی می‌رسند.   node apps/docs/i18n/check.mjs   (بعد از build)
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PAGES, route } from "./pages.mjs";
import { DOCS } from "./source.mjs";

const DIST = join(DOCS, "dist");
const read = (path) => readFileSync(join(DIST, path, "index.html"), "utf8");
const clean = (html) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "").replace(/<!--[\s\S]*?-->/g, "");

/** تگ و کلاس هر عنصر. k-bidi جداکنندهٔ متن لاتین در جملهٔ فارسی است و رنگ آواتار از حروف نام می‌آید؛ هر دو به متن بسته‌اند. */
function skeleton(html) {
  const out = [];
  for (const [, tag, attrs] of clean(html).matchAll(/<([a-z][\w-]*)((?:[^>"]|"[^"]*")*)>/g)) {
    if (/^(link|meta|astro-island)$/.test(tag)) continue;
    const cls = (attrs.match(/\sclass="([^"]*)"/)?.[1] ?? "").replace(/\bk-avatar--(brand|success|warning|error|info|neutral|\w+)(?=\s|$)/g, (m) => (/--(xs|sm|md|lg|xl)$/.test(m) ? m : "")).replace(/\s+/g, " ").trim();
    if (cls === "k-bidi") continue;
    out.push(cls ? `${tag}.${cls}` : tag);
  }
  return out;
}
// «قبلی و بعدی» در انگلیسی فقط میان صفحه‌های ترجمه‌شده می‌گردد، پس صفحهٔ آخر می‌تواند بعدی نداشته باشد.
// فهرست کنار صفحه در هر زبان به ترتیب الفبای همان زبان است؛ پس ترتیب داخل آن سنجیده نمی‌شود
const split = (html) => {
  const menus = [];
  let rest = html.replace(/<details class="sidebar__group[\s\S]*?<\/details>/g, (m) => { menus.push(m); return ""; });
  // ترتیب گروه‌های جدول محوری هم الفبایی است
  rest = rest.replace(/(<table class="[^"]*k-pivot[\s\S]*?<tbody[^>]*>)([\s\S]*?)<\/tbody>/g, (_, head, body) => { menus.push(body); return head; });
  return { rest: skeleton(rest.replace(/<nav class="pager"[\s\S]*?<\/nav>/, "")), menus: menus.flatMap(skeleton).sort() };
};

const problems = [];
for (const page of PAGES) {
  const path = route(page);
  const [fa, en] = [split(read(path)), split(read(`/en${path}`))];
  for (const part of ["rest", "menus"]) {
    const a = fa[part], b = en[part];
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (i < a.length || i < b.length) problems.push(`/en${path}: layout differs from the Persian page at element ${i} (${part}): ${a.slice(i, i + 3).join(" ")} ≠ ${b.slice(i, i + 3).join(" ")}`);
  }
}

const idsOf = new Map();
const ids = (path) => {
  if (!idsOf.has(path)) idsOf.set(path, existsSync(join(DIST, path, "index.html")) ? new Set([...read(path).matchAll(/\s(?:id|name)="([^"]+)"/g)].map((m) => m[1])) : null);
  return idsOf.get(path);
};
const EXTRA = ["/en/docs/localization/", "/en/docs/contributing/", "/en/docs/persian/utilities/", "/en/docs/accessibility-report/"];
let links = 0;
/** پیوندهای یک صفحه که به جایی نمی‌رسند: href → دلیل */
function broken(from) {
  const out = new Map(), seen = new Set();
  for (const [, raw] of clean(read(from)).matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = raw.replace(/&amp;/g, "&").replace(/&#38;/g, "&");
    if (seen.has(href) || /^#pv-/.test(href) /* پیش‌نمایش بی‌عمل کارت‌ها */ || !/^[/#]/.test(href) || href.startsWith("//") || /^\/(academy|_next)(\/|$)/.test(href)) continue;
    seen.add(href);
    const url = new URL(href, `https://x${from}`);
    const path = decodeURI(url.pathname), hash = decodeURIComponent(url.hash.slice(1));
    if (/\.\w+$/.test(path)) { if (!existsSync(join(DIST, path))) out.set(href, `${href} does not exist`); continue; }
    if (process.env.SKIP_ICONS && /^\/docs\/icons\/[^/]+\/$/.test(path)) continue;
    const there = ids(path);
    if (!there) out.set(href, `${href} does not exist`);
    else if (hash && !there.has(hash)) out.set(href, `no element with id "${hash}" at ${path}`);
  }
  links += seen.size;
  return out;
}
for (const from of PAGES.map(route)) {
  const en = broken(`/en${from}`);
  if (!en.size) continue;
  // نشانی‌های ساختگی نمونه‌ها (<Navbar items={[{ href: "/products" }]}>) در صفحهٔ فارسی هم به جایی نمی‌رسند
  const fa = broken(from);
  for (const [href, why] of en) if (!fa.has(href)) problems.push(`/en${from}: ${why}`);
}
for (const from of EXTRA) for (const why of broken(from).values()) problems.push(`${from}: ${why}`);
for (const p of problems) console.error(`✗ ${p}`);
if (problems.length) process.exit(1);
console.log(`✓ ${PAGES.length} English pages have the Persian layout; ${links} links and anchors work`);
