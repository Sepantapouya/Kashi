import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import { pmGateDev } from "./src/lib/pm-gate-dev.ts";
import stripNul from "./integrations/strip-nul.mjs";
import english from "./i18n/integration.mjs";
import trimFiles from "./integrations/trim-files.mjs";
import sitemap from "./integrations/sitemap.mjs";
import { readableCode } from "./src/lib/code-colors.mjs";
import { articleDates } from "./integrations/article-dates.mjs";
import { aliases as iconAliases } from "@kashi-ui/icons";

export default defineConfig({
  site: "https://kashi.sepantapouya.com",
  // pmGateDev فقط سرور توسعه را رمزدار می‌کند؛ در بیلد ایستا کاری نمی‌کند
  integrations: [mdx(), react(), pmGateDev(), stripNul(), english(), sitemap({ site: "https://kashi.sepantapouya.com", lastmod: articleDates() }), trimFiles()],
  devToolbar: { enabled: false },
  redirects: {
    // «کاشی برای shadcn/ui» حالا بخشی از صفحهٔ نصب است
    "/docs/shadcn/": "/docs/installation/#رجیستری-shadcn",
    // آیکون‌هایی که طرحشان تکراری بود و نام قدیمی‌شان به آیکون اصلی می‌رسد
    ...Object.fromEntries(Object.entries(iconAliases).map(([old, to]) => [`/docs/icons/${old}/`, `/docs/icons/${to}/`])),
    // فیلدهای فارسی در یک صفحه (PersianInput) جمع شده‌اند؛ نشانی‌های قدیمی به بخش همان نوع می‌روند
    "/docs/persian/national-id/": "/docs/persian/input/#national-id",
    "/docs/persian/legal-id/": "/docs/persian/input/#legal-id",
    "/docs/persian/mobile/": "/docs/persian/input/#mobile",
    "/docs/persian/landline/": "/docs/persian/input/#landline",
    "/docs/persian/card-number/": "/docs/persian/input/#card",
    "/docs/persian/iban/": "/docs/persian/input/#iban",
    "/docs/persian/price/": "/docs/persian/input/#price",
    "/docs/persian/postal-code/": "/docs/persian/input/#postal",
    "/docs/persian/time/": "/docs/persian/input/#time",
    "/docs/persian/plate/": "/docs/persian/input/#plate",
    "/docs/persian/keyboard-fix/": "/docs/persian/input/#text",
  },
  markdown: {
    shikiConfig: {
      // دو تم؛ رنگ نهایی با data-theme در CSS انتخاب می‌شود
      themes: { light: "github-light", dark: "github-dark-default" },
      defaultColor: false,
      transformers: [readableCode],
    },
  },
});
