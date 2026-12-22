---
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
---

- نمودارهای وب‌کامپوننت بدون داده پیام «داده‌ای برای نمایش نیست» نشان می‌دهند، مثل React. پیش‌تر `kashi-pie-chart` خالی «جمع: ۱» می‌نوشت.
- `PieChart` با همهٔ مقدارهای صفر، جمع را ۰ نشان می‌دهد، نه ۱ (هر دو نسخه).
- `BarChart`، `LineChart` و `Tour` در React 18 هنگام رندر سمت سرور هشدار `useLayoutEffect` نمی‌دهند.
