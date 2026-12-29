import manifest from "@kashi-ui/elements/manifest.json";
import { toFaDigits } from "@kashi-ui/persian";

// سربرگ صفحه‌های راهنما: چند مشخصه، دستور نصب و یک نمونهٔ دیداری. GuideHero.astro زیر عنوان همان صفحه نشانش می‌دهد.
export type GuideArt = "form" | "phone" | "sheet" | "server" | "wordpress" | "editor" | "locales" | "states" | "lint";
export interface Guide {
  art: GuideArt;
  /** خط کدی که بالای نمونهٔ فرم می‌آید */
  code?: string;
  facts: [string, string][];
  install?: string;
  download?: { href: string; label: string };
}
const count = toFaDigits(String(manifest.elements.length));

export const GUIDES: Record<string, Guide> = {
  "/docs/vue/": { art: "form", code: '<KashiMobile v-model="mobile" />', install: "npm i @kashi-ui/vue @kashi-ui/css", facts: [["کار می‌کند با", "Vue 3 و Nuxt"], ["اتصال داده", "v-model"], ["کامپوننت‌ها", count], ["تنظیم اضافه", "لازم نیست"]] },
  "/docs/svelte/": { art: "form", code: "<KashiMobile bind:value={mobile} />", install: "npm i @kashi-ui/svelte @kashi-ui/css", facts: [["کار می‌کند با", "Svelte 5 و SvelteKit"], ["اتصال داده", "bind:value"], ["کامپوننت‌ها", count], ["تنظیم اضافه", "لازم نیست"]] },
  "/docs/web-components/": { art: "form", code: '<kashi-mobile name="mobile">', install: "npm i @kashi-ui/elements @kashi-ui/css", facts: [["کار می‌کند با", "HTML و هر فریم‌ورک"], ["ارسال فرم", "با name معمولی"], ["عنصرها", count], ["ابزار ساخت", "لازم نیست"]] },
  "/docs/flutter/": { art: "phone", install: "flutter pub add kashi", facts: [["کار می‌کند با", "Flutter 3.24 به بالا"], ["تم", "Material، تیره و روشن"], ["فونت کاشی", "داخل پکیج"], ["اندازه‌ها", "یکی با وب"]] },
  "/docs/server/": { art: "server", facts: [["PHP", "۸.۱ به بالا، Laravel"], ["Python", "۳.۱۰ به بالا، Django"], ["Go", "۱.۲۱ به بالا"], ["نتیجه", "یکی با مرورگر"]] },
  "/docs/wordpress/": { art: "wordpress", download: { href: "/downloads/kashi-wordpress.zip", label: "دانلود افزونه" }, facts: [["وردپرس", "۶.۵ به بالا"], ["PHP", "۸.۱ به بالا"], ["ویرایشگر", "گوتنبرگ و المنتور"], ["کدنویسی", "لازم نیست"]] },
  "/docs/miniapp/": { art: "phone", install: "npm i @kashi-ui/miniapp @kashi-ui/css @kashi-ui/react", facts: [["پیام‌رسان", "تلگرام و بله"], ["رنگ‌ها", "از تم خود کاربر"], ["بدون ربات", "در مرورگر هم باز می‌شود"], ["کاربر", "تأیید در سرور"]] },
  "/docs/i18n/": { art: "locales", facts: [["زبان‌ها", "فارسی و انگلیسی"], ["تنظیم", "یک خط در ریشه"], ["کار می‌کند با", "React و وب کامپوننت"], ["جهت صفحه", "راست و چپ"]] },
  "/docs/vscode/": { art: "editor", download: { href: "/downloads/kashi-vscode.vsix", label: "دانلود افزونه" }, facts: [["ویرایشگر", "VS Code و Cursor"], ["پیشنهاد", "کلاس، توکن و تگ"], ["نمونهٔ آماده", "همهٔ کامپوننت‌ها"], ["اینترنت", "لازم نیست"]] },
  "/docs/lint/": { art: "lint", install: "npm i -D @kashi-ui/eslint-plugin @kashi-ui/stylelint-plugin", facts: [["ESLint", "۹ و ۱۰"], ["Stylelint", "۱۶ تا ۱۸"], ["اصلاح خودکار", "با یک ذخیره"], ["بدون کاشی", "هم کار می‌کند"]] },
  "/docs/states/": { art: "states", facts: [["حالت‌ها", "۵"], ["نام prop", "همه‌جا یکی"], ["کار می‌کند با", "React و HTML"], ["صفحه‌خوان", "اعلام می‌شود"]] },
  "/docs/mobile/": { art: "sheet", facts: [["فعال در", "عرض ۶۴۰ و کمتر"], ["ارتفاع گزینه", "۴۸ پیکسل"], ["کد اضافه", "لازم نیست"], ["در دسکتاپ", "بدون تغییر"]] },
};
