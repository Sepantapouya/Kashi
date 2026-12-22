---
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
---

- `DatePicker`، `DateTimePicker`، `TimeInput` و `TimePicker` در React: Enter تاریخ یا ساعت تایپ‌شده را ثبت می‌کند. پیش‌تر فرم با مقدار قبلی یا خالی ارسال می‌شد.
- `kashi-calendar` و `kashi-month-picker`: پس از «ماه قبل» یا «سال بعد» فوکوس روی همان دکمه می‌ماند. پیش‌تر گم می‌شد و کاربر صفحه‌کلید به اول صفحه می‌رفت.
- `kashi-date-range-picker`: پس از انتخاب روز اول با صفحه‌کلید، فوکوس در تقویم می‌ماند و روز دوم را می‌شود انتخاب کرد.
- `kashi-pagination`: «قبلی» و «بعدی» را می‌شود پشت‌سرهم زد.
- `Calendar`، `MonthPicker` و `Pagination`: وقتی دکمه در مرز غیرفعال می‌شود، فوکوس گم نمی‌شود.
- `MultiSelect`، `Combobox` و `Cascader`: بدون نتیجه، `aria-activedescendant` به گزینهٔ ناموجود اشاره نمی‌کند.
