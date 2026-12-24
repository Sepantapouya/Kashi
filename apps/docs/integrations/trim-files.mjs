// پلن رایگان Cloudflare در هر نسخه ۲۰٬۰۰۰ فایل می‌پذیرد (scripts/site-budget.mjs). این‌جا فایل‌هایی حذف می‌شوند که
// بازدیدکننده به آن‌ها نیازی ندارد:
//   ۱. صفحهٔ انتقالِ نشانی‌های قدیمی (redirects در astro.config.mjs): به‌جای یک فایل HTML برای هر کدام، قانون ۳۰۱ در
//      _redirects نوشته می‌شود. Vercel این فایل را نمی‌خواند و سقف فایل هم ندارد، پس آن‌جا همان فایل‌ها می‌مانند.
//   ۲. صفحه‌های /test/spec/ که فقط scripts/spec-media.mjs از آن‌ها عکس می‌گیرد؛ برای ساختنشان SPEC_PAGES=1 بدهید.
import { appendFileSync, existsSync, readFileSync, readdirSync, rmdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

/** سقف قانون‌های ایستای _redirects در Cloudflare */
const MAX_RULES = 2000;

export function redirectRules(redirects) {
  return Object.entries(redirects).flatMap(([from, to]) => {
    const target = encodeURI(typeof to === "string" ? to : to.destination);
    return [`${from} ${target} 301`, `${from.replace(/\/$/, "")} ${target} 301`];
  });
}

export default function trimFiles(env = process.env) {
  let redirects = {};
  return {
    name: "kashi-trim-files",
    hooks: {
      "astro:config:done": ({ config }) => { redirects = config.redirects; },
      "astro:build:done": ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        if (!env.SPEC_PAGES) rmSync(join(out, "test/spec"), { recursive: true, force: true });
        if (env.VERCEL) return;
        const rules = redirectRules(redirects), file = join(out, "_redirects");
        const total = rules.length + readFileSync(file, "utf8").split("\n").filter((l) => l.startsWith("/")).length;
        if (total > MAX_RULES) throw new Error(`_redirects: ${total} rules, Cloudflare accepts ${MAX_RULES}`);
        appendFileSync(file, `\n# از astro.config.mjs (integrations/trim-files.mjs)\n${rules.join("\n")}\n`);
        let removed = 0;
        for (const from of Object.keys(redirects)) {
          const page = join(out, from, "index.html");
          // فقط صفحهٔ انتقال؛ اگر روزی صفحهٔ واقعی با همین نشانی ساخته شود دست نمی‌خورد
          if (!existsSync(page) || !readFileSync(page, "utf8").includes('http-equiv="refresh"')) throw new Error(`${from}: not a redirect page`);
          rmSync(page); removed++;
          if (!readdirSync(join(out, from)).length) rmdirSync(join(out, from));
        }
        logger.info(`${removed} redirect pages became ${rules.length} rules in _redirects`);
      },
    },
  };
}
