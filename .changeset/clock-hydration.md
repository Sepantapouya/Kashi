---
"@kashi-ui/react": patch
"@kashi-ui/css": patch
---

- `AppointmentPicker`، `BusinessHours`، `Calendar`، `EventCalendar`، `Gantt`، `MonthPicker`، `NotificationList` و `Scheduler` در سایت ایستا یا SSR، وقتی ساعت سرور و مرورگر فرق داشت، خطای hydration می‌دادند یا «امروز» را روی روز اشتباه نشان می‌دادند. حالا بعد از hydrate با ساعت مرورگر ساخته می‌شوند.
- `ColorPicker`: در صفحهٔ ۳۲۰ پیکسلی با فونت‌های عریض‌تر (لینوکس و اندروید) از کادر بیرون نمی‌زند.
