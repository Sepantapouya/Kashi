# گزارش رسمی دسترس‌پذیری (ACR)

گزارش انطباق دسترس‌پذیری کاشی (Accessibility Conformance Report) بر پایهٔ قالب VPAT® 2.5Rev نسخهٔ WCAG از ITI است.

| فایل | چیست |
| --- | --- |
| [`ACR.md`](ACR.md) | گزارش کامل انگلیسی (ساختگی؛ دستی ویرایش نکنید) |
| [`ACR.fa.md`](ACR.fa.md) | خلاصهٔ فارسی (ساختگی) |
| `apps/docs/src/data/acr.mjs` | **منبع:** سطح پشتیبانی و توضیح هر معیار |
| `apps/docs/src/data/acr-text.mjs` | **منبع:** یادداشت‌ها، روش ارزیابی، کمبودها، متن فارسی |
| `apps/docs/src/data/acr-results.json` | نسخه، تاریخ و نتیجهٔ تست‌ها (با `npm run acr` پر می‌شود) |
| `apps/docs/public/accessibility/kashi-acr.pdf` | PDF، ساخته از صفحهٔ `/en/docs/accessibility-report/` |
| `scripts/acr/evaluate.mjs` | بررسی‌های مرورگری تکمیلی: 1.4.10، 1.4.12، 2.4.7، 2.4.11، 2.5.8 |
| `docs-plan/a11y-gaps.md` | کمبودهای پیداشده و راه رفعشان |

صفحه‌های سایت: [`/en/docs/accessibility-report/`](https://kashi.sepantapouya.com/en/docs/accessibility-report/) (کامل) و [`/docs/accessibility-report/`](https://kashi.sepantapouya.com/docs/accessibility-report/) (خلاصهٔ فارسی).

## تازه کردن گزارش در هر نسخهٔ اصلی (major یا minor بزرگ)

بعد از `version-packages` و پیش از انتشار:

```bash
npm run docs:build                 # تست‌های مرورگری روی خروجی سایت اجرا می‌شوند
npm run acr                        # کنتراست، axe، کیبورد و evaluate.mjs؛ نسخه، تاریخ و نتیجه‌ها را می‌نویسد
npm run build -w @kashi-ui/docs    # صفحه با نتیجه‌های تازه
npm run acr:pdf                    # PDF از همان صفحه
```

`npm run acr` حدود ۴۰ دقیقه طول می‌کشد. برای ساختن دوبارهٔ Markdown بعد از ویرایش متن، بدون اجرای تست‌ها: `npm run acr -- --skip-tests`.

### چه چیزی خودکار است و چه چیزی نه

- **خودکار:** نسخه، تاریخ گزارش، commit، تعداد جفت‌های کنتراست، نتیجهٔ axe و کیبورد، فهرست صفحه‌هایی که evaluate.mjs در آن‌ها یافته دارد.
- **دستی:** سطح پشتیبانی و توضیح هر معیار در `acr.mjs`. اسکریپت آن‌ها را عوض نمی‌کند، چون تصمیم دربارهٔ «Supports» یا «Partially Supports» قضاوت انسانی است. اگر نتیجه‌ای نسبت به دفعهٔ قبل عوض شود (تست شکسته، صفحهٔ تازه با یافته)، اسکریپت آخر کار هشدار می‌دهد. آن معیارها را دوباره بخوانید.
- **کامپوننت تازه:** axe و evaluate.mjs خودشان صفحه‌اش را پیدا می‌کنند. اگر کامپوننت کشیدن، زمان‌بندی، صدا یا تصویر دارد، توضیح معیارهای مربوط (2.5.7، 2.2.1، 1.1.1…) را به‌روز کنید.
- **کمبودی رفع شد:** از `GAPS` در `acr-text.mjs` و از `docs-plan/a11y-gaps.md` پاکش کنید و سطح معیار را بالا ببرید.

## قوانین قالب ITI که باید رعایت شوند

- عنوان «Kashi Accessibility Conformance Report»، زیرعنوان «WCAG Edition» و «Based on VPAT® Version 2.5Rev». نام VPAT همیشه با ®.
- اصطلاح‌های سطح فقط همین پنج‌تا: Supports، Partially Supports، Does Not Support، Not Applicable، Not Evaluated. «Not Evaluated» فقط برای AAA مجاز است.
- هر معیار سطح گزارش‌شده (A و AA) باید پاسخ و توضیح داشته باشد. هیچ ردیفی حذف نشود.
- 4.1.1 Parsing: برای 2.0 و 2.1 همیشه Supports؛ در 2.2 حذف شده است.
- اگر گزارش تازه جای قبلی را می‌گیرد، تاریخ عوض شود و در Notes بیاید.
- گزارش نهایی خودش باید دسترس‌پذیر باشد. PDF با `tagged: true` ساخته می‌شود و صفحهٔ سایت زیر تست axe نیست (چون نمونهٔ کامپوننت ندارد)، پس بعد از تغییر ظاهری، آن را با کیبورد بررسی کنید.

قالب اصلی: [itic.org/policy/accessibility/vpat](https://www.itic.org/policy/accessibility/vpat). ITI گزارش‌ها را تأیید یا گواهی نمی‌کند.
