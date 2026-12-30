# @kashi-ui/tokens

## 2.46.3

No changes in this release.

## 2.46.2

No changes in this release.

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

## 2.46.0

No changes in this release.

## 2.45.1

No changes in this release.

## 2.45.0

No changes in this release.

## 2.44.0

No changes in this release.

## 2.43.0

No changes in this release.

## 2.42.0

No changes in this release.

## 2.41.1

No changes in this release.

## 2.41.0

### Minor Changes

- ccbd6a4: <!-- featured: /docs/agent-setup/ | راه‌اندازی دستیار | رنگ، فونت و گردی برند را انتخاب کنید و AGENTS.md، DESIGN.md، CLAUDE.md و تم آماده بگیرید. -->
  <!-- featured: /docs/components/approval-card/ | قطعه‌های رابط هوش مصنوعی | مراحل فکر کردن، منابع پاسخ، اجرای ابزار، کارت تأیید و بازخورد پیام. -->
  <!-- featured: /docs/components/product-card/ | فروشگاه و معرفی | کارت محصول، کارت قیمت، نظر مشتری، نوار اعلان و پایین سایت. -->
  
  ده کامپوننت تازه در React، Vue، Svelte، HTML و وردپرس. برای دستیار هوش مصنوعی: `Reasoning` (مراحل فکر کردن)، `Sources` و `Citation` (منابع پاسخ)، `ToolCall` (اجرای ابزار)، `ApprovalCard` (کارت تأیید) و `MessageFeedback` (بازخورد). برای فروشگاه و صفحهٔ معرفی: `ProductCard`، `PricingCard`، `Testimonial`، `AnnouncementBar` و `SiteFooter`.
  
  `BusinessHours` حالا صفحهٔ انتخاب ساعت دارد؛ لازم نیست کاربر ساعت را بنویسد.
  
  کامپوننت‌های هوش مصنوعی ظاهر تازه گرفتند: ستارهٔ هشت‌پر کاشی به‌جای سه نقطه، نور روی عنوان هنگام فکر کردن و کارت‌های تمیزتر. `TypingIndicator` با `variant="dots"` همان سه نقطهٔ قبلی و با `variant="glitch"` افکت گلیچ می‌گیرد. `ChatMessage` و `ToolCall` حالت `plain`، `Reasoning` حالت `card`، `ApprovalCard` حالت `compact`، `Sources` چیدمان `list` و `chips` و `ChatComposer` پیشنهاد آماده (`suggestions`) دارند.
  
  حالت‌های بیشتر برای ۱۹ کامپوننت دیگر، همه اختیاری: `Accordion` (`variant`، `indicator="plus"`)، `Tabs` (`enclosed`، آیکون، شمارش و بستن زبانه)، `Stepper` (`bar`، خطا، مرحلهٔ اختیاری، `onStepClick`)، `Timeline` (`compact`، `alternate`، `pending`)، `Card` (`selected`، `orientation`، `loading`)، `Switch` (`loading`، `icons`، `card`)، `Checkbox` (`card`)، `StatCard` (`tinted`، `plain`، `size`)، `Pagination` (`simple`)، `Skeleton` (`animation`)، `Progress` (`striped`، `segments`)، `Spinner` (`dots`، `star`)، `SegmentedControl`، `ChipGroup`، `Rating` (`heart`، `clearable`)، `Badge` (`pulse`)، `Breadcrumb`، `Divider` و `Countdown` (`warnAt`).
  
  `npx @kashi-ui/codemod health` می‌گوید پروژه کدام کامپوننت‌ها را استفاده کرده، چه چیزی منسوخ یا عقب است و قدم بعدی چیست. همه‌چیز روی کامپیوتر خودتان است و فایلی عوض نمی‌شود.
  
  `agentKit` در `@kashi-ui/tokens` و ابزار `kashi_setup_project` در سرور MCP، از روی رنگ و فونت برند فایل‌های راه‌اندازی Claude Code، Codex، Cursor، VS Code و Gemini CLI را می‌سازند.
  
  اصلاح در Safari: `TimePicker`، `DatePicker`، `DateRangePicker`، `Popover` و `DropdownMenu` در صفحه‌ای که `<main tabindex="-1">` دارد با کلیک روی دکمهٔ داخلشان، پیش از ثبت انتخاب بسته می‌شدند.
  
  اصلاح: `Checkbox` و `Switch` با `readOnly` هنگام کلیک `onChange` را صدا می‌زدند و مقدار کنترل‌شده عوض می‌شد.
  
  اصلاح: `Tab` با مقدار فاصله‌دار (`value="گزارش فروش"`) به صفحه‌خوان پنل درستی معرفی نمی‌کرد.
  
  اصلاح: راهنمای کادر پیام و فیلدهای متن آزاد تا وقتی خالی بودند در صفحهٔ فارسی چپ‌چین دیده می‌شد.

## 2.40.0

### Minor Changes

- 4a934d2: <!-- featured: /docs/components/data-import/ | ورود داده از اکسل | کاربر فایل اکسل را می‌اندازد، ستون‌ها وصل می‌شوند و خطای کد ملی، شبا و موبایل همان‌جا درست می‌شود. -->
  <!-- featured: /docs/components/pivot-table/ | جدول محوری | گزارش فروش و مالی با جمع هر گروه، شش محاسبه و خروجی اکسل. -->
  <!-- featured: /docs/components/barcode-scanner/ | اسکن بارکد | خواندن بارکد کالا با دوربین گوشی، در Safari و Firefox هم. -->
  
  هفت کامپوننت تازه برای کار با داده، در React، Vue، Svelte، HTML و وردپرس: `DataImport` (ورود از اکسل و CSV با وصل کردن ستون‌ها و درست کردن خطا)، `PivotTable` (جدول محوری)، `OrgChart` (چارت سازمانی)، `Barcode` (EAN-13، EAN-8 و Code 128)، `BarcodeScanner` (اسکن با دوربین یا عکس)، `AudioPlayer` و `AudioRecorder` (پخش و ضبط صدا). جدول داده هم با `groupBy` ردیف‌ها را گروه می‌کند و جمع هر گروه را نشان می‌دهد.

## 2.39.0

### Minor Changes

- ba4c2b6: کامپوننت‌های اساسی گوشی و چند کامپوننت که در مقایسه با Fluent، Apple و Material کم بودند؛ در React، CSS، وب کامپوننت، Vue، Svelte، Flutter، فیگما، VS Code و وردپرس.
  
  - `NavigationBar`: نوار پیمایش پایین با شمارنده و سه حالت متن.
  - `List` و `ListItem`: ردیف‌هایی که با کشیدن انگشت حذف یا بایگانی می‌شوند؛ دکمهٔ «⋯» همان کار را بدون کشیدن می‌کند.
  - `SplitButton` و `SubMenu`: دکمهٔ دوبخشی و زیرمنو در `DropdownMenu` و `ContextMenu`.
  - `Fab` و `FabMenu`: دکمهٔ شناور، با منو یا بدون آن.
  - `Gauge` و `ActivityRings`: گیج عقربه‌ای و حلقه‌های فعالیت؛ عددها متن هم دارند.
  - `WheelPicker`، `DateWheelPicker` و `TimeWheelPicker`: چرخ انتخاب، با تاریخ شمسی و ساعت.
  - `Persona`، `InfoLabel` و `Link`.
  - `Toolbar` و `Tabs`: با `overflow="menu"` گزینه‌هایی که جا نمی‌شوند به «بیشتر» می‌روند.
  - هر صفحهٔ کامپوننت می‌گوید برای گوشی، تبلت یا دسکتاپ مناسب است؛ MCP و llms.txt هم همین را دارند.
  - `kashi-json-viewer`: با جابه‌جا شدن در صفحه، محتوایش دیگر نمی‌پرد.
  
  <!-- featured: /docs/components/navigation-bar/ | نوار پیمایش و کامپوننت‌های گوشی | نوار پایین، فهرست کشیدنی، دکمهٔ شناور و چرخ تاریخ شمسی، برای وب و Flutter -->

## 2.38.1

No changes in this release.

## 2.38.0

No changes in this release.

## 2.37.2

No changes in this release.

## 2.37.1

No changes in this release.

## 2.37.0

No changes in this release.

## 2.36.0

No changes in this release.

## 2.35.3

No changes in this release.

## 2.35.2

No changes in this release.

## 2.35.1

No changes in this release.

## 2.35.0

No changes in this release.

## 2.34.1

No changes in this release.

## 2.34.0

### Minor Changes

- c7d8cc2: ده کامپوننت تعاملی تازه: Toggle و ToggleGroup (دکمهٔ تغییر وضعیت، تک یا چندانتخابی)، Toolbar و Menubar با پیمایش کامل صفحه‌کلید (roving tabindex و الگوهای APG)، HoverCard (کارت شناور با تأخیر و Escape)، Result (صفحهٔ نتیجه: موفق، خطا، ۴۰۴، ۴۰۳، ۵۰۰، «پرداخت موفق» و «پرداخت ناموفق»)، TableOfContents (فهرست مطالب با دنبال کردن اسکرول)، MentionInput (اشاره با @ و جستجوی فارسی)، EmojiPicker (انتخاب اموجی با نام و جستجوی فارسی)، DateTimePicker (تاریخ شمسی و ساعت با هم)، EventCalendar (تقویم رویدادهای ماه و هفتهٔ شمسی) و DiffViewer و JsonViewer. در React و وب‌کامپوننت (`kashi-toggle`، `kashi-toggle-group`، `kashi-toolbar`، `kashi-menubar`، `kashi-hover-card`، `kashi-result`، `kashi-toc`، `kashi-mention-input`، `kashi-emoji-picker`، `kashi-date-time-picker`، `kashi-event-calendar`، `kashi-diff-viewer`، `kashi-json-viewer`)، و از آن‌جا Vue و Svelte. `emojiList`، `searchEmoji`، `diffLines`، `diffHunks` و `diffStats` در @kashi-ui/persian. codemod، `Result` از antd را به Result کاشی تبدیل می‌کند و برای `Mentions` و `Anchor` راهنمای MentionInput و TableOfContents را می‌دهد.

## 2.33.0

No changes in this release.

## 2.32.4

### Patch Changes

- 8226680: هر پکیج فهرست وابستگی‌هایش (SBOM) را در دو قالب استاندارد همراه دارد: `sbom.cdx.json` (CycloneDX 1.6) و `sbom.spdx.json` (SPDX 2.3)، داخل پکیج npm (زیر امضای provenance همان پکیج) و پیوست GitHub Release همان نسخه. فقط وابستگی‌های زمان اجرا، با schema رسمی سنجیده و با node_modules واقعی مقایسه‌شده. راهنمای دانلود و بررسی: /docs/security/

## 2.32.3

No changes in this release.

## 2.32.2

No changes in this release.

## 2.32.1

No changes in this release.

## 2.32.0

No changes in this release.

## 2.31.0

No changes in this release.

## 2.30.0

No changes in this release.

## 2.29.0

No changes in this release.

## 2.28.0

No changes in this release.

## 2.27.0

No changes in this release.

## 2.26.0

No changes in this release.

## 2.25.0

### Minor Changes

- 751dbfe: ابزارهای ایرانی و کامپوننت‌های حرفه‌ای، در React، وب کامپوننت (و در نتیجه Vue و Svelte)، فیگما و تا جای ممکن Flutter:
  
  - **شناسهٔ قبض و شناسهٔ پرداخت** (`BillIdInput`، `PaymentIdInput`، `<kashi-bill-id>`، `<kashi-payment-id>`، `PersianInput kind="bill-id" | "payment-id"`): هر دو رقم کنترل با الگوی استاندارد بانک مرکزی، نوع قبض (آب، برق، گاز، تلفن، شهرداری، مالیات، جریمه) و مبلغ کنار فیلد. تابع‌های `isValidBillId`، `billService`، `parseBill` و `isValidPaymentId`.
  - **فاکتور رسمی و پیش‌فاکتور** (`Invoice`، `<kashi-invoice>`): الگوی سامانهٔ مؤدیان با کد اقتصادی و شمارهٔ مالیاتی، ردیف‌ها با تخفیف، مالیات بر ارزش افزوده، مبلغ به حروف، مهر و امضا، آمادهٔ چاپ و PDF. `invoiceTotals` برای محاسبه.
  - **جستجوی فارسی** (`persianMatch`، `persianFilter`، `normalizeForSearch`): فیلتر پیش‌فرض `Combobox`، `MultiSelect`، `CommandPalette` و `SearchSuggest` (React و وب کامپوننت) حالا فینگلیش («mamad» ← «ممد»)، «ي/ی» و «ك/ک»، نیم‌فاصله و تایپ با چیدمان انگلیسی صفحه‌کلید را پیدا می‌کند. همهٔ تطبیق‌های قبلی همچنان پیدا می‌شوند.
  - **سال مالی و فصل در انتخاب بازهٔ تاریخ** (`fiscalPresets`، `fiscal-presets`): «فصل جاری»، «فصل قبل»، «سال مالی ۱۴۰۵» و ماه شروع دلخواه سال مالی. تابع‌های `jalaliSeason`، `seasonRange`، `fiscalYearRange`، `fiscalYearOf` و `jalaliRangePresets`.
  - **امضا** (`SignaturePad`، `<kashi-signature-pad>`): خط‌های نرم با پهنای وابسته به فشار، برگرداندن، پاک کردن، حالت «تایپ امضا» برای کیبورد و صفحه‌خوان و خروجی PNG شفاف.
  - **برش تصویر** (`ImageCropper`، `cropImage`، `<kashi-image-cropper>`): کشیدن، چرخ ماوس، دو انگشت و کیبورد، کادر گرد یا هر نسبت، چرخش و خروجی WebP.
  - **نمودار گانت شمسی** (`Gantt`، `<kashi-gantt>`): ماه و روز شمسی، جمعه و تعطیلات، خط امروز، وابستگی، پیشرفت، نقطهٔ عطف و جابه‌جایی با ماوس و کیبورد.
  - **جدول داده حرفه‌ای‌تر**: ستون ثابت (`pin`)، ویرایش داخل خانه (`editable` و `onCellEdit`، `kashi-cell-edit`) و خروجی اکسل (`exportable`) با برگهٔ راست‌به‌چپ و تاریخ شمسی. نویسندهٔ xlsx بدون وابستگی: `toXlsx` در `@kashi-ui/persian` و `downloadXlsx` در React.
  - **فهرست مجازی و بارگذاری پیوسته** (`VirtualList`، `InfiniteScroll`، `<kashi-virtual-list>`، `<kashi-infinite-scroll>`): ده‌ها هزار مورد با ارتفاع اندازه‌گیری‌شده، و بارگذاری صفحهٔ بعد با اسکلت، «تلاش دوباره» و اعلام برای صفحه‌خوان.
  - توکن‌های اندازهٔ تازه: `--k-signature-height`، `--k-cropper-height`، `--k-gantt-day`، `--k-gantt-row`، `--k-gantt-label-width` و `--k-vlist-height`.

## 2.24.1

No changes in this release.

## 2.24.0

No changes in this release.

## 2.23.0

No changes in this release.

## 2.22.0

### Minor Changes

- 952f222: توکن‌ها حالا واقعاً یک منبع‌اند: هر عدد و رنگ فقط یک بار در `tokens.js` نوشته می‌شود و CSS، خروجی DTCG، Flutter و فیگما همه از همان ساخته می‌شوند. ظاهر وب هیچ تغییری نکرده است. مقدار نهایی همهٔ ۲۳۵ متغیر قبلی در تم تیره، تم روشن و هر دو حالت کنتراست بالا، در مرورگر یکی‌یکی با قبل مقایسه شد.
  
  - **نقش‌های متن**: گروه تازهٔ `text` با نقش‌های body، body-sm، label، hint، caption، title، heading، button و mono. هر نقش فقط به پله‌های font ارجاع می‌دهد و در CSS به شکل `--k-type-<نقش>-size`، `-weight`، `-leading` و `-family` در دسترس است. برچسب فیلد، راهنما، عنوان کارت و دیالوگ، متن دکمه، توضیح‌ها، کد و عنوان‌های صفحه از همین نقش‌ها می‌خوانند. در DTCG هم از نوع `typography` هستند.
  - **پله‌های تازهٔ shab**: ۸۲۵، ۹۱۰، ۹۲۰، ۹۳۵، ۹۷۵ و ۱۰۵۰. سطح‌های تم تیره دیگر کد hex جدا ندارند و به همین پله‌ها ارجاع می‌دهند. رنگ‌های نیمه‌شفاف (hover، حاشیه‌های تیره و زمینهٔ کم‌رنگ وضعیت‌ها) هم از یک پلهٔ پالت به‌علاوهٔ آلفا ساخته می‌شوند.
  - **اندازه‌های خاص کامپوننت‌ها**: گروه تازهٔ `component` در tokens.js. نزدیک ۷۰ اندازه (آواتار، سوییچ، چک‌باکس، دیالوگ، کشو، نمودار، تولتیپ، ناوبار و …) به‌جای عدد داخل CSS، پیش‌فرض متغیر خود کامپوننت شدند، مثل `--k-avatar-size-md` و `--k-drawer-width-default`. متغیرهای قابل‌بازنویسی قبلی (`--k-avatar-size` و …) مثل قبل کار می‌کنند. Flutter (`KashiComponent`)، فیگما و DTCG هم از همین ساخته می‌شوند.
  - **رنگ‌های نمودار و سایه‌ها در پالت**: طیف تازهٔ `nemoodar` (۱ تا ۸ برای تم روشن، ۱۰۱ تا ۱۰۸ برای تم تیره) و پله‌های `shab-985` (رنگ سایهٔ تم روشن) و `shab-1100` (مشکی). تم‌ها و سایه‌ها دیگر کد رنگ خام ندارند.
  - پلهٔ فاصلهٔ `--k-space-2_5` (۱۰px) که چند کامپوننت از قبل به کار می‌بردند ولی وجود نداشت. ناوبار به `--k-space-1-5` (نام اشتباه) ارجاع می‌داد که درست شد. ویرایشگر متن هم به `--k-bg-disabled` ارجاع می‌داد که توکن نیست. هیچ‌کدام ظاهر را عوض نمی‌کند، چون همیشه از مقدار جایگزین همان اندازه استفاده می‌شد.
  - `--k-leading-none` (۱) برای متن دکمه.
  - **DTCG**: گروه `control` (ارتفاع و فاصلهٔ کنترل‌ها با تراکم ۱) و نقش‌های متن اضافه شدند.
  - سایه‌های تم روشن دیگر کپی سایه‌های پایه نیستند و خودِ همان‌ها هستند.
  - پلاگین فیگما اندازهٔ کنترل‌ها و کامپوننت‌ها را از توکن‌ها می‌خواند و نقش‌های متن را به‌صورت متغیر (`text/<نقش>/size`، `line-height`، `weight`، `family`) می‌سازد. کشوی کیت حالا هم‌پهنای وب است (۴۱۶ به‌جای ۴۰۰).
  - **Flutter**:
    - سایه‌ها در `KashiShadows` و نقش‌های متن در `KashiText` قرار گرفتند. `TextTheme` هم از همین نقش‌ها ساخته می‌شود.
    - `KashiTheme.light/dark` حالا پارامترهای `density`، `radiusFactor` و `textScale` می‌گیرد، مثل پیچ‌های وب. ویجت‌ها اندازه‌هایشان را از `KashiMetrics` می‌خوانند و ثابت‌های قبلی همچنان مقدار پیش‌فرض‌اند.

## 2.21.0

### Minor Changes

- b24e9ac: توکن‌های تازهٔ `control` (ارتفاع و فاصلهٔ داخلی کنترل‌ها، فاصلهٔ برچسب، اندازهٔ آیکون فیلد، روز تقویم و پهنای حلقهٔ فوکوس) به‌صورت `--k-control-*`. CSS کامپوننت‌ها دیگر هیچ اندازهٔ کنترلی را دستی نمی‌نویسند و همه از همین توکن‌ها می‌خوانند؛ ظاهر وب پیکسل‌به‌پیکسل همان قبلی است. پکیج تازهٔ Flutter (`kashi` روی pub.dev) هم از همین منبع ساخته می‌شود، پس اپ موبایل و وب یک‌اندازه می‌مانند.
  
  تم تیره همان «تیرهٔ عمیق» سایت کاشی شد: پس‌زمینه‌ها (`#07080a` تا `#22252c`) و حاشیه‌ها و hover نیمه‌شفاف حالا در خود توکن‌ها هستند و سایت دیگر رنگی را جدا بازنویسی نمی‌کند؛ پس هر چه در مستندات می‌بینید همان است که نصب می‌کنید (وب، Flutter و فیگما). کنتراست همهٔ جفت‌ها همچنان AA و در حالت کنتراست بالا AAA است.

## 2.20.0

### Minor Changes

- cdf3e75: بررسی کنتراست برای هر رنگ برند: `checkContrast({ brand })` همان جفت‌های WCAG AA و کنتراست بالای بیلد را برای رنگ دلخواه در هر دو تم می‌سنجد، `suggestBrand(color)` نزدیک‌ترین رنگ با همان رنگ‌مایه را که همه را رد می‌کند پیشنهاد می‌دهد و `brandHexScale(color)` طیف ۵۰ تا ۹۵۰ را به hex، دقیقاً همان رنگ‌هایی که `createTheme` با color-mix می‌سازد، برمی‌گرداند. بیلد توکن‌ها حالا همین قواعد مشترک را اجرا می‌کند. تم‌ساز سایت طیف برند، جدول کنتراست تم تیره و روشن، دکمهٔ رنگ پیشنهادی و خروجی CSS با hex را نشان می‌دهد.

## 2.19.0

No changes in this release.

## 2.18.0

No changes in this release.

## 2.17.0

### Minor Changes

- ae0827d: فونت پیش‌فرض کاشی حالا فونت کاشی (`@kashi-ui/font`) است: `@kashi-ui/css` فایل متغیر آن (وزن ۱۰۰ تا ۹۰۰، پهنای معمولی، حدود ۱۹۰ کیلوبایت) را همراه دارد و `--k-font-sans` و فونت جایگزین `createTheme` و `--k-font-mono` به جای وزیرمتن، «Kashi» را می‌آورند. وزیرمتن هنوز در `@kashi-ui/css` تعریف شده و فقط اگر نامش را به کار ببرید دانلود می‌شود؛ برای نگه‌داشتن ظاهر قبلی: `:root { --k-font-sans: "Vazirmatn", Tahoma, sans-serif; }`.

## 2.16.0

No changes in this release.

## 2.15.1

No changes in this release.

## 2.15.0

No changes in this release.

## 2.14.0

### Minor Changes

- 68350a2: پایه‌های کیفیت: حالت کنتراست بالا با متن AAA (خودکار با `prefers-contrast: more` یا `data-contrast="more"`)، پالت داده‌نمایی در توکن‌ها (۸ رنگ دسته‌ای، طیف ترتیبی و واگرا، `chartColor`)، توکن‌های `breakpoint` و لایهٔ `raised`، خروجی استاندارد W3C DTCG برای فیگما و Style Dictionary، و پکیج تازهٔ `@kashi-ui/codemod` برای مهاجرت خودکار. تست خودکار axe و صفحه‌کلید در CI. رفع: ناحیهٔ لمس نقطه‌های Carousel و ورودی Slider و PriceRange به ۲۴ پیکسل رسید؛ Navbar در ظرف باریک بر اساس عرض خودش به منو می‌رود و پیوندها دیگر روی دکمه‌ها نمی‌افتند؛ ناحیهٔ اسکرول ActivityHeatmap با صفحه‌کلید در دسترس است؛ حالت‌های انتخاب و فوکوس چند کامپوننت در حالت رنگ اجباری ویندوز دیده می‌شوند.

## 2.13.0

No changes in this release.

## 2.12.0

No changes in this release.

## 2.11.1

No changes in this release.

## 2.11.0

No changes in this release.

## 2.10.0

No changes in this release.

## 2.9.0

No changes in this release.

## 2.8.1

No changes in this release.

## 2.8.0

No changes in this release.

## 2.7.0

No changes in this release.

## 2.6.0

No changes in this release.

## 2.5.0

No changes in this release.

## 2.4.1

No changes in this release.

## 2.4.0

No changes in this release.

## 2.3.0

No changes in this release.

## 2.2.0

No changes in this release.

## 2.1.0

No changes in this release.

## 2.0.0

### Major Changes

- 99a712f: کاشی ۲.۰: بازطراحی یکپارچه و مینیمال. هیچ prop، کلاس، تگ یا تابعی حذف نشده؛ ظاهر پیش‌فرض عوض شده (راهنما: /docs/migration/).
  
  - کنترل‌ها تخت‌اند (بدون سایهٔ اسکئومورفیک)، گوشه‌ها نرم‌تر با دو نقش `--k-radius-control` و `--k-radius-surface`، و یک حاشیه برای همهٔ کنترل‌ها با `--k-border-control`.
  - سلکت در React فهرست کاشی با صفحه‌کلید کامل و select بومیِ پنهان؛ `native` برای فهرست مرورگر.
  - سگمنت و زبانه‌های segmented با ریل پُرزمینه (`--k-bg-muted`، `--k-bg-raised`)، آکاردئون با کارت‌های جدا، `danger-secondary` نرم، منو و جدول و راهنمای نمودار آرام‌تر.
  - ریزتعامل در همهٔ کامپوننت‌ها: فشرده شدن دکمه و کنترل‌ها، تیک و نقطه با فنر، دستگیرهٔ کش‌آمدنی سوییچ، دستگیرهٔ لغزان سگمنت، لرزش و ظاهر شدن نرم خطای فیلد، باز و بسته شدن نرم فهرست و پنجره و آکاردئون، دکمهٔ کپی با تیک؛ توکن‌های تازهٔ `--k-ease-spring` و `--k-ease-exit` و صفحهٔ /docs/motion/. با «کاهش حرکت» همه خاموش می‌شوند.
  - تازه: دکمهٔ `outline`، کامپوننت‌های SearchSuggest، PriceRange و SwatchGroup (React، وب کامپوننت و فیگما).
  - آیکون‌ها: `categoryGroups` با ۱۲ گروه؛ دو دسته نام روشن‌تر گرفتند.

## 1.8.0

No changes in this release.

## 1.7.0

No changes in this release.

## 1.6.0

No changes in this release.

## 1.5.0

No changes in this release.

## 1.4.0

No changes in this release.

## 1.3.0

No changes in this release.

## 1.2.1

No changes in this release.

## 1.2.0

No changes in this release.

## 1.1.0

No changes in this release.

## 1.0.0

### Major Changes

- 160345f: کاشی ۱.۰: پایدار برای محصولات سازمانی. تغییر ناسازگاری ندارد؛ نسخه را بالا ببرید و تمام (راهنما: /docs/migration/).
  
  - دوزبانه: با `<KashiProvider locale="en">` در React و `setLocale("en")` در وب کامپوننت‌ها، همهٔ متن‌های داخلی، متن صفحه‌خوان، پیام‌های خطا، ارقام و نام ماه‌های شمسی انگلیسی می‌شوند. هر متن با `messages` قابل‌تعویض است و فرهنگ کامل با `faMessages` و `enMessages` در دسترس است.
  - `@kashi-ui/persian`: گزینهٔ `locale: "en"` برای `formatJalali`، `formatRelative`، `formatMoney`، `numberToWords` و `getIranHoliday`؛ `bankName` و `operatorName` برای نام انگلیسی بانک و اپراتور؛ `JALALI_MONTHS_EN` و `WEEKDAYS_EN`.
  - سیاست تغییرات و پشتیبانی (/docs/versioning/) و صفحهٔ امنیت با زمان پاسخ مشخص (/docs/security/).
  - سقف حجم برای هر کامپوننت و صفحهٔ حجم کامپوننت‌ها (/docs/sizes/)؛ تست تصویری از همهٔ نمونه‌ها در تم روشن و تیره.
  - CSS: آیکون‌های جهت‌دار، راهنما، پیشرفت، نمودار و فیلدهای عددی حالا جهت خود بخش را با `:dir()` می‌سنجند؛ بخش انگلیسی داخل صفحهٔ فارسی (و برعکس) درست نمایش داده می‌شود.
  - سرور MCP: zod به نسخهٔ ۴٫۶٫۷ رفت (رفع آسیب‌پذیری GHSA-mrhx-c7xc-m3w5).

## 0.26.0

No changes in this release.

## 0.25.0

No changes in this release.

## 0.24.0

No changes in this release.

## 0.23.0

No changes in this release.

## 0.22.1

No changes in this release.

## 0.22.0

No changes in this release.

## 0.21.0

No changes in this release.

## 0.20.0

No changes in this release.

## 0.19.0

No changes in this release.

## 0.18.0

No changes in this release.

## 0.17.0

No changes in this release.

## 0.16.0

No changes in this release.

## 0.15.0

No changes in this release.

## 0.14.0

### Minor Changes

- بهبود کامپوننت‌ها: کامپوننت تازهٔ MultiSelect (انتخاب چندتایی با جستجو، برچسب و سقف انتخاب). نشانگر Tabs در هر سه گونه و حالت عمودی با تغییر زبانه می‌لغزد. Pagination فهرست «در هر صفحه» (`pageSize`، `onPageSizeChange`) و فیلد «برو به صفحه» (`jumper`) گرفت. DatePicker و DateRangePicker حالا `holidays` را به تقویم می‌دهند.

## 0.13.1

No changes in this release.

## 0.13.0

### Minor Changes

- کامپوننت‌های تازه: Carousel (روی scroll-snap بومی، بدون چرخش خودکار)، ColorPicker (با کنتراست متن و `contrastRatio`)، Tour (راهنمای قدم‌به‌قدم)، Meter (`role="meter"` با آستانهٔ هشدار) و Splitter (پنل‌های قابل‌تغییر اندازه با کیبورد). Calendar حالا `holidays` می‌گیرد و جمعه‌ها و تعطیلات رسمی را قرمز و با نام نشان می‌دهد؛ `getIranHoliday` و `IRAN_FIXED_HOLIDAYS` در `@kashi-ui/persian`. رفع رنگ تیک نمونه‌رنگ‌ها.

## 0.12.0

### Minor Changes

- نمودارها: BarChart (تک‌سری و انباشته)، LineChart، PieChart (دایره‌ای و دونات)، BarList، ProportionBar و Sparkline؛ با راهنمای شناور روی هاور و فوکوس، انیمیشن ورود، ارقام فارسی، جهت زمان راست‌به‌چپ و جدول هم‌ارز برای صفحه‌خوان. پالت چهاررنگی `--k-chart-1..4` برای هر دو تم با شبیه‌سازی کوررنگی اعتبارسنجی شده است. کامپوننت‌های تازه: ActivityHeatmap (نقشهٔ فعالیت با ماه‌های شمسی)، ContextMenu (منوی راست‌کلیک با Popover API)، InlineEdit و ProvinceSelect. `PROVINCES` در `@kashi-ui/persian`: ۳۱ استان با مرکز و پیش‌شماره.

## 0.11.0

### Minor Changes

- هفت کامپوننت تازه: TreeView (الگوی Tree در WAI-ARIA)، ButtonGroup، ChipGroup (تراشهٔ فیلتر)، PasswordStrength (با هشدار صفحه‌کلید فارسی)، MonthPicker (ماه و سال شمسی)، Countdown (شمارش معکوس با ارقام فارسی) و LandlineInput (تلفن ثابت با تشخیص استان). ابزارهای تازهٔ `@kashi-ui/persian`: normalizeLandline، getLandlineProvince، isValidLandline و formatLandline. ارقام پلاک خودرو حالا عمودی وسط‌چین‌اند.
- ۱۹ لوگوی تازه در `@kashi-ui/bank-logos`: نه بانک و موسسه (انصار، قوامین، حکمت ایرانیان، کوثر، مهر اقتصاد، کاسپین، ایران و ونزوئلا، ایران و اروپا، فیوچر بانک) و ده درگاه پرداخت (شاپرک، زرین‌پال، آسان پرداخت، سداد، دیجی‌پی، آیدی‌پی، Pay.ir، پی‌پینگ، وندار، حسابیت). `getBankByCard` حالا کارت‌های بانک‌های ادغام‌شده در سپه را هم می‌شناسد.

## 0.10.0

### Minor Changes

- هفت کامپوننت تازه: SegmentedControl، CopyButton، Banner و Rating، و سه کامپوننت فارسی: TimeInput (ساعت ۲۴ساعته با ارقام فارسی)، PostalCodeInput (کد پستی با اعتبارسنجی) و PlateInput (پلاک خودروی ایران با نسبت واقعی و رنگ بر اساس نوع پلاک). ابزارهای تازهٔ `@kashi-ui/persian`: isValidPostalCode، formatPostalCode، isValidPlate، formatPlate، PLATE_LETTERS، plateType، parseTime و formatTime.

## 0.9.1

### Patch Changes

- 4497a4d: ظاهر حرفه‌ای‌تر: رنگ برند در تم تیره پررنگ‌تر با متن سفید، خاکستری‌های تیره کم‌رنگ‌مایه‌تر، ارقام فارسی با عرض طبیعی در همهٔ کامپوننت‌ها (جدول، صفحه‌بندی، پیشرفت، ورودی و تقویم)، هشدار و زبانه‌ها تمام‌عرض، و آواتار کوچک تک‌حرفی.

## 0.9.0

### Minor Changes

- ۱۱ کامپوننت تازه: Combobox (جستجو با یکدست‌سازی فارسی)، CommandPalette (Ctrl+K)، TagInput، FileUpload (کشیدن و رها کردن با پیشرفت)، Slider (تکی و بازه)، NumberInput، Popover، DateRangePicker شمسی با میان‌برها، StatCard و StatGrid، Timeline و SideNav. Calendar حالا بازه را با پیش‌نمایش نشان می‌دهد.

## 0.8.0

### Minor Changes

- ارتقای شخصی‌سازی همهٔ کامپوننت‌ها:
  
  - **پایه:** `classNames` برای استایل هر بخش داخلی (Input، Textarea، Checkbox، Switch، Alert، DataTable)، ویژگی‌های `data-variant`/`data-size`/`data-tone`/`data-state`/`data-placement` و ۹۳ متغیر CSS در سطح کامپوننت.
  - **Button:** رندر به‌صورت لینک با `href`، کامپوننت دلخواه با `as` (مثل Link در Next.js)، `shape` (pill/square) و اندازهٔ `xs`.
  - **Input/Textarea:** نمایش و پنهان کردن رمز، `clearable`، `loading`، `showCount`، `optional`، `labelEnd` و ارتفاع خودکار.
  - **Badge:** سبک‌های `solid` و `outline`، آیکون و `onRemove`. **Avatar:** رنگ خودکار ثابت از روی نام.
  - **Card:** سبک‌های `elevated` و `filled`، `padding`، `CardMedia` و `actions` در سربرگ. **Alert:** `layout="banner"` و `size="sm"`.
  - **Tabs:** جهت عمودی و اندازهٔ `sm`. **Dialog:** کشوی کناری و برگهٔ پایین با `placement`. **Tooltip:** جایگاه‌های start و end.
  - **Toast:** شش جایگاه، `max`، به‌روزرسانی با `id` و `toast.promise`؛ با چند Toaster در صفحه، اعلان‌ها دیگر تکراری نمی‌شوند.
  - **DataTable:** راه‌راه، سرستون ثابت، ردیف‌های بارگذاری، کلیک روی ردیف، `footer`، چینش و پنهان شدن ستون در موبایل.
  - **Progress:** نسخهٔ دایره‌ای. **DropdownMenu:** گزینه‌های تیک‌دار. **Switch/Checkbox:** `labelPosition="start"`.

## 0.7.0

### Minor Changes

- ۱۲ کامپوننت جدید: DropdownMenu (الگوی Menu Button با پیمایش کامل کیبورد)، DataTable (مرتب‌سازی الفبای فارسی، انتخاب ردیف‌ها، ستون‌های عددی)، OtpInput (کد تأیید با یک input واقعی و پر شدن خودکار پیامک)، Accordion روی details بومی، Stepper، Pagination با ارقام فارسی، Breadcrumb، Progress و Spinner، Skeleton، EmptyState، Divider و Kbd.

## 0.6.0

### Minor Changes

- فونت قابل‌تعویض: `createTheme` حالا `fontFamily`، `displayFontFamily`، `monoFontFamily`، `textScale` و `fonts` (برای @font-face فونت‌های خودمیزبان، از جمله فونت‌های خریداری‌شده) می‌پذیرد؛ توابع جدید `fontFace` و `fontStack`؛ توکن‌های `--k-font-display` (فونت عنوان‌ها) و `--k-text-scale` (ضریب اندازهٔ متن)؛ و فایل `@kashi-ui/css/kashi.nofont.css` بدون وزیرمتن برای کسانی که فونت دیگری استفاده می‌کنند.

## 0.5.0

### Minor Changes

- کامپوننت‌های جدید: RadioGroup و Radio (با سبک کارت)، Select، Tabs (سه سبک)، Dialog روی dialog بومی، Toast با `toast()`، Tooltip و RelativeTime. ابزار جدید `formatRelative` برای زمان نسبی فارسی.
  
  بازطراحی ظاهری: دکمهٔ اصلی روشن‌تر و زنده‌تر در تم تیره، حاشیهٔ سبک‌تر فیلدها (همچنان با کنتراست ۳:۱)، عمق و خط روشن روی سطوح برجسته در تم تیره، سایه‌های قابل‌دیدن در تم تیره، ارقام هم‌عرض در فیلدهای عددی، hover برای فیلدها و رفع بزرگ‌نمایی ناخواستهٔ iOS هنگام فوکوس روی فیلد. توکن جدید `--k-text-on-error`؛ اگر رنگ متن دکمهٔ قرمز را بازنویسی کرده‌اید، آن را به این توکن منتقل کنید.

## 0.4.0

### Minor Changes

- فیلدهای شماره شبا (IbanInput)، شماره موبایل (MobileInput) و مبلغ با نمایش به حروف (PriceInput). پکیج جدید `@kashi-ui/bank-logos` با لوگوی ۳۱ بانک (CC0، بهینه‌شده) که در فیلدهای کارت و شبا فقط هنگام نیاز بارگذاری می‌شود. ابزارهای جدید: `isValidIban`، `getBankByIban`، `normalizeMobile`، `getMobileOperator`، `numberToWords` و `normalizePersian`.

## 0.3.0

### Minor Changes

- کامپوننت‌های فارسی: انتخاب تاریخ شمسی (DatePicker و Calendar) با پیمایش کامل کیبورد، فیلد کد ملی با اعتبارسنجی رقم کنترل، و فیلد شماره کارت با گروه‌بندی، تشخیص بانک و بررسی Luhn. پکیج جدید `@kashi-ui/persian` برای تبدیل تاریخ، ارقام فارسی و اعتبارسنجی، بدون وابستگی.
