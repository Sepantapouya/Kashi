# @kashi-ui/persian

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

### Minor Changes

- ff9afef: قابلیت‌هایی که هفت کامپوننت پرکاربرد کم داشتند، در React، وب کامپوننت، Vue، Svelte، وردپرس و فیگما (و همهٔ آن‌ها جز اسپلیتر در Flutter):
  
  - **Badge:** `count` و `max` برای شمارنده؛ ۱۲۰ به شکل «۹۹+» نوشته می‌شود.
  - **Avatar:** بدون نام و تصویر، آیکون کاربر (یا `icon` دلخواه) با نام «کاربر» برای صفحه‌خوان. `name` دیگر الزامی نیست.
  - **Card:** `disabled`؛ کم‌رنگ، و لینک و دکمهٔ داخلش نه با ماوس کار می‌کند نه با کیبورد.
  - **Popover:** `defaultOpen`، `offset` (و متغیر `--k-popover-offset`) و `modal`.
  - **SegmentedControl:** `multiple` برای چند انتخاب هم‌زمان روی چک‌باکس بومی.
  - **TreeView:** `checkable` با حالت نیمه‌تیک والد و `checkStrategy`، و `loadChildren` برای بارگذاری زیرشاخه‌ها هنگام باز شدن.
  - **Splitter:** `collapsible`؛ پنل با Enter، دوبار کلیک، کشیدن تا لبه یا منوی دستگیره بسته و باز می‌شود.

## 2.45.1

No changes in this release.

## 2.45.0

No changes in this release.

## 2.44.0

No changes in this release.

## 2.43.0

### Minor Changes

- a46bfc8: کارت بانکی: `iban` شمارهٔ شبا را زیر شمارهٔ کارت نشان می‌دهد؛ روی هر دوازده طرح، در React، وب‌کامپوننت، Vue، Svelte، وردپرس، Flutter و کیت فیگما. پیشنهاد از rasoulian در #96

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
- f6ad4b3: تعطیلات رسمی قمری (تاسوعا، عاشورا، عید فطر، عید قربان، اربعین و بقیه) برای سال‌های ۱۴۰۳ تا ۱۴۰۶ در تقویم، انتخاب تاریخ، برنامه‌ریز، گانت و برگ تقویم. `getIranHolidays(سال)` فهرست کامل تعطیلات یک سال را می‌دهد و `lunar: false` رفتار قبلی را برمی‌گرداند.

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

### Patch Changes

- 86c24bc: جستجوی عمیق باگ در همهٔ لایه‌ها: ورودی خراب، دادهٔ نرسیده، مقدار پیش از اتصال، و باز و بسته شدن پیاپی. برای رفع‌ها آزمون دائمی اضافه شده است.
  
  **React**
  
  - `RichTextEditor` و پریدن به صفحه در `Pagination`: داخل فرم شما فرم تودرتو می‌ساختند و افزودن پیوند یا رفتن به صفحه، فرم صفحه را هم ارسال می‌کرد.
  - دادهٔ نرسیده (`undefined` یا `null`) یا خانهٔ `null` در فهرست، در بیش از چهل کامپوننت (نمودارها، جدول، تقویم، درخت، انتخاب‌ها، کانبان و…) دیگر صفحه را سفید نمی‌کند و فهرست خالی نشان می‌دهد.
  - وضعیت ناشناخته در `PaymentReceipt`، `Result` و `Alert`، فاکتور بدون خریدار، هفتهٔ ناقص `BusinessHours` و رویداد بی‌تاریخ خطا نمی‌دهند؛ `Meter` با سقف صفر «NaN» و «سقف تقریباً پر شده» نشان نمی‌دهد.
  - `Kanban` و `SortableList`: اگر وسط کشیدن صفحه عوض شود، شنونده‌ای نمی‌ماند و `onChange` پس از بسته شدن صدا نمی‌خورد.
  - خانهٔ `null` در زیرفهرست‌ها (کارت‌های `Kanban`، شاخه‌های `TreeView`، `TreeSelect` و `Cascader`، گزینه‌های `FilterBuilder`، منوهای `Menubar`، `TableOfContents` و نشانه‌های `Slider`) کنار گذاشته می‌شود.
  - عدد نامعتبر در `Splitter`، `Countdown`، `Scheduler`، `Meter` و `maxLength` متن «NaN» نمی‌سازد؛ ساعت‌های `Scheduler` در یک شبانه‌روز می‌مانند.
  - نامی که از سرور نرسیده در نمودار، گانت، تقویم رویداد، گالری و `Persona` «undefined» خوانده نمی‌شود.
  
  **وب کامپوننت**
  
  - `kashi-data-table` ردیف `null` را کنار می‌گذارد.
  - مقداری که پیش از اتصال به صفحه داده می‌شود (کاری که Vue و Svelte می‌کنند) در گروه دکمه، چیپ، بازهٔ قیمت، رنگ، زمان‌بندی، پاپ‌اور و تقسیم‌کننده گم نمی‌شود.
  - `kashi-code-block` با `highlight-lines` خیلی بزرگ صفحه را قفل نمی‌کند و `kashi-gantt` با تاریخ `0001-01-01` ده‌ها هزار گره نمی‌سازد.
  - `kashi-meter` با `max="0"` «۰ از ۰» نشان می‌دهد، نه «۰ از ۱۰۰».
  - دادهٔ `null`، تاریخ نامعتبر و عدد نامتناهی در بقیهٔ عناصر خطا نمی‌دهد.
  
  **تابع‌های فارسی**
  
  - `parseTime`: «۱۲ شب» یعنی ۰۰:۰۰، و «۸ شب» و «۲ ظهر» درست خوانده می‌شوند.
  - `fixPersianText`: نشانه‌های فونت آیکون و متن‌های خیلی بلند خراب نمی‌شوند و اجرای دوباره متن را عوض نمی‌کند.
  - `isValidIban`: شبای کپی‌شده با نشانه‌های نامرئی پذیرفته می‌شود.
  - `toXlsx`: جدول دویست هزار ردیفی و نام برگهٔ نامجاز خطا نمی‌دهد.
  - `formatMoney` با `compact` هزارگان را جدا می‌کند: «۱٬۰۰۰ میلیارد ریال».
  - `fixKeyboardLayout`: متنی که با Caps Lock تایپ شده هم درست می‌شود.
  
  **Svelte**: `bind:value` که به `undefined` برگردد، عنصر را پاک می‌کند.

## 2.38.1

### Patch Changes

- 0fc6c28: رفع باگ‌های دور دوم بازبینی:
  
  - `kashi-transfer-list`: اولین کلیک روی فهرست گم می‌شد و Enter بعدی مورد دیگری را منتقل می‌کرد.
  - فوکوس صفحه‌کلید در `BusinessHours`، `Carousel`، `SignaturePad`، `TransferList`، `ImageCropper`، `Scheduler`، `Lightbox`، `DiffViewer` و `PersianTextarea` پس از غیرفعال یا حذف شدن دکمهٔ زده‌شده در همان کامپوننت می‌ماند.
  - `MonthPicker`: کلید جهت‌نما از ماه بیرون از `min` و `max` رد نمی‌شود و فوکوس نمی‌پرد.
  - اعلان‌ها: «دیروز» در روز تغییر ساعت درست است و اعلان بی‌زمان دیگر در «امروز» نمی‌آید.
  - توابع `@kashi-ui/persian` مقدار `null` و `undefined` را مثل متن خالی می‌گیرند و خطا نمی‌دهند.
  
  با «کاهش حرکت»، برگهٔ موبایل دیگر یک فریم با اندازهٔ پنجرهٔ دسکتاپ دیده نمی‌شود.

## 2.38.0

No changes in this release.

## 2.37.2

### Patch Changes

- a8cb0d7: دادهٔ خراب سرور دیگر صفحه را نمی‌اندازد:
  
  - تاریخ `0001-01-01` (مقدار پیش‌فرض ‎.NET) و هر تاریخ بیرون از تقویم شمسی «ندارد» حساب می‌شود؛ پیش‌تر `formatJalali` و همهٔ کامپوننت‌های تاریخ خطا می‌دادند.
  - اعلان با زمان نامعتبر `NotificationCenter` را می‌انداخت؛ حالا ته فهرست و بدون زمان می‌آید. رسید هم «NaN:NaN» نشان نمی‌دهد.
  - مقدار هنوز‌نیامده (`undefined` یا `null`) در `toFaDigits`، `toEnDigits`، `formatJalali`، `formatRelative` و همهٔ اعتبارسنج‌ها خالی حساب می‌شود. `PersianInput kind="payment-id"` بدون `billId` هم دیگر خطا نمی‌دهد.
  - در React، عدد نامعتبر در نمودارها، `Progress`، `Meter` و `Gantt` صفر رسم می‌شود (مثل وب‌کامپوننت‌ها)، و درصد رشد نسبت به صفر در کارت آمار «Infinity٪» نیست.
- 4d7909e: دو باگ عدد:
  
  - مبلغ‌های هزار تریلیون به بالا (مثل بودجه به ریال) در `Money` و `Invoice` خطا می‌داد و در React کل صفحه را می‌انداخت. حالا خود مبلغ نشان داده می‌شود و فقط «به حروف» کنار می‌رود، مثل `PaymentReceipt`.
  - `parseNumber("۱۲/۵")` که در ایران ممیز رایج است ۱۲۵ خوانده می‌شد؛ حالا ۱۲٫۵ است، در فیلد عدد، جدول قابل ویرایش و فیلترساز هم.

## 2.37.1

No changes in this release.

## 2.37.0

No changes in this release.

## 2.36.0

### Minor Changes

- cde9501: جایگزین کشیدن برای کاربر موس و لمس (WCAG 2.5.7): هر چیزی که فقط با کشیدن جابه‌جا می‌شد، حالا با یک کلیک یا لمس روی دستگیره منویی باز می‌کند که همان کار را با دکمه انجام می‌دهد. هم در React و هم در وب کامپوننت‌ها.
  
  - `SortableList` / `kashi-sortable`: یکی بالاتر، یکی پایین‌تر، اول فهرست، آخر فهرست.
  - `Kanban` / `kashi-kanban`: یکی بالاتر، یکی پایین‌تر و «انتقال به ستون …» برای هر ستون دیگر.
  - `Gantt` / `kashi-gantt` ویرایش‌پذیر: یک روز زودتر یا دیرتر، کوتاه‌تر یا بلندتر. اگر با `onTaskClick` ویرایشگر خودتان را باز می‌کنید، `rescheduleMenu={false}` (یا `reschedule-menu="false"`).
  - `ImageCropper` / `kashi-image-cropper`: بالا، پایین، راست، چپ، وسط.
  - `Splitter` / `kashi-splitter`: پنل اول کوچک‌تر یا بزرگ‌تر و اندازهٔ پیش‌فرض.
  
  منو با الگوی استاندارد منو کار می‌کند (کلیدهای جهت، Escape فوکوس را به دستگیره برمی‌گرداند) و همراه دستگیره اسکرول می‌شود. حرکت کمتر از ۴ پیکسل کلیک حساب می‌شود، پس کشیدن مثل قبل کار می‌کند. پیام‌های تازه در `@kashi-ui/persian` به فارسی و انگلیسی آمده‌اند.
  
  رفع باگ: در `SortableList` نسخهٔ React، وقتی مورد در حین کشیدن جایش عوض می‌شد مرورگر pointer capture را پس می‌گرفت و اگر انگشت یا موس جایی غیر از دستگیره رها می‌شد، جابه‌جایی ذخیره نمی‌شد و فهرست در حالت کشیدن می‌ماند.

## 2.35.3

No changes in this release.

## 2.35.2

No changes in this release.

## 2.35.1

No changes in this release.

## 2.35.0

### Minor Changes

- 5f14b84: سازندهٔ فیلتر: مقدار یا فیلد خراب (مثلاً از نشانی صفحه یا سرور) دیگر آن را نمی‌اندازد و بخش سالم فیلتر می‌ماند. در گوشی‌های باریک هم گروه تودرتو از کادر بیرون نمی‌زند و همهٔ عرض را می‌گیرد؛ در عرض خیلی کم فیلد و عملگر زیر هم می‌آیند.
  
  جدول پهن دیگر در گوشی باریک کل صفحه را افقی اسکرول نمی‌کند.
  
  تابع تازهٔ `normalizeFilter` در `@kashi-ui/persian` هر ورودی ناشناخته را به یک فیلتر سالم تبدیل می‌کند؛ پیش از `matchFilter` در سرور به کار می‌آید.

## 2.34.1

No changes in this release.

## 2.34.0

### Minor Changes

- c7d8cc2: ده کامپوننت تعاملی تازه: Toggle و ToggleGroup (دکمهٔ تغییر وضعیت، تک یا چندانتخابی)، Toolbar و Menubar با پیمایش کامل صفحه‌کلید (roving tabindex و الگوهای APG)، HoverCard (کارت شناور با تأخیر و Escape)، Result (صفحهٔ نتیجه: موفق، خطا، ۴۰۴، ۴۰۳، ۵۰۰، «پرداخت موفق» و «پرداخت ناموفق»)، TableOfContents (فهرست مطالب با دنبال کردن اسکرول)، MentionInput (اشاره با @ و جستجوی فارسی)، EmojiPicker (انتخاب اموجی با نام و جستجوی فارسی)، DateTimePicker (تاریخ شمسی و ساعت با هم)، EventCalendar (تقویم رویدادهای ماه و هفتهٔ شمسی) و DiffViewer و JsonViewer. در React و وب‌کامپوننت (`kashi-toggle`، `kashi-toggle-group`، `kashi-toolbar`، `kashi-menubar`، `kashi-hover-card`، `kashi-result`، `kashi-toc`، `kashi-mention-input`، `kashi-emoji-picker`، `kashi-date-time-picker`، `kashi-event-calendar`، `kashi-diff-viewer`، `kashi-json-viewer`)، و از آن‌جا Vue و Svelte. `emojiList`، `searchEmoji`، `diffLines`، `diffHunks` و `diffStats` در @kashi-ui/persian. codemod، `Result` از antd را به Result کاشی تبدیل می‌کند و برای `Mentions` و `Anchor` راهنمای MentionInput و TableOfContents را می‌دهد.

## 2.33.0

### Minor Changes

- 7a7e542: پنج کامپوننت داده‌ای تازه: DescriptionList (فهرست توضیحات)، Cascader (انتخاب سلسله‌مراتبی با بارگذاری تنبل و جستجو)، TreeSelect (انتخاب درختی تک یا چندتایی با سه حالت تیک)، TransferList (فهرست انتقال) و FilterBuilder (سازندهٔ فیلتر با گروه‌های «و/یا»، تاریخ شمسی و مبلغ). در React، وب‌کامپوننت (`kashi-description-list`، `kashi-cascader`، `kashi-tree-select`، `kashi-transfer`، `kashi-filter-builder`)، Vue و Svelte. `matchFilter` و `describeFilter` در @kashi-ui/persian جدول را با مقدار FilterBuilder فیلتر می‌کنند. KashiDescriptionList در Flutter. codemod، `Descriptions` و `Cascader` از antd را خودکار تبدیل می‌کند.

## 2.32.4

### Patch Changes

- 8226680: هر پکیج فهرست وابستگی‌هایش (SBOM) را در دو قالب استاندارد همراه دارد: `sbom.cdx.json` (CycloneDX 1.6) و `sbom.spdx.json` (SPDX 2.3)، داخل پکیج npm (زیر امضای provenance همان پکیج) و پیوست GitHub Release همان نسخه. فقط وابستگی‌های زمان اجرا، با schema رسمی سنجیده و با node_modules واقعی مقایسه‌شده. راهنمای دانلود و بررسی: /docs/security/

## 2.32.3

No changes in this release.

## 2.32.2

No changes in this release.

## 2.32.1

### Patch Changes

- 1feeff9: Fixes from the fifth and sixth review rounds:
  
  - An invalid date no longer crashes the page: `DateTile` renders nothing, `Scheduler` (`date`) and `AppointmentPicker` (`start`) fall back to today, `Calendar` ignores an invalid `min`/`max`, and `Gantt` skips tasks with an invalid start or end instead of drawing «NaN». `getIranHoliday` returns `null` for an invalid date.
  - `isValidCardNumber` rejects 16 repeated digits (`0000 0000 0000 0000` passed the Luhn check). The PHP, Python, Go and Flutter ports match.
  - `formatMoney` returns "" for `NaN` or `Infinity` instead of a lone «تومان», and `numberToWords` gives a clear error for them instead of the internal BigInt one. `PaymentReceipt` (React and element) hides the amount-in-words line instead of crashing on an invalid or out-of-range amount.
  - `Progress` with `max={0}` reads «۰٪» instead of «NaN٪». Slider and price range (React and elements) with `min` equal to `max` no longer draw a «NaN» track, and a value outside the range stays inside the rail.
  - `parseTime` (and so the time fields) understands «بعدازظهر»، «ب.ظ»، «عصر»، pm and «صبح»، «ق.ظ»، am: «۲:۳۰ بعدازظهر» used to become 02:30, twelve hours off. «شب» is ambiguous and is not read.
  - `fixPersianText` writes converted numbers with Persian separators («1,500,000» → «۱٬۵۰۰٬۰۰۰», «2.5» → «۲٫۵») instead of Persian digits with English commas, and turns a comma with no space between Persian words into «، ».
  - Flutter: `formatMoney` and `formatNumber` no longer show «−۰» for small negative amounts, and return '' for NaN or infinity instead of throwing.

## 2.32.0

### Minor Changes

- 12aabe0: Fix twenty-two bugs found in four rounds of code review (one of them a security fix), and add `parseNumber` and `matchRange`.
  
  - **Security:** `sanitizeRichText` on the server (and so `RichTextEditor`'s server HTML) could be tricked into rebuilding a tag it had just removed: `<<img>img src=x onerror=…>` came out as a working `<img onerror>`. Allowed tags are now rebuilt and every other `<` and `>` is escaped.
  - `parseTime` returns `null` for text with no digits. It used to return midnight, so `TimeInput` saved «۰۰:۰۰» for any typo.
  - `toXlsx` with `jalali: false` writes the local date. It used UTC, which moved dates back a day in Iran.
  - `formatMoney` compact moves up a scale after rounding (999,999 is «۱ میلیون», not «۱۰۰۰ هزار») and no longer shows «−۰».
  - `formatNumber` uses the Persian decimal sign «٫», keeps the minus sign and decimals of text input, and returns "" for text without digits.
  - New `parseNumber` reads «−۱٬۲۵۰٫۵» as -1250.5.
  - `invalidRanges` accepts overnight ranges of up to 12 hours (22:00 to 02:00), as `isOpenAt` already did, and returns indexes in numeric order.
  - `formatRelative` says «۱ ساعت» rather than «۶۰ دقیقه», and «۱ سال» rather than «۱۲ ماه».
  - `fromISODate` keeps years below 100.
  - DataTable (React and `<kashi-data-table>`): date columns sort by date, text with numbers sorts naturally («ردیف ۲» before «ردیف ۱۰»), empty cells go last in both directions, and editing a number with «٫» saves a number.
  - NumberInput (React and `<kashi-number-input>`): typing «۱٫۵» gives 1.5 instead of 15, and decimal steps no longer show float noise like 0.30000000000000004.
  - Date components (DatePicker, Calendar, DateRangePicker, RelativeTime) show an empty value for an invalid `Date` instead of crashing the page. `formatJalali` and `formatRelative` return "" for one.
  - OtpInput (React and `<kashi-otp>`): pasting a whole SMS («کد تأیید شما: ۴۸۲۹۱۵») fills the code. The field's length limit used to cut the text before the digits.
  - `fixPersianText` leaves links, emails and Latin codes alone (`example.com/page2` no longer becomes `page۲`), and converts dates and times in one piece («۱۴۰۳/۰۵/۱۲», «۱۲:۳۰»).
  - `toast`: showing a toast again with the same `id` right after closing it no longer makes the new one vanish 200 ms later.
  - Codemod: a path that doesn't exist prints a short message and exits with code 1, instead of a stack trace.
  - FileUpload (React and `<kashi-file-upload>`): `maxFiles` counts accepted files only. A rejected file used to take up a place, so a valid file could be refused as "too many".
  - `pageRange` and `<kashi-pagination>`: a page past the end (after a filter shrinks the list) no longer hides pages behind «…».
  - Select (React and `<kashi-select>`): typing «ته» after «ت» stays on «تهران» instead of jumping to the next match, and a space typed mid-search («سه شنبه») is part of the search instead of choosing the option.
  - Search highlighting (React `highlight`, `<kashi-combobox>`, multi-select and command palette) marked the wrong letters when the option had diacritics or leading spaces: «مُحَمَّد رضا» searched for «رضا» highlighted «َّد». New `matchRange(text, query)` finds the match in the original text.
  - Countdown with an invalid `to` date shows zero instead of «NaN».

## 2.31.0

### Minor Changes

- 2f85b00: حرف `PlateInput` و `kashi-plate-input` حالا با فهرست شبکه‌ای خود کاشی انتخاب می‌شود، نه `<select>` مرورگر که در مک و iOS منوی خاکستری بزرگ خودش را روی پلاک باز می‌کرد. ۲۴ حرف در شش ستون، با نقطهٔ رنگی برای پلاک‌های خاص («ت» زرد، «الف» قرمز، «پ» سبز…) و کیبورد کامل (فلش‌ها به جهت صفحه، Home و End، Enter و Esc). حرف را می‌شود مستقیم هم تایپ کرد: «ب» یا «f» روی صفحه‌کلید انگلیسی، و «ا» یا «آ» برای «الف»؛ Backspace حرف را پاک می‌کند.
  
  `@kashi-ui/persian`: `plateColor`، `plateLetterLabel` و `plateLetterFromKey` تازه‌اند، و پیام‌های `plate.colors` برای نام رنگ هر پلاک.

## 2.30.0

No changes in this release.

## 2.29.0

### Minor Changes

- bfb3472: دو پکیج تازه برای لینت نگارش فارسی و راست‌به‌چپ: `@kashi-ui/eslint-plugin` و `@kashi-ui/stylelint-plugin`. اشتباه‌های رایج پروژه‌های فارسی را همان موقع تایپ نشان می‌دهند و هرجا امن است خودشان درست می‌کنند. برای هر پروژهٔ فارسی کار می‌کنند، چه کاشی داشته باشد چه نه.
  
  - **متن فارسی** در رشته‌ها، template literalها، متن JSX و attributeهای متنی (و قالب Vue و Svelte): «ي/ك» عربی، ارقام لاتین یا عربی کنار متن فارسی (قابل تنظیم)، نیم‌فاصلهٔ جاافتاده یا بی‌جا، فاصلهٔ پیش از «،؛؟!»، «?» و «,» لاتین، کشیده، اعراب اضافه، و نویسه‌های کنترل جهت (LRM/RLM بی‌جا و نویسه‌های override که کد را وارونه نشان می‌دهند).
  - **RTL در CSS**: خاصیت‌ها و مقدارهای فیزیکی (حتی `padding: 1px 2px 3px 4px` و `border-radius` نامتقارن)، `translateX`، و `direction: rtl` در CSS به‌جای attribute `dir`. اصلاح خودکار ظاهر فعلی را در جهت اصلی پروژه نگه می‌دارد (`margin-left` در پروژهٔ راست‌به‌چپ ← `margin-inline-end`).
  - **RTL در JSX**: `<html>` بی `dir` یا `lang`، style درون‌خطی فیزیکی، کلاس‌های فیزیکی Tailwind (`ml-4`، `left-0`، `text-right`… با تشخیص نسخهٔ Tailwind، از جمله `inset-s-*` در ۴٫۲ به بعد)، و آیکون فلش و شورونی که با جهت صفحه قرینه نمی‌شود.
  - **پیکربندی `kashi`** (اختیاری): `var(--k-…)` با نام اشتباه، رنگ و اندازهٔ ثابتی که توکن کاشی دارد، و regexهای دستی کد ملی، موبایل، کارت و شبا به‌جای `@kashi-ui/persian`. فهرست توکن‌ها هنگام build از خود کاشی ساخته می‌شود و با هر توکن تازه به‌روز است.
  - پیکربندی‌های آماده: `recommended`، `react`، `strict` و `kashi` برای ESLint 9 و 10 (flat config)؛ `config`، `strict` و `kashi` برای Stylelint 16 تا 18. پیام‌ها فارسی، انگلیسی یا هر دو.
  - `@kashi-ui/persian`: تابع‌های تازهٔ `lintPersianText`، `hasPersianText`، `findBidiControls`، `logicalProperty`، `logicalValue` و `logicalTailwindClass`؛ رفتار تابع‌های قبلی تغییری نکرده است.
  - خود کاشی هم با همین قانون‌ها لینت می‌شود و چند اشکال واقعی درست شد: عقربهٔ ساعت TimePicker در راست‌به‌چپ ۱px کج می‌نشست، `padding` نامتقارن Stat در چپ‌به‌راست برعکس بود، و جستجوی Select و SearchSuggest حالا اعراب و «ة» را هم یکسان می‌کند.

## 2.28.0

### Minor Changes

- 729ce7e: کاشی برای shadcn/ui: رجیستری تازه‌ای در `/r/shadcn/` با کامپوننت‌های فارسی که روی `Input`، `Button` و `Popover` خود shadcn ساخته شده‌اند و با تم پروژه یکی‌اند؛ برای پروژه‌هایی که با shadcn ساخته شده‌اند و فقط بخش فارسی را می‌خواهند.
  
  - `national-id-input`، `mobile-input`، `card-number-input` و `iban-input`: ارقام فارسی، عربی و لاتین، جداکنندهٔ خودکار با نشانگر ثابت، اعتبارسنجی و نام بانک یا اپراتور.
  - `postal-code-input`: کد پستی ۱۰ رقمی.
  - `price-input`: مبلغ با جداکنندهٔ هزارگان، تومان یا ریال و مبلغ به حروف.
  - `bill-input`: شناسهٔ قبض و پرداخت با نوع قبض و مبلغ.
  - `plate-input`: پلاک خودرو با رفتن خودکار به بخش بعد.
  - `jalali-calendar`، `jalali-date-picker` و `jalali-date-range-picker`: تقویم شمسی با ظاهر Calendar خود shadcn، تعطیلات رسمی، کلیدهای جهت راست‌به‌چپ و میان‌برهای بازه (این ماه، فصل قبل، سال مالی…).
  - یک فایل در پروژه‌های Radix، Base UI و UI SDK و با حالت `--rtl` خود shadcn کار می‌کند؛ تست مصرف‌کننده هر سه را پیش از انتشار نصب و بیلد می‌کند.
  - منطق فارسی همان `@kashi-ui/persian` است.
  
  <!-- featured: /docs/installation/#رجیستری-shadcn | کاشی برای shadcn/ui | کد ملی، شماره کارت، شبا، قبض، مبلغ، پلاک و تقویم شمسی روی Input و Popover خود shadcn | sheet -->

## 2.27.0

No changes in this release.

## 2.26.0

### Minor Changes

- 44a4237: هر کامپوننت React فقط متن‌های داخلی خودش را در بسته دارد. پیش‌تر همهٔ متن‌های فارسی ۱۱۵ کامپوننت (حدود ۷ کیلوبایت gzip) در هر کامپوننت بود و هر کامپوننت تازه بقیه را سنگین‌تر می‌کرد؛ حالا هستهٔ مشترک ۰٫۶ کیلوبایت است و جمع حجم جدای کامپوننت‌ها از حدود ۱۰۶۱ به ۳۸۷ کیلوبایت رسید.
  
  - `@kashi-ui/persian`: هر بخش متن فارسی export جدا دارد (`faTable`، `faCommon`، `faGantt`، …). `faMessages`، `enMessages` و `getMessages` مثل قبل‌اند.
  - `@kashi-ui/react`: `useMessages(namespaces)` و `useKashiLocale()` تازه‌اند و کامپوننت‌ها از آن‌ها استفاده می‌کنند. با `KashiProvider` (انگلیسی یا متن‌های عوض‌شده) رفتار همان است. `useKashi()` بدون تغییر کار می‌کند. `formatBytes` پارامتر اختیاری سوم `units` گرفت.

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

No changes in this release.

## 2.21.0

No changes in this release.

## 2.20.0

No changes in this release.

## 2.19.0

No changes in this release.

## 2.18.0

### Minor Changes

- 187774e: کامپوننت تازهٔ `TimePicker` کنار دیت‌پیکر شمسی: فیلد ساعت با دکمه‌ای که صفحهٔ ساعت عقربه‌ای ۲۴ساعته را باز می‌کند (اول ساعت، بعد دقیقه، بعد «تأیید»)، با `min`/`max`، گام دقیقه و دکمهٔ «اکنون». خودِ صفحهٔ ساعت هم جدا با نام `TimeClock` در دسترس است. با ماوس، لمس و کیبورد کار می‌کند و برای صفحه‌خوان یک `slider` با متن کامل ساعت است. پیشنهاد از MrArvand در #28.

## 2.17.0

No changes in this release.

## 2.16.0

### Minor Changes

- 80b4741: کامپوننت‌های تازه: گفتگو و دستیار هوش مصنوعی (`ChatThread`، `ChatMessage`، `TypingIndicator`، `ChatComposer` با پیوست و دکمهٔ توقف، `StreamingText` کلمه‌به‌کلمه و `CodeBlock`)، `SortableList` و `Kanban` کشیدنی با ماوس، لمس و کیبورد، `Gallery` و `Lightbox`، `RichTextEditor` فارسی با نیم‌فاصله و پاک‌سازی HTML، `NotificationCenter`، `QRCode` بدون وابستگی و `Scheduler` هفتگی شمسی. فارسی: `BusinessHours` و `WeekdayPicker` برای ساعت کاری، و سه نوع تازهٔ `PersianInput`: شناسهٔ صیادی چک (`sayad`)، کد اقتصادی (`economic-code`) و شمارهٔ مالیاتی فاکتور مودیان (`tax-id`)، با وب کامپوننت‌های `<kashi-sayad>`، `<kashi-economic-code>` و `<kashi-tax-id>`. ابزارهای تازهٔ `@kashi-ui/persian`: `isValidSayad`، `isValidEconomicCode`، `isValidTaxId`، `isOpenAt` و `summarizeHours`.

## 2.15.1

No changes in this release.

## 2.15.0

No changes in this release.

## 2.14.0

No changes in this release.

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

### Minor Changes

- 365ebb0: کامپوننت‌های تازه: `Drawer` (کشوی کناری در سه اندازه)، `BottomSheet` (برگهٔ پایین با دستگیره، ارتفاع‌های ایست و کشیدن برای بستن)، `Navbar` (با مدل‌های خط، قرص، وسط‌چین، شناور و شفاف و منوی کشو در گوشی) و هوک `useForm` با قاعده‌های آمادهٔ `rules` برای کد ملی، موبایل، شبا، کارت، کد پستی و پیام‌های فارسی و انگلیسی. `EmptyState` شش حالت آماده (`preset`)، اندازه و قاب خط‌چین گرفت و `DataTable` با `virtual` ده‌ها هزار ردیف را روان نشان می‌دهد. همهٔ پنجره‌ها حالا با انیمیشن خروج بسته می‌شوند و کشوی `placement="start"` درست در سمت شروع باز می‌شود.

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

### Minor Changes

- 31b0ded: حالت‌های مشترک کامپوننت‌ها: فقط‌خواندنی (`readOnly`) برای Select، Combobox، MultiSelect، TagInput، Checkbox، Switch، RadioGroup، SegmentedControl، ChipGroup و SwatchGroup؛ بارگذاری و فهرست خالی (`loading`، `emptyMessage`) برای Select، MultiSelect، SearchSuggest و همهٔ نمودارها؛ `loading` برای StatCard. ظاهر مشترک در `states.css` و پیام‌های تازهٔ `common.noOptions` و `common.noData`. راهنما: /docs/states/

## 2.2.0

No changes in this release.

## 2.1.0

No changes in this release.

## 2.0.0

### Minor Changes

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

### Minor Changes

- 5176ef2: رفع مشکل‌ها و بهبودهایی که هنگام ساخت فروشگاه اسکیل‌ها روی کاشی پیدا شد:
  
  - **SideNav** دیگر از ظرفش پهن‌تر نمی‌شود: `--k-sidenav-width` (پیش‌فرض ۱۷rem) با `max-inline-size: 100%`؛ در ستون ۲۵۰ پیکسلی نشان مورد بریده نمی‌شود.
  - **Tooltip** (و `<kashi-tooltip>`) در لایهٔ بالایی مرورگر (Popover API) نمایش داده می‌شود؛ `overflow: hidden` والدها آن را نمی‌برد و اگر سمت خواسته‌شده جا نداشته باشد، به سمت مقابل می‌رود. کیبورد، hover و ARIA مثل قبل‌اند.
  - **پایهٔ CSS**: `button`، `input`، `select` و `textarea` فونت را از صفحه می‌گیرند (`font: inherit`)؛ دکمهٔ سادهٔ بدون کلاس دیگر فونت سیستم ندارد.
  - **متن‌ها**: راهنمای منوی راست‌کلیک به‌جای فعل «کلیک» کار را نام می‌برد (دکمهٔ راست ماوس، نگه‌داشتن انگشت) و ارقام لاتین کنار متن فارسی ندارد. منوی راست‌کلیک (React و `<kashi-context-menu>`) حالا با نگه‌داشتن انگشت روی صفحهٔ لمسی هم باز می‌شود.
  - **جدا کردن متن چپ‌به‌راست**: `unicode-bidi: isolate` برای کلید (kbd)، میان‌بر منو، نام و پسوند فایل و نوار رنگ‌مایه؛ نشانه‌گذاری متن فارسی اطرافشان دیگر جابه‌جا نمی‌شود.
  - **SegmentedControl** با چهار گزینه یا بیشتر در صفحهٔ ۳۷۵ پیکسلی خودش افقی اسکرول می‌خورد (بدون نوار اسکرول پیدا)؛ صفحه پهن نمی‌شود.
  - **Carousel** (و `<kashi-carousel>`): `effect="fade"` محو شدن با opacity برای عکس‌های بزرگ، `thumbnails` (در وب کامپوننت `data-thumb`)، `autoplay` با نوار پیشرفت و دکمهٔ توقف که با hover، فوکوس و پنهان شدن زبانه مکث می‌کند، `lightbox` نمای بزرگ تمام‌صفحه با Esc و کلیدهای جهت، و کشیدن انگشت.
  - **FileUpload** (و `<kashi-file-upload>`): با `name` فایل‌های پذیرفته‌شده در یک `<input type="file">` واقعی می‌مانند و با فرم معمولی، FormData و Server Action ارسال می‌شوند؛ `required`، پیش‌نمایش تصویر و `resizeImages` (در وب کامپوننت `max-dimension` و `quality`) برای کوچک کردن عکس‌های بزرگ در مرورگر پیش از ارسال. پیام‌های تازه در فارسی و انگلیسی.
  - **Input** (و `<kashi-input>`): `variant="code"` برای کد تخفیف، کلید لایسنس و شناسه؛ متن تایپ‌شده تک‌فاصله، چپ‌به‌راست و جدا از متن فارسی، ولی placeholder با فونت فارسی.
  - **Radio** در `variant="cards"`: `badge` (مثل «پیشنهادی») و `meta` (قیمت) و حالت انتخاب‌شدهٔ پررنگ‌تر با حلقهٔ فوکوس.
  - **مستندات**: هشدار دربارهٔ تبدیل سه‌بعدی روی عکس‌های بزرگ در Safari و iOS در صفحه‌ها و راهنمای کارت و کاروسل.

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

### Minor Changes

- 8d092fb: Iranian address form. `AddressForm` puts province, a city from that province, street, plaque, unit and a validated 10-digit postal code in one fieldset, with an optional Iran map for picking the province and `name` support for plain HTML forms (`shipping[province]` …). `CitySelect` searches 1,278 cities from Wikidata (CC0), fills the province when a city is picked first, ignores spaces and half-spaces in search, and accepts a city that is not in the list. `@kashi-ui/persian` adds `CITIES`, `getCities`, `getCityProvinces`, `formatAddress` and the `IranAddress` type. Fields no longer overflow narrow grid columns.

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

### Minor Changes

- کامپوننت‌های فارسی تازه: PersianInput (یک فیلد برای کد ملی، شبا، کارت، مبلغ، کد پستی، موبایل، تلفن، ساعت، پلاک و متن با `kind`)، LegalIdInput (شناسهٔ ملی شرکت با رقم کنترل)، KeyboardFixInput (پیشنهاد «سلام» برای «sghl»)، PersianTextarea (ویرایش نگارشی: «ي/ك» عربی، نیم‌فاصله، علامت‌ها و ارقام)، Money (تومان و ریال، حالت خلاصه و مبلغ به حروف برای صفحه‌خوان)، BankCard (کارت بانکی با رنگ و لوگوی بانک)، PaymentReceipt (رسید پرداخت) و DateTile (برگ تقویم شمسی با مناسبت). ابزارهای تازه در `@kashi-ui/persian`: `isValidLegalId`، `fixKeyboardLayout`، `looksLikeWrongLayout`، `fixPersianText`، `formatMoney`، `rialToToman` و `tomanToRial`.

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

No changes in this release.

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

No changes in this release.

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
