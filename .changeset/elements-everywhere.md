---
"@kashi-ui/elements": minor
---

حالا همهٔ ۸۸ صفحهٔ کامپوننت کاشی وب کامپوننت دارند: ۴۴ عنصر تازه، با همان کلاس‌های `k-*` نسخهٔ React و بدون Shadow DOM. تعداد عنصرها از ۷۱ به ۱۱۵ رسید و همه نسخهٔ Vue و Svelte هم دارند.

- **content.js:** `kashi-badge`، `kashi-avatar` و `kashi-avatar-group`، `kashi-divider`، `kashi-skeleton`، `kashi-card`، `kashi-empty-state`، `kashi-stat-card`، `kashi-alert`، `kashi-meter`، `kashi-progress`، `kashi-timeline`، `kashi-stepper`
- **buttons.js:** `kashi-button` (یک `<button>` واقعی که فرم را ارسال می‌کند، یا پیوند با `href`)، `kashi-button-group`، `kashi-segmented-control`، `kashi-breadcrumb`، `kashi-accordion`
- **choice.js:** `kashi-checkbox`، `kashi-switch`، `kashi-radio-group`، `kashi-select` (فهرست کاشی با کیبورد کامل و `<select>` بومی پنهان برای فرم)
- **sheets.js:** `kashi-drawer`، `kashi-bottom-sheet` (با ایست‌های ارتفاع و کشیدن)، `kashi-navbar`، `kashi-notification-center` و `kashi-notification-list`
- **chat.js:** `kashi-chat`، `kashi-chat-message`، `kashi-typing-indicator`، `kashi-chat-composer`، `kashi-streaming-text`، `kashi-code-block`
- **work.js:** `kashi-sortable` و `kashi-kanban` (کشیدن با ماوس و لمس، و کیبورد با اعلام برای صفحه‌خوان)، `kashi-scheduler` (هفتهٔ شمسی از شنبه)
- **media.js:** `kashi-gallery` (با نمایش تمام‌صفحه)، `kashi-qr-code`
- **rich-text.js:** `kashi-rich-text`؛ **validate.js:** `kashi-form`، اعتبارسنجی فرم با `data-rules="required nationalId"` و پیام‌های فارسی
- **cards.js:** `kashi-bank-card`، `kashi-receipt`، `kashi-date-tile`؛ **hours.js:** `kashi-business-hours`

همهٔ متن‌های داخلی با `setLocale("en")` انگلیسی می‌شوند. در Vue، `v-model` چک‌باکس و سوییچ روی `checked` و کشو، برگهٔ پایین و مرکز اعلان‌ها روی `open` است.
