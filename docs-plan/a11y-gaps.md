# کمبودهای دسترس‌پذیری کاشی

> کشیدن بدون جایگزین تک‌اشاره‌ای (2.5.7) رفع شد: کلیک روی دستگیرهٔ SortableList، Kanban، Gantt، ImageCropper و Splitter منوی جابه‌جایی باز می‌کند (tests/interaction/drag-alternatives.spec.mjs).

اشکال‌هایی که در تهیهٔ گزارش رسمی دسترس‌پذیری (ACR، نسخهٔ 2.32.2، آذر ۱۴۰۵) پیدا شدند. هم‌زمان در `GAPS` فایل `apps/docs/src/data/acr-text.mjs` آمده‌اند و در گزارش هم دیده می‌شوند. وقتی موردی رفع شد، از هر دو جا پاکش کنید و سطح معیار را در `acr.mjs` بالا ببرید.

## ۱. سطح عنوان ثابت (1.3.1، A)

`Kanban` (h3 برای ستون)، `NotificationCenter` (h2/h3)، `Scheduler` (h2)، `Invoice` (h2/h3)، `PaymentReceipt` (h2) سطح عنوان را ثابت می‌سازند. اگر در صفحه زیر یک h3 بنشینند، ترتیب عنوان‌ها به هم می‌ریزد. راه‌حل: prop `headingLevel` (مثل `as` در `CardTitle`) در React و ویژگی `heading-level` در وب کامپوننت.

## ۲. هشدار نام دکمهٔ فقط‌آیکون در وب کامپوننت (1.1.1، 4.1.2)

React برای `<Button iconOnly>` بدون `aria-label` در حالت توسعه هشدار می‌دهد. `kashi-button` و بقیهٔ وب کامپوننت‌ها هشداری نمی‌دهند.

## ۳. autocomplete در Input عمومی (1.3.5، AA)

`Input` با `type="email"` یا `type="tel"` مقدار `autocomplete` را حدس نمی‌زند. پیشنهاد: پیش‌فرض `email` برای `type="email"`، که با prop قابل عوض کردن باشد. نمونهٔ «اعتبارسنجی فرم» در مستندات هم برای ایمیل `autoComplete` ندارد.

## ۴. ارزیابی‌نشده‌ها (برای گزارش بعدی)

- آزمون با صفحه‌خوان: VoiceOver (macOS و iOS)، NVDA و JAWS (ویندوز)، TalkBack.
- Flutter و ویرایشگر وردپرس.
- معیارهای AAA که «Not Evaluated» هستند، به‌خصوص 2.4.13 (ظاهر فوکوس) و 2.5.5 (اندازهٔ هدف ۴۴ پیکسل).
- بندهای غیر WCAG در EN 301 549 و Section 508.
