# کمبودهای دسترس‌پذیری کاشی

> رفع‌شده‌ها:
>
> - سطح عنوان ثابت (1.3.1): `headingLevel` در Kanban، NotificationCenter، Scheduler، Invoice و PaymentReceipt و `heading-level` در وب کامپوننت‌ها.
> - دکمهٔ فقط‌آیکون بی‌نام (1.1.1، 4.1.2): `kashi-button` و `kashi-toggle` با `icon-only` و بدون نام در کنسول هشدار می‌دهند.
> - autocomplete (1.3.5): Input برای type ایمیل، تلفن و نشانی وب خودش autocomplete می‌گذارد.
>
> تست‌ها: `packages/react/test/a11y-gaps.test.mjs` و `packages/elements/test/a11y-gaps.test.mjs`.
>
> - کشیدن بدون جایگزین تک‌اشاره‌ای (2.5.7) رفع شد: کلیک روی دستگیرهٔ SortableList، Kanban، Gantt، ImageCropper و Splitter منوی جابه‌جایی باز می‌کند (tests/interaction/drag-alternatives.spec.mjs).

اشکال‌هایی که در تهیهٔ گزارش رسمی دسترس‌پذیری (ACR، نسخهٔ 2.32.2، آذر ۱۴۰۵) پیدا شدند. هم‌زمان در `GAPS` فایل `apps/docs/src/data/acr-text.mjs` آمده‌اند و در گزارش هم دیده می‌شوند. وقتی موردی رفع شد، از هر دو جا پاکش کنید و سطح معیار را در `acr.mjs` بالا ببرید.

## ۱. ارزیابی‌نشده‌ها (برای گزارش بعدی)

- آزمون با صفحه‌خوان: VoiceOver (macOS و iOS)، NVDA و JAWS (ویندوز)، TalkBack.
- Flutter و ویرایشگر وردپرس.
- معیارهای AAA که «Not Evaluated» هستند، به‌خصوص 2.4.13 (ظاهر فوکوس) و 2.5.5 (اندازهٔ هدف ۴۴ پیکسل).
- بندهای غیر WCAG در EN 301 549 و Section 508.
