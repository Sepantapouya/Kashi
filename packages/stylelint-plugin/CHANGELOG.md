# @kashi-ui/stylelint-plugin

## 2.46.3

### Patch Changes

- @kashi-ui/persian@2.46.3

## 2.46.2

### Patch Changes

- @kashi-ui/persian@2.46.2

## 2.46.1

### Patch Changes

- Updated dependencies [5fa24c4]
  - @kashi-ui/persian@2.46.1

## 2.46.0

### Patch Changes

- Updated dependencies [ff9afef]
  - @kashi-ui/persian@2.46.0

## 2.45.1

### Patch Changes

- @kashi-ui/persian@2.45.1

## 2.45.0

### Patch Changes

- @kashi-ui/persian@2.45.0

## 2.44.0

### Patch Changes

- @kashi-ui/persian@2.44.0

## 2.43.0

### Patch Changes

- Updated dependencies [a46bfc8]
  - @kashi-ui/persian@2.43.0

## 2.42.0

### Patch Changes

- @kashi-ui/persian@2.42.0

## 2.41.1

### Patch Changes

- @kashi-ui/persian@2.41.1

## 2.41.0

### Patch Changes

- Updated dependencies [ccbd6a4]
  - @kashi-ui/persian@2.41.0

## 2.40.0

### Patch Changes

- Updated dependencies [4a934d2]
- Updated dependencies [f6ad4b3]
  - @kashi-ui/persian@2.40.0

## 2.39.0

### Patch Changes

- Updated dependencies [86c24bc]
- Updated dependencies [ba4c2b6]
  - @kashi-ui/persian@2.39.0

## 2.38.1

### Patch Changes

- Updated dependencies [0fc6c28]
  - @kashi-ui/persian@2.38.1

## 2.38.0

### Patch Changes

- @kashi-ui/persian@2.38.0

## 2.37.2

### Patch Changes

- Updated dependencies [a8cb0d7]
- Updated dependencies [4d7909e]
  - @kashi-ui/persian@2.37.2

## 2.37.1

### Patch Changes

- @kashi-ui/persian@2.37.1

## 2.37.0

### Patch Changes

- @kashi-ui/persian@2.37.0

## 2.36.0

### Patch Changes

- Updated dependencies [cde9501]
  - @kashi-ui/persian@2.36.0

## 2.35.3

### Patch Changes

- @kashi-ui/persian@2.35.3

## 2.35.2

### Patch Changes

- @kashi-ui/persian@2.35.2

## 2.35.1

### Patch Changes

- @kashi-ui/persian@2.35.1

## 2.35.0

### Patch Changes

- Updated dependencies [5f14b84]
  - @kashi-ui/persian@2.35.0

## 2.34.1

### Patch Changes

- @kashi-ui/persian@2.34.1

## 2.34.0

### Patch Changes

- Updated dependencies [c7d8cc2]
  - @kashi-ui/persian@2.34.0

## 2.33.0

### Patch Changes

- Updated dependencies [7a7e542]
  - @kashi-ui/persian@2.33.0

## 2.32.4

### Patch Changes

- 8226680: هر پکیج فهرست وابستگی‌هایش (SBOM) را در دو قالب استاندارد همراه دارد: `sbom.cdx.json` (CycloneDX 1.6) و `sbom.spdx.json` (SPDX 2.3)، داخل پکیج npm (زیر امضای provenance همان پکیج) و پیوست GitHub Release همان نسخه. فقط وابستگی‌های زمان اجرا، با schema رسمی سنجیده و با node_modules واقعی مقایسه‌شده. راهنمای دانلود و بررسی: /docs/security/
- Updated dependencies [8226680]
  - @kashi-ui/persian@2.32.4

## 2.32.3

### Patch Changes

- @kashi-ui/persian@2.32.3

## 2.32.2

### Patch Changes

- @kashi-ui/persian@2.32.2

## 2.32.1

### Patch Changes

- Updated dependencies [1feeff9]
  - @kashi-ui/persian@2.32.1

## 2.32.0

### Patch Changes

- Updated dependencies [12aabe0]
  - @kashi-ui/persian@2.32.0

## 2.31.0

### Patch Changes

- Updated dependencies [2f85b00]
  - @kashi-ui/persian@2.31.0

## 2.30.0

### Patch Changes

- @kashi-ui/persian@2.30.0

## 2.29.0

### Minor Changes

- bfb3472: دو پکیج تازه برای لینت نگارش فارسی و راست‌به‌چپ: `@kashi-ui/eslint-plugin` و `@kashi-ui/stylelint-plugin`. اشتباه‌های رایج پروژه‌های فارسی را همان موقع تایپ نشان می‌دهند و هرجا امن است خودشان درست می‌کنند. برای هر پروژهٔ فارسی کار می‌کنند، چه کاشی داشته باشد چه نه.
  
  - **متن فارسی** در رشته‌ها، template literalها، متن JSX و attributeهای متنی (و قالب Vue و Svelte): «ي/ك» عربی، ارقام لاتین یا عربی کنار متن فارسی (قابل تنظیم)، نیم‌فاصلهٔ جاافتاده یا بی‌جا، فاصلهٔ پیش از «،؛؟!»، «?» و «,» لاتین، کشیده، اعراب اضافه، و نویسه‌های کنترل جهت (LRM/RLM بی‌جا و نویسه‌های override که کد را وارونه نشان می‌دهند).
  - **RTL در CSS**: خاصیت‌ها و مقدارهای فیزیکی (حتی `padding: 1px 2px 3px 4px` و `border-radius` نامتقارن)، `translateX`، و `direction: rtl` در CSS به‌جای attribute `dir`. اصلاح خودکار ظاهر فعلی را در جهت اصلی پروژه نگه می‌دارد (`margin-left` در پروژهٔ راست‌به‌چپ ← `margin-inline-end`).
  - **RTL در JSX**: `<html>` بی `dir` یا `lang`، style درون‌خطی فیزیکی، کلاس‌های فیزیکی Tailwind (`ml-4`، `left-0`، `text-right`… با تشخیص نسخهٔ Tailwind، از جمله `inset-s-*` در ۴٫۲ به بعد)، و آیکون فلش و شورونی که با جهت صفحه قرینه نمی‌شود.
  - **پیکربندی `kashi`** (اختیاری): `var(--k-…)` با نام اشتباه، رنگ و اندازهٔ ثابتی که توکن کاشی دارد، و regexهای دستی کد ملی، موبایل، کارت و شبا به‌جای `@kashi-ui/persian`. فهرست توکن‌ها هنگام build از خود کاشی ساخته می‌شود و با هر توکن تازه به‌روز است.
  - پیکربندی‌های آماده: `recommended`، `react`، `strict` و `kashi` برای ESLint 9 و 10 (flat config)؛ `config`، `strict` و `kashi` برای Stylelint 16 تا 18. پیام‌ها فارسی، انگلیسی یا هر دو.
  - `@kashi-ui/persian`: تابع‌های تازهٔ `lintPersianText`، `hasPersianText`، `findBidiControls`، `logicalProperty`، `logicalValue` و `logicalTailwindClass`؛ رفتار تابع‌های قبلی تغییری نکرده است.
  - خود کاشی هم با همین قانون‌ها لینت می‌شود و چند اشکال واقعی درست شد: عقربهٔ ساعت TimePicker در راست‌به‌چپ ۱px کج می‌نشست، `padding` نامتقارن Stat در چپ‌به‌راست برعکس بود، و جستجوی Select و SearchSuggest حالا اعراب و «ة» را هم یکسان می‌کند.

### Patch Changes

- Updated dependencies [bfb3472]
  - @kashi-ui/persian@2.29.0
