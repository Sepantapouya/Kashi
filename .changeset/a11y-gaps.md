---
"@kashi-ui/react": minor
"@kashi-ui/elements": minor
---

سه کمبود باقی‌ماندهٔ گزارش دسترس‌پذیری رفع شد:

- **سطح عنوان (WCAG 1.3.1):** prop تازهٔ `headingLevel` در `Kanban`، `NotificationList`/`NotificationCenter`، `Scheduler`، `Invoice` و `PaymentReceipt`، و ویژگی `heading-level` در وب کامپوننت‌های همین‌ها. پیش‌فرض‌ها همان قبلی است و زیرعنوان‌ها یک سطح پایین‌تر می‌آیند. نوع `HeadingLevel` هم export شده است.
- **دکمهٔ فقط‌آیکون بی‌نام (1.1.1، 4.1.2):** `<kashi-button icon-only>` و `<kashi-toggle icon-only>` بدون `label`، `title` یا متن، یک بار در کنسول هشدار می‌دهند، مثل `<Button iconOnly>` در React.
- **autocomplete (1.3.5):** `Input` و `<kashi-input>` با `type` ایمیل، تلفن و نشانی وب خودشان `autocomplete` می‌گذارند (`email`، `tel`، `url`). مقداری که خودتان بدهید، حتی `off`، برنده است.
