---
"@kashi-ui/persian": patch
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
---

دادهٔ خراب سرور دیگر صفحه را نمی‌اندازد:

- تاریخ `0001-01-01` (مقدار پیش‌فرض ‎.NET) و هر تاریخ بیرون از تقویم شمسی «ندارد» حساب می‌شود؛ پیش‌تر `formatJalali` و همهٔ کامپوننت‌های تاریخ خطا می‌دادند.
- اعلان با زمان نامعتبر `NotificationCenter` را می‌انداخت؛ حالا ته فهرست و بدون زمان می‌آید. رسید هم «NaN:NaN» نشان نمی‌دهد.
- مقدار هنوز‌نیامده (`undefined` یا `null`) در `toFaDigits`، `toEnDigits`، `formatJalali`، `formatRelative` و همهٔ اعتبارسنج‌ها خالی حساب می‌شود. `PersianInput kind="payment-id"` بدون `billId` هم دیگر خطا نمی‌دهد.
- در React، عدد نامعتبر در نمودارها، `Progress`، `Meter` و `Gantt` صفر رسم می‌شود (مثل وب‌کامپوننت‌ها)، و درصد رشد نسبت به صفر در کارت آمار «Infinity٪» نیست.
