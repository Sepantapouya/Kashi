<p align="center">
  <a href="https://kashi.sepantapouya.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero-light.svg">
      <img alt="Kashi (کاشی) — the open-source design system for Persian products" src=".github/assets/hero-light.svg" width="100%">
    </picture>
  </a>
</p>

<h1 align="center">کاشی · Kashi</h1>

<p align="center"><b>دیزاین‌سیستم متن‌باز برای محصولات فارسی</b><br>
RTL از روز اول، تم تیره و روشن، دسترس‌پذیر (WCAG 2.2 AA) و قابل‌سفارشی‌سازی؛ برای React، Vue، Svelte و HTML</p>

<p align="center">
  <a href="https://kashi.sepantapouya.com"><b>مستندات و نمونهٔ زنده</b></a> ·
  <a href="https://kashi.sepantapouya.com/docs/components/">کامپوننت‌ها</a> ·
  <a href="https://kashi.sepantapouya.com/docs/figma/">فیگما</a> ·
  <a href="https://kashi.sepantapouya.com/academy/">آکادمی</a> ·
  <a href="https://t.me/kashidesign">تلگرام</a> ·
  <a href="#english">English</a>
</p>

<p align="center">
  <a href="https://github.com/Sepantapouya/Kashi/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Sepantapouya/Kashi/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://www.npmjs.com/package/@kashi-ui/react"><img alt="npm" src="https://img.shields.io/npm/v/@kashi-ui/react?color=0b8077&label=npm"></a>
  <a href="https://www.npmjs.com/package/@kashi-ui/react"><img alt="npm downloads" src="https://img.shields.io/npm/dm/@kashi-ui/react?label=downloads%2Fmonth&color=3d5ef8&cacheSeconds=3600"></a>
  <a href="https://github.com/Sepantapouya/Kashi/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/Sepantapouya/Kashi?style=flat&logo=github&label=stars&color=0b8077&cacheSeconds=3600"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0b8077"></a>
  <a href="https://t.me/kashidesign"><img alt="Telegram" src="https://img.shields.io/badge/Telegram-@kashidesign-26A5E4?logo=telegram&logoColor=white"></a>
</p>

کاشی برای محصول فارسی ساخته شده، نه یک رابط انگلیسی که فقط راست‌به‌چپ شده باشد. جزئیاتی که هر تیم ایرانی معمولاً خودش از صفر می‌سازد، اینجا آماده و تست‌شده است: تاریخ و ساعت شمسی با تعطیلات رسمی، کد ملی و شناسهٔ ملی، شماره کارت با لوگوی بانک، شبا، پلاک خودرو، کد پستی، شناسهٔ صیادی چک، کد اقتصادی و شمارهٔ مالیاتی مودیان، فرم نشانی با استان و شهر، و نقشهٔ ایران.

<table>
<tr>
<td align="center"><b>۱۳۹</b><br>کامپوننت در کیت فیگما</td>
<td align="center"><b>۵۰</b><br>لوگوی بانک و درگاه</td>
<td align="center"><b>۱۵٬۰۰۰</b><br>آیکون در شش سبک</td>
<td align="center"><b>۱۵۵</b><br>وب کامپوننت با نسخهٔ Vue و Svelte</td>
<td align="center"><b>+۱۰۰</b><br>کامپوننت React</td>
</tr>
</table>

**فهرست:** [شروع سریع](#start) · [پکیج‌ها](#packages) · [کامپوننت‌ها](#components) · [ابزارهای فارسی](#persian) · [تم و سفارشی‌سازی](#theming) · [فیگما](#figma) · [هوش مصنوعی](#ai) · [کیفیت و پایداری](#quality) · [یادگیری](#learn) · [توسعه](#develop) · [مشارکت](#contributing)

<a id="start"></a>
## شروع سریع

برای **React** نسخهٔ ۱۸ و ۱۹، در Next.js یا Vite یا Remix:

```bash
npm i @kashi-ui/react @kashi-ui/css
```

```tsx
import "@kashi-ui/css";
import { Button, DatePicker, NationalIdInput } from "@kashi-ui/react";

<NationalIdInput label="کد ملی" name="national_id" required />
<DatePicker label="تاریخ تولد" name="birth" />
<Button variant="primary">ثبت‌نام</Button>
```

با **shadcn:** کاشی در [فهرست رسمی رجیستری‌های shadcn](https://ui.shadcn.com/docs/directory) با نام `@kashi` ثبت شده است؛ کد خودِ کامپوننت در پروژهٔ شما کپی می‌شود:

```bash
npx shadcn@latest add @kashi/date-picker @kashi/iran-map
```

برای **Vue 3 و Svelte 5**، با `v-model` و `bind:value` و بدون تنظیم:

```vue
<!-- npm i @kashi-ui/vue @kashi-ui/css -->
<KashiMobile v-model="mobile" label="موبایل" name="mobile" />
```

```svelte
<!-- npm i @kashi-ui/svelte @kashi-ui/css -->
<KashiMobile bind:value={mobile} label="موبایل" name="mobile" />
```

برای **HTML یا وردپرس یا Angular**، بدون ابزار ساخت:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@kashi-ui/css/dist/kashi.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@kashi-ui/elements/dist/cdn/kashi-elements.js"></script>

<kashi-national-id name="national_id" required></kashi-national-id>
<kashi-date-picker label="تاریخ تولد" name="birth"></kashi-date-picker>
```

راهنماها: [نصب](https://kashi.sepantapouya.com/docs/installation/) · [shadcn](https://kashi.sepantapouya.com/docs/installation/#رجیستری-shadcn) · [Vue](https://kashi.sepantapouya.com/docs/vue/) · [Svelte](https://kashi.sepantapouya.com/docs/svelte/) · [Flutter](https://kashi.sepantapouya.com/docs/flutter/) · [وب کامپوننت‌ها](https://kashi.sepantapouya.com/docs/web-components/) · [Tailwind](https://kashi.sepantapouya.com/docs/tailwind/) · [سرور: PHP، Python، Go](https://kashi.sepantapouya.com/docs/server/) · [وردپرس، المنتور و ووکامرس](https://kashi.sepantapouya.com/docs/wordpress/) · [Zod و Yup](https://kashi.sepantapouya.com/docs/schemas/)

<a id="packages"></a>
## پکیج‌ها

همهٔ پکیج‌ها جز فونت با یک نسخهٔ یکسان منتشر می‌شوند؛ تغییرات هر نسخه در [Releases](https://github.com/Sepantapouya/Kashi/releases).

| پکیج | نسخه | دانلود ماهانه | کاربرد |
|---|---|---|---|
| [`@kashi-ui/tokens`](https://www.npmjs.com/package/@kashi-ui/tokens) | [![](https://img.shields.io/npm/v/@kashi-ui/tokens?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/tokens) | ![](https://img.shields.io/npm/dm/@kashi-ui/tokens?label=&color=3d5ef8&cacheSeconds=3600) | رنگ، فاصله، فونت و… به شکل CSS Variables، JSON، JS و DTCG (فیگما و Style Dictionary) |
| [`@kashi-ui/font`](https://www.npmjs.com/package/@kashi-ui/font) | [![](https://img.shields.io/npm/v/@kashi-ui/font?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/font) | ![](https://img.shields.io/npm/dm/@kashi-ui/font?label=&color=3d5ef8&cacheSeconds=3600) | فونت کاشی: فارسی و لاتین، متغیر در وزن ۱۰۰ تا ۹۰۰ و پهنا، با مجوز OFL؛ فونت پیش‌فرض کاشی (نسخه‌گذاری جدا) |
| [`@kashi-ui/css`](https://www.npmjs.com/package/@kashi-ui/css) | [![](https://img.shields.io/npm/v/@kashi-ui/css?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/css) | ![](https://img.shields.io/npm/dm/@kashi-ui/css?label=&color=3d5ef8&cacheSeconds=3600) | استایل کامپوننت‌ها با CSS خالص — برای هر فریم‌ورکی |
| [`@kashi-ui/react`](https://www.npmjs.com/package/@kashi-ui/react) | [![](https://img.shields.io/npm/v/@kashi-ui/react?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/react) | ![](https://img.shields.io/npm/dm/@kashi-ui/react?label=&color=3d5ef8&cacheSeconds=3600) | کامپوننت‌های React |
| [`@kashi-ui/elements`](https://www.npmjs.com/package/@kashi-ui/elements) | [![](https://img.shields.io/npm/v/@kashi-ui/elements?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/elements) | ![](https://img.shields.io/npm/dm/@kashi-ui/elements?label=&color=3d5ef8&cacheSeconds=3600) | وب کامپوننت‌ها برای Vue، Svelte، Angular، وردپرس و HTML: فیلدهای فارسی، تقویم شمسی، فرم نشانی، نقشهٔ ایران، جدول داده، Combobox، منو، پنجره و اعلان |
| [`@kashi-ui/vue`](https://www.npmjs.com/package/@kashi-ui/vue) | [![](https://img.shields.io/npm/v/@kashi-ui/vue?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/vue) | ![](https://img.shields.io/npm/dm/@kashi-ui/vue?label=&color=3d5ef8&cacheSeconds=3600) | کامپوننت‌های Vue 3 و Nuxt با v-model، روی همان وب کامپوننت‌ها |
| [`@kashi-ui/svelte`](https://www.npmjs.com/package/@kashi-ui/svelte) | [![](https://img.shields.io/npm/v/@kashi-ui/svelte?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/svelte) | ![](https://img.shields.io/npm/dm/@kashi-ui/svelte?label=&color=3d5ef8&cacheSeconds=3600) | کامپوننت‌های Svelte 5 و SvelteKit با bind:value، روی همان وب کامپوننت‌ها |
| [`kashi`](https://pub.dev/packages/kashi) (Flutter) | [![](https://img.shields.io/pub/v/kashi?label=&color=0b8077&cacheSeconds=3600)](https://pub.dev/packages/kashi) | | تم Material از توکن‌های کاشی، فونت کاشی، دیت‌پیکر شمسی و فیلدهای فارسی برای اپ‌های Flutter |
| [`@kashi-ui/persian`](https://www.npmjs.com/package/@kashi-ui/persian) | [![](https://img.shields.io/npm/v/@kashi-ui/persian?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/persian) | ![](https://img.shields.io/npm/dm/@kashi-ui/persian?label=&color=3d5ef8&cacheSeconds=3600) | تاریخ شمسی، ارقام فارسی، اعتبارسنجی کد ملی و کارت؛ بدون وابستگی |
| [`@kashi-ui/schemas`](https://www.npmjs.com/package/@kashi-ui/schemas) | [![](https://img.shields.io/npm/v/@kashi-ui/schemas?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/schemas) | ![](https://img.shields.io/npm/dm/@kashi-ui/schemas?label=&color=3d5ef8&cacheSeconds=3600) | اسکیماهای آمادهٔ Zod و Yup: کد ملی، موبایل، کارت، شبا، کد پستی، تاریخ شمسی، مبلغ، قبض و پلاک با پیام فارسی |
| [`kashi-ui/persian`](ports/php) (PHP) | | | همان اعتبارسنجی‌های `@kashi-ui/persian` در سرور، با قوانین Laravel (`national_id`، `iran_mobile`، `iban`…) و پیام فارسی |
| [`kashi-persian`](ports/python) (Python) | | | همان اعتبارسنجی‌ها در پایتون، با validator و form/model field برای Django |
| [`ports/go/persian`](ports/go) (Go) | | | همان اعتبارسنجی‌ها در Go، بدون وابستگی |
| [افزونهٔ وردپرس `kashi`](apps/wordpress) | | | همهٔ کامپوننت‌ها به‌شکل بلوک گوتنبرگ، شورت‌کد و ویجت المنتور؛ فیلدهای فارسی Contact Form 7، فرم المنتور پرو و ووکامرس با اعتبارسنجی سرور ([دانلود zip](https://kashi.sepantapouya.com/downloads/kashi-wordpress.zip)) |
| [`@kashi-ui/icons`](https://www.npmjs.com/package/@kashi-ui/icons) | [![](https://img.shields.io/npm/v/@kashi-ui/icons?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/icons) | ![](https://img.shields.io/npm/dm/@kashi-ui/icons?label=&color=3d5ef8&cacheSeconds=3600) | ۱۵٬۰۰۰ آیکون کاشی در شش سبک؛ React، SVG و اسپرایت |
| [`@kashi-ui/bank-logos`](https://www.npmjs.com/package/@kashi-ui/bank-logos) | [![](https://img.shields.io/npm/v/@kashi-ui/bank-logos?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/bank-logos) | ![](https://img.shields.io/npm/dm/@kashi-ui/bank-logos?label=&color=3d5ef8&cacheSeconds=3600) | لوگوی SVG ۴۰ بانک و ۱۰ درگاه پرداخت ایران (CC0) |
| [`@kashi-ui/tailwind`](https://www.npmjs.com/package/@kashi-ui/tailwind) | [![](https://img.shields.io/npm/v/@kashi-ui/tailwind?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/tailwind) | ![](https://img.shields.io/npm/dm/@kashi-ui/tailwind?label=&color=3d5ef8&cacheSeconds=3600) | پریست Tailwind 3 و 4: توکن‌های کاشی به‌شکل کلاس‌های Tailwind، همگام با تم |
| [`@kashi-ui/mcp`](https://www.npmjs.com/package/@kashi-ui/mcp) | [![](https://img.shields.io/npm/v/@kashi-ui/mcp?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/mcp) | ![](https://img.shields.io/npm/dm/@kashi-ui/mcp?label=&color=3d5ef8&cacheSeconds=3600) | سرور MCP برای Claude، Cursor و دیگر دستیارهای هوش مصنوعی |
| [`@kashi-ui/codemod`](https://www.npmjs.com/package/@kashi-ui/codemod) | [![](https://img.shields.io/npm/v/@kashi-ui/codemod?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/codemod) | ![](https://img.shields.io/npm/dm/@kashi-ui/codemod?label=&color=3d5ef8&cacheSeconds=3600) | مهاجرت خودکار: کد منسوخ را پیش از حذف با جایگزینش عوض می‌کند، و پروژهٔ MUI یا Ant Design را به کاشی می‌برد (`migrate --from mui\|antd`) |
| [`@kashi-ui/eslint-plugin`](https://www.npmjs.com/package/@kashi-ui/eslint-plugin) | [![](https://img.shields.io/npm/v/@kashi-ui/eslint-plugin?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/eslint-plugin) | ![](https://img.shields.io/npm/dm/@kashi-ui/eslint-plugin?label=&color=3d5ef8&cacheSeconds=3600) | لینت نگارش فارسی و RTL در JS، JSX، Vue و Svelte: «ي/ك» عربی، نیم‌فاصله، ارقام، کلاس‌های فیزیکی Tailwind؛ با اصلاح خودکار، برای هر پروژهٔ فارسی |
| [`@kashi-ui/stylelint-plugin`](https://www.npmjs.com/package/@kashi-ui/stylelint-plugin) | [![](https://img.shields.io/npm/v/@kashi-ui/stylelint-plugin?label=&color=0b8077&cacheSeconds=3600)](https://www.npmjs.com/package/@kashi-ui/stylelint-plugin) | ![](https://img.shields.io/npm/dm/@kashi-ui/stylelint-plugin?label=&color=3d5ef8&cacheSeconds=3600) | لینت RTL در CSS: خاصیت‌ها و مقدارهای فیزیکی، translateX و متن فارسی در content؛ با اصلاح خودکار |

<a id="components"></a>
## کامپوننت‌ها

هر کامپوننت در [سایت](https://kashi.sepantapouya.com/docs/components/) نمونهٔ زنده، کد React و HTML، ویژگی‌ها و راهنمای کیبورد و دسترس‌پذیری دارد.

| دسته | کامپوننت‌ها |
|---|---|
| **فرم و ورودی** | Button · ButtonGroup · Input · Textarea · Select · Combobox · MultiSelect · TagInput · Checkbox · RadioGroup · Switch · Slider · NumberInput · SegmentedControl · ChipGroup · Rating · ColorPicker · SwatchGroup · PriceRange · SearchSuggest · FileUpload · InlineEdit · PasswordStrength · CopyButton · SignaturePad · ImageCropper · Cascader · TreeSelect · TransferList · useForm |
| **فیلدهای فارسی** | PersianInput · NationalIdInput · LegalIdInput · MobileInput · LandlineInput · CardNumberInput · IbanInput · PriceInput (مبلغ به حروف) · PostalCodeInput · PlateInput · OtpInput · SayadInput · EconomicCodeInput · TaxIdInput · BillIdInput · PaymentIdInput · KeyboardFixInput · PersianTextarea |
| **تاریخ و زمان شمسی** | Calendar · DatePicker · DateRangePicker (سال مالی و فصل) · MonthPicker · TimeInput · TimePicker · TimeClock · AppointmentPicker · BusinessHours · WeekdayPicker · Scheduler · DateTile · Countdown · RelativeTime · ActivityHeatmap |
| **بانکی و مالی** | Money · BankCard · Invoice (فاکتور رسمی و پیش‌فاکتور) · PaymentReceipt |
| **نقشه و نشانی** | IranMap · AddressForm · ProvinceSelect · CitySelect |
| **فروشگاه و معرفی** | ProductCard · ProductGrid · PricingCard · PricingGrid · Testimonial · AnnouncementBar · SiteFooter |
| **نمایش داده** | DataTable (ستون ثابت، ویرایش داخل خانه، خروجی اکسل، گروه‌بندی) · PivotTable · DataImport (ورود از اکسل) · OrgChart · Barcode · BarcodeScanner · AudioPlayer · AudioRecorder · VirtualList · InfiniteScroll · StatCard · StatGrid · Timeline · TreeView · Meter · Progress · BarChart · LineChart · PieChart · BarList · ProportionBar · Sparkline · Carousel · Gallery · Lightbox · QRCode · Badge · Avatar · Card · Accordion · Kbd · Divider · Skeleton · DescriptionList · FilterBuilder |
| **گفتگو و هوش مصنوعی** | ChatThread · ChatMessage · TypingIndicator · ChatComposer · StreamingText · CodeBlock · Reasoning (مراحل فکر کردن) · Sources · Citation · ToolCall · ApprovalCard · MessageFeedback |
| **کار و همکاری** | Kanban · Gantt (گانت شمسی) · SortableList · RichTextEditor · NotificationCenter · Splitter |
| **ناوبری** | Navbar · SideNav · Tabs · Breadcrumb · Pagination · Stepper · DropdownMenu · ContextMenu · CommandPalette · Tour |
| **بازخورد و پنجره** | Dialog · Drawer · BottomSheet · Popover · Tooltip · Toaster (`toast()`) · Alert · Banner · EmptyState · Spinner |

<a id="persian"></a>
## ابزارهای فارسی

پکیج `@kashi-ui/persian` همهٔ منطق فارسی کامپوننت‌ها را بدون وابستگی و جدا از رابط کاربری در اختیارتان می‌گذارد؛ برای سرور، اعتبارسنجی فرم یا هر فریم‌ورکی:

```js
import { formatJalali, isValidNationalId, getBankByCard, numberToWords, fixKeyboardLayout, persianFilter, parseBill, fiscalYearRange } from "@kashi-ui/persian";

formatJalali(new Date(2026, 10, 28));                    // "۱۴۰۵/۰۹/۰۷"
formatJalali(new Date(2026, 10, 28), { style: "full" }); // "شنبه ۷ آذر ۱۴۰۵"
isValidNationalId("0013542419");                         // true
getBankByCard("6037991234567890").name;                  // "بانک ملی"
numberToWords(2500000);                                  // "دو میلیون و پانصد هزار"
fixKeyboardLayout("sghl");                               // "سلام"
persianFilter(["شیراز", "تهران"], "shiraz");             // ["شیراز"] (فینگلیش)
parseBill("7748317800142", "1770160");                   // { service: "landline", amount: 17000, … }
fiscalYearRange(1405, 4);                                // سال مالی تیرماهی
```

`fixKeyboardLayout` متنی را درست می‌کند که با کیبورد انگلیسی تایپ شده است. `persianFilter` همان جستجوی فارسی Combobox است (فینگلیش، «ي/ی» و نیم‌فاصله) و `toXlsx` بدون کتابخانه فایل اکسل راست‌به‌چپ با تاریخ شمسی می‌سازد. بیش از ۵۰ تابع دیگر (اپراتور موبایل، شبا، پلاک، کد پستی، ساعت کاری و…) به‌همراه دادهٔ استان‌ها، شهرها و تعطیلات رسمی. [فهرست کامل](https://kashi.sepantapouya.com/docs/persian/utilities/)

### لینت فارسی و RTL

`@kashi-ui/eslint-plugin` و `@kashi-ui/stylelint-plugin` اشتباه‌های رایج پروژه‌های فارسی را همان موقع تایپ نشان می‌دهند و درست می‌کنند: «ي/ك» عربی، «کتاب ها» به‌جای «کتاب‌ها»، ارقام لاتین در متن فارسی، `margin-left` و `ml-4` که در صفحهٔ راست‌به‌چپ سمت اشتباه می‌نشینند، و فلش «بعدی» که به عقب اشاره می‌کند. اصلاح خودکار ظاهر فعلی را در جهت پروژه نگه می‌دارد. با کاشی یا بدون آن. [راهنما](https://kashi.sepantapouya.com/docs/lint/)

```js
// eslint.config.mjs
import kashi from "@kashi-ui/eslint-plugin";
export default [kashi.configs.react];
```

<a id="theming"></a>
## تم و سفارشی‌سازی

با [تم‌ساز](https://kashi.sepantapouya.com/docs/theming/) رنگ برند، گردی گوشه‌ها و تراکم را عوض کنید و کد آماده بگیرید. تم‌ساز کنتراست هر جایی که رنگ برند به کار می‌رود را در تم تیره و روشن می‌سنجد و اگر رنگی خوانا نباشد، نزدیک‌ترین رنگ قبول را پیشنهاد می‌دهد. همین کار در کد؛ مثلاً زرد `#facc15` برای متن دکمه خوانا نیست و `#c29500` پیشنهاد می‌شود:

```js
import { createTheme, checkContrast, suggestBrand } from "@kashi-ui/tokens";

const css = createTheme({ brand: "#7c3aed", radius: 1.5, density: 0.875 });
checkContrast({ brand: "#facc15" }).pass; // false
suggestBrand("#facc15");                  // "#c29500"
```

یا مستقیم با CSS؛ همهٔ استایل‌های کاشی در Cascade Layer هستند، پس CSS شما بدون `!important` برنده است:

```css
:root {
  --k-brand-500: #7c3aed;
  --k-radius-factor: 0; /* sharp corners */
}
```

**فونت:** فونت پیش‌فرض کاشی، [فونت کاشی](https://kashi.sepantapouya.com/font/) است (فارسی و لاتین، متغیر، OFL). هر فونت دیگری، رایگان یا خریداری‌شده، با یک خط `createTheme({ fontFamily: "IRANSansX" })` جایش را می‌گیرد.

در **Tailwind 3 و 4** با `@kashi-ui/tailwind`، کلاس‌هایی مثل `bg-brand`، `text-secondary` و `rounded-lg` همان توکن‌های کاشی‌اند و با تم عوض می‌شوند. [راهنما](https://kashi.sepantapouya.com/docs/tailwind/)

<a id="figma"></a>
## فیگما

پلاگین **Kashi UI Kit** کل دیزاین‌سیستم را از روی همین کد در فیگما می‌سازد، پس طرح و کد همیشه یکی‌اند:

- **۱۳۹ کامپوننت با ۱۰۵۷ variant**، هر کدام در صفحهٔ خودش و با پیوند به صفحهٔ مستندات، شامل کامپوننت‌های فارسی و لوگوی بانک‌ها
- **۲۸۷ متغیر (Variable)** برای تم تیره و روشن، گردی، تراکم، فونت و سایه؛ بدون Style
- به‌روزرسانی درجا با هر نسخهٔ تازه؛ تست خودکار اندازه‌ها، رنگ‌ها و فاصله‌ها را با CSS واقعی سایت مقایسه می‌کند
- پلاگین جدای **Kashi Icons** برای جست‌وجوی فارسی و انگلیسی ۱۵٬۰۰۰ آیکون کاشی، حتی در فایل‌هایی که کیت را ندارند

دانلود و راهنما: [kashi.sepantapouya.com/docs/figma](https://kashi.sepantapouya.com/docs/figma/)

<a id="ai"></a>
## هوش مصنوعی

سرور MCP کاشی دستیارهای هوش مصنوعی را به مستندات، آیکون‌ها، توکن‌ها و ابزارهای فارسی کاشی وصل می‌کند تا کد درست کاشی بنویسند:

```bash
claude mcp add kashi -- npx -y @kashi-ui/mcp
```

راهنمای Cursor و VS Code و بقیه: [kashi.sepantapouya.com/docs/ai](https://kashi.sepantapouya.com/docs/ai/) · کل مستندات برای مدل‌های زبانی: [llms-full.txt](https://kashi.sepantapouya.com/llms-full.txt)

<a id="quality"></a>
## کیفیت و پایداری

- **دسترس‌پذیری:** هدف WCAG 2.2 AA. کنتراست همهٔ جفت‌رنگ‌ها در هر بیلد بررسی می‌شود و حالت کنتراست بالا (`prefers-contrast: more`) متن AAA دارد. axe همهٔ نمونه‌ها را در تم روشن، تیره و کنتراست بالا می‌آزماید و تست‌های کیبورد فوکوس پنجره‌ها و ناوبری فهرست‌ها را. [جزئیات](https://kashi.sepantapouya.com/docs/accessibility/)
- **دوزبانه:** با `<KashiProvider locale="en">` یا `setLocale("en")` همهٔ متن‌های داخلی، ارقام و نام ماه‌ها انگلیسی می‌شوند؛ تست نمی‌گذارد متن فارسیِ جامانده‌ای در حالت انگلیسی بماند. [راهنما](https://kashi.sepantapouya.com/docs/i18n/)
- **تست تصویری:** از همهٔ نمونه‌ها در تم روشن و تیره عکس گرفته و با عکس مرجع مقایسه می‌شود.
- **تست مصرف‌کننده:** پیش از هر انتشار، پکیج‌ها در یک پروژهٔ تازهٔ Next.js نصب و همهٔ آیتم‌های shadcn در آن اضافه و بیلد می‌شوند.
- **[سقف حجم](https://kashi.sepantapouya.com/docs/sizes/):** هر کامپوننت سقف حجم دارد و تست نمی‌گذارد بی‌اجازه بزرگ‌تر شود.
- **[سیاست تغییرات](https://kashi.sepantapouya.com/docs/versioning/):** SemVer، منسوخ کردن پیش از حذف و [codemod](https://www.npmjs.com/package/@kashi-ui/codemod) برای مهاجرت خودکار.
- **[امنیت](SECURITY.md):** گزارش خصوصی آسیب‌پذیری با زمان پاسخ مشخص.

<a id="learn"></a>
## یادگیری

- **[کاشی آکادمی](https://kashi.sepantapouya.com/academy/):** دورهٔ جامع دیزاین‌سیستم به فارسی، ۱۰۰ درس
- **[مقاله‌ها](https://kashi.sepantapouya.com/articles/):** راهنماهای فارسی دربارهٔ طراحی رابط فارسی، دیت‌پیکر شمسی، پیام خطا و…
- **[نوشتن متن رابط](https://kashi.sepantapouya.com/docs/writing/):** راهنمای لحن و نوشتن متن فارسی رابط کاربری

<a id="develop"></a>
## توسعه

```bash
npm install
npm run build
npm test                 # همهٔ تست‌ها، تست دوزبانه و سقف حجم
npm run docs             # سایت مستندات روی http://localhost:4400 (Node 24، طبق .nvmrc)
npm run figma:test       # ساخت و تست پلاگین فیگما
npm run test:visual      # تست تصویری (پس از npm run docs:build)
```

ساختار مخزن: `packages/*` پکیج‌های npm، `apps/docs` سایت مستندات، `apps/figma-plugin` و `apps/figma-icons` پلاگین‌های فیگما، و `apps/sanje` یک داشبورد نمونه که کامل با کاشی ساخته شده است.

<a id="contributing"></a>
## مشارکت

کاشی متن‌باز است (MIT) و پیشنهادها واقعاً شنیده می‌شوند: کامپوننت `TimePicker` از [پیشنهاد یکی از کاربران](https://github.com/Sepantapouya/Kashi/issues/28) ساخته شد. باگ یا ایده‌ای دارید؟ یک [issue](https://github.com/Sepantapouya/Kashi/issues/new/choose) باز کنید. راهنمای مشارکت: [CONTRIBUTING.md](CONTRIBUTING.md) · انتشار نسخه: [RELEASING.md](RELEASING.md) · ریسرچ و نقشهٔ راه: [docs/RESEARCH.md](docs/RESEARCH.md)

<!-- آمار زنده: ستاره از GitHub، کلون‌ها از stats.json که GitHub Action در شاخهٔ stats می‌نویسد (گیت‌هاب کلون را روزانه حساب می‌کند) -->
[![Clones](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FSepantapouya%2FKashi%2Fstats%2Fstats.json&query=%24.clones.total&label=clones%20%28all%20time%29&logo=git&logoColor=white&color=0b8077&cacheSeconds=3600)](https://kashi.sepantapouya.com/#community-title)
[![Unique cloners](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FSepantapouya%2FKashi%2Fstats%2Fstats.json&query=%24.clones.last14.uniques&label=unique%20cloners%20%2814d%29&color=3d5ef8&cacheSeconds=3600)](https://kashi.sepantapouya.com/#community-title)

کانال تلگرام برای خبر نسخه‌ها، کامپوننت‌های تازه و نکته‌های طراحی فارسی: [t.me/kashidesign](https://t.me/kashidesign)

ساخته‌شده توسط [سپنتا پویا](https://sepantapouya.com). با الهام از Untitled UI.

فونت کاشی ([packages/font](packages/font)) بر پایهٔ دستخط (دستیار) و وزیرمتن (صابر راستی‌کردار) ساخته شده و مثل هر دو تحت لایسنس SIL OFL 1.1 توزیع می‌شود. فونت وزیرمتن اثر صابر راستی‌کردار است و تحت همین لایسنس همراه `@kashi-ui/css` می‌آید. لوگوی بانک‌ها از [zegond/logos-per-banks](https://github.com/zegond/logos-per-banks) با مجوز CC0 گرفته شده‌اند.

---

<a id="english"></a>
## English

Kashi (کاشی) is an open-source design system built for Persian products from the start, not an English interface flipped to right-to-left. Its Persian-first components cover the details that ordinary UI kits leave to each product team: Jalali dates and times with official holidays, national IDs, bank cards with bank logos, IBANs, licence plates, postal codes, cheque (Sayad) IDs, tax IDs, Iranian addresses and an Iran map.

It ships React components, 115 framework-free Web Components with Vue 3 and Svelte 5 bindings, a shadcn registry (`@kashi`), pure-CSS styles, design tokens with a contrast-checking theme builder, a Tailwind preset, the Kashi typeface, 15,000 icons, a code-generated Figma kit and an MCP server for AI assistants. Kashi targets WCAG 2.2 AA and includes an English locale for all built-in strings. `@kashi-ui/eslint-plugin` and `@kashi-ui/stylelint-plugin` lint Persian text and right-to-left CSS in any project, with autofix.

```bash
npm i @kashi-ui/react @kashi-ui/css
```

```tsx
import "@kashi-ui/css";
import { DatePicker, KashiProvider } from "@kashi-ui/react";

<KashiProvider locale="en">
  <DatePicker label="Start date" />
</KashiProvider>
```

`locale="en"` switches Kashi's built-in strings, digits and month names to English; for a left-to-right page, also set `dir="ltr"` on `<html>`. Vue: `npm i @kashi-ui/vue` · Svelte: `npm i @kashi-ui/svelte` · shadcn: `npx shadcn@latest add @kashi/date-picker`

[English docs](https://kashi.sepantapouya.com/en/docs/) · [Releases](https://github.com/Sepantapouya/Kashi/releases) · [Contributing](CONTRIBUTING.md) · MIT license
