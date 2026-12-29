import { COMPONENT_CATEGORIES } from "./categories.ts";

export interface NavItem { title: string; href: string; badge?: string }
export interface NavGroup {
  title: string;
  items: NavItem[];
  /** دستهٔ کامپوننت: کلید و آیکون از data/categories.ts */
  category?: string;
  icon?: string;
}

const RAW: NavGroup[] = [
  {
    title: "شروع",
    items: [
      { title: "معرفی", href: "/docs/" },
      { title: "نصب", href: "/docs/installation/" },
      { title: "سفارشی‌سازی و تم", href: "/docs/theming/" },
      { title: "دوزبانه، فارسی و انگلیسی", href: "/docs/i18n/" },
      { title: "مقایسه با دیگران", href: "/docs/compare/" },
      { title: "نسخه‌ها", href: "/docs/changelog/" },
    ],
  },
  {
    title: "پلتفرم‌ها",
    items: [
      { title: "shadcn/ui", href: "/docs/shadcn/", badge: "جدید" },
      { title: "Tailwind", href: "/docs/tailwind/" },
      { title: "وب کامپوننت‌ها", href: "/docs/web-components/" },
      { title: "Vue", href: "/docs/vue/" },
      { title: "Svelte", href: "/docs/svelte/" },
      { title: "Flutter", href: "/docs/flutter/" },
      { title: "مینی‌اپ تلگرام و بله", href: "/docs/miniapp/" },
      { title: "افزونهٔ وردپرس", href: "/docs/wordpress/" },
      { title: "سرور (PHP، Python، Go)", href: "/docs/server/" },
    ],
  },
  {
    title: "ابزارها",
    items: [
      { title: "پلاگین‌های فیگما", href: "/docs/figma/" },
      { title: "استفاده با هوش مصنوعی", href: "/docs/ai/" },
      { title: "راه‌اندازی دستیار", href: "/docs/agent-setup/", badge: "جدید" },
      { title: "افزونهٔ VS Code", href: "/docs/vscode/" },
      { title: "لینت فارسی و RTL", href: "/docs/lint/" },
    ],
  },
  {
    title: "پایه‌ها",
    items: [
      { title: "رنگ", href: "/docs/colors/" },
      { title: "تایپوگرافی", href: "/docs/typography/" },
      { title: "فاصله و اندازه", href: "/docs/spacing/", badge: "جدید" },
      { title: "حرکت", href: "/docs/motion/" },
      { title: "برند کاشی", href: "/docs/brand/" },
    ],
  },
  {
    title: "آیکون‌ها",
    items: [
      { title: "آیکون‌ها", href: "/docs/icons/" },
      { title: "آیکون‌های تازه", href: "/docs/icons/new/" },
      { title: "آیکون‌های متحرک", href: "/docs/icons/animated/" },
      { title: "راهنمای آیکون‌ها", href: "/docs/icons/usage/" },
      { title: "مقایسهٔ آیکون‌ها", href: "/docs/icons/compare/" },
    ],
  },
  {
    title: "راهنمای طراحی",
    items: [
      { title: "دیزاین اتمیک", href: "/docs/atomic/" },
      { title: "حالت‌های کامپوننت‌ها", href: "/docs/states/" },
      { title: "موبایل و لمس", href: "/docs/mobile/", badge: "جدید" },
      { title: "نوشتن متن رابط", href: "/docs/writing/" },
      { title: "دسترس‌پذیری", href: "/docs/accessibility/" },
      { title: "گزارش رسمی دسترس‌پذیری (ACR)", href: "/docs/accessibility-report/" },
    ],
  },
  {
    title: "پایداری و امنیت",
    items: [
      { title: "سیاست تغییرات", href: "/docs/versioning/" },
      { title: "مهاجرت به ۲.۰", href: "/docs/migration/" },
      { title: "گزارش سلامت پروژه", href: "/docs/health/", badge: "جدید" },
      { title: "مهاجرت از MUI", href: "/docs/migrate-from-mui/" },
      { title: "مهاجرت از Ant Design", href: "/docs/migrate-from-antd/" },
      { title: "امنیت", href: "/docs/security/" },
      { title: "حجم کامپوننت‌ها", href: "/docs/sizes/" },
    ],
  },
  {
    title: "فارسی",
    items: [
      { title: "فیلد فارسی", href: "/docs/persian/input/" },
      { title: "دیت‌پیکر شمسی", href: "/docs/persian/date-picker/" },
      { title: "انتخاب ساعت", href: "/docs/persian/time-picker/" },
      { title: "کد تأیید (OTP)", href: "/docs/persian/otp/" },
      { title: "بازهٔ تاریخ شمسی", href: "/docs/persian/date-range/" },
      { title: "انتخاب ماه", href: "/docs/persian/month-picker/" },
      { title: "شمارش معکوس", href: "/docs/persian/countdown/" },
      { title: "هیت‌مپ فعالیت", href: "/docs/persian/activity-heatmap/" },
      { title: "انتخاب استان", href: "/docs/persian/province/" },
      { title: "نقشهٔ ایران", href: "/docs/persian/iran-map/" },
      { title: "فرم نشانی", href: "/docs/persian/address/" },
      { title: "انتخاب نوبت", href: "/docs/persian/appointment/" },
      { title: "ساعت کاری", href: "/docs/persian/business-hours/" },
      { title: "ویرایش نگارشی", href: "/docs/persian/text-fix/" },
      { title: "نمایش مبلغ", href: "/docs/persian/money/" },
      { title: "بازهٔ قیمت", href: "/docs/persian/price-range/" },
      { title: "کارت بانکی", href: "/docs/persian/bank-card/" },
      { title: "فاکتور رسمی و پیش‌فاکتور", href: "/docs/persian/invoice/" },
      { title: "رسید پرداخت", href: "/docs/persian/receipt/" },
      { title: "برگ تقویم", href: "/docs/persian/date-tile/" },
      { title: "لوگوی بانک‌ها", href: "/docs/persian/bank-logos/" },
      { title: "ابزارهای فارسی", href: "/docs/persian/utilities/" },
      { title: "اسکیماهای Zod و Yup", href: "/docs/schemas/" },
    ],
  },
  {
    title: "کامپوننت‌ها",
    items: [
      { title: "اعتبارسنجی فرم", href: "/docs/components/form/" },
      { title: "گفتگو", href: "/docs/components/chat/" },
      { title: "کادر پیام", href: "/docs/components/chat-composer/" },
      { title: "ورودی با اشاره", href: "/docs/components/mention-input/" },
      { title: "انتخاب اموجی", href: "/docs/components/emoji-picker/" },
      { title: "متن کلمه‌به‌کلمه", href: "/docs/components/streaming-text/" },
      { title: "بلوک کد", href: "/docs/components/code-block/" },
      { title: "نمایش تفاوت", href: "/docs/components/diff-viewer/" },
      { title: "نمایش JSON", href: "/docs/components/json-viewer/" },
      { title: "فهرست کشیدنی", href: "/docs/components/sortable/" },
      { title: "کانبان", href: "/docs/components/kanban/" },
      { title: "گالری تصاویر", href: "/docs/components/gallery/" },
      { title: "ویرایشگر متن", href: "/docs/components/rich-text/" },
      { title: "مرکز اعلان‌ها", href: "/docs/components/notifications/" },
      { title: "کد QR", href: "/docs/components/qr-code/" },
      { title: "برنامهٔ زمانی", href: "/docs/components/scheduler/" },
      { title: "تقویم رویدادها", href: "/docs/components/event-calendar/" },
      { title: "تاریخ و ساعت", href: "/docs/components/date-time-picker/" },
      { title: "نمودار گانت", href: "/docs/components/gantt/" },
      { title: "امضا", href: "/docs/components/signature-pad/" },
      { title: "برش تصویر", href: "/docs/components/image-cropper/" },
      { title: "نوار ناوبری", href: "/docs/components/navbar/" },
      { title: "کشو", href: "/docs/components/drawer/" },
      { title: "برگهٔ پایین", href: "/docs/components/bottom-sheet/" },
      { title: "آواتار", href: "/docs/components/avatar/" },
      { title: "کاروسل", href: "/docs/components/carousel/" },
      { title: "انتخاب چندتایی", href: "/docs/components/multi-select/" },
      { title: "انتخاب رنگ", href: "/docs/components/color-picker/" },
      { title: "نمونهٔ رنگ", href: "/docs/components/swatch-group/" },
      { title: "جستجو با پیشنهاد", href: "/docs/components/search-suggest/" },
      { title: "تور معرفی", href: "/docs/components/tour/" },
      { title: "گیج", href: "/docs/components/meter/" },
      { title: "اسپلیتر", href: "/docs/components/splitter/" },
      { title: "نمودار", href: "/docs/components/charts/" },
      { title: "منوی راست‌کلیک", href: "/docs/components/context-menu/" },
      { title: "ویرایش درجا", href: "/docs/components/inline-edit/" },
      { title: "نمای درختی", href: "/docs/components/tree-view/" },
      { title: "فهرست مطالب", href: "/docs/components/table-of-contents/" },
      { title: "فهرست توضیحات", href: "/docs/components/description-list/" },
      { title: "انتخاب سلسله‌مراتبی", href: "/docs/components/cascader/" },
      { title: "انتخاب درختی", href: "/docs/components/tree-select/" },
      { title: "فهرست انتقال", href: "/docs/components/transfer-list/" },
      { title: "سازندهٔ فیلتر", href: "/docs/components/filter-builder/" },
      { title: "ورود داده از اکسل", href: "/docs/components/data-import/", badge: "جدید" },
      { title: "جدول محوری", href: "/docs/components/pivot-table/", badge: "جدید" },
      { title: "چارت سازمانی", href: "/docs/components/org-chart/", badge: "جدید" },
      { title: "بارکد", href: "/docs/components/barcode/", badge: "جدید" },
      { title: "اسکن بارکد", href: "/docs/components/barcode-scanner/", badge: "جدید" },
      { title: "پخش صدا", href: "/docs/components/audio-player/", badge: "جدید" },
      { title: "ضبط صدا", href: "/docs/components/audio-recorder/", badge: "جدید" },
      { title: "مراحل فکر کردن", href: "/docs/components/reasoning/", badge: "جدید" },
      { title: "منابع پاسخ", href: "/docs/components/sources/", badge: "جدید" },
      { title: "اجرای ابزار", href: "/docs/components/tool-call/", badge: "جدید" },
      { title: "کارت تأیید", href: "/docs/components/approval-card/", badge: "جدید" },
      { title: "بازخورد پیام", href: "/docs/components/message-feedback/", badge: "جدید" },
      { title: "کارت محصول", href: "/docs/components/product-card/", badge: "جدید" },
      { title: "کارت قیمت", href: "/docs/components/pricing-card/", badge: "جدید" },
      { title: "نظر مشتری", href: "/docs/components/testimonial/", badge: "جدید" },
      { title: "نوار اعلان", href: "/docs/components/announcement-bar/", badge: "جدید" },
      { title: "پایین سایت", href: "/docs/components/site-footer/", badge: "جدید" },
      { title: "نوار پیمایش پایین", href: "/docs/components/navigation-bar/" },
      { title: "فهرست", href: "/docs/components/list/" },
      { title: "دکمهٔ دوبخشی", href: "/docs/components/split-button/" },
      { title: "دکمهٔ شناور", href: "/docs/components/fab/" },
      { title: "گیج عقربه‌ای", href: "/docs/components/gauge/" },
      { title: "حلقه‌های فعالیت", href: "/docs/components/activity-rings/" },
      { title: "چرخ انتخاب", href: "/docs/components/wheel-picker/" },
      { title: "معرفی شخص", href: "/docs/components/persona/" },
      { title: "برچسب با توضیح", href: "/docs/components/info-label/" },
      { title: "پیوند", href: "/docs/components/link/" },
      { title: "گروه دکمه", href: "/docs/components/button-group/" },
      { title: "چیپس", href: "/docs/components/chips/" },
      { title: "قدرت رمز عبور", href: "/docs/components/password-strength/" },
      { title: "سگمنت", href: "/docs/components/segmented-control/" },
      { title: "دکمهٔ تغییر وضعیت", href: "/docs/components/toggle-group/" },
      { title: "نوار ابزار و نوار منو", href: "/docs/components/toolbar/" },
      { title: "دکمهٔ کپی", href: "/docs/components/copy-button/" },
      { title: "بنر", href: "/docs/components/banner/" },
      { title: "امتیاز ستاره‌ای", href: "/docs/components/rating/" },
      { title: "کامبوباکس", href: "/docs/components/combobox/" },
      { title: "کامند پالت", href: "/docs/components/command-palette/" },
      { title: "ورودی تگ", href: "/docs/components/tag-input/" },
      { title: "آپلود فایل", href: "/docs/components/file-upload/" },
      { title: "اسلایدر", href: "/docs/components/slider/" },
      { title: "ورودی عدد", href: "/docs/components/number-input/" },
      { title: "پاپ‌اور", href: "/docs/components/popover/" },
      { title: "کارت پیش‌نمایش", href: "/docs/components/hover-card/" },
      { title: "کارت آمار", href: "/docs/components/stat-card/" },
      { title: "تایم‌لاین", href: "/docs/components/timeline/" },
      { title: "سایدبار", href: "/docs/components/side-nav/" },
      { title: "آکاردئون", href: "/docs/components/accordion/" },
      { title: "اسکلتون", href: "/docs/components/skeleton/" },
      { title: "جدول داده", href: "/docs/components/table/" },
      { title: "فهرست مجازی", href: "/docs/components/virtual-list/" },
      { title: "بارگذاری پیوسته", href: "/docs/components/infinite-scroll/" },
      { title: "جداکننده و کلید میان‌بر", href: "/docs/components/divider/" },
      { title: "حالت خالی", href: "/docs/components/empty-state/" },
      { title: "صفحهٔ نتیجه", href: "/docs/components/result/" },
      { title: "صفحه‌بندی", href: "/docs/components/pagination/" },
      { title: "استپر", href: "/docs/components/stepper/" },
      { title: "بردکرامب", href: "/docs/components/breadcrumb/" },
      { title: "دراپ‌داون", href: "/docs/components/dropdown-menu/" },
      { title: "نوار پیشرفت", href: "/docs/components/progress/" },
      { title: "توست", href: "/docs/components/toast/" },
      { title: "سلکت", href: "/docs/components/select/" },
      { title: "دیالوگ", href: "/docs/components/dialog/" },
      { title: "تولتیپ", href: "/docs/components/tooltip/" },
      { title: "رادیو", href: "/docs/components/radio/" },
      { title: "تب‌ها", href: "/docs/components/tabs/" },
      { title: "چک‌باکس", href: "/docs/components/checkbox/" },
      { title: "دکمه", href: "/docs/components/button/" },
      { title: "سوییچ", href: "/docs/components/switch/" },
      { title: "کارت", href: "/docs/components/card/" },
      { title: "بج", href: "/docs/components/badge/" },
      { title: "ورودی", href: "/docs/components/input/" },
      { title: "هشدار", href: "/docs/components/alert/" },
    ],
  },
];

// گروه «کامپوننت‌ها» به دسته‌های data/categories.ts باز می‌شود، به همان ترتیب
function byCategory(items: NavItem[]): NavGroup[] {
  const left = new Map(items.map((i) => [i.href.split("/").filter(Boolean).pop()!, i]));
  const groups = COMPONENT_CATEGORIES.map((c) => ({
    title: c.label,
    category: c.key,
    icon: c.icon,
    items: c.slugs.map((slug) => {
      const item = left.get(slug);
      if (!item) throw new Error(`data/categories.ts: «${slug}» در nav.ts نیست یا در دو دسته آمده است`);
      left.delete(slug);
      return item;
    }),
  }));
  if (left.size) throw new Error(`data/categories.ts: این کامپوننت‌ها دسته ندارند: ${[...left.keys()].join("، ")}`);
  return groups;
}
export const nav: NavGroup[] = RAW.flatMap((g) => (g.title === "کامپوننت‌ها" ? byCategory(g.items) : [g]));

/** همهٔ صفحه‌های کامپوننت، عمومی و فارسی */
export const componentItems: NavItem[] = nav.filter((g) => g.category || g.title === "فارسی").flatMap((g) => g.items);

/** صفحهٔ قبل و بعد برای پیمایش پایین صفحه */
export function siblings(path: string) {
  const flat = nav.flatMap((g) => g.items);
  const norm = (p: string) => (p.endsWith("/") ? p : p + "/");
  const i = flat.findIndex((item) => item.href === norm(path));
  return { prev: i > 0 ? flat[i - 1] : undefined, next: i >= 0 ? flat[i + 1] : undefined };
}
