# @kashi-ui/codemod

## 2.46.0

No changes in this release.

## 2.45.1

No changes in this release.

## 2.45.0

### Minor Changes

- 60cbe2e: دکمه: گونهٔ `ghost`، متن رنگ برند بدون حاشیه و زمینه، برای عمل سبکی که باید دیده شود («افزودن ردیف»)؛ در React، وب‌کامپوننت، Vue، Svelte، وردپرس، Flutter و کیت فیگما. مبدل MUI هم `variant="text"` با رنگ اصلی را به `ghost` می‌برد. در کیت فیگما فیلد موبایل حالت خطا با نشان اپراتور دارد.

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

No changes in this release.

## 2.39.0

No changes in this release.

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

No changes in this release.

## 2.32.0

### Patch Changes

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

No changes in this release.

## 2.30.0

### Minor Changes

- 86f1e51: ابزار مهاجرت از MUI و Ant Design: `npx @kashi-ui/codemod migrate --from mui|antd [paths]`.
  
  - کامپوننت‌ها و propهای MUI (Button، TextField، Select، Autocomplete، Checkbox، Radio، Switch، Slider، Dialog، Drawer، Tooltip، Tabs، Accordion، Table و DataGrid، Pagination، Avatar، Chip، Alert، Card، Skeleton، Progress، Stepper، Breadcrumbs، DatePicker و…) و Ant Design (Button، Input، Select، DatePicker، Table، Modal، Drawer، Tabs، Collapse، Steps، Tag، Dropdown، Progress، Empty، Result، Card، Descriptions، Pagination و…) به معادل دقیق کاشی، با تبدیل امضای handlerها.
  - ایرانی: DatePicker میلادی یا جلالی (dayjs، moment-jalaali، date-fns) ← DatePicker شمسی کاشی؛ فیلدهایی که با الگوی کد ملی، موبایل، کارت یا شبا اعتبارسنجی می‌شوند ← فیلدهای فارسی کاشی؛ ConfigProvider با `direction="rtl"` و `fa_IR` ← KashiProvider؛ تم MUI و `theme.token` antd ← `createTheme` کاشی.
  - `sx` ساده ← `style` با توکن‌های فاصله و رنگ؛ `message`/`notification` ← `toast`.
  - هر جا مطمئن نباشد کد را دست نمی‌زند و کامنت `TODO(kashi-migrate)` با توضیح می‌گذارد.
  - `--dry-run` (diff)، `--report` (JSON و HTML با درصد پوشش و کارهای دستی)، `--interactive`، `--update-package-json`، رعایت `.gitignore`، monorepo و هشدار git نا‌تمیز. اجرای دوباره چیزی را عوض نمی‌کند.

## 2.29.0

No changes in this release.

## 2.28.0

No changes in this release.

## 2.27.0

No changes in this release.

## 2.26.0

No changes in this release.

## 2.25.0

No changes in this release.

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

No changes in this release.

## 2.17.0

No changes in this release.

## 2.16.0

No changes in this release.

## 2.15.1

No changes in this release.

## 2.15.0

No changes in this release.

## 2.14.0

### Minor Changes

- 68350a2: پایه‌های کیفیت: حالت کنتراست بالا با متن AAA (خودکار با `prefers-contrast: more` یا `data-contrast="more"`)، پالت داده‌نمایی در توکن‌ها (۸ رنگ دسته‌ای، طیف ترتیبی و واگرا، `chartColor`)، توکن‌های `breakpoint` و لایهٔ `raised`، خروجی استاندارد W3C DTCG برای فیگما و Style Dictionary، و پکیج تازهٔ `@kashi-ui/codemod` برای مهاجرت خودکار. تست خودکار axe و صفحه‌کلید در CI. رفع: ناحیهٔ لمس نقطه‌های Carousel و ورودی Slider و PriceRange به ۲۴ پیکسل رسید؛ Navbar در ظرف باریک بر اساس عرض خودش به منو می‌رود و پیوندها دیگر روی دکمه‌ها نمی‌افتند؛ ناحیهٔ اسکرول ActivityHeatmap با صفحه‌کلید در دسترس است؛ حالت‌های انتخاب و فوکوس چند کامپوننت در حالت رنگ اجباری ویندوز دیده می‌شوند.
