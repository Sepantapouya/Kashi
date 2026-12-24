// منبع واحد حقیقت برای همهٔ توکن‌های کاشی.
// build.mjs از روی این فایل CSS Variables، JSON و JS می‌سازد.

/** رنگ‌های پایه — الهام‌گرفته از کاشی‌کاری و رنگ‌های ایرانی */
export const palette = {
  // فیروزه‌ای — رنگ اصلی برند
  firoozeh: {
    50: "#e6fbf8", 100: "#c2f4ee", 200: "#8ce9df", 300: "#4fd8cb", 400: "#22c2b4",
    500: "#0fa89b", 600: "#0b8077", 700: "#0a6b65", 800: "#0d5551", 900: "#0f4644", 950: "#042a29",
  },
  // لاجوردی — اطلاعات و لینک
  lajvard: {
    50: "#eef3ff", 100: "#dbe5ff", 200: "#bfd0ff", 300: "#93b0ff", 400: "#6185fd",
    500: "#3d5ef8", 600: "#2740ed", 700: "#1f30d9", 800: "#2029b0", 900: "#20298b", 950: "#181b54",
  },
  // زعفرانی — هشدار
  zafaran: {
    50: "#fff8eb", 100: "#ffecc6", 200: "#ffd788", 300: "#ffbd4a", 400: "#ffa520",
    500: "#f98307", 600: "#dd5e02", 700: "#b73e06", 800: "#94300c", 900: "#7a280d", 950: "#461202",
  },
  // اناری — خطر و خطا
  anar: {
    50: "#fff1f2", 100: "#ffe0e2", 200: "#ffc7cb", 300: "#ffa0a6", 400: "#ff6972",
    500: "#f83b47", 600: "#e51d2a", 700: "#c11420", 800: "#a0141e", 900: "#841820", 950: "#48070b",
  },
  // پسته‌ای — موفقیت
  pesteh: {
    50: "#f3faeb", 100: "#e4f4d3", 200: "#cbeaac", 300: "#a9db7b", 400: "#89c951",
    500: "#6aae33", 600: "#518b25", 700: "#3f6a21", 800: "#35551f", 900: "#2e491e", 950: "#15270c",
  },
  // شب — خاکستری‌های کمی آبی برای پس‌زمینه و متن
  // ۴۵۰ و ۵۵۰ کم‌رنگ‌ترین خاکستری‌هایی‌اند که هنوز کنتراست ۳:۱ حاشیهٔ فیلد را دارند (روشن و تیره)
  shab: {
    0: "#ffffff", 50: "#f6f7f9", 100: "#eceef2", 200: "#d5d9e2", 300: "#b1b9c9", 400: "#8792ab",
    450: "#848fa7", 500: "#687491", 550: "#5a637a", 600: "#535d78", 700: "#3e4350", 800: "#262a33",
    // سطوح تیره کم‌رنگ‌مایه‌تر از قبل؛ خاکستری خیلی آبی ارزان دیده می‌شد
    850: "#1c1f26", 900: "#15171c", 925: "#111317", 950: "#0d0e11", 1000: "#09090b",
    // تیرهٔ عمیق نسخهٔ ۲ (سطح‌های تم تیره، همان که سایت کاشی نشان می‌دهد): خنثی‌تر از پله‌های بالا،
    // لای همان پله‌ها به ترتیب روشنی جا گرفته‌اند
    825: "#22252c", 910: "#14161b", 920: "#121419", 935: "#101216", 975: "#0b0c0f", 1050: "#07080a",
    // رنگ سایه‌ها: ۹۸۵ سایهٔ نرم تم روشن (Untitled UI)، ۱۱۰۰ مشکی خالص برای سایه‌های تم تیره
    985: "#0a0d12", 1100: "#000000",
  },
  // نمودار — رنگ‌های دسته‌ای chart-1..8 (روش dataviz، اعتبارسنجی‌شده با scripts/validate_palette.js).
  // ۱ تا ۸ برای تم روشن؛ ۱۰۱ تا ۱۰۸ همان دسته‌ها برای تم تیره (روشن‌تر، همه ≥ ۳:۱ روی سطح تیره)
  nemoodar: {
    1: "#2a78d6", 2: "#eb6834", 3: "#1baf7a", 4: "#eda100", 5: "#e87ba4", 6: "#008300", 7: "#6250d6", 8: "#e34948",
    101: "#3987e5", 102: "#d95926", 103: "#199e70", 104: "#c98500", 105: "#d55181", 106: "#0ca30c", 107: "#9085e9", 108: "#e66767",
  },
};

const p = (scale, step) => `var(--k-${scale}-${String(step).replace(".", "_")})`;
// رنگ نیمه‌شفاف = یک پلهٔ پالت با آلفا؛ عدد رنگ فقط در palette نوشته می‌شود.
// سفید = shab-0 (hover و حاشیهٔ تیره)، زمینهٔ کم‌رنگ وضعیت‌ها = پلهٔ ۵۰۰ همان رنگ.
// خروجی rgb(… / آلفا) است، نه color-mix: مرورگر آلفای rgb را ۸بیتی نگه می‌دارد و color-mix را اعشاری،
// پس با color-mix رنگ نهایی یک ذره عوض می‌شد. برند استثناست (brandA): باید با createTheme و --k-brand-* عوض شود.
const a = (scale, step, alpha) => {
  const h = palette[scale][step];
  return `rgb(${[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ")} / ${alpha})`;
};
const brandA = (step, percent) => `color-mix(in srgb, ${p("brand", step)} ${percent}%, transparent)`;

/** پیچ‌های سراسری — با تغییر یک عدد کل ظاهر عوض می‌شود */
export const knobs = {
  // گردی گوشه‌ها
  "radius-factor": "1",
  // تراکم: 0.875 = فشرده (مثل Polaris)، 1 = عادی، 1.125 = جادار
  "density": "1",
  // ضریب اندازهٔ همهٔ متن‌ها؛ برای فونت‌هایی که درشت‌تر یا ریزتر از وزیرمتن دیده می‌شوند
  "text-scale": "1",
};

/** فاصله‌ها — مضرب ۴ پیکسل، به‌اضافهٔ نیم‌پله‌های ۰٫۵، ۱٫۵ و ۲٫۵ (۲، ۶ و ۱۰ پیکسل) */
export const space = {
  0: "0", px: "1px", 0.5: "0.125rem", 1: "0.25rem", 1.5: "0.375rem", 2: "0.5rem", 2.5: "0.625rem", 3: "0.75rem",
  4: "1rem", 5: "1.25rem", 6: "1.5rem", 8: "2rem", 10: "2.5rem", 12: "3rem", 16: "4rem",
  20: "5rem", 24: "6rem",
};

// همهٔ گوشه‌ها در --k-radius-factor ضرب می‌شوند: 0 = تیز، 1 = پیش‌فرض، 2 = خیلی گرد
const r = (rem) => `calc(${rem}rem * var(--k-radius-factor))`;
// نسخهٔ ۲: گوشه‌ها نرم‌تر و دو نقش ثابت: «کنترل» (دکمه، فیلد، انتخاب، سگمنت) و «سطح» (کارت، آکاردئون، دیالوگ)
export const radius = {
  none: "0", sm: r(0.375), md: r(0.75), lg: r(1), xl: r(1.25), "2xl": r(1.75), full: "9999px",
  control: "var(--k-radius-md)", surface: "var(--k-radius-xl)",
};

const t = (rem) => `calc(${rem}rem * var(--k-text-scale))`;

export const font = {
  family: {
    // فونت کاشی (@kashi-ui/font)، همراه @kashi-ui/css؛ وزیرمتن عمداً در فهرست نیست تا برای نویسه‌ای که کاشی ندارد دانلود نشود
    sans: '"Kashi", Tahoma, system-ui, sans-serif',
    // فونت عنوان‌ها؛ پیش‌فرض همان فونت متن
    display: "var(--k-font-sans)",
    // کاشی به‌عنوان جایگزین تا متن فارسی داخل کد هم یکدست باشد
    mono: 'ui-monospace, "SF Mono", Menlo, Consolas, "Kashi", monospace',
  },
  // متن فارسی در اندازه‌های یکسان کمی کوچک‌تر از لاتین دیده می‌شود؛ پایه ۱۵px است
  size: {
    xs: t(0.75), sm: t(0.875), md: t(0.9375), lg: t(1.0625), xl: t(1.25),
    "2xl": t(1.5), "3xl": t(1.875), "4xl": t(2.25), "5xl": t(3), "6xl": t(3.75),
  },
  weight: { light: "300", regular: "400", medium: "500", semibold: "600", bold: "700", black: "900" },
  // حروف فارسی نقطه و دندانه دارند و به ارتفاع خط بیشتری نیاز دارند
  leading: { none: "1", tight: "1.35", snug: "1.5", cozy: "1.6", normal: "1.75", relaxed: "2" },
};

/** نقش‌های متن: هر نقش فقط به پله‌های font ارجاع می‌دهد (اندازه، وزن، ارتفاع خط و در صورت نیاز خانواده).
 *  CSS: --k-type-<نقش>-size / -weight / -leading / -family؛ Flutter: TextTheme و KashiText؛ فیگما و DTCG: typography.
 *  کامپوننتی که همین ترکیب را دارد از نقش می‌خواند (packages/tokens/test/text.test.mjs) */
export const text = {
  // متن بدنهٔ صفحه (body و .k-root)
  body: { family: "sans", size: "md", weight: "regular", leading: "normal" },
  // متن توضیح کوتاه (توضیح دیالوگ، پاپ‌اوور و حالت خالی)
  "body-sm": { family: "sans", size: "sm", weight: "regular", leading: "normal" },
  // برچسب فیلد (.k-label)
  label: { family: "sans", size: "sm", weight: "medium", leading: "tight" },
  // راهنما و پیام خطای زیر فیلد (.k-hint)
  hint: { family: "sans", size: "sm", weight: "regular", leading: "tight" },
  // نوشتهٔ ریز: سرستون روزهای هفته، برچسب کوچک
  caption: { family: "sans", size: "xs", weight: "medium", leading: "tight" },
  // عنوان کارت و دیالوگ
  title: { family: "sans", size: "lg", weight: "semibold", leading: "tight" },
  // عنوان‌های h1 تا h6 (اندازه را خود سطح عنوان تعیین می‌کند؛ این اندازهٔ کوچک‌ترین عنوان است)
  heading: { family: "display", size: "xl", weight: "bold", leading: "tight" },
  // متن دکمه (.k-btn اندازهٔ md)؛ ارتفاع خط ۱ چون ارتفاع را خود کنترل می‌دهد
  button: { family: "sans", size: "sm", weight: "semibold", leading: "none" },
  // کد (.k-code__pre)
  mono: { family: "mono", size: "xs", weight: "regular", leading: "normal" },
};

// سایهٔ خالی: نسخهٔ ۲ تخت است و چند توکن سایه برای سازگاری فقط «هیچ» هستند
const noShadow = "0 0 #0000";

// سایه‌ها به سبک Untitled UI (نرم و لایه‌ای)؛ همین‌ها سایه‌های تم روشن‌اند.
// Flutter (KashiShadows) و فیگما (افکت‌ها) از همین رشته‌ها ساخته می‌شوند
export const shadow = {
  xs: noShadow,
  sm: `0 1px 3px ${a("shab", 985, 0.1)}, 0 1px 2px -1px ${a("shab", 985, 0.1)}`,
  md: `0 4px 6px -1px ${a("shab", 985, 0.1)}, 0 2px 4px -2px ${a("shab", 985, 0.06)}`,
  lg: `0 12px 16px -4px ${a("shab", 985, 0.08)}, 0 4px 6px -2px ${a("shab", 985, 0.03)}`,
  xl: `0 20px 24px -4px ${a("shab", 985, 0.08)}, 0 8px 8px -4px ${a("shab", 985, 0.03)}`,
  "2xl": `0 24px 48px -12px ${a("shab", 985, 0.18)}`,
};

export const motion = {
  duration: { fast: "120ms", normal: "200ms", slow: "320ms" },
  // spring: بازخورد کوچک با کمی جهش (تیک، دستگیره، نشان)؛ exit: بسته شدن، سریع‌تر از باز شدن
  easing: { standard: "cubic-bezier(0.2, 0, 0, 1)", emphasized: "cubic-bezier(0.3, 0, 0, 1.3)", spring: "cubic-bezier(0.34, 1.56, 0.64, 1)", exit: "cubic-bezier(0.4, 0, 1, 1)" },
};

// raised: لایهٔ محلی داخل یک کامپوننت (سرستون چسبان، دکمهٔ فوکوس‌شده در گروه)؛ بقیه لایه‌های سراسری صفحه‌اند
export const zIndex = { base: "0", raised: "1", dropdown: "1000", sticky: "1100", overlay: "1300", modal: "1400", toast: "1500" };

/** نقطه‌های شکست — همان مقادیر Tailwind (به‌اضافهٔ xs) تا کلاس‌ها و CSS کاشی یکی باشند.
 *  متغیر CSS در media query کار نمی‌کند؛ این‌ها برای JS (matchMedia)، کانتینر و ابزارهای طراحی‌اند:
 *  matchMedia(`(min-width: ${breakpoint.md})`) */
export const breakpoint = { xs: "30rem", sm: "40rem", md: "48rem", lg: "64rem", xl: "80rem", "2xl": "96rem" };

// همهٔ اندازه‌های کنترل در --k-density ضرب می‌شوند: 0.875 = فشرده، 1 = عادی، 1.125 = جادار
const d = (rem) => `calc(${rem}rem * var(--k-density))`;
/** اندازهٔ کنترل‌ها: یک منبع برای دکمه، فیلد، انتخاب، گزینهٔ منو، زبانه و روز تقویم در همهٔ پلتفرم‌ها
 *  (CSS، React، وب کامپوننت‌ها، Flutter و فیگما). کامپوننت‌ها متغیر خودشان را هم دارند
 *  (مثلاً --k-btn-height-md) که پیش‌فرضش همین‌هاست: var(--k-btn-height-md, var(--k-control-height-md)) */
export const control = {
  height: { xs: d(1.75), sm: d(2.25), md: d(2.5), lg: d(2.75), xl: d(3) },
  "padding-x": { xs: d(0.5), sm: d(0.75), md: d(0.875), lg: d(1.125), xl: d(1.25) },
  // فاصلهٔ برچسب، کادر و راهنما در .k-field
  "field-gap": "var(--k-space-1_5)",
  // آیکون داخل فیلد (k-input__addon) و دکمهٔ داخل فیلد (k-input__action)
  "icon-size": "1.25rem",
  "action-icon-size": "1.125rem",
  // روز تقویم و ساعت
  "calendar-day": d(2.5),
  // پهنای حلقهٔ فوکوس؛ رنگش ring-brand و ring-error در تم‌هاست
  "ring-width": "4px",
  // فاصلهٔ داخلی سطح‌ها (کارت، بخش‌های دیالوگ)؛ پانویس کارت ۰٫۶۶ همین است
  "surface-padding": { sm: d(1), md: d(1.5), lg: d(2) },
};

/** اندازه‌های خاص هر کامپوننت (آواتار، دیالوگ، نمودار…): پیش‌فرض متغیر قابل‌بازنویسی همان کامپوننت.
 *  رشته = یک مقدار → --k-<کامپوننت>-<ویژگی>-default؛ شیء = پله‌ها → --k-<کامپوننت>-<ویژگی>-<پله>.
 *  CSS: var(--k-avatar-size, var(--k-avatar-size-md))؛ پس --k-avatar-size مثل قبل کار می‌کند.
 *  فقط چیزی که با تراکم یا گردی عوض می‌شود d() یا r() دارد؛ بقیه عمداً ثابت‌اند (همان رفتار قبلی).
 *  Flutter (KashiComponent)، فیگما و DTCG از همین ساخته می‌شوند؛ packages/tokens/test/component.test.mjs جلوی عدد دستی را می‌گیرد. */
export const component = {
  // حلقه‌های فعالیت: قطر
  activity: { size: "10rem" },
  alert: { padding: { sm: d(0.75) } },
  approval: { padding: d(1) },
  appt: { "day-width": "4.75rem", "time-width": "5.25rem" },
  // پخش‌کنندهٔ صدا: قطر دکمهٔ پخش و بلندی شکل موج
  audio: { "play-size": "2.5rem", "wave-height": "2rem" },
  avatar: { size: { xs: "1.5rem", sm: "2rem", md: "2.5rem", lg: "3rem", xl: "3.5rem", "2xl": "4rem" } },
  badge: { padding: "0.625rem" },
  bankcard: { width: "21rem" },
  breadcrumb: { "max-item": "14rem" },
  carousel: { "thumb-size": "4rem" },
  // نمودار و جای‌نگه‌دار در حال بارگذاری‌اش
  chart: { height: { md: "14rem", skeleton: "12rem" } },
  chat: { height: "32rem" },
  // ارتفاع خط متن کنار چک‌باکس، رادیو و سوییچ (.k-check) تا متن با کنترل هم‌تراز شود
  check: { "line-height": "1.25rem" },
  // پهنای هر ستون و ارتفاع پنجرهٔ انتخاب سلسله‌مراتبی
  cascader: { "column-width": "12rem", height: "17rem" },
  checkbox: { size: { md: "1.125rem", lg: "1.25rem" }, radius: r(0.3125) },
  clock: { size: "16rem" },
  // فهرست مشخصات: پهنای ستون برچسب در چیدمان افقی
  dl: { "label-width": "9rem" },
  // دکمهٔ شناور (FAB) و فاصله‌اش تا لبهٔ صفحه
  fab: { size: { sm: "2.5rem", md: "3.5rem", lg: "4.5rem" }, offset: "1rem" },
  // سازندهٔ فیلتر: پهنای فیلد و عملگر در هر شرط، و تورفتگی گروه تودرتو
  filter: { "field-width": "10rem", "operator-width": "9rem", indent: "1.25rem" },
  // ارتفاع صحنهٔ برش تصویر
  cropper: { height: "20rem" },
  // md: دیالوگ وسط صفحه؛ lg: دیالوگ پایین و شیت
  dialog: { width: { md: "30rem", lg: "40rem" }, size: { sm: "24rem", lg: "42rem" }, icon: "3rem" },
  // نمایش تفاوت: پهنای ستون شمارهٔ خط و بیشینهٔ ارتفاع
  diff: { gutter: "3rem", "max-height": "32rem" },
  // پهنای کشو: پیش‌فرض و اندازه‌های k-drawer--sm و --lg
  drawer: { width: "26rem", size: { sm: "20rem", lg: "36rem" } },
  // انتخاب اموجی: اندازهٔ هر خانه، پهنا و ارتفاع پنجره
  emoji: { cell: "2.25rem", width: "20rem", height: "18rem" },
  // تقویم رویدادها: کمینهٔ ارتفاع هر روز در نمای ماه و ارتفاع هر ساعت در نمای هفته
  evcal: { "day-height": "7rem", hour: "3rem" },
  // حالت خالی: کاشی آیکون، بیشینهٔ پهنای توضیح، قطر دایره‌های پشت آیکون و فاصلهٔ آن‌ها
  empty: { icon: { sm: "2.25rem", md: "3rem", lg: "3.5rem" }, "max-width": { md: "22rem", lg: "26rem" }, rings: "20rem", "ring-gap": "2.4rem" },
  footer: { max: "72rem" },
  // پهنای هر روز، ارتفاع هر ردیف و پهنای ستون نام کارها در گانت
  gantt: { day: "2.5rem", row: "2.75rem", "label-width": "11rem" },
  // سنجهٔ عقربه‌ای: پهنا
  gauge: { width: { sm: "7rem", md: "11rem", lg: "15rem" } },
  heatmap: { cell: "0.75rem" },
  // کارت پیش‌نمایش با hover
  hovercard: { width: "20rem" },
  // نمایش JSON: تورفتگی هر سطح
  json: { indent: "1.25rem", "max-height": "28rem" },
  // فهرست: کمینهٔ ارتفاع ردیف یک‌خطی و پهنای هر دکمهٔ پشت ردیف
  list: { "row-height": d(3), "action-width": "4.5rem" },
  listbox: { "max-height": "18rem" },
  // پیشنهادهای اشاره (@)
  mention: { width: "18rem" },
  menu: { "min-width": "12rem", "max-height": "22rem" },
  monthpicker: { width: "18rem" },
  // نوار پیمایش پایین گوشی
  navigation: { height: "4rem", "max-width": "40rem" },
  // md: نوار عادی؛ floating: نوار شناور
  navbar: { height: { md: "4rem", floating: "3.5rem" }, "max-width": { md: "80rem", floating: "64rem" } },
  notif: { height: "26rem" },
  // چارت سازمانی: پهنای هر کارت، فاصلهٔ سطح‌ها و فاصلهٔ کارت‌های کنار هم
  org: { "card-width": "12.5rem", "level-gap": "2rem", gap: "1rem" },
  otp: { size: { sm: "2.5rem", md: "3.25rem" } },
  pagination: { size: "2.5rem" },
  plate: { height: "3.5rem" },
  popover: { width: "20rem" },
  // کمترین پهنای کارت در PricingGrid
  pricing: { min: "13rem", padding: d(1.5) },
  // کمترین پهنای کارت در ProductGrid و پهنای عکس در حالت افقی
  product: { min: "13rem", media: "7rem" },
  progress: { height: "0.5rem", "ring-size": { sm: "2.5rem", md: "3.5rem", lg: "5rem" } },
  radio: { size: "1.125rem" },
  // صفحهٔ نتیجه: اندازهٔ نشان وضعیت و بیشینهٔ پهنای متن
  result: { icon: "4rem", "max-width": "32rem" },
  rating: { size: { sm: "1.125rem", md: "1.5rem", lg: "2rem" } },
  rte: { "max-height": "28rem" },
  // فاصلهٔ ریل کنترل بخش‌بندی و زبانه‌های segmented تا گزینه‌ها
  segmented: { inset: "3px" },
  // کادر دوربین اسکنر بارکد
  scanner: { height: "17rem" },
  sched: { height: "36rem" },
  sheet: { height: "50dvh" },
  // ارتفاع کادر امضا
  signature: { height: "11rem" },
  sidenav: { width: "17rem", "item-height": "2.5rem" },
  sources: { "card-width": "11rem" },
  step: { size: "2rem" },
  swatch: { size: { sm: "2.5rem", md: "3.5rem", lg: "4.5rem" } },
  switch: { width: { sm: "1.75rem", md: "2.25rem", lg: "2.75rem" }, height: { sm: "1rem", md: "1.25rem", lg: "1.5rem" } },
  // دستگیرهٔ سگمنت: ۳px کوچک‌تر از گوشهٔ ریلش
  tab: { radius: "calc(var(--k-radius-control) - 3px)" },
  tabs: { "list-width": "13rem" },
  testimonial: { padding: d(1.5) },
  // فهرست مطالب: پهنا و تورفتگی سطح دوم
  toc: { width: "14rem", indent: "0.875rem" },
  // دکمه‌های تغییر وضعیت (مثل پررنگ و کج) و نوار ابزار
  toggle: { size: { sm: "2rem", md: "2.5rem" } },
  toast: { width: "24rem" },
  tool: { "max-height": "14rem" },
  tooltip: { "max-width": "16rem" },
  // ارتفاع هر فهرست در انتقال‌دهنده
  transfer: { height: "17rem" },
  tree: { indent: "1.25rem", "row-height": "2.25rem" },
  // ارتفاع پیش‌فرض فهرست مجازی
  vlist: { height: "24rem" },
  // چرخ انتخاب: ارتفاع هر گزینه (دست‌کم ناحیهٔ لمس) و پهنای هر ستون
  wheel: { "item-height": "2.5rem", "column-width": "4.5rem" },
};


/** توکن‌های معنایی — کامپوننت‌ها فقط از این‌ها استفاده می‌کنند، نه از palette.
 *  نام‌گذاری به سبک Untitled UI: primary = پررنگ‌ترین، tertiary = کم‌رنگ‌تر.
 *  رویکرد neutral-first: خاکستری‌ها صفحه را می‌سازند، رنگ برند فقط برای تأکید. */
export const themes = {
  dark: {
    // تیرهٔ عمیق نسخهٔ ۲ (همان که سایت کاشی نشان می‌دهد): سطح‌ها پله‌های خنثی‌تر shab (۸۲۵ تا ۱۰۵۰)،
    // و حاشیه‌ها و hover سفیدِ نیمه‌شفاف (shab-0 با آلفا) تا روی هر سطحی یک‌جور دیده شوند
    // پس‌زمینه
    "bg-primary": p("shab", 1050),
    "bg-secondary": p("shab", 975),
    "bg-tertiary": p("shab", 920),
    "bg-elevated": p("shab", 935),
    // نسخهٔ ۲: ریل و دستگیرهٔ کنترل‌های پُرزمینه (سگمنت، زبانه‌ها)؛ بدون حاشیه، فقط با تفاوت زمینه
    "bg-muted": p("shab", 910),
    "bg-raised": p("shab", 825),
    // پردهٔ پشت دیالوگ و کشو (::backdrop)؛ در هر دو تم یکی است
    backdrop: "rgb(8 9 12 / 0.6)",
    "bg-hover": a("shab", 0, 0.045),
    "bg-active": a("shab", 0, 0.075),
    // رنگ برند پررنگ با متن سفید، مثل Untitled UI و Linear؛ فیروزه‌ای روشن روی تیره اسباب‌بازی‌گونه دیده می‌شد
    "bg-brand": p("brand", 600),
    "bg-brand-hover": p("brand", 700),
    "bg-brand-subtle": brandA(500, 14),
    "bg-error": p("anar", 600),
    "bg-error-hover": p("anar", 700),
    "bg-error-subtle": a("anar", 500, 0.14),
    "bg-warning-subtle": a("zafaran", 500, 0.14),
    "bg-success-subtle": a("pesteh", 500, 0.14),
    "bg-info-subtle": a("lajvard", 500, 0.16),
    // متن
    "text-primary": p("shab", 50),
    "text-secondary": p("shab", 200),
    "text-tertiary": p("shab", 400),
    "text-quaternary": p("shab", 500),
    "text-on-brand": p("shab", 0),
    "text-on-error": p("shab", 0),
    "text-brand": p("brand", 300),
    "text-error": p("anar", 400),
    "text-warning": p("zafaran", 400),
    "text-success": p("pesteh", 400),
    "text-info": p("lajvard", 300),
    // حاشیه
    "border-primary": a("shab", 0, 0.13),
    "border-secondary": a("shab", 0, 0.075),
    "border-brand": p("brand", 400),
    // حاشیهٔ فیلدها، چک‌باکس و سوییچ خاموش — حداقل ۳:۱ (WCAG 1.4.11)
    "border-input": p("shab", 550),
    // یک حاشیه برای همهٔ کنترل‌ها: فیلد، انتخاب، دکمهٔ ثانویه (هم‌مقدار border-input)
    "border-control": p("shab", 550),
    "border-error": p("anar", 400),
    // حلقهٔ فوکوس نرم و پهن (Untitled UI)
    "ring-brand": `0 0 0 4px ${brandA(400, 28)}`,
    "ring-error": `0 0 0 4px ${a("anar", 500, 0.28)}`,
    // سایهٔ اسکئومورفیک دکمه‌ها و فیلدها (Untitled UI)
    // نسخهٔ ۲ تخت است: سایهٔ اسکئومورفیک، برق لبه و سایهٔ xs روی کنترل‌ها حذف شده‌اند (توکن‌ها برای سازگاری می‌مانند)
    "shadow-skeuomorphic": noShadow,
    // خط روشن بالای سطوح برجسته در تم تیره؛ حس عمق می‌دهد
    "highlight": noShadow,
    // سایه‌ها در تیره باید پررنگ‌تر باشند تا دیده شوند
    "shadow-xs": noShadow,
    "shadow-sm": `0 1px 3px ${a("shab", 1100, 0.45)}, 0 1px 2px -1px ${a("shab", 1100, 0.4)}`,
    "shadow-md": `0 4px 8px -2px ${a("shab", 1100, 0.5)}, 0 2px 4px -2px ${a("shab", 1100, 0.35)}`,
    "shadow-lg": `0 12px 24px -4px ${a("shab", 1100, 0.55)}, 0 4px 8px -4px ${a("shab", 1100, 0.35)}`,
    "shadow-xl": `0 20px 32px -6px ${a("shab", 1100, 0.6)}, 0 8px 12px -6px ${a("shab", 1100, 0.4)}`,
    "shadow-2xl": `0 28px 56px -12px ${a("shab", 1100, 0.7)}`,
    // داده‌نمایی — طبق روش dataviz و اعتبارسنجی‌شده روی سطح کاشی (scripts/validate_palette.js):
    // chart-1..8 دسته‌ای با ترتیب ثابت (CVD ΔE ≥ ۸ بین هم‌جوارها، همه ≥ ۳:۱ روی سطح تیره)
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((i) => [`chart-${i}`, p("nemoodar", 100 + i)])),
    // chart-seq-1..5 ترتیبی/پیوسته با رنگ برند: کم ← زیاد؛ در تیره «زیاد» روشن‌تر است
    "chart-seq-1": p("brand", 800), "chart-seq-2": p("brand", 700), "chart-seq-3": p("brand", 600),
    "chart-seq-4": p("brand", 500), "chart-seq-5": p("brand", 400),
    // chart-div-1..7 واگرا: ۱ = منفیِ شدید (اناری)، ۴ = خنثی (خاکستری)، ۷ = مثبتِ شدید (لاجوردی)
    "chart-div-1": p("anar", 300), "chart-div-2": p("anar", 500), "chart-div-3": p("anar", 700),
    "chart-div-4": p("shab", 700),
    "chart-div-5": p("lajvard", 700), "chart-div-6": p("lajvard", 500), "chart-div-7": p("lajvard", 300),
  },
  light: {
    "bg-primary": p("shab", 0),
    "bg-secondary": p("shab", 50),
    "bg-tertiary": p("shab", 100),
    "bg-elevated": p("shab", 0),
    "bg-muted": p("shab", 100),
    "bg-raised": p("shab", 0),
    // پردهٔ پشت دیالوگ و کشو (::backdrop)؛ در هر دو تم یکی است
    backdrop: "rgb(8 9 12 / 0.6)",
    "bg-hover": p("shab", 50),
    "bg-active": p("shab", 100),
    "bg-brand": p("brand", 600),
    "bg-brand-hover": p("brand", 700),
    "bg-brand-subtle": p("brand", 50),
    "bg-error": p("anar", 600),
    "bg-error-hover": p("anar", 700),
    "bg-error-subtle": p("anar", 50),
    "bg-warning-subtle": p("zafaran", 50),
    "bg-success-subtle": p("pesteh", 50),
    "bg-info-subtle": p("lajvard", 50),
    "text-primary": p("shab", 950),
    "text-secondary": p("shab", 700),
    "text-tertiary": p("shab", 600),
    "text-quaternary": p("shab", 500),
    "text-on-brand": p("shab", 0),
    "text-on-error": p("shab", 0),
    "text-brand": p("brand", 700),
    "text-error": p("anar", 700),
    "text-warning": p("zafaran", 700),
    "text-success": p("pesteh", 700),
    "text-info": p("lajvard", 700),
    "border-primary": p("shab", 300),
    "border-secondary": p("shab", 200),
    "border-brand": p("brand", 600),
    "border-input": p("shab", 450),
    "border-control": p("shab", 450),
    "border-error": p("anar", 500),
    "ring-brand": `0 0 0 4px ${brandA(500, 20)}`,
    "ring-error": `0 0 0 4px ${a("anar", 600, 0.2)}`,
    "shadow-skeuomorphic": noShadow,
    "highlight": noShadow,
    // بازگرداندن سایه‌های روشن برای زیرشاخه‌هایی که داخل تم تیره روشن شده‌اند
    // همان سایه‌های پایه (shadow)، نه کپی‌شان
    "shadow-xs": shadow.xs,
    "shadow-sm": shadow.sm,
    "shadow-md": shadow.md,
    "shadow-lg": shadow.lg,
    "shadow-xl": shadow.xl,
    "shadow-2xl": shadow["2xl"],
    // سه رنگ دسته‌ای روشن (۳، ۴، ۵) زیر ۳:۱ روی سفیدند؛ نمودارهای کاشی همیشه راهنما و جدول پنهان دارند
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((i) => [`chart-${i}`, p("nemoodar", i)])),
    "chart-seq-1": p("brand", 400), "chart-seq-2": p("brand", 500), "chart-seq-3": p("brand", 600),
    "chart-seq-4": p("brand", 700), "chart-seq-5": p("brand", 800),
    "chart-div-1": p("anar", 800), "chart-div-2": p("anar", 600), "chart-div-3": p("anar", 400),
    "chart-div-4": p("shab", 100),
    "chart-div-5": p("lajvard", 400), "chart-div-6": p("lajvard", 600), "chart-div-7": p("lajvard", 800),
  },
};

/** کنتراست بالا — فقط مقادیری که با تم عادی فرق دارند.
 *  خودکار با @media (prefers-contrast: more) یا دستی با data-contrast="more" روی هر عنصر فعال می‌شود؛
 *  data-contrast="normal" روی ریشه آن را حتی با تنظیم سیستم‌عامل خاموش می‌کند.
 *  متن‌ها دست‌کم ۷:۱ (WCAG AAA) و حاشیه‌ها دست‌کم ۴.۵:۱؛ contrast.mjs هر دو را بررسی می‌کند. */
export const contrastThemes = {
  dark: {
    "text-secondary": p("shab", 50),
    "text-tertiary": p("shab", 100),
    "text-quaternary": p("shab", 200),
    "text-brand": p("brand", 200),
    "text-error": p("anar", 200),
    "text-warning": p("zafaran", 200),
    "text-success": p("pesteh", 200),
    "text-info": p("lajvard", 200),
    "bg-hover": a("shab", 0, 0.1),
    "bg-active": a("shab", 0, 0.16),
    "bg-brand": p("brand", 800),
    "bg-brand-hover": p("brand", 900),
    "bg-error": p("anar", 800),
    "bg-error-hover": p("anar", 900),
    "border-primary": p("shab", 300),
    "border-secondary": p("shab", 400),
    "border-brand": p("brand", 300),
    "border-input": p("shab", 300),
    "border-control": p("shab", 300),
    "border-error": p("anar", 300),
    "ring-brand": "0 0 0 2px var(--k-bg-primary), 0 0 0 4px var(--k-brand-300)",
    "ring-error": "0 0 0 2px var(--k-bg-primary), 0 0 0 4px var(--k-anar-300)",
  },
  light: {
    "text-secondary": p("shab", 900),
    "text-tertiary": p("shab", 800),
    "text-quaternary": p("shab", 700),
    "text-brand": p("brand", 900),
    "text-error": p("anar", 900),
    "text-warning": p("zafaran", 900),
    "text-success": p("pesteh", 900),
    "text-info": p("lajvard", 900),
    "bg-hover": p("shab", 100),
    "bg-active": p("shab", 200),
    "bg-brand": p("brand", 800),
    "bg-brand-hover": p("brand", 900),
    "bg-error": p("anar", 800),
    "bg-error-hover": p("anar", 900),
    "border-primary": p("shab", 600),
    "border-secondary": p("shab", 550),
    "border-brand": p("brand", 800),
    "border-input": p("shab", 700),
    "border-control": p("shab", 700),
    "border-error": p("anar", 800),
    "ring-brand": "0 0 0 2px var(--k-bg-primary), 0 0 0 4px var(--k-brand-800)",
    "ring-error": "0 0 0 2px var(--k-bg-primary), 0 0 0 4px var(--k-anar-800)",
  },
};
