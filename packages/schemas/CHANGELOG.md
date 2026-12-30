# @kashi-ui/schemas

## 2.46.3

### Patch Changes

- @kashi-ui/persian@2.46.3

## 2.46.2

### Patch Changes

- @kashi-ui/persian@2.46.2

## 2.46.1

### Patch Changes

- 5fa24c4: رفع باگ‌های تازه پیداشده:
  
  - شمارهٔ موبایل و تلفن ثابت با کد کشور و صفر («+98 0912…» و «+98 (0) 21…») پذیرفته می‌شود.
  - در ورود داده و خانهٔ عددی جدول، «10-20» و «1405-02-10» دیگر بی‌صدا به عدد تبدیل نمی‌شوند؛ گزینهٔ «1.5» با «15» اشتباه نمی‌شود.
  - مقایسهٔ دو متن بلند و خیلی متفاوت حافظه را پر نمی‌کند؛ ساعت‌های اکسل با قالب سفارشی دیگر تاریخ خوانده نمی‌شوند و عدد NaN خانهٔ خالی است.
  - انتخابگر تاریخ با `min={new Date()}` نوشتن تاریخ امروز را می‌پذیرد و دکمهٔ «امروز» بیرون از بازه خاموش است.
  - فیلد عدد ۲٫۵ با گام ۱ به ۳٫۵ می‌رود، نه ۴؛ فیلد ساعت فقط‌خواندنی با کلیدهای جهت عوض نمی‌شود و مرز ناخوانا صفحه را نمی‌شکند.
  - «انتخاب همه» در جدول، انتخاب صفحه‌های دیگر را پاک نمی‌کند و پایان ویرایش خانه با کلیک بیرون، فوکوس را پس نمی‌گیرد.
  - رویدادی که از نیمه‌شب می‌گذرد در برنامهٔ هفته گم نمی‌شود.
  - `onFilesChange` در بارگذاری فایل یک بار صدا می‌خورد، `onComplete` شمارش معکوس همیشه تازه‌ترین تابع است و `isDirty` فرم پس از `reset(values)` خاموش می‌شود.
  - مدت ضبط صدا پس از جدا شدن میکروفن صفر نمی‌شود.
  - لغو انتخاب فایل یا بستن پنجرهٔ داخلی، `Dialog`، `Drawer`، `BottomSheet` و `Lightbox` بیرونی را نمی‌بندد؛ زدن دستگیرهٔ `BottomSheet` با ماوس و انگشت کار می‌کند.
  - `TreeSelect` مقدارهایی را که شاخه‌شان هنوز بارگذاری نشده گم نمی‌کند و پاسخ دیررس در `Cascader` انتخاب کاربر را عوض نمی‌کند.
  - در `DropdownMenu` و `Menubar`، `onClick` خود دکمه و `onSelect` پیوندها اجرا می‌شوند.
  - چسباندن متن از Word و Excel در `ChatComposer` متن می‌ماند، نه تصویر؛ تاریخ نامعتبر در `ChatMessage` صفحه را نمی‌اندازد.
  - در `MentionInput`، پاک شدن «@علی» کنار «@علیرضا» دیده می‌شود.
  - `PriceRange` با عبور از فیلد مقدار را گرد نمی‌کند و گام‌ها از `min` شمرده می‌شوند.
  - `RichTextEditor` فیلد پنهان فرم را با مقدار تازهٔ والد همگام می‌کند و بستن کادر پیوند، انتخاب قبلی را برای فرمان بعدی نگه نمی‌دارد.
  - `StreamingText` پیام تازه را از اول می‌نویسد و `onDone` وسط پاسخ زنده صدا نمی‌خورد؛ `InlineEdit` دو بار ذخیره نمی‌کند.
  - `Carousel` با `perView` اعشاری به اسلاید آخر می‌رسد و `SearchSuggest` پس از Esc متن خود کاربر را جستجو می‌کند.
  - سرور MCP تاریخ میلادی ناموجود (2026-02-31) را رد می‌کند.
  - `LineChart` پس از `loading` اندازه و جهت درست می‌گیرد و کوتاه شدن داده وسط hover، نمودارها را نمی‌اندازد.
  - `SignaturePad` امضای آغازین را با فرم می‌فرستد، با عوض شدن تم رنگ جوهر را تازه می‌کند و با برگشت از «تایپ» به «کشیدن» مقدار درست را نگه می‌دارد.
  - `JsonViewer` داده‌ای را که دیرتر می‌رسد باز نشان می‌دهد؛ در `Lightbox` پایان کشیدن تصویر، بزرگ‌نمایی یا بستن حساب نمی‌شود.
  - `ContextMenu` پس از لمس بلند در اندروید فوکوس را درست برمی‌گرداند و Enter بی‌نتیجه در `EmojiPicker` فرم را نمی‌فرستد.
  - در مینی‌اپ، دکمهٔ غیرفعال تلگرام و بله پس از پایان بارگذاری غیرفعال می‌ماند، متن خالی یا خیلی بلند برنامه را نمی‌شکند و `disconnect` تم قبلی صفحه را برمی‌گرداند.
  - `createTheme` با `radius`، `density` یا `textScale` نامعتبر (NaN) CSS خراب نمی‌سازد.
  - چرخ ماوس روی `ImageCropper` فقط تصویر را بزرگ می‌کند و صفحه را اسکرول نمی‌کند.
  - کشیدن نقطهٔ عطف در `Gantt` همان روز زیر ماوس را می‌دهد (در وب کامپوننت هم مورب حرکت نمی‌کند) و رها کردن سریع، آخرین روز را جا نمی‌اندازد.
  - «۹ پیش از ظهر» و «۲ بامداد» درست خوانده می‌شوند (پیش‌تر «۲ پیش از ظهر» ۱۴:۰۰ می‌شد) و اسکیمای `time()` هم مثل فیلد ساعت «۲:۳۰ بعدازظهر» را می‌پذیرد.
  - `AnnouncementBar` با `storageKey` تازه دوباره دیده می‌شود، حتی اگر اعلان قبلی بسته شده باشد.
  - فیلد امضا: انتخاب «کشیدن / نوشتن» با کلیدهای جهت کار می‌کند و صفحه‌خوان متن خطا را می‌خواند.
  - ابزار مهاجرت با پیوند نمادین شکسته یا حلقه‌ای در پروژه از کار نمی‌افتد.
  - افزونهٔ وردپرس: حروف در فیلد کد ملی یا موبایل دیگر «خالی» حساب نمی‌شود و رد می‌شود؛ خطای نشانی در ووکامرس دو بار نمی‌آید؛ جدول چسبانده‌شده با خانهٔ اول خالی جابه‌جا نمی‌شود.
  - وب‌کامپوننت اسلایدر، برش تصویر و نوشتن پیام پس از جابه‌جا شدن در صفحه سالم می‌مانند.
  - پالت فرمان: با کوتاه شدن فهرست ردیف فعال گم نمی‌شود و فوکوسی که دستور جابه‌جا کرده پس گرفته نمی‌شود. کلیدهای Home و End در اسلایدر خود صفحه را نمی‌پرانند.
  - در سازندهٔ فیلتر، «شامل نیست» با یک فاصلهٔ خالی دیگر همهٔ ردیف‌ها را پنهان نمی‌کند.
  - پنل دوبخشی (`Splitter`) تودرتو درست دیده و کشیده می‌شود: دستهٔ درونی استایل و مقدار پنل بیرونی را نمی‌گیرد.
  - تور معرفی در وب‌کامپوننت با اسکرول ظرف‌های داخلی هم جابه‌جا می‌شود.
  - تب‌های داخل تب دیگر گونه و جهت خودشان را دارند؛ پیش‌تر تب افقی داخل تب عمودی، عمودی می‌شد.
  - فهرست مجازی در وب‌کامپوننت با اضافه شدن موردهای تازه جای اسکرول و فوکوس را نگه می‌دارد.
  - فهرست پیوسته در وب‌کامپوننت: صفحه‌خوان حالت بارگذاری و تعداد موردهای تازه را درست می‌خواند.
  - تب‌ها در وب‌کامپوننت زبانهٔ غیرفعال را در آغاز یا پس از بستن زبانهٔ کناری انتخاب نمی‌کنند.
  - کلاسی که خودتان روی وب‌کامپوننت می‌نویسید (مثل `class="mt-4"`) دیگر پاک نمی‌شود: نوار ابزار، گروه دکمه‌ها، فهرست، نوار پایین، دکمهٔ دوبخشی، انتخاب ایموجی و تقویم رویداد.
  - امنیت: مقدار ویژگی‌هایی مثل `size` و `color` و `status` در وب‌کامپوننت‌ها (آواتار، فیلدها، انتخاب، کاشی تاریخ) پیش از رفتن به HTML پاک‌سازی می‌شود.
  - ردیف فهرست در وب‌کامپوننت پس از انتخاب شدن فوکوس را نگه می‌دارد.
  - دکمهٔ «پاک کردن فرم» (`type="reset"`) فیلدهای وب‌کامپوننت را هم به مقدار آغازین برمی‌گرداند؛ پیش‌تر فرم مقدار قدیمی را می‌فرستاد.
  - همان دکمه در React هم همهٔ فیلدهای کنترل‌نشده را به `defaultValue` برمی‌گرداند (تاریخ، ساعت، انتخاب، برچسب، شماره‌ها، فایل، امضا و بقیه). با `form.reset()` و پاک شدن خودکار فرم پس از `action` در React 19 هم کار می‌کند؛ مثل فیلد بومی `onChange` صدا نمی‌خورد و مقدار کنترل‌شده دست نمی‌خورد.
- Updated dependencies [5fa24c4]
  - @kashi-ui/persian@2.46.1

## 2.46.0

### Patch Changes

- Updated dependencies [ff9afef]
  - @kashi-ui/persian@2.46.0

## 2.45.1

### Patch Changes

- @kashi-ui/persian@2.45.1

## 2.45.0

### Patch Changes

- @kashi-ui/persian@2.45.0

## 2.44.0

### Patch Changes

- @kashi-ui/persian@2.44.0

## 2.43.0

### Patch Changes

- Updated dependencies [a46bfc8]
  - @kashi-ui/persian@2.43.0

## 2.42.0

### Patch Changes

- @kashi-ui/persian@2.42.0

## 2.41.1

### Patch Changes

- @kashi-ui/persian@2.41.1

## 2.41.0

### Patch Changes

- Updated dependencies [ccbd6a4]
  - @kashi-ui/persian@2.41.0

## 2.40.0

### Patch Changes

- Updated dependencies [4a934d2]
- Updated dependencies [f6ad4b3]
  - @kashi-ui/persian@2.40.0

## 2.39.0

### Patch Changes

- Updated dependencies [86c24bc]
- Updated dependencies [ba4c2b6]
  - @kashi-ui/persian@2.39.0

## 2.38.1

### Patch Changes

- Updated dependencies [0fc6c28]
  - @kashi-ui/persian@2.38.1

## 2.38.0

### Patch Changes

- @kashi-ui/persian@2.38.0

## 2.37.2

### Patch Changes

- Updated dependencies [a8cb0d7]
- Updated dependencies [4d7909e]
  - @kashi-ui/persian@2.37.2

## 2.37.1

### Patch Changes

- @kashi-ui/persian@2.37.1

## 2.37.0

### Patch Changes

- @kashi-ui/persian@2.37.0

## 2.36.0

### Patch Changes

- Updated dependencies [cde9501]
  - @kashi-ui/persian@2.36.0

## 2.35.3

### Patch Changes

- @kashi-ui/persian@2.35.3

## 2.35.2

### Patch Changes

- @kashi-ui/persian@2.35.2

## 2.35.1

### Patch Changes

- @kashi-ui/persian@2.35.1

## 2.35.0

### Patch Changes

- Updated dependencies [5f14b84]
  - @kashi-ui/persian@2.35.0

## 2.34.1

### Patch Changes

- @kashi-ui/persian@2.34.1

## 2.34.0

### Patch Changes

- Updated dependencies [c7d8cc2]
  - @kashi-ui/persian@2.34.0

## 2.33.0

### Patch Changes

- Updated dependencies [7a7e542]
  - @kashi-ui/persian@2.33.0

## 2.32.4

### Patch Changes

- 8226680: هر پکیج فهرست وابستگی‌هایش (SBOM) را در دو قالب استاندارد همراه دارد: `sbom.cdx.json` (CycloneDX 1.6) و `sbom.spdx.json` (SPDX 2.3)، داخل پکیج npm (زیر امضای provenance همان پکیج) و پیوست GitHub Release همان نسخه. فقط وابستگی‌های زمان اجرا، با schema رسمی سنجیده و با node_modules واقعی مقایسه‌شده. راهنمای دانلود و بررسی: /docs/security/
- Updated dependencies [8226680]
  - @kashi-ui/persian@2.32.4

## 2.32.3

### Patch Changes

- @kashi-ui/persian@2.32.3

## 2.32.2

### Patch Changes

- @kashi-ui/persian@2.32.2

## 2.32.1

### Patch Changes

- Updated dependencies [1feeff9]
  - @kashi-ui/persian@2.32.1

## 2.32.0

### Patch Changes

- Updated dependencies [12aabe0]
  - @kashi-ui/persian@2.32.0

## 2.31.0

### Patch Changes

- Updated dependencies [2f85b00]
  - @kashi-ui/persian@2.31.0

## 2.30.0

### Patch Changes

- @kashi-ui/persian@2.30.0

## 2.29.0

### Patch Changes

- Updated dependencies [bfb3472]
  - @kashi-ui/persian@2.29.0

## 2.28.0

### Patch Changes

- Updated dependencies [729ce7e]
  - @kashi-ui/persian@2.28.0

## 2.27.0

### Minor Changes

- 4b6b880: پکیج تازهٔ `@kashi-ui/schemas`: اسکیماهای آمادهٔ Zod و Yup برای داده‌های ایرانی. به‌جای نوشتن دستی `refine` بنویسید `nationalId()`، `iranMobile()`، `cardNumber()`، `iban()`، `postalCode()`، `jalaliDate()`، `price()`، `landline()`، `legalId()`، `sayad()`، `economicCode()`، `taxId()`، `bill()` (شناسهٔ قبض و پرداخت)، `plate()`، `time()` و `persianText()`.
  
  - منطق از `@kashi-ui/persian` می‌آید؛ فرم، سرور و فیلدهای فارسی کاشی همیشه یک جواب می‌دهند.
  - ارقام فارسی و عربی، فاصله و خط تیره پذیرفته می‌شود و مقدار یکدست برمی‌گردد: موبایل همیشه `09…`، شبا `IR…`، تاریخ شمسی `Date` (یا رشتهٔ ISO با `output: "iso"`) و مبلغ عدد.
  - پیام‌های خطا همان متن‌های فارسی و انگلیسی کاشی‌اند و با `createSchemas({ locale, messages })` یا گزینهٔ `message` عوض می‌شوند.
  - `@kashi-ui/schemas/zod` با Zod 4 و Zod 3 (از 3.23) و `@kashi-ui/schemas/yup` با Yup 1؛ هر دو وابستگی اختیاری‌اند.
  - راهنما با نمونهٔ react-hook-form و Formik: https://kashi.sepantapouya.com/docs/schemas/

### Patch Changes

- @kashi-ui/persian@2.27.0
