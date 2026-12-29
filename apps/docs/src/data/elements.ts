// نسخهٔ وب کامپوننت هر صفحهٔ کامپوننت در @kashi-ui/elements.
// از روی همین فایل ساخته می‌شوند: زبانهٔ «وب کامپوننت» کارت نصب زیر عنوان صفحه (PageInstall.astro)، بخش «وب کامپوننت» پایان صفحه
// با نصب، نمونهٔ زنده، ویژگی‌ها و رویدادها (ElementSection.astro)، و همان متن در llms.txt و سرور MCP (docs-to-md.mjs).
// هر کامپوننتی که نسخهٔ وب کامپوننت می‌گیرد باید اینجا بیاید و در فهرست pages/docs/web-components.mdx.

export interface ElementDoc {
  /** تگ‌های این صفحه؛ اولی اصلی است */
  tags: string[];
  /** فایل پکیج برای وارد کردن جدا: import "@kashi-ui/elements/<module>.js" */
  module: string;
  /** HTML نمونهٔ زنده؛ همان چیزی که در تب HTML نشان داده می‌شود */
  html: string;
  /** یک جملهٔ کوتاه دربارهٔ تفاوت یا نکتهٔ نسخهٔ HTML؛ کد میان `…` */
  note?: string;
  /** وقتی صفحه چند تگ دارد: [تگ، کاربرد] */
  items?: [string, string][];
  /** ویژگی‌ها: [نام، مقدار، پیش‌فرض، توضیح] */
  attrs: [string, string, string, string][];
  /** رویدادها و ویژگی‌های JavaScript: [نام، توضیح] */
  api?: [string, string][];
}

// ویژگی‌های مشترک فیلدها
const FIELD: [string, string, string, string][] = [
  ["label", "متن", "نام فارسی فیلد", "برچسب بالای فیلد؛ بدون آن aria-label بدهید"],
  ["name", "متن", "", "نام فیلد در فرم HTML؛ مقدار خام ارسال می‌شود"],
  ["value", "متن", "", "مقدار اولیه"],
  ["hint", "متن", "", "راهنمای زیر فیلد"],
  ["error", "متن", "", "خطای دلخواه، مثلاً از اعتبارسنجی سرور"],
  ["required / disabled", "بولی", "", "مثل input معمولی"],
];

export const ELEMENT_DOCS: Record<string, ElementDoc> = {
  "/docs/persian/input/": {
    tags: ["kashi-national-id", "kashi-mobile", "kashi-card-number", "kashi-iban", "kashi-price", "kashi-postal-code", "kashi-landline", "kashi-legal-id", "kashi-time-input", "kashi-plate-input", "kashi-sayad", "kashi-economic-code", "kashi-tax-id", "kashi-bill-id", "kashi-payment-id"],
    module: "inputs",
    html: `<kashi-national-id name="national_id" required></kashi-national-id>
<kashi-mobile name="mobile"></kashi-mobile>
<kashi-card-number name="card"></kashi-card-number>
<kashi-price name="amount" max="50000000"></kashi-price>`,
    note: "هر فیلد با `name` مقدار خام را با ارقام انگلیسی ارسال می‌کند و مقدار نامعتبر جلوی ارسال فرم را می‌گیرد.",
    items: [
      ["kashi-national-id", "کد ملی، ۱۰ رقم با بررسی رقم کنترل"],
      ["kashi-legal-id", "شناسهٔ ملی شرکت، ۱۱ رقم"],
      ["kashi-mobile", "موبایل؛ +98 را به ۰۹ تبدیل می‌کند و اپراتور را نشان می‌دهد"],
      ["kashi-landline", "تلفن ثابت با نام استان از روی پیش‌شماره"],
      ["kashi-card-number", "شمارهٔ کارت با نام و لوگوی بانک و بررسی Luhn"],
      ["kashi-iban", "شبا با IR خودکار و نام بانک؛ ارقام لاتین"],
      ["kashi-postal-code", "کد پستی ۱۰ رقمی با قالب ۱۲۳۴۵-۶۷۸۹۰"],
      ["kashi-price", "مبلغ با جداکنندهٔ هزارگان و مبلغ به حروف زیر فیلد"],
      ["kashi-time-input", "ساعت ۲۴ساعته؛ ↑↓ با گام step دقیقه، min و max؛ بخش npm: forms.js"],
      ["kashi-plate-input", "پلاک خودرو در چهار بخش؛ با name فیلدهای name_first، name_letter، name_middle و name_region؛ بخش npm: forms.js"],
      ["kashi-sayad", "شناسهٔ صیادی چک، ۱۶ رقم در گروه‌های چهارتایی"],
      ["kashi-economic-code", "کد اقتصادی؛ کد ملی، شناسهٔ ملی یا کد ۱۲ رقمی قدیمی، با نوع کنار فیلد"],
      ["kashi-tax-id", "شمارهٔ مالیاتی فاکتور در سامانهٔ مودیان، ۲۲ نویسهٔ لاتین با حروف بزرگ خودکار"],
      ["kashi-bill-id", "شناسهٔ قبض با رقم کنترل و نوع قبض (آب، برق، گاز…) کنار فیلد"],
      ["kashi-payment-id", "شناسهٔ پرداخت با هر دو رقم کنترل و مبلغ کنار فیلد؛ ویژگی `bill-id` و `unit`"],
    ],
    attrs: [
      ...FIELD,
      ["digits", "fa | latin", "fa (شبا: latin)", "خط ارقام نمایشی"],
      ["invalid-message", "متن", "", "پیام خطای دلخواه برای مقدار نامعتبر"],
      ["show-meta", "false", "", "پنهان کردن نام بانک، اپراتور یا استان"],
      ["bank-logo", "false", "", "کارت و شبا: بدون لوگوی بانک"],
      ["unit / min / max / show-words", "", "تومان", "فقط مبلغ: واحد، محدوده و نمایش به حروف"],
      ["bill-id / unit", "شناسهٔ قبض / rial | toman", "/ toman", "فقط شناسهٔ پرداخت: شناسهٔ قبض همان پرداخت و واحد مبلغ"],
    ],
    api: [
      ["kashi-change", "با هر تغییر؛ detail: { value, valid } و برای موبایل operator، کارت و شبا bank، تلفن ثابت province، کد اقتصادی type، شناسهٔ قبض service و شناسهٔ پرداخت info"],
      ["element.value / element.valid", "مقدار خام و معتبر بودن؛ مبلغ element.valueAsNumber هم دارد"],
    ],
  },
  "/docs/persian/date-picker/": {
    tags: ["kashi-date-picker", "kashi-calendar"],
    module: "calendar",
    html: `<kashi-date-picker label="تاریخ تحویل" name="delivery" holidays></kashi-date-picker>`,
    note: "تاریخ میلادی به شکل `YYYY-MM-DD` در فرم ارسال می‌شود؛ تقویم تنها با `<kashi-calendar>`.",
    attrs: [
      ...FIELD,
      ["min / max", "2026-03-21 یا 1405/01/01", "", "کمترین و بیشترین تاریخ"],
      ["holidays", "بولی", "", "جمعه‌ها و تعطیلات رسمی شمسی و قمری در تقویم"],
      ["digits", "fa | latin", "fa", "خط ارقام"],
      ["invalid-message", "متن", "", "پیام تاریخ نامعتبر"],
    ],
    api: [
      ["kashi-change", "detail: { value: \"2026-03-21\", date: Date }"],
      ["element.date / element.value", "تاریخ به‌شکل Date یا YYYY-MM-DD"],
      ["element.isDateDisabled", "تابعی برای غیرفعال کردن روزها، مثل (d) => d.getDay() === 5"],
      ["element.open() / close()", "باز و بستن تقویم"],
    ],
  },
  "/docs/persian/otp/": {
    tags: ["kashi-otp"],
    module: "fields",
    html: `<kashi-otp label="کد ارسال‌شده" length="6" group-after="3" name="code"></kashi-otp>`,
    attrs: [
      ["length", "عدد", "6", "تعداد رقم"],
      ["group-after", "عدد", "", "خط فاصله پس از این تعداد رقم"],
      ["label / name / value / hint / error", "متن", "", "مثل بقیهٔ فیلدها"],
      ["size", "sm", "", "کوچک‌تر"],
      ["digits", "fa | latin", "fa", "خط ارقام"],
    ],
    api: [
      ["kashi-change", "detail: { value }"],
      ["kashi-complete", "وقتی همهٔ رقم‌ها وارد شد؛ detail: { value }"],
    ],
  },
  "/docs/persian/countdown/": {
    tags: ["kashi-countdown"],
    module: "display",
    html: `<kashi-countdown seconds="120" label="ارسال دوباره"></kashi-countdown>
<kashi-countdown seconds="93784" variant="blocks"></kashi-countdown>`,
    attrs: [
      ["seconds", "عدد", "", "مدت از لحظهٔ نمایش"],
      ["to", "تاریخ ISO", "", "یا زمان پایان"],
      ["variant", "blocks", "", "کادرهای روز، ساعت، دقیقه و ثانیه"],
      ["label", "متن", "", "نام برای صفحه‌خوان"],
      ["digits", "fa | latin", "fa", "خط ارقام"],
      ["warn-at", "عدد", "", "ثانیه‌های آخر با رنگ هشدار"],
    ],
    api: [
      ["kashi-complete", "در پایان شمارش"],
      ["element.restart()", "شروع دوباره، مثلاً پس از ارسال دوبارهٔ کد"],
      ["element.remaining", "ثانیه‌های باقی‌مانده"],
    ],
  },
  "/docs/persian/province/": {
    tags: ["kashi-province-select", "kashi-city-select"],
    module: "combobox",
    html: `<kashi-province-select name="province"></kashi-province-select>
<kashi-city-select name="city"></kashi-city-select>`,
    note: "استان با نام مرکزش هم پیدا می‌شود؛ شهر بدون `province` همهٔ شهرهای ایران را با نام استان نشان می‌دهد.",
    items: [
      ["kashi-province-select", "۳۱ استان با جستجو"],
      ["kashi-city-select", "۱۲۷۸ شهر؛ با province فقط شهرهای همان استان"],
    ],
    attrs: [
      ...FIELD,
      ["placeholder", "متن", "", "متن خالی فیلد"],
      ["show-capital", "false", "", "استان: بدون نام مرکز استان زیر گزینه‌ها"],
      ["province", "نام استان", "", "شهر: فقط شهرهای این استان"],
      ["allow-custom", "false", "", "شهر: نپذیرفتن شهر خارج از فهرست"],
    ],
    api: [
      ["kashi-change", "استان: detail: { value, province }؛ شهر: detail: { value, province }"],
    ],
  },
  "/docs/persian/iran-map/": {
    tags: ["kashi-iran-map"],
    module: "map",
    html: `<kashi-iran-map selectable name="province" unit="سفارش" data='{"تهران": 1200, "اصفهان": 420, "خراسان رضوی": 380, "فارس": 260, "آذربایجان شرقی": 190}'></kashi-iran-map>`,
    attrs: [
      ["data", "JSON", "", "نام استان ← عدد، برای نقشهٔ رنگی"],
      ["selectable", "بولی", "", "انتخاب یک استان"],
      ["multiple", "بولی", "", "انتخاب چند استان"],
      ["value / name", "متن", "", "استان انتخاب‌شده و نام فیلد فرم"],
      ["unit", "متن", "", "واحد در راهنما و جدول، مثل «سفارش»"],
      ["steps / scale", "عدد / linear", "5 / quantile", "پله‌های رنگ و نحوهٔ تقسیم داده"],
      ["legend", "false", "", "بدون راهنمای رنگ"],
      ["label", "متن", "نقشهٔ استان‌های ایران", "نام برای صفحه‌خوان"],
    ],
    api: [
      ["kashi-change", "detail: { value }؛ در multiple آرایه"],
      ["element.data", "داده با JavaScript"],
    ],
  },
  "/docs/persian/address/": {
    tags: ["kashi-address-form"],
    module: "map",
    html: `<kashi-address-form name="shipping" legend="نشانی تحویل"></kashi-address-form>`,
    note: "فیلدها به‌شکل `shipping[province]`، `shipping[city]`، … ارسال می‌شوند.",
    attrs: [
      ["name", "متن", "", "پیشوند نام فیلدها در فرم"],
      ["legend", "متن", "نشانی", "عنوان گروه فیلدها"],
      ["map", "بولی", "", "نقشهٔ ایران کنار فرم"],
      ["required", "false", "", "همهٔ فیلدها اختیاری"],
      ["disabled", "بولی", "", "غیرفعال"],
      ["label-province، label-city، …", "متن", "", "برچسب دلخواه هر فیلد"],
    ],
    api: [
      ["kashi-change", "detail: { value: { province, city, street, plaque, unit, postalCode } }"],
      ["element.value", "خواندن و پر کردن نشانی"],
      ["element.errors", "خطای هر فیلد: { plaque: \"پلاک را بنویسید.\" }"],
    ],
  },
  "/docs/persian/money/": {
    tags: ["kashi-money"],
    module: "display",
    html: `<kashi-money value="1250000" size="lg"></kashi-money>
<kashi-money value="3800000000" compact></kashi-money>
<kashi-money value="-45000" signed></kashi-money>`,
    attrs: [
      ["value", "عدد", "", "مبلغ"],
      ["unit / from", "toman | rial", "toman", "واحد نمایش و واحد مقدار ورودی"],
      ["compact", "بولی", "", "۱٫۲ میلیون تومان"],
      ["signed", "بولی", "", "رنگ سبز و قرمز با علامت +"],
      ["size", "sm | md | lg | xl", "md", "اندازه"],
      ["words", "false", "", "بدون مبلغ به حروف برای صفحه‌خوان"],
    ],
  },
  "/docs/persian/utilities/": {
    tags: ["kashi-date", "kashi-relative-time"],
    module: "display",
    html: `<kashi-date datetime="2026-03-21" format="full"></kashi-date>
<kashi-relative-time datetime="2026-01-01T09:30:00Z"></kashi-relative-time>`,
    items: [
      ["kashi-date", "تاریخ شمسی در یک <time>"],
      ["kashi-relative-time", "«۵ دقیقه پیش» که خودش به‌روز می‌شود"],
    ],
    attrs: [
      ["datetime", "تاریخ ISO", "", "تاریخ یا زمان"],
      ["format", "numeric | long | full", "long", "kashi-date: قالب تاریخ"],
      ["refresh", "میلی‌ثانیه", "60000", "kashi-relative-time: فاصلهٔ به‌روزرسانی"],
      ["digits", "fa | latin", "fa", "خط ارقام"],
    ],
  },
  "/docs/components/dialog/": {
    tags: ["kashi-dialog"],
    module: "overlay",
    html: `<button class="k-btn k-btn--danger" data-kashi-open="page-dialog">حذف فایل</button>
<kashi-dialog id="page-dialog" heading="فایل حذف شود؟" description="این کار قابل بازگشت نیست." tone="danger" size="sm" alert>
  <div slot="footer">
    <button class="k-btn k-btn--secondary" data-kashi-close>انصراف</button>
    <button class="k-btn k-btn--danger" data-kashi-close="delete">حذف</button>
  </div>
</kashi-dialog>`,
    note: "دکمه با `data-kashi-open` پنجره را باز می‌کند و `data-kashi-close` داخل پنجره آن را می‌بندد؛ بدون JavaScript.",
    attrs: [
      ["heading / description", "متن", "", "عنوان و توضیح پنجره"],
      ["tone", "danger", "", "برای عملیات مخرب"],
      ["size", "sm | md | lg | full", "md", "اندازه"],
      ["placement", "start | end | bottom", "center", "کشوی کناری یا برگهٔ پایین"],
      ["open", "بولی", "", "باز بودن"],
      ["alert", "بولی", "", "alertdialog برای تأیید مهم: پس‌زمینه نمی‌بندد و فوکوس روی اولین دکمهٔ پایین می‌رود"],
      ["initial-focus", "انتخابگر CSS", "", "عنصری داخل پنجره که با باز شدن فوکوس می‌گیرد"],
      ["dismissible", "false", "", "بسته نشدن با کلیک روی پس‌زمینه"],
    ],
    api: [
      ["element.show() / close()", "باز و بستن"],
      ["kashi-open / kashi-close", "detail.returnValue: مقدار data-kashi-close دکمه‌ای که پنجره را بست"],
    ],
  },
  "/docs/components/tabs/": {
    tags: ["kashi-tabs"],
    module: "overlay",
    html: `<kashi-tabs label="تنظیمات حساب">
  <section data-tab="پروفایل">نام، تصویر و نام کاربری.</section>
  <section data-tab="امنیت">رمز عبور و ورود دومرحله‌ای.</section>
  <section data-tab="اعلان‌ها">پیامک و ایمیل.</section>
</kashi-tabs>`,
    note: "هر فرزند با `data-tab` یک زبانه است (`data-value` برای مقدار، `data-disabled` برای غیرفعال). بدون JavaScript همهٔ بخش‌ها دیده می‌شوند.",
    attrs: [
      ["label", "متن", "", "نام فهرست زبانه‌ها برای صفحه‌خوان"],
      ["value", "متن", "اولین زبانه", "زبانهٔ فعال"],
      ["variant", "line | pill | segmented | enclosed", "line", "ظاهر"],
      ["orientation", "vertical", "", "زبانه‌ها در ستون کناری"],
      ["size / block", "sm / بولی", "", "اندازه و تمام‌عرض"],
      ["overflow", "scroll | menu", "scroll", "زبانه‌هایی که جا نمی‌شوند: اسکرول یا منوی «بیشتر»"],
      ["data-count / data-closable", "روی هر بخش", "", "شمار و زبانهٔ بستنی؛ رویداد kashi-close"],
    ],
    api: [["kashi-change", "detail: { value }"]],
  },
  "/docs/components/tooltip/": {
    tags: ["kashi-tooltip"],
    module: "overlay",
    html: `<kashi-tooltip content="تغییرات در پیش‌نویس ذخیره می‌شود">
  <button class="k-btn k-btn--secondary">ذخیره</button>
</kashi-tooltip>`,
    attrs: [
      ["content", "متن", "", "متن راهنما"],
      ["placement", "top | bottom | start | end", "top", "جای راهنما"],
      ["delay", "میلی‌ثانیه", "300", "تأخیر نمایش با hover"],
      ["close-delay", "میلی‌ثانیه", "100", "تأخیر بستن پس از خروج"],
      ["heading", "متن", "", "عنوان راهنمای غنی"],
      ["shortcut", "متن", "", "میان‌بر کیبورد، مثل Ctrl+S"],
      ["open", "boolean", "", "همیشه باز (کنترل‌شده)؛ رویداد kashi-toggle با { open }"],
      ["disabled", "boolean", "", "خاموش، بدون aria-describedby"],
    ],
    note: "راهنما در لایهٔ بالایی مرورگر نمایش داده می‌شود؛ `overflow: hidden` والدها آن را نمی‌برد و اگر جا نباشد به سمت مقابل می‌رود.",
  },
  "/docs/components/toast/": {
    tags: ["kashi-toaster"],
    module: "toast",
    html: `<button class="k-btn k-btn--primary" data-kashi-toast="ذخیره شد" data-description="تغییرات شما اعمال شد." data-tone="success">نمایش اعلان</button>`,
    note: "دکمه با `data-kashi-toast` بدون JavaScript اعلان نشان می‌دهد. اگر `<kashi-toaster>` در صفحه نباشد، خودکار ساخته می‌شود.",
    attrs: [
      ["placement", "top-start … bottom-end", "bottom-end", "kashi-toaster: جای اعلان‌ها"],
      ["max", "عدد", "5", "kashi-toaster: بیشترین تعداد هم‌زمان"],
      ["data-kashi-toast / data-description / data-tone", "متن", "", "روی هر دکمه: عنوان، توضیح و رنگ اعلان"],
    ],
    api: [
      ["toast(\"…\") / toast.success / error / warning / info", "import { toast } from \"@kashi-ui/elements\""],
      ["toast.promise(promise, { loading, success, error })", "اعلان برای کار زمان‌بر"],
      ["toast.dismiss(id)", "بستن اعلان"],
    ],
  },
  "/docs/components/copy-button/": {
    tags: ["kashi-copy-button"],
    module: "overlay",
    html: `<kashi-copy-button value="IR820540102680020817909002"></kashi-copy-button>
<kashi-copy-button value="6037991234567893" icon-only label="کپی شمارهٔ کارت"></kashi-copy-button>`,
    attrs: [
      ["value", "متن", "", "متنی که کپی می‌شود"],
      ["target", "انتخابگر CSS", "", "یا کپی مقدار یا متن عنصری دیگر"],
      ["label / copied-label", "متن", "کپی / کپی شد", "متن دکمه"],
      ["icon-only", "بولی", "", "فقط آیکون"],
      ["variant / size", "", "secondary / sm", "ظاهر دکمه"],
    ],
    api: [["kashi-copy", "پس از کپی موفق؛ detail: { value }"]],
  },
  "/docs/components/combobox/": {
    tags: ["kashi-combobox"],
    module: "combobox",
    html: `<kashi-combobox label="زبان برنامه‌نویسی" name="lang" placeholder="جستجو…">
  <optgroup label="وب">
    <option value="ts" data-description="TypeScript">تایپ‌اسکریپت</option>
    <option value="js">جاوااسکریپت</option>
  </optgroup>
  <option value="py">پایتون</option>
  <option value="go">گو</option>
</kashi-combobox>`,
    note: "گزینه‌ها همان `<option>` و `<optgroup>` معمولی‌اند (`data-description` و `data-keywords` برای جستجو).",
    attrs: [...FIELD, ["placeholder", "متن", "", "متن خالی فیلد"], ["empty-message", "متن", "نتیجه‌ای پیدا نشد.", "وقتی جستجو نتیجه ندارد"]],
    api: [
      ["kashi-change", "detail: { value, option }"],
      ["kashi-input", "با هر تایپ؛ detail: { query }، برای جستجوی سمت سرور"],
      ["element.options", "گزینه‌ها با JavaScript: [{ value, label, description, group }]"],
    ],
  },
  "/docs/components/dropdown-menu/": {
    tags: ["kashi-dropdown-menu"],
    module: "menu",
    html: `<kashi-dropdown-menu label="عملیات">
  <button class="k-btn k-btn--secondary">بیشتر</button>
  <button data-value="edit" data-shortcut="⌘E">ویرایش</button>
  <button data-value="pin" data-checked="false">سنجاق کردن</button>
  <div data-submenu="انتقال به">
    <button data-value="inbox">صندوق ورودی</button>
    <button data-value="archive">بایگانی</button>
  </div>
  <hr>
  <button data-value="delete" data-tone="danger">حذف</button>
</kashi-dropdown-menu>`,
    note: "اولین فرزند دکمهٔ بازکننده است؛ بقیه گزینه‌ها: `<button>`، `<a href>`، `<hr>` برای جداکننده و عنصر `data-label` برای عنوان گروه.",
    attrs: [
      ["label", "متن", "", "نام منو برای صفحه‌خوان"],
      ["align", "end", "", "چسبیدن منو به سمت دیگر دکمه"],
      ["side", "bottom | top", "bottom", "باز شدن بالای دکمه"],
      ["data-submenu", "روی div", "", "زیرمنو؛ مقدارش متن گزینه است و فرزندهایش گزینه‌ها"],
      ["data-value / data-shortcut", "روی گزینه", "", "مقدار و میان‌بر نمایشی"],
      ["data-tone / data-checked / disabled", "danger / true | false", "", "گزینهٔ خطرناک، تیک‌دار یا غیرفعال"],
    ],
    api: [["kashi-select", "detail: { value, checked }"]],
  },
  "/docs/components/popover/": {
    tags: ["kashi-popover"],
    module: "menu",
    html: `<kashi-popover heading="فیلتر قیمت">
  <button class="k-btn k-btn--secondary">فیلتر</button>
  <kashi-price label="بیشترین قیمت"></kashi-price>
</kashi-popover>`,
    note: "اولین فرزند دکمهٔ بازکننده است و بقیه محتوای پنجره.",
    attrs: [
      ["heading", "متن", "", "عنوان پنجره"],
      ["placement", "bottom-start | bottom-end | top-start | top-end", "bottom-start", "جای پنجره"],
      ["label", "متن", "", "نام برای صفحه‌خوان وقتی عنوان ندارد"],
      ["open / modal", "بولی", "", "باز بودن در شروع؛ بسته بودن بقیهٔ صفحه تا پنجره باز است"],
      ["offset", "عدد", "8", "فاصله از دکمه به پیکسل"],
    ],
    api: [["element.show() / close()", "باز و بستن"], ["kashi-open / kashi-close", "باز و بسته شدن"]],
  },
  "/docs/components/tag-input/": {
    tags: ["kashi-tag-input"],
    module: "controls",
    html: `<kashi-tag-input label="مهارت‌ها" name="skills" value="طراحی، فیگما" max="5" placeholder="بنویسید و Enter بزنید"></kashi-tag-input>`,
    attrs: [
      ["label / hint / error / placeholder", "متن", "", "مثل بقیهٔ فیلدها"],
      ["name", "متن", "", "هر برچسب یک فیلد هم‌نام در فرم"],
      ["value", "جدا با «،»", "", "برچسب‌های اولیه"],
      ["max", "عدد", "", "بیشترین تعداد"],
      ["allow-duplicates / tone", "بولی / رنگ نشان", "brand", "تکراری و رنگ برچسب‌ها"],
    ],
    api: [["kashi-change", "detail: { value: [...] }"], ["element.validate", "تابع اعتبارسنجی هر برچسب؛ پیام خطا برمی‌گرداند"]],
  },
  "/docs/components/number-input/": {
    tags: ["kashi-number-input"],
    module: "controls",
    html: `<kashi-number-input label="تعداد" name="qty" value="1" min="1" max="10"></kashi-number-input>`,
    attrs: [
      ["value / min / max / step", "عدد", "step: 1", "مقدار و محدوده"],
      ["thousands", "بولی", "", "جداکنندهٔ هزارگان"],
      ["unit", "متن", "", "واحد کنار فیلد"],
      ["label / name / hint / error / disabled", "", "", "مثل بقیهٔ فیلدها"],
      ["digits", "fa | latin", "fa", "خط ارقام"],
    ],
    api: [["kashi-change", "detail: { value }"]],
  },
  "/docs/components/rating/": {
    tags: ["kashi-rating"],
    module: "controls",
    html: `<kashi-rating name="stars" value="4" show-value></kashi-rating>
<kashi-rating value="3.5" readonly></kashi-rating>`,
    attrs: [
      ["value / max", "عدد", "0 / 5", "امتیاز و تعداد ستاره"],
      ["readonly", "بولی", "", "فقط نمایش، با نیم‌ستاره"],
      ["show-value", "بولی", "", "عدد امتیاز کنار ستاره‌ها"],
      ["name / label / size / disabled", "", "", "نام فرم، نام صفحه‌خوان و اندازه"],
      ["icon / clearable", "heart / بولی", "", "قلب و پاک کردن با کلیک دوباره"],
    ],
    api: [["kashi-change", "detail: { value }"]],
  },
  "/docs/components/pagination/": {
    tags: ["kashi-pagination"],
    module: "controls",
    html: `<kashi-pagination page="5" total="20"></kashi-pagination>`,
    attrs: [
      ["page / total", "عدد", "", "صفحهٔ فعلی و تعداد صفحه‌ها"],
      ["href", "?page={page}", "", "لینک به‌جای دکمه"],
      ["siblings", "عدد", "1", "تعداد صفحهٔ کنار صفحهٔ فعلی"],
      ["summary / label", "متن", "", "خلاصه کنار دکمه‌ها و نام برای صفحه‌خوان"],
      ["variant", "pages | simple", "pages", "شماره‌ها یا «۳ از ۱۲»"],
    ],
    api: [["kashi-change", "بدون href؛ detail: { page }"]],
  },
  "/docs/components/table/": {
    tags: ["kashi-data-table"],
    module: "table",
    html: `<kashi-data-table selectable searchable name="orders">
  <table>
    <caption>سفارش‌های امروز</caption>
    <thead><tr><th data-sort>مشتری</th><th data-sort>شهر</th><th data-sort data-numeric>مبلغ (تومان)</th></tr></thead>
    <tbody>
      <tr data-id="1"><td>عطیه عبائیان</td><td>تهران</td><td>۱٬۲۰۰٬۰۰۰</td></tr>
      <tr data-id="2"><td>سپنتا پویا</td><td>اصفهان</td><td>۹۸۰٬۰۰۰</td></tr>
      <tr data-id="3"><td>مینا کریمی</td><td>شیراز</td><td>۳۵۰٬۰۰۰</td></tr>
    </tbody>
  </table>
</kashi-data-table>`,
    note: "یک `<table>` معمولی را بهتر می‌کند: `th[data-sort]` مرتب‌شدنی، `data-numeric` برای عدد و `tr[data-id]` شناسهٔ ردیف. بدون JavaScript همان جدول با ظاهر کاشی دیده می‌شود.",
    attrs: [
      ["selectable", "بولی", "", "چک‌باکس انتخاب ردیف"],
      ["searchable", "بولی", "", "جستجو بالای جدول"],
      ["name", "متن", "", "شناسهٔ ردیف‌های انتخاب‌شده در فرم"],
      ["compact / striped / sticky-header", "بولی", "", "ظاهر جدول"],
      ["exportable / export-name", "بولی / متن", " / kashi-table", "دکمهٔ خروجی اکسل (xlsx راست‌به‌چپ با تاریخ شمسی)"],
      ["group-by", "متن", "", "گروه‌بندی: کلید یا نوشتهٔ سرستون؛ جمع ستون با data-aggregate=\"sum\" روی th"],
      ["groups-collapsed", "بولی", "", "گروه‌ها بسته شروع شوند"],
      ["th[data-pin] / th[data-editable]", "start | end / بولی", "", "ستون ثابت و ویرایش داخل خانه"],
    ],
    api: [
      ["kashi-cell-edit", "ویرایش یک خانه؛ detail: { id, column, value }"],
      ["element.download(fileName)", "ساخت و دانلود فایل اکسل از ردیف‌های دیده‌شده"],
      ["kashi-change", "انتخاب ردیف؛ detail: { selected }"],
      ["kashi-sort", "detail: { column, direction }"],
      ["element.columns / element.rows", "ساخت جدول از داده: [{ key, header, sortable, numeric, format, pin, editable }]"],
      ["element.selected", "شناسهٔ ردیف‌های انتخاب‌شده"],
    ],
  },
"/docs/components/multi-select/": {
    tags: ["kashi-multi-select"],
    module: "forms",
    html: `<kashi-multi-select label="مهارت‌ها" name="skills" max="4" placeholder="جستجو…">
  <option value="figma" selected>فیگما</option>
  <option value="react">ری‌اکت</option>
  <option value="css" data-description="Cascade Layers">CSS</option>
  <option value="a11y">دسترس‌پذیری</option>
</kashi-multi-select>`,
    note: "گزینه‌ها همان `<option>` معمولی‌اند و `selected` انتخاب اولیه است؛ با `name` هر انتخاب یک فیلد هم‌نام در فرم است.",
    attrs: [
      ["label / hint / error / placeholder", "متن", "", "مثل بقیهٔ فیلدها"],
      ["name", "متن", "", "یک فیلد پنهان برای هر انتخاب"],
      ["max", "عدد", "", "بیشترین تعداد انتخاب"],
      ["disabled", "بولی", "", "غیرفعال"],
    ],
    api: [["kashi-change", "detail: { value: [...] }"], ["element.options / element.value", "گزینه‌ها و انتخاب‌ها با JavaScript"]],
  },
  "/docs/components/slider/": {
    tags: ["kashi-slider"],
    module: "forms",
    html: `<kashi-slider label="حجم صدا" value="40" name="volume"></kashi-slider>
<kashi-slider label="قیمت" range min="0" max="1000000" step="50000" value="200000, 750000" unit="تومان" name="price"></kashi-slider>`,
    note: "روی `input type=range` بومی؛ با `range` دو دستگیره و دو فیلد `name_min` و `name_max` در فرم.",
    attrs: [
      ["label", "متن", "", "برچسب"],
      ["min / max / step", "عدد", "0 / 100 / 1", "محدوده و گام"],
      ["value", "عدد یا «کمینه، بیشینه»", "", "مقدار اولیه"],
      ["range", "بولی", "", "انتخاب بازه با دو دستگیره"],
      ["unit / marks", "متن / «0, 50, 100»", "", "واحد کنار عدد و علامت‌های زیر نوار"],
      ["show-value", "false", "", "پنهان کردن عدد بالای نوار"],
    ],
    api: [["kashi-change", "detail: { value }؛ در range آرایهٔ [کمینه، بیشینه]"]],
  },
  "/docs/components/search-suggest/": {
    tags: ["kashi-search-suggest"],
    module: "commerce",
    html: `<kashi-search-suggest
  placeholder="جستجو در همهٔ کالاها"
  popular="ساعت هوشمند، عروسک، اسکوتر برقی"
  suggestions="ساعت مچی زنانه، ساعت هوشمند، گوشی هوشمند، هدفون بی‌سیم، میز آرایش"
  storage-key="demo-recent"
></kashi-search-suggest>`,
    note: "فهرست‌ها با ویرگول (`,` یا `،`) جدا می‌شوند. با `storage-key` جستجوهای اخیر در مرورگر ذخیره می‌شوند؛ با `action` فرم به همان نشانی و با پارامتر `q` ارسال می‌شود.",
    attrs: [
      ["placeholder", "متن", "", "متن راهنمای فیلد"],
      ["popular", "فهرست", "", "جستجوهای پرطرفدار"],
      ["suggestions", "فهرست", "", "پیشنهادها هنگام تایپ"],
      ["recent", "فهرست", "", "جستجوهای اخیر (اگر storage-key ندارید)"],
      ["storage-key", "متن", "", "ذخیرهٔ خودکار جستجوهای اخیر در localStorage"],
      ["action", "نشانی", "", "ارسال فرم جستجو به این نشانی"],
      ["name", "متن", "q", "نام فیلد در فرم"],
    ],
    api: [["kashi-search", "detail: { query }"], ["kashi-change", "detail: { value }"], [".value", "متن فعلی"]],
  },
  "/docs/components/swatch-group/": {
    tags: ["kashi-swatch-group"],
    module: "commerce",
    html: `<kashi-swatch-group label="رنگ" name="color" value="blue">
  <option value="blue" data-color="#3b6fd4">آبی</option>
  <option value="white" data-color="#ffffff">سفید</option>
  <option value="black" data-color="#111111">مشکی</option>
  <option value="silver" data-color="radial-gradient(circle at 35% 30%, #fff, #a9adb3)">نقره‌ای</option>
</kashi-swatch-group>`,
    note: "هر `<option>` یک نمونه است؛ `data-color` هر مقدار CSS برای background (رنگ یا گرادیان).",
    attrs: [
      ["label", "متن", "", "عنوان گروه"],
      ["value", "فهرست", "", "مقدارهای انتخاب‌شده"],
      ["single", "بولی", "", "فقط یک انتخاب"],
      ["size", "sm | md | lg", "md", "اندازهٔ نمونه‌ها"],
      ["name", "متن", "", "ارسال در فرم"],
    ],
    api: [["kashi-change", "detail: { value: [...] }"], [".value", "آرایهٔ مقدارهای انتخاب‌شده"]],
  },
  "/docs/persian/price-range/": {
    tags: ["kashi-price-range"],
    module: "commerce",
    html: `<kashi-price-range label="قیمت" min="0" max="25000000" step="100000" value="1500000,18000000" name="price"></kashi-price-range>`,
    note: "`value` دو عدد با ویرگول است. با `name`، دو فیلد `name_min` و `name_max` در فرم ارسال می‌شوند.",
    attrs: [
      ["label", "متن", "", "عنوان فیلتر"],
      ["min / max", "عدد", "0 / 100000000", "بازهٔ قیمت ممکن"],
      ["step", "عدد", "1000", "گام اسلایدر و گرد کردن"],
      ["value", "دو عدد", "min,max", "بازهٔ انتخاب‌شده"],
      ["unit", "متن", "تومان", "واحد کنار فیلدها"],
      ["name", "متن", "", "دو فیلد name_min و name_max"],
      ["disabled", "بولی", "", "غیرفعال"],
    ],
    api: [["kashi-change", "detail: { value: [از، تا] }"], [".value", "[از، تا]"]],
  },
  "/docs/components/chips/": {
    tags: ["kashi-chip-group"],
    module: "forms",
    html: `<kashi-chip-group label="دسته‌بندی" name="category">
  <button data-value="all" data-pressed>همه</button>
  <button data-value="new" data-count="12">تازه‌ها</button>
  <button data-value="sale" data-count="5">تخفیف‌دار</button>
</kashi-chip-group>`,
    note: "هر `<button>` یک چیپ است (`data-pressed` برای روشن بودن اولیه، `data-count` برای عدد).",
    attrs: [
      ["label", "متن", "", "نام گروه برای صفحه‌خوان"],
      ["single", "بولی", "", "فقط یک چیپ روشن"],
      ["name", "متن", "", "مقدار چیپ‌های روشن در فرم"],
      ["variant / size", "solid / sm", "", "پررنگ و فشرده"],
    ],
    api: [["kashi-change", "detail: { value: [...] }"]],
  },
  "/docs/components/password-strength/": {
    tags: ["kashi-password-strength"],
    module: "forms",
    html: `<label class="k-label" for="new-password">رمز تازه</label>
<div class="k-input"><input id="new-password" class="k-input__control" type="password" autocomplete="new-password"></div>
<kashi-password-strength for="new-password"></kashi-password-strength>`,
    note: "با `for` به فیلد رمز وصل می‌شود و با هر تایپ به‌روز می‌شود؛ اگر صفحه‌کلید روی فارسی مانده باشد هشدار می‌دهد.",
    attrs: [["for", "شناسهٔ فیلد", "", "فیلد رمز"], ["show-rules", "false", "", "بدون فهرست شرط‌ها"]],
    api: [["element.score(password)", "امتیاز ۰ تا ۴"]],
  },
  "/docs/persian/text-fix/": {
    tags: ["kashi-persian-textarea", "kashi-keyboard-fix"],
    module: "forms",
    html: `<kashi-persian-textarea label="توضیحات" name="body" value="اين متن ، ي و ك عربي دارد"></kashi-persian-textarea>
<kashi-keyboard-fix label="جستجو" value="sghl"></kashi-keyboard-fix>`,
    items: [
      ["kashi-persian-textarea", "متن چندخطی با شمارش و اصلاح ی و ک عربی، نیم‌فاصله، علامت‌ها و ارقام"],
      ["kashi-keyboard-fix", "فیلد متنی که متن تایپ‌شده با صفحه‌کلید انگلیسی را تشخیص می‌دهد («sghl» ← «سلام»)"],
    ],
    attrs: [
      ["label / name / value / placeholder / required", "متن", "", "مثل بقیهٔ فیلدها"],
      ["fix-on-blur", "بولی", "", "متن: اصلاح خودکار هنگام خروج از فیلد"],
      ["fix-digits", "false", "", "متن: ارقام انگلیسی اصلاح نشوند"],
      ["rows", "عدد", "4", "متن: تعداد خط"],
      ["suggest", "always", "auto", "صفحه‌کلید: پیشنهاد برای هر متن لاتین"],
    ],
    api: [["kashi-change", "detail: { value }"]],
  },
  "/docs/components/inline-edit/": {
    tags: ["kashi-inline-edit"],
    module: "forms",
    html: `<kashi-inline-edit label="نام پروژه" value="فروشگاه کاشی"></kashi-inline-edit>`,
    attrs: [["value", "متن", "", "متن فعلی"], ["label", "متن", "متن", "نام برای صفحه‌خوان"], ["placeholder", "متن", "خالی", "وقتی متن خالی است"]],
    api: [
      ["kashi-save", "پیش از ثبت؛ detail: { value, wait }. برای ذخیرهٔ سمت سرور detail.wait(fetch(…)) را صدا بزنید؛ اگر رد شود، خطا نشان داده می‌شود"],
      ["kashi-change", "پس از ثبت؛ detail: { value }"],
      ["element.validate", "تابع اعتبارسنجی؛ پیام خطا برمی‌گرداند"],
    ],
  },
  "/docs/persian/date-range/": {
    tags: ["kashi-date-range-picker"],
    module: "pickers",
    html: `<kashi-date-range-picker label="بازهٔ گزارش" name="report" holidays></kashi-date-range-picker>`,
    note: "با `name` دو فیلد `name_start` و `name_end` با تاریخ میلادی ارسال می‌شوند.",
    attrs: [
      ["label / hint / error", "متن", "بازهٔ تاریخ", "مثل بقیهٔ فیلدها"],
      ["start / end", "2026-03-21", "", "بازهٔ اولیه"],
      ["min / max / holidays / digits", "", "", "مثل انتخاب تاریخ"],
      ["presets", "false", "", "بدون میان‌برهای «۷ روز اخیر» و…"],
      ["fiscal-presets", "بولی یا ۱ تا ۱۲", "", "میان‌برهای فصل و سال مالی؛ عدد = ماه شروع سال مالی"],
      ["today", "YYYY-MM-DD", "امروز", "«امروز» میان‌برها"],
    ],
    api: [["kashi-change", "detail: { start, end, value: { start: \"YYYY-MM-DD\", end } }"], ["element.value", "{ start, end } با Date"]],
  },
  "/docs/persian/time-picker/": {
    tags: ["kashi-time-picker", "kashi-time-clock"],
    module: "time",
    html: `<kashi-time-picker label="ساعت جلسه" value="09:30" name="time"></kashi-time-picker>`,
    note: "تغییرهای روی صفحهٔ ساعت تا «تأیید» ثبت نمی‌شوند؛ مقدار فرم همیشه `HH:MM` با ارقام لاتین است.",
    items: [["kashi-time-picker", "فیلد ساعت با دکمه‌ای که صفحهٔ ساعت را باز می‌کند"], ["kashi-time-clock", "فقط صفحهٔ ساعت، همیشه روی صفحه"]],
    attrs: [
      ["label / hint / error / required / disabled", "", "", "مثل بقیهٔ فیلدها"],
      ["value", "09:30", "", "ساعت با ارقام لاتین"],
      ["min / max", "08:00", "", "بازهٔ مجاز؛ بیرون از آن روی صفحه خط می‌خورد"],
      ["step", "عدد", "5", "گام دقیقه روی صفحه و با ↑↓ در فیلد"],
      ["name / digits / placeholder", "", "", "نام فرم، خط ارقام و متن خالی"],
      ["no-now", "", "", "بدون دکمهٔ «اکنون»"],
      ["view", "hour | minute", "hour", "فقط kashi-time-clock: صفحهٔ ساعت یا دقیقه"],
    ],
    api: [
      ["kashi-change", "detail: { value: \"HH:MM\" }؛ در kashi-time-picker پس از «تأیید» یا تایپ، در kashi-time-clock با هر انتخاب"],
      ["kashi-complete", "فقط kashi-time-clock: دقیقه انتخاب شد"],
      ["element.value", "\"HH:MM\" یا رشتهٔ خالی"],
      ["open() / close()", "باز و بسته کردن صفحهٔ ساعت در kashi-time-picker"],
    ],
  },
  "/docs/persian/month-picker/": {
    tags: ["kashi-month-picker"],
    module: "pickers",
    html: `<kashi-month-picker value="1405-01" name="month"></kashi-month-picker>`,
    attrs: [
      ["value", "1405-01", "", "سال و ماه شمسی"],
      ["min / max", "1404-01", "", "محدودهٔ ماه‌های قابل انتخاب"],
      ["name / label / digits", "", "", "نام فرم، نام صفحه‌خوان و خط ارقام"],
    ],
    api: [["kashi-change", "detail: { value: \"1405-01\", year, month }"]],
  },
  "/docs/components/file-upload/": {
    tags: ["kashi-file-upload"],
    module: "pickers",
    html: `<kashi-file-upload name="documents" accept=".pdf,image/*" max-size="5242880" hint="PDF یا تصویر، حداکثر ۵ مگابایت"></kashi-file-upload>`,
    note: "با `name` فایل‌ها همراه فرم HTML ارسال می‌شوند (فرم با `enctype=\"multipart/form-data\"`). برای بارگذاری فوری `element.uploader` بدهید.",
    attrs: [
      ["accept", ".pdf,image/*", "", "نوع فایل‌های پذیرفته"],
      ["multiple", "false", "", "فقط یک فایل"],
      ["max-size / max-files", "بایت / عدد", "", "بیشترین حجم و تعداد"],
      ["name / hint / label / disabled", "", "", "نام فرم، راهنما و متن دکمه"],
      ["required", "بولی", "", "با name: فرم بدون فایل ارسال نمی‌شود"],
      ["preview", "false", "", "بدون پیش‌نمایش تصویر"],
      ["max-dimension / quality", "پیکسل / ۰ تا ۱", "", "کوچک کردن عکس‌های بزرگ در مرورگر پیش از ارسال"],
    ],
    api: [
      ["element.uploader", "(file, onProgress) => Promise؛ درصد پیشرفت را با onProgress بدهید"],
      ["kashi-change", "detail: { files }"],
      ["element.files", "فایل‌های پذیرفته‌شده"],
    ],
  },
  "/docs/components/color-picker/": {
    tags: ["kashi-color-picker"],
    module: "pickers",
    html: `<kashi-color-picker label="رنگ برند" value="#0b8077" name="brand"></kashi-color-picker>`,
    attrs: [
      ["value", "#0b8077", "#0b8077", "رنگ HEX"],
      ["swatches", "«#0b8077 فیروزه‌ای, …»", "رنگ‌های کاشی", "رنگ‌های پیشنهادی؛ خالی برای هیچ"], // eslint-disable-line kashi/persian-punctuation -- قالب attribute: «,» جداکنندهٔ فهرست است
      ["show-contrast", "false", "", "بدون کنتراست با متن"],
      ["label / hint / name", "", "", "مثل بقیهٔ فیلدها"],
    ],
    api: [["kashi-change", "detail: { value: \"#0b8077\" }"]],
  },
  "/docs/components/charts/": {
    tags: ["kashi-bar-chart", "kashi-line-chart", "kashi-pie-chart", "kashi-bar-list", "kashi-proportion-bar", "kashi-sparkline"],
    module: "charts",
    html: `<kashi-bar-chart label="فروش ماهانه" unit="سفارش" data='[{"label": "فروردین", "value": 120}, {"label": "اردیبهشت", "value": 180}, {"label": "خرداد", "value": 150}]'></kashi-bar-chart>
<kashi-line-chart label="بازدید" labels='["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه"]' series='[{"name": "وب", "values": [40, 65, 58, 80]}, {"name": "اپ", "values": [20, 30, 45, 50]}]'></kashi-line-chart>
<kashi-pie-chart label="منبع ورود" data='[{"label": "جستجو", "value": 520}, {"label": "مستقیم", "value": 310}, {"label": "شبکه‌های اجتماعی", "value": 170}]'></kashi-pie-chart>`,
    note: "عنوان با `label` و داده با ویژگی JSON (`data`، `labels`، `series`) یا با JavaScript (`element.data = …`). هر نمودار جدول هم‌ارز برای صفحه‌خوان دارد.",
    items: [
      ["kashi-bar-chart", "ستونی؛ data، یا انباشته با labels و series"],
      ["kashi-line-chart", "خطی تا چهار سری؛ labels و series"],
      ["kashi-pie-chart", "دونات یا دایره‌ای (variant=\"pie\")؛ data"],
      ["kashi-bar-list", "میله‌های افقی برای رتبه‌بندی؛ data با href اختیاری"],
      ["kashi-proportion-bar", "سهم هر بخش در یک میله؛ data"],
      ["kashi-sparkline", "خط روند کوچک؛ values=\"12, 18, 15\""],
    ],
    attrs: [
      ["label", "متن", "", "عنوان نمودار و نام دسترس‌پذیر"],
      ["data / labels / series", "JSON", "", "داده"],
      ["unit", "متن", "", "واحد کنار اعداد، مثل «سفارش»"],
      ["height", "طول CSS", "", "ارتفاع نمودار ستونی و خطی"],
      ["variant / total-label / size", "pie / متن / پیکسل", "donut / جمع / 176", "نمودار دایره‌ای"], // eslint-disable-line kashi/persian-digits -- مقدار پیش‌فرض attribute، همان‌طور که در HTML نوشته می‌شود
      ["tone / area", "brand | success | error | neutral / false", "brand", "خط روند"],
    ],
    api: [["element.data / series / labels / values", "داده با JavaScript"], ["element.format", "قالب عدد: (n) => \"…\""]],
  },
  "/docs/persian/activity-heatmap/": {
    tags: ["kashi-activity-heatmap"],
    module: "charts",
    html: `<kashi-activity-heatmap year="1405" unit="سفارش" data='{"2026-03-21": 4, "2026-03-22": 9, "2026-04-02": 2, "2026-05-10": 7}'></kashi-activity-heatmap>`,
    attrs: [
      ["data", "JSON", "", "تاریخ میلادی YYYY-MM-DD ← تعداد"],
      ["year", "سال شمسی", "سال جاری", "سال نمایش"],
      ["unit / label", "متن", "فعالیت", "واحد و نام دسترس‌پذیر"],
    ],
    api: [["element.data", "داده با JavaScript"]],
  },
  "/docs/components/command-palette/": {
    tags: ["kashi-command-palette"],
    module: "nav",
    html: `<button class="k-btn k-btn--secondary" data-kashi-command="palette">جستجو <kbd class="k-kbd">Ctrl K</kbd></button>
<kashi-command-palette id="palette">
  <a href="/docs/" data-group="صفحه‌ها">مستندات</a>
  <a href="/docs/web-components/" data-group="صفحه‌ها" data-keywords="html, vue">وب کامپوننت‌ها</a>
  <button data-value="theme" data-group="دستورها" data-shortcut="⌘D">تغییر تم</button>
</kashi-command-palette>`,
    note: "با Ctrl+K یا ⌘K، یا دکمه‌ای با `data-kashi-command`؛ لینک‌ها باز می‌شوند و دکمه‌ها رویداد `kashi-select` می‌فرستند.",
    attrs: [
      ["label / placeholder", "متن", "پالت فرمان", "عنوان و متن فیلد جستجو"],
      ["shortcut", "false", "", "بدون Ctrl+K"],
      ["data-group / data-description / data-shortcut / data-keywords", "روی هر دستور", "", "گروه، توضیح، میان‌بر و کلمه‌های جستجو"],
    ],
    api: [["kashi-select", "detail: { value, item }"], ["element.show() / close()", "باز و بستن"], ["element.items", "دستورها با JavaScript"]],
  },
  "/docs/components/context-menu/": {
    tags: ["kashi-context-menu"],
    module: "nav",
    html: `<kashi-context-menu label="گزینه‌های فایل">
  <div class="k-card" tabindex="0" style="padding: 2rem; text-align: center">روی این کارت راست‌کلیک کنید</div>
  <div data-menu>
    <button data-value="rename">تغییر نام</button>
    <button data-value="copy" data-shortcut="⌘C">کپی</button>
    <hr>
    <button data-value="delete" data-tone="danger">حذف</button>
  </div>
</kashi-context-menu>`,
    note: "محتوا ناحیهٔ کلیک است و گزینه‌ها داخل `<div data-menu>`؛ با کیبورد، کلید ContextMenu یا Shift+F10.",
    attrs: [["label", "متن", "گزینه‌ها", "نام منو"]],
    api: [["kashi-select", "detail: { value }"]],
  },
  "/docs/components/carousel/": {
    tags: ["kashi-carousel"],
    module: "nav",
    html: `<kashi-carousel label="محصولات" per-view="2">
  <div class="k-card" style="padding: 2rem">محصول ۱</div>
  <div class="k-card" style="padding: 2rem">محصول ۲</div>
  <div class="k-card" style="padding: 2rem">محصول ۳</div>
  <div class="k-card" style="padding: 2rem">محصول ۴</div>
</kashi-carousel>`,
    note: "برای گالری عکس: `effect=\"fade\"` محو شدن با opacity، `data-thumb=\"…\"` روی هر اسلاید نوار تصویرهای کوچک، `lightbox` نمای بزرگ و `autoplay` پخش خودکار با دکمهٔ توقف.",
    attrs: [
      ["label", "متن", "", "نام اسلایدر"], ["per-view", "عدد", "1", "تعداد اسلاید در هر نما"], ["dots", "false", "", "بدون نقطه‌ها"],
      ["effect", "slide | fade", "slide", "ریل اسکرولی یا محو شدن اسلایدها روی هم (برای عکس‌های بزرگ)"],
      ["autoplay", "بولی یا میلی‌ثانیه", "", "پخش خودکار؛ بدون عدد هر ۵ ثانیه. با hover، فوکوس و پنهان شدن زبانه مکث می‌کند"],
      ["lightbox", "بولی", "", "نمای بزرگ تمام‌صفحه با کلیک روی اسلاید"],
      ["data-thumb (روی اسلاید)", "نشانی تصویر", "", "تصویر کوچک آن اسلاید"],
    ],
    api: [["element.go(n)", "رفتن به اسلاید n (از صفر)"], ["kashi-change", "detail: { index }"]],
  },
  "/docs/components/toggle-group/": {
    tags: ["kashi-toggle-group", "kashi-toggle"],
    module: "interaction",
    html: `<kashi-toggle-group type="multiple" label="قالب‌بندی متن" value="bold">
  <kashi-toggle value="bold" icon-only label="پررنگ"><b>ب</b></kashi-toggle>
  <kashi-toggle value="italic" icon-only label="کج">ک</kashi-toggle>
  <kashi-toggle value="underline" icon-only label="زیرخط"><u>ز</u></kashi-toggle>
</kashi-toggle-group>
<kashi-toggle variant="outline">سنجاق</kashi-toggle>`,
    items: [["kashi-toggle-group", "گروه با انتخاب تکی یا چندتایی"], ["kashi-toggle", "دکمهٔ تغییر وضعیت"]],
    attrs: [["type", "single | multiple", "", "روی گروه"], ["value", "مقدارها با «,»", "", "روی گروه"], ["label", "متن", "", "نام گروه یا نام دکمهٔ آیکونی"], ["variant", "separate | attached (گروه)، ghost | outline (دکمه)", "", ""], ["required", "بولی", "", "single: همیشه یکی روشن"], ["pressed", "بولی", "", "روی دکمهٔ تنها"], ["icon-only / size / disabled", "", "", ""]],
    api: [["kashi-change", "گروه: detail: { value }، دکمهٔ تنها: { pressed }"], ["element.value", "گروه: رشته یا null، یا آرایه در multiple"]],
  },
  "/docs/components/toolbar/": {
    tags: ["kashi-toolbar", "kashi-menubar"],
    module: "interaction",
    html: `<kashi-menubar label="منوی ویرایشگر" menus='[{"label":"فایل","items":[{"label":"سند تازه","shortcut":"Ctrl+N"},{"label":"ذخیره","shortcut":"Ctrl+S"}]},{"label":"ویرایش","items":[{"label":"برگرداندن","shortcut":"Ctrl+Z"},"separator",{"label":"پیدا کردن"}]}]'></kashi-menubar>
<kashi-toolbar label="قالب‌بندی متن">
  <button class="k-btn k-btn--tertiary k-btn--sm">برگرداندن</button>
  <div class="k-toolbar__separator" role="separator"></div>
  <kashi-toggle value="bold" icon-only label="پررنگ" size="sm"><b>ب</b></kashi-toggle>
  <kashi-toggle value="italic" icon-only label="کج" size="sm">ک</kashi-toggle>
  <div class="k-toolbar__spacer"></div>
  <button class="k-btn k-btn--primary k-btn--sm">انتشار</button>
</kashi-toolbar>`,
    items: [["kashi-toolbar", "نوار ابزار با پیمایش کلیدهای جهت"], ["kashi-menubar", "نوار منو از JSON"]],
    attrs: [["label", "متن", "", "نام نوار (لازم)"], ["orientation", "horizontal | vertical", "horizontal", "نوار ابزار"], ["plain", "بولی", "", "نوار ابزار بدون قاب"], ["overflow", "wrap | menu", "wrap", "کنترل‌هایی که جا نمی‌شوند: خط بعد یا پشت دکمهٔ «بیشتر»"], ["menus", "JSON", "", "منوها: [{ label, items: [{ label, value?, shortcut?, checked?, disabled?, href? } | \"separator\"] }]"]],
    api: [["kashi-select", "نوار منو: detail: { menu, index, value, item }"], ["element.menus", "منوها با JavaScript"]],
  },
  "/docs/components/hover-card/": {
    tags: ["kashi-hover-card"],
    module: "interaction",
    html: `<kashi-hover-card label="پروفایل عطیه عبائیان">
  <a href="#atiyeh">عطیه عبائیان</a>
  <div slot="card">
    <p class="k-hovercard__title">عطیه عبائیان</p>
    <p class="k-hovercard__body">طراح محصول. عضو تیم از مهر ۱۴۰۲.</p>
  </div>
</kashi-hover-card>`,
    note: "اولین فرزند باز کننده است و `<div slot=\"card\">` (یا `<template>`) محتوای کارت.",
    attrs: [["placement", "top | bottom | start | end", "bottom", ""], ["open-delay / close-delay", "میلی‌ثانیه", "500 / 300", ""], ["label", "متن", "", "نام کارت"], ["disabled", "بولی", "", ""]],
    api: [["kashi-toggle", "detail: { open }"]],
  },
  "/docs/components/result/": {
    tags: ["kashi-result"],
    module: "interaction",
    html: `<kashi-result status="payment-success" card>
  <div slot="actions">
    <button class="k-btn k-btn--primary">مشاهدهٔ سفارش</button>
    <button class="k-btn k-btn--secondary">بازگشت به فروشگاه</button>
  </div>
</kashi-result>`,
    note: "فرزندان با `slot=\"details\"`، `slot=\"actions\"` و `slot=\"extra\"` جای خود می‌نشینند.",
    attrs: [["status", "success | error | info | warning | payment-success | payment-failed | 404 | 403 | 500", "", "لازم"], ["heading", "متن", "متن وضعیت", ""], ["description", "متن", "متن وضعیت", "خالی یعنی بدون توضیح"], ["heading-level", "1 تا 4", "2", ""], ["size", "sm | md", "md", ""], ["card", "بولی", "", "با قاب"]],
  },
  "/docs/components/table-of-contents/": {
    tags: ["kashi-toc"],
    module: "interaction",
    html: `<kashi-toc container="main" headings="h2, h3" offset="64" sticky></kashi-toc>`,
    note: "فهرست از headingهای `container` ساخته می‌شود؛ یا `element.items = [{ id, label, level }]`.",
    attrs: [["container", "selector", "main", ""], ["headings", "selector", "h2, h3", ""], ["heading", "متن", "در این صفحه", "عنوان فهرست"], ["offset", "پیکسل", "0", "ارتفاع سرتیتر ثابت"], ["scroll-root", "selector", "", "جعبهٔ اسکرول‌شونده؛ پیش‌فرض صفحه"], ["sticky / plain", "بولی", "", ""]],
    api: [["kashi-change", "detail: { id } بخش فعال"], ["element.items", "بخش‌ها با JavaScript"]],
  },
  "/docs/components/mention-input/": {
    tags: ["kashi-mention-input"],
    module: "compose",
    html: `<kashi-mention-input id="mention-demo" label="نظر" placeholder="با @ کسی را خبر کنید"></kashi-mention-input>
<script>
  document.getElementById("mention-demo").options = [
    { id: "u1", label: "عطیه_عبائیان", description: "طراح محصول", keywords: ["atiyeh"] },
    { id: "u2", label: "سپنتا_پویا", description: "توسعه‌دهندهٔ ارشد", keywords: ["sepanta"] },
  ];
</script>`,
    note: "افراد با `element.options`: آرایه یا تابعی که Promise برمی‌گرداند.",
    attrs: [...FIELD, ["trigger", "نویسه", "@", ""], ["rows", "عدد", "3", ""]],
    api: [["kashi-change", "detail: { value, mentions }"], ["kashi-mention", "detail: { option }"], ["element.options", "افراد"], ["element.mentions", "اشاره‌هایی که در متن هستند"]],
  },
  "/docs/components/emoji-picker/": {
    tags: ["kashi-emoji-picker"],
    module: "compose",
    html: `<kashi-emoji-picker inline></kashi-emoji-picker>`,
    attrs: [["categories", "دسته‌ها با «,»", "همه", "smileys,people,nature,food,…"], ["recent-key", "کلید localStorage", "kashi-emoji-recent", "خالی یعنی بدون «اخیر»"], ["inline", "بولی", "", "بدون سایه"]],
    api: [["kashi-select", "detail: { emoji, name, item }"], ["element.items", "فهرست سفارشی"]],
  },
  "/docs/components/date-time-picker/": {
    tags: ["kashi-date-time-picker"],
    module: "compose",
    html: `<kashi-date-time-picker label="زمان نوبت" min-time="08:00" max-time="20:00" step="30" name="appointment"></kashi-date-time-picker>`,
    note: "از `kashi-date-picker` و `kashi-time-input` ساخته شده؛ مقدار رشتهٔ محلی مثل `2026-12-15T10:30` است.",
    attrs: [["label", "متن", "", "عنوان گروه (legend)"], ["value", "YYYY-MM-DDTHH:MM", "", ""], ["min / max", "YYYY-MM-DD", "", "بازهٔ تاریخ"], ["min-time / max-time", "HH:MM", "", "ساعت کاری"], ["step", "دقیقه", "15", ""], ["default-time", "HH:MM", "09:00", ""], ["name / required / disabled / hint / error / digits", "", "", ""]],
    api: [["kashi-change", "detail: { value, date }"], ["element.valueAsDate", "همان مقدار به شکل Date"]],
  },
  "/docs/components/event-calendar/": {
    tags: ["kashi-event-calendar"],
    module: "compose",
    html: `<kashi-event-calendar date="2026-12-15" events='[{"id":"e1","title":"جلسهٔ هفتگی تیم","start":"2026-12-15T10:00","end":"2026-12-15T11:00"},{"id":"e2","title":"دمو برای مشتری","start":"2026-12-16T14:00","tone":"success"},{"id":"e3","title":"سفر کاری شیراز","start":"2026-12-18","end":"2026-12-20","allDay":true,"tone":"info"}]'></kashi-event-calendar>`,
    note: "نمای هفتهٔ نسخهٔ HTML فهرست روزبه‌روز است؛ نمای ساعت‌به‌ساعت فقط در React است.",
    attrs: [["events", "JSON", "", "[{ id, title, start, end?, allDay?, tone? }]"], ["view", "month | week", "month", ""], ["date", "YYYY-MM-DD", "امروز", "ماه یا هفتهٔ نمایش"], ["holidays", "بولی", "true", "تعطیلات رسمی"], ["max-per-day", "عدد", "3", ""], ["heading-level", "2 تا 4", "2", ""]],
    api: [["kashi-date-click", "detail: { date, value }"], ["kashi-event-click", "detail: { event }"], ["kashi-date-change", "detail: { date, value } ماه عوض شد"], ["element.events", "رویدادها با JavaScript"]],
  },
  "/docs/components/diff-viewer/": {
    tags: ["kashi-diff-viewer"],
    module: "compose",
    html: `<kashi-diff-viewer heading="settings.json" layout="split">
  <template data-before>
"version": "1.4.0",
"currency": "IRR",
"timeout": 30</template>
  <template data-after>
"version": "1.5.0",
"currency": "IRR",
"timeout": 45,
"retry": 2</template>
</kashi-diff-viewer>`,
    note: "متن‌ها در دو `<template data-before>` و `<template data-after>` یا با `element.oldText` و `element.newText` (نام‌های before و after متدهای DOM هستند).",
    attrs: [["heading", "متن", "", ""], ["layout", "unified | split", "unified", ""], ["context", "عدد یا all", "3", ""], ["ignore-whitespace", "بولی", "", ""], ["line-numbers", "false", "", "پنهان کردن شمارهٔ خط"]],
    api: [["element.oldText / newText", "دو متن"]],
  },
  "/docs/components/json-viewer/": {
    tags: ["kashi-json-viewer"],
    module: "compose",
    html: `<kashi-json-viewer heading="GET /api/orders/12" expand-depth="2">{"id": 12, "status": "paid", "items": [{"sku": "KSH-101", "qty": 2}], "coupon": null}</kashi-json-viewer>`,
    note: "متن JSON داخل عنصر یا در ویژگی `json`؛ یا داده با `element.data`.",
    attrs: [["json", "متن JSON", "", ""], ["heading", "متن", "", ""], ["expand-depth", "عدد", "1", ""], ["root-name", "متن", "$", ""], ["no-copy / no-controls", "بولی", "", ""]],
    api: [["kashi-copy", "detail: { path }"], ["element.data", "داده با JavaScript"]],
  },
  "/docs/components/tree-view/": {
    tags: ["kashi-tree-view"],
    module: "nav",
    html: `<kashi-tree-view label="فایل‌های پروژه" expanded="src" selected="app">
  <ul>
    <li data-id="src">src
      <ul>
        <li data-id="app" data-meta="۲ کیلوبایت">App.tsx</li>
        <li data-id="main">main.tsx</li>
      </ul>
    </li>
    <li data-id="readme">README.md</li>
  </ul>
</kashi-tree-view>`,
    note: "ساختار همان فهرست تودرتوی `<ul>` و `<li>` است (`data-id`، `data-meta`، `data-disabled`، `data-leaf`) یا `element.items`.",
    attrs: [["label", "متن", "", "نام درخت"], ["selected", "شناسه", "", "گرهٔ انتخاب‌شده"], ["expanded", "شناسه‌ها با «,»", "", "گره‌های باز"], ["checkable", "بولی", "", "چک‌باکس کنار هر گره، با حالت نیمه‌تیک والد"], ["checked", "شناسه‌ها با «,»", "", "گره‌های تیک‌خورده"], ["check-strategy", "child | parent | all", "child", "مقدار: فقط برگ‌ها، والد کامل به‌جای فرزندانش، یا همه"]],
    api: [["kashi-change", "detail: { value, node }؛ با checkable: { value: [...], nodes }"], ["kashi-expand", "detail: { expanded: [...] }"], ["element.items", "درخت با JavaScript: [{ id, label, isLeaf, children }]"], ["element.checked", "آرایهٔ گره‌های تیک‌خورده"], ["element.loadChildren", "async (node) => [...] هنگام باز شدن گره؛ اگر خطا بدهد گره بسته می‌شود و kashi-load-error می‌آید"]],
  },
  "/docs/components/description-list/": {
    tags: ["kashi-description-list"],
    module: "description-list",
    html: `<kashi-description-list heading="سفارش ۱۴۰۵-۰۹۸۱" columns="2" variant="bordered">
  <div data-label="مشتری">عطیه عبائیان</div>
  <div data-label="وضعیت"><span class="k-badge k-badge--success">پرداخت‌شده</span></div>
  <div data-label="کد رهگیری" data-copyable>58392017</div>
  <div data-label="کد تخفیف"></div>
  <div data-label="نشانی" data-span="full">تهران، خیابان ولیعصر، پلاک ۱۲</div>
</kashi-description-list>`,
    note: "هر ردیف یک `<div data-label>` است؛ محتوای HTML (مثل نشان) حفظ می‌شود. مقدار خالی «—» نشان داده و برای صفحه‌خوان «ثبت نشده» خوانده می‌شود.",
    attrs: [
      ["heading / heading-level", "متن / ۲ تا ۶", "۳", "عنوان بخش و سطح آن"],
      ["columns", "عدد", "2", "تعداد ستون‌ها"],
      ["layout", "horizontal | vertical", "horizontal", "برچسب کنار یا بالای مقدار"],
      ["variant", "plain | bordered", "plain", "با حاشیه و پس‌زمینهٔ برچسب"],
      ["size", "sm | md | lg", "md", "فاصله‌ها و اندازهٔ متن"],
      ["label-width", "طول CSS", "9rem", "پهنای برچسب در چینش افقی"],
      ["collapse-below", "sm | md | lg | none", "md", "زیر این پهنای ظرف، تک‌ستونی می‌شود"],
      ["empty", "متن", "—", "نشانهٔ مقدار خالی"],
      ["data-span (روی ردیف)", "عدد یا full", "1", "چند ستون بگیرد"],
      ["data-copyable / data-copy (روی ردیف)", "بولی / متن", "", "دکمهٔ کپی؛ data-copy متن کپی را جدا می‌کند"],
      ["data-hint (روی ردیف)", "متن", "", "توضیح کوچک زیر مقدار"],
    ],
    api: [["element.items", "ردیف‌ها با JavaScript: [{ label, value?, html?, span?, copyable?, hint? }]"], ["kashi-copy", "detail: { text, label }"]],
  },
  "/docs/components/cascader/": {
    tags: ["kashi-cascader"],
    module: "cascader",
    html: `<kashi-cascader label="محل تحویل" name="place" level-labels="استان، شهر، منطقه" value="tehran/tehran-city">
  <ul>
    <li data-value="tehran">تهران
      <ul>
        <li data-value="tehran-city">تهران
          <ul>
            <li data-value="d1">منطقهٔ ۱</li>
            <li data-value="d2">منطقهٔ ۲</li>
          </ul>
        </li>
        <li data-value="shemiranat">شمیرانات</li>
      </ul>
    </li>
    <li data-value="isfahan">اصفهان
      <ul><li data-value="kashan" data-keywords="kashan">کاشان</li></ul>
    </li>
  </ul>
</kashi-cascader>`,
    note: "گزینه‌ها فهرست تودرتوی `<ul>` و `<li data-value>` است (`data-disabled`، `data-leaf`، `data-keywords`) یا `element.options`. با `name`، مسیر با «/» جدا شده در فرم ارسال می‌شود.",
    attrs: [
      ["label / hint / error", "متن", "", "برچسب، راهنما و پیام خطا"],
      ["value", "مسیر با «/»", "", "مسیر انتخاب‌شده، مثل tehran/tehran-city"],
      ["level-labels", "نام‌ها با «،»", "سطح ۱، سطح ۲…", "نام ستون‌ها برای صفحه‌خوان"],
      ["change-on-select", "بولی", "", "هر سطح قابل انتخاب است"],
      ["searchable", "true | false", "true", "جستجو در همهٔ سطح‌ها با تایپ"],
      ["placeholder / empty-message", "متن", "", ""],
      ["name / required / disabled / readonly", "", "", "مثل فیلدهای فرم"],
    ],
    api: [
      ["element.options", "گزینه‌ها: [{ value, label, children?, isLeaf?, disabled?, keywords? }]"],
      ["element.loadChildren", "async (option, path) => [...]؛ زیرشاخه هنگام باز شدن"],
      ["element.value", "آرایهٔ مسیر، مثل [\"tehran\", \"tehran-city\"]"],
      ["element.selectedOptions", "گزینه‌های مسیر انتخاب‌شده"],
      ["kashi-change", "detail: { value, path }"],
    ],
  },
  "/docs/components/tree-select/": {
    tags: ["kashi-tree-select"],
    module: "tree-select",
    html: `<kashi-tree-select label="دسترسی به واحدها" multiple name="units" expanded="sales" value="east,west">
  <ul>
    <li data-id="sales" data-meta="۴۲ نفر">فروش
      <ul>
        <li data-id="east">شرق کشور</li>
        <li data-id="west">غرب کشور</li>
        <li data-id="online" data-disabled>فروش آنلاین</li>
      </ul>
    </li>
    <li data-id="hr">منابع انسانی</li>
  </ul>
</kashi-tree-select>`,
    note: "درخت همان فهرست تودرتوی `<ul>` و `<li data-id>` است (`data-meta`، `data-disabled`، `data-leaf`، `data-keywords`) یا `element.items`. در چندتایی برای هر مقدار یک فیلد پنهان با `name` ساخته می‌شود.",
    attrs: [
      ["label / hint / error / placeholder", "متن", "", ""],
      ["multiple", "بولی", "", "چند انتخاب با چک‌باکس والد و فرزند"],
      ["value", "شناسه‌ها با «,»", "", "مقدار انتخاب‌شده"],
      ["check-strategy", "child | parent | all", "child", "در چندتایی چه شناسه‌هایی در مقدار بیاید"],
      ["selectable-parents", "true | false", "true", "در تک‌انتخابی، والد هم انتخاب‌شدنی باشد"],
      ["expanded", "شناسه‌ها با «,»", "", "گره‌های باز در شروع"],
      ["max-tags", "عدد", "", "بیشترین برچسب نمایش‌داده؛ بقیه «+۲»"],
      ["searchable", "true | false", "true", ""],
      ["name / required / disabled / readonly", "", "", ""],
    ],
    api: [
      ["element.items", "درخت: [{ id, label, children?, isLeaf?, disabled?, meta?, keywords? }]"],
      ["element.loadChildren", "async (node) => [...]؛ زیرشاخه هنگام باز شدن"],
      ["element.value", "تک‌انتخابی: شناسه؛ چندتایی: آرایه"],
      ["element.close()", "بستن درخت"],
      ["kashi-change", "detail: { value, nodes }"],
    ],
  },
  "/docs/components/transfer-list/": {
    tags: ["kashi-transfer-list"],
    module: "transfer",
    html: `<kashi-transfer-list aria-label="دسترسی‌های نقش پشتیبان" name="permissions" source-title="همهٔ دسترسی‌ها" target-title="دسترسی‌های نقش" show-move-all>
  <option value="orders.read" selected>دیدن سفارش‌ها</option>
  <option value="orders.edit">ویرایش سفارش‌ها</option>
  <option value="orders.refund" data-description="فقط با تأیید مدیر مالی">بازپرداخت</option>
  <option value="users.manage" disabled>مدیریت کاربران</option>
</kashi-transfer-list>`,
    note: "هر مورد یک `<option>` است؛ `selected` یعنی در فهرست دوم، `disabled` یعنی جابه‌جا نمی‌شود. با `name` برای هر مورد فهرست دوم یک فیلد پنهان ساخته می‌شود.",
    attrs: [
      ["source-title / target-title", "متن", "موجود / انتخاب‌شده", "عنوان دو فهرست"],
      ["value", "کلیدها با «,»", "", "موارد فهرست دوم"],
      ["show-move-all", "بولی", "", "دکمه‌های انتقال همه"],
      ["searchable", "true | false", "true", "جستجو در هر فهرست"],
      ["height", "طول CSS", "17rem", "ارتفاع هر فهرست"],
      ["empty-message", "متن", "", "متن فهرست خالی"],
      ["name / disabled / aria-label", "", "", "aria-label نقش group می‌دهد"],
    ],
    api: [["element.items", "موارد: [{ key, label, description?, disabled?, keywords? }]"], ["element.value", "آرایهٔ کلیدهای فهرست دوم"], ["kashi-change", "detail: { value, moved, direction }"]],
  },
  "/docs/components/filter-builder/": {
    tags: ["kashi-filter-builder"],
    module: "filter-builder",
    html: `<kashi-filter-builder aria-label="فیلتر سفارش‌ها" name="filter"
  fields='[{"name":"status","label":"وضعیت","type":"select","options":[{"value":"active","label":"فعال"},{"value":"pending","label":"در انتظار"}]},{"name":"amount","label":"مبلغ","type":"money"},{"name":"date","label":"تاریخ","type":"date"},{"name":"customer","label":"مشتری","type":"text"}]'
  value='{"combinator":"and","rules":[{"field":"status","operator":"eq","value":"active"},{"field":"amount","operator":"gt","value":10000000}]}'>
</kashi-filter-builder>`,
    note: "فیلدها و مقدار از نوع JSON هستند؛ مقدار همان ساختار `FilterGroup` در React است و با `matchFilter` از `@kashi-ui/persian` روی ردیف‌ها (در مرورگر یا سرور) اجرا می‌شود. تاریخ‌ها با `kashi-date-picker` انتخاب می‌شوند.",
    attrs: [
      ["fields", "JSON", "", "[{ name, label, type: text | number | money | date | select, options?, operators?, unit? }]"],
      ["value", "JSON", "", "{ combinator: and | or, rules: [...] }"],
      ["max-depth", "عدد", "2", "عمق گروه‌ها؛ ۱ یعنی بدون گروه تودرتو"],
      ["summary", "true | false", "true", "خلاصهٔ فارسی زیر شرط‌ها"],
      ["symbols", "بولی", "", "خلاصه با = و > به‌جای «برابر» و «بیشتر از»"],
      ["name", "متن", "", "فیلد پنهان با مقدار JSON برای فرم"],
      ["disabled / aria-label", "", "", ""],
    ],
    api: [["element.fields / element.value", "با JavaScript"], ["element.summary", "خلاصهٔ فارسی فیلتر فعلی"], ["kashi-change", "detail: { value, summary }"]],
  },
  "/docs/components/tour/": {
    tags: ["kashi-tour"],
    module: "nav",
    html: `<button class="k-btn k-btn--primary" id="tour-start" data-kashi-tour="intro">شروع تور</button>
<kashi-tour id="intro">
  <div data-target="#tour-start" data-title="شروع از اینجا">با این دکمه تور دوباره شروع می‌شود.</div>
  <div data-target=".page-head h1" data-title="عنوان صفحه">نام کامپوننت و توضیح کوتاهش.</div>
</kashi-tour>`,
    note: "هر مرحله یک `<div data-target data-title>` است؛ با دکمه‌ای با `data-kashi-tour` یا `element.start()` شروع می‌شود.",
    attrs: [["data-target / data-title", "روی هر مرحله", "", "انتخابگر CSS بخش و عنوان مرحله"]],
    api: [["element.start() / stop()", "شروع و پایان"], ["kashi-finish", "پس از آخرین مرحله"], ["element.steps", "مراحل با JavaScript: [{ target, title, content }]"]],
  },
  "/docs/components/splitter/": {
    tags: ["kashi-splitter"],
    module: "nav",
    html: `<kashi-splitter size="35" height="12rem">
  <div style="padding: 1rem">فهرست</div>
  <div style="padding: 1rem">جزئیات</div>
</kashi-splitter>`,
    attrs: [
      ["size", "درصد", "40", "اندازهٔ اولیهٔ پنل اول"],
      ["min / max", "درصد", "15 / 85", "محدودهٔ اندازه"],
      ["orientation", "vertical", "", "پنل‌ها زیر هم"],
      ["height / label", "طول CSS / متن", "", "ارتفاع و نام جداکننده"],
      ["collapsible", "start | end", "", "پنلی که با Enter یا دوبار کلیک بسته می‌شود"],
    ],
    api: [["kashi-change", "detail: { value }؛ در حالت بسته ۰ (یا ۱۰۰ برای end)"], ["element.collapsed", "خواندن یا عوض کردن حالت بسته"]],
  },
  "/docs/components/side-nav/": {
    tags: ["kashi-side-nav"],
    module: "nav",
    html: `<kashi-side-nav>
  <nav class="k-sidenav" aria-label="اصلی">
    <ul class="k-sidenav__group" role="list">
      <li><a class="k-sidenav__item" href="#" aria-current="page"><span class="k-sidenav__text">داشبورد</span></a></li>
      <li><button type="button" class="k-sidenav__item" aria-expanded="false" aria-controls="nav-orders"><span class="k-sidenav__text">سفارش‌ها</span></button>
        <ul class="k-sidenav__sub" id="nav-orders" role="list" hidden>
          <li><a class="k-sidenav__item" href="#"><span class="k-sidenav__text">همه</span></a></li>
          <li><a class="k-sidenav__item" href="#"><span class="k-sidenav__text">در انتظار</span></a></li>
        </ul>
      </li>
    </ul>
  </nav>
</kashi-side-nav>`,
    note: "همان HTML منوی کناری (تب HTML بالای صفحه) را داخلش بگذارید؛ زیرمنوها با کلیک باز و بسته می‌شوند.",
    attrs: [["collapsed", "بولی", "", "فقط آیکون‌ها، با نام در راهنما"]],
    api: [["kashi-toggle", "باز و بسته شدن زیرمنو؛ detail: { id, open }"]],
  },
  "/docs/components/input/": {
    tags: ["kashi-input", "kashi-textarea"],
    module: "basic",
    html: `<kashi-input label="ایمیل" name="email" type="email" placeholder="you@example.com" clearable></kashi-input>
<kashi-input label="رمز عبور" name="password" type="password" hint="حداقل ۸ نویسه"></kashi-input>
<kashi-textarea label="توضیحات" name="bio" maxlength="200" show-count optional></kashi-textarea>`,
    note: "`input` و `textarea` واقعی داخل عنصرند و با `name` مستقیم در فرم ارسال می‌شوند؛ ویژگی‌هایی مثل `type`، `maxlength` و `autocomplete` همان‌جا می‌روند.",
    items: [
      ["kashi-input", "فیلد یک‌خطی؛ با type=\"password\" دکمهٔ نمایش رمز"],
      ["kashi-textarea", "متن چندخطی؛ rows و autoresize"],
    ],
    attrs: [
      ["label / hint / error / placeholder", "متن", "", "برچسب، راهنما، خطا و متن خالی"],
      ["type / name / value / autocomplete / inputmode", "", "text", "مثل input معمولی"],
      ["clearable", "بولی", "", "دکمهٔ پاک کردن وقتی متن دارد"],
      ["revealable", "false", "", "رمز بدون دکمهٔ نمایش"],
      ["show-count / maxlength", "بولی / عدد", "", "شمارندهٔ نویسه، مثل «۱۲ / ۲۰۰»"],
      ["loading", "بولی", "", "اسپینر در انتهای فیلد، مثلاً هنگام بررسی نام کاربری"],
      ["variant", "code", "", "کد، کلید و شناسه: تک‌فاصله و چپ‌به‌راست، placeholder فارسی"],
      ["optional", "متن", "اختیاری", "نشان «اختیاری» کنار برچسب"],
      ["size / required / disabled / readonly", "sm | lg / بولی", "", "اندازه و حالت‌ها"],
    ],
    api: [["kashi-change", "با هر تایپ؛ detail: { value }"], ["kashi-clear", "پس از پاک کردن با دکمه"]],
  },
  "/docs/components/banner/": {
    tags: ["kashi-banner"],
    module: "basic",
    html: `<kashi-banner tone="brand" dismissible remember="v25">
  نسخهٔ <strong>۰.۲۵</strong> منتشر شد: همهٔ کامپوننت‌ها حالا بدون React هم هستند.
  <a slot="actions" class="k-btn k-btn--secondary k-btn--sm" href="/docs/web-components/">ببینید</a>
</kashi-banner>`,
    note: "متن خود عنصر است؛ عنصرهای `slot=\"actions\"` کنار متن و `slot=\"icon\"` پیش از آن می‌آیند. با `remember` بستن اطلاعیه در همان مرورگر یادش می‌ماند.",
    attrs: [
      ["tone", "brand | warning | error", "neutral", "رنگ اطلاعیه"],
      ["dismissible", "بولی", "", "دکمهٔ بستن"],
      ["remember", "کلید", "", "پس از بستن، دیگر نمایش داده نشود (localStorage)"],
      ["flush", "بولی", "", "بدون حاشیه و گوشه، برای بالای صفحه"],
      ["label / close-label", "متن", "اطلاعیه / بستن اطلاعیه", "نام‌ها برای صفحه‌خوان"],
    ],
    api: [["kashi-close", "پیش از بستن؛ با event.preventDefault() بسته نمی‌شود"], ["element.close()", "بستن با JavaScript"]],
  },
  "/docs/persian/appointment/": {
    tags: ["kashi-appointment-picker"],
    module: "appointment",
    html: `<kashi-appointment-picker name="visit" from="09:00" to="17:00" step="30" booked='{"2026-11-04": ["09:30", "10:00"]}'></kashi-appointment-picker>`,
    note: "با `name` دو فیلد `visit_date` و `visit_time` ارسال می‌شوند؛ ساعت‌های دلخواه هر روز با `element.getSlots`.",
    attrs: [
      ["start", "YYYY-MM-DD", "امروز", "اولین روز"],
      ["days", "عدد", "7", "تعداد روزها"],
      ["from / to / step", "HH:MM / دقیقه", "09:00 / 17:00 / 30", "ساعت کاری و طول هر نوبت"],
      ["booked", "JSON", "", "نوبت‌های پر: {\"2026-11-04\": [\"09:30\"]}"],
      ["closed", "false", "", "همهٔ روزها باز، حتی جمعه و تعطیلات"],
      ["value", "«2026-11-04 10:30»", "", "نوبت اولیه"],
      ["label / name / digits", "", "انتخاب نوبت", "برچسب، نام فرم و خط ارقام"],
    ],
    api: [
      ["kashi-change", "detail: { date: \"YYYY-MM-DD\", time, value }"],
      ["element.getSlots", "(date) => [\"09:00\", { time, available }]"],
      ["element.isClosed", "(date) => boolean برای روزهای تعطیل دلخواه"],
      ["element.value", "{ date, time }"],
    ],
  },
  "/docs/components/badge/": {
    tags: ["kashi-badge"],
    module: "content",
    html: `<kashi-badge tone="success" dot>فعال</kashi-badge>
<kashi-badge tone="brand" variant="solid">جدید</kashi-badge>
<kashi-badge tone="warning" variant="outline">در انتظار</kashi-badge>
<kashi-badge removable>تهران</kashi-badge>`,
    note: "متن خود عنصر متن نشان است و `slot=\"icon\"` آیکون پیش از آن. با `removable`، رویداد `kashi-remove` قابل لغو است و بدون لغو خود نشان حذف می‌شود.",
    attrs: [
      ["tone", "neutral | brand | info | success | warning | error", "neutral", "رنگ"],
      ["variant", "soft | solid | outline", "soft", "ظاهر"],
      ["size", "sm | md | lg", "md", "اندازه"],
      ["dot / square", "بولی", "", "نقطهٔ رنگی و گوشهٔ کم"],
      ["removable / remove-label", "بولی / متن", "حذف {متن}", "دکمهٔ حذف، مثل برچسب فیلتر"],
      ["pulse", "بولی", "", "نقطهٔ تپنده"],
      ["count / max", "عدد", "99", "شمارنده؛ بیشتر از max به شکل «۹۹+»"],
    ],
    api: [["kashi-remove", "پیش از حذف؛ با event.preventDefault() حذف نمی‌شود"]],
  },
  "/docs/components/avatar/": {
    tags: ["kashi-avatar", "kashi-avatar-group"],
    module: "content",
    html: `<kashi-avatar name="عطیه عبائیان" color="auto" status="online"></kashi-avatar>
<kashi-avatar name="سپنتا پویا" size="lg" brand></kashi-avatar>
<kashi-avatar-group max="3">
  <kashi-avatar name="مریم کاظمی" color="auto"></kashi-avatar>
  <kashi-avatar name="رضا احمدی" color="auto"></kashi-avatar>
  <kashi-avatar name="نگار صادقی" color="auto"></kashi-avatar>
  <kashi-avatar name="حسین نوری" color="auto"></kashi-avatar>
</kashi-avatar-group>`,
    items: [
      ["kashi-avatar", "تصویر یا حروف اول؛ اگر تصویر بارگذاری نشود حروف اول می‌آید"],
      ["kashi-avatar-group", "آواتارهای روی هم؛ با max بقیه «+n» می‌شوند"],
    ],
    attrs: [
      ["name", "متن", "", "نام شخص؛ برای صفحه‌خوان و حروف اول. بدون نام و تصویر آیکون کاربر می‌آید"],
      ["src", "نشانی", "", "تصویر"],
      ["size", "xs | sm | md | lg | xl | 2xl", "md", "اندازه"],
      ["color", "auto | brand | info | success | warning | error", "neutral", "auto یعنی رنگ ثابت از روی نام"],
      ["status / status-label", "online | offline | busy | away", "", "نشان وضعیت"],
      ["square / brand", "بولی", "", "گوشهٔ کم و رنگ برند"],
      ["max / more-label", "عدد / متن", "", "kashi-avatar-group: حداکثر تعداد و برچسب «+n» ({n})"],
    ],
  },
  "/docs/components/divider/": {
    tags: ["kashi-divider"],
    module: "content",
    html: `<kashi-divider></kashi-divider>
<kashi-divider label="یا"></kashi-divider>`,
    note: "کلید میان‌بر فقط CSS است: `<kbd class=\"k-kbd\">Ctrl</kbd>`.",
    attrs: [
      ["label", "متن", "", "متن وسط خط"],
      ["vertical", "بولی", "", "جداکنندهٔ عمودی داخل ردیف"],
      ["variant / align", "dashed | star / start | end", "", "شکل خط و جای متن"],
    ],
  },
  "/docs/components/skeleton/": {
    tags: ["kashi-skeleton"],
    module: "content",
    html: `<div aria-busy="true" style="display: flex; gap: 0.75rem; align-items: center">
  <kashi-skeleton circle width="48"></kashi-skeleton>
  <div style="flex: 1"><kashi-skeleton lines="2"></kashi-skeleton></div>
</div>`,
    note: "اسکلت تزئینی است؛ روی ظرف والد `aria-busy=\"true\"` بگذارید.",
    attrs: [
      ["width / height", "عدد (پیکسل) یا اندازهٔ CSS", "", "ابعاد"],
      ["circle", "بولی", "", "دایره، مثل جای آواتار"],
      ["lines", "عدد", "", "چند خط متن"],
      ["animation", "wave | pulse | none", "wave", "نوع حرکت"],
    ],
  },
  "/docs/components/card/": {
    tags: ["kashi-card"],
    module: "content",
    html: `<kashi-card heading="اشتراک سالانه" description="تمدید خودکار در ۱ فروردین" style="max-width: 22rem">
  <button slot="actions" class="k-btn k-btn--tertiary k-btn--sm">ویرایش</button>
  <p>۱۲ ماه دسترسی کامل به همهٔ امکانات، با پشتیبانی تلفنی.</p>
  <div slot="footer"><button class="k-btn k-btn--primary k-btn--sm">تمدید</button></div>
</kashi-card>`,
    note: "محتوای خود عنصر بدنهٔ کارت است؛ `slot=\"media\"` تصویر بالا، `slot=\"actions\"` دکمه‌های سربرگ و `slot=\"footer\"` پایین کارت.",
    attrs: [
      ["heading / description", "متن", "", "عنوان و توضیح سربرگ"],
      ["heading-level", "۱ تا ۶", "3", "سطح عنوان، هماهنگ با ساختار صفحه"],
      ["variant", "outlined | elevated | filled", "outlined", "ظاهر"],
      ["padding", "none | sm | md | lg", "md", "فاصلهٔ داخلی"],
      ["flat / interactive", "بولی", "", "بدون سایه و قابل‌کلیک (با a.k-card__link داخلش)"],
      ["selected / loading", "بولی", "", "قاب انتخاب و نوار بارگذاری"],
      ["disabled", "بولی", "", "کم‌رنگ؛ لینک و دکمهٔ داخلش کار نمی‌کند"],
      ["orientation", "vertical | horizontal", "vertical", "تصویر بالا یا کنار متن"],
    ],
  },
  "/docs/components/empty-state/": {
    tags: ["kashi-empty-state"],
    module: "content",
    html: `<kashi-empty-state preset="no-results" bordered>
  <button slot="actions" class="k-btn k-btn--secondary k-btn--sm">پاک کردن فیلترها</button>
</kashi-empty-state>`,
    attrs: [
      ["preset", "no-data | no-results | error | offline | no-access | done", "", "آیکون، عنوان و توضیح آماده (فارسی و انگلیسی)"],
      ["heading / description", "متن", "", "عنوان و توضیح دلخواه"],
      ["size", "sm | md | lg", "md", "اندازه"],
      ["bordered", "بولی", "", "قاب خط‌چین"],
    ],
    note: "`slot=\"actions\"` دکمه‌ها و `slot=\"icon\"` آیکون دلخواه.",
  },
  "/docs/components/stat-card/": {
    tags: ["kashi-stat-card"],
    module: "content",
    html: `<kashi-stat-card label="فروش این ماه" value="۴۸٬۲۰۰٬۰۰۰" unit="تومان" change="12.5" caption="نسبت به ماه قبل" style="max-width: 18rem"></kashi-stat-card>`,
    note: "بقیهٔ محتوای عنصر (مثلاً `<kashi-sparkline>`) پایین کارت می‌آید؛ `slot=\"icon\"` آیکون کنار برچسب.",
    attrs: [
      ["label / value / unit", "متن", "", "نام شاخص، عدد و واحد"],
      ["change", "عدد", "", "درصد تغییر؛ مثبت افزایش، منفی کاهش"],
      ["invert-trend", "بولی", "", "کاهش خوب است، مثل نرخ خطا"],
      ["caption", "متن", "", "متن کنار روند"],
      ["loading", "بولی", "", "aria-busy هنگام بارگذاری"],
      ["variant", "card | tinted | plain", "card", "ظاهر"],
      ["size", "sm | md", "md", "اندازه"],
    ],
  },
  "/docs/components/alert/": {
    tags: ["kashi-alert"],
    module: "content",
    html: `<kashi-alert tone="warning" heading="پرداخت در انتظار تأیید" dismissible>
  تأیید بانک ممکن است تا ۷۲ ساعت طول بکشد.
  <a slot="actions" class="k-btn k-btn--secondary k-btn--sm" href="#">پیگیری</a>
</kashi-alert>`,
    note: "متن خود عنصر توضیح هشدار است؛ `slot=\"actions\"` دکمه‌ها و `slot=\"icon\"` آیکون دلخواه. خطا و هشدار با role=\"alert\" فوراً خوانده می‌شوند.",
    attrs: [
      ["tone", "neutral | brand | info | success | warning | error", "neutral", "رنگ و آیکون"],
      ["heading", "متن", "", "عنوان"],
      ["tinted", "بولی", "", "پس‌زمینهٔ رنگی کم‌رنگ"],
      ["layout / size", "banner / sm", "card / md", "تمام‌عرض و فشرده"],
      ["dismissible / close-label", "بولی / متن", "بستن", "دکمهٔ بستن"],
      ["icon", "false", "", "بدون آیکون"],
    ],
    api: [["kashi-close", "پیش از پنهان شدن؛ با event.preventDefault() بسته نمی‌شود"], ["element.close()", "بستن با JavaScript"]],
  },
  "/docs/components/navigation-bar/": {
    tags: ["kashi-navigation-bar"],
    module: "navigation",
    html: `<kashi-navigation-bar value="home" style="max-width: 24rem">
  <a href="#home" data-value="home"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3.5 8.5 10 3l6.5 5.5V16a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z"/></svg>خانه</a>
  <a href="#search" data-value="search"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.3 3.3"/></svg>جستجو</a>
  <a href="#cart" data-value="cart" data-badge="3"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 6.5h12l-1 10H5ZM7 6.5a3 3 0 0 1 6 0"/></svg>سبد خرید</a>
  <a href="#me" data-value="me" data-badge><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="10" cy="6.5" r="3"/><path d="M4 16.5c1-3 3.3-4 6-4s5 1 6 4"/></svg>حساب من</a>
</kashi-navigation-bar>`,
    note: "هر فرزند یک مقصد است: `<a href>` یا `<button>` با یک `<svg>` و متن. `<svg data-active>` آیکون حالت فعال است.",
    attrs: [
      ["value", "متن", "اولین مقصد", "مقصد فعال، همان data-value"],
      ["labels", "always | selected | never", "always", "متن همه، فقط مقصد فعال یا هیچ‌کدام"],
      ["fixed / mobile-only", "بولی", "", "چسبیده به پایین صفحه؛ پنهان از ۴۸rem به بالا"],
      ["label", "متن", "پیمایش اصلی", "نام نوار برای صفحه‌خوان"],
      ["data-badge", "عدد", "", "روی فرزند: شمارنده؛ خالی فقط نقطه"],
    ],
    api: [["kashi-change", "با { value } هنگام رفتن به مقصد"]],
  },
  "/docs/components/list/": {
    tags: ["kashi-list", "kashi-list-item"],
    module: "navigation",
    items: [["kashi-list", "فهرست و عنوانش"], ["kashi-list-item", "یک ردیف"]],
    html: `<kashi-list header="پیام‌ها" variant="card" style="max-width: 26rem">
  <kashi-list-item heading="عطیه عبائیان" description="فاکتور را فرستادم؛ نگاه می‌کنید؟" interactive removable>
    <kashi-avatar slot="leading" name="عطیه عبائیان" color="auto"></kashi-avatar>
    <span slot="trailing">۱۰:۲۴</span>
    <button slot="action" data-value="archive">بایگانی</button>
  </kashi-list-item>
  <kashi-list-item heading="تنظیمات اعلان" description="پیشنهادها و وضعیت سفارش" href="#settings"></kashi-list-item>
</kashi-list>`,
    note: "فرزندهای ردیف با `slot` جا می‌گیرند: `leading`، `trailing` و `action` (کارهای پشت ردیف). ردیف را با انگشت بکشید یا «⋯» را بزنید. `kashi-remove` قابل لغو است؛ بدون لغو، ردیف خودش حذف می‌شود.",
    attrs: [
      ["header / label", "متن", "", "عنوان بالای فهرست؛ نام فقط برای صفحه‌خوان"],
      ["variant", "plain | card", "plain", "با قاب یا بدون آن"],
      ["divided", "true | false", "true", "خط بین ردیف‌ها"],
      ["size", "sm | md", "md", "فشردگی ردیف‌ها"],
      ["heading / description", "متن", "", "خط اول و دوم ردیف"],
      ["href / interactive", "متن / بولی", "", "کل ردیف پیوند یا دکمه"],
      ["removable / selected / disabled / chevron", "بولی", "", "دکمهٔ حذف، ردیف فعلی، غیرفعال و فلش"],
      ["value", "متن", "عنوان ردیف", "شناسهٔ ردیف در رویدادها"],
    ],
    api: [["kashi-select", "با { value } هنگام زدن ردیف"], ["kashi-action", "با { value } برای کارهای پشت ردیف"], ["kashi-remove", "قابل لغو، پیش از حذف ردیف"], ["item.open", "دکمه‌های پشت ردیف باز باشند"]],
  },
  "/docs/components/split-button/": {
    tags: ["kashi-split-button"],
    module: "actions",
    html: `<kashi-split-button label="انتشار" menu-label="گزینه‌های انتشار">
  <button data-value="schedule">انتشار زمان‌بندی‌شده</button>
  <button data-value="draft">ذخیرهٔ پیش‌نویس</button>
  <hr>
  <button data-value="discard" data-tone="danger">دور ریختن تغییرها</button>
</kashi-split-button>`,
    note: "فرزندها همان گزینه‌های `kashi-dropdown-menu` هستند، با زیرمنوی `data-submenu`.",
    attrs: [
      ["label / menu-label", "متن", "", "متن کار اصلی و نام دکمهٔ منو"],
      ["variant", "primary | secondary | outline | danger", "primary", "ظاهر"],
      ["size", "xs | sm | md | lg | xl", "md", "اندازه"],
      ["disabled / loading / block", "بولی", "", "حالت‌ها"],
      ["side", "bottom | top", "bottom", "جهت باز شدن منو"],
    ],
    api: [["kashi-action", "کار اصلی زده شد"], ["kashi-select", "با { value } برای گزینه‌های منو"]],
  },
  "/docs/components/fab/": {
    tags: ["kashi-fab", "kashi-fab-menu"],
    module: "actions",
    items: [["kashi-fab", "دکمهٔ یک کار"], ["kashi-fab-menu", "دکمه با منوی چند کار"]],
    html: `<div style="display: flex; align-items: end; gap: 1.5rem; min-height: 13rem">
  <kashi-fab label="سفارش تازه" extended></kashi-fab>
  <kashi-fab-menu label="افزودن">
    <button data-value="invoice">فاکتور تازه</button>
    <button data-value="customer">مشتری تازه</button>
  </kashi-fab-menu>
</div>`,
    note: "بدون آیکون، «+» می‌گیرد. آیکون `kashi-fab` فرزندش است و در منو `<svg slot=\"icon\">`.",
    attrs: [
      ["label", "متن", "", "کار دکمه؛ لازم"],
      ["extended", "بولی", "", "متن کنار آیکون"],
      ["variant", "primary | secondary | surface", "primary", "رنگ"],
      ["size", "sm | md | lg", "md", "۴۰، ۵۶ یا ۷۲ پیکسل"],
      ["fixed", "start | end", "", "ثابت گوشهٔ پایین صفحه"],
      ["href / disabled", "متن / بولی", "", "پیوند به‌جای دکمه؛ غیرفعال (kashi-fab)"],
    ],
    api: [["click", "رویداد معمولی مرورگر (kashi-fab)"], ["kashi-select", "با { value } (kashi-fab-menu)"]],
  },
  "/docs/components/data-import/": {
    tags: ["kashi-data-import"],
    module: "importer",
    html: `<kashi-data-import file-name="staff" fields='[{"key":"name","label":"نام","required":true},{"key":"nid","label":"کد ملی","type":"nationalId","required":true,"unique":true},{"key":"mobile","label":"موبایل","type":"mobile"},{"key":"iban","label":"شبا","type":"iban"}]'></kashi-data-import>`,
    attrs: [
      ["fields", "JSON", "[]", "[{ key, label, type, required, unique, options, aliases, min, max }]"],
      ["file-name", "متن", "kashi-import", "نام فایل نمونه و فایل خطاها"],
      ["page-size", "عدد", "20", "تعداد ردیف در هر صفحهٔ بررسی"],
      ["max-size", "عدد", "20971520", "بیشترین اندازهٔ فایل، بایت"],
      ["skip-invalid", "false", "", "تا خطا هست ثبت نشود"],
      ["template", "false", "", "بدون دکمهٔ فایل نمونه"],
      ["label", "متن", "", "نام این بخش برای صفحه‌خوان"],
    ],
    api: [
      ["kashi-import", "پس از ثبت؛ detail: { rows }"],
      ["element.onImport", "تابع ثبت؛ اگر Promise بدهد «در حال ثبت» و پیام شکست هم هست"],
      ["element.fields", "همان ستون‌ها با JavaScript، همراه validate"],
      ["element.load(name, blob) / element.reset()", "دادن فایل از کد خودتان و برگشت به گام اول"],
    ],
  },
  "/docs/components/pivot-table/": {
    tags: ["kashi-pivot-table"],
    module: "reports",
    html: `<kashi-pivot-table caption="فروش" rows="category,product" columns="month" values="amount" configurable exportable
  fields='[{"key":"category","label":"دسته"},{"key":"product","label":"کالا"},{"key":"month","label":"ماه","order":["فروردین","اردیبهشت"]},{"key":"amount","label":"فروش","kind":"measure"}]'
  data='[{"category":"ادویه","product":"زعفران","month":"فروردین","amount":1250},{"category":"ادویه","product":"هل","month":"اردیبهشت","amount":390},{"category":"نوشیدنی","product":"چای","month":"فروردین","amount":840},{"category":"نوشیدنی","product":"قهوه","month":"اردیبهشت","amount":920}]'></kashi-pivot-table>`,
    attrs: [
      ["data", "JSON", "[]", "ردیف‌های خام"],
      ["fields", "JSON", "[]", "[{ key, label, kind, order }]؛ kind: measure یعنی عدد"],
      ["rows / columns", "متن", "", "کلید فیلدها با ویرگول"],
      ["values", "متن", "", "کلید عددها؛ با محاسبه: amount:avg,qty:sum"],
      ["aggregate", "sum | count | avg | min | max | distinct", "sum", "محاسبهٔ پیش‌فرض"],
      ["caption", "متن", "", "عنوان جدول"],
      ["hide-caption", "بولی", "", "عنوان فقط برای صفحه‌خوان"],
      ["configurable", "بولی", "", "کاربر چینش را عوض کند"],
      ["exportable", "بولی", "", "خروجی اکسل"],
      ["export-name", "متن", "kashi-pivot", "نام فایل خروجی"],
      ["collapsed", "بولی", "", "گروه‌ها بسته شروع شوند"],
      ["totals", "false", "", "بدون جمع"],
      ["max-height", "متن", "", "ارتفاع جدول، مثل 28rem"],
    ],
    api: [["kashi-change", "تغییر چینش؛ detail: { rows, columns, values }"], ["element.data / element.fields", "همان داده با JavaScript؛ fields تابع value و format هم می‌گیرد"]],
  },
  "/docs/components/org-chart/": {
    tags: ["kashi-org-chart"],
    module: "reports",
    html: `<kashi-org-chart selectable label="ساختار شرکت">
  <ul>
    <li data-id="ceo" data-title="مدیرعامل">نرگس کریمی
      <ul>
        <li data-id="cto" data-title="مدیر فنی">سامان راد</li>
        <li data-id="cfo" data-title="مدیر مالی">رضا فرهمند</li>
      </ul>
    </li>
  </ul>
</kashi-org-chart>`,
    note: "فهرست تودرتوی HTML بدون JavaScript هم خوانده می‌شود. روی هر `li`: `data-id`، `data-title`، `data-avatar` (نشانی عکس یا none) و `data-meta`.",
    attrs: [
      ["items", "JSON", "", "به‌جای فهرست HTML: [{ id, name, title, avatar, meta, children }]"],
      ["selectable", "بولی", "", "کارت‌ها انتخاب‌شدنی"],
      ["selected", "متن", "", "شناسهٔ انتخاب‌شده"],
      ["collapsed", "متن", "", "شناسهٔ شاخه‌های بسته با ویرگول"],
      ["collapsible", "false", "", "شاخه‌ها بسته نشوند"],
      ["layout", "auto | list", "auto", "کنار هم یا فهرست"],
      ["label", "متن", "چارت سازمانی", "نام برای صفحه‌خوان"],
    ],
    api: [["kashi-select", "با { id, node }"], ["kashi-toggle", "با { id, open }"], ["element.items", "همان داده با JavaScript"]],
  },
  "/docs/components/barcode/": {
    tags: ["kashi-barcode"],
    module: "barcode",
    html: `<kashi-barcode value="626000000001" format="ean13"></kashi-barcode>
<kashi-barcode value="KSH-1405-0231"></kashi-barcode>`,
    attrs: [
      ["value", "متن", "", "مقدار؛ برای EAN با یا بدون رقم کنترل"],
      ["format", "code128 | ean13 | ean8", "code128", "نوع بارکد"],
      ["module-width", "عدد", "2", "پهنای باریک‌ترین خط، پیکسل"],
      ["height", "عدد", "64", "بلندی خط‌ها، پیکسل"],
      ["show-text", "false", "", "بدون نوشتهٔ زیر خط‌ها"],
      ["label", "متن", "", "نام برای صفحه‌خوان"],
    ],
  },
  "/docs/components/barcode-scanner/": {
    tags: ["kashi-barcode-scanner"],
    module: "barcode",
    html: `<kashi-barcode-scanner continuous></kashi-barcode-scanner>`,
    attrs: [
      ["formats", "متن", "ean13,ean8,code128,qr", "کدهایی که خوانده می‌شوند، با ویرگول"],
      ["continuous", "بولی", "", "پس از هر کد روشن بماند"],
      ["auto-start", "بولی", "", "با باز شدن صفحه روشن شود"],
      ["manual", "false", "", "بدون نوشتن دستی"],
      ["photo", "false", "", "بدون خواندن از عکس"],
      ["label", "متن", "اسکن بارکد", "نام برای صفحه‌خوان"],
    ],
    api: [["kashi-scan", "با { value, format }"], ["element.start() / element.stop()", "روشن و خاموش کردن دوربین"], ["element.detect", "خوانندهٔ اضافه برای QR در Safari و Firefox"]],
  },
  "/docs/components/reasoning/": {
    tags: ["kashi-reasoning"],
    module: "ai",
    html: `<kashi-reasoning open seconds="6" steps='[{"title":"خواندن سفارش ۱۲۴۸","detail":"سه کالا، ارسال به شیراز"},{"title":"پیدا کردن قانون بازگشت"},{"title":"نوشتن پاسخ","status":"running"}]'></kashi-reasoning>`,
    note: "متن آزاد مدل را درون عنصر بگذارید؛ پیش از مراحل می‌آید.",
    attrs: [
      ["steps", "JSON", "[]", "[{ title, detail, status }]؛ status: pending، running، done، error"],
      ["thinking", "بولی", "", "در حال فکر کردن؛ باز می‌ماند"],
      ["seconds", "عدد", "", "زمان فکر کردن"],
      ["heading", "متن", "", "عنوان دلخواه"],
      ["open", "بولی", "", "باز یا open=\"false\" بسته"],
      ["variant", "plain | card", "plain", "ساده یا با قاب"],
    ],
    api: [["kashi-toggle", "با { open }"], ["element.steps", "همان مراحل با JavaScript"]],
  },
  "/docs/components/sources/": {
    tags: ["kashi-sources", "kashi-citation"],
    module: "ai",
    html: `<p>تا ۷ روز می‌توانید برگردانید<kashi-citation index="1" heading="شرایط بازگشت کالا" url="https://shop.example.ir/returns"></kashi-citation></p>
<kashi-sources items='[{"title":"شرایط بازگشت کالا","url":"https://shop.example.ir/returns"},{"title":"زمان برگشت پول","url":"https://help.example.com/refund"}]'></kashi-sources>`,
    note: "نشانی ناامن مثل `javascript:` پیوند نمی‌شود.",
    attrs: [
      ["items", "JSON", "[]", "[{ title, url, snippet, site, meta }]"],
      ["max", "عدد", "4", "بیشتر از این پشت دکمه می‌رود"],
      ["layout", "cards | list | chips", "cards", ""],
      ["label", "متن", "منابع", "عنوان"],
      ["id-prefix", "متن", "", "پیشوند شناسهٔ هر منبع"],
      ["index / heading / url / site / href", "", "", "ویژگی‌های kashi-citation"],
    ],
    api: [["element.items", "همان منابع با JavaScript"]],
  },
  "/docs/components/tool-call/": {
    tags: ["kashi-tool-call"],
    module: "ai",
    html: `<kashi-tool-call name="جستجوی سفارش" tool="find_order" seconds="0.8" input='{"order":1248}' output="سفارش پیدا شد: ارسال به شیراز"></kashi-tool-call>
<kashi-tool-call name="ثبت درخواست بازگشت" status="error" error="سرویس انبار جواب نداد." retry></kashi-tool-call>`,
    attrs: [
      ["name", "متن", "", "نامی که کاربر می‌فهمد"],
      ["tool", "متن", "", "نام فنی"],
      ["status", "waiting | running | done | error", "done", ""],
      ["input / output", "متن", "", "ورودی و نتیجه"],
      ["error", "متن", "", "پیام خطا"],
      ["seconds", "عدد", "", "زمان اجرا"],
      ["open", "بولی", "", "جزئیات باز"],
      ["retry / cancelable", "بولی", "", "دکمهٔ «اجرای دوباره» و «توقف»"],
      ["variant", "card | plain", "card", "با قاب یا بدون قاب"],
    ],
    api: [["kashi-retry / kashi-cancel", "دکمه‌ها"], ["kashi-toggle", "با { open }"], ["element.input / element.output", "متن یا شیء"]],
  },
  "/docs/components/approval-card/": {
    tags: ["kashi-approval-card"],
    module: "ai",
    html: `<kashi-approval-card heading="ارسال ایمیل به سارا امینی" rememberable details='[["گیرنده","sara@example.ir"],["موضوع","بازگشت سفارش ۱۲۴۸"]]'>
  <p>سلام سارا، درخواست شما ثبت شد.</p>
</kashi-approval-card>`,
    attrs: [
      ["heading / description", "متن", "", ""],
      ["details", "JSON", "[]", "[[\"عنوان\", \"مقدار\"]]"],
      ["tone", "neutral | danger", "neutral", "کار برگشت‌ناپذیر"],
      ["status", "pending | approved | rejected | expired", "", "نتیجه از بیرون"],
      ["rememberable", "بولی", "", "تیک «دیگر نپرس»"],
      ["approve-label / reject-label / remember-label", "متن", "", ""],
      ["heading-level", "1 تا 6", "3", ""],
      ["variant", "card | compact", "card", "کامل یا یک ردیف"],
    ],
    api: [["kashi-approve", "با { remember }"], ["kashi-reject", "رد"], ["element.onApprove / element.onReject", "تابعی که می‌تواند Promise بدهد"], ["element.details", "همان جزئیات با JavaScript"]],
  },
  "/docs/components/message-feedback/": {
    tags: ["kashi-message-feedback"],
    module: "ai",
    html: `<kashi-message-feedback></kashi-message-feedback>`,
    attrs: [
      ["label", "متن", "این پاسخ به کارتان آمد؟", "پرسش"],
      ["value", "up | down", "", "رأی قبلی"],
      ["reasons", "JSON", "", "دلیل‌های دلخواه؛ [] بدون دلیل"],
      ["comment", "false", "", "بدون کادر توضیح"],
      ["quick", "بولی", "", "فقط رأی، بدون فرم"],
      ["variant", "icons | labels", "icons", "با متن یا بدون آن"],
    ],
    api: [["kashi-change", "با { value }"], ["kashi-submit", "با { value, reasons, comment }"], ["element.onSubmit", "تابع ارسال؛ خطا نوشته را نگه می‌دارد"]],
  },
  "/docs/components/product-card/": {
    tags: ["kashi-product-card"],
    module: "shop",
    html: `<div class="k-product-grid">
  <kashi-product-card heading="کاشی هفت‌رنگ، طرح شمسه" href="#product" image="/demo/tile-1.svg" price="480000" old-price="640000" rating="4.7" reviews="128" addable favoritable></kashi-product-card>
  <kashi-product-card heading="کاشی لعاب فیروزه‌ای" href="#product" image="/demo/tile-2.svg" price="320000" stock="2" addable></kashi-product-card>
</div>`,
    attrs: [
      ["heading / href", "متن", "", "نام و صفحهٔ کالا"],
      ["image / image-alt / ratio", "متن", "ratio: 1 / 1", "عکس"],
      ["price / old-price", "عدد", "", "تومان؛ بدون price «تماس بگیرید»"],
      ["unit / from", "toman | rial", "toman", "واحد نمایش و واحد عددها"],
      ["rating / reviews", "عدد", "", ""],
      ["badge / subtitle / note", "متن", "", ""],
      ["stock / low-stock", "عدد", "low-stock: 3", "۰ ناموجود"],
      ["addable / add-label", "بولی / متن", "", "افزودن به سبد"],
      ["favoritable / favorite", "بولی", "", "قلب و روشن بودنش"],
      ["layout", "vertical | horizontal", "vertical", ""],
      ["heading-level", "1 تا 6", "3", ""],
    ],
    api: [["kashi-add", "افزودن به سبد"], ["kashi-favorite", "با { favorite }"], ["element.onAdd", "تابعی که می‌تواند Promise بدهد"]],
  },
  "/docs/components/pricing-card/": {
    tags: ["kashi-pricing-card"],
    module: "shop",
    html: `<div class="k-pricing-grid">
  <kashi-pricing-card heading="پایه" price="0" features='["۱ پروژه",{"text":"پشتیبانی تلفنی","included":false}]'></kashi-pricing-card>
  <kashi-pricing-card heading="حرفه‌ای" price="300000" period="ماهانه" featured features='["پروژهٔ نامحدود","پشتیبانی تلفنی"]'></kashi-pricing-card>
</div>`,
    attrs: [
      ["heading / description", "متن", "", ""],
      ["price / old-price", "عدد", "", "۰ رایگان، بدون price «تماس بگیرید»"],
      ["period / price-note", "متن", "", "کنار و زیر قیمت"],
      ["unit / from", "toman | rial", "toman", ""],
      ["features", "JSON", "[]", "متن یا { text, included }"],
      ["featured / badge", "بولی / متن", "", "طرح پیشنهادی"],
      ["current", "بولی", "", "طرح فعلی کاربر"],
      ["href / action-label", "متن", "", "پیوند و متن دکمه"],
      ["heading-level", "1 تا 6", "3", ""],
    ],
    api: [["kashi-select", "با { name }"], ["element.features", "همان امکانات با JavaScript"]],
  },
  "/docs/components/testimonial/": {
    tags: ["kashi-testimonial"],
    module: "shop",
    html: `<kashi-testimonial name="نرگس کریمی" job="مدیر یک فروشگاه پوشاک" rating="5">ثبت سفارش از ده دقیقه به دو دقیقه رسید.</kashi-testimonial>`,
    note: "نشان شرکت را با `slot=\"logo\"` بگذارید.",
    attrs: [
      ["name / job", "متن", "", "نام و سمت"],
      ["avatar", "متن", "", "نشانی عکس؛ false بدون آواتار"],
      ["rating", "عدد", "", "۰ تا ۵"],
      ["href", "متن", "", "صفحهٔ اصل نظر"],
      ["variant", "card | plain | large", "card", ""],
    ],
    api: [],
  },
  "/docs/components/announcement-bar/": {
    tags: ["kashi-announcement-bar"],
    module: "shop",
    html: `<kashi-announcement-bar>
  <span>ارسال رایگان برای خرید بالای ۵۰۰ هزار تومان</span>
  <span>مجموعهٔ زمستان رسید</span>
  <a slot="action" href="#new">دیدن</a>
</kashi-announcement-bar>`,
    note: "هر فرزند یک پیام است.",
    attrs: [
      ["tone", "brand | dark | subtle", "brand", ""],
      ["interval", "عدد", "6", "ثانیه؛ ۰ فقط با دکمه"],
      ["until", "تاریخ ISO", "", "پایان پیشنهاد و شمارش معکوس"],
      ["dismissible", "false", "", "بدون دکمهٔ بستن"],
      ["storage-key", "متن", "", "به یاد ماندن بستن"],
      ["sticky", "بولی", "", "بالای صفحه بچسبد"],
      ["label", "متن", "اعلان سایت", "نام برای صفحه‌خوان"],
    ],
    api: [["kashi-close", "کاربر بست"]],
  },
  "/docs/components/site-footer/": {
    tags: ["kashi-site-footer"],
    module: "shop",
    html: `<kashi-site-footer description="کاشی دست‌ساز از سال ۱۳۷۲" phone="021-91001234" email="hello@example.ir" copyright="© ۱۴۰۵ کارگاه کاشی"
  columns='[{"title":"خرید","links":[{"label":"همهٔ کالاها","href":"#all"},{"label":"تخفیف‌ها","href":"#sale"}]}]' legal='[{"label":"قوانین","href":"#terms"}]'>
  <b slot="brand">کارگاه کاشی</b>
</kashi-site-footer>`,
    note: "`slot=\"brand\"`، `slot=\"social\"` (هر پیوند با `aria-label`) و `slot=\"trust\"` برای نماد اعتماد.",
    attrs: [
      ["description", "متن", "", ""],
      ["columns", "JSON", "[]", "[{ title, links: [{ label, href, external }] }]"],
      ["phone / email / address", "متن", "", "راه تماس"],
      ["copyright", "متن", "", ""],
      ["legal", "JSON", "[]", "پیوندهای خط آخر"],
      ["heading-level", "1 تا 6", "2", ""],
    ],
    api: [["element.columns / element.legal", "همان داده با JavaScript"]],
  },
  "/docs/components/audio-player/": {
    tags: ["kashi-audio-player"],
    module: "audio",
    html: `<kashi-audio-player heading="پیام صوتی" duration="75" peaks="0.2,0.35,0.6,0.45,0.8,1,0.7,0.4,0.25,0.5,0.75,0.9,0.55,0.3,0.2,0.45,0.65,0.85,0.6,0.4,0.7,0.95,0.8,0.5"></kashi-audio-player>`,
    attrs: [
      ["src", "متن", "", "نشانی فایل صدا"],
      ["heading", "متن", "", "نام صدا"],
      ["duration", "عدد", "", "زمان کل به ثانیه، پیش از بارگذاری"],
      ["peaks", "متن", "", "موج صدا: عددهای ۰ تا ۱ با ویرگول، یا auto"],
      ["rates", "متن", "1,1.5,2", "سرعت‌ها با ویرگول؛ یک عدد یعنی بدون دکمه"],
      ["preload", "none | metadata | auto", "metadata", "بارگذاری پیش از پخش"],
      ["label", "متن", "", "نام برای صفحه‌خوان"],
    ],
    api: [["kashi-play / kashi-pause / kashi-ended", "رویدادها"], ["element.play() / element.pause()", "کنترل از کد"]],
  },
  "/docs/components/audio-recorder/": {
    tags: ["kashi-audio-recorder"],
    module: "audio",
    html: `<kashi-audio-recorder name="voice" label="توضیح صوتی" hint="مشکل سفارش را بگویید." max-duration="120"></kashi-audio-recorder>`,
    attrs: [
      ["label / hint / error", "متن", "", "برچسب، راهنما و خطا"],
      ["name", "متن", "", "نام فیلد؛ صدا مثل فایل با فرم ارسال می‌شود"],
      ["max-duration", "عدد", "300", "بیشترین زمان به ثانیه"],
      ["required", "بولی", "", "ستارهٔ الزامی"],
      ["disabled", "بولی", "", "غیرفعال"],
    ],
    api: [["kashi-change", "با { value: { blob, duration, peaks } } یا { value: null }"], ["element.value", "صدای ضبط‌شده یا null"]],
  },
  "/docs/components/gauge/": {
    tags: ["kashi-gauge"],
    module: "gauges",
    html: `<kashi-gauge label="مصرف پردازنده" value="68" unit="درصد" warning="75" critical="90"></kashi-gauge>
<kashi-gauge shape="half" label="شارژ باتری" value="32" unit="درصد" warning="40" critical="15"></kashi-gauge>`,
    attrs: [
      ["label / value / min / max", "متن / عدد", "— / — / 0 / 100", "نام، مقدار و دامنه"],
      ["warning / critical", "عدد", "", "مرز وضعیت‌ها؛ اگر warning بزرگ‌تر باشد، «کم بودن» بد است"],
      ["unit", "متن", "", "واحد زیر عدد"],
      ["shape", "arc | half", "arc", "کمان یا نیم‌دایره"],
      ["size", "sm | md | lg", "md", "اندازه"],
      ["color", "متن", "", "رنگ کمان در وضعیت عادی"],
      ["ok-label / warning-label / critical-label", "متن", "", "متن وضعیت‌ها"],
    ],
  },
  "/docs/components/activity-rings/": {
    tags: ["kashi-activity-rings"],
    module: "gauges",
    html: `<kashi-activity-rings label="هدف‌های امروز" rings='[{"label":"قدم","value":7400,"max":10000},{"label":"ورزش","value":25,"max":30,"unit":"دقیقه"},{"label":"آب","value":4,"max":8,"unit":"لیوان"}]'></kashi-activity-rings>`,
    attrs: [
      ["rings", "JSON", "[]", "[{ label, value, max, unit, color }]؛ اولی بیرونی‌ترین حلقه"],
      ["label", "متن", "پیشرفت", "نام فهرست برای صفحه‌خوان"],
      ["legend", "side | bottom | hidden", "side", "جای راهنما"],
      ["size", "متن", "", "قطر، هر طول CSS"],
    ],
    api: [["element.rings", "همان داده با JavaScript"]],
  },
  "/docs/components/wheel-picker/": {
    tags: ["kashi-date-wheel-picker", "kashi-time-wheel-picker", "kashi-wheel-picker"],
    module: "wheel",
    items: [["kashi-date-wheel-picker", "تاریخ شمسی"], ["kashi-time-wheel-picker", "ساعت"], ["kashi-wheel-picker", "ستون‌های دلخواه"]],
    html: `<kashi-date-wheel-picker name="birthday" value="1996-07-08" label="تاریخ تولد"></kashi-date-wheel-picker>
<kashi-time-wheel-picker name="time" value="14:30" step="5" label="ساعت یادآوری"></kashi-time-wheel-picker>`,
    note: "تاریخ در `value` میلادی YYYY-MM-DD است و شمسی نشان داده می‌شود.",
    attrs: [
      ["value", "متن", "", "تاریخ YYYY-MM-DD، ساعت HH:MM، یا JSON ستون‌ها"],
      ["min / max", "متن", "", "مرز تاریخ، YYYY-MM-DD"],
      ["step", "عدد", "1", "گام دقیقه‌ها"],
      ["name", "متن", "", "نام فیلد در فرم"],
      ["label", "متن", "", "نام برای صفحه‌خوان"],
      ["visible", "3 | 5 | 7", "5", "تعداد گزینه‌های دیده‌شده"],
      ["columns / separator / ltr", "JSON / متن / بولی", "", "ستون‌ها، متن بینشان و چیدن از چپ (kashi-wheel-picker)"],
      ["disabled", "بولی", "", "غیرفعال"],
    ],
    api: [["kashi-change", "با { value } پس از ایستادن چرخ؛ تاریخ { value, date }"], ["element.columns", "ستون‌ها با JavaScript"]],
  },
  "/docs/components/persona/": {
    tags: ["kashi-persona"],
    module: "gauges",
    html: `<kashi-persona name="عطیه عبائیان" secondary="مدیر محصول" status="online"></kashi-persona>`,
    attrs: [
      ["name / secondary / tertiary", "متن", "", "نام و دو خط زیرش"],
      ["src", "متن", "", "نشانی تصویر"],
      ["status", "online | offline | busy | away", "", "وضعیت؛ برای صفحه‌خوان هم خوانده می‌شود"],
      ["size", "sm | md | lg", "md", "اندازه"],
      ["vertical", "بولی", "", "متن زیر آواتار"],
      ["color / href", "متن", "auto / —", "رنگ آواتار و پیوند"],
    ],
  },
  "/docs/components/info-label/": {
    tags: ["kashi-info-label"],
    module: "actions",
    html: `<kashi-info-label label="شمارهٔ شبا" for="iban" required>۲۴ رقم پس از IR؛ در اپ بانک، بخش «مشخصات حساب».</kashi-info-label>
<div class="k-input" style="max-width: 20rem"><input class="k-input__control" id="iban" dir="ltr"></div>`,
    note: "فرزندها توضیح‌اند و می‌توانند پیوند داشته باشند.",
    attrs: [
      ["label", "متن", "", "متن برچسب"],
      ["for", "متن", "", "id فیلد؛ بدون آن متن ساده است"],
      ["required", "بولی", "", "ستارهٔ فیلد لازم"],
      ["placement", "bottom-start | bottom-end | top-start | top-end", "bottom-start", "جای پنجره"],
      ["info-label", "متن", "توضیح {برچسب}", "نام دکمه برای صفحه‌خوان"],
    ],
  },
  "/docs/components/link/": {
    tags: ["kashi-link"],
    module: "actions",
    html: `<p>با ثبت سفارش، <kashi-link href="#terms">شرایط استفاده</kashi-link> را می‌پذیرید.</p>
<kashi-link href="https://enamad.ir" external variant="standalone">نماد اعتماد</kashi-link>`,
    attrs: [
      ["href", "متن", "", "نشانی"],
      ["variant", "inline | subtle | standalone", "inline", "داخل متن، هم‌رنگ متن یا تنها"],
      ["size", "sm | lg", "", "پیش‌فرض هم‌اندازهٔ متن اطراف"],
      ["external / disabled", "بولی", "", "صفحهٔ تازه با آیکون؛ غیرفعال"],
      ["target / rel / download", "متن", "", "مثل پیوند معمولی"],
    ],
  },
  "/docs/components/meter/": {
    tags: ["kashi-meter"],
    module: "content",
    html: `<kashi-meter label="فضای ذخیره" value="8.6" max="10" unit="گیگابایت" style="max-width: 22rem"></kashi-meter>`,
    attrs: [
      ["label / value / max", "متن / عدد", "— / — / 100", "نام، مقدار و سقف"],
      ["warning / critical", "عدد", "۸۰٪ / ۹۵٪ max", "مرز هشدار و بحرانی"],
      ["unit / of", "متن", "/ ", "واحد کنار عددها و کلمهٔ بین مقدار و سقف"],
      ["ok-label / warning-label / critical-label", "متن", "", "متن وضعیت‌ها"],
    ],
  },
  "/docs/components/progress/": {
    tags: ["kashi-progress"],
    module: "content",
    html: `<kashi-progress label="بارگذاری فایل" value="64" show-value style="max-width: 22rem"></kashi-progress>
<kashi-progress variant="circular" value="72" show-value aria-label="پیشرفت دوره"></kashi-progress>
<kashi-progress aria-label="در حال بارگذاری" style="max-width: 22rem"></kashi-progress>`,
    attrs: [
      ["value / max", "عدد", "— / 100", "بدون value نوار «نامعین» است"],
      ["label / show-value", "متن / بولی", "", "برچسب و درصد"],
      ["variant", "linear | circular", "linear", "نوار یا حلقه"],
      ["size / tone", "sm | md | lg / brand | success | warning | error", "md / brand", "اندازه و رنگ"],
      ["striped / segments", "بولی / عدد", "", "راه‌راه و تکه‌تکه"],
    ],
  },
  "/docs/components/timeline/": {
    tags: ["kashi-timeline"],
    module: "content",
    html: `<kashi-timeline>
  <div data-title="سفارش ثبت شد" data-time="ساعت ۹:۱۵" data-tone="brand"></div>
  <div data-title="پرداخت تأیید شد" data-time="ساعت ۹:۱۶" data-tone="success"></div>
  <div data-title="یادداشت فروشنده" data-time="ساعت ۱۰:۴۰">بسته‌بندی کادویی انجام شود.</div>
</kashi-timeline>`,
    note: "هر فرزند با `data-title` یک رویداد است؛ `data-time` تاریخ ISO (به شکل «۵ دقیقه پیش») یا هر متن، و محتوای فرزند کادر زیر عنوان.",
    attrs: [["digits", "fa | latin", "fa", "ارقام زمان نسبی"], ["variant", "compact | alternate", "", "فشرده یا دو سوی خط"], ["data-pending", "روی فرزند", "", "هنوز رخ نداده"]],
    api: [["element.items", "[{ title, time, tone, content }]"]],
  },
  "/docs/components/stepper/": {
    tags: ["kashi-stepper"],
    module: "content",
    html: `<kashi-stepper current="1">
  <li>سبد خرید</li>
  <li data-description="تهران، خیابان ولیعصر">نشانی</li>
  <li>پرداخت</li>
</kashi-stepper>`,
    attrs: [
      ["current", "عدد از صفر", "0", "مرحلهٔ فعلی"],
      ["steps", "JSON", "", "به‌جای فرزندان: [{\"title\":\"…\",\"description\":\"…\"}]"],
      ["orientation", "horizontal | vertical", "horizontal", "جهت"],
      ["label", "متن", "مراحل", "نام برای صفحه‌خوان"],
      ["variant", "bar", "", "نوار باریک"],
      ["clickable", "بولی", "", "مرحلهٔ انجام‌شده دکمه می‌شود؛ رویداد kashi-step"],
      ["data-error / data-optional", "روی li", "", "مرحلهٔ خطادار یا اختیاری"],
    ],
    api: [["element.current / element.steps", "مرحلهٔ فعلی و فهرست مراحل"]],
  },
  "/docs/components/button/": {
    tags: ["kashi-button"],
    module: "buttons",
    html: `<kashi-button variant="primary">ذخیره</kashi-button>
<kashi-button>انصراف</kashi-button>
<kashi-button variant="primary" loading>در حال ارسال</kashi-button>
<kashi-button variant="link" href="/docs/">مستندات</kashi-button>`,
    note: "یک `<button>` واقعی داخل عنصر است، پس `type=\"submit\"` فرم را ارسال می‌کند؛ با `href` به پیوند تبدیل می‌شود. بدون نیاز به JavaScript همان کلاس `k-btn` را روی دکمهٔ بومی بگذارید.",
    attrs: [
      ["variant", "primary | secondary | outline | ghost | tertiary | link | danger | danger-secondary", "secondary", "ظاهر"],
      ["size", "xs | sm | md | lg | xl", "md", "اندازه"],
      ["shape", "pill | square", "", "شکل"],
      ["loading / loading-label", "بولی / متن", "در حال بارگذاری", "اسپینر؛ فوکوس می‌ماند ولی کلیک نمی‌گیرد"],
      ["type / href / disabled", "", "button", "مثل دکمه و پیوند معمولی"],
      ["block / icon-only / label", "بولی / متن", "", "تمام‌عرض، فقط آیکون (label نام آن)"],
    ],
  },
  "/docs/components/button-group/": {
    tags: ["kashi-button-group"],
    module: "buttons",
    html: `<kashi-button-group label="تراز متن" toggle="single">
  <button class="k-btn k-btn--secondary" data-value="right" aria-pressed="true">راست</button>
  <button class="k-btn k-btn--secondary" data-value="center">وسط</button>
  <button class="k-btn k-btn--secondary" data-value="left">چپ</button>
</kashi-button-group>`,
    note: "فرزندان `<button class=\"k-btn\">` بومی‌اند. با `toggle` دکمه‌ها `aria-pressed` می‌گیرند.",
    attrs: [
      ["label", "متن", "", "نام گروه برای صفحه‌خوان"],
      ["toggle", "single | multiple", "", "دکمه‌های روشن و خاموش"],
    ],
    api: [["kashi-change", "detail: { value } (data-value دکمه‌های فشرده)"]],
  },
  "/docs/components/segmented-control/": {
    tags: ["kashi-segmented-control"],
    module: "buttons",
    html: `<kashi-segmented-control label="نمایش" value="list">
  <option value="list">فهرست</option>
  <option value="grid">کارت</option>
  <option value="table">جدول</option>
</kashi-segmented-control>`,
    note: "روی رادیوهای بومی؛ کلیدهای جهت بین گزینه‌ها می‌روند و با `name` مقدار در فرم ارسال می‌شود.",
    attrs: [
      ["value / name", "متن", "اولین گزینه", "گزینهٔ انتخاب‌شده و نام فرم"],
      ["label", "متن", "", "نام گروه برای صفحه‌خوان"],
      ["size / block", "sm / بولی", "", "اندازه و تمام‌عرض"],
      ["disabled / readonly", "بولی", "", "حالت‌ها"],
      ["variant", "soft | brand | outline", "soft", "ظاهر"],
      ["multiple", "بولی", "", "چند گزینه هم‌زمان؛ value با «,» و در رویداد آرایه"],
    ],
    api: [["kashi-change", "detail: { value }؛ با multiple آرایه"]],
  },
  "/docs/components/breadcrumb/": {
    tags: ["kashi-breadcrumb"],
    module: "buttons",
    html: `<kashi-breadcrumb max-items="3">
  <a href="/">خانه</a>
  <a href="/docs/">مستندات</a>
  <a href="/docs/components/">کامپوننت‌ها</a>
  <span>بردکرامب</span>
</kashi-breadcrumb>`,
    note: "آخرین فرزند صفحهٔ فعلی است و `aria-current=\"page\"` می‌گیرد. `data-icon-only` روی پیوندی با آیکون، متن را فقط برای صفحه‌خوان نگه می‌دارد.",
    attrs: [
      ["max-items", "عدد", "", "مسیر بلندتر از این، وسطش به «…» جمع می‌شود"],
      ["separator", "chevron | slash", "chevron", "جداکننده"],
      ["label / expand-label", "متن", "مسیر / نمایش مسیر کامل", "نام‌ها برای صفحه‌خوان"],
      ["variant", "contained", "", "داخل یک نوار"],
    ],
  },
  "/docs/components/accordion/": {
    tags: ["kashi-accordion"],
    module: "buttons",
    html: `<kashi-accordion type="single">
  <details open><summary>ارسال چقدر طول می‌کشد؟</summary>تهران یک روز کاری، شهرستان دو تا چهار روز.</details>
  <details><summary>می‌توانم سفارش را لغو کنم؟</summary>تا پیش از ارسال، از صفحهٔ سفارش‌ها.</details>
  <section data-title="بازگشت کالا">تا ۷ روز پس از تحویل.</section>
</kashi-accordion>`,
    note: "روی `<details>` بومی؛ بدون JavaScript هم کار می‌کند. هر فرزند با `data-title` هم به یک بخش تبدیل می‌شود.",
    attrs: [
      ["type", "single | multiple", "multiple", "single: باز شدن هر بخش بقیه را می‌بندد"],
      ["flush", "بولی", "", "بدون پس‌زمینه، با خط جداکننده"],
      ["size", "sm | md", "md", "فشرده برای فیلترها"],
      ["data-description / data-disabled / data-value", "روی هر فرزند", "", "یک خط توضیح زیر عنوان، قفل کردن بخش، شناسهٔ بخش"],
      ["variant / indicator", "outlined / plus", "", "همه در یک قاب؛ به‌علاوه و منها"],
    ],
    api: [["kashi-toggle", "detail: { index, value, open }"]],
  },
  "/docs/components/checkbox/": {
    tags: ["kashi-checkbox"],
    module: "choice",
    html: `<kashi-checkbox label="قوانین را می‌پذیرم" name="terms" required></kashi-checkbox>
<kashi-checkbox label="خبرنامه" description="هفته‌ای یک ایمیل، بدون تبلیغ" checked></kashi-checkbox>
<kashi-checkbox label="انتخاب همه" indeterminate></kashi-checkbox>`,
    note: "یک checkbox بومی داخل عنصر است و با `name` در فرم ارسال می‌شود.",
    attrs: [
      ["label / description", "متن", "", "برچسب و توضیح"],
      ["checked / indeterminate", "بولی", "", "تیک و نیمه‌انتخاب"],
      ["name / value / required", "", "", "مثل checkbox معمولی"],
      ["size", "md | lg", "md", "اندازه"],
      ["invalid / disabled / readonly", "بولی", "", "حالت‌ها؛ readonly دیده و ارسال می‌شود ولی عوض نمی‌شود"],
      ["label-position", "start | end", "end", "برچسب پیش از کنترل"],
    ],
    api: [["kashi-change", "detail: { checked, value }"], ["element.checked", "خواندن و نوشتن"]],
  },
  "/docs/components/switch/": {
    tags: ["kashi-switch"],
    module: "choice",
    html: `<kashi-switch label="اعلان پیامکی" description="برای ورود و پرداخت" checked></kashi-switch>
<kashi-switch label="حالت تیره" label-position="start" style="max-width: 20rem"></kashi-switch>`,
    attrs: [
      ["label / description", "متن", "", "برچسب و توضیح"],
      ["checked / name / value", "", "", "مثل checkbox معمولی"],
      ["size", "sm | md | lg", "md", "اندازه"],
      ["disabled / readonly / invalid", "بولی", "", "حالت‌ها"],
      ["label-position", "start | end", "end", "start: برچسب پیش از کنترل، مثل صفحهٔ تنظیمات"],
      ["icons / loading", "بولی", "", "تیک و ضربدر؛ در حال ذخیره"],
      ["variant", "card", "", "ردیف کارتی"],
    ],
    api: [["kashi-change", "detail: { checked, value }"], ["element.checked", "خواندن و نوشتن"]],
  },
  "/docs/components/radio/": {
    tags: ["kashi-radio-group"],
    module: "choice",
    html: `<kashi-radio-group label="روش ارسال" name="shipping" value="post" required>
  <option value="post" data-description="۳ تا ۵ روز کاری">پست پیشتاز</option>
  <option value="courier" data-description="امروز، فقط تهران" data-badge="سریع">پیک</option>
  <option value="pickup" disabled>تحویل حضوری</option>
</kashi-radio-group>`,
    note: "گزینه‌ها از فرزندان `<option>`؛ `data-description` توضیح، `data-badge` نشان و `data-meta` قیمت یا اطلاعات انتهای کارت.",
    attrs: [
      ["label", "متن", "", "عنوان گروه (legend)"],
      ["name / value", "متن", "", "نام فرم و گزینهٔ انتخاب‌شده"],
      ["variant", "list | inline | cards", "list", "چیدمان"],
      ["hint / error", "متن", "", "راهنما و خطا"],
      ["required / disabled / readonly", "بولی", "", "حالت‌ها"],
    ],
    api: [["kashi-change", "detail: { value }"]],
  },
  "/docs/components/select/": {
    tags: ["kashi-select"],
    module: "choice",
    html: `<kashi-select label="شهر" name="city" placeholder="انتخاب کنید" style="max-width: 20rem">
  <option value="thr">تهران</option>
  <option value="isf">اصفهان</option>
  <option value="kashan">کاشان</option>
  <optgroup label="شمال"><option value="rasht">رشت</option><option value="sari">ساری</option></optgroup>
</kashi-select>`,
    note: "فلش‌ها، Home و End، Enter، Escape و تایپ حرف اول؛ یک `<select>` بومی پنهان زیرش با `name` و `required` در فرم کار می‌کند. با `native` انتخاب‌گر خود سیستم.",
    attrs: [
      ...FIELD,
      ["placeholder", "متن", "", "متن پیش از انتخاب"],
      ["size", "sm | md | lg", "md", "اندازه"],
      ["native", "بولی", "", "فهرست بومی مرورگر"],
      ["readonly / loading", "بولی", "", "فقط‌خواندنی و ردیف‌های اسکلتی هنگام بارگذاری"],
      ["empty-message", "متن", "گزینه‌ای برای انتخاب نیست.", "پیام فهرست خالی"],
    ],
    api: [["kashi-change", "detail: { value }"], ["element.options", "[{ value, label, disabled?, group? }]"]],
  },
  "/docs/components/drawer/": {
    tags: ["kashi-drawer"],
    module: "sheets",
    html: `<button class="k-btn k-btn--secondary" data-kashi-open="page-drawer">فیلترها</button>
<kashi-drawer id="page-drawer" heading="فیلترها" description="نتیجه‌ها را محدود کنید">
  <p>محتوای کشو…</p>
  <div slot="footer">
    <button class="k-btn k-btn--secondary" data-kashi-close>انصراف</button>
    <button class="k-btn k-btn--primary" data-kashi-close="apply">اعمال</button>
  </div>
</kashi-drawer>`,
    note: "دکمه با `data-kashi-open` کشو را باز می‌کند و `data-kashi-close` داخل آن می‌بندد. فوکوس داخل کشو می‌ماند و پس از بستن به دکمه برمی‌گردد.",
    attrs: [
      ["heading / description", "متن", "", "عنوان و توضیح"],
      ["side", "start | end", "end", "سمت باز شدن؛ در RTL start سمت راست است"],
      ["size", "sm | md | lg | full", "md", "پهنا"],
      ["open / dismissible", "بولی / false", "", "باز بودن؛ dismissible=\"false\" با کلیک روی پس‌زمینه بسته نمی‌شود"],
    ],
    api: [["element.show() / close()", "باز و بستن"], ["kashi-open / kashi-close", "detail.returnValue: مقدار data-kashi-close"]],
  },
  "/docs/components/bottom-sheet/": {
    tags: ["kashi-bottom-sheet"],
    module: "sheets",
    html: `<button class="k-btn k-btn--secondary" data-kashi-open="page-sheet">انتخاب روش پرداخت</button>
<kashi-bottom-sheet id="page-sheet" heading="روش پرداخت" snap-points="0.5, 0.9">
  <p>درگاه بانکی، کیف پول یا پرداخت در محل.</p>
</kashi-bottom-sheet>`,
    note: "دستگیره را بکشید؛ روی ارتفاع‌های `snap-points` می‌ایستد و کشیدن به پایین می‌بندد. با کیبورد: Enter روی دستگیره ایست بعدی، ↑↓ تغییر ارتفاع.",
    attrs: [
      ["heading / description", "متن", "", "عنوان و توضیح"],
      ["snap-points", "اعداد ۰ تا ۱", "", "ارتفاع‌های ایست به نسبت صفحه؛ بدون آن به اندازهٔ محتوا"],
      ["snap", "عدد", "0", "ایست اولیه"],
      ["hide-title / show-close", "بولی", "", "عنوان فقط برای صفحه‌خوان و دکمهٔ بستن"],
      ["open / dismissible", "بولی / false", "", "باز بودن و بسته نشدن با کشیدن یا کلیک بیرون"],
    ],
    api: [["element.show() / close()", "باز و بستن"], ["kashi-snap", "detail: { index }"], ["kashi-open / kashi-close", "باز و بسته شدن"]],
  },
  "/docs/components/navbar/": {
    tags: ["kashi-navbar"],
    module: "sheets",
    html: `<kashi-navbar sticky="false">
  <strong slot="brand">کاشی</strong>
  <a href="#" aria-current="page">خانه</a>
  <a href="#">محصولات</a>
  <a href="#" data-badge="جدید">قیمت‌ها</a>
  <a slot="actions" class="k-btn k-btn--primary k-btn--sm" href="#">ورود</a>
</kashi-navbar>`,
    note: "پیوندها فرزندان `<a>` عنصرند؛ زیر `collapse-below` به کشوی منو می‌روند. `slot=\"brand\"` لوگو، `slot=\"actions\"` دکمه‌ها و `slot=\"menu-footer\"` پایین منوی گوشی.",
    attrs: [
      ["brand-href", "نشانی", "/", "پیوند لوگو"],
      ["sticky", "false", "", "نچسبیدن به بالای صفحه"],
      ["variant", "line | pill", "line", "نشان صفحهٔ فعلی"],
      ["centered / floating / transparent", "بولی", "", "چیدمان و ظاهر"],
      ["collapse-below", "sm | md | lg", "md", "عرضی که پیوندها زیرش به منو می‌روند"],
      ["label", "متن", "ناوبری اصلی", "نام ناوبری برای صفحه‌خوان"],
    ],
  },
  "/docs/components/notifications/": {
    tags: ["kashi-notification-center", "kashi-notification-list"],
    module: "sheets",
    html: `<kashi-notification-center placement="bottom-start" items='[{"id":"1","title":"سفارش ۱۰۲۴ ارسال شد","body":"کد رهگیری پست برایتان پیامک شد.","time":"2026-11-30T08:00:00","tone":"success"},{"id":"2","title":"پرداخت موفق","time":"2026-11-29T18:30:00","read":true}]'></kashi-notification-center>`,
    note: "کلیک یا دکمهٔ نقطه اعلان را خوانده می‌کند و `kashi-read` می‌فرستد؛ اعلان با `href` پیوند است و بدون آن `kashi-select` می‌فرستد.",
    items: [
      ["kashi-notification-center", "دکمهٔ زنگ با شمار خوانده‌نشده‌ها و فهرست در پاپ‌اور"],
      ["kashi-notification-list", "خود فهرست، مثلاً در صفحهٔ اعلان‌ها"],
    ],
    attrs: [
      ["heading-level", "۱ تا ۶", "2", "سطح عنوان فهرست؛ گروه‌ها یک سطح پایین‌تر، تا با ساختار عنوان‌های صفحه جور شود"],
      ["items", "JSON", "", "[{ id, title, body?, time, read?, tone?, href?, image? }]"],
      ["heading", "متن", "اعلان‌ها", "عنوان فهرست"],
      ["view-all-href", "نشانی", "", "پیوند «دیدن همه»"],
      ["settings", "بولی", "", "دکمهٔ تنظیمات (kashi-settings)"],
      ["now", "تاریخ ISO", "اکنون", "مرجع زمان نسبی و گروه امروز و دیروز"],
      ["placement", "bottom-start | bottom-end", "bottom-end", "kashi-notification-center: جای پاپ‌اور"],
    ],
    api: [
      ["kashi-read / kashi-read-all", "detail: { id }"],
      ["kashi-select", "detail: { item }"],
      ["element.items / markRead(id) / markAllRead()", "داده و خوانده کردن"],
    ],
  },
  "/docs/components/chat/": {
    tags: ["kashi-chat", "kashi-chat-message", "kashi-typing-indicator"],
    module: "chat",
    html: `<kashi-chat style="--k-chat-height: 20rem">
  <kashi-chat-message from="user" status="read" time="۱۰:۲۱">کد تخفیف من کار نمی‌کند.</kashi-chat-message>
  <kashi-chat-message copyable feedback>کد را بدون فاصله وارد کنید؛ اگر باز هم خطا داد، تاریخ انقضایش را بفرستید.</kashi-chat-message>
  <kashi-typing-indicator name="پشتیبانی"></kashi-typing-indicator>
</kashi-chat>`,
    note: "پیام تازه را با `append` به `<kashi-chat>` اضافه کنید؛ اگر کاربر پایین گفتگو باشد خودکار پایین می‌رود.",
    items: [
      ["kashi-chat", "ظرف گفتگو (role=\"log\") با دکمهٔ «رفتن به آخرین پیام»"],
      ["kashi-chat-message", "حباب پیام کاربر، دستیار یا سیستم"],
      ["kashi-typing-indicator", "«در حال نوشتن…»"],
    ],
    attrs: [
      ["from", "user | assistant | system", "assistant", "kashi-chat-message: فرستنده"],
      ["name / time / status / edited", "متن / ISO یا متن / sending … read | failed / بولی", "", "kashi-chat-message: اطلاعات پیام"],
      ["copyable / copy-text", "بولی / متن", "", "دکمهٔ کپی"],
      ["retry / feedback / rated", "بولی / up | down", "", "دکمهٔ تلاش دوباره و پسند"],
      ["label / auto-scroll", "متن / false", "گفتگو", "kashi-chat: نام و پایین ماندن خودکار"],
      ["name / show-label", "متن / بولی", "", "kashi-typing-indicator"],
      ["variant", "bubble | plain", "bubble", "پاسخ بی‌حباب"],
      ["kashi-typing-indicator variant", "star | glitch | dots", "star", "شمسه، گلیچ یا سه نقطه"],
    ],
    api: [["kashi-retry / kashi-feedback / kashi-copy", "از kashi-chat-message؛ kashi-feedback با detail.value"], ["chat.scrollToEnd()", "رفتن به آخرین پیام"]],
  },
  "/docs/components/chat-composer/": {
    tags: ["kashi-chat-composer"],
    module: "chat",
    html: `<kashi-chat-composer attach="image/*,.pdf" max-length="500" show-hint></kashi-chat-composer>`,
    note: "Enter ارسال و Shift+Enter خط تازه (هنگام تایپ با IME ارسال نمی‌کند)؛ تصویر را می‌شود چسباند. با `streaming` دکمه «توقف» می‌شود.",
    attrs: [
      ["placeholder / label", "متن", "پیام…", "متن خالی و نام برای صفحه‌خوان"],
      ["attach", "بولی یا accept", "", "دکمهٔ پیوست؛ مثلاً image/*,.pdf"],
      ["max-files / max-size", "عدد / بایت", "5 / —", "سقف پیوست‌ها"],
      ["max-length / max-rows", "عدد", "— / 8", "سقف نویسه (شمارنده نزدیک سقف) و ارتفاع"],
      ["streaming / show-hint / disabled", "بولی", "", "حالت‌ها"],
      ["variant", "card | line", "card", "دو ردیفه یا یک‌ردیفه"],
      ["suggestions", "JSON", "", "پیشنهادهای آماده"],
    ],
    api: [["kashi-send", "detail: { text, files }"], ["kashi-stop / kashi-change", "توقف پاسخ و تغییر متن"], ["element.value / send()", "متن و ارسال"]],
  },
  "/docs/components/streaming-text/": {
    tags: ["kashi-streaming-text"],
    module: "chat",
    html: `<kashi-streaming-text speed="12" text="کاشی دیزاین‌سیستم فارسی است؛ همهٔ کامپوننت‌ها راست‌به‌چپ، با تقویم شمسی و ارقام فارسی."></kashi-streaming-text>`,
    note: "برای پاسخ زنده، `streaming` بگذارید و هر تکهٔ تازه را با `element.appendText(chunk)` اضافه کنید؛ صفحه‌خوان پایان پاسخ را یک بار اعلام می‌کند.",
    attrs: [
      ["text", "متن", "متن داخل عنصر", "متن تا این لحظه"],
      ["streaming", "بولی", "", "هنوز در حال نوشتن: نشانگر و aria-busy"],
      ["speed", "کلمه در ثانیه", "", "متن کامل را خودش کلمه‌به‌کلمه نشان می‌دهد"],
      ["cursor", "false", "", "بدون نشانگر"],
    ],
    api: [["element.appendText(chunk)", "افزودن تکهٔ تازه"], ["kashi-done", "پایان نوشتن"]],
  },
  "/docs/components/code-block/": {
    tags: ["kashi-code-block"],
    module: "chat",
    html: `<kashi-code-block language="js" line-numbers highlight-lines="2">
  <template>import { toFaDigits } from "@kashi-ui/persian";
toFaDigits("1405"); // ۱۴۰۵</template>
</kashi-code-block>`,
    note: "کد را داخل `<template>` (یا `<pre>`) بگذارید تا مرورگر آن را اجرا یا تفسیر نکند؛ یا با ویژگی `code`.",
    attrs: [
      ["code", "متن", "محتوای عنصر", "کد"],
      ["language / filename", "متن", "", "برچسب بالا و رنگ‌آمیزی"],
      ["line-numbers / highlight-lines", "بولی / «2,4-6»", "", "شمارهٔ خط و خط‌های برجسته"],
      ["wrap / highlight / max-height", "بولی / false / اندازهٔ CSS", "", "شکستن خط، بدون رنگ و بیشترین ارتفاع"],
    ],
    api: [["kashi-copy", "پس از کپی؛ detail: { value }"], ["element.code", "خواندن و نوشتن کد"]],
  },
  "/docs/components/sortable/": {
    tags: ["kashi-sortable"],
    module: "work",
    html: `<kashi-sortable label="اولویت کارها" style="max-width: 22rem">
  <li data-id="design">طراحی صفحهٔ پرداخت</li>
  <li data-id="api">اتصال به درگاه</li>
  <li data-id="test">تست روی گوشی</li>
</kashi-sortable>`,
    note: "از دستگیره بکشید، یا با کیبورد: فاصله برداشتن، کلیدهای جهت و Home/End حرکت، فاصله رها کردن و Escape لغو.",
    attrs: [
      ["label", "متن", "", "نام فهرست برای صفحه‌خوان"],
      ["disabled", "بولی", "", "غیرفعال"],
    ],
    api: [["kashi-change", "detail: { value } (شناسه‌ها به ترتیب تازه)"], ["element.value", "شناسه‌ها؛ با نوشتن مرتب می‌شود"]],
  },
  "/docs/components/kanban/": {
    tags: ["kashi-kanban"],
    module: "work",
    html: `<kashi-kanban addable>
  <section data-column="todo" data-title="انجام نشده" data-color="var(--k-chart-1)">
    <div data-id="t1">طراحی صفحهٔ ورود</div>
    <div data-id="t2">متن‌های خطا</div>
  </section>
  <section data-column="doing" data-title="در حال انجام" data-limit="2" data-color="var(--k-chart-3)">
    <div data-id="t3">اتصال پیامک</div>
  </section>
  <section data-column="done" data-title="انجام شد" data-color="var(--k-chart-2)"></section>
</kashi-kanban>`,
    note: "کارت‌ها را بین ستون‌ها بکشید، یا با کیبورد: فاصله برداشتن، بالا و پایین در ستون، چپ و راست بین ستون‌ها، فاصله رها کردن و Escape لغو.",
    attrs: [
      ["heading-level", "۱ تا ۶", "3", "سطح عنوان ستون‌ها، تا با ساختار عنوان‌های صفحه جور شود"],
      ["label", "متن", "تابلو", "نام تابلو برای صفحه‌خوان"],
      ["addable / add-label", "بولی / متن", "افزودن کارت", "دکمهٔ افزودن پایین هر ستون"],
      ["data-column / data-title / data-limit / data-color", "روی section", "", "شناسه، عنوان، سقف کارت و رنگ ستون"],
    ],
    api: [["kashi-change", "detail: { value: { ستون: [شناسه‌ها] }, id, column }"], ["kashi-add", "detail: { column }"]],
  },
  "/docs/persian/invoice/": {
    tags: ["kashi-invoice"],
    module: "invoice",
    html: `<kashi-invoice data='{"number":"۱۴۰۵-۰۴۷","date":"2026-11-30","seller":{"name":"شرکت نرم‌افزاری کاشی","economicCode":"10380284790"},"buyer":{"name":"فروشگاه آفتاب","economicCode":"10103265743"},"items":[{"description":"طراحی رابط کاربری","quantity":40,"unit":"ساعت","unitPrice":4500000},{"description":"پیاده‌سازی","quantity":60,"unit":"ساعت","unitPrice":5000000,"discount":15000000}]}'></kashi-invoice>`,
    note: "داده با ویژگی `data` (JSON) یا `element.data`؛ تاریخ‌ها `YYYY-MM-DD`. دکمهٔ چاپ پنجرهٔ چاپ و «ذخیره به PDF» مرورگر را باز می‌کند.",
    attrs: [
      ["heading-level", "۱ تا ۶", "2", "سطح عنوان فاکتور؛ فروشنده، خریدار و توضیحات یک سطح پایین‌تر، تا با ساختار عنوان‌های صفحه جور شود"],
      ["data", "JSON", "", "{ variant?, number, date, validUntil?, taxId?, seller, buyer, items, vatRate?, currency?, notes? }"],
      ["signatures / print-button", "false", "", "بدون جای امضا و دکمهٔ چاپ"],
    ],
    api: [["element.data", "خواندن و گذاشتن داده"], ["element.totals", "{ subtotal, discount, taxable, vat, payable }"]],
  },
  "/docs/components/gantt/": {
    tags: ["kashi-gantt"],
    module: "gantt",
    html: `<kashi-gantt editable today="2026-11-30" tasks='[{"id":"research","name":"پژوهش کاربر","start":"2026-11-22","end":"2026-11-26","progress":100},{"id":"design","name":"طراحی رابط","start":"2026-11-27","end":"2026-12-04","progress":60,"dependsOn":["research"]},{"id":"build","name":"پیاده‌سازی","start":"2026-12-05","end":"2026-12-16","progress":10,"dependsOn":["design"]},{"id":"launch","name":"انتشار","start":"2026-12-18","end":"2026-12-18","milestone":true,"dependsOn":["build"]}]'></kashi-gantt>`,
    note: "با `editable` نوارها با ماوس و کیبورد جابه‌جا می‌شوند و کلیک روی نوار منوی تغییر زمان را باز می‌کند؛ `kashi-change` می‌آید و تاریخ کار در خود عنصر هم به‌روز می‌شود.",
    attrs: [
      ["tasks", "JSON", "", "[{ id, name, start, end, progress?, color?, dependsOn?, milestone? }]؛ یا element.tasks"],
      ["from / to / today", "YYYY-MM-DD", "خودکار / امروز", "بازهٔ نمودار و خط امروز"],
      ["editable", "بولی", "", "جابه‌جایی و تغییر طول"],
      ["holidays", "false", "", "بدون رنگ تعطیلات رسمی"],
      ["reschedule-menu", "false", "", "بدون منوی تغییر زمان با کلیک (وقتی ویرایشگر خودتان را دارید)"],
      ["label / task-header", "متن", "نمودار گانت / کار", ""],
    ],
    api: [["kashi-change", "detail: { id, start, end }"], ["element.tasks", "خواندن و گذاشتن کارها"]],
  },
  "/docs/components/signature-pad/": {
    tags: ["kashi-signature-pad"],
    module: "capture",
    html: `<kashi-signature-pad label="امضای قرارداد" name="signature" required></kashi-signature-pad>`,
    note: "با `name` تصویر PNG امضا (data URL) همراه فرم می‌رود؛ جوهر خروجی همیشه تیره است.",
    attrs: [
      ["label / hint / error", "متن", "", ""],
      ["name / required / disabled / readonly", "", "", "مثل بقیهٔ فیلدها"],
      ["allow-typed", "false", "", "بدون حالت «تایپ امضا»"],
      ["pen-width / export-color", "عدد / رنگ", "2.5 / #0b0c0f", "قلم و جوهر خروجی"],
    ],
    api: [["kashi-change", "detail: { value } (data URL یا null)"], ["element.toDataURL() / isEmpty() / undo() / clear()", ""]],
  },
  "/docs/components/image-cropper/": {
    tags: ["kashi-image-cropper"],
    module: "capture",
    html: `<kashi-image-cropper src="/og.png" alt="تصویر نمونه" shape="circle" label="عکس پروفایل"></kashi-image-cropper>`,
    note: "`element.crop({ width: 256 })` یک Blob می‌دهد؛ برای تصویر دامنهٔ دیگر CORS لازم است.",
    attrs: [
      ["src / alt / label", "متن", "", ""],
      ["aspect", "1 یا 16/9", "1", "نسبت کادر"],
      ["shape", "rect | circle", "rect", ""],
      ["max-zoom / rotatable", "عدد / false", "4 / ", "بیشترین بزرگ‌نمایی و دکمهٔ چرخش"],
    ],
    api: [["kashi-change", "detail: { area, zoom, rotation } (ناحیه به پیکسل تصویر)"], ["element.crop(options)", "Promise<Blob>"], ["element.area", "ناحیهٔ فعلی"]],
  },
  "/docs/components/virtual-list/": {
    tags: ["kashi-virtual-list"],
    module: "lists",
    html: `<kashi-virtual-list id="contacts" estimate-size="48" height="16rem"></kashi-virtual-list>
<script type="module">
  const list = document.getElementById("contacts");
  list.items = Array.from({ length: 10000 }, (_, i) => ({ name: "مخاطب " + (i + 1), note: i % 9 ? "تهران" : "یزد · مشتری ویژه با سابقهٔ خرید بیش از پنج سال و تخفیف همیشگی" }));
  // ردیف‌ها هر ارتفاعی می‌توانند داشته باشند؛ ارتفاع واقعی پیش از نمایش اندازه گرفته می‌شود
  list.renderItem = (c) => {
    const row = document.createElement("div");
    row.style.cssText = "padding: .75rem 1rem; border-block-end: 1px solid var(--k-border-secondary)";
    row.append(c.name, document.createElement("br"), c.note);
    return row;
  };
</script>`,
    note: "موردها با `element.items` و شکل هر مورد با `element.renderItem` (HTML یا Node).",
    attrs: [
      ["estimate-size", "عدد", "48", "ارتفاع تخمینی پیش از اندازه‌گیری"],
      ["overscan", "عدد", "6", "موردهای اضافهٔ بالا و پایین پنجره"],
      ["fixed-size", "بولی", "", "همه هم‌قد (بدون اندازه‌گیری)؛ اگر محتوایی جا نشود خودش اندازه می‌گیرد"],
      ["gap", "عدد (px)", "0", "فاصلهٔ موردها"],
      ["height / label", "اندازهٔ CSS / متن", "--k-vlist-height / فهرست n موردی", ""],
    ],
    api: [["element.items / element.renderItem", ""], ["element.scrollToIndex(i, align)", ""], ["kashi-end-reached", "نزدیک آخر فهرست؛ detail: { count }"]],
  },
  "/docs/components/infinite-scroll/": {
    tags: ["kashi-infinite-scroll"],
    module: "lists",
    html: `<kashi-infinite-scroll has-more max-height="16rem" label="خبرها">
  <article class="k-card" style="padding: 1rem">خبر ۱</article>
  <article class="k-card" style="padding: 1rem">خبر ۲</article>
</kashi-infinite-scroll>`,
    note: "با رسیدن به پایین `kashi-load-more` می‌آید: `loading` بگذارید، موردهای تازه را به `element.list` اضافه کنید و `loading` را بردارید؛ آخر کار `has-more` را بردارید.",
    attrs: [
      ["has-more / loading", "بولی", "", ""],
      ["error", "متن", "", "خطا با «تلاش دوباره»؛ خالی برای پیام پیش‌فرض"],
      ["mode", "auto | button", "auto", ""],
      ["root-margin / max-height / end-message / label", "", "320px /  / همهٔ موارد نمایش داده شد.", ""],
    ],
    api: [["kashi-load-more", "detail: { count }"], ["element.list", "فهرستی که موردهای تازه به آن اضافه می‌شوند"]],
  },
  "/docs/components/scheduler/": {
    tags: ["kashi-scheduler"],
    module: "work",
    html: `<kashi-scheduler date="2026-11-30" now="2026-11-30T11:20:00" start-hour="9" end-hour="17" events='[{"id":"1","title":"جلسهٔ تیم","start":"2026-11-30T10:00:00","end":"2026-11-30T11:00:00","description":"اتاق ۲"},{"id":"2","title":"دمو برای مشتری","start":"2026-12-01T13:00:00","end":"2026-12-01T14:30:00","color":"var(--k-chart-3)"}]'></kashi-scheduler>`,
    note: "خانهٔ خالی با کلیک یا Enter رویداد `kashi-slot` می‌فرستد و کلیدهای جهت بین خانه‌ها می‌روند؛ کلیک روی رویداد `kashi-event`.",
    attrs: [
      ["heading-level", "۱ تا ۶", "2", "سطح عنوان بازهٔ زمانی، تا با ساختار عنوان‌های صفحه جور شود"],
      ["events", "JSON", "", "[{ id, title, start, end, color?, description? }]"],
      ["date / view", "YYYY-MM-DD / week | day", "امروز / week", "روز و نما"],
      ["start-hour / end-hour / step", "عدد / دقیقه", "8 / 20 / 30", "ساعت‌های جدول و طول خانه"],
      ["holidays", "false", "", "بدون رنگ تعطیل"],
      ["now / hour-height", "ISO / اندازهٔ CSS", "اکنون / 3.5rem", "خط «اکنون» و ارتفاع هر ساعت"],
    ],
    api: [["kashi-slot", "detail: { start }"], ["kashi-event", "detail: { event }"], ["kashi-date-change / kashi-view-change", "detail: { date } / { view }"]],
  },
  "/docs/components/gallery/": {
    tags: ["kashi-gallery"],
    module: "media",
    html: `<kashi-gallery columns="3" aspect="4 / 3">
  <img src="/og.png" alt="کاشی" data-caption="کاشی، دیزاین‌سیستم فارسی">
  <img src="/og.png" alt="کاشی ۲">
  <img src="/og.png" alt="کاشی ۳">
</kashi-gallery>`,
    note: "فرزندان `<img>` تصویرهای کوچک‌اند؛ `data-full` تصویر بزرگ و `data-caption` زیرنویس. در نمایش تمام‌صفحه کلیدهای جهت، Home و End، کشیدن انگشت و بزرگ‌نمایی کار می‌کنند.",
    attrs: [
      ["columns / aspect", "عدد / نسبت", "خودکار / 1 / 1", "ستون‌ها و نسبت تصویرهای کوچک"], // eslint-disable-line kashi/persian-digits -- مقدار پیش‌فرض attribute، همان‌طور که در HTML نوشته می‌شود
      ["max", "عدد", "", "بقیه با «+n» روی آخری"],
      ["loop / thumbnails", "بولی / false", "", "از آخر به اول و بدون نوار تصویرهای کوچک"],
      ["images", "JSON", "", "به‌جای فرزندان: [{ src, alt, caption?, thumb? }]"],
    ],
    api: [["element.openAt(index)", "باز کردن نمایش تمام‌صفحه"], ["kashi-open / kashi-change / kashi-close", "detail: { index }"]],
  },
  "/docs/components/qr-code/": {
    tags: ["kashi-qr-code"],
    module: "media",
    html: `<kashi-qr-code value="https://kashi.sepantapouya.com" size="160"></kashi-qr-code>`,
    note: "بدون کتابخانه و به شکل SVG؛ فارسی هم با UTF-8. عنصر `slot=\"logo\"` وسط کد می‌نشیند.",
    attrs: [
      ["value", "متن", "", "متن یا نشانی"],
      ["size / margin", "پیکسل / خانه", "160 / 4", "اندازه و حاشیهٔ خالی"],
      ["level", "L | M | Q | H", "M", "سطح تصحیح خطا؛ با لوگو H"],
      ["rounded / label", "false / متن", "", "گوشهٔ تیز و نام دسترس‌پذیر"],
    ],
  },
  "/docs/components/rich-text/": {
    tags: ["kashi-rich-text"],
    module: "rich-text",
    html: `<kashi-rich-text label="توضیح محصول" name="description" style="max-width: 36rem"><p>این کتاب <strong>چاپ دوم</strong> است.</p></kashi-rich-text>`,
    note: "HTML داخل عنصر مقدار اولیه است و پیش از نمایش پاک‌سازی می‌شود. Shift+Space نیم‌فاصله، Ctrl+K پیوند؛ جهت هر بند جدا عوض می‌شود.",
    attrs: [
      ["label / placeholder", "متن", "بنویسید…", "برچسب و متن خالی"],
      ["value / name", "HTML / متن", "", "مقدار و نام فرم (HTML پاک‌شده ارسال می‌شود)"],
      ["tools", "فهرست با فاصله", "همه", "مثلاً «bold italic | link»"],
      ["min-height / show-count", "اندازهٔ CSS / false", "8rem", "ارتفاع و شمارش کلمه"],
      ["hint / error / disabled", "", "", "راهنما، خطا و غیرفعال"],
    ],
    api: [["kashi-change", "detail: { value, text }"], ["element.value / element.text", "HTML پاک‌شده و متن ساده"]],
  },
  "/docs/components/form/": {
    tags: ["kashi-form"],
    module: "validate",
    html: `<kashi-form>
  <form style="display: grid; gap: 1rem; max-width: 24rem">
    <kashi-input label="نام و نام خانوادگی" name="name" data-rules="required minLength:3"></kashi-input>
    <kashi-national-id label="کد ملی" name="nationalId" data-rules="required nationalId"></kashi-national-id>
    <kashi-checkbox label="قوانین را می‌پذیرم" name="agree" data-rules="required"></kashi-checkbox>
    <button class="k-btn k-btn--primary">ثبت‌نام</button>
  </form>
</kashi-form>`,
    note: "روی هر فیلد `data-rules` بنویسید (`data-message` پیام دلخواه). هنگام ارسال خلاصهٔ خطاها بالای فرم می‌آید، اولین فیلد نادرست فوکوس می‌گیرد و هر خطا با اصلاح همان فیلد می‌رود.",
    attrs: [
      ["data-rules", "required، email، minLength:n، maxLength:n، min:n، max:n، pattern:…، nationalId، legalId، mobile، landline، card، iban، postalCode، match:نام", "", "روی هر فیلد؛ اولین خطا نمایش داده می‌شود"],
      ["validate-on", "blur | change | submit", "blur", "زمان بررسی"],
      ["summary", "false", "", "بدون خلاصهٔ خطاها"],
    ],
    api: [
      ["kashi-submit", "فرم درست است؛ detail: { values }. با preventDefault ارسال معمولی انجام نمی‌شود"],
      ["validate() / values / setError(name, msg) / clear()", "بررسی، مقدارها، خطای سرور و پاک کردن"],
      ["addRule(name, fn)", "قاعدهٔ دلخواه: (value, values) => پیام یا null"],
    ],
  },
  "/docs/persian/bank-card/": {
    tags: ["kashi-bank-card"],
    module: "cards",
    html: `<kashi-bank-card number="6037991234567893" holder="عطیه عبائیان" expiry="08/05" style="max-width: 22rem"></kashi-bank-card>`,
    attrs: [
      ["number", "شمارهٔ کارت", "", "بانک از شش رقم اول تشخیص داده می‌شود"],
      ["iban", "شمارهٔ شبا", "", "زیر شمارهٔ کارت، با یا بدون IR"],
      ["holder / expiry", "متن", "", "نام دارنده و تاریخ انقضا"],
      ["masked", "بولی", "", "پنهان کردن ارقام میانی شمارهٔ کارت"],
      ["variant", "tile | aurora | holo | metal | minimal | damavand | shamsa | geometric | banknote | poster | night | vertical", "tile", "طرح کارت"],
      ["logo / digits", "false / fa | latin", "", "بدون لوگو و خط ارقام"],
    ],
  },
  "/docs/persian/receipt/": {
    tags: ["kashi-receipt"],
    module: "cards",
    html: `<kashi-receipt status="success" amount="1250000" merchant="فروشگاه کاشی" tracking-code="583920174" card-number="6037991234567893" date="2026-11-30T10:24:00" style="max-width: 24rem">
  <a class="k-btn k-btn--primary k-btn--block" href="#">بازگشت به فروشگاه</a>
</kashi-receipt>`,
    note: "محتوای خود عنصر دکمه‌های پایین رسید است.",
    attrs: [
      ["heading-level", "۱ تا ۶", "2", "سطح عنوان رسید، تا با ساختار عنوان‌های صفحه جور شود"],
      ["status", "success | failed | pending", "success", "وضعیت"],
      ["amount / unit", "عدد / toman | rial", "— / toman", "مبلغ، با مبلغ به حروف"],
      ["heading / description", "متن", "بر اساس وضعیت", "عنوان و توضیح"],
      ["merchant / tracking-code / reference-id", "متن", "", "پذیرنده، کد پیگیری (با دکمهٔ کپی) و شمارهٔ مرجع"],
      ["card-number / date", "شماره / ISO", "", "کارت پوشانده با لوگوی بانک و تاریخ شمسی"],
      ["rows", "JSON", "", "ردیف‌های دیگر: [[\"عنوان\", \"مقدار\"]]"],
    ],
  },
  "/docs/persian/date-tile/": {
    tags: ["kashi-date-tile"],
    module: "cards",
    html: `<kashi-date-tile date="2026-03-21"></kashi-date-tile>
<kashi-date-tile date="2026-11-30" size="sm"></kashi-date-tile>`,
    attrs: [
      ["date", "YYYY-MM-DD", "امروز", "تاریخ"],
      ["holidays / gregorian", "false", "", "بدون مناسبت تعطیل و بدون معادل میلادی"],
      ["size", "sm | md | lg", "md", "اندازه"],
    ],
  },
  "/docs/persian/business-hours/": {
    tags: ["kashi-business-hours"],
    module: "hours",
    html: `<kashi-business-hours name="hours" style="max-width: 40rem"></kashi-business-hours>`,
    note: "پیش‌فرض شنبه تا چهارشنبه ۹ تا ۱۷ و پنجشنبه ۹ تا ۱۳؛ با `name` هفت روز به شکل JSON در فرم ارسال می‌شود (اگر بازه‌ها درست باشند).",
    attrs: [
      ["value", "JSON", "پیش‌فرض", "[{ open, ranges: [{ from, to }] }] برای شنبه تا جمعه"],
      ["label", "متن", "ساعت کاری", "عنوان"],
      ["step / max-ranges", "دقیقه / عدد", "30 / 3", "گام ↑↓ و بیشترین بازه در روز"],
      ["summary / now", "false / ISO", "", "بدون خلاصه و مرجع «الان باز است»"],
      ["name / digits / disabled", "", "", "نام فرم، ارقام و غیرفعال"],
    ],
    api: [["kashi-change", "detail: { value, valid }"], ["element.value / element.valid", "هفت روز و درستی بازه‌ها"]],
  },
};

/** همهٔ تگ‌های مستندشده، برای بررسی اینکه هیچ عنصری از قلم نیفتد */
export const DOCUMENTED_TAGS = new Set(Object.values(ELEMENT_DOCS).flatMap((d) => d.tags));
