import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * رندر جریانی React متن را در تکه‌های ثابت می‌نویسد و اگر حرفی چندبایتی (هر حرف فارسی) روی مرز تکه بیفتد، بایت خالی آخر تکه را
 * هم می‌فرستد. خود حرف سالم است ولی مرورگر و موتور جستجو آن بایت را � نشان می‌دهند: «مثل�اً». در ۱۲۳ صفحه دیده شد.
 * تست چیدمان (tests/layout) نبودن � را می‌سنجد.
 */
export default function stripNul() {
  return {
    name: "kashi-strip-nul",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        let fixed = 0;
        for (const name of await readdir(root, { recursive: true })) {
          if (!name.endsWith(".html")) continue;
          const path = join(root, name);
          const html = await readFile(path, "utf8");
          if (!html.includes("\0")) continue;
          await writeFile(path, html.replaceAll("\0", ""));
          fixed++;
        }
        logger.info(`${fixed} pages cleaned`);
      },
    },
  };
}
