// صفحه‌های /en/ در همان build سایت: درخت .en-src ساخته و هر صفحه‌اش با injectRoute در /en/… ثبت می‌شود.
import { existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { PAGES, route } from "./pages.mjs";
import { OUT, entry, generate } from "./generate.mjs";
import { SRC } from "./source.mjs";

const LIB = { "@kashi-ui/react": "react/index.js", "@kashi-ui/persian": "persian.js", "@kashi-ui/icons": "icons.js", "@kashi-ui/elements": "elements.js" };

function report({ missing, files }) {
  console.log(`en: ${PAGES.length} pages from ${files} Persian sources${missing.length ? `; ${missing.length} changed texts still need English (npm run en:missing -w @kashi-ui/docs)` : ""}`);
}

const resolver = () => ({
  name: "kashi-en",
  enforce: "pre",
  resolveId(id, importer) {
    const from = importer?.split("?")[0];
    if (!from?.startsWith(OUT) || from.startsWith(join(OUT, "_lib"))) return;
    if (LIB[id]) return join(OUT, "_lib", LIB[id]);
    // CSS، تصویر و دادهٔ بی‌متن کپی نمی‌شوند؛ همان فایل src است
    if (id.startsWith(".")) {
      const [file, query] = id.split("?");
      const abs = resolve(dirname(from), file);
      if (abs.startsWith(OUT) && !existsSync(abs)) {
        const src = join(SRC, relative(OUT, abs));
        if (existsSync(src)) return query ? `${src}?${query}` : src;
      }
    }
  },
});

export default function english() {
  return {
    name: "kashi-en",
    hooks: {
      "astro:config:setup": ({ injectRoute, updateConfig }) => {
        report(generate());
        for (const page of PAGES) injectRoute({ pattern: `/en${route(page)}`, entrypoint: join(OUT, entry(page)) });
        updateConfig({ vite: { plugins: [resolver()] } });
      },
      "astro:server:setup": ({ server }) => {
        server.watcher.on("change", (file) => {
          if (!file.startsWith(SRC) && !file.endsWith("i18n/en.json")) return;
          try { report(generate()); } catch (e) { console.error(e.message); }
        });
      },
    },
  };
}
