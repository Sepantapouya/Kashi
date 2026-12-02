---
"@kashi-ui/persian": minor
"@kashi-ui/react": minor
"@kashi-ui/css": minor
"@kashi-ui/elements": minor
"@kashi-ui/vue": minor
"@kashi-ui/svelte": minor
"@kashi-ui/tokens": minor
---

ابزارهای ایرانی و کامپوننت‌های حرفه‌ای، در React، وب کامپوننت (و در نتیجه Vue و Svelte)، فیگما و تا جای ممکن Flutter:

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
