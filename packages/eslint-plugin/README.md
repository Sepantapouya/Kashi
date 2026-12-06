# @kashi-ui/eslint-plugin

لینت نگارش فارسی و راست‌به‌چپ برای ESLint 9 و 10. اشتباه‌های رایج پروژه‌های فارسی را همان موقع تایپ نشان می‌دهد و هرجا امن باشد خودش درست می‌کند: «ي/ك» عربی، نیم‌فاصله، ارقام، علامت‌ها، نویسه‌های کنترل جهت، `<html dir lang>`، style و کلاس‌های فیزیکی Tailwind، و آیکون‌های جهت‌داری که قرینه نمی‌شوند. برای هر پروژهٔ فارسی، با [کاشی](https://kashi.sepantapouya.com) یا بدون آن.

راهنمای کامل با نمونهٔ درست و غلط هر قانون: [kashi.sepantapouya.com/docs/lint](https://kashi.sepantapouya.com/docs/lint/)

```bash
npm i -D @kashi-ui/eslint-plugin
```

```js
// eslint.config.mjs
import kashi from "@kashi-ui/eslint-plugin";

export default [
  kashi.configs.react, // بدون React یا Tailwind: kashi.configs.recommended
  // kashi.configs.kashi, // در پروژه‌های کاشی
];
```

| پیکربندی | چه دارد |
| --- | --- |
| `recommended` | قانون‌های متن (هشدار)، `no-bidi-control` و `html-dir-lang` (خطا)، `no-physical-style` (هشدار) |
| `react` | recommended به‌اضافهٔ `tailwind-logical` و `directional-icon` |
| `strict` | همهٔ قانون‌های متن و RTL به‌صورت خطا |
| `kashi` | `no-unknown-token`، `prefer-tokens` و `prefer-kashi-validators` |

## قانون‌ها

| قانون | چه می‌گیرد | اصلاح |
| --- | --- | --- |
| `kashi/no-arabic-chars` | «ي»، «ى» و «ك» عربی و شکل‌های نمایشی عربی | خودکار |
| `kashi/persian-digits` | ارقام لاتین یا عربی کنار متن فارسی (`prefer: "latin"` برای برعکس) | خودکار |
| `kashi/zwnj` | نیم‌فاصلهٔ جاافتاده: «می شود»، «کتاب ها»، «بزرگ تر» | خودکار |
| `kashi/no-invalid-zwnj` | نیم‌فاصلهٔ تکراری یا بی‌جا | خودکار |
| `kashi/punctuation-spacing` | فاصله پیش از «،؛؟!» یا نبودنش پس از آن‌ها | خودکار |
| `kashi/persian-punctuation` | «?»، «,» و «;» لاتین در متن فارسی | خودکار |
| `kashi/no-kashida` | کشیده (ـ) | خودکار |
| `kashi/no-extra-diacritics` | اعراب تکراری یا بی‌پایه (`mode: "all"` برای همهٔ اعراب) | خودکار |
| `kashi/no-bidi-control` | نویسه‌های override (Trojan Source) و LRM/RLM بی‌جا | خودکار |
| `kashi/html-dir-lang` | `<html>` بی `dir` یا `lang`، یا ناهماهنگ | خودکار |
| `kashi/no-physical-style` | `marginLeft`، `left`، `textAlign: "right"` و `direction` در style | خودکار |
| `kashi/tailwind-logical` | `ml-*`، `left-*`، `text-right`، `rounded-l-*`… (نسخهٔ Tailwind خودکار تشخیص داده می‌شود) | خودکار |
| `kashi/directional-icon` | آیکون فلش و شورون چپ و راست بی قرینه‌سازی | — |
| `kashi/no-unknown-token` | `var(--k-…)` با نامی که در کاشی نیست | پیشنهاد |
| `kashi/prefer-tokens` | رنگ و اندازهٔ ثابتی که توکن کاشی دارد | پیشنهاد |
| `kashi/prefer-kashi-validators` | regex دستی کد ملی، موبایل، کارت، شبا… و تبدیل دستی ارقام | — |

قانون‌های متن رشته‌ها، template literalها، متن JSX، attributeهای متنی و قالب‌های Vue و Svelte را بررسی می‌کنند. نشانی، ایمیل، مسیر، جای‌نگهدار، کد، `import`، کلید شیء و متن داخل `<code>` دست نمی‌خورد.

## تنظیم‌ها

```js
{
  settings: {
    kashi: {
      direction: "rtl",   // جهت اصلی پروژه؛ تعیین می‌کند margin-left به inline-end برود یا inline-start
      locale: "both",     // زبان پیام‌ها: "fa" | "en" | "both"
      tailwind: { version: "4.3", prefix: "tw-" },
    },
  },
}
```

اصلاح خودکار ظاهر فعلی را در جهت اصلی پروژه نگه می‌دارد: در پروژهٔ راست‌به‌چپ `marginLeft` ← `marginInlineEnd` و `text-right` ← `text-start`.

## ویرایشگر

با افزونهٔ ESLint در VS Code یا Cursor هشدارها همان موقع تایپ دیده می‌شوند و با Quick Fix یا هنگام ذخیره (`"source.fixAll.eslint": "explicit"`) درست می‌شوند.

---

# English

Persian text and right-to-left lint rules for ESLint 9 and 10 (flat config), with autofix. Works in any project, not only Kashi ones. Messages are Persian, English or both (`settings.kashi.locale`). See the rule table above and the [docs](https://kashi.sepantapouya.com/docs/lint/).

MIT
