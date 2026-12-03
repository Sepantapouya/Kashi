---
"@kashi-ui/persian": minor
"@kashi-ui/react": minor
---

هر کامپوننت React فقط متن‌های داخلی خودش را در بسته دارد. پیش‌تر همهٔ متن‌های فارسی ۱۱۵ کامپوننت (حدود ۷ کیلوبایت gzip) در هر کامپوننت بود و هر کامپوننت تازه بقیه را سنگین‌تر می‌کرد؛ حالا هستهٔ مشترک ۰٫۶ کیلوبایت است و جمع حجم جدای کامپوننت‌ها از حدود ۱۰۶۱ به ۳۸۷ کیلوبایت رسید.

- `@kashi-ui/persian`: هر بخش متن فارسی export جدا دارد (`faTable`، `faCommon`، `faGantt`، …). `faMessages`، `enMessages` و `getMessages` مثل قبل‌اند.
- `@kashi-ui/react`: `useMessages(namespaces)` و `useKashiLocale()` تازه‌اند و کامپوننت‌ها از آن‌ها استفاده می‌کنند. با `KashiProvider` (انگلیسی یا متن‌های عوض‌شده) رفتار همان است. `useKashi()` بدون تغییر کار می‌کند. `formatBytes` پارامتر اختیاری سوم `units` گرفت.
