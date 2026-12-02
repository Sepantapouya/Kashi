# نقشهٔ راه: کامل‌تر کردن کامپوننت‌ها و داک‌ها در سطح Material

> وضعیت از روی کد `origin/main` (a32660ef، دسامبر ۲۰۲۶) با grep روی `packages/react/src/*.tsx` و `node scripts/audit-components.mjs`.
> مرجع مقایسه: Material 3، Radix، Ark UI، Polaris و Untitled UI.
> «✓» یعنی در کد هست (grep پیدا کرد)؛ «—» یعنی نیست و باید اضافه شود.

## وضعیت کلی (audit)

- ۸۸ صفحهٔ کامپوننت؛ همه در nav، گالری، داده‌های انگلیسی، راهنما و وب کامپوننت هستند (audit: همه ✓). Flutter فقط برای کامپوننت‌های فارسی.
- همهٔ صفحه‌ها «نمونه + جدول props + متغیرهای CSS + دسترس‌پذیری متنی + راهنمای استفاده» دارند.
- **کمبود داک‌ها نسبت به Material:** آناتومی شماره‌دار، spec اندازه‌گیری‌شده، جدول حالت‌ها با تصویر، ویدیوی تعامل، تصویر روشن/تیره کنار هم، جدول کیبورد یکدست. جدول `Vars` بعضی صفحه‌ها عدد دستی دارد (مثلاً button: «2.25rem تا 3rem × density») که با توکن‌های `control` همگام نمی‌ماند.

## اولویت ۱ — زیرساخت داک‌ها (یک بار، برای همه)

| کار | توضیح | وضعیت |
|---|---|---|
| `SpecSections.astro` | بخش‌های ثابت: آناتومی، spec، حالت‌ها، دسترس‌پذیری، رسانه؛ خودکار در `Docs.astro` بعد از محتوای صفحه، از روی `data/specs.ts` | در این PR |
| `scripts/spec-media.mjs` | Playwright روی صفحهٔ آزمایشگاه `/spec-lab/<slug>/`: اندازه‌گیری هر جزء (getComputedStyle + جعبه)، استخراج توکن از متن CSS، عکس روشن/تیره، ویدیوی تعامل (webm، بدون صدا) | در این PR |
| spec خودکار | عدد از مرورگر، نام توکن از `var()` در CSS خود کامپوننت؛ هیچ عددی دستی نوشته نمی‌شود | در این PR |
| رسانهٔ سبک | `loading="lazy"`، ویدیو `preload="none"` + پوستر، با `prefers-reduced-motion` پخش خودکار نمی‌شود؛ سقف حجم در اسکریپت | در این PR |

## اولویت ۲ — قابلیت‌های کم در کامپوننت‌های پرکاربرد

| کامپوننت | کم دارد (مرجع) | اولویت |
|---|---|---|
| Tooltip | `open`/`defaultOpen`/`onOpenChange` کنترل‌شده (Radix)، `disabled`، `closeDelay`، `shortcut` (Polaris)، tooltip غنی با عنوان (Material rich tooltip) | بالا |
| Accordion | `value`/`defaultValue`/`onValueChange` کنترل‌شده (Radix, Ark)، `disabled` روی آیتم، `icon` و `description` در سرتیتر (Untitled)، اندازهٔ `sm` | بالا |
| Switch | `loading` (Ark)، آیکون داخل دستگیره (Material 3) | بالا |
| Tabs | آیکون و badge روی تب (Material)، تب بستنی `onClose`، اسکرول وقتی جا نیست | بالا |
| Dialog | `role="alertdialog"` برای تأیید خطرناک (Radix AlertDialog)، `initialFocus`، تمام‌صفحه در موبایل (Material full-screen dialog) | بالا |
| Stepper | کلیک روی مرحله `onStepClick` (Ark Steps)، وضعیت خطا و «اختیاری» در هر مرحله (Material) | متوسط |
| Skeleton | `animation: "pulse" \| "wave" \| "none"`، گونه‌های text/rect/circle | متوسط |
| Popover | `defaultOpen` کنترل‌نشده، `modal`، فاصله `offset` (Radix) | متوسط |
| Pagination | گونهٔ ساده «قبلی/بعدی + صفحهٔ x از y» (Polaris) | متوسط |
| SegmentedControl | فقط‌آیکون با برچسب دسترس‌پذیر، چندانتخابی (Material segmented button) | متوسط |
| Badge | `max` (۹۹+) برای شمارنده (Material) | متوسط |
| Splitter | جمع‌شدنی `collapsible` با دابل‌کلیک/Enter (Ark) | پایین |
| TreeView | انتخاب چک‌باکسی سه‌حالته، بارگذاری تنبل فرزندان (Ark) | پایین |
| Card | `selected`/`disabled` برای کارت انتخابی | پایین |
| Avatar | آیکون جایگزین وقتی نام و عکس نیست | پایین |

کامپوننت‌هایی که بررسی شد و کمبود جدی ندارند: Button (۷ گونه، ۵ اندازه، loading، href/as)، Input (clearable، revealable، showCount، addon)، Select (group، readOnly، loading)، Slider (range، marks)، Progress (circular، indeterminate)، Toast (promise، loading)، Rating (half)، Combobox، NumberInput، DataTable.

## اولویت ۳ — داک‌ها در سطح Material، صفحه به صفحه

ترتیب: فرم‌ها و کنترل‌های پایه (button، input، checkbox، switch، radio، select، slider، tabs، tooltip، dialog، accordion…) ← ناوبری ← نمایش داده ← فارسی.
هر صفحه با افزودن یک ورودی به `apps/docs/src/data/specs.ts` و اجرای `npm run media -w @kashi-ui/docs` کامل می‌شود.

## اولویت ۴ — صفحه‌های پایه (foundation)

رنگ، تایپوگرافی، فاصله، حرکت، دسترس‌پذیری و صفحهٔ اصلی: همان الگو (اندازه‌گیری خودکار، ویدیوی منحنی‌های حرکت، تصویر روشن/تیره).

## پیشرفت

### دور ۱ (شاخهٔ `feat/components-docs`)

- [x] زیرساخت: `SpecSections.astro`، `data/specs.ts`، صفحهٔ آزمایشگاه `/test/spec/<slug>/` (`SpecLab.tsx`) و `scripts/spec-media.mjs`
- [x] تب‌های صفحه (به درخواست کاربر، چون صفحه‌ها شلوغ شده بود): «نمای کلی»، «مشخصات»، «دسترس‌پذیری»؛ با `?tab=`، فهرست «در این صفحه» هم فیلتر می‌شود
- [x] مشخصات کامل: button، switch، checkbox، tooltip، accordion (۵ از ۸۸)
- [x] باگ پیدا شده با اندازه‌گیری: هیچ دکمه‌ای حلقهٔ فوکوس نداشت (`box-shadow: none, حلقه` نامعتبر است)؛ درست شد
- [x] Tooltip: کنترل‌شده، disabled، closeDelay، shortcut، راهنمای غنی (React، CSS، وب کامپوننت، فیگما، تست)
- [x] Accordion: value کنترل‌شده، disabled، icon، description، size="sm" (React، CSS، وب کامپوننت، فیگما، تست)

### دور ۲ (شاخهٔ `feat/components-docs-2`)

- [x] مشخصات کامل (آناتومی، spec اندازه‌گیری‌شده، حالت‌ها، ویدیو، دسترس‌پذیری) برای **۸۷ از ۸۸** صفحه: همهٔ کامپوننت‌ها و ابزارهای فارسی. `persian/utilities` فقط تابع است و رابط ندارد.
- [x] باگ‌هایی که عکس و اندازه‌گیری پیدا کرد و درست شد:
  - حلقهٔ فوکوس تب‌ها بریده می‌شد (overflow فهرست)
  - خطای `RadioGroup` دایره‌ها را قرمز نمی‌کرد (React با وب کامپوننت ناهمخوان بود)
  - نیم‌ستارهٔ `Rating` در RTL از سمت اشتباه پر می‌شد
  - `Meter` «۷۰ ۱۰۰» می‌نوشت، نه «۷۰ از ۱۰۰» (وب کامپوننت «/»)
  - اعلان خوانده‌نشده فقط با رنگ مشخص بود (WCAG 1.3.1)
  - متن `empty` جدول بی‌فاصله به لبه می‌چسبید
  - import تکراری و خط بلند نصب بدون دسترسی کیبورد در صفحه‌های دارای تب
- [x] axe روی تب‌های مشخصات و دسترس‌پذیری همهٔ ۸۷ صفحه در روشن و تیره: ۰ خطا

### بعدی

- [ ] `ActivityHeatmap`: صفحه‌خوان فقط جمع سال را می‌شنود؛ جدول پنهان روزها/ماه‌ها مثل `IranMap` اضافه شود
- [ ] `SwatchGroup` با `single`: role=radiogroup دارد ولی چک‌باکس است و فلش‌ها کار نمی‌کنند؛ به رادیو تبدیل شود
- [ ] حالت hover بعضی عکس‌ها (slider، rating) روی وسط عنصر است و تفاوت کمی نشان می‌دهد؛ data-target دقیق‌تر

- [ ] مشخصات بقیهٔ فرم‌ها: input، radio، select، slider، tabs، dialog، segmented-control، number-input
- [ ] Switch: `loading` و آیکون داخل دستگیره؛ Tabs: آیکون/badge و تب بستنی؛ Dialog: alertdialog و initialFocus
- [ ] جدول «متغیرهای CSS» صفحه‌ها خودکار از CSS (حالا عدد دستی دارد، مثل button)
- [ ] صفحه‌های پایه (رنگ، تایپوگرافی، فاصله، حرکت، دسترس‌پذیری) با همین زیرساخت
- [ ] اسکن حلقهٔ فوکوس در همهٔ صفحه‌ها به تست تعامل CI اضافه شود (اسکریپت موقت این دور پیش از رفع، ده‌ها دکمه در صفحه‌های مختلف بدون نشانگر فوکوس پیدا کرد؛ پس از رفع ۸ کنترل در ۸ صفحه مانده: k-slider__input (۲)، k-splitter__handle، k-tabs__tab، k-tree__item، k-otp__input، k-input__control و k-bars__col. ممکن است بعضی نشانگر را روی شبه‌عنصر یا والد نشان بدهند و اسکن ساده آن را نبیند؛ باید با چشم بررسی شوند)
