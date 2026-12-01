// مشخصات صفحه‌های کامپوننت در سطح Material: آناتومی، spec، حالت‌ها، حرکت و دسترس‌پذیری.
// این فایل فقط «چه چیزی» را می‌گوید (اجزا، حالت‌ها، کیبورد، سناریوی ویدیو). عددها را کسی دستی نمی‌نویسد:
// scripts/spec-media.mjs صفحهٔ /test/spec/<slug>/ (نمونه‌های SpecLab.tsx) را در Chromium باز می‌کند،
// هر جزء را اندازه می‌گیرد، توکن هر ویژگی را از متن CSS خود کامپوننت پیدا می‌کند، عکس روشن و تیره و ویدیو می‌سازد
// و نتیجه را در src/data/spec/<slug>.json و public/spec/<slug>/ می‌نویسد. SpecSections.astro آن را نمایش می‌دهد.
// این فایل را Node هم مستقیم می‌خواند (type stripping)، پس import ندارد.

/** ویژگی‌هایی که برای هر جزء اندازه گرفته می‌شود */
export type Metric =
  | "height" | "width" | "padding-inline" | "padding-block" | "gap" | "radius" | "border"
  | "font-size" | "font-weight" | "line-height" | "color" | "bg" | "border-color" | "motion";

export interface SpecPart {
  /** نام جزء، مثل «ظرف» */
  name: string;
  /** انتخابگر داخل نمونهٔ آناتومی */
  sel: string;
  desc: string;
  /** کلاس‌هایی که قاعده‌های CSS این جزء را می‌سازند، به ترتیب (پایه، بعد گونه و اندازه)؛ برای پیدا کردن توکن */
  css?: string[];
  measure?: Metric[];
  /** کنتراست رنگ متن/آیکون این جزء با زمینه سنجیده شود */
  contrast?: boolean;
  /** جای شمارهٔ آناتومی: بالا یا پایین جزء، و نقطهٔ اتصال در طول جزء (۰ چپ، ۱ راست؛ پیش‌فرض وسط) */
  pin?: { side?: "top" | "bottom"; at?: number };
}

export interface SpecState {
  key: string;
  label: string;
  desc: string;
  /** کاری که قبل از عکس روی [data-target] (یا اولین عنصر فوکوس‌پذیر) خانه انجام می‌شود */
  act?: "hover" | "focus" | "press";
}

/** یک قدم سناریوی ویدیو */
export type MotionStep =
  | ["move", string]
  | ["click", string]
  | ["press", string]
  | ["key", string]
  | ["type", string]
  | ["wait", number];

export interface SpecMotion {
  key: string;
  label: string;
  desc: string;
  steps: MotionStep[];
}

export interface Spec {
  /** برای کامپوننت‌های لایهٔ بالا (پنجره، کشو): عکس از کل صفحه با این اندازه، نه از قاب نمونه */
  viewport?: { width: number; height: number };
  parts: SpecPart[];
  states: SpecState[];
  motion: SpecMotion[];
  a11y: {
    /** نقش و عنصر بومی */
    role: string;
    keyboard: [string, string][];
    sr: string[];
    /** هدف لمسی که اندازه گرفته می‌شود (انتخابگر داخل نمونهٔ آناتومی) */
    target: string;
  };
}

const FOCUS: SpecState = { key: "focus", label: "فوکوس کیبورد", desc: "حلقهٔ فوکوس فقط با کیبورد (:focus-visible) دیده می‌شود.", act: "focus" };
const HOVER: SpecState = { key: "hover", label: "hover", desc: "زمینه کمی پررنگ‌تر می‌شود؛ جابه‌جایی ندارد.", act: "hover" };

export const SPECS: Record<string, Spec> = {
  "/docs/components/button/": {
    parts: [
      { name: "ظرف", sel: ".k-btn", pin: { side: "bottom", at: 0.12 }, desc: "زمینه، حاشیه و گوشه‌ها؛ ارتفاع از توکن‌های control می‌آید.", css: [".k-btn", ".k-btn--md", ".k-btn--primary"], measure: ["height", "padding-inline", "gap", "radius", "border", "bg", "motion"] },
      { name: "آیکون ابتدا", sel: ".k-btn > svg", pin: { side: "top" }, desc: "اختیاری؛ ۱٫۲۵ برابر اندازهٔ متن و در RTL سمت راست.", css: [".k-btn svg"], measure: ["width", "height"] },
      { name: "برچسب", sel: "[data-part=label]", pin: { side: "top" }, desc: "فعل کوتاه («ذخیره»)؛ نقش متنی button.", css: [".k-btn", ".k-btn--primary"], measure: ["font-size", "font-weight", "line-height", "color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "آمادهٔ کلیک." },
      HOVER,
      FOCUS,
      { key: "pressed", label: "فشرده", desc: "۳٪ کوچک‌تر و کمی تیره‌تر، با منحنی فنری.", act: "press" },
      { key: "loading", label: "در حال بارگذاری", desc: "اسپینر جای متن را می‌گیرد؛ فوکوس می‌ماند و aria-busy اعلام می‌شود." },
      { key: "disabled", label: "غیرفعال", desc: "رنگ خنثی و نشانگر not-allowed؛ از ترتیب Tab خارج است." },
    ],
    motion: [
      { key: "press", label: "کلیک و فشردن", desc: "hover رنگ را نرم عوض می‌کند و فشردن با scale و منحنی فنری حس لمس می‌دهد.", steps: [["wait", 300], ["move", "[data-target]"], ["wait", 500], ["click", "[data-target]"], ["wait", 400], ["click", "[data-target]"], ["wait", 700]] },
      { key: "keyboard", label: "کیبورد", desc: "Tab حلقهٔ فوکوس را نشان می‌دهد، Enter و Space دکمه را اجرا می‌کنند و حالت بارگذاری فوکوس را نگه می‌دارد.", steps: [["wait", 300], ["key", "Tab"], ["wait", 600], ["key", "Tab"], ["wait", 600], ["key", "Shift+Tab"], ["wait", 600], ["key", "Enter"], ["wait", 1700]] },
    ],
    a11y: {
      role: "button (عنصر بومی <button>)؛ با href، لینک <a>",
      keyboard: [["Tab", "فوکوس به دکمه"], ["Enter", "اجرا"], ["Space", "اجرا (هنگام رها کردن کلید)"]],
      sr: [
        "برچسب از متن دکمه خوانده می‌شود؛ دکمهٔ فقط‌آیکون aria-label لازم دارد.",
        "در حالت loading متن «در حال بارگذاری» با role=\"status\" اعلام می‌شود و دکمه aria-busy می‌گیرد.",
        "disabled از ترتیب Tab خارج می‌شود؛ اگر کاربر باید دلیل غیرفعال بودن را بفهمد aria-disabled با توضیح بهتر است.",
      ],
      target: ".k-btn",
    },
  },
  "/docs/components/switch/": {
    parts: [
      { name: "مسیر (track)", sel: ".k-switch", pin: { side: "top" }, desc: "زمینهٔ گرد؛ خاموش خاکستری و روشن به رنگ برند. دستگیرهٔ سفید (::before) قطرش ارتفاع مسیر منهای دو برابر فاصلهٔ داخلی است و در RTL روشن به چپ می‌رود.", css: [".k-switch", ".k-switch:checked"], measure: ["width", "height", "padding-inline", "radius", "bg", "motion"] },
      { name: "برچسب", sel: ".k-check__label", pin: { side: "top" }, desc: "اسم تنظیم، نه وضعیت آن («اعلان‌ها»، نه «روشن»).", css: [".k-check__label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-check__description", pin: { side: "bottom" }, desc: "اختیاری؛ اثر روشن کردن را در یک جمله می‌گوید.", css: [".k-check__description"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "off", label: "خاموش", desc: "مسیر به رنگ حاشیهٔ ورودی." },
      { key: "on", label: "روشن", desc: "مسیر به رنگ برند و دستگیره در انتها." },
      { key: "hover", label: "hover", desc: "مسیر ۱۲٪ پررنگ‌تر می‌شود.", act: "hover" },
      { key: "focus", label: "فوکوس کیبورد", desc: "حلقهٔ برند دور مسیر.", act: "focus" },
      { key: "pressed", label: "فشرده", desc: "دستگیره ۴ پیکسل به سمت مقصد کش می‌آید.", act: "press" },
      { key: "disabled", label: "غیرفعال", desc: "رنگ خنثی؛ برچسب کم‌رنگ می‌شود." },
    ],
    motion: [
      { key: "toggle", label: "روشن و خاموش", desc: "دستگیره با منحنی فنری می‌رود و رنگ مسیر هم‌زمان عوض می‌شود؛ هنگام فشردن کش می‌آید.", steps: [["wait", 300], ["move", "[data-target]"], ["wait", 400], ["click", "[data-target]"], ["wait", 700], ["click", "[data-target]"], ["wait", 700]] },
      { key: "keyboard", label: "کیبورد", desc: "Tab فوکوس، Space تغییر وضعیت.", steps: [["wait", 300], ["key", "Tab"], ["wait", 500], ["key", " "], ["wait", 700], ["key", "Tab"], ["wait", 400], ["key", " "], ["wait", 800]] },
    ],
    a11y: {
      role: "switch (عنصر بومی <input type=\"checkbox\" role=\"switch\">)",
      keyboard: [["Tab", "فوکوس"], ["Space", "روشن و خاموش"]],
      sr: [
        "«اعلان‌ها، سوییچ، روشن» خوانده می‌شود؛ وضعیت را در برچسب تکرار نکنید.",
        "اثر سوییچ باید فوری باشد. اگر کاربر باید «ذخیره» بزند، از چک‌باکس استفاده کنید.",
        "توضیح با aria-describedby به سوییچ وصل است.",
      ],
      target: ".k-check",
    },
  },
  "/docs/components/checkbox/": {
    parts: [
      { name: "جعبه", sel: ".k-checkbox", pin: { side: "top" }, desc: "مربع با گوشهٔ کم؛ تیک یا خط (نیمه‌انتخاب) داخل آن.", css: [".k-checkbox"], measure: ["width", "height", "radius", "border", "border-color", "bg", "motion"] },
      { name: "برچسب", sel: ".k-check__label", pin: { side: "top", at: 0.6 }, desc: "کل برچسب قابل کلیک است.", css: [".k-check__label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-check__description", pin: { side: "bottom", at: 0.6 }, desc: "اختیاری؛ یک خط زیر برچسب.", css: [".k-check__description"], measure: ["font-size", "color"], contrast: true },
      { name: "ظرف", sel: ".k-check", pin: { side: "bottom", at: 0.05 }, desc: "جعبه و متن با فاصلهٔ ثابت؛ ارتفاع خط با جعبه هم‌تراز است.", css: [".k-check"], measure: ["gap", "line-height"] },
    ],
    states: [
      { key: "off", label: "انتخاب‌نشده", desc: "حاشیهٔ ورودی روی زمینهٔ بالا." },
      { key: "on", label: "انتخاب‌شده", desc: "زمینهٔ برند و تیک سفید." },
      { key: "mixed", label: "نیمه‌انتخاب", desc: "برای «انتخاب همه» وقتی بعضی فرزندها انتخاب شده‌اند؛ aria-checked=\"mixed\"." },
      { key: "hover", label: "hover", desc: "حاشیه پررنگ‌تر.", act: "hover" },
      { key: "focus", label: "فوکوس کیبورد", desc: "حلقهٔ برند.", act: "focus" },
      { key: "invalid", label: "خطا", desc: "حاشیهٔ قرمز؛ پیام خطا زیر گروه." },
      { key: "disabled", label: "غیرفعال", desc: "رنگ خنثی." },
    ],
    motion: [
      { key: "check", label: "انتخاب", desc: "تیک با جهش کوچک ظاهر می‌شود و کل برچسب هدف کلیک است.", steps: [["wait", 300], ["move", "[data-target]"], ["wait", 300], ["click", "[data-target]"], ["wait", 600], ["move", "[data-part=label2]"], ["wait", 300], ["click", "[data-part=label2]"], ["wait", 800]] },
    ],
    a11y: {
      role: "checkbox (عنصر بومی <input type=\"checkbox\">)",
      keyboard: [["Tab", "فوکوس"], ["Space", "انتخاب و برداشتن"]],
      sr: [
        "حالت نیمه‌انتخاب با ویژگی indeterminate بومی اعلام می‌شود («نیمه‌انتخاب»).",
        "برای گروه، fieldset و legend بگذارید تا عنوان گروه هم خوانده شود.",
        "خطا با aria-invalid و aria-describedby به پیام وصل است.",
      ],
      target: ".k-check",
    },
  },
  "/docs/components/tooltip/": {
    parts: [
      { name: "عنصر محرک", sel: "[data-target]", pin: { side: "bottom" }, desc: "یک عنصر فوکوس‌پذیر، معمولاً دکمهٔ فقط‌آیکون؛ راهنما با aria-describedby به آن وصل است.", measure: ["height"] },
      { name: "حباب", sel: ".k-tooltip", pin: { side: "top", at: 0.7 }, desc: "زمینهٔ تیره روی تم روشن (و برعکس)، با پیکان رو به عنصر.", css: [".k-tooltip"], measure: ["padding-inline", "padding-block", "radius", "font-size", "font-weight", "bg", "color", "motion"], contrast: true },
      { name: "میان‌بر", sel: ".k-tooltip__kbd", pin: { side: "top" }, desc: "اختیاری؛ با shortcut، چپ‌به‌راست و فونت mono.", css: [".k-tooltip__kbd"], measure: ["padding-inline", "radius", "font-size"] },
    ],
    states: [
      { key: "short", label: "کوتاه", desc: "یک عبارت؛ بیشتر برای دکمه‌های فقط‌آیکون." },
      { key: "shortcut", label: "با میان‌بر", desc: "میان‌بر کیبورد کنار متن." },
      { key: "rich", label: "غنی", desc: "عنوان و یکی دو جمله، تراز ابتدای خط." },
    ],
    motion: [
      { key: "hover", label: "hover و فوکوس", desc: "با hover پس از ۳۰۰ میلی‌ثانیه و با فوکوس کیبورد فوری باز می‌شود؛ Esc آن را می‌بندد.", steps: [["wait", 300], ["move", "[data-target]"], ["wait", 900], ["move", "[data-part=away]"], ["wait", 500], ["key", "Tab"], ["wait", 900], ["key", "Escape"], ["wait", 700]] },
    ],
    a11y: {
      role: "tooltip، وصل با aria-describedby",
      keyboard: [["Tab", "فوکوس روی عنصر، راهنما فوری باز می‌شود"], ["Esc", "بستن بدون جابه‌جا شدن فوکوس"]],
      sr: [
        "پس از نام عنصر خوانده می‌شود («سطل زباله، دکمه، فایل‌های حذف‌شده…»).",
        "جایگزین برچسب نیست؛ دکمهٔ فقط‌آیکون aria-label لازم دارد.",
        "WCAG 1.4.13: نشانگر می‌تواند روی خود راهنما برود و راهنما تا پایان hover یا فوکوس می‌ماند.",
      ],
      target: "[data-target]",
    },
  },
  "/docs/components/accordion/": {
    parts: [
      { name: "بخش", sel: ".k-accordion__item", pin: { side: "bottom", at: 0.04 }, desc: "کارت نرم بدون حاشیه؛ در flush فقط خط جداکننده.", css: [".k-accordion__item"], measure: ["radius", "bg", "motion"] },
      { name: "سرتیتر", sel: ".k-accordion__trigger", pin: { side: "top", at: 0.1 }, desc: "<summary> بومی؛ کل سطر هدف کلیک است.", css: [".k-accordion__trigger"], measure: ["height", "padding-inline", "padding-block", "gap", "font-weight"] },
      { name: "آیکون", sel: ".k-accordion__icon", pin: { side: "top" }, desc: "اختیاری؛ کمک به پیدا کردن بخش در فهرست بلند.", css: [".k-accordion__icon"], measure: ["color"] },
      { name: "توضیح", sel: ".k-accordion__description", pin: { side: "top", at: 0.3 }, desc: "اختیاری؛ یک خط خلاصه زیر عنوان.", css: [".k-accordion__description"], measure: ["font-size", "line-height", "color"], contrast: true },
      { name: "محتوا", sel: ".k-accordion__content", pin: { side: "bottom", at: 0.5 }, desc: "با باز شدن، ارتفاع نرم باز می‌شود (interpolate-size) و متن کمی پایین می‌آید.", css: [".k-accordion__content"], measure: ["padding-inline", "color"], contrast: true },
    ],
    states: [
      { key: "closed", label: "بسته", desc: "فقط سرتیتر." },
      { key: "open", label: "باز", desc: "پیکان ۱۸۰ درجه می‌چرخد." },
      { key: "hover", label: "hover", desc: "عنوان به رنگ برند.", act: "hover" },
      { key: "focus", label: "فوکوس کیبورد", desc: "حلقهٔ داخلی دور سرتیتر.", act: "focus" },
      { key: "disabled", label: "غیرفعال", desc: "قفل؛ از ترتیب Tab خارج." },
    ],
    motion: [
      { key: "expand", label: "باز و بسته شدن", desc: "ارتفاع با منحنی استاندارد و پیکان با منحنی فنری؛ در حالت single باز شدن یکی، دیگری را می‌بندد.", steps: [["wait", 300], ["move", "[data-target]"], ["wait", 300], ["click", "[data-target]"], ["wait", 900], ["move", "[data-part=second]"], ["wait", 300], ["click", "[data-part=second]"], ["wait", 1000]] },
    ],
    a11y: {
      role: "group (عنصر بومی <details>)، سرتیتر <summary> با وضعیت باز/بسته",
      keyboard: [["Tab", "رفتن بین سرتیترها"], ["Enter / Space", "باز و بسته کردن"]],
      sr: [
        "<summary> وضعیت «باز» یا «بسته» را خودکار اعلام می‌کند؛ aria-expanded لازم نیست.",
        "Ctrl+F مرورگر متن بخش‌های بسته را هم پیدا می‌کند و بخش را باز می‌کند.",
        "بخش غیرفعال aria-disabled می‌گیرد و از ترتیب Tab خارج است.",
      ],
      target: ".k-accordion__trigger",
    },
  },
  "/docs/components/input/": {
    parts: [
      { name: "برچسب", sel: ".k-label", pin: { side: "top", at: 0.8 }, desc: "بالای فیلد، همیشه دیده می‌شود؛ placeholder جای برچسب نیست.", css: [".k-label"], measure: ["font-size", "font-weight", "line-height", "color"], contrast: true },
      { name: "ظرف", sel: ".k-input", pin: { side: "bottom", at: 0.05 }, desc: "حاشیه، زمینه و حلقهٔ فوکوس؛ ارتفاع از توکن‌های control.", css: [".k-input"], measure: ["height", "padding-inline", "gap", "radius", "border", "border-color", "bg", "motion"] },
      { name: "آیکون یا پیشوند", sel: ".k-input__addon", pin: { side: "top" }, desc: "اختیاری؛ addonStart و addonEnd. آیکون، واحد («تومان») یا متن ثابت.", css: [".k-input__addon"], measure: ["color"] },
      { name: "متن ورودی", sel: ".k-input__control", pin: { side: "top", at: 0.6 }, desc: "خود <input>؛ متن کاربر و placeholder.", css: [".k-input__control"], measure: ["font-size", "color"], contrast: true },
      { name: "دکمهٔ پاک کردن", sel: ".k-input__action", pin: { side: "bottom" }, desc: "با clearable وقتی مقدار هست؛ فوکوس برمی‌گردد به فیلد.", css: [".k-input__action"], measure: ["width", "height"] },
      { name: "راهنما", sel: ".k-hint", pin: { side: "bottom", at: 0.8 }, desc: "یک جمله زیر فیلد؛ در خطا جای خود را به پیام خطا می‌دهد.", css: [".k-hint"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "empty", label: "خالی", desc: "placeholder کم‌رنگ؛ برچسب همچنان بالا." },
      { key: "filled", label: "پر", desc: "متن کاربر با رنگ اصلی." },
      HOVER,
      { key: "focus", label: "فوکوس", desc: "حاشیهٔ برند و حلقهٔ نرم.", act: "focus" },
      { key: "error", label: "خطا", desc: "حاشیهٔ قرمز، پیام خطا زیر فیلد و aria-invalid." },
      { key: "disabled", label: "غیرفعال", desc: "زمینهٔ خنثی؛ مقدار ارسال نمی‌شود." },
      { key: "readonly", label: "فقط‌خواندنی", desc: "قابل انتخاب و کپی، ولی تغییرپذیر نیست؛ مقدار ارسال می‌شود." },
    ],
    motion: [
      { key: "type", label: "نوشتن و پاک کردن", desc: "فوکوس حلقهٔ نرم می‌آورد، با نوشتن دکمهٔ پاک کردن ظاهر می‌شود و با کلیک روی آن فوکوس در فیلد می‌ماند.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["wait", 300], ["type", "sara@kashi.ir"], ["wait", 500], ["move", ".k-input__action"], ["wait", 300], ["click", ".k-input__action"], ["wait", 800]] },
    ],
    a11y: {
      role: "textbox (عنصر بومی <input>)، برچسب با <label for>",
      keyboard: [["Tab", "فوکوس"], ["Esc", "در فیلد جستجو با clearable، پاک کردن"]],
      sr: [
        "برچسب، راهنما و خطا با for و aria-describedby به فیلد وصل‌اند و با فوکوس خوانده می‌شوند.",
        "خطا با aria-invalid اعلام می‌شود؛ رنگ قرمز تنها نشانه نیست چون متن خطا هم هست.",
        "دکمهٔ پاک کردن برچسب «پاک کردن» دارد و در حالت فقط‌خواندنی نمایش داده نمی‌شود.",
      ],
      target: ".k-input",
    },
  },
  "/docs/components/radio/": {
    parts: [
      { name: "عنوان گروه", sel: "legend", pin: { side: "top", at: 0.8 }, desc: "<legend> در <fieldset>؛ صفحه‌خوان آن را همراه هر گزینه می‌خواند.", css: [".k-label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "دایره", sel: ".k-radio", pin: { side: "top" }, desc: "حلقه با نقطهٔ برند در حالت انتخاب.", css: [".k-radio"], measure: ["width", "height", "border", "border-color", "bg", "motion"] },
      { name: "برچسب", sel: ".k-check__label", pin: { side: "bottom", at: 0.3 }, desc: "کل برچسب هدف کلیک است.", css: [".k-check__label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-check__description", pin: { side: "bottom", at: 0.7 }, desc: "اختیاری؛ یک خط برای تفاوت گزینه‌ها.", css: [".k-check__description"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "default", label: "انتخاب‌نشده", desc: "حلقهٔ خالی." },
      { key: "selected", label: "انتخاب‌شده", desc: "نقطهٔ برند با جهش کوچک." },
      HOVER,
      FOCUS,
      { key: "error", label: "خطا", desc: "حلقهٔ قرمز و پیام زیر گروه." },
      { key: "disabled", label: "غیرفعال", desc: "گزینه انتخاب نمی‌شود و رنگ خنثی دارد." },
      { key: "cards", label: "کارتی", desc: "variant=\"cards\" برای پلن‌ها و انتخاب‌های مهم." },
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "یک Tab وارد گروه می‌شود و فلش‌ها بین گزینه‌ها می‌روند و هم‌زمان انتخاب می‌کنند (رفتار بومی رادیو).", steps: [["wait", 300], ["key", "Tab"], ["wait", 500], ["key", "ArrowDown"], ["wait", 500], ["key", "ArrowDown"], ["wait", 500], ["key", "ArrowUp"], ["wait", 700]] },
    ],
    a11y: {
      role: "radiogroup (<fieldset> با <legend>) و radio (<input type=\"radio\">)",
      keyboard: [["Tab", "ورود به گروه، روی گزینهٔ انتخاب‌شده"], ["↑ ↓ ← →", "رفتن به گزینهٔ قبلی و بعدی و انتخاب آن"], ["Space", "انتخاب گزینهٔ فوکوس‌شده"]],
      sr: [
        "«ارسال، گروه، پست پیشتاز، دکمهٔ رادیویی، ۱ از ۳، انتخاب شده».",
        "توضیح هر گزینه با aria-describedby به آن وصل است.",
        "برای دو گزینهٔ روشن/خاموش از سوییچ یا چک‌باکس استفاده کنید.",
      ],
      target: ".k-check",
    },
  },
  "/docs/components/select/": {
    parts: [
      { name: "برچسب", sel: ".k-label", pin: { side: "top", at: 0.8 }, desc: "بالای فیلد.", css: [".k-label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "دکمهٔ انتخاب", sel: ".k-select__control", pin: { side: "bottom", at: 0.05 }, desc: "role=combobox؛ ارتفاع و گوشه مثل Input.", css: [".k-select__control"], measure: ["height", "padding-inline", "radius", "border", "bg"] },
      { name: "مقدار", sel: ".k-select__value", pin: { side: "top", at: 0.6 }, desc: "گزینهٔ انتخاب‌شده یا placeholder.", css: [".k-select__value"], measure: ["font-size", "color"], contrast: true },
      { name: "پیکان", sel: ".k-select__chevron", pin: { side: "top" }, desc: "با باز شدن فهرست می‌چرخد.", css: [".k-select__chevron"], measure: ["width", "color", "motion"] },
      { name: "فهرست", sel: ".k-select__list", pin: { side: "bottom", at: 0.3 }, desc: "در لایهٔ بالای مرورگر؛ اگر پایین جا نباشد بالا باز می‌شود.", css: [".k-select__list"], measure: ["padding-block", "radius", "bg"] },
    ],
    states: [
      { key: "placeholder", label: "بدون مقدار", desc: "placeholder کم‌رنگ." },
      { key: "value", label: "با مقدار", desc: "گزینهٔ انتخاب‌شده." },
      FOCUS,
      { key: "error", label: "خطا", desc: "حاشیهٔ قرمز و پیام." },
      { key: "disabled", label: "غیرفعال", desc: "باز نمی‌شود." },
    ],
    motion: [
      { key: "pick", label: "انتخاب با ماوس و کیبورد", desc: "کلیک فهرست را باز می‌کند؛ با فلش‌ها حرکت و با Enter انتخاب؛ با تایپ حرف اول، گزینه پیدا می‌شود.", steps: [["wait", 300], ["move", ".k-select__control"], ["click", ".k-select__control"], ["wait", 600], ["key", "ArrowDown"], ["wait", 400], ["key", "ArrowDown"], ["wait", 400], ["key", "Enter"], ["wait", 800]] },
    ],
    a11y: {
      role: "combobox با listbox (الگوی Select-Only Combobox در APG)",
      keyboard: [["Enter / Space / ↓", "باز کردن فهرست"], ["↑ ↓", "حرکت بین گزینه‌ها"], ["Home / End", "اولین و آخرین گزینه"], ["حروف", "پرش به گزینه‌ای که با آن حرف شروع می‌شود"], ["Enter", "انتخاب و بستن"], ["Esc", "بستن بدون تغییر"]],
      sr: [
        "گزینهٔ فعال با aria-activedescendant اعلام می‌شود و فوکوس روی دکمه می‌ماند.",
        "یک <select> پنهان مقدار را برای فرم ارسال می‌کند؛ با native خود <select> مرورگر رندر می‌شود.",
      ],
      target: ".k-select__control",
    },
  },
  "/docs/components/slider/": {
    parts: [
      { name: "برچسب", sel: ".k-label", pin: { side: "top", at: 0.8 }, desc: "با aria-labelledby به ورودی وصل است.", css: [".k-label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "مقدار", sel: ".k-slider__value", pin: { side: "top" }, desc: "مقدار قالب‌بندی‌شده با ارقام فارسی (format).", css: [".k-slider__value"], measure: ["font-size", "color"], contrast: true },
      { name: "مسیر", sel: ".k-slider__track", pin: { side: "bottom", at: 0.15 }, desc: "بخش پرشده به رنگ برند از ابتدا (راست در RTL) تا مقدار.", css: [".k-slider__track"], measure: ["height", "radius", "bg"] },
      { name: "دستگیره", sel: ".k-slider__input", pin: { side: "bottom", at: 0.6 }, desc: "<input type=\"range\"> بومی؛ دستگیره شبه‌عنصر آن است.", css: [".k-slider__input"], measure: ["height", "motion"] },
      { name: "نشانه‌ها", sel: ".k-slider__marks", pin: { side: "bottom", at: 0.9 }, desc: "اختیاری؛ marks برای مقدارهای مهم.", css: [".k-slider__marks"], measure: ["font-size", "color"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "مقدار وسط." },
      HOVER,
      FOCUS,
      { key: "disabled", label: "غیرفعال", desc: "رنگ خنثی." },
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "فلش‌ها یک گام و PageUp/PageDown گام بزرگ‌تر (رفتار بومی مرورگر)؛ Home و End به دو سر بازه می‌روند.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 250], ["key", "ArrowLeft"], ["wait", 250], ["key", "ArrowLeft"], ["wait", 400], ["key", "PageUp"], ["wait", 500], ["key", "Home"], ["wait", 800]] },
    ],
    a11y: {
      role: "slider (عنصر بومی <input type=\"range\">)",
      keyboard: [["← →", "یک گام، در جهت مسیر"], ["↑ ↓", "یک گام بالا و پایین"], ["PageUp / PageDown", "گام بزرگ‌تر (رفتار بومی مرورگر)"], ["Home / End", "کمترین و بیشترین"]],
      sr: [
        "aria-valuetext مقدار قالب‌بندی‌شده را می‌خواند («۴ میلیون تومان»)، نه عدد خام.",
        "در بازهٔ دوتایی (range) هر دستگیره برچسب «کمترین» و «بیشترین» دارد.",
      ],
      target: ".k-slider__input",
    },
  },
  "/docs/components/segmented-control/": {
    parts: [
      { name: "ظرف", sel: ".k-segmented", pin: { side: "bottom", at: 0.05 }, desc: "radiogroup با زمینهٔ خنثی.", css: [".k-segmented"], measure: ["height", "padding-inline", "radius", "bg"] },
      { name: "گزینه", sel: ".k-segmented__item:nth-child(2)", pin: { side: "top" }, desc: "هر گزینه یک رادیوی پنهان با برچسب؛ کل گزینه هدف کلیک.", css: [".k-segmented__item"], measure: ["padding-inline", "font-size", "font-weight", "color"], contrast: true },
      { name: "گزینهٔ انتخاب‌شده", sel: ".k-segmented__item:has(:checked)", pin: { side: "top" }, desc: "زمینهٔ برجسته که با منحنی فنری بین گزینه‌ها جابه‌جا می‌شود.", css: [".k-segmented__item"], measure: ["radius", "color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "یک گزینه همیشه انتخاب است." },
      HOVER,
      FOCUS,
      { key: "sm", label: "کوچک", desc: "size=\"sm\" برای نوار ابزار." },
    ],
    motion: [
      { key: "switch", label: "جابه‌جایی", desc: "زمینهٔ گزینهٔ انتخاب‌شده با منحنی فنری می‌لغزد؛ با فلش‌ها هم کار می‌کند.", steps: [["wait", 300], ["move", "label:nth-of-type(3)"], ["click", "label:nth-of-type(3)"], ["wait", 600], ["move", "label:nth-of-type(1)"], ["click", "label:nth-of-type(1)"], ["wait", 600], ["key", "ArrowLeft"], ["wait", 700]] },
    ],
    a11y: {
      role: "radiogroup با رادیوهای بومی پنهان",
      keyboard: [["Tab", "ورود به گروه"], ["← → ↑ ↓", "گزینهٔ قبلی و بعدی"]],
      sr: ["aria-label گروه لازم است («بازهٔ زمانی»).", "گزینهٔ فقط‌آیکون aria-label خودش را می‌خواهد."],
      target: ".k-segmented__item",
    },
  },
  "/docs/components/number-input/": {
    parts: [
      { name: "برچسب", sel: ".k-label", pin: { side: "top", at: 0.8 }, desc: "بالای فیلد.", css: [".k-label"], measure: ["font-size", "color"], contrast: true },
      { name: "کاهش", sel: ".k-number__step[aria-label]", pin: { side: "bottom" }, desc: "دکمهٔ «−»؛ در کمترین مقدار غیرفعال. tabindex=-1، چون کیبورد فلش دارد.", css: [".k-number__step"], measure: ["width", "height", "color"] },
      { name: "مقدار", sel: ".k-input__control", pin: { side: "top" }, desc: "spinbutton با ارقام فارسی و جداکنندهٔ هزارگان.", css: [".k-input__control"], measure: ["font-size", "color"], contrast: true },
      { name: "واحد", sel: ".k-input__addon", pin: { side: "bottom", at: 0.5 }, desc: "اختیاری؛ unit.", css: [".k-input__addon"], measure: ["color"] },
      { name: "افزایش", sel: ".k-number__step:last-child", pin: { side: "top" }, desc: "دکمهٔ «+»؛ در بیشترین مقدار غیرفعال.", css: [".k-number__step"], measure: [] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "مقدار وسط بازه." },
      FOCUS,
      { key: "min", label: "کمترین", desc: "«−» غیرفعال." },
      { key: "error", label: "خطا", desc: "حاشیهٔ قرمز و پیام." },
      { key: "disabled", label: "غیرفعال", desc: "هیچ دکمه‌ای کار نمی‌کند." },
    ],
    motion: [
      { key: "step", label: "گام با ماوس و کیبورد", desc: "دکمه‌ها و فلش‌ها یک گام، PageUp ده گام؛ عدد با ارقام فارسی و جداکننده نوشته می‌شود.", steps: [["wait", 300], ["move", ".k-number__step:last-child"], ["click", ".k-number__step:last-child"], ["wait", 300], ["click", ".k-number__step:last-child"], ["wait", 400], ["move", "input"], ["click", "input"], ["wait", 300], ["key", "ArrowUp"], ["wait", 300], ["key", "PageUp"], ["wait", 800]] },
    ],
    a11y: {
      role: "spinbutton با aria-valuenow، aria-valuemin و aria-valuemax",
      keyboard: [["↑ ↓", "یک گام"], ["PageUp / PageDown", "ده گام"], ["Home / End", "کمترین و بیشترین"]],
      sr: ["aria-valuetext عدد را با ارقام فارسی و واحد می‌خواند.", "دکمه‌های «+» و «−» برچسب «افزایش» و «کاهش» دارند و در Tab نیستند."],
      target: ".k-number__step:last-child",
    },
  },
  "/docs/components/tabs/": {
    parts: [
      { name: "فهرست تب‌ها", sel: ".k-tabs__list", pin: { side: "bottom", at: 0.05 }, desc: "tablist با خط زیرین؛ اگر جا نشود افقی اسکرول می‌شود.", css: [".k-tabs__list", ".k-tabs--line .k-tabs__list"], measure: ["gap", "border"] },
      { name: "تب فعال", sel: ".k-tabs__tab[aria-selected=true]", pin: { side: "top" }, desc: "متن پررنگ و نشانگر زیرین به رنگ برند.", css: [".k-tabs__tab"], measure: ["height", "padding-inline", "font-size", "font-weight", "color"], contrast: true },
      { name: "تب", sel: ".k-tabs__tab[aria-selected=false]", pin: { side: "top" }, desc: "رنگ کم‌رنگ‌تر؛ hover پررنگ.", css: [".k-tabs__tab"], measure: ["color"], contrast: true },
      { name: "نشانگر", sel: ".k-tabs__indicator", pin: { side: "bottom", at: 0.5 }, desc: "خط برند که با انیمیشن زیر تب فعال می‌لغزد.", css: [".k-tabs__indicator"], measure: ["height", "motion"] },
      { name: "پنل", sel: ".k-tabs__panel", pin: { side: "bottom", at: 0.8 }, desc: "محتوای تب فعال؛ tabpanel فوکوس‌پذیر.", css: [".k-tabs__panel"], measure: [] },
    ],
    states: [
      { key: "line", label: "خطی", desc: "پیش‌فرض؛ برای بخش‌های یک صفحه." },
      { key: "pill", label: "قرصی", desc: "variant=\"pill\" برای فیلترهای سبک." },
      { key: "segmented", label: "بخش‌بندی", desc: "variant=\"segmented\" برای سوییچ بین نماها." },
      FOCUS,
      { key: "disabled", label: "تب غیرفعال", desc: "قابل انتخاب نیست؛ فلش‌ها از رویش رد می‌شوند." },
    ],
    motion: [
      { key: "switch", label: "جابه‌جایی", desc: "نشانگر زیر تب تازه می‌لغزد؛ با کیبورد، فلش‌ها بین تب‌ها می‌روند و تب را فعال می‌کنند.", steps: [["wait", 300], ["move", "[role=tab]:nth-child(2)"], ["click", "[role=tab]:nth-child(2)"], ["wait", 700], ["key", "ArrowLeft"], ["wait", 600], ["key", "Home"], ["wait", 800]] },
    ],
    a11y: {
      role: "tablist، tab و tabpanel (الگوی Tabs در APG)",
      keyboard: [["Tab", "ورود به تب فعال، و Tab بعدی به پنل"], ["← →", "تب قبلی و بعدی (در RTL جهت برعکس)"], ["Home / End", "اولین و آخرین تب"]],
      sr: ["فقط تب فعال در ترتیب Tab است (roving tabindex).", "هر تب با aria-controls به پنلش وصل است."],
      target: ".k-tabs__tab",
    },
  },
  "/docs/components/dialog/": {
    viewport: { width: 720, height: 460 },
    parts: [
      { name: "پس‌زمینه", sel: "dialog", pin: { side: "top", at: 0.02 }, desc: "::backdrop تیره با محوشدگی؛ کلیک روی آن پنجره را می‌بندد (dismissible).", css: [".k-dialog"], measure: [] },
      { name: "پنجره", sel: ".k-dialog", pin: { side: "bottom", at: 0.05 }, desc: "<dialog> بومی در لایهٔ بالای مرورگر؛ عرض از توکن‌های component.", css: [".k-dialog"], measure: ["width", "radius", "bg", "motion"] },
      { name: "آیکون", sel: ".k-dialog__icon", pin: { side: "top" }, desc: "اختیاری؛ در tone=\"danger\" قرمز.", css: [".k-dialog__icon"], measure: ["width", "radius", "color"] },
      { name: "عنوان", sel: ".k-dialog__title", pin: { side: "top", at: 0.7 }, desc: "aria-labelledby پنجره.", css: [".k-dialog__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-dialog__description", pin: { side: "bottom", at: 0.7 }, desc: "aria-describedby پنجره.", css: [".k-dialog__description"], measure: ["font-size", "color"], contrast: true },
      { name: "دکمهٔ بستن", sel: ".k-dialog__close", pin: { side: "top" }, desc: "برچسب «بستن»؛ Esc هم می‌بندد.", css: [".k-dialog__close"], measure: ["width", "height"] },
      { name: "پانویس", sel: ".k-dialog__footer", pin: { side: "bottom", at: 0.2 }, desc: "دکمه‌ها؛ اقدام اصلی در انتها (چپ در RTL).", css: [".k-dialog__footer"], measure: ["gap", "padding-inline"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "پنجرهٔ فرم با عنوان، توضیح و دو دکمه." },
      { key: "danger", label: "خطرناک", desc: "tone=\"danger\" و size=\"sm\" برای تأیید حذف." },
    ],
    motion: [
      { key: "open", label: "باز و بسته شدن", desc: "پنجره با محو و بزرگ‌شدن کوتاه باز می‌شود، فوکوس به اولین عنصر می‌رود و با Esc بسته می‌شود و فوکوس به دکمهٔ بازکننده برمی‌گردد.", steps: [["wait", 300], ["move", "[data-target]"], ["click", "[data-target]"], ["wait", 1200], ["key", "Escape"], ["wait", 900]] },
    ],
    a11y: {
      role: "dialog (عنصر بومی <dialog> با showModal)",
      keyboard: [["Tab / Shift+Tab", "چرخش فوکوس فقط داخل پنجره"], ["Esc", "بستن و برگشت فوکوس به دکمهٔ بازکننده"]],
      sr: [
        "عنوان و توضیح با aria-labelledby و aria-describedby اعلام می‌شوند.",
        "بقیهٔ صفحه با showModal بی‌اثر (inert) می‌شود؛ صفحه‌خوان بیرون پنجره را نمی‌خواند.",
        "برای تأیید کار برگشت‌ناپذیر، دکمهٔ امن («انصراف») را اول بگذارید.",
      ],
      target: ".k-dialog__close",
    },
  },
};

/** نام کوتاه صفحه، کلید نمونه‌ها و پوشهٔ رسانه */
export const specSlug = (path: string) => path.split("/").filter(Boolean).pop() ?? "";
