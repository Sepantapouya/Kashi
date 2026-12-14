# @kashi-ui/schemas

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
