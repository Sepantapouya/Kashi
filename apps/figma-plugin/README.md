# Kashi UI Kit برای فیگما

پلاگینی که کل دیزاین‌سیستم کاشی را مستقیم از روی کد در فایل فیگمای شما می‌سازد. توکن‌ها از `@kashi-ui/tokens` و لوگوها از `@kashi-ui/bank-logos` خوانده می‌شوند، پس فیگما و کد همیشه یکی هستند.

## چه چیزهایی ساخته می‌شود

- **Variables (حدود ۲۷۰ متغیر؛ بدون هیچ Style)**
  - `Kashi · Primitives`: پالت رنگ (فیروزه، لاجورد، زعفران، انار، پسته، شب) و `color/brand/*`
  - `Kashi · Theme`: رنگ‌های معنایی با چهار mode: **Dark**، **Light** و هر دو با **High contrast**
  - `Kashi · Radius`: گردی گوشه‌ها با چهار mode، Default، Sharp، Soft و Round
  - `Kashi · Density`: ارتفاع و فاصلهٔ داخلی کنترل‌ها با mode های Default، Compact و Comfortable
  - `Kashi · Spacing` و `Kashi · Typography`: فاصله‌ها، فونت، اندازه و ارتفاع خط
- متن‌ها مستقیم به متغیرهای فونت، اندازه، وزن و ارتفاع خط وصل‌اند. هر لایهٔ سایه هم رنگ و فاصله‌اش را از متغیرهای تم می‌گیرد.
- **بیش از ۱۰۰ کامپوننت با حدود ۸۷۰ variant**؛ هر کامپوننت در یک صفحه، variant ها در جدول مرتب با برچسب ردیف و ستون:
  - **Actions:** Button، Icon button، Button group، Segmented control، Copy button
  - **Forms:** Input، Textarea، Select، Combobox، Multi select، Tag input، Checkbox، Radio، Switch، Choice card، Slider، Number input، OTP، File upload، Rating، Password strength، Color picker، Search suggest، Swatch group، Price range، Inline edit، Time input، Date picker (تقویم شمسی)، Calendar، Month picker و Form (اعتبارسنجی)
  - **Persian:**
    - فیلدها: کارت بانکی (با لوگوی بانک)، شبا، کد ملی، موبایل (با اپراتور)، مبلغ، پلاک، کد پستی، تلفن ثابت، شناسه ملی، شناسهٔ صیادی چک، کد اقتصادی، شمارهٔ مالیاتی فاکتور و اصلاح زبان کیبورد
    - فیلدهای ترکیبی: فرم نشانی (با نقشه و بدون آن)، انتخاب نوبت، ساعت کاری، بازهٔ تاریخ شمسی و ویرایش نگارشی
    - نمایش: استان، نقشهٔ ایران (نقشهٔ رنگی و انتخاب استان)، Money، کارت بانکی، نشان بانک، رسید پرداخت، Date tile و Countdown
  - **Feedback:** Alert، Banner، Toast، Progress، Progress circle، Spinner، Meter، Skeleton، Empty state، Tooltip، Popover، Dialog، Drawer، Bottom sheet و Tour
  - **Data display:** Badge، Chip، Avatar، Avatar group، User، Card، Stat card، Table، Timeline، Tree view، Accordion، Kbd، Divider، Relative time، Heatmap، Bar chart و Carousel
  - **Navigation:** Navbar، Tabs، Breadcrumb، Pagination، Stepper، Side nav، Dropdown menu، Menu button، Command palette، Context menu و Splitter
  - **Chat & work:** Chat، Chat composer، Streaming text، Code block، Sortable list، Kanban، Gallery (با Lightbox)، Rich text editor، Notification center، QR code و Scheduler
- **Assets:** ۷۰ آیکون و ۵۰ لوگوی بانک و درگاه پرداخت، هر کدام به شکل کامپوننت.

همهٔ متن‌ها و آیکون‌ها راست‌به‌چپ چیده شده‌اند. متن‌ها، آیکون‌ها و بخش‌های اختیاری از پنل ویژگی‌ها (Properties) قابل تغییرند.

## نصب (یک بار)

۱. اپ **دسکتاپ** فیگما را باز کنید؛ نسخهٔ مرورگر پلاگین محلی را اجرا نمی‌کند.
۲. یک فایل فیگمای خالی بسازید یا باز کنید.
۳. از منوی بالا بروید به **Plugins ← Development ← Import plugin from manifest…**
۴. فایل `apps/figma-plugin/plugin/manifest.json` را از پوشهٔ کاشی انتخاب کنید.

## اجرا

۱. **Plugins ← Development ← Kashi UI Kit**
۲. پلن فیگما را انتخاب کنید (روی پلن رایگان، یکی از چهار تم را هم). بعد فونت و آیکون‌ها را تنظیم کنید و **ساخت کیت** را بزنید.
۳. ساخت یکی دو دقیقه طول می‌کشد. در پایان صفحه‌های کیت (از 📕 تا 🧭) در فایل ساخته شده‌اند.

> **نسخه‌های بعدی:** پلاگین جدید را در همان فایل اجرا کنید. کامپوننت‌های تازه اضافه و کامپوننت‌های بهتر شده درجا به‌روز می‌شوند؛ instance های طرح‌هایتان وصل می‌مانند. راهنمای کامل: https://kashi.sepantapouya.com/docs/figma/

## سفارشی‌سازی

- **رنگ برند:** در Local variables، متغیرهای `color/brand/*` را به رنگ دیگری از پالت وصل کنید.
- **فونت دلخواه، حتی فونت پولی:** نام فونت نصب‌شده را در پنل پلاگین بنویسید، یا متغیر `font/family/sans` را عوض کنید.
- **تم تیره یا روشن:** فریم را انتخاب کنید و در بخش Appearance، مجموعهٔ `Kashi · Theme` را عوض کنید.
- **گردی و تراکم:** mode مجموعه‌های `Kashi · Radius` و `Kashi · Density` را عوض کنید.

## عملکرد کاشی در پلن رایگان و پروفشنال فیگما

| | رایگان (Starter) | پروفشنال و بالاتر |
| --- | --- | --- |
| سقف mode در هر مجموعه | ۱ | ۱۰ یا بیشتر |
| کامپوننت‌ها و آیکون‌ها | همه | همه |
| `Kashi · Theme` | یکی از چهار تم، به انتخاب کاربر | هر چهار تم |
| `Kashi · Radius`، `Density` و `Typography` | فقط Default | همهٔ mode ها |

- پیش از هر تغییری، پلاگین با یک مجموعهٔ موقت (`Kashi · plan check`) می‌سنجد که فیگما تعداد mode لازم را اجازه می‌دهد. اگر نه، مجموعهٔ موقت پاک می‌شود، چیزی ساخته نمی‌شود و پنل می‌خواهد یک حالت انتخاب شود.
- mode ها با نام پیدا می‌شوند؛ پلاگین هیچ mode ای را پاک نمی‌کند و به mode هایی که کاربر اضافه کرده دست نمی‌زند.
- انتخاب پلن و حالت در خود فایل و در `clientStorage` می‌ماند.

## برای توسعه‌دهنده‌ها

```bash
npm run figma:build   # src/ و توکن‌ها → plugin/code.js
npm run figma:test    # اجرای کامل در شبیه‌ساز سخت‌گیر API فیگما، به‌روزرسانی درجا و هم‌خوانی پیکسلی با CSS
```

- کد پلاگین در `src/` است و به ترتیب نام فایل کنار هم گذاشته می‌شود.
- پوشهٔ `plugin/` و فایل `apps/docs/public/downloads/kashi-figma-plugin.zip` خروجی ساخته‌شده‌اند و در گیت می‌مانند. CI بررسی می‌کند که به‌روز باشند.
