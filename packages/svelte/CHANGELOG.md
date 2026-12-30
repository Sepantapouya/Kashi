# @kashi-ui/svelte

## 2.46.3

### Patch Changes

- @kashi-ui/css@2.46.3
  - @kashi-ui/elements@2.46.3

## 2.46.2

### Patch Changes

- Updated dependencies [7a89de8]
- Updated dependencies [2ed9495]
  - @kashi-ui/css@2.46.2
  - @kashi-ui/elements@2.46.2

## 2.46.1

### Patch Changes

- Updated dependencies [5fa24c4]
  - @kashi-ui/elements@2.46.1
  - @kashi-ui/css@2.46.1

## 2.46.0

### Patch Changes

- Updated dependencies [ff9afef]
  - @kashi-ui/css@2.46.0
  - @kashi-ui/elements@2.46.0

## 2.45.1

### Patch Changes

- Updated dependencies [ff31a95]
  - @kashi-ui/elements@2.45.1
  - @kashi-ui/css@2.45.1

## 2.45.0

### Patch Changes

- Updated dependencies [60cbe2e]
  - @kashi-ui/css@2.45.0
  - @kashi-ui/elements@2.45.0

## 2.44.0

### Patch Changes

- Updated dependencies [0c0da61]
  - @kashi-ui/elements@2.44.0
  - @kashi-ui/css@2.44.0

## 2.43.0

### Patch Changes

- Updated dependencies [a46bfc8]
  - @kashi-ui/elements@2.43.0
  - @kashi-ui/css@2.43.0

## 2.42.0

### Patch Changes

- Updated dependencies [3f925cf]
  - @kashi-ui/elements@2.42.0
  - @kashi-ui/css@2.42.0

## 2.41.1

### Patch Changes

- Updated dependencies [08b153b]
  - @kashi-ui/elements@2.41.1
  - @kashi-ui/css@2.41.1

## 2.41.0

### Patch Changes

- Updated dependencies [ccbd6a4]
  - @kashi-ui/css@2.41.0
  - @kashi-ui/elements@2.41.0

## 2.40.0

### Minor Changes

- 1320f10: وب کامپوننت‌ها در Vue، Svelte و هر فریمورک دیگری با دادهٔ دیررس درست کار می‌کنند: گزینه، زبانه، ردیف یا متنی که پس از ساخته شدن عنصر اضافه، حذف یا جابه‌جا شود دیده می‌شود و انتخاب کاربر، فوکوس و منوی باز می‌ماند. رندر سرور در Nuxt و SvelteKit بدون هشدار hydration است. در Vue و Svelte ویژگی‌هایی که پیش‌فرضشان روشن است با `false` خاموش می‌شوند و بخش‌های نام‌دار Svelte (`slot="footer"`) به عنصر می‌رسند.
  
  اصلاح‌ها: اسلایدر (React و وب کامپوننت) هنگام رفتن به اسلاید دور، اسلایدهای میانی را فعال نشان نمی‌دهد و با `per-view` بیشتر از یک نقطهٔ درست را روشن می‌کند؛ دکمهٔ «اصلاح متن» و «اصلاح صفحه‌کلید» پس از عوض شدن ویژگی‌ها یک بار کار می‌کنند؛ فیلدی که با ویژگی تازه دوباره ساخته می‌شود دو تا نمی‌شود.
  
  Angular، Solid، Preact، Lit، Alpine و React 19 هم آزموده شدند: هر ویژگی HTML حالا یک property هم هست (`[label]="title"` و `min={0}` پیش‌تر نادیده گرفته می‌شد یا خطا می‌داد) و فهرستی که مرتب، جابه‌جا یا خالی می‌شود درست می‌ماند. فهرست مطالب شمارهٔ تزئینی سرتیتر را به متن نمی‌چسباند.
  
  در React، اگر هنگام جابه‌جایی کارت در `Kanban` یا ردیف در `SortableList` دادهٔ تازه‌ای برسد، رها کردن آن را پاک نمی‌کند. `Splitter` با یک فرزند یا فرزند خالی هم خطا نمی‌دهد.
  
  ریزه‌کاری‌ها: منوی آخر `Menubar` در گوشی از لبهٔ صفحه بیرون نمی‌زند؛ پیام فهرست خالی برای صفحه‌خوان هم خوانده می‌شود؛ `WheelPicker` روی دستگاه کند وسط حرکت، گزینهٔ میانی را انتخاب نمی‌کند؛ بازه‌های `BusinessHours` با متن درشت از کادر بیرون نمی‌زنند.
  
  Safari: فلش چپ و راست در `Rating`، `SegmentedControl`، `RadioGroup` و نمونه‌رنگ‌ها در راست‌به‌چپ هم‌جهت چشم حرکت می‌کند؛ با بسته شدن پنجره، فوکوس به دکمه‌ای که بازش کرده برمی‌گردد؛ ردیف کشیده‌شدهٔ `ListItem` با Esc بسته می‌شود.
  
  آزمون‌های خودتان: `Tabs`، `SegmentedControl`، `Toolbar`، نمودارها، `Textarea` و `Carousel` در jsdom که `ResizeObserver` و `matchMedia` ندارد خطا نمی‌دهند. متن خطای `AudioPlayer` در صفحهٔ باریک دکمه‌ها را بیرون نمی‌راند.
  
  `Select` که با ماوس باز شود در Safari هم به Esc، فلش‌ها و تایپ جواب می‌دهد. پنل حرف `kashi-plate-input` در Chrome با Esc خطا نمی‌دهد و فوکوس را گم نمی‌کند. نمای بزرگ `Carousel` پس از بسته شدن فوکوس را به دکمه‌اش برمی‌گرداند.
  
  `setLocale("en")` که بعد از `import` صدا زده شود، عنصرهایی را هم که از قبل در HTML بوده‌اند انگلیسی می‌کند؛ پیش از این با زبان فارسی می‌ماندند. عنصری که کاربر در آن نوشته باشد دست نمی‌خورد.
  
  ستون باریک (کارت، نوار کناری، گوشی ۳۲۰): `Calendar`، `Navbar`، `Pagination`، `Carousel`، `ImageCropper`، `ActivityRings` و عدد بلند `StatCard` از قاب بیرون نمی‌زنند. عدد `NumberInput` و پرش صفحه‌بندی در فرم انگلیسی هم وسط است.

### Patch Changes

- Updated dependencies [4a934d2]
- Updated dependencies [1320f10]
- Updated dependencies [f6ad4b3]
  - @kashi-ui/css@2.40.0
  - @kashi-ui/elements@2.40.0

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
  - @kashi-ui/elements@2.39.0
  - @kashi-ui/css@2.39.0

## 2.38.1

### Patch Changes

- Updated dependencies [0fc6c28]
  - @kashi-ui/elements@2.38.1
  - @kashi-ui/css@2.38.1

## 2.38.0

### Patch Changes

- Updated dependencies [a52788f]
  - @kashi-ui/css@2.38.0
  - @kashi-ui/elements@2.38.0

## 2.37.2

### Patch Changes

- 4d7909e: **باگ مهم در نمایش مبلغ ریالی:** `Money` و `kashi-money` با `unit="rial"` مبلغ را دو بار تبدیل می‌کردند و عدد روی صفحه ده برابر واقعی بود (۱۰۰۰ تومان «۱۰۰٬۰۰۰ ریال» دیده می‌شد)، در حالی که صفحه‌خوان عدد درست را می‌خواند. اگر جایی برای جبران، مقدار را خودتان بر ۱۰ تقسیم کرده‌اید، آن را بردارید. نمایش تومانی و تابع `formatMoney` مشکلی نداشتند.
- Updated dependencies [a8cb0d7]
- Updated dependencies [4d7909e]
- Updated dependencies [5c89632]
- Updated dependencies [37fef22]
- Updated dependencies [8e6e14f]
- Updated dependencies [4d7909e]
- Updated dependencies [11080f4]
- Updated dependencies [6257ab6]
- Updated dependencies [5c89632]
  - @kashi-ui/elements@2.37.2
  - @kashi-ui/css@2.37.2

## 2.37.1

### Patch Changes

- Updated dependencies [0fbad97]
  - @kashi-ui/css@2.37.1
  - @kashi-ui/elements@2.37.1

## 2.37.0

### Patch Changes

- Updated dependencies [f480fe1]
  - @kashi-ui/elements@2.37.0
  - @kashi-ui/css@2.37.0

## 2.36.0

### Patch Changes

- Updated dependencies [cde9501]
  - @kashi-ui/elements@2.36.0
  - @kashi-ui/css@2.36.0

## 2.35.3

### Patch Changes

- Updated dependencies [6342d03]
  - @kashi-ui/elements@2.35.3
  - @kashi-ui/css@2.35.3

## 2.35.2

### Patch Changes

- Updated dependencies [f28460a]
- Updated dependencies [cb84262]
- Updated dependencies [52b2763]
  - @kashi-ui/elements@2.35.2
  - @kashi-ui/css@2.35.2

## 2.35.1

### Patch Changes

- Updated dependencies [982d644]
  - @kashi-ui/elements@2.35.1
  - @kashi-ui/css@2.35.1

## 2.35.0

### Patch Changes

- Updated dependencies [5f14b84]
- Updated dependencies [939a1a4]
  - @kashi-ui/css@2.35.0
  - @kashi-ui/elements@2.35.0

## 2.34.1

### Patch Changes

- Updated dependencies [a7dbb78]
  - @kashi-ui/css@2.34.1
  - @kashi-ui/elements@2.34.1

## 2.34.0

### Patch Changes

- Updated dependencies [c7d8cc2]
  - @kashi-ui/css@2.34.0
  - @kashi-ui/elements@2.34.0

## 2.33.0

### Patch Changes

- Updated dependencies [7a7e542]
  - @kashi-ui/css@2.33.0
  - @kashi-ui/elements@2.33.0

## 2.32.4

### Patch Changes

- 8226680: هر پکیج فهرست وابستگی‌هایش (SBOM) را در دو قالب استاندارد همراه دارد: `sbom.cdx.json` (CycloneDX 1.6) و `sbom.spdx.json` (SPDX 2.3)، داخل پکیج npm (زیر امضای provenance همان پکیج) و پیوست GitHub Release همان نسخه. فقط وابستگی‌های زمان اجرا، با schema رسمی سنجیده و با node_modules واقعی مقایسه‌شده. راهنمای دانلود و بررسی: /docs/security/
- Updated dependencies [3f2f9a5]
- Updated dependencies [8226680]
  - @kashi-ui/css@2.32.4
  - @kashi-ui/elements@2.32.4

## 2.32.3

### Patch Changes

- Updated dependencies [f3e4209]
  - @kashi-ui/css@2.32.3
  - @kashi-ui/elements@2.32.3

## 2.32.2

### Patch Changes

- Updated dependencies [3b0d864]
  - @kashi-ui/elements@2.32.2
  - @kashi-ui/css@2.32.2

## 2.32.1

### Patch Changes

- Updated dependencies [1feeff9]
  - @kashi-ui/elements@2.32.1
  - @kashi-ui/css@2.32.1

## 2.32.0

### Patch Changes

- Updated dependencies [12aabe0]
  - @kashi-ui/elements@2.32.0
  - @kashi-ui/css@2.32.0

## 2.31.0

### Patch Changes

- Updated dependencies [2f85b00]
  - @kashi-ui/elements@2.31.0
  - @kashi-ui/css@2.31.0

## 2.30.0

### Patch Changes

- @kashi-ui/css@2.30.0
  - @kashi-ui/elements@2.30.0

## 2.29.0

### Patch Changes

- @kashi-ui/css@2.29.0
  - @kashi-ui/elements@2.29.0

## 2.28.0

### Patch Changes

- @kashi-ui/css@2.28.0
  - @kashi-ui/elements@2.28.0

## 2.27.0

### Patch Changes

- @kashi-ui/css@2.27.0
  - @kashi-ui/elements@2.27.0

## 2.26.0

### Patch Changes

- @kashi-ui/css@2.26.0
  - @kashi-ui/elements@2.26.0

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

### Patch Changes

- Updated dependencies [751dbfe]
  - @kashi-ui/css@2.25.0
  - @kashi-ui/elements@2.25.0

## 2.24.1

### Patch Changes

- Updated dependencies [e9be3bd]
- Updated dependencies [5318cfe]
- Updated dependencies [1cca8f3]
- Updated dependencies [78e8806]
  - @kashi-ui/elements@2.24.1
  - @kashi-ui/css@2.24.1

## 2.24.0

### Patch Changes

- Updated dependencies [21865e0]
- Updated dependencies [ba6a483]
  - @kashi-ui/css@2.24.0
  - @kashi-ui/elements@2.24.0

## 2.23.0

### Patch Changes

- Updated dependencies [55428d3]
  - @kashi-ui/elements@2.23.0
  - @kashi-ui/css@2.23.0

## 2.22.0

### Patch Changes

- Updated dependencies [952f222]
  - @kashi-ui/css@2.22.0
  - @kashi-ui/elements@2.22.0

## 2.21.0

### Patch Changes

- Updated dependencies [b24e9ac]
  - @kashi-ui/css@2.21.0
  - @kashi-ui/elements@2.21.0

## 2.20.0

### Patch Changes

- @kashi-ui/css@2.20.0
  - @kashi-ui/elements@2.20.0

## 2.19.0

### Minor Changes

- 128800e: پکیج‌های تازهٔ `@kashi-ui/vue` و `@kashi-ui/svelte`: برای هر وب کامپوننت کاشی (۶۹ عنصر) یک کامپوننت Vue 3 با `v-model` و یک کامپوننت Svelte 5 با `bind:value`، بدون تنظیم `isCustomElement`. مدل دوطرفه روی `value`، روی `open` در پنجره و پاپ‌اور و روی `page` در صفحه‌بندی است و مقدار پس از هر رویداد از خود عنصر خوانده می‌شود. هر کامپوننت فقط ماژول عنصر خودش را وارد می‌کند و در رندر سرور (Nuxt و SvelteKit) هم کار می‌کند. `@kashi-ui/elements` حالا `manifest.json` دارد: فهرست ماشینی همهٔ عنصرها با تگ، ماژول، ویژگی‌ها، propertyها و مدل؛ دو پکیج تازه از روی همین فایل ساخته می‌شوند.

### Patch Changes

- Updated dependencies [42d09a9]
- Updated dependencies [128800e]
  - @kashi-ui/elements@2.19.0
  - @kashi-ui/css@2.19.0
