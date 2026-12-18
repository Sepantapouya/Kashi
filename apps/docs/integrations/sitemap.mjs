// نقشهٔ سایت بعد از build ساخته می‌شود: همهٔ صفحه‌های قابل‌ایندکس، بدون صفحه‌های تست و noindex.
// sitemap.xml فهرست دو نقشه است: صفحه‌های اصلی و ۱۵ هزار صفحهٔ آیکون. جدا بودنشان باعث می‌شود گوگل صفحه‌های اصلی را
// در انبوه آیکون‌ها گم نکند و Search Console وضعیت ایندکس هر گروه را جدا نشان دهد.
// lastmod فقط جایی که تاریخ واقعی داریم (مقاله‌ها) نوشته می‌شود؛ تاریخ ساختگی بدتر از نبودنش است.
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

// /learn/ دورهٔ خصوصی و رمزدار است و هرگز در نقشهٔ سایت نمی‌آید
const SKIP = [/^\/learn\//, /^\/test\//, /^\/promo\/?$/, /^\/404/, /^\/r\//, /\.(json|txt|xml)$/];
// صفحه‌ای که در این build نیست و از آکادمی خوانده می‌شود (worker.js)
const EXTRA = ["/academy/"];
const ICON_GUIDES = ["animated", "compare", "new", "usage"];
const isIcon = (path) => { const name = path.match(/^\/docs\/icons\/([^/]+)\/$/)?.[1]; return !!name && !ICON_GUIDES.includes(name); };
const NS = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
const xml = (body) => `<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`;

export default function sitemap({ site, lastmod = {} }) {
  return {
    name: "kashi-sitemap",
    hooks: {
      "astro:build:done": ({ dir, pages }) => {
        const out = fileURLToPath(dir);
        const urls = [...EXTRA];
        for (const { pathname } of pages) {
          const path = "/" + pathname.replace(/^\/+/, "");
          if (SKIP.some((r) => r.test(path))) continue;
          const file = out + path.replace(/^\//, "") + (path.endsWith("/") ? "index.html" : "/index.html");
          if (existsSync(file) && /<meta name="robots" content="[^"]*noindex/.test(readFileSync(file, "utf8"))) continue;
          urls.push(path.endsWith("/") ? path : path + "/");
        }
        urls.sort((a, b) => a.split("/").length - b.split("/").length || a.localeCompare(b));
        const groups = { "sitemap-pages.xml": urls.filter((u) => !isIcon(u)), "sitemap-icons.xml": urls.filter(isIcon) };
        const files = Object.entries(groups).filter(([, list]) => list.length);
        for (const [name, list] of files) {
          const body = list.map((u) => `<url><loc>${new URL(u, site).href}</loc>${lastmod[u] ? `<lastmod>${lastmod[u]}</lastmod>` : ""}</url>`).join("\n");
          writeFileSync(out + name, xml(`<urlset ${NS}>\n${body}\n</urlset>`));
        }
        writeFileSync(out + "sitemap.xml", xml(`<sitemapindex ${NS}>\n${files.map(([name]) => `<sitemap><loc>${new URL(name, site).href}</loc></sitemap>`).join("\n")}\n</sitemapindex>`));
        console.log(`sitemap: ${files.map(([name, list]) => `${name} ${list.length}`).join(", ")}`);
      },
    },
  };
}
