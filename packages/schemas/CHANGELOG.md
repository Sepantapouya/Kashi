# @kashi-ui/schemas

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

### Patch Changes

- Updated dependencies [bfb3472]
  - @kashi-ui/persian@2.29.0

## 2.28.0

### Patch Changes

- Updated dependencies [729ce7e]
  - @kashi-ui/persian@2.28.0

## 2.27.0

### Minor Changes

- 4b6b880: پکیج تازهٔ `@kashi-ui/schemas`: اسکیماهای آمادهٔ Zod و Yup برای داده‌های ایرانی. به‌جای نوشتن دستی `refine` بنویسید `nationalId()`، `iranMobile()`، `cardNumber()`، `iban()`، `postalCode()`، `jalaliDate()`، `price()`، `landline()`، `legalId()`، `sayad()`، `economicCode()`، `taxId()`، `bill()` (شناسهٔ قبض و پرداخت)، `plate()`، `time()` و `persianText()`.
  
  - منطق از `@kashi-ui/persian` می‌آید؛ فرم، سرور و فیلدهای فارسی کاشی همیشه یک جواب می‌دهند.
  - ارقام فارسی و عربی، فاصله و خط تیره پذیرفته می‌شود و مقدار یکدست برمی‌گردد: موبایل همیشه `09…`، شبا `IR…`، تاریخ شمسی `Date` (یا رشتهٔ ISO با `output: "iso"`) و مبلغ عدد.
  - پیام‌های خطا همان متن‌های فارسی و انگلیسی کاشی‌اند و با `createSchemas({ locale, messages })` یا گزینهٔ `message` عوض می‌شوند.
  - `@kashi-ui/schemas/zod` با Zod 4 و Zod 3 (از 3.23) و `@kashi-ui/schemas/yup` با Yup 1؛ هر دو وابستگی اختیاری‌اند.
  - راهنما با نمونهٔ react-hook-form و Formik: https://kashi.sepantapouya.com/docs/schemas/

### Patch Changes

- @kashi-ui/persian@2.27.0
