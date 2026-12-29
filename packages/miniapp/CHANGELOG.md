# @kashi-ui/miniapp

## 2.46.0

### Patch Changes

- Updated dependencies [ff9afef]
  - @kashi-ui/css@2.46.0

## 2.45.1

### Patch Changes

- @kashi-ui/css@2.45.1

## 2.45.0

### Patch Changes

- Updated dependencies [60cbe2e]
  - @kashi-ui/css@2.45.0

## 2.44.0

### Patch Changes

- @kashi-ui/css@2.44.0

## 2.43.0

### Patch Changes

- Updated dependencies [a46bfc8]
  - @kashi-ui/css@2.43.0

## 2.42.0

### Patch Changes

- Updated dependencies [3f925cf]
  - @kashi-ui/css@2.42.0

## 2.41.1

### Patch Changes

- @kashi-ui/css@2.41.1

## 2.41.0

### Patch Changes

- Updated dependencies [ccbd6a4]
  - @kashi-ui/css@2.41.0

## 2.40.0

### Patch Changes

- Updated dependencies [4a934d2]
- Updated dependencies [1320f10]
  - @kashi-ui/css@2.40.0

## 2.39.0

### Patch Changes

- Updated dependencies [ba4c2b6]
  - @kashi-ui/css@2.39.0

## 2.38.1

### Patch Changes

- @kashi-ui/css@2.38.1

## 2.38.0

### Patch Changes

- Updated dependencies [a52788f]
  - @kashi-ui/css@2.38.0

## 2.37.2

### Patch Changes

- Updated dependencies [11080f4]
  - @kashi-ui/css@2.37.2

## 2.37.1

### Patch Changes

- Updated dependencies [0fbad97]
  - @kashi-ui/css@2.37.1

## 2.37.0

### Patch Changes

- @kashi-ui/css@2.37.0

## 2.36.0

### Minor Changes

- 8305570: پکیج تازهٔ `@kashi-ui/miniapp`: کیت مینی‌اپ تلگرام و بله با کاشی.
  
  - **تم پیام‌رسان:** رنگ‌ها و حالت تیره یا روشن کاربر روی توکن‌های کاشی می‌نشیند و با تغییر تم همان لحظه عوض می‌شود. فقط رنگ معتبر `#hex` وارد CSS می‌شود. با `brand: false` رنگ برند خودتان می‌ماند.
  - **یک API برای هر دو:** `waitForMiniApp()` و `connect()` تلگرام، بله یا مرورگر را تشخیص می‌دهند. دکمهٔ اصلی، دکمهٔ بازگشت، لرزش، `alert` و `confirm` در هر سه کار می‌کنند و هر جا پیام‌رسان چیزی ندارد (مثلاً دکمهٔ اصلی در بله)، جایگزین کاشی یا مرورگر می‌آید.
  - **React:** `useMiniApp`، `<MainButton>`، `<BackButton>` و `useHaptic` از `@kashi-ui/miniapp/react`.
  - **فاصلهٔ امن و ارتفاع:** `--k-miniapp-safe-*` و `--k-miniapp-height` و کلاس‌های `k-miniapp` و `k-miniapp-bar` در `@kashi-ui/miniapp/style.css`.
  - **سرور:** `validateInitData` در `@kashi-ui/miniapp/server` امضای initData را با توکن ربات بررسی می‌کند، با مقایسهٔ زمان ثابت و بررسی قدیمی بودن، روی Web Crypto (Node، Deno، Bun، Workers، Edge).
  - اسکریپت پیام‌رسان‌ها را می‌شود `async` گذاشت تا فیلتر بودن telegram.org صفحهٔ کاربر بله را معطل نکند.
  
  راهنما: /docs/miniapp/ و نمونهٔ زنده: /demo/miniapp/

### Patch Changes

- @kashi-ui/css@2.36.0
