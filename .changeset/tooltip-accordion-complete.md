---
"@kashi-ui/react": minor
"@kashi-ui/css": minor
"@kashi-ui/elements": minor
---

کامل‌تر شدن Tooltip و Accordion.

- **Tooltip:** `open` / `defaultOpen` / `onOpenChange` (کنترل‌شده و کنترل‌نشده، مثل Radix)، `disabled` (بدون `aria-describedby`)، `closeDelay`، `shortcut` (میان‌بر کیبورد با `<kbd>`) و `title` برای راهنمای غنی (مثل rich tooltip در Material). در `kashi-tooltip`: ویژگی‌های `heading`، `shortcut`، `open`، `disabled`، `close-delay` و رویداد `kashi-toggle`.
- **Accordion:** `value` / `defaultValue` / `onValueChange` روی آکاردئون و `value` روی هر بخش، `disabled`، `icon` و `description` در سرتیتر و `size="sm"`. در `kashi-accordion`: `size`، و روی هر فرزند `data-description`، `data-disabled` و `data-value`؛ `kashi-toggle` حالا `value` هم دارد.

همهٔ ویژگی‌های قبلی بدون تغییر کار می‌کنند.
