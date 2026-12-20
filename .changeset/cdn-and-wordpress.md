---
"@kashi-ui/elements": patch
"@kashi-ui/css": patch
---

- **نسخهٔ CDN ۱۳ عنصر را بارگذاری نمی‌کرد**: `kashi-toggle`، `kashi-toggle-group`، `kashi-toolbar`، `kashi-menubar`، `kashi-hover-card`، `kashi-result`، `kashi-toc`، `kashi-mention-input`، `kashi-emoji-picker`، `kashi-date-time-picker`، `kashi-event-calendar`، `kashi-diff-viewer` و `kashi-json-viewer` با `cdn/kashi-elements.js` خالی می‌ماندند (افزونهٔ وردپرس هم از همین فایل استفاده می‌کند). حالا بارگذاری می‌شوند و تستی هر عنصر تازه را با این فهرست می‌سنجد.
- `kashi-data-table`: ستونی که `header` ندارد به‌جای سربرگ خالی، نام `key` را نشان می‌دهد.
- CSS تقویم رویداد: رنگ‌های `data-tone` فقط روی رویدادهای خود تقویم اعمال می‌شوند، نه هر عنصری در صفحه که این ویژگی را دارد.
