# نقشهٔ راه: کامل‌تر کردن کامپوننت‌ها و داک‌ها در سطح Material

> آخرین به‌روزرسانی: ۲۷ دسامبر ۲۰۲۶ (۶ دی ۱۴۰۵)، نسخهٔ 2.42.0، از روی کد `packages/react/src/*.tsx` و `node scripts/audit-components.mjs`.
> مرجع مقایسه: Material 3، Radix، Ark UI، Polaris و Untitled UI.
> «✓» یعنی در کد هست (grep پیدا کرد)؛ «—» یعنی نیست و باید اضافه شود.

## وضعیت کلی (audit)

- ۱۳۷ صفحهٔ کامپوننت؛ همه در nav، داده‌های انگلیسی، راهنما و وب کامپوننت هستند و ۱۳۶ تا در گالری. Flutter ۹۹ صفحه را دارد.
- همهٔ صفحه‌ها «نمونه + جدول props + متغیرهای CSS + دسترس‌پذیری متنی + راهنمای استفاده» دارند.
- **کمبود داک‌ها نسبت به Material:** آناتومی شماره‌دار، spec اندازه‌گیری‌شده، جدول حالت‌ها با تصویر، ویدیوی تعامل، تصویر روشن/تیره کنار هم، جدول کیبورد یکدست. جدول `Vars` بعضی صفحه‌ها عدد دستی دارد (مثلاً button: «2.25rem تا 3rem × density») که با توکن‌های `control` همگام نمی‌ماند.

## اولویت ۱ — زیرساخت داک‌ها (یک بار، برای همه)

| کار | توضیح | وضعیت |
|---|---|---|
| `SpecSections.astro` | بخش‌های ثابت: آناتومی، spec، حالت‌ها، دسترس‌پذیری، رسانه؛ خودکار در `Docs.astro` بعد از محتوای صفحه، از روی `data/specs.ts` | انجام شد |
| `scripts/spec-media.mjs` | Playwright روی صفحهٔ آزمایشگاه `/spec-lab/<slug>/`: اندازه‌گیری هر جزء (getComputedStyle + جعبه)، استخراج توکن از متن CSS، عکس روشن/تیره، ویدیوی تعامل (webm، بدون صدا) | انجام شد |
| spec خودکار | عدد از مرورگر، نام توکن از `var()` در CSS خود کامپوننت؛ هیچ عددی دستی نوشته نمی‌شود | انجام شد |
| رسانهٔ سبک | `loading="lazy"`، ویدیو `preload="none"` + پوستر، با `prefers-reduced-motion` پخش خودکار نمی‌شود؛ سقف حجم در اسکریپت | انجام شد |

## اولویت ۲ — قابلیت‌های کم در کامپوننت‌های پرکاربرد

| کامپوننت | کم داشت (مرجع) | اولویت | وضعیت |
|---|---|---|---|
| Tooltip | `open`/`defaultOpen`/`onOpenChange` کنترل‌شده (Radix)، `disabled`، `closeDelay`، `shortcut` (Polaris)، tooltip غنی با عنوان (Material rich tooltip) | بالا | انجام شد |
| Accordion | `value`/`defaultValue`/`onValueChange` کنترل‌شده (Radix, Ark)، `disabled` روی آیتم، `icon` و `description` در سرتیتر (Untitled)، اندازهٔ `sm` | بالا | انجام شد |
| Switch | `loading` (Ark)، آیکون داخل دستگیره (Material 3) | بالا | انجام شد |
| Tabs | آیکون و badge روی تب (Material)، تب بستنی `onClose`، اسکرول وقتی جا نیست | بالا | انجام شد |
| Dialog | `role="alertdialog"` برای تأیید خطرناک (Radix AlertDialog)، `initialFocus`، تمام‌صفحه در موبایل (Material full-screen dialog) | بالا | انجام شد؛ تمام‌صفحه با `size="full"`، نه خودکار در موبایل |
| Stepper | کلیک روی مرحله `onStepClick` (Ark Steps)، وضعیت خطا و «اختیاری» در هر مرحله (Material) | متوسط | انجام شد |
| Skeleton | `animation: "pulse" \| "wave" \| "none"`، گونه‌های text/rect/circle | متوسط | انجام شد |
| Popover | `defaultOpen` کنترل‌نشده، `modal`، فاصله `offset` (Radix) | متوسط | انجام شد |
| Pagination | گونهٔ ساده «قبلی/بعدی + صفحهٔ x از y» (Polaris) | متوسط | انجام شد (`variant="simple"`) |
| SegmentedControl | فقط‌آیکون با برچسب دسترس‌پذیر، چندانتخابی (Material segmented button) | متوسط | انجام شد (`iconOnly` و `multiple`) |
| Badge | `max` (۹۹+) برای شمارنده (Material) | متوسط | انجام شد (`count` و `max`) |
| Splitter | جمع‌شدنی `collapsible` با دابل‌کلیک/Enter (Ark) | پایین | انجام شد؛ اسپلیتر هنوز در Flutter نیست |
| TreeView | انتخاب چک‌باکسی سه‌حالته، بارگذاری تنبل فرزندان (Ark) | پایین | انجام شد (`checkable` و `loadChildren`) |
| Card | `selected`/`disabled` برای کارت انتخابی | پایین | انجام شد |
| Avatar | آیکون جایگزین وقتی نام و عکس نیست | پایین | انجام شد |

کامپوننت‌هایی که بررسی شد و کمبود جدی ندارند: Button (۸ گونه، ۵ اندازه، loading، href/as)، Input (clearable، revealable، showCount، addon)، Select (group، readOnly، loading)، Slider (range، marks)، Progress (circular، indeterminate)، Toast (promise، loading)، Rating (half)، Combobox، NumberInput، DataTable.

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

### تا نسخهٔ 2.42.0

- [x] `ActivityHeatmap`: جدول پنهان برای صفحه‌خوان
- [x] `SwatchGroup` با `single`: رادیوی واقعی، با فلش‌های کیبورد
- [x] مشخصات بقیهٔ فرم‌ها: input، radio، select، slider، tabs، dialog، segmented-control، number-input
- [x] Switch: `loading` و آیکون داخل دستگیره؛ Tabs: آیکون، شمارنده و تب بستنی
- [x] Dialog: `role="alertdialog"` و `initialFocus` (وب کامپوننت: `alert` و `initial-focus`)

### بعدی

- [ ] حالت hover بعضی عکس‌ها (slider، rating) روی وسط عنصر است و تفاوت کمی نشان می‌دهد؛ data-target دقیق‌تر
- [ ] جدول «متغیرهای CSS» صفحه‌ها خودکار از CSS (حالا عدد دستی دارد، مثل button)
- [ ] صفحه‌های پایه (رنگ، تایپوگرافی، فاصله، حرکت، دسترس‌پذیری) با همین زیرساخت
- [ ] اسکن حلقهٔ فوکوس در همهٔ صفحه‌ها در تست تعامل CI (در دور ۲ هشت کنترل برای بررسی با چشم مانده بود: k-slider__input (۲)، k-splitter__handle، k-tabs__tab، k-tree__item، k-otp__input، k-input__control و k-bars__col)
- [x] مانده‌های جدول اولویت ۲: Popover، Badge، SegmentedControl چندانتخابی، Splitter، TreeView، Card و Avatar
- [ ] Flutter: ۳۸ صفحهٔ باقی‌مانده، تا جایی که در موبایل معنا دارند
- [ ] Flutter: نقش `alertdialog` برای `KashiDialog`
