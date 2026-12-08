# @kashi-ui/stylelint-plugin

لینت راست‌به‌چپ و متن فارسی برای Stylelint 16 تا 18. خاصیت‌ها و مقدارهای فیزیکی CSS را به معادل منطقی تبدیل می‌کند، طوری که ظاهر فعلی در جهت اصلی پروژه حفظ شود (در پروژهٔ راست‌به‌چپ `margin-left` ← `margin-inline-end`). برای هر پروژهٔ فارسی، با [کاشی](https://kashi.sepantapouya.com) یا بدون آن.

راهنمای کامل: [kashi.sepantapouya.com/docs/lint](https://kashi.sepantapouya.com/docs/lint/)

```bash
npm i -D @kashi-ui/stylelint-plugin
```

```js
// stylelint.config.mjs
export default {
  extends: ["@kashi-ui/stylelint-plugin/config"],
  // سخت‌گیرتر: "@kashi-ui/stylelint-plugin/strict"
  // پروژه‌های کاشی، کنار یکی از بالایی‌ها: "@kashi-ui/stylelint-plugin/kashi"
};
```

## قانون‌ها

| قانون | چه می‌گیرد | اصلاح |
| --- | --- | --- |
| `kashi/use-logical-properties` | `margin-left`، `left`، `border-top-left-radius`، shorthand چهارمقداری نامتقارن | خودکار |
| `kashi/use-logical-values` | `text-align`، `float` و `clear` با left/right | خودکار |
| `kashi/no-physical-transform` | `translateX` و `translate` افقی بی قرینهٔ جهت | — |
| `kashi/no-root-direction` | `direction: rtl` روی `html`، `body` یا `:root` به‌جای attribute `dir` | — |
| `kashi/tailwind-logical` | کلاس‌های فیزیکی Tailwind در `@apply` | خودکار |
| `kashi/persian-text` | «ي/ك»، ارقام، نیم‌فاصله و علامت‌ها در `content` و `quotes` | خودکار |
| `kashi/persian-typography` | `letter-spacing` مثبت و ایتالیک روی متن فارسی (فقط strict) | — |
| `kashi/use-tokens` | رنگ و اندازهٔ ثابتی که توکن کاشی دارد | — |
| `kashi/no-unknown-token` | `var(--k-…)` با نامی که در کاشی نیست | — |

وسط‌چینی (`left: 50%` با `translate(-50%)`)، قاعده‌های `:dir()` و `[dir]`، selectorی که سمت را نام می‌برد (`[data-side="left"]`)، بلوک‌های کد و مختصات JS (`left: var(--_x)`) دست نمی‌خورند.

## گزینه‌های مشترک

```js
"kashi/use-logical-properties": [true, { direction: "rtl", locale: "fa", ignoreSelectors: ["^\\.legacy"] }]
```

- `direction`: جهت اصلی پروژه، `"rtl"` (پیش‌فرض) یا `"ltr"`
- `locale`: زبان پیام‌ها، `"fa"`، `"en"` یا `"both"` (پیش‌فرض)
- `ignoreSelectors`: regex selectorهایی که بررسی نشوند

---

# English

Right-to-left and Persian text rules for Stylelint 16–18, with autofix that keeps the current rendering in the project's main direction. Works in any project. Messages are Persian, English or both (`locale` option). [Docs](https://kashi.sepantapouya.com/docs/lint/)

MIT
