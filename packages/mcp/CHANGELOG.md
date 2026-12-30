# @kashi-ui/mcp

## 2.46.3

### Patch Changes

- 0a3633f: قاب‌های ظاهری صفحه‌های تازهٔ شروع در متن مستندات سرور MCP و llms.txt نمی‌آیند.
- @kashi-ui/icons@2.46.3
  - @kashi-ui/persian@2.46.3
  - @kashi-ui/tokens@2.46.3

## 2.46.2

### Patch Changes

- @kashi-ui/icons@2.46.2
  - @kashi-ui/persian@2.46.2
  - @kashi-ui/tokens@2.46.2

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
  - @kashi-ui/tokens@2.46.1
  - @kashi-ui/icons@2.46.1

## 2.46.0

### Patch Changes

- Updated dependencies [ff9afef]
  - @kashi-ui/persian@2.46.0
  - @kashi-ui/icons@2.46.0
  - @kashi-ui/tokens@2.46.0

## 2.45.1

### Patch Changes

- @kashi-ui/icons@2.45.1
  - @kashi-ui/persian@2.45.1
  - @kashi-ui/tokens@2.45.1

## 2.45.0

### Patch Changes

- @kashi-ui/icons@2.45.0
  - @kashi-ui/persian@2.45.0
  - @kashi-ui/tokens@2.45.0

## 2.44.0

### Patch Changes

- @kashi-ui/icons@2.44.0
  - @kashi-ui/persian@2.44.0
  - @kashi-ui/tokens@2.44.0

## 2.43.0

### Patch Changes

- Updated dependencies [a46bfc8]
  - @kashi-ui/persian@2.43.0
  - @kashi-ui/icons@2.43.0
  - @kashi-ui/tokens@2.43.0

## 2.42.0

### Patch Changes

- @kashi-ui/icons@2.42.0
  - @kashi-ui/persian@2.42.0
  - @kashi-ui/tokens@2.42.0

## 2.41.1

### Patch Changes

- @kashi-ui/icons@2.41.1
  - @kashi-ui/persian@2.41.1
  - @kashi-ui/tokens@2.41.1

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

### Patch Changes

- Updated dependencies [ccbd6a4]
  - @kashi-ui/persian@2.41.0
  - @kashi-ui/tokens@2.41.0
  - @kashi-ui/icons@2.41.0

## 2.40.0

### Patch Changes

- Updated dependencies [4a934d2]
- Updated dependencies [f6ad4b3]
  - @kashi-ui/persian@2.40.0
  - @kashi-ui/tokens@2.40.0
  - @kashi-ui/icons@2.40.0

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
- Updated dependencies [86c24bc]
- Updated dependencies [ba4c2b6]
  - @kashi-ui/persian@2.39.0
  - @kashi-ui/tokens@2.39.0
  - @kashi-ui/icons@2.39.0

## 2.38.1

### Patch Changes

- Updated dependencies [0fc6c28]
  - @kashi-ui/persian@2.38.1
  - @kashi-ui/icons@2.38.1
  - @kashi-ui/tokens@2.38.1

## 2.38.0

### Patch Changes

- @kashi-ui/icons@2.38.0
  - @kashi-ui/persian@2.38.0
  - @kashi-ui/tokens@2.38.0

## 2.37.2

### Patch Changes

- 6257ab6: - `kashi-event-calendar`: زمان سرور با منطقهٔ زمانی (`2026-11-07T09:00:00Z`) به ساعت کاربر نشان داده می‌شود؛ پیش‌تر `Z` نادیده گرفته می‌شد و در ایران سه ساعت و نیم اختلاف داشت.
  - تاریخ بدون ساعت (`2026-03-21`) در وب‌کامپوننت‌ها و ابزار `to_jalali` در MCP همان روز است، در هر منطقهٔ زمانی.
  - MCP: «۱٫۵» و «۱۲/۵» خوانده می‌شود، و متن بدون عدد پیام خطای روشن می‌گیرد.
- Updated dependencies [a8cb0d7]
- Updated dependencies [4d7909e]
  - @kashi-ui/persian@2.37.2
  - @kashi-ui/icons@2.37.2
  - @kashi-ui/tokens@2.37.2

## 2.37.1

### Patch Changes

- @kashi-ui/icons@2.37.1
  - @kashi-ui/persian@2.37.1
  - @kashi-ui/tokens@2.37.1

## 2.37.0

### Patch Changes

- @kashi-ui/icons@2.37.0
  - @kashi-ui/persian@2.37.0
  - @kashi-ui/tokens@2.37.0

## 2.36.0

### Patch Changes

- Updated dependencies [cde9501]
  - @kashi-ui/persian@2.36.0
  - @kashi-ui/icons@2.36.0
  - @kashi-ui/tokens@2.36.0

## 2.35.3

### Patch Changes

- @kashi-ui/icons@2.35.3
  - @kashi-ui/persian@2.35.3
  - @kashi-ui/tokens@2.35.3

## 2.35.2

### Patch Changes

- @kashi-ui/icons@2.35.2
  - @kashi-ui/persian@2.35.2
  - @kashi-ui/tokens@2.35.2

## 2.35.1

### Patch Changes

- @kashi-ui/icons@2.35.1
  - @kashi-ui/persian@2.35.1
  - @kashi-ui/tokens@2.35.1

## 2.35.0

### Patch Changes

- Updated dependencies [5f14b84]
  - @kashi-ui/persian@2.35.0
  - @kashi-ui/icons@2.35.0
  - @kashi-ui/tokens@2.35.0

## 2.34.1

### Patch Changes

- @kashi-ui/icons@2.34.1
  - @kashi-ui/persian@2.34.1
  - @kashi-ui/tokens@2.34.1

## 2.34.0

### Patch Changes

- Updated dependencies [c7d8cc2]
  - @kashi-ui/persian@2.34.0
  - @kashi-ui/tokens@2.34.0
  - @kashi-ui/icons@2.34.0

## 2.33.0

### Patch Changes

- Updated dependencies [7a7e542]
  - @kashi-ui/persian@2.33.0
  - @kashi-ui/icons@2.33.0
  - @kashi-ui/tokens@2.33.0

## 2.32.4

### Patch Changes

- 8226680: هر پکیج فهرست وابستگی‌هایش (SBOM) را در دو قالب استاندارد همراه دارد: `sbom.cdx.json` (CycloneDX 1.6) و `sbom.spdx.json` (SPDX 2.3)، داخل پکیج npm (زیر امضای provenance همان پکیج) و پیوست GitHub Release همان نسخه. فقط وابستگی‌های زمان اجرا، با schema رسمی سنجیده و با node_modules واقعی مقایسه‌شده. راهنمای دانلود و بررسی: /docs/security/
- Updated dependencies [8226680]
  - @kashi-ui/tokens@2.32.4
  - @kashi-ui/persian@2.32.4
  - @kashi-ui/icons@2.32.4

## 2.32.3

### Patch Changes

- @kashi-ui/icons@2.32.3
  - @kashi-ui/persian@2.32.3
  - @kashi-ui/tokens@2.32.3

## 2.32.2

### Patch Changes

- @kashi-ui/icons@2.32.2
  - @kashi-ui/persian@2.32.2
  - @kashi-ui/tokens@2.32.2

## 2.32.1

### Patch Changes

- Updated dependencies [1feeff9]
  - @kashi-ui/persian@2.32.1
  - @kashi-ui/icons@2.32.1
  - @kashi-ui/tokens@2.32.1

## 2.32.0

### Patch Changes

- Updated dependencies [12aabe0]
  - @kashi-ui/persian@2.32.0
  - @kashi-ui/icons@2.32.0
  - @kashi-ui/tokens@2.32.0

## 2.31.0

### Patch Changes

- Updated dependencies [2f85b00]
  - @kashi-ui/persian@2.31.0
  - @kashi-ui/icons@2.31.0
  - @kashi-ui/tokens@2.31.0

## 2.30.0

### Patch Changes

- @kashi-ui/icons@2.30.0
  - @kashi-ui/persian@2.30.0
  - @kashi-ui/tokens@2.30.0

## 2.29.0

### Patch Changes

- Updated dependencies [bfb3472]
  - @kashi-ui/persian@2.29.0
  - @kashi-ui/icons@2.29.0
  - @kashi-ui/tokens@2.29.0

## 2.28.0

### Patch Changes

- Updated dependencies [729ce7e]
  - @kashi-ui/persian@2.28.0
  - @kashi-ui/icons@2.28.0
  - @kashi-ui/tokens@2.28.0

## 2.27.0

### Patch Changes

- @kashi-ui/icons@2.27.0
  - @kashi-ui/persian@2.27.0
  - @kashi-ui/tokens@2.27.0

## 2.26.0

### Patch Changes

- Updated dependencies [44a4237]
  - @kashi-ui/persian@2.26.0
  - @kashi-ui/icons@2.26.0
  - @kashi-ui/tokens@2.26.0

## 2.25.0

### Patch Changes

- Updated dependencies [751dbfe]
  - @kashi-ui/persian@2.25.0
  - @kashi-ui/tokens@2.25.0
  - @kashi-ui/icons@2.25.0

## 2.24.1

### Patch Changes

- @kashi-ui/icons@2.24.1
  - @kashi-ui/persian@2.24.1
  - @kashi-ui/tokens@2.24.1

## 2.24.0

### Patch Changes

- @kashi-ui/icons@2.24.0
  - @kashi-ui/persian@2.24.0
  - @kashi-ui/tokens@2.24.0

## 2.23.0

### Patch Changes

- @kashi-ui/icons@2.23.0
  - @kashi-ui/persian@2.23.0
  - @kashi-ui/tokens@2.23.0

## 2.22.0

### Patch Changes

- Updated dependencies [952f222]
  - @kashi-ui/tokens@2.22.0
  - @kashi-ui/icons@2.22.0
  - @kashi-ui/persian@2.22.0

## 2.21.0

### Patch Changes

- Updated dependencies [b24e9ac]
  - @kashi-ui/tokens@2.21.0
  - @kashi-ui/icons@2.21.0
  - @kashi-ui/persian@2.21.0

## 2.20.0

### Patch Changes

- Updated dependencies [cdf3e75]
  - @kashi-ui/tokens@2.20.0
  - @kashi-ui/icons@2.20.0
  - @kashi-ui/persian@2.20.0

## 2.19.0

### Patch Changes

- @kashi-ui/icons@2.19.0
  - @kashi-ui/persian@2.19.0
  - @kashi-ui/tokens@2.19.0

## 2.18.0

### Patch Changes

- Updated dependencies [bf9eb7c]
- Updated dependencies [187774e]
  - @kashi-ui/icons@2.18.0
  - @kashi-ui/persian@2.18.0
  - @kashi-ui/tokens@2.18.0

## 2.17.0

### Patch Changes

- Updated dependencies [ae0827d]
  - @kashi-ui/tokens@2.17.0
  - @kashi-ui/icons@2.17.0
  - @kashi-ui/persian@2.17.0

## 2.16.0

### Patch Changes

- 80b4741: کامپوننت‌های تازه: گفتگو و دستیار هوش مصنوعی (`ChatThread`، `ChatMessage`، `TypingIndicator`، `ChatComposer` با پیوست و دکمهٔ توقف، `StreamingText` کلمه‌به‌کلمه و `CodeBlock`)، `SortableList` و `Kanban` کشیدنی با ماوس، لمس و کیبورد، `Gallery` و `Lightbox`، `RichTextEditor` فارسی با نیم‌فاصله و پاک‌سازی HTML، `NotificationCenter`، `QRCode` بدون وابستگی و `Scheduler` هفتگی شمسی. فارسی: `BusinessHours` و `WeekdayPicker` برای ساعت کاری، و سه نوع تازهٔ `PersianInput`: شناسهٔ صیادی چک (`sayad`)، کد اقتصادی (`economic-code`) و شمارهٔ مالیاتی فاکتور مودیان (`tax-id`)، با وب کامپوننت‌های `<kashi-sayad>`، `<kashi-economic-code>` و `<kashi-tax-id>`. ابزارهای تازهٔ `@kashi-ui/persian`: `isValidSayad`، `isValidEconomicCode`، `isValidTaxId`، `isOpenAt` و `summarizeHours`.
- Updated dependencies [80b4741]
  - @kashi-ui/persian@2.16.0
  - @kashi-ui/icons@2.16.0
  - @kashi-ui/tokens@2.16.0

## 2.15.1

### Patch Changes

- Updated dependencies [a2ace79]
  - @kashi-ui/icons@2.15.1
  - @kashi-ui/persian@2.15.1
  - @kashi-ui/tokens@2.15.1

## 2.15.0

### Patch Changes

- Updated dependencies [b7aa03c]
  - @kashi-ui/icons@2.15.0
  - @kashi-ui/persian@2.15.0
  - @kashi-ui/tokens@2.15.0

## 2.14.0

### Patch Changes

- 68350a2: پایه‌های کیفیت: حالت کنتراست بالا با متن AAA (خودکار با `prefers-contrast: more` یا `data-contrast="more"`)، پالت داده‌نمایی در توکن‌ها (۸ رنگ دسته‌ای، طیف ترتیبی و واگرا، `chartColor`)، توکن‌های `breakpoint` و لایهٔ `raised`، خروجی استاندارد W3C DTCG برای فیگما و Style Dictionary، و پکیج تازهٔ `@kashi-ui/codemod` برای مهاجرت خودکار. تست خودکار axe و صفحه‌کلید در CI. رفع: ناحیهٔ لمس نقطه‌های Carousel و ورودی Slider و PriceRange به ۲۴ پیکسل رسید؛ Navbar در ظرف باریک بر اساس عرض خودش به منو می‌رود و پیوندها دیگر روی دکمه‌ها نمی‌افتند؛ ناحیهٔ اسکرول ActivityHeatmap با صفحه‌کلید در دسترس است؛ حالت‌های انتخاب و فوکوس چند کامپوننت در حالت رنگ اجباری ویندوز دیده می‌شوند.
- Updated dependencies [68350a2]
- Updated dependencies [55db478]
  - @kashi-ui/tokens@2.14.0
  - @kashi-ui/icons@2.14.0
  - @kashi-ui/persian@2.14.0

## 2.13.0

### Patch Changes

- Updated dependencies [43dfca3]
  - @kashi-ui/icons@2.13.0
  - @kashi-ui/persian@2.13.0
  - @kashi-ui/tokens@2.13.0

## 2.12.0

### Minor Changes

- c59a15a: ۳۶۵ آیکون اختصاصی در شش سبک اضافه شد. کاتالوگ آیکون‌های کاشی حالا ۱۴٬۰۰۰ طرح دارد.
- f087fa2: ۶۳۵ آیکون اختصاصی به کاشی اضافه شد. طرح‌ها روی شبکهٔ ۲۰×۲۰ با خط مرجع ۱٫۵ و در شش سبک عرضه می‌شوند. فهرست سایت و پلاگین‌های فیگما ۱۳٬۶۳۵ آیکون دارند.

### Patch Changes

- Updated dependencies [c59a15a]
- Updated dependencies [f087fa2]
  - @kashi-ui/icons@2.12.0
  - @kashi-ui/persian@2.12.0
  - @kashi-ui/tokens@2.12.0

## 2.11.1

### Patch Changes

- Updated dependencies
- Updated dependencies [0493c81]
  - @kashi-ui/icons@2.11.1
  - @kashi-ui/persian@2.11.1
  - @kashi-ui/tokens@2.11.1

## 2.11.0

### Patch Changes

- 7dc61b2: Add 1,000 curated icon drawings and functional variants adapted from IconPark, Hugeicons, Tabler and Iconoir. The catalog reaches 13,000 icons across six styles with Persian titles and search terms. Keep all existing SVG import paths while packing byte-identical variants only once.
- Updated dependencies [7dc61b2]
  - @kashi-ui/icons@2.11.0
  - @kashi-ui/persian@2.11.0
  - @kashi-ui/tokens@2.11.0

## 2.10.0

### Patch Changes

- 8c8f807: Add 1000 reviewed general icon drawings: 801 adapted from Hugeicons and 199 geographic silhouettes from Natural Earth, reaching 12000 canonical icons while preserving all published names and aliases. Exclude near-identical prospective drawings, retain structurally distinct variants, include Persian search metadata and source licenses, and update the documentation and Figma catalogs. Fix filled-detail cutouts in bold icons on light and dark backgrounds.
- Updated dependencies [8c8f807]
- Updated dependencies [a20681b]
  - @kashi-ui/icons@2.10.0
  - @kashi-ui/persian@2.10.0
  - @kashi-ui/tokens@2.10.0

## 2.9.0

### Patch Changes

- 66ddd95: Add 800 curated general-purpose icon drawings adapted from Tabler and Iconoir, reaching 11,000 canonical icons without removing existing names. Include 739 base drawings and 61 functional actions, Persian titles and search terms, source manifests and MIT notices. Add hardware, interiors and CAD browsing categories, update documentation counts and both Figma catalogs, and preserve the Vazirmatn letter and numeral improvements.
- Updated dependencies [66ddd95]
  - @kashi-ui/icons@2.9.0
  - @kashi-ui/persian@2.9.0
  - @kashi-ui/tokens@2.9.0

## 2.8.1

### Patch Changes

- Updated dependencies [6064f15]
  - @kashi-ui/icons@2.8.1
  - @kashi-ui/persian@2.8.1
  - @kashi-ui/tokens@2.8.1

## 2.8.0

### Patch Changes

- Updated dependencies [365ebb0]
  - @kashi-ui/persian@2.8.0
  - @kashi-ui/icons@2.8.0
  - @kashi-ui/tokens@2.8.0

## 2.7.0

### Patch Changes

- Updated dependencies [b93d527]
- Updated dependencies
  - @kashi-ui/icons@2.7.0
  - @kashi-ui/persian@2.7.0
  - @kashi-ui/tokens@2.7.0

## 2.6.0

### Patch Changes

- Updated dependencies [482f903]
  - @kashi-ui/icons@2.6.0
  - @kashi-ui/persian@2.6.0
  - @kashi-ui/tokens@2.6.0

## 2.5.0

### Patch Changes

- Updated dependencies
  - @kashi-ui/icons@2.5.0
  - @kashi-ui/persian@2.5.0
  - @kashi-ui/tokens@2.5.0

## 2.4.1

### Patch Changes

- Updated dependencies [f0ddf11]
  - @kashi-ui/icons@2.4.1
  - @kashi-ui/persian@2.4.1
  - @kashi-ui/tokens@2.4.1

## 2.4.0

### Patch Changes

- Updated dependencies [e7c7793]
- Updated dependencies
- Updated dependencies [b3994c3]
- Updated dependencies [8a07d56]
  - @kashi-ui/icons@2.4.0
  - @kashi-ui/persian@2.4.0
  - @kashi-ui/tokens@2.4.0

## 2.3.0

### Patch Changes

- Updated dependencies [31b0ded]
  - @kashi-ui/persian@2.3.0
  - @kashi-ui/icons@2.3.0
  - @kashi-ui/tokens@2.3.0

## 2.2.0

### Patch Changes

- Updated dependencies [81f644a]
  - @kashi-ui/icons@2.2.0
  - @kashi-ui/persian@2.2.0
  - @kashi-ui/tokens@2.2.0

## 2.1.0

### Patch Changes

- Updated dependencies [89faf6d]
  - @kashi-ui/icons@2.1.0
  - @kashi-ui/persian@2.1.0
  - @kashi-ui/tokens@2.1.0

## 2.0.0

### Patch Changes

- Updated dependencies [99a712f]
  - @kashi-ui/tokens@2.0.0
  - @kashi-ui/icons@2.0.0
  - @kashi-ui/persian@2.0.0

## 1.8.0

### Patch Changes

- Updated dependencies [5a17f10]
  - @kashi-ui/icons@1.8.0
  - @kashi-ui/persian@1.8.0
  - @kashi-ui/tokens@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies [cc050a5]
  - @kashi-ui/icons@1.7.0
  - @kashi-ui/persian@1.7.0
  - @kashi-ui/tokens@1.7.0

## 1.6.0

### Patch Changes

- Updated dependencies [5176ef2]
  - @kashi-ui/persian@1.6.0
  - @kashi-ui/icons@1.6.0
  - @kashi-ui/tokens@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies [f4906b4]
- Updated dependencies [2f91379]
  - @kashi-ui/icons@1.5.0
  - @kashi-ui/persian@1.5.0
  - @kashi-ui/tokens@1.5.0

## 1.4.0

### Patch Changes

- Updated dependencies [3ced8a3]
  - @kashi-ui/icons@1.4.0
  - @kashi-ui/persian@1.4.0
  - @kashi-ui/tokens@1.4.0

## 1.3.0

### Patch Changes

- Updated dependencies [58c44fa]
  - @kashi-ui/icons@1.3.0
  - @kashi-ui/persian@1.3.0
  - @kashi-ui/tokens@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies [94d7b1e]
  - @kashi-ui/icons@1.2.1
  - @kashi-ui/persian@1.2.1
  - @kashi-ui/tokens@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies [ebf7e8c]
- Updated dependencies [151055e]
- Updated dependencies [8ec94dc]
  - @kashi-ui/icons@1.2.0
  - @kashi-ui/persian@1.2.0
  - @kashi-ui/tokens@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies [ce9bda0]
  - @kashi-ui/icons@1.1.0
  - @kashi-ui/persian@1.1.0
  - @kashi-ui/tokens@1.1.0

## 1.0.0

### Major Changes

- 160345f: کاشی ۱.۰: پایدار برای محصولات سازمانی. تغییر ناسازگاری ندارد؛ نسخه را بالا ببرید و تمام (راهنما: /docs/migration/).
  
  - دوزبانه: با `<KashiProvider locale="en">` در React و `setLocale("en")` در وب کامپوننت‌ها، همهٔ متن‌های داخلی، متن صفحه‌خوان، پیام‌های خطا، ارقام و نام ماه‌های شمسی انگلیسی می‌شوند. هر متن با `messages` قابل‌تعویض است و فرهنگ کامل با `faMessages` و `enMessages` در دسترس است.
  - `@kashi-ui/persian`: گزینهٔ `locale: "en"` برای `formatJalali`، `formatRelative`، `formatMoney`، `numberToWords` و `getIranHoliday`؛ `bankName` و `operatorName` برای نام انگلیسی بانک و اپراتور؛ `JALALI_MONTHS_EN` و `WEEKDAYS_EN`.
  - سیاست تغییرات و پشتیبانی (/docs/versioning/) و صفحهٔ امنیت با زمان پاسخ مشخص (/docs/security/).
  - سقف حجم برای هر کامپوننت و صفحهٔ حجم کامپوننت‌ها (/docs/sizes/)؛ تست تصویری از همهٔ نمونه‌ها در تم روشن و تیره.
  - CSS: آیکون‌های جهت‌دار، راهنما، پیشرفت، نمودار و فیلدهای عددی حالا جهت خود بخش را با `:dir()` می‌سنجند؛ بخش انگلیسی داخل صفحهٔ فارسی (و برعکس) درست نمایش داده می‌شود.
  - سرور MCP: zod به نسخهٔ ۴٫۶٫۷ رفت (رفع آسیب‌پذیری GHSA-mrhx-c7xc-m3w5).

### Patch Changes

- Updated dependencies [160345f]
  - @kashi-ui/persian@1.0.0
  - @kashi-ui/tokens@1.0.0
  - @kashi-ui/icons@1.0.0

## 0.26.0

### Patch Changes

- @kashi-ui/icons@0.26.0
  - @kashi-ui/persian@0.26.0
  - @kashi-ui/tokens@0.26.0

## 0.25.0

### Patch Changes

- @kashi-ui/icons@0.25.0
  - @kashi-ui/persian@0.25.0
  - @kashi-ui/tokens@0.25.0

## 0.24.0

### Patch Changes

- @kashi-ui/icons@0.24.0
  - @kashi-ui/persian@0.24.0
  - @kashi-ui/tokens@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies [8d092fb]
  - @kashi-ui/persian@0.23.0
  - @kashi-ui/icons@0.23.0
  - @kashi-ui/tokens@0.23.0

## 0.22.1

### Patch Changes

- @kashi-ui/icons@0.22.1
  - @kashi-ui/persian@0.22.1
  - @kashi-ui/tokens@0.22.1

## 0.22.0

### Patch Changes

- @kashi-ui/icons@0.22.0
  - @kashi-ui/persian@0.22.0
  - @kashi-ui/tokens@0.22.0

## 0.21.0

### Patch Changes

- @kashi-ui/icons@0.21.0
  - @kashi-ui/persian@0.21.0
  - @kashi-ui/tokens@0.21.0

## 0.20.0

### Minor Changes

- b5d32bb: پکیج تازهٔ `@kashi-ui/mcp`: سرور MCP کاشی برای Claude، Cursor، VS Code و دیگر دستیارهای هوش مصنوعی. مستندات هر کامپوننت، جستجوی ۴۵۰۰ آیکون، توکن‌ها، ساخت تم برند و ابزارهای فارسی (کد ملی، شبا، کارت، تاریخ شمسی) را در اختیار دستیار می‌گذارد تا کد را از روی prop های واقعی بنویسد. سایت مستندات هم llms.txt و llms-full.txt دارد.

### Patch Changes

- @kashi-ui/icons@0.20.0
  - @kashi-ui/persian@0.20.0
  - @kashi-ui/tokens@0.20.0
