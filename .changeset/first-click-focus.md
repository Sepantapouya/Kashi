---
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
"@kashi-ui/persian": patch
---

رفع باگ‌های دور دوم بازبینی:

- `kashi-transfer-list`: اولین کلیک روی فهرست گم می‌شد و Enter بعدی مورد دیگری را منتقل می‌کرد.
- فوکوس صفحه‌کلید در `BusinessHours`، `Carousel`، `SignaturePad`، `TransferList`، `ImageCropper`، `Scheduler`، `Lightbox`، `DiffViewer` و `PersianTextarea` پس از غیرفعال یا حذف شدن دکمهٔ زده‌شده در همان کامپوننت می‌ماند.
- `MonthPicker`: کلید جهت‌نما از ماه بیرون از `min` و `max` رد نمی‌شود و فوکوس نمی‌پرد.
- اعلان‌ها: «دیروز» در روز تغییر ساعت درست است و اعلان بی‌زمان دیگر در «امروز» نمی‌آید.
- توابع `@kashi-ui/persian` مقدار `null` و `undefined` را مثل متن خالی می‌گیرند و خطا نمی‌دهند.

با «کاهش حرکت»، برگهٔ موبایل دیگر یک فریم با اندازهٔ پنجرهٔ دسکتاپ دیده نمی‌شود.
