---
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
"@kashi-ui/persian": patch
---

رفع باگ‌های دور دوم بازبینی:

- `kashi-transfer-list`: اولین کلیک روی فهرست گم می‌شد و Enter بعدی مورد دیگری را منتقل می‌کرد.
- فوکوس صفحه‌کلید در `BusinessHours`، `Carousel`، `SignaturePad`، `TransferList`، `ImageCropper`، `Scheduler`، `Lightbox` و `PersianTextarea` پس از غیرفعال یا حذف شدن دکمهٔ زده‌شده در همان کامپوننت می‌ماند.
- اعلان‌ها: «دیروز» در روز تغییر ساعت درست است و اعلان بی‌زمان دیگر در «امروز» نمی‌آید.
- توابع `@kashi-ui/persian` مقدار `null` و `undefined` را مثل متن خالی می‌گیرند و خطا نمی‌دهند.
