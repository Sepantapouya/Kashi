// دسته‌بندی کامپوننت‌ها بر اساس کاربرد؛ یک منبع برای منوی کنار مستندات، صفحهٔ کامپوننت‌ها و جستجو.
// هر صفحهٔ /docs/components/ باید درست در یک دسته باشد؛ nav.ts اگر جا بیفتد یا تکراری باشد build را متوقف می‌کند.
export interface Category {
  key: string;
  label: string;
  /** نام آیکون کاشی */
  icon: string;
  text?: string;
  slugs: string[];
}

export const COMPONENT_CATEGORIES: Category[] = [
  { key: "action", label: "دکمه و کنش", icon: "cursor-click", text: "هر چیزی که با یک فشردن کاری را شروع می‌کند؛ با حالت بارگذاری، غیرفعال و نام برای صفحه‌خوان.", slugs: ["button", "button-group", "split-button", "toggle-group", "fab", "copy-button", "link", "toolbar"] },
  { key: "form", label: "فرم و ورودی", icon: "forms", text: "هر چیزی که کاربر با آن داده وارد می‌کند؛ با برچسب، راهنما و پیام خطای فارسی.", slugs: ["form", "input", "number-input", "checkbox", "radio", "switch", "slider", "rating", "date-time-picker", "file-upload", "password-strength", "info-label", "inline-edit", "rich-text", "signature-pad", "image-cropper"] },
  { key: "pick", label: "انتخاب و جستجو", icon: "select", text: "انتخاب از فهرست‌های کوتاه و بلند، با جستجویی که «ي» و «ك» عربی و نیم‌فاصله را می‌فهمد.", slugs: ["select", "combobox", "multi-select", "search-suggest", "segmented-control", "chips", "tag-input", "cascader", "tree-select", "transfer-list", "filter-builder", "wheel-picker", "color-picker", "swatch-group"] },
  { key: "ai", label: "گفتگو و هوش مصنوعی", icon: "sparkles", text: "پیام، کادر پیام، مراحل فکر کردن، منابع پاسخ، اجرای ابزار و کارت تأیید؛ راست‌به‌چپ برای چت‌بات و دستیار فارسی.", slugs: ["chat", "chat-composer", "streaming-text", "reasoning", "tool-call", "approval-card", "sources", "message-feedback", "code-block", "mention-input", "emoji-picker"] },
  { key: "shop", label: "فروشگاه و معرفی", icon: "shopping-bag", text: "کارت محصول، کارت قیمت، نظر مشتری، نوار اعلان و پایین سایت؛ برای فروشگاه و صفحهٔ معرفی محصول.", slugs: ["product-card", "pricing-card", "testimonial", "announcement-bar", "site-footer"] },
  { key: "data", label: "جدول و داده", icon: "table", text: "جدول، ورود اکسل، جدول محوری و فهرست‌های بلند برای پنل‌های مدیریت.", slugs: ["table", "data-import", "pivot-table", "list", "description-list", "virtual-list", "infinite-scroll", "tree-view", "org-chart", "json-viewer", "diff-viewer"] },
  { key: "chart", label: "نمودار و شاخص", icon: "chart-bar", text: "نمودار، کارت آمار و سنجه برای داشبورد؛ با متن جایگزین برای صفحه‌خوان.", slugs: ["charts", "stat-card", "progress", "meter", "gauge", "activity-rings"] },
  { key: "work", label: "کار و همکاری", icon: "kanban", text: "کانبان، فهرست کشیدنی، برنامهٔ زمانی و گانت شمسی و مرکز اعلان‌ها؛ همه با کیبورد هم کار می‌کنند.", slugs: ["kanban", "sortable", "scheduler", "event-calendar", "gantt", "notifications"] },
  { key: "layout", label: "نمایش و چیدمان", icon: "layout", text: "کارت، بج، آواتار و قطعه‌هایی که محتوا را مرتب نشان می‌دهند.", slugs: ["card", "badge", "avatar", "persona", "timeline", "accordion", "splitter", "divider"] },
  { key: "media", label: "رسانه و بارکد", icon: "image", text: "کاروسل، گالری، پخش و ضبط صدا، کد QR و بارکد؛ ساختن و خواندن.", slugs: ["carousel", "gallery", "audio-player", "audio-recorder", "qr-code", "barcode", "barcode-scanner"] },
  { key: "nav", label: "ناوبری", icon: "compass", text: "تب، منو، صفحه‌بندی و کامند پالت، همه با پیمایش کامل کیبورد.", slugs: ["navbar", "navigation-bar", "side-nav", "tabs", "breadcrumb", "pagination", "stepper", "table-of-contents", "dropdown-menu", "context-menu", "command-palette"] },
  { key: "feedback", label: "بازخورد و پنجره", icon: "bell", text: "پیام‌ها، پنجره‌ها و حالت‌های خالی و بارگذاری که فوکوس و صفحه‌خوان را درست مدیریت می‌کنند.", slugs: ["alert", "toast", "banner", "dialog", "drawer", "bottom-sheet", "popover", "hover-card", "tooltip", "tour", "skeleton", "empty-state", "result"] },
];

export const PERSIAN_CATEGORIES: Category[] = [
  { key: "input", label: "فیلدهای فارسی", icon: "forms", text: "کد ملی، شناسهٔ شرکت، موبایل، تلفن، کارت، شبا، مبلغ، کد پستی، ساعت، پلاک، چک صیادی، کد اقتصادی، شمارهٔ مالیاتی، شناسهٔ قبض و پرداخت و متن؛ همه در یک کامپوننت با kind.", slugs: ["input", "province", "otp"] },
  { key: "map", label: "نقشه و نشانی", icon: "compass", text: "نقشهٔ ۳۱ استان ایران و فرم نشانی با فهرست بیش از ۱۲۰۰ شهر.", slugs: ["iran-map", "address"] },
  { key: "date", label: "تاریخ و زمان", icon: "calendar", text: "تقویم جلالی دقیق برای سال‌های ۱۳۰۰ تا ۱۵۰۰، بدون کتابخانهٔ جانبی.", slugs: ["date-picker", "time-picker", "date-range", "month-picker", "appointment", "business-hours", "date-tile", "countdown", "activity-heatmap"] },
  { key: "bank", label: "بانکی و مالی", icon: "credit-card", text: "نمایش مبلغ، فیلتر بازهٔ قیمت، کارت بانکی با رنگ و لوگوی بانک، فاکتور رسمی و پیش‌فاکتور، رسید پرداخت و لوگوی ۴۰ بانک.", slugs: ["money", "price-range", "bank-card", "invoice", "receipt", "bank-logos"] },
  { key: "text", label: "متن فارسی", icon: "language", text: "نیم‌فاصله، «ي» و «ك» عربی و صفحه‌کلید اشتباه؛ مشکلاتی که فقط متن فارسی دارد.", slugs: ["text-fix"] },
];
