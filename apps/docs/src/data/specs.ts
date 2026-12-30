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
  /** کشیدن از وسط جزء به اندازهٔ x و y پیکسل */
  | ["drag", string, number, number]
  /** اسکرول ظرف داخل جزء، به پیکسل */
  | ["wheel", string, number]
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
  /** اندازهٔ قاب ویدیو اگر پیش‌فرض (۵۶۰×۲۸۰) کم است، مثل نوار ناوبری که زیر عرض مشخصی جمع می‌شود */
  video?: { width: number; height: number };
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
      { key: "keyboard", label: "کیبورد", desc: "Tab فوکوس، Space تغییر وضعیت.", steps: [["wait", 300], ["key", "Tab"], ["wait", 500], ["key", "Space"], ["wait", 700], ["key", "Tab"], ["wait", 400], ["key", "Space"], ["wait", 800]] },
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
      keyboard: [["Tab", "ورود به گروه"], ["← → ↑ ↓", "گزینهٔ قبلی و بعدی"], ["Space", "با multiple: روشن و خاموش کردن گزینه"]],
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
      role: "dialog یا alertdialog (عنصر بومی <dialog> با showModal)",
      keyboard: [["Tab / Shift+Tab", "چرخش فوکوس فقط داخل پنجره"], ["Esc", "بستن و برگشت فوکوس به دکمهٔ بازکننده"]],
      sr: [
        "عنوان و توضیح با aria-labelledby و aria-describedby اعلام می‌شوند.",
        "بقیهٔ صفحه با showModal بی‌اثر (inert) می‌شود؛ صفحه‌خوان بیرون پنجره را نمی‌خواند.",
        "برای تأیید کار برگشت‌ناپذیر، دکمهٔ امن («انصراف») را اول بگذارید.",
      ],
      target: ".k-dialog__close",
    },
  },
  "/docs/components/alert/": {
    parts: [
      { name: "ظرف", sel: ".k-alert", pin: { side: "bottom", at: 0.05 }, desc: "زمینهٔ کم‌رنگ هم‌رنگ پیام؛ role=status، و alert برای خطا و هشدار.", css: [".k-alert", ".k-alert--success"], measure: ["padding-inline", "padding-block", "gap", "radius", "border", "bg"] },
      { name: "آیکون", sel: ".k-alert__icon", pin: { side: "top" }, desc: "نوع پیام را بدون اتکا به رنگ نشان می‌دهد.", css: [".k-alert__icon"], measure: ["width", "color"] },
      { name: "عنوان", sel: ".k-alert__title", pin: { side: "top", at: 0.6 }, desc: "یک جملهٔ کوتاه؛ نتیجه را بگوید.", css: [".k-alert__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-alert__description", pin: { side: "bottom", at: 0.6 }, desc: "اختیاری؛ چرا و حالا چه کنیم.", css: [".k-alert__description"], measure: ["font-size", "color"], contrast: true },
      { name: "اقدام‌ها", sel: ".k-alert__actions", pin: { side: "bottom", at: 0.3 }, desc: "اختیاری؛ دکمه‌های کوچک.", css: [".k-alert__actions"], measure: ["gap"] },
      { name: "بستن", sel: ".k-alert__close", pin: { side: "top" }, desc: "با onClose؛ برچسب «بستن».", css: [".k-alert__close"], measure: ["width", "height"] },
    ],
    states: [
      { key: "info", label: "اطلاع", desc: "tone=\"info\"." },
      { key: "success", label: "موفق", desc: "tone=\"success\"." },
      { key: "warning", label: "هشدار", desc: "tone=\"warning\"؛ role=alert." },
      { key: "error", label: "خطا", desc: "tone=\"error\"؛ role=alert و فوری خوانده می‌شود." },
      { key: "neutral", label: "خنثی", desc: "tone=\"neutral\"." },
    ],
    motion: [
      { key: "close", label: "بستن", desc: "دکمهٔ بستن با کیبورد و ماوس.", steps: [["wait", 300], ["move", ".k-alert__close"], ["wait", 400], ["click", ".k-alert__close"], ["wait", 900]] },
    ],
    a11y: {
      role: "status (اطلاع، موفق، خنثی) یا alert (خطا و هشدار)",
      keyboard: [["Tab", "به اقدام‌ها و دکمهٔ بستن"]],
      sr: ["اطلاع و موفق با role=status مؤدبانه، و خطا و هشدار با role=alert فوری خوانده می‌شوند؛ با prop role می‌شود عوضش کرد.", "آیکون aria-hidden است؛ نوع پیام در متن هم بیاید («خطا: …»)."],
      target: ".k-alert__close",
    },
  },
  "/docs/components/badge/": {
    parts: [
      { name: "ظرف", sel: ".k-badge", pin: { side: "bottom", at: 0.1 }, desc: "قرص کوچک؛ soft (پیش‌فرض)، solid یا outline.", css: [".k-badge", ".k-badge--brand"], measure: ["height", "padding-inline", "gap", "radius", "font-size", "font-weight", "bg", "color"], contrast: true },
      { name: "نقطه", sel: ".k-badge__dot", pin: { side: "top" }, desc: "اختیاری؛ dot برای وضعیت.", css: [".k-badge__dot"], measure: ["width", "radius"] },
    ],
    states: [
      { key: "tones", label: "رنگ‌ها", desc: "neutral، brand، success، warning، error، info." },
      { key: "variants", label: "گونه‌ها", desc: "soft، solid و outline." },
      { key: "sizes", label: "اندازه‌ها", desc: "sm، md و lg." },
      { key: "remove", label: "قابل حذف", desc: "با onRemove دکمهٔ حذف با برچسب «حذف …» دارد." },
    ],
    motion: [],
    a11y: {
      role: "متن ساده (span)؛ دکمهٔ حذف، button",
      keyboard: [["Tab", "فقط به دکمهٔ حذف، اگر باشد"]],
      sr: ["متن برچسب خوانده می‌شود؛ معنای رنگ را در متن هم بگویید.", "دکمهٔ حذف برچسب «حذف <متن>» دارد."],
      target: ".k-badge",
    },
  },
  "/docs/components/avatar/": {
    parts: [
      { name: "ظرف", sel: ".k-avatar", pin: { side: "bottom", at: 0.2 }, desc: "دایره (یا مربع با square)؛ اندازه از توکن‌های component.", css: [".k-avatar"], measure: ["width", "height", "radius", "bg", "color", "font-size", "font-weight"], contrast: true },
      { name: "وضعیت", sel: ".k-avatar__status", pin: { side: "top" }, desc: "اختیاری؛ آنلاین، آفلاین، مشغول، دور. در نام دسترس‌پذیر هم گفته می‌شود.", css: [".k-avatar__status"], measure: ["width", "border"] },
    ],
    states: [
      { key: "sizes", label: "اندازه‌ها", desc: "xs تا 2xl." },
      { key: "status", label: "وضعیت‌ها", desc: "online، busy، away، offline." },
      { key: "square", label: "مربع", desc: "square برای سازمان و برند." },
      { key: "group", label: "گروه", desc: "AvatarGroup با «+n» برای بقیه." },
    ],
    motion: [],
    a11y: {
      role: "img با aria-label («سارا، آنلاین»)",
      keyboard: [],
      sr: ["نام و وضعیت با هم خوانده می‌شوند؛ حرف اول تزئینی است.", "اگر کنار آواتار نام هم نوشته شده، آواتار را تزئینی کنید تا دو بار خوانده نشود."],
      target: ".k-avatar",
    },
  },
  "/docs/components/progress/": {
    parts: [
      { name: "برچسب", sel: ".k-progress-field__label", pin: { side: "top", at: 0.7 }, desc: "aria-label نوار هم هست.", css: [".k-progress-field__label"], measure: ["font-size", "color"], contrast: true },
      { name: "مقدار", sel: ".k-progress-field__value", pin: { side: "top" }, desc: "درصد با ارقام فارسی (showValue).", css: [".k-progress-field__value"], measure: ["font-size", "color"], contrast: true },
      { name: "مسیر", sel: ".k-progress", pin: { side: "bottom", at: 0.15 }, desc: "role=progressbar.", css: [".k-progress"], measure: ["height", "radius", "bg"] },
      { name: "نوار", sel: ".k-progress__bar", pin: { side: "bottom", at: 0.6 }, desc: "از ابتدا (راست در RTL) با انیمیشن نرم پر می‌شود.", css: [".k-progress__bar"], measure: ["bg", "motion"] },
    ],
    states: [
      { key: "value", label: "مقدار مشخص", desc: "۴۰٪." },
      { key: "indeterminate", label: "نامشخص", desc: "بدون value؛ نوار رفت‌وبرگشتی، با کاهش حرکت ثابت." },
      { key: "tones", label: "رنگ‌ها", desc: "brand، success، warning، error." },
      { key: "circular", label: "دایره‌ای", desc: "variant=\"circular\"." },
    ],
    motion: [
      { key: "fill", label: "پر شدن", desc: "نوار با منحنی استاندارد تا مقدار تازه می‌رود.", steps: [["wait", 300], ["click", "[data-target]"], ["wait", 900], ["click", "[data-target]"], ["wait", 900]] },
    ],
    a11y: {
      role: "progressbar با aria-valuenow، aria-valuemin، aria-valuemax و aria-valuetext",
      keyboard: [],
      sr: ["aria-valuetext درصد را با ارقام فارسی می‌خواند.", "در حالت نامشخص aria-valuenow ندارد تا صفحه‌خوان عدد نادرست نخواند."],
      target: ".k-progress",
    },
  },
  "/docs/components/pagination/": {
    parts: [
      { name: "قبلی", sel: ".k-pagination > .k-btn:first-child", pin: { side: "bottom" }, desc: "در صفحهٔ اول غیرفعال؛ فلش در RTL آینه می‌شود.", css: [".k-btn", ".k-btn--sm"], measure: ["height"] },
      { name: "شمارهٔ صفحه", sel: ".k-pagination__page:not([aria-current])", pin: { side: "top" }, desc: "برچسب «صفحهٔ ۴».", css: [".k-pagination__page"], measure: ["width", "height", "radius", "font-size", "color"], contrast: true },
      { name: "صفحهٔ فعلی", sel: ".k-pagination__page[aria-current]", pin: { side: "top" }, desc: "aria-current=page و زمینهٔ برجسته.", css: [".k-pagination__page"], measure: ["bg", "color"], contrast: true },
      { name: "فاصله‌انداز", sel: ".k-pagination__ellipsis", pin: { side: "bottom" }, desc: "«…» به‌جای صفحه‌های پنهان؛ aria-hidden.", css: [".k-pagination__ellipsis"], measure: [] },
      { name: "بعدی", sel: ".k-pagination > .k-btn:last-child", pin: { side: "bottom" }, desc: "در صفحهٔ آخر غیرفعال.", css: [".k-btn"], measure: [] },
    ],
    states: [
      { key: "middle", label: "وسط", desc: "صفحهٔ ۵ از ۲۰." },
      { key: "first", label: "صفحهٔ اول", desc: "«قبلی» غیرفعال." },
      { key: "focus", label: "فوکوس کیبورد", desc: "حلقهٔ برند.", act: "focus" },
    ],
    motion: [
      { key: "go", label: "رفتن به صفحه", desc: "کلیک روی شماره و «بعدی»؛ «…» با جای صفحهٔ فعلی جابه‌جا می‌شود.", steps: [["wait", 300], ["move", ".k-pagination > .k-btn:last-child"], ["click", ".k-pagination > .k-btn:last-child"], ["wait", 600], ["click", ".k-pagination > .k-btn:last-child"], ["wait", 600], ["click", ".k-pagination > .k-btn:last-child"], ["wait", 800]] },
    ],
    a11y: {
      role: "navigation با aria-label «صفحه‌بندی»؛ هر صفحه button (یا لینک با getHref)",
      keyboard: [["Tab", "بین دکمه‌ها"], ["Enter / Space", "رفتن به صفحه"]],
      sr: ["صفحهٔ فعلی با aria-current=page اعلام می‌شود.", "هر شماره برچسب کامل «صفحهٔ ۴» دارد، نه فقط «۴»."],
      target: ".k-pagination__page",
    },
  },
  "/docs/components/popover/": {
    parts: [
      { name: "دکمهٔ محرک", sel: "[aria-haspopup=dialog]", pin: { side: "bottom" }, desc: "aria-expanded و aria-controls.", css: [".k-btn"], measure: ["height"] },
      { name: "پنل", sel: ".k-popover", pin: { side: "bottom", at: 0.1 }, desc: "role=dialog غیرمودال در لایهٔ بالای مرورگر؛ عرض از توکن component.", css: [".k-popover"], measure: ["width", "padding-inline", "radius", "border", "bg", "motion"] },
      { name: "عنوان", sel: ".k-popover__title", pin: { side: "top", at: 0.7 }, desc: "aria-labelledby پنل.", css: [".k-popover__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "بدنه", sel: ".k-popover__body", pin: { side: "bottom", at: 0.6 }, desc: "فرم کوتاه، فیلتر یا توضیح.", css: [".k-popover__body"], measure: ["color"], contrast: true },
    ],
    states: [
      { key: "open", label: "باز", desc: "پنل زیر دکمه؛ اگر جا نباشد بالا." },
    ],
    motion: [
      { key: "open", label: "باز و بسته شدن", desc: "کلیک پنل را باز می‌کند و فوکوس به اولین عنصر آن می‌رود؛ Esc می‌بندد و فوکوس به دکمه برمی‌گردد.", steps: [["wait", 300], ["move", "[data-target]"], ["click", "[data-target]"], ["wait", 1000], ["key", "Escape"], ["wait", 800]] },
    ],
    a11y: {
      role: "dialog غیرمودال؛ دکمه با aria-haspopup=dialog و aria-expanded",
      keyboard: [["Enter / Space", "باز کردن"], ["Tab", "حرکت داخل پنل"], ["Esc", "بستن و برگشت فوکوس به دکمه"]],
      sr: ["عنوان پنل با aria-labelledby خوانده می‌شود.", "کلیک بیرون هم می‌بندد؛ برای کار مهم از Dialog استفاده کنید.", "با modal بقیهٔ صفحه inert می‌شود و Tab داخل پنل می‌چرخد."],
      target: "[aria-haspopup=dialog]",
    },
  },
  "/docs/components/dropdown-menu/": {
    parts: [
      { name: "دکمهٔ محرک", sel: "[aria-haspopup=menu]", pin: { side: "bottom" }, desc: "aria-haspopup=menu و aria-expanded.", css: [".k-btn"], measure: ["height"] },
      { name: "منو", sel: ".k-menu", pin: { side: "bottom", at: 0.1 }, desc: "role=menu در لایهٔ بالای مرورگر.", css: [".k-menu"], measure: ["padding-block", "radius", "border", "bg"] },
      { name: "گزینه", sel: ".k-menu__item", pin: { side: "top", at: 0.8 }, desc: "role=menuitem؛ با آیکون اختیاری.", css: [".k-menu__item"], measure: ["height", "padding-inline", "gap", "radius", "font-size", "color"], contrast: true },
      { name: "میان‌بر", sel: ".k-menu__shortcut", pin: { side: "top" }, desc: "اختیاری؛ فقط نمایشی (aria-hidden).", css: [".k-menu__shortcut"], measure: ["font-size", "color"] },
      { name: "گزینهٔ خطرناک", sel: ".k-menu__item--danger", pin: { side: "bottom", at: 0.8 }, desc: "tone=\"danger\" برای حذف؛ آخر منو، جدا با خط.", css: [".k-menu__item--danger"], measure: ["color"], contrast: true },
    ],
    states: [
      { key: "open", label: "باز", desc: "با آیکون، میان‌بر، جداکننده و گزینهٔ خطرناک." },
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "↓ منو را باز می‌کند و فوکوس به گزینهٔ اول می‌رود؛ ↑↓ حرکت، حرف اول پرش، Esc بستن و برگشت به دکمه.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowDown"], ["wait", 600], ["key", "ArrowDown"], ["wait", 500], ["key", "End"], ["wait", 600], ["key", "Escape"], ["wait", 700]] },
    ],
    a11y: {
      role: "menu و menuitem (الگوی Menu Button در APG)",
      keyboard: [["Enter / Space / ↓", "باز کردن و رفتن به اولین گزینه"], ["↑", "باز کردن و رفتن به آخرین گزینه"], ["↑ ↓", "حرکت بین گزینه‌ها"], ["Home / End", "اولین و آخرین"], ["حروف", "پرش به گزینه‌ای که با آن حرف شروع می‌شود"], ["Esc", "بستن و برگشت به دکمه"], ["Tab", "بستن"]],
      sr: ["میان‌برها نمایشی‌اند؛ آن‌ها را در جای دیگر هم مستند کنید.", "گزینهٔ غیرفعال aria-disabled دارد و رد می‌شود."],
      target: ".k-menu__item",
    },
  },
  "/docs/components/breadcrumb/": {
    parts: [
      { name: "پیوند", sel: "a.k-breadcrumb__link", pin: { side: "top" }, desc: "صفحه‌های بالاتر؛ متن بلند با «…» کوتاه می‌شود و title متن کامل را دارد.", css: [".k-breadcrumb__link"], measure: ["font-size", "color", "padding-inline", "radius"], contrast: true },
      { name: "جداکننده", sel: ".k-breadcrumb li + li", pin: { side: "bottom", at: 0.9 }, desc: "شبه‌عنصر؛ در RTL جهت آن برعکس می‌شود و صفحه‌خوان آن را نمی‌خواند.", css: [".k-breadcrumb li + li"], measure: ["gap"] },
      { name: "صفحهٔ فعلی", sel: "[aria-current=page]", pin: { side: "top" }, desc: "aria-current=page؛ لینک نیست.", css: [".k-breadcrumb__link"], measure: ["font-weight", "color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "سه سطح." },
      { key: "collapsed", label: "جمع‌شده", desc: "با maxItems سطح‌های میانی پشت «…» می‌روند و با کلیک باز می‌شوند." },
      { key: "focus", label: "فوکوس کیبورد", desc: "حلقهٔ برند دور پیوند.", act: "focus" },
    ],
    motion: [],
    a11y: {
      role: "navigation با aria-label «مسیر» و فهرست مرتب <ol>",
      keyboard: [["Tab", "بین پیوندها"], ["Enter", "رفتن به صفحه"]],
      sr: ["صفحهٔ فعلی با aria-current=page اعلام می‌شود.", "جداکننده‌ها تزئینی‌اند و خوانده نمی‌شوند."],
      target: "a.k-breadcrumb__link",
    },
  },
  "/docs/components/stepper/": {
    parts: [
      { name: "نشانگر", sel: "[data-status=current] .k-steps__marker", pin: { side: "top" }, desc: "دایرهٔ شماره؛ مرحلهٔ انجام‌شده تیک می‌گیرد.", css: [".k-steps__marker"], measure: ["width", "height", "radius", "font-size", "bg", "color"] },
      { name: "عنوان", sel: "[data-status=current] .k-steps__title", pin: { side: "bottom", at: 0.6 }, desc: "وضعیت مرحله برای صفحه‌خوان در متن پنهان کنارش آمده («مرحلهٔ فعلی»).", css: [".k-steps__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-steps__description", pin: { side: "bottom" }, desc: "اختیاری.", css: [".k-steps__description"], measure: ["font-size", "color"], contrast: true },
      { name: "اتصال", sel: ".k-steps__step:first-child", pin: { side: "top", at: 0.2 }, desc: "خط بین مرحله‌ها؛ تا مرحلهٔ فعلی به رنگ برند.", css: [".k-steps__step"], measure: [] },
    ],
    states: [
      { key: "horizontal", label: "افقی", desc: "پیش‌فرض." },
      { key: "vertical", label: "عمودی", desc: "orientation=\"vertical\" برای فرم‌های بلند و موبایل." },
    ],
    motion: [
      { key: "advance", label: "پیشرفت", desc: "مرحلهٔ قبلی تیک می‌خورد و خط اتصال تا مرحلهٔ تازه پر می‌شود.", steps: [["wait", 300], ["move", "[data-target]"], ["click", "[data-target]"], ["wait", 800], ["click", "[data-target]"], ["wait", 900]] },
    ],
    a11y: {
      role: "فهرست مرتب <ol> با aria-current=step روی مرحلهٔ فعلی",
      keyboard: [],
      sr: ["هر عنوان وضعیتش را هم می‌گوید: «انجام شده»، «مرحلهٔ فعلی» یا «بعدی».", "شمارهٔ مرحله در نشانگر تزئینی است؛ فهرست مرتب خودش شماره دارد."],
      target: ".k-steps__marker",
    },
  },
  "/docs/components/skeleton/": {
    parts: [
      { name: "خط متن", sel: ".k-skeleton--text", pin: { side: "top" }, desc: "ارتفاع یک خط متن؛ خط آخر کوتاه‌تر.", css: [".k-skeleton", ".k-skeleton--text"], measure: ["height", "radius", "bg", "motion"] },
      { name: "دایره", sel: ".k-skeleton--circle", pin: { side: "top" }, desc: "circle، جای آواتار.", css: [".k-skeleton--circle"], measure: ["width", "radius"] },
    ],
    states: [
      { key: "card", label: "کارت", desc: "آواتار و دو خط." },
    ],
    motion: [],
    a11y: {
      role: "تزئینی (aria-hidden)؛ ظرف بارگذاری aria-busy می‌گیرد",
      keyboard: [],
      sr: ["اسکلت‌ها خوانده نمی‌شوند؛ به ظرف aria-busy=\"true\" بدهید و پس از بارگذاری بردارید.", "با «کاهش حرکت» موج متوقف می‌شود."],
      target: ".k-skeleton--circle",
    },
  },
  "/docs/components/empty-state/": {
    parts: [
      { name: "تصویر", sel: ".k-empty__icon", pin: { side: "top" }, desc: "آیکون یا تصویر ساده؛ تزئینی.", css: [".k-empty__icon"], measure: ["width", "color"] },
      { name: "عنوان", sel: ".k-empty__title", pin: { side: "top", at: 0.7 }, desc: "چه چیزی نیست، کوتاه.", css: [".k-empty__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-empty__description", pin: { side: "bottom", at: 0.7 }, desc: "چرا و قدم بعدی.", css: [".k-empty__description"], measure: ["font-size", "color"], contrast: true },
      { name: "اقدام", sel: ".k-empty__actions", pin: { side: "bottom", at: 0.3 }, desc: "یک اقدام اصلی.", css: [".k-empty__actions"], measure: ["gap"] },
    ],
    states: [
      { key: "noData", label: "بدون داده", desc: "preset=\"noData\"." },
      { key: "noResults", label: "بدون نتیجه", desc: "preset=\"noResults\"." },
      { key: "error", label: "خطا", desc: "preset=\"error\"." },
    ],
    motion: [],
    a11y: {
      role: "محتوای ساده؛ عنوان پاراگراف است و ساختار سرفصل صفحه را به‌هم نمی‌زند",
      keyboard: [["Tab", "به اقدام"]],
      sr: ["آیکون تزئینی است.", "preset های error و offline با role=status اعلام می‌شوند؛ برای «نتیجه‌ای پیدا نشد» پس از جستجو، تعداد نتیجه را خودتان با role=status اعلام کنید."],
      target: ".k-empty__actions .k-btn",
    },
  },
  "/docs/components/banner/": {
    parts: [
      { name: "ظرف", sel: ".k-banner", pin: { side: "bottom", at: 0.05 }, desc: "نوار تمام‌عرض بالای صفحه؛ role=region با برچسب «اطلاعیه».", css: [".k-banner", ".k-banner--brand"], measure: ["height", "padding-inline", "gap", "bg"] },
      { name: "متن", sel: ".k-banner__text", pin: { side: "top", at: 0.6 }, desc: "یک جمله.", css: [".k-banner__text"], measure: ["font-size", "color"], contrast: true },
      { name: "اقدام", sel: ".k-banner__actions", pin: { side: "top" }, desc: "اختیاری.", css: [".k-banner__actions"], measure: ["gap"] },
      { name: "بستن", sel: ".k-banner__close", pin: { side: "bottom" }, desc: "برچسب «بستن اطلاعیه».", css: [".k-banner__close"], measure: ["width", "height"] },
    ],
    states: [
      { key: "brand", label: "برند", desc: "tone=\"brand\"." },
      { key: "neutral", label: "خنثی", desc: "tone=\"neutral\"." },
      { key: "warning", label: "هشدار", desc: "tone=\"warning\"." },
    ],
    motion: [],
    a11y: {
      role: "region با aria-label (پیش‌فرض «اطلاعیه»)",
      keyboard: [["Tab", "به اقدام و دکمهٔ بستن"]],
      sr: ["به‌عنوان یک بخش در فهرست بخش‌های صفحه‌خوان پیدا می‌شود.", "اعلام خودکار ندارد؛ برای پیام فوری از Alert یا Toast استفاده کنید."],
      target: ".k-banner__close",
    },
  },
  "/docs/components/chips/": {
    parts: [
      { name: "چیپ انتخاب‌شده", sel: ".k-chip[aria-pressed=true]", pin: { side: "top" }, desc: "aria-pressed=true؛ تیک و زمینهٔ برند.", css: [".k-chip"], measure: ["height", "padding-inline", "gap", "radius", "font-size", "bg", "color"], contrast: true },
      { name: "چیپ", sel: ".k-chip[aria-pressed=false]", pin: { side: "top" }, desc: "دکمهٔ دوحالته.", css: [".k-chip"], measure: ["border", "color"], contrast: true },
      { name: "شمارنده", sel: ".k-chip__count", pin: { side: "bottom" }, desc: "اختیاری؛ تعداد نتیجه با ارقام فارسی.", css: [".k-chip__count"], measure: ["font-size", "color"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "چندانتخابی." },
      HOVER,
      FOCUS,
      { key: "disabled", label: "گزینهٔ غیرفعال", desc: "disabled روی یک گزینه." },
    ],
    motion: [
      { key: "toggle", label: "انتخاب", desc: "تیک با جهش کوچک ظاهر می‌شود؛ با Space هم کار می‌کند.", steps: [["wait", 300], ["move", ".k-chip:nth-child(2)"], ["click", ".k-chip:nth-child(2)"], ["wait", 500], ["move", ".k-chip:nth-child(3)"], ["click", ".k-chip:nth-child(3)"], ["wait", 500], ["click", ".k-chip:nth-child(3)"], ["wait", 700]] },
    ],
    a11y: {
      role: "group از دکمه‌های دوحالته (aria-pressed)",
      keyboard: [["Tab", "بین چیپ‌ها"], ["Space / Enter", "انتخاب و برداشتن"]],
      sr: ["«الف، دکمهٔ دوحالته، فشرده» خوانده می‌شود.", "گروه aria-label لازم دارد («فیلتر دسته‌ها»)."],
      target: ".k-chip",
    },
  },
  "/docs/components/rating/": {
    parts: [
      { name: "ستاره", sel: ".k-rating__star[data-filled]", pin: { side: "top" }, desc: "هر ستاره یک رادیوی پنهان با برچسب «۳ از ۵».", css: [".k-rating__star"], measure: ["width", "height", "color", "motion"] },
      { name: "ستارهٔ خالی", sel: ".k-rating__star:not([data-filled])", pin: { side: "bottom" }, desc: "رنگ خنثی.", css: [".k-rating__star"], measure: ["color"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "۳ از ۵." },
      HOVER,
      FOCUS,
      { key: "readonly", label: "فقط‌خواندنی", desc: "برای نمایش امتیاز، با نیم‌ستاره." },
    ],
    motion: [
      { key: "rate", label: "امتیاز دادن", desc: "hover ستاره‌ها را پیش‌نمایش می‌کند؛ با فلش‌ها هم مثل رادیو کار می‌کند.", steps: [["wait", 300], ["move", ".k-rating__star:nth-of-type(5)"], ["wait", 400], ["move", ".k-rating__star:nth-of-type(2)"], ["wait", 400], ["click", ".k-rating__star:nth-of-type(4)"], ["wait", 800]] },
    ],
    a11y: {
      role: "radiogroup (<fieldset> با <legend>) از رادیوهای بومی پنهان",
      keyboard: [["Tab", "ورود به گروه"], ["← → ↑ ↓", "کم و زیاد کردن امتیاز"]],
      sr: ["هر ستاره «۳ از ۵» خوانده می‌شود.", "در حالت فقط‌خواندنی کل ستاره‌ها یک تصویر با برچسب «امتیاز: ۴٫۵ از ۵» است."],
      target: ".k-rating__star",
    },
  },
  "/docs/components/copy-button/": {
    parts: [
      { name: "دکمه", sel: ".k-btn", pin: { side: "bottom", at: 0.15 }, desc: "همان Button؛ پس از کپی آیکون تیک و رنگ موفقیت.", css: [".k-btn", ".k-btn--secondary", ".k-btn--sm"], measure: ["height", "padding-inline", "gap", "color"] },
      { name: "آیکون", sel: ".k-btn > svg", pin: { side: "top" }, desc: "کپی ← تیک با جهش.", css: [".k-btn svg"], measure: ["width"] },
    ],
    states: [
      { key: "idle", label: "آماده", desc: "«کپی»." },
      { key: "copied", label: "کپی شد", desc: "تیک و رنگ موفقیت تا ۲ ثانیه." },
      { key: "icon", label: "فقط‌آیکون", desc: "iconOnly با aria-label." },
    ],
    motion: [
      { key: "copy", label: "کپی", desc: "تیک با جهش جای آیکون کپی را می‌گیرد و «کپی شد» برای صفحه‌خوان اعلام می‌شود.", steps: [["wait", 300], ["move", ".k-btn"], ["click", ".k-btn"], ["wait", 2600]] },
    ],
    a11y: {
      role: "button؛ نتیجه با aria-live=polite",
      keyboard: [["Enter / Space", "کپی"]],
      sr: ["پس از کپی «کپی شد» (یا «کپی نشد») مؤدبانه اعلام می‌شود و فوکوس جابه‌جا نمی‌شود."],
      target: ".k-btn",
    },
  },
  "/docs/components/card/": {
    parts: [
      { name: "ظرف", sel: ".k-card", pin: { side: "bottom", at: 0.05 }, desc: "outlined (پیش‌فرض)، elevated یا filled؛ article معنایی.", css: [".k-card"], measure: ["radius", "border", "bg", "motion"] },
      { name: "رسانه", sel: ".k-card__media", pin: { side: "top", at: 0.2 }, desc: "اختیاری؛ نسبت ثابت (ratio) تا بارگذاری عکس صفحه را نلرزاند.", css: [".k-card__media"], measure: ["height"] },
      { name: "عنوان", sel: ".k-card__title", pin: { side: "top", at: 0.8 }, desc: "h3 به‌طور پیش‌فرض؛ با as سطحش را با صفحه هماهنگ کنید.", css: [".k-card__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-card__description", pin: { side: "bottom", at: 0.8 }, desc: "یک یا دو خط.", css: [".k-card__description"], measure: ["font-size", "color"], contrast: true },
      { name: "بدنه", sel: ".k-card__body", pin: { side: "bottom", at: 0.4 }, desc: "فاصلهٔ داخلی از padding (sm، md، lg).", css: [".k-card__body"], measure: ["padding-inline", "padding-block"] },
    ],
    states: [
      { key: "outlined", label: "حاشیه‌دار", desc: "پیش‌فرض." },
      { key: "elevated", label: "سایه‌دار", desc: "variant=\"elevated\"." },
      { key: "filled", label: "پر", desc: "variant=\"filled\"." },
      { key: "hover", label: "hover کارت تعاملی", desc: "interactive: کمی بالا می‌آید و سایه می‌گیرد.", act: "hover" },
    ],
    motion: [],
    a11y: {
      role: "article (عنصر بومی؛ با as قابل تغییر)",
      keyboard: [["Tab", "به پیوند یا دکمهٔ داخل کارت"]],
      sr: ["کارت تعاملی را با یک پیوند اصلی بسازید (عنوان)، نه با onClick روی کل کارت؛ پیوند می‌تواند با شبه‌عنصر کل کارت را بپوشاند.", "عکس تزئینی alt=\"\" می‌گیرد."],
      target: ".k-card",
    },
  },
  "/docs/components/divider/": {
    parts: [
      { name: "خط", sel: ".k-divider", pin: { side: "top", at: 0.1 }, desc: "role=separator.", css: [".k-divider"], measure: ["gap", "color"] },
      { name: "برچسب", sel: ".k-divider > span", pin: { side: "bottom" }, desc: "اختیاری، مثل «یا».", css: [".k-divider > span"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "plain", label: "ساده", desc: "بدون برچسب." },
      { key: "vertical", label: "عمودی", desc: "vertical بین دکمه‌ها یا ستون‌ها." },
    ],
    motion: [],
    a11y: {
      role: "separator (با aria-orientation در حالت عمودی)",
      keyboard: [],
      sr: ["فقط وقتی جداکننده معنا دارد از آن استفاده کنید؛ برای فاصلهٔ صرفاً دیداری از CSS (border یا gap)."],
      target: ".k-divider",
    },
  },
  "/docs/components/button-group/": {
    parts: [
      { name: "گروه", sel: ".k-btn-group", pin: { side: "bottom", at: 0.05 }, desc: "role=group؛ دکمه‌ها به هم چسبیده و گوشه‌ها فقط در دو سر.", css: [".k-btn-group"], measure: ["height", "radius"] },
      { name: "دکمه", sel: ".k-btn-group > .k-btn:nth-child(2)", pin: { side: "top" }, desc: "همان Button؛ حاشیه‌های میانی یکی می‌شوند.", css: [".k-btn"], measure: ["padding-inline", "border"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "سه دکمهٔ هم‌وزن." },
      HOVER,
      FOCUS,
    ],
    motion: [],
    a11y: {
      role: "group با aria-label",
      keyboard: [["Tab", "بین دکمه‌ها (هر کدام یک توقف)"]],
      sr: ["aria-label گروه را بگذارید («قالب متن»).", "برای انتخاب یکی از چند گزینه SegmentedControl درست‌تر است."],
      target: ".k-btn-group > .k-btn",
    },
  },
  "/docs/components/meter/": {
    parts: [
      { name: "برچسب", sel: ".k-meter__label", pin: { side: "top", at: 0.7 }, desc: "aria-label سنجه.", css: [".k-meter__label"], measure: ["font-size", "color"], contrast: true },
      { name: "مقدار", sel: ".k-meter__value", pin: { side: "top" }, desc: "«۷۰ از ۱۰۰» با ارقام فارسی.", css: [".k-meter__value"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "مسیر", sel: ".k-meter__track", pin: { side: "bottom", at: 0.1 }, desc: "role=meter.", css: [".k-meter__track"], measure: ["height", "radius", "bg"] },
      { name: "آستانه", sel: ".k-meter__mark", pin: { side: "top" }, desc: "خط آستانهٔ هشدار.", css: [".k-meter__mark"], measure: ["width"] },
      { name: "وضعیت", sel: ".k-meter__status", pin: { side: "bottom", at: 0.6 }, desc: "متن و آیکون، تا وضعیت فقط با رنگ گفته نشود.", css: [".k-meter__status"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "ok", label: "مجاز", desc: "زیر آستانهٔ هشدار." },
      { key: "warning", label: "نزدیک سقف", desc: "از warning به بالا." },
      { key: "critical", label: "تقریباً پر", desc: "از critical به بالا." },
    ],
    motion: [],
    a11y: {
      role: "meter با aria-valuenow، aria-valuemin، aria-valuemax و aria-valuetext",
      keyboard: [],
      sr: ["aria-valuetext کامل است: «۷۰ از ۱۰۰، ۷۰٪، نزدیک به سقف».", "برای پیشرفت یک کار از Progress استفاده کنید، نه Meter."],
      target: ".k-meter__track",
    },
  },
  "/docs/components/stat-card/": {
    parts: [
      { name: "برچسب", sel: ".k-stat__label", pin: { side: "top", at: 0.7 }, desc: "چه چیزی اندازه گرفته شده.", css: [".k-stat__label"], measure: ["font-size", "color"], contrast: true },
      { name: "مقدار", sel: ".k-stat__value", pin: { side: "top", at: 0.3 }, desc: "عدد اصلی، درشت؛ مقدار را قالب‌بندی‌شده بدهید (formatNumber).", css: [".k-stat__value"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "روند", sel: ".k-trend", pin: { side: "bottom" }, desc: "فلش و درصد؛ «۱۲٪ افزایش» برای صفحه‌خوان. با invertTrend کاهش سبز می‌شود.", css: [".k-trend", ".k-trend--up"], measure: ["font-size", "color"], contrast: true },
      { name: "توضیح", sel: ".k-stat__foot > span:last-child", pin: { side: "bottom", at: 0.7 }, desc: "مقایسه با چه بازه‌ای.", css: [".k-stat__foot"], measure: ["color"], contrast: true },
    ],
    states: [
      { key: "up", label: "افزایش", desc: "change مثبت." },
      { key: "down", label: "کاهش", desc: "change منفی." },
      { key: "loading", label: "بارگذاری", desc: "loading: اسکلت به‌جای عدد." },
    ],
    motion: [],
    a11y: {
      role: "محتوای ساده",
      keyboard: [],
      sr: ["جهت روند به‌صورت متن خوانده می‌شود («۱۲٪ افزایش»)، نه فقط فلش و رنگ."],
      target: ".k-stat",
    },
  },
  "/docs/components/timeline/": {
    parts: [
      { name: "نشانگر", sel: ".k-timeline__item:first-child .k-timeline__marker", pin: { side: "top" }, desc: "دایره با آیکون؛ tone رنگ آن است.", css: [".k-timeline__marker"], measure: ["width", "radius", "bg", "color"] },
      { name: "عنوان", sel: ".k-timeline__item:first-child .k-timeline__title", pin: { side: "top", at: 0.7 }, desc: "رویداد.", css: [".k-timeline__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "زمان", sel: ".k-timeline__item:first-child .k-timeline__time", pin: { side: "bottom" }, desc: "زمان یا تاریخ شمسی.", css: [".k-timeline__time"], measure: ["font-size", "color"], contrast: true },
      { name: "محتوا", sel: ".k-timeline__item:first-child .k-timeline__content", pin: { side: "bottom", at: 0.7 }, desc: "اختیاری.", css: [".k-timeline__content"], measure: ["color"], contrast: true },
    ],
    states: [{ key: "order", label: "پیگیری سفارش", desc: "رنگ هر رویداد با tone." }],
    motion: [],
    a11y: {
      role: "فهرست مرتب <ol>",
      keyboard: [],
      sr: ["ترتیب رویدادها همان ترتیب فهرست است؛ آیکون‌ها تزئینی‌اند و معنای tone باید در متن هم باشد."],
      target: ".k-timeline__marker",
    },
  },
  "/docs/components/drawer/": {
    viewport: { width: 760, height: 460 },
    parts: [
      { name: "کشو", sel: ".k-drawer", pin: { side: "bottom", at: 0.1 }, desc: "<dialog> مودال چسبیده به لبهٔ انتها (چپ در RTL) یا ابتدا با side.", css: [".k-dialog", ".k-drawer"], measure: ["width", "bg", "motion"] },
      { name: "سربرگ", sel: ".k-drawer__header", pin: { side: "top", at: 0.5 }, desc: "عنوان، توضیح و دکمهٔ بستن.", css: [".k-dialog__header"], measure: ["padding-inline", "gap"] },
      { name: "بدنه", sel: ".k-drawer__body", pin: { side: "bottom", at: 0.5 }, desc: "اسکرول جدا از صفحه.", css: [".k-dialog__body"], measure: ["padding-inline"] },
      { name: "پانویس", sel: ".k-drawer__footer", pin: { side: "bottom", at: 0.2 }, desc: "دکمه‌ها؛ چسبیده به پایین.", css: [".k-dialog__footer"], measure: ["gap"] },
    ],
    states: [
      { key: "end", label: "انتها", desc: "پیش‌فرض." },
      { key: "start", label: "ابتدا", desc: "side=\"start\" برای ناوبری." },
    ],
    motion: [
      { key: "open", label: "باز و بسته شدن", desc: "از لبه می‌لغزد؛ Esc یا کلیک بیرون می‌بندد و فوکوس برمی‌گردد.", steps: [["wait", 300], ["move", "[data-target]"], ["click", "[data-target]"], ["wait", 1200], ["key", "Escape"], ["wait", 900]] },
    ],
    a11y: {
      role: "dialog مودال (<dialog> با showModal)",
      keyboard: [["Tab", "چرخش فوکوس داخل کشو"], ["Esc", "بستن و برگشت فوکوس"]],
      sr: ["عنوان و توضیح با aria-labelledby و aria-describedby اعلام می‌شوند.", "بقیهٔ صفحه بی‌اثر (inert) است."],
      target: ".k-dialog__close",
    },
  },
  "/docs/components/toast/": {
    viewport: { width: 720, height: 360 },
    parts: [
      { name: "اعلان", sel: ".k-toast", pin: { side: "top", at: 0.1 }, desc: "role=status (و alert برای خطا) در یک فهرست aria-live.", css: [".k-toast"], measure: ["width", "padding-inline", "gap", "radius", "border", "bg", "motion"] },
      { name: "آیکون", sel: ".k-toast__icon", pin: { side: "top" }, desc: "نوع اعلان.", css: [".k-toast__icon"], measure: ["color"] },
      { name: "عنوان", sel: ".k-toast__title", pin: { side: "top", at: 0.6 }, desc: "نتیجه در چند کلمه.", css: [".k-toast__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-toast__description", pin: { side: "bottom", at: 0.6 }, desc: "اختیاری.", css: [".k-toast__description"], measure: ["font-size", "color"], contrast: true },
      { name: "اقدام", sel: ".k-toast__action", pin: { side: "bottom" }, desc: "اختیاری، مثل «بازگرداندن»؛ اعلان با اقدام خودکار بسته نمی‌شود.", css: [".k-toast__action"], measure: ["font-size"] },
      { name: "بستن", sel: ".k-toast__close", pin: { side: "top" }, desc: "برچسب «بستن».", css: [".k-toast__close"], measure: ["width"] },
    ],
    states: [
      { key: "tones", label: "رنگ‌ها", desc: "موفق، خطا و اطلاع روی هم." },
    ],
    motion: [
      { key: "show", label: "آمدن و رفتن", desc: "اعلان از پایین می‌لغزد؛ hover زمان‌سنج را نگه می‌دارد و Esc آن را می‌بندد.", steps: [["wait", 300], ["move", "[data-target]"], ["click", "[data-target]"], ["wait", 900], ["move", ".k-toast"], ["wait", 900], ["move", ".k-toast__close"], ["click", ".k-toast__close"], ["wait", 800]] },
    ],
    a11y: {
      role: "status (یا alert برای خطا) داخل فهرست aria-live=polite",
      keyboard: [["Tab", "به اقدام و دکمهٔ بستن"], ["Esc", "بستن اعلان فوکوس‌شده"]],
      sr: ["اعلان بدون جابه‌جایی فوکوس خوانده می‌شود.", "زمان‌سنج با hover یا فوکوس متوقف می‌شود (WCAG 2.2.1)؛ اعلان دارای اقدام تا بستن دستی می‌ماند."],
      target: ".k-toast__close",
    },
  },
  "/docs/components/combobox/": {
    parts: [
      { name: "برچسب", sel: ".k-label", pin: { side: "top", at: 0.8 }, desc: "بالای فیلد.", css: [".k-label"], measure: ["font-size", "color"], contrast: true },
      { name: "ورودی", sel: ".k-input", pin: { side: "bottom", at: 0.05 }, desc: "role=combobox؛ با نوشتن فهرست فیلتر می‌شود (حروف فارسی و عربی یکسان شمرده می‌شوند).", css: [".k-input"], measure: ["height", "radius", "border"] },
      { name: "دکمهٔ فهرست", sel: ".k-combobox__toggle", pin: { side: "top" }, desc: "نمایش همهٔ گزینه‌ها؛ tabindex=-1.", css: [".k-input__action"], measure: ["width"] },
      { name: "فهرست", sel: ".k-listbox", pin: { side: "bottom", at: 0.3 }, desc: "listbox زیر فیلد.", css: [".k-listbox"], measure: ["padding-block", "radius", "bg"] },
      { name: "گزینهٔ فعال", sel: ".k-option[data-active], .k-option[aria-selected=true], .k-option", pin: { side: "top", at: 0.8 }, desc: "با aria-activedescendant؛ فوکوس در ورودی می‌ماند.", css: [".k-option"], measure: ["height", "padding-inline", "radius", "font-size"] },
    ],
    states: [
      { key: "empty", label: "خالی", desc: "placeholder." },
      { key: "value", label: "با مقدار", desc: "گزینهٔ انتخاب‌شده." },
      FOCUS,
      { key: "error", label: "خطا", desc: "حاشیهٔ قرمز و پیام." },
    ],
    motion: [
      { key: "filter", label: "جستجو و انتخاب", desc: "نوشتن فهرست را فیلتر می‌کند، فلش‌ها حرکت و Enter انتخاب.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["wait", 300], ["type", "اص"], ["wait", 600], ["key", "ArrowDown"], ["wait", 400], ["key", "Enter"], ["wait", 800]] },
    ],
    a11y: {
      role: "combobox با listbox (الگوی Combobox در APG، فهرست با تکمیل خودکار)",
      keyboard: [["↓ ↑", "باز کردن و حرکت"], ["Home / End", "اولین و آخرین گزینه"], ["Enter", "انتخاب"], ["Esc", "بستن فهرست، و بار دوم پاک کردن"]],
      sr: ["تعداد نتیجه‌ها با aria-live اعلام می‌شود.", "گزینهٔ فعال با aria-activedescendant خوانده می‌شود."],
      target: ".k-input",
    },
  },
  "/docs/components/multi-select/": {
    parts: [
      { name: "ظرف", sel: ".k-tag-input", pin: { side: "bottom", at: 0.05 }, desc: "گزینه‌های انتخاب‌شده به شکل برچسب و ورودی جستجو.", css: [".k-tag-input"], measure: ["height", "padding-inline", "gap", "radius", "border"] },
      { name: "برچسب انتخاب", sel: ".k-badge", pin: { side: "top" }, desc: "Badge قابل حذف («حذف الف»).", css: [".k-badge"], measure: ["height", "font-size"] },
      { name: "ورودی جستجو", sel: ".k-tag-input__control", pin: { side: "top", at: 0.3 }, desc: "role=combobox.", css: [".k-tag-input__control"], measure: ["font-size"] },
      { name: "فهرست", sel: ".k-listbox", pin: { side: "bottom", at: 0.3 }, desc: "aria-multiselectable؛ تیک کنار گزینه‌های انتخاب‌شده.", css: [".k-listbox"], measure: ["radius", "bg"] },
    ],
    states: [
      { key: "value", label: "با انتخاب", desc: "دو برچسب." },
      FOCUS,
      { key: "error", label: "خطا", desc: "پیام زیر فیلد." },
    ],
    motion: [
      { key: "pick", label: "انتخاب چندتایی", desc: "Enter گزینه را اضافه یا حذف می‌کند و فهرست باز می‌ماند؛ Backspace در ورودی خالی آخرین برچسب را برمی‌دارد.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["wait", 400], ["key", "ArrowDown"], ["wait", 300], ["key", "ArrowDown"], ["wait", 300], ["key", "Enter"], ["wait", 500], ["key", "Escape"], ["wait", 300], ["key", "Backspace"], ["wait", 800]] },
    ],
    a11y: {
      role: "combobox با listbox چندانتخابی",
      keyboard: [["↓ ↑", "باز کردن و حرکت"], ["Enter", "اضافه یا حذف گزینه"], ["Backspace", "در ورودی خالی، حذف آخرین انتخاب"], ["Esc", "بستن فهرست"]],
      sr: ["تعداد انتخاب‌ها («۲ مورد انتخاب شده») با aria-describedby خوانده می‌شود.", "هر برچسب دکمهٔ حذف با نام گزینه دارد."],
      target: ".k-tag-input",
    },
  },
  "/docs/components/tag-input/": {
    parts: [
      { name: "ظرف", sel: ".k-tag-input", pin: { side: "bottom", at: 0.05 }, desc: "برچسب‌ها و ورودی در یک ردیف که در صورت نیاز می‌شکند.", css: [".k-tag-input"], measure: ["height", "padding-inline", "gap", "radius", "border"] },
      { name: "برچسب", sel: ".k-badge", pin: { side: "top" }, desc: "Badge قابل حذف.", css: [".k-badge"], measure: ["height"] },
      { name: "ورودی", sel: ".k-tag-input__control", pin: { side: "top", at: 0.3 }, desc: "Enter، «,» یا «،» برچسب می‌سازد؛ چسباندن فهرست چند برچسب.", css: [".k-tag-input__control"], measure: ["font-size"] },
    ],
    states: [
      { key: "value", label: "با برچسب", desc: "سه برچسب." },
      FOCUS,
      { key: "error", label: "خطا", desc: "مثلاً برچسب تکراری یا نامعتبر." },
    ],
    motion: [
      { key: "type", label: "ساختن و حذف", desc: "Enter یا ویرگول فارسی برچسب می‌سازد و Backspace آخرین را حذف می‌کند.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["type", "تایپوگرافی"], ["key", "Enter"], ["wait", 400], ["type", "رنگ،"], ["wait", 500], ["key", "Backspace"], ["wait", 800]] },
    ],
    a11y: {
      role: "textbox با فهرست برچسب‌ها",
      keyboard: [["Enter / , / ،", "ساختن برچسب"], ["Backspace", "در ورودی خالی، حذف آخرین برچسب"]],
      sr: ["افزودن و حذف برچسب با aria-live اعلام می‌شود («تایپوگرافی اضافه شد»).", "دکمهٔ حذف هر برچسب نام آن را دارد."],
      target: ".k-tag-input",
    },
  },
  "/docs/components/toggle-group/": {
    parts: [
      { name: "گروه", sel: ".k-toggle-group", pin: { side: "bottom", at: 0.1 }, desc: "role=group با aria-label؛ یک توقف Tab.", css: [".k-toggle-group"], measure: ["gap"] },
      { name: "دکمهٔ روشن", sel: ".k-toggle[aria-pressed=true]", pin: { side: "top" }, desc: "aria-pressed=true و زمینهٔ پررنگ‌تر.", css: [".k-toggle", ".k-toggle[aria-pressed=\"true\"]"], measure: ["height", "width", "radius", "bg", "color", "motion"], contrast: true },
      { name: "دکمهٔ خاموش", sel: ".k-toggle[aria-pressed=false]", pin: { side: "bottom", at: 0.6 }, desc: "بی‌قاب؛ با hover زمینه می‌گیرد.", css: [".k-toggle"], measure: ["color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "یکی روشن، بقیه خاموش." },
      HOVER,
      FOCUS,
      { key: "attached", label: "چسبیده", desc: "variant=\"attached\": دکمه‌ها در یک قاب." },
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "در RTL ← دکمهٔ بعدی، Space روشن و خاموش می‌کند.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 400], ["key", " "], ["wait", 500], ["key", "ArrowLeft"], ["wait", 400], ["key", " "], ["wait", 800]] },
    ],
    a11y: {
      role: "button با aria-pressed داخل group (الگوی Toggle Button در APG)",
      keyboard: [["Tab", "ورود به گروه، روی دکمهٔ روشن"], ["← → (در RTL برعکس)", "دکمهٔ بعدی و قبلی"], ["Home / End", "اولین و آخرین"], ["Space / Enter", "روشن یا خاموش"]],
      sr: ["«پررنگ، دکمهٔ تغییر وضعیت، فشرده» خوانده می‌شود.", "برچسب با وضعیت عوض نمی‌شود."],
      target: ".k-toggle",
    },
  },
  "/docs/components/toolbar/": {
    parts: [
      { name: "نوار ابزار", sel: ".k-toolbar", pin: { side: "bottom", at: 0.1 }, desc: "role=toolbar؛ قاب، فاصله و گوشه از توکن.", css: [".k-toolbar"], measure: ["padding-inline", "gap", "radius", "border", "bg"] },
      { name: "جداکننده", sel: ".k-toolbar__separator", pin: { side: "top" }, desc: "role=separator بین گروه‌ها.", css: [".k-toolbar__separator"], measure: ["width", "height", "bg"] },
      { name: "دکمهٔ تغییر وضعیت", sel: ".k-toggle", pin: { side: "top", at: 0.3 }, desc: "Toggle داخل نوار؛ پیمایش با نوار است.", css: [".k-toggle"], measure: ["height"] },
    ],
    states: [
      { key: "default", label: "نوار ابزار", desc: "گروه‌ها با جداکننده." },
      FOCUS,
      { key: "menubar", label: "نوار منو", desc: "یک منوی باز با گزینهٔ غیرفعال و میان‌بر." },
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "کل نوار یک توقف Tab است؛ فلش‌ها بین کنترل‌ها.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 300], ["key", "ArrowLeft"], ["wait", 300], ["key", "ArrowLeft"], ["wait", 400], ["key", "End"], ["wait", 500], ["key", "Home"], ["wait", 800]] },
    ],
    a11y: {
      role: "toolbar و menubar (الگوهای Toolbar و Menubar در APG)",
      keyboard: [["Tab", "ورود و خروج از نوار"], ["← → (در RTL برعکس)", "کنترل یا منوی بعدی"], ["↓ / Enter", "باز کردن منو"], ["Esc", "بستن منو و برگشت به عنوان"], ["Home / End", "اولین و آخرین"]],
      sr: ["نوار با aria-label نام دارد و aria-orientation جهت را می‌گوید.", "عنوان منو aria-haspopup و aria-expanded دارد؛ گزینهٔ غیرفعال aria-disabled."],
      target: ".k-toggle",
    },
  },
  "/docs/components/hover-card/": {
    parts: [
      { name: "کارت", sel: ".k-hovercard", pin: { side: "bottom", at: 0.2 }, desc: "در لایهٔ بالایی؛ پهنا از توکن.", css: [".k-hovercard"], measure: ["width", "padding-inline", "radius", "border", "bg", "motion"] },
      { name: "عنوان", sel: ".k-hovercard__title", pin: { side: "top" }, desc: "نام شخص یا صفحه.", css: [".k-hovercard__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "متن", sel: ".k-hovercard__body", pin: { side: "bottom", at: 0.7 }, desc: "خلاصه؛ فقط تکمیلی.", css: [".k-hovercard__body"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "open", label: "باز", desc: "کارت زیر پیوند." },
      FOCUS,
    ],
    motion: [
      { key: "focus", label: "فوکوس و Esc", desc: "با Tab بی‌درنگ باز می‌شود و Esc آن را می‌بندد.", steps: [["wait", 300], ["key", "Tab"], ["wait", 900], ["key", "Escape"], ["wait", 800]] },
    ],
    a11y: {
      role: "group با aria-describedby روی پیوند",
      keyboard: [["Tab", "باز شدن کارت"], ["Esc", "بستن بدون جابه‌جایی فوکوس"]],
      sr: ["محتوای کارت پس از نام پیوند خوانده می‌شود.", "با تأخیر باز و تا رفتن ماوس روی کارت باز می‌ماند (WCAG 1.4.13)."],
      target: "a",
    },
  },
  "/docs/components/result/": {
    parts: [
      { name: "آیکون", sel: ".k-result__icon", pin: { side: "top" }, desc: "دایرهٔ رنگی وضعیت؛ aria-hidden.", css: [".k-result__icon"], measure: ["width", "bg", "color"] },
      { name: "عنوان", sel: ".k-result__title", pin: { side: "top", at: 0.8 }, desc: "heading واقعی داخل role=status.", css: [".k-result__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-result__description", pin: { side: "bottom", at: 0.2 }, desc: "بعد چه می‌شود.", css: [".k-result__description"], measure: ["font-size", "color"], contrast: true },
      { name: "دکمه‌ها", sel: ".k-result__actions", pin: { side: "bottom" }, desc: "مهم‌ترین اول.", css: [".k-result__actions"], measure: ["gap"] },
    ],
    states: [
      { key: "paymentSuccess", label: "پرداخت موفق", desc: "پس از بازگشت از درگاه." },
      { key: "paymentFailed", label: "پرداخت ناموفق", desc: "با اطمینان از برگشت پول؛ role=alert." },
      { key: "notFound", label: "۴۰۴", desc: "کد بزرگ به‌جای آیکون." },
    ],
    motion: [],
    a11y: {
      role: "section با heading؛ status یا alert",
      keyboard: [["Tab", "دکمه‌های نتیجه"]],
      sr: ["عنوان و توضیح با role=status (خطا با alert) اعلام می‌شوند.", "کد ۴۰۴ برای صفحه‌خوان «خطای ۴۰۴» خوانده می‌شود."],
      target: ".k-btn",
    },
  },
  "/docs/components/table-of-contents/": {
    parts: [
      { name: "عنوان", sel: ".k-toc__title", pin: { side: "top" }, desc: "«در این صفحه»؛ nav با همین نام.", css: [".k-toc__title"], measure: ["font-size", "font-weight", "color"] },
      { name: "بخش فعال", sel: ".k-toc__link[aria-current]", pin: { side: "top", at: 0.7 }, desc: "aria-current=location و خط کناری.", css: [".k-toc__link", ".k-toc__link[aria-current=\"location\"]"], measure: ["font-weight", "color"], contrast: true },
      { name: "زیربخش", sel: ".k-toc__link[data-level='2']", pin: { side: "bottom" }, desc: "تورفتگی از توکن.", css: [".k-toc__link"], measure: ["padding-inline", "font-size", "color"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "بخش دوم فعال." },
      FOCUS,
    ],
    motion: [],
    a11y: {
      role: "nav با پیوندهای واقعی",
      keyboard: [["Tab", "پیوندها"], ["Enter", "پرش به بخش و فوکوس روی آن"]],
      sr: ["بخش فعلی با aria-current=location.", "پرش نرم مگر کاهش حرکت روشن باشد."],
      target: ".k-toc__link",
    },
  },
  "/docs/components/mention-input/": {
    parts: [
      { name: "فیلد", sel: ".k-input--textarea", pin: { side: "top", at: 0.8 }, desc: "textarea با نقش combobox.", css: [".k-input"], measure: ["radius", "border", "bg"] },
      { name: "فهرست پیشنهاد", sel: ".k-mention__list", pin: { side: "bottom", at: 0.3 }, desc: "listbox زیر فیلد؛ پهنا از توکن.", css: [".k-listbox", ".k-mention__list"], measure: ["width", "radius", "bg"] },
      { name: "پیشنهاد فعال", sel: ".k-option[data-active]", pin: { side: "top", at: 0.2 }, desc: "aria-activedescendant به آن اشاره می‌کند.", css: [".k-option"], measure: ["height", "bg", "color"], contrast: true },
    ],
    states: [
      { key: "open", label: "فهرست باز", desc: "پس از نوشتن @." },
      FOCUS,
    ],
    motion: [
      { key: "mention", label: "اشاره", desc: "@ و چند حرف، ↓ و Enter.", steps: [["wait", 300], ["key", "Tab"], ["type", "سلام @س"], ["wait", 700], ["key", "ArrowDown"], ["wait", 400], ["key", "Enter"], ["wait", 900]] },
    ],
    a11y: {
      role: "combobox روی textarea با listbox (الگوی Combobox در APG)",
      keyboard: [["@", "باز کردن فهرست"], ["↓ ↑", "پیشنهاد بعدی و قبلی"], ["Enter / Tab", "درج"], ["Esc", "بستن"]],
      sr: ["تعداد پیشنهادها و «… اشاره شد» با aria-live.", "فوکوس در متن می‌ماند (aria-activedescendant)."],
      target: "textarea",
    },
  },
  "/docs/components/emoji-picker/": {
    parts: [
      { name: "پنجره", sel: ".k-emoji", pin: { side: "bottom", at: 0.1 }, desc: "پهنا و ارتفاع از توکن.", css: [".k-emoji"], measure: ["width", "radius", "border", "bg"] },
      { name: "دسته‌ها", sel: ".k-emoji__tabs", pin: { side: "top", at: 0.8 }, desc: "دکمه با نام کامل دسته؛ دستهٔ فعلی aria-current.", css: [".k-emoji__tab"], measure: ["height"] },
      { name: "خانه", sel: ".k-emoji__cell", pin: { side: "top", at: 0.3 }, desc: "دکمه با نام فارسی اموجی.", css: [".k-emoji__cell"], measure: ["width", "height", "radius"] },
      { name: "پیش‌نمایش", sel: ".k-emoji__preview", pin: { side: "bottom" }, desc: "اموجی فعلی و نام فارسی.", css: [".k-emoji__preview"], measure: ["font-size", "color"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "همهٔ دسته‌ها." },
      { key: "search", label: "جستجو", desc: "«قلب»." },
      FOCUS,
    ],
    motion: [
      { key: "search", label: "جستجوی فارسی", desc: "نوشتن «قلب»، ↓ و حرکت در نتیجه‌ها.", steps: [["wait", 300], ["key", "Tab"], ["type", "قلب"], ["wait", 600], ["key", "ArrowDown"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 800]] },
    ],
    a11y: {
      role: "group با دکمه‌های اموجی و بخش‌های دارای heading",
      keyboard: [["↓ در جستجو", "اولین اموجی"], ["فلش‌ها", "حرکت در شبکه (RTL)"], ["Home / End", "اولین و آخرین"], ["Enter", "انتخاب"]],
      sr: ["نام فارسی هر اموجی («قلب قرمز») خوانده می‌شود.", "تعداد نتیجه و «… انتخاب شد» با aria-live."],
      target: ".k-emoji__cell",
    },
  },
  "/docs/components/date-time-picker/": {
    parts: [
      { name: "عنوان", sel: ".k-datetime__legend", pin: { side: "top" }, desc: "legend گروه.", css: [".k-datetime__legend"], measure: ["font-size", "font-weight", "color"] },
      { name: "تاریخ", sel: ".k-datetime__row > :first-child", pin: { side: "bottom", at: 0.3 }, desc: "DatePicker شمسی.", css: [".k-input"], measure: ["height"] },
      { name: "ساعت", sel: ".k-datetime__row > :last-child", pin: { side: "bottom", at: 0.7 }, desc: "TimeInput با گام.", css: [".k-input"], measure: ["height"] },
      { name: "خلاصه", sel: ".k-datetime__summary", pin: { side: "bottom" }, desc: "تاریخ و ساعت با هم؛ aria-live.", css: [".k-datetime__summary"], measure: ["font-size", "color"] },
    ],
    states: [
      { key: "empty", label: "خالی", desc: "پیش از انتخاب." },
      { key: "value", label: "با مقدار", desc: "تاریخ و ساعت و خلاصه." },
      FOCUS,
    ],
    motion: [],
    a11y: {
      role: "fieldset با legend",
      keyboard: [["Tab", "تاریخ، دکمهٔ تقویم، ساعت"], ["↑ ↓ در ساعت", "گام دقیقه"]],
      sr: ["دو فیلد زیر یک legend گروه‌بندی شده‌اند.", "خلاصه با aria-live خوانده می‌شود."],
      target: "input",
    },
  },
  "/docs/components/event-calendar/": {
    video: { width: 640, height: 520 },
    parts: [
      { name: "عنوان ماه", sel: ".k-evcal__title", pin: { side: "top" }, desc: "heading با aria-live.", css: [".k-evcal__title"], measure: ["font-size", "font-weight"] },
      { name: "روز", sel: ".k-evcal__day", pin: { side: "bottom", at: 0.2 }, desc: "gridcell با نام کامل روز.", css: [".k-evcal__day"], measure: ["height", "padding-inline"] },
      { name: "امروز", sel: ".k-evcal__day[data-today] .k-evcal__date", pin: { side: "top", at: 0.6 }, desc: "aria-current=date.", css: [".k-evcal__date"], measure: ["bg", "color"], contrast: true },
      { name: "رویداد", sel: ".k-evcal__event", pin: { side: "bottom", at: 0.7 }, desc: "دکمه با عنوان و زمان؛ رنگ کمکی.", css: [".k-evcal__event"], measure: ["font-size", "radius", "bg"], contrast: true },
    ],
    states: [
      { key: "month", label: "ماه", desc: "آذر ۱۴۰۵ با رویدادها." },
      { key: "week", label: "هفته", desc: "ستون ساعت و هفت روز." },
      FOCUS,
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "فلش‌ها بین روزها (RTL) و PageDown ماه بعد.", steps: [["wait", 300], ["key", "Tab"], ["key", "Tab"], ["key", "Tab"], ["key", "Tab"], ["key", "Tab"], ["key", "Tab"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 300], ["key", "ArrowDown"], ["wait", 400], ["key", "PageDown"], ["wait", 800]] },
    ],
    a11y: {
      role: "grid با row و gridcell",
      keyboard: [["فلش‌ها", "روز کناری و هفتهٔ قبل و بعد (RTL)"], ["Home / End", "شنبه و جمعه"], ["PageUp / PageDown", "ماه قبل و بعد"], ["Enter", "انتخاب روز"]],
      sr: ["هر روز: «دوشنبه ۲۴ آذر ۱۴۰۵، ۳ رویداد» یا «…، تعطیل».", "هر رویداد دکمه‌ای با عنوان و زمان."],
      target: ".k-evcal__day",
    },
  },
  "/docs/components/diff-viewer/": {
    parts: [
      { name: "سرتیتر", sel: ".k-diff__header", pin: { side: "top", at: 0.2 }, desc: "عنوان و شمار تغییرها.", css: [".k-diff__header"], measure: ["padding-inline", "bg"] },
      { name: "خط افزوده", sel: ".k-diff__line[data-kind=add]", pin: { side: "top", at: 0.8 }, desc: "+ و «افزوده» برای صفحه‌خوان.", css: [".k-diff__line[data-kind=\"add\"]"], measure: ["bg"] },
      { name: "خط حذف‌شده", sel: ".k-diff__line[data-kind=del]", pin: { side: "bottom", at: 0.8 }, desc: "− و «حذف‌شده».", css: [".k-diff__line[data-kind=\"del\"]"], measure: ["bg"] },
      { name: "شمارهٔ خط", sel: ".k-diff__no", pin: { side: "bottom", at: 0.1 }, desc: "aria-hidden؛ پهنا از توکن.", css: [".k-diff__no"], measure: ["width", "color"] },
    ],
    states: [
      { key: "unified", label: "یکپارچه", desc: "پیش‌فرض." },
      { key: "split", label: "کنار هم", desc: "قبل و بعد در دو نیمه." },
    ],
    motion: [],
    a11y: {
      role: "region قابل‌فوکوس با جدول",
      keyboard: [["Tab", "بخش کد و دکمه‌های باز کردن خط‌های جمع‌شده"], ["فلش‌ها", "اسکرول بخش کد"]],
      sr: ["پیش از هر خط تغییر «افزوده:» یا «حذف‌شده:» خوانده می‌شود.", "خلاصهٔ تعداد تغییرها در سرتیتر."],
      target: ".k-diff__body",
    },
  },
  "/docs/components/json-viewer/": {
    parts: [
      { name: "نوار بالا", sel: ".k-json__toolbar", pin: { side: "top", at: 0.2 }, desc: "عنوان و «باز کردن همه».", css: [".k-json__toolbar"], measure: ["bg"] },
      { name: "گره باز", sel: "[role=treeitem][aria-expanded=true] > .k-json__row", pin: { side: "top", at: 0.8 }, desc: "treeitem با aria-expanded.", css: [".k-json__row"], measure: ["height", "padding-inline"] },
      { name: "کلید", sel: ".k-json__key", pin: { side: "bottom", at: 0.3 }, desc: "رنگ برند.", css: [".k-json__key"], measure: ["color"], contrast: true },
      { name: "رشته", sel: ".k-json__string", pin: { side: "bottom", at: 0.7 }, desc: "همیشه در گیومه.", css: [".k-json__string"], measure: ["color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "دو سطح باز." },
      { key: "invalid", label: "نامعتبر", desc: "پیام خطا به‌جای درخت." },
      FOCUS,
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "↓ بین گره‌ها، → باز و ← بسته.", steps: [["wait", 300], ["key", "Tab"], ["key", "Tab"], ["key", "Tab"], ["wait", 400], ["key", "ArrowDown"], ["wait", 300], ["key", "ArrowDown"], ["wait", 300], ["key", "ArrowDown"], ["wait", 300], ["key", "ArrowRight"], ["wait", 500], ["key", "ArrowLeft"], ["wait", 800]] },
    ],
    a11y: {
      role: "tree، treeitem و group (الگوی Tree View در APG)",
      keyboard: [["↑ ↓", "گره قبلی و بعدی"], ["→ / ←", "باز و بسته (LTR)"], ["Home / End", "اولین و آخرین"], ["*", "باز کردن هم‌سطح‌ها"]],
      sr: ["سطح و باز بودن با aria-level و aria-expanded.", "شاخهٔ بسته خلاصهٔ «۳ کلید» دارد."],
      target: ".k-json__row",
    },
  },
  "/docs/components/tree-view/": {
    parts: [
      { name: "گره باز", sel: "[role=treeitem][aria-expanded=true] > .k-tree__row", pin: { side: "top", at: 0.8 }, desc: "treeitem با aria-expanded.", css: [".k-tree__row"], measure: ["height", "padding-inline", "gap", "radius", "font-size"] },
      { name: "پیکان", sel: ".k-tree__toggle", pin: { side: "top" }, desc: "در RTL رو به چپ؛ با باز شدن می‌چرخد.", css: [".k-tree__toggle"], measure: ["width", "color", "motion"] },
      { name: "برگ", sel: "[aria-level='2'] > .k-tree__row", pin: { side: "bottom", at: 0.8 }, desc: "هر سطح تورفتگی از توکن.", css: [".k-tree__row"], measure: ["padding-inline"] },
      { name: "انتخاب‌شده", sel: "[aria-selected=true] > .k-tree__row", pin: { side: "bottom", at: 0.3 }, desc: "aria-selected و زمینهٔ برند.", css: [".k-tree__row"], measure: ["bg", "color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "یک شاخه باز و یک برگ انتخاب‌شده." },
      FOCUS,
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "↑↓ بین گره‌ها؛ در RTL ← باز می‌کند و به فرزند می‌رود و → می‌بندد و به والد برمی‌گردد.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowUp"], ["wait", 500], ["key", "ArrowLeft"], ["wait", 600], ["key", "ArrowLeft"], ["wait", 500], ["key", "ArrowRight"], ["wait", 500], ["key", "ArrowRight"], ["wait", 800]] },
    ],
    a11y: {
      role: "tree، treeitem و group (الگوی Tree View در APG)",
      keyboard: [["↑ ↓", "گره قبلی و بعدی"], ["← (RTL) / → (LTR)", "باز کردن، و بعد رفتن به اولین فرزند"], ["→ (RTL) / ← (LTR)", "بستن، و بعد رفتن به والد"], ["Home / End", "اولین و آخرین گره"], ["Enter / Space", "انتخاب، یا با checkable تیک"]],
      sr: ["با checkable وضعیت تیک با aria-checked خوانده می‌شود، نیمه‌تیک هم.", "سطح، وضعیت باز و انتخاب با aria-level، aria-expanded و aria-selected خوانده می‌شود.", "فقط یک گره در ترتیب Tab است (roving tabindex)."],
      target: ".k-tree__row",
    },
  },
  "/docs/components/description-list/": {
    parts: [
      { name: "عنوان", sel: ".k-dl__title", pin: { side: "top", at: 0.2 }, desc: "سرتیتر با سطح قابل تنظیم؛ بخش با aria-labelledby به آن نام می‌گیرد.", css: [".k-dl__title"], measure: ["font-size", "color"] },
      { name: "برچسب", sel: ".k-dl__item:first-child .k-dl__label", pin: { side: "top", at: 0.7 }, desc: "dt با پهنای ثابت در چینش افقی.", css: [".k-dl__label"], measure: ["width", "font-size", "color", "bg"], contrast: true },
      { name: "مقدار", sel: ".k-dl__item:first-child .k-dl__value", pin: { side: "bottom", at: 0.5 }, desc: "dd؛ متن یا هر محتوای React مثل نشان و مبلغ.", css: [".k-dl__value"], measure: ["padding-inline", "font-size", "color"], contrast: true },
      { name: "دکمهٔ کپی", sel: ".k-dl__copy", pin: { side: "bottom" }, desc: "نام دکمه «کپی کد رهگیری»؛ نتیجه با aria-live اعلام می‌شود.", css: [".k-dl__copy"], measure: ["width", "height", "radius"] },
      { name: "مقدار خالی", sel: ".k-dl__empty", pin: { side: "bottom", at: 0.8 }, desc: "«—» برای چشم و «ثبت نشده» برای صفحه‌خوان.", css: [".k-dl__empty"], measure: ["color"] },
    ],
    states: [
      { key: "bordered", label: "با حاشیه", desc: "variant=bordered با زمینهٔ برچسب." },
      { key: "plain", label: "ساده", desc: "بدون حاشیه؛ برای کارت و پنل کناری." },
      { key: "vertical", label: "عمودی", desc: "برچسب بالای مقدار؛ برای ستون‌های باریک." },
      { key: "focus", label: "فوکوس کیبورد", desc: "حلقهٔ برند دور دکمهٔ کپی.", act: "focus" },
    ],
    motion: [
      { key: "copy", label: "کپی مقدار", desc: "کلیک یا Enter روی دکمه مقدار را کپی می‌کند؛ آیکون تیک می‌شود و «کد رهگیری کپی شد» اعلام می‌شود.", steps: [["wait", 300], ["move", ".k-dl__copy"], ["wait", 300], ["click", ".k-dl__copy"], ["wait", 1200]] },
    ],
    a11y: {
      role: "section با نام از عنوان، dl/dt/dd بومی",
      keyboard: [["Tab", "رفتن به دکمه‌های کپی"], ["Enter / Space", "کپی مقدار"]],
      sr: ["هر جفت به‌شکل «اصطلاح و تعریف» خوانده می‌شود.", "مقدار خالی «ثبت نشده» خوانده می‌شود، نه خط تیره.", "کپی موفق با aria-live اعلام می‌شود."],
      target: ".k-dl__copy",
    },
  },
  "/docs/components/cascader/": {
    parts: [
      { name: "فیلد", sel: ".k-cascader .k-input", pin: { side: "top", at: 0.3 }, desc: "role=combobox با aria-haspopup=listbox؛ مسیر کامل با «/» نشان داده می‌شود.", css: [".k-input"], measure: ["height", "padding-inline", "radius", "border"] },
      { name: "ستون", sel: ".k-cascader__column:first-child", pin: { side: "bottom", at: 0.2 }, desc: "هر سطح یک listbox با نام سطح («استان»).", css: [".k-cascader__column"], measure: ["width", "height", "border"] },
      { name: "گزینهٔ باز", sel: ".k-cascader__option[data-expanded]", pin: { side: "top", at: 0.6 }, desc: "والدی که ستون بعدی را باز کرده؛ صفحه‌خوان «زیرشاخه دارد» می‌خواند.", css: [".k-cascader__option"], measure: ["height", "bg", "color"], contrast: true },
      { name: "پیکان", sel: ".k-cascader__arrow", pin: { side: "bottom", at: 0.7 }, desc: "در RTL رو به چپ، به سمت ستون بعد.", css: [".k-cascader__arrow"], measure: ["width", "color"] },
    ],
    states: [
      { key: "empty", label: "خالی", desc: "متن راهنما." },
      { key: "value", label: "با مقدار", desc: "مسیر کامل «اصفهان / کاشان»." },
      FOCUS,
      { key: "error", label: "خطا", desc: "پیام زیر فیلد با aria-describedby." },
    ],
    motion: [
      { key: "keyboard", label: "پیمایش ستون‌ها", desc: "↓ باز می‌کند و حرکت می‌دهد؛ در RTL ← به ستون بعد می‌رود و Enter برگ را انتخاب می‌کند.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["wait", 400], ["key", "ArrowDown"], ["wait", 300], ["key", "ArrowLeft"], ["wait", 400], ["key", "ArrowDown"], ["wait", 300], ["key", "ArrowLeft"], ["wait", 400], ["key", "Enter"], ["wait", 900]] },
      { key: "search", label: "جستجو در همهٔ سطح‌ها", desc: "نوشتن نام شهر مسیرهای جور را با بخش برجسته نشان می‌دهد.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["wait", 300], ["type", "کاش"], ["wait", 700], ["key", "Enter"], ["wait", 900]] },
    ],
    a11y: {
      role: "combobox با یک listbox برای هر سطح",
      keyboard: [["↓ ↑", "باز کردن و حرکت در ستون"], ["← (RTL) / → (LTR)", "رفتن به زیرشاخه (و بارگذاری آن)"], ["→ (RTL) / ← (LTR)", "برگشت به والد"], ["Home / End", "اولین و آخرین گزینهٔ ستون"], ["Enter", "انتخاب برگ، یا باز کردن والد"], ["Esc", "بستن؛ در فیلد بسته، پاک کردن"]],
      sr: ["گزینهٔ فعال با aria-activedescendant خوانده می‌شود و فوکوس در فیلد می‌ماند.", "بارگذاری، تعداد نتیجه‌ها و انتخاب با aria-live اعلام می‌شود.", "در نتیجه‌های جستجو، مسیر با ویرگول خوانده می‌شود، نه «/»."],
      target: ".k-cascader .k-input",
    },
  },
  "/docs/components/tree-select/": {
    parts: [
      { name: "فیلد", sel: ".k-tree-select .k-tag-input, .k-tree-select .k-input", pin: { side: "top", at: 0.3 }, desc: "role=combobox با aria-haspopup=tree؛ در چندتایی برچسب‌ها و شمارش.", css: [".k-tag-input"], measure: ["height", "padding-inline", "radius", "border"] },
      { name: "درخت", sel: ".k-tree-select__tree", pin: { side: "bottom", at: 0.15 }, desc: "role=tree با aria-multiselectable در چندتایی.", css: [".k-tree-select__tree"], measure: ["height", "radius", "bg"] },
      { name: "چک‌باکس نیمه", sel: "[aria-checked=mixed] > .k-tree__row .k-tree-select__box", pin: { side: "top", at: 0.7 }, desc: "aria-checked=mixed وقتی بخشی از فرزندان تیک دارند.", css: [".k-tree-select__box"], measure: ["width", "radius", "bg"] },
      { name: "برگ تیک‌خورده", sel: "[aria-checked=true] > .k-tree__row", pin: { side: "bottom", at: 0.6 }, desc: "aria-checked=true.", css: [".k-tree__row"], measure: ["height", "padding-inline"] },
    ],
    states: [
      { key: "single", label: "تک‌انتخابی", desc: "گرهٔ انتخاب‌شده با مسیر باز." },
      { key: "multiple", label: "چندتایی", desc: "دو برگ تیک‌خورده و والد نیمه." },
      FOCUS,
      { key: "error", label: "خطا", desc: "پیام زیر فیلد." },
    ],
    motion: [
      { key: "check", label: "تیک والد و فرزند", desc: "Space گره را تیک می‌زند؛ تیک والد همهٔ فرزندان فعال را می‌زند و دوباره همه را برمی‌دارد.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["wait", 400], ["key", "ArrowDown"], ["wait", 300], ["key", "Space"], ["wait", 500], ["key", "Home"], ["wait", 300], ["key", "Space"], ["wait", 600], ["key", "Space"], ["wait", 900]] },
    ],
    a11y: {
      role: "combobox با درخت (tree، treeitem، group)",
      keyboard: [["↓ ↑", "گره بعد و قبل"], ["← (RTL) / → (LTR)", "باز کردن و رفتن به فرزند"], ["→ (RTL) / ← (LTR)", "بستن و رفتن به والد"], ["Home / End", "اولین و آخرین گره"], ["Enter", "انتخاب (تک‌انتخابی می‌بندد)"], ["Space", "تیک زدن در چندتایی"], ["Backspace", "در فیلد خالی، حذف آخرین برچسب"], ["Esc", "پاک کردن جستجو، بعد بستن"]],
      sr: ["aria-level، aria-expanded و aria-checked (true، false، mixed) خوانده می‌شود.", "تعداد انتخاب‌ها با aria-describedby به فیلد وصل است.", "زیرشاخهٔ در حال بارگذاری aria-busy دارد."],
      target: ".k-tree-select .k-tag-input",
    },
  },
  "/docs/components/transfer-list/": {
    parts: [
      { name: "سرتیتر فهرست", sel: ".k-transfer__panel:first-child .k-transfer__header", pin: { side: "top", at: 0.3 }, desc: "انتخاب همه، عنوان و شمارش («۲ از ۶»).", css: [".k-transfer__header"], measure: ["height", "padding-inline", "bg"] },
      { name: "جستجو", sel: ".k-transfer__panel:first-child .k-transfer__search", pin: { side: "top", at: 0.7 }, desc: "جستجو فقط در همان فهرست.", css: [".k-transfer__search"], measure: ["padding-inline"] },
      { name: "فهرست", sel: ".k-transfer__panel:first-child .k-transfer__list", pin: { side: "bottom", at: 0.3 }, desc: "listbox چندانتخابی با aria-activedescendant.", css: [".k-transfer__list"], measure: ["height"] },
      { name: "دکمه‌های انتقال", sel: ".k-transfer__actions", pin: { side: "bottom" }, desc: "پیکان‌ها در RTL برعکس می‌شوند؛ بی‌انتخاب غیرفعال‌اند.", css: [".k-transfer__actions"], measure: ["gap"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "دو مورد در فهرست دوم." },
      { key: "selected", label: "با انتخاب", desc: "دو مورد انتخاب‌شده و دکمهٔ انتقال فعال." },
      FOCUS,
      { key: "disabled", label: "غیرفعال", desc: "همهٔ کنترل‌ها غیرفعال." },
    ],
    motion: [
      { key: "move", label: "انتخاب و انتقال", desc: "Space انتخاب می‌کند، Shift+↓ بازه می‌سازد و Enter منتقل می‌کند؛ نتیجه اعلام می‌شود.", steps: [["wait", 300], ["key", "Tab"], ["key", "Tab"], ["key", "Tab"], ["wait", 400], ["key", "Space"], ["wait", 300], ["key", "Shift+ArrowDown"], ["wait", 400], ["key", "Enter"], ["wait", 900]] },
    ],
    a11y: {
      role: "دو listbox چندانتخابی در یک group",
      keyboard: [["↓ ↑", "مورد بعد و قبل"], ["Shift + ↓ ↑", "انتخاب بازه"], ["Space", "انتخاب یا لغو"], ["Ctrl / ⌘ + A", "انتخاب همه (با «ش» در صفحه‌کلید فارسی هم)"], ["Enter", "انتقال انتخاب‌ها به فهرست دیگر"], ["Home / End", "اولین و آخرین مورد"]],
      sr: ["راهنمای کلیدها با aria-describedby به هر فهرست وصل است.", "انتقال («۲ مورد به دسترسی‌های نقش منتقل شد») با aria-live اعلام می‌شود.", "مورد غیرفعال aria-disabled دارد و پیمایش می‌شود ولی انتخاب نمی‌شود."],
      target: ".k-transfer__list",
    },
  },
  "/docs/components/filter-builder/": {
    parts: [
      { name: "ترکیب", sel: ".k-filter__head", pin: { side: "top", at: 0.2 }, desc: "«همهٔ شرط‌ها» (و) یا «دست‌کم یک شرط» (یا)؛ radiogroup.", css: [".k-filter__head"], measure: ["gap"] },
      { name: "شرط", sel: ".k-filter__rule:first-child .k-filter__controls", pin: { side: "top", at: 0.6 }, desc: "group با نام «شرط ۱»: فیلد، عملگر و مقدار.", css: [".k-filter__controls"], measure: ["gap"] },
      { name: "پیوند", sel: ".k-filter__rule:nth-child(2) .k-filter__join", pin: { side: "bottom", at: 0.2 }, desc: "«و» یا «یا» بین شرط‌ها؛ برای صفحه‌خوان پنهان است چون ترکیب در خلاصه می‌آید.", css: [".k-filter__join"], measure: ["font-size", "color"] },
      { name: "گروه تودرتو", sel: ".k-filter__group[data-depth='1']", pin: { side: "bottom", at: 0.5 }, desc: "گروه با حاشیه و تورفتگی؛ ترکیب جدا.", css: [".k-filter__group"], measure: ["padding-inline", "radius", "border", "bg"] },
      { name: "خلاصه", sel: ".k-filter__summary", pin: { side: "bottom", at: 0.8 }, desc: "جملهٔ فارسی فیلتر؛ با aria-describedby به سازنده وصل است.", css: [".k-filter__summary"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "empty", label: "خالی", desc: "«هنوز شرطی نیست» و دکمهٔ افزودن." },
      { key: "rules", label: "دو شرط", desc: "«وضعیت = فعال و مبلغ > ۱۰ میلیون»." },
      { key: "groups", label: "گروه تودرتو", desc: "بازهٔ تاریخ شمسی و گروه «یا»." },
      FOCUS,
    ],
    motion: [
      { key: "add", label: "افزودن شرط", desc: "«افزودن شرط» ردیف تازه می‌سازد و فوکوس به فیلدش می‌رود؛ با هر تغییر خلاصه به‌روز می‌شود.", steps: [["wait", 300], ["move", ".k-filter__actions .k-btn"], ["wait", 300], ["click", ".k-filter__actions .k-btn"], ["wait", 800]] },
    ],
    a11y: {
      role: "group برای سازنده، هر گروه و هر شرط؛ کنترل‌های بومی",
      keyboard: [["Tab", "حرکت بین فیلد، عملگر، مقدار و دکمه‌ها"], ["↓ ↑", "در فهرست فیلد و عملگر"], ["Space / Enter", "تراشه‌های «یکی از» و دکمه‌ها"], ["← →", "جابه‌جایی «و» و «یا»"]],
      sr: ["هر شرط نام «شرط ۲» دارد و دکمهٔ حذفش «حذف شرط ۲».", "افزودن و حذف با aria-live اعلام می‌شود و فوکوس به جای منطقی می‌رود.", "خلاصهٔ فارسی کل فیلتر توضیح سازنده است."],
      target: ".k-filter__field select",
    },
  },
  "/docs/components/splitter/": {
    parts: [
      { name: "پنل اول", sel: ".k-splitter__pane:first-child", pin: { side: "top", at: 0.5 }, desc: "در RTL سمت راست؛ اندازه با درصد.", css: [".k-splitter__pane"], measure: [] },
      { name: "دستگیره", sel: ".k-splitter__handle", pin: { side: "top" }, desc: "role=separator فوکوس‌پذیر با aria-valuenow؛ کشیدن یا کیبورد.", css: [".k-splitter__handle"], measure: ["width", "bg", "motion"] },
      { name: "پنل دوم", sel: ".k-splitter__pane:last-child", pin: { side: "bottom", at: 0.5 }, desc: "بقیهٔ فضا.", css: [".k-splitter__pane"], measure: [] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "۴۰ به ۶۰." },
      FOCUS,
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "فلش‌ها ۵٪ جابه‌جا می‌کنند (در RTL ← پنل اول را بزرگ می‌کند)، Home و End به کمینه و بیشینه.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 300], ["key", "ArrowLeft"], ["wait", 300], ["key", "ArrowLeft"], ["wait", 500], ["key", "Home"], ["wait", 600], ["key", "End"], ["wait", 700]] },
    ],
    a11y: {
      role: "separator فوکوس‌پذیر (الگوی Window Splitter در APG)",
      keyboard: [["← →", "۵٪ (در جهت صفحه)"], ["↑ ↓", "۵٪ در حالت عمودی"], ["Home / End", "کمینه و بیشینه"], ["Enter", "با collapsible: بستن و باز کردن پنل"]],
      sr: ["aria-valuetext اندازهٔ پنل اول را با ارقام فارسی می‌خواند («۴۰٪»).", "label برای دستگیره لازم است («تقسیم فهرست و پیش‌نمایش»)."],
      target: ".k-splitter__handle",
    },
  },
  "/docs/components/side-nav/": {
    parts: [
      { name: "عنوان بخش", sel: ".k-sidenav__label", pin: { side: "top", at: 0.8 }, desc: "اختیاری؛ گروه‌بندی موردها.", css: [".k-sidenav__label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "مورد فعال", sel: ".k-sidenav__item[aria-current]", pin: { side: "top", at: 0.3 }, desc: "aria-current=page و زمینهٔ برجسته.", css: [".k-sidenav__item"], measure: ["height", "padding-inline", "gap", "radius", "font-size", "bg", "color"], contrast: true },
      { name: "مورد", sel: ".k-sidenav__item:not([aria-current])", pin: { side: "bottom", at: 0.3 }, desc: "پیوند با آیکون اختیاری.", css: [".k-sidenav__item"], measure: ["color"], contrast: true },
      { name: "نشان", sel: ".k-badge", pin: { side: "bottom" }, desc: "اختیاری؛ badge (مثلاً Badge با تعداد).", css: [".k-badge"], measure: ["height"] },
    ],
    states: [
      { key: "default", label: "باز", desc: "آیکون و متن." },
      { key: "collapsed", label: "جمع‌شده", desc: "collapsed: فقط آیکون؛ نام هر مورد در aria-label و title." },
      HOVER,
      FOCUS,
    ],
    motion: [],
    a11y: {
      role: "navigation (aria-label پیش‌فرض «اصلی») با فهرست پیوندها",
      keyboard: [["Tab", "بین پیوندها"], ["Enter", "رفتن به صفحه"]],
      sr: ["صفحهٔ فعلی aria-current=page دارد.", "در حالت جمع‌شده نام هر مورد با aria-label خوانده می‌شود."],
      target: ".k-sidenav__item",
    },
  },
  "/docs/components/navbar/": {
    video: { width: 840, height: 220 },
    parts: [
      { name: "سربرگ", sel: ".k-navbar", pin: { side: "bottom", at: 0.05 }, desc: "<header>؛ sticky به‌طور پیش‌فرض.", css: [".k-navbar"], measure: ["height", "bg", "border"] },
      { name: "نشان تجاری", sel: ".k-navbar__brand", pin: { side: "top" }, desc: "پیوند به خانه.", css: [".k-navbar__brand"], measure: ["font-size", "font-weight"] },
      { name: "پیوند فعال", sel: ".k-navbar__nav .k-navbar__link[aria-current]", pin: { side: "top" }, desc: "aria-current=page؛ نشانگر زیرین (یا قرص در variant=\"pill\") با hover جابه‌جا می‌شود.", css: [".k-navbar__link"], measure: ["padding-inline", "font-size", "color"], contrast: true },
      { name: "پیوند", sel: ".k-navbar__nav .k-navbar__link:not([aria-current])", pin: { side: "bottom" }, desc: "زیر collapseBelow پنهان و در منوی کشویی.", css: [".k-navbar__link"], measure: ["color"], contrast: true },
      { name: "اقدام‌ها", sel: ".k-navbar__actions", pin: { side: "bottom", at: 0.5 }, desc: "دکمه‌ها؛ منوی موبایل این‌جاست.", css: [".k-navbar__actions"], measure: ["gap"] },
    ],
    states: [
      { key: "line", label: "خطی", desc: "پیش‌فرض." },
      { key: "pill", label: "قرصی", desc: "variant=\"pill\"." },
    ],
    motion: [
      { key: "hover", label: "جابه‌جایی نشانگر", desc: "نشانگر با منحنی فنری زیر پیوند زیر نشانگر می‌لغزد و بعد به پیوند فعال برمی‌گردد.", steps: [["wait", 300], ["move", ".k-navbar__nav .k-navbar__link:nth-of-type(2)"], ["wait", 500], ["move", ".k-navbar__nav .k-navbar__link:nth-of-type(3)"], ["wait", 500], ["move", ".k-navbar__brand"], ["wait", 800]] },
    ],
    a11y: {
      role: "banner (<header>) با navigation به نام «ناوبری اصلی»",
      keyboard: [["Tab", "بین پیوندها و اقدام‌ها"], ["Esc", "بستن منوی موبایل"]],
      sr: ["صفحهٔ فعلی aria-current=page دارد.", "دکمهٔ منوی موبایل aria-haspopup=dialog و aria-expanded دارد و منو یک کشوی مودال است."],
      target: ".k-navbar__nav .k-navbar__link",
    },
  },
  "/docs/components/password-strength/": {
    parts: [
      { name: "میله‌ها", sel: ".k-strength__bars", pin: { side: "top", at: 0.3 }, desc: "چهار سطح؛ رنگ با سطح. تزئینی (aria-hidden).", css: [".k-strength__bars"], measure: ["gap"] },
      { name: "برچسب", sel: ".k-strength__label", pin: { side: "top", at: 0.8 }, desc: "«قدرت رمز: متوسط»؛ aria-live مؤدبانه.", css: [".k-strength__label"], measure: ["font-size", "color"], contrast: true },
      { name: "قانون", sel: ".k-strength__rule", pin: { side: "bottom", at: 0.8 }, desc: "تیک یا ضربدر و متن؛ وضعیت برای صفحه‌خوان در متن پنهان.", css: [".k-strength__rule"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "weak", label: "ضعیف", desc: "یک قانون." },
      { key: "medium", label: "متوسط", desc: "دو قانون." },
      { key: "strong", label: "قوی", desc: "همهٔ قانون‌ها." },
      { key: "persian", label: "کیبورد فارسی", desc: "اگر رمز حروف فارسی دارد هشدار می‌دهد (احتمالاً زبان کیبورد اشتباه است)." },
    ],
    motion: [
      { key: "type", label: "نوشتن", desc: "میله‌ها و قانون‌ها با هر حرف به‌روز می‌شوند.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["type", "kashiUI2026!"], ["wait", 900]] },
    ],
    a11y: {
      role: "برچسب با aria-live=polite و فهرست قانون‌ها",
      keyboard: [],
      sr: ["سطح قدرت با هر تغییر مؤدبانه اعلام می‌شود.", "هر قانون «رعایت شده» یا «رعایت نشده» را هم می‌گوید؛ تیک و رنگ تنها نشانه نیستند."],
      target: ".k-strength__label",
    },
  },
  "/docs/components/context-menu/": {
    parts: [
      { name: "ناحیه", sel: ".k-context-area", pin: { side: "bottom", at: 0.1 }, desc: "aria-haspopup=menu و راهنمای پنهان برای صفحه‌خوان.", css: [".k-context-area"], measure: [] },
      { name: "منو", sel: ".k-menu--context", pin: { side: "top", at: 0.7 }, desc: "همان منوی DropdownMenu، کنار نشانگر.", css: [".k-menu"], measure: ["padding-block", "radius", "bg"] },
      { name: "گزینه", sel: ".k-menu__item", pin: { side: "bottom", at: 0.7 }, desc: "menuitem.", css: [".k-menu__item"], measure: ["height", "font-size"] },
    ],
    states: [{ key: "open", label: "باز", desc: "پس از راست‌کلیک." }],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "Shift+F10 یا کلید منو، منو را کنار ناحیهٔ فوکوس‌شده باز می‌کند.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "Shift+F10"], ["wait", 700], ["key", "ArrowDown"], ["wait", 500], ["key", "Escape"], ["wait", 700]] },
    ],
    a11y: {
      role: "menu روی ناحیه‌ای با aria-haspopup=menu",
      keyboard: [["Shift+F10 / کلید منو", "باز کردن"], ["↑ ↓", "حرکت بین گزینه‌ها"], ["Esc", "بستن"]],
      sr: ["ناحیه راهنمای پنهان دارد: «برای دیدن گزینه‌ها، دکمهٔ راست ماوس را بزنید، انگشت را روی آن نگه دارید یا Shift+F10 را بزنید».", "منوی راست‌کلیک را تنها راه یک کار نکنید؛ همان کار را جای دیگری هم بگذارید."],
      target: ".k-context-area",
    },
  },
  "/docs/components/file-upload/": {
    parts: [
      { name: "ناحیهٔ رها کردن", sel: ".k-dropzone", pin: { side: "bottom", at: 0.05 }, desc: "کشیدن و رها کردن؛ با کشیدن فایل رویش برجسته می‌شود.", css: [".k-dropzone"], measure: ["padding-block", "radius", "border", "bg"] },
      { name: "آیکون", sel: ".k-dropzone__icon", pin: { side: "top" }, desc: "تزئینی.", css: [".k-dropzone__icon"], measure: ["width", "color"] },
      { name: "انتخاب فایل", sel: ".k-dropzone__browse", pin: { side: "top", at: 0.3 }, desc: "دکمهٔ واقعی برای کیبورد و صفحه‌خوان.", css: [".k-dropzone__browse"], measure: ["font-weight", "color"], contrast: true },
    ],
    states: [{ key: "empty", label: "خالی", desc: "پیش از انتخاب." }],
    motion: [],
    a11y: {
      role: "دکمهٔ «انتخاب فایل» و <input type=\"file\"> پنهان",
      keyboard: [["Tab", "به «انتخاب فایل»"], ["Enter / Space", "باز کردن پنجرهٔ انتخاب"]],
      sr: ["افزودن، حذف و خطای هر فایل با aria-live مؤدبانه اعلام می‌شود.", "کشیدن و رها کردن تنها راه نیست."],
      target: ".k-dropzone__browse",
    },
  },
  "/docs/components/inline-edit/": {
    parts: [
      { name: "متن", sel: ".k-inline-edit__view", pin: { side: "bottom", at: 0.5 }, desc: "دکمه‌ای با برچسب «نام: سارا، ویرایش»؛ آیکون مداد با hover.", css: [".k-inline-edit__view"], measure: ["padding-inline", "radius", "font-size", "color"], contrast: true },
    ],
    states: [
      { key: "view", label: "نمایش", desc: "متن." },
      HOVER,
      FOCUS,
    ],
    motion: [
      { key: "edit", label: "ویرایش", desc: "کلیک فیلد را باز می‌کند؛ Enter ذخیره و Esc لغو.", steps: [["wait", 300], ["move", ".k-inline-edit__view"], ["click", ".k-inline-edit__view"], ["wait", 400], ["key", "ControlOrMeta+a"], ["type", "عطیه عبائیان"], ["wait", 300], ["key", "Enter"], ["wait", 900]] },
    ],
    a11y: {
      role: "button در حالت نمایش، textbox در حالت ویرایش",
      keyboard: [["Enter / Space", "شروع ویرایش"], ["Enter", "ذخیره"], ["Esc", "لغو و برگشت فوکوس"]],
      sr: ["برچسب دکمه نام و مقدار را با هم می‌گوید («نام: سارا، ویرایش»).", "خطای ذخیره با aria-invalid و aria-describedby به فیلد وصل است."],
      target: ".k-inline-edit__view",
    },
  },
  "/docs/components/search-suggest/": {
    parts: [
      { name: "جعبه", sel: ".k-search-suggest__box", pin: { side: "bottom", at: 0.05 }, desc: "form با role=search؛ آیکون ذره‌بین تزئینی.", css: [".k-search-suggest__box"], measure: ["height", "padding-inline", "radius", "border", "bg"] },
      { name: "ورودی", sel: ".k-search-suggest__input", pin: { side: "top", at: 0.5 }, desc: "type=search و role=combobox.", css: [".k-search-suggest__input"], measure: ["font-size"] },
    ],
    states: [
      { key: "empty", label: "خالی", desc: "placeholder." },
      FOCUS,
    ],
    motion: [
      { key: "type", label: "پیشنهاد", desc: "با نوشتن پیشنهادها می‌آیند؛ فلش‌ها حرکت و Esc بستن.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["type", "کف"], ["wait", 700], ["key", "ArrowDown"], ["wait", 400], ["key", "ArrowDown"], ["wait", 500], ["key", "Escape"], ["wait", 700]] },
    ],
    a11y: {
      role: "search (form) با combobox",
      keyboard: [["↓ ↑", "حرکت بین پیشنهادها"], ["Enter", "جستجو یا انتخاب"], ["Esc", "بستن پیشنهادها، و بار دوم پاک کردن"]],
      sr: ["پیشنهاد فعال با aria-activedescendant خوانده می‌شود."],
      target: ".k-search-suggest__box",
    },
  },
  "/docs/components/swatch-group/": {
    parts: [
      { name: "عنوان", sel: ".k-swatches__legend", pin: { side: "top", at: 0.8 }, desc: "<legend> در <fieldset>.", css: [".k-label"], measure: ["font-size", "color"], contrast: true },
      { name: "نمونهٔ رنگ", sel: ".k-swatch__color", pin: { side: "top" }, desc: "دایرهٔ رنگ؛ تیک برای انتخاب‌شده.", css: [".k-swatch__color"], measure: ["width", "radius", "border"] },
      { name: "نام رنگ", sel: ".k-swatch__label", pin: { side: "bottom" }, desc: "نام رنگ همیشه نوشته می‌شود، نه فقط رنگ.", css: [".k-swatch__label"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "یک رنگ انتخاب‌شده." },
      FOCUS,
    ],
    motion: [],
    a11y: {
      role: "fieldset با چک‌باکس‌های بومی پنهان (در single، گروه role=radiogroup دارد)",
      keyboard: [["Tab", "بین رنگ‌ها"], ["Space", "انتخاب و برداشتن"]],
      sr: ["نام رنگ خوانده می‌شود («سبز کاشی»)، نه کد رنگ."],
      target: ".k-swatch",
    },
  },
  "/docs/components/table/": {
    parts: [
      { name: "عنوان", sel: "caption", pin: { side: "top", at: 0.8 }, desc: "<caption>؛ نام ناحیه هم هست (aria-labelledby).", css: [".k-table__caption-title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "سرستون مرتب‌شدنی", sel: ".k-table__sort", pin: { side: "top" }, desc: "دکمه داخل th؛ aria-sort روی th.", css: [".k-table__sort"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "ستون عددی", sel: "td.k-table__num", pin: { side: "bottom" }, desc: "numeric: ارقام فارسی هم‌عرض و تراز انتها.", css: [".k-table__num"], measure: [] },
      { name: "سطر", sel: "tbody tr", pin: { side: "bottom", at: 0.8 }, desc: "hover برجسته؛ با selectable چک‌باکس در ابتدا.", css: [".k-table tbody tr", ".k-table td"], measure: ["height", "padding-inline", "border"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "با مرتب‌سازی و ستون عددی." },
      { key: "selectable", label: "انتخابی", desc: "selectable با «انتخاب همه» سه‌حالته." },
      { key: "empty", label: "خالی", desc: "empty به‌جای بدنه." },
    ],
    motion: [
      { key: "sort", label: "مرتب‌سازی", desc: "کلیک روی سرستون صعودی، بار دوم نزولی؛ aria-sort عوض می‌شود.", steps: [["wait", 300], ["move", ".k-table__sort"], ["click", ".k-table__sort"], ["wait", 700], ["click", ".k-table__sort"], ["wait", 900]] },
    ],
    a11y: {
      role: "table بومی داخل region فوکوس‌پذیر (برای اسکرول افقی با کیبورد)",
      keyboard: [["Tab", "به ناحیهٔ جدول (اسکرول با فلش‌ها)، دکمه‌های مرتب‌سازی و چک‌باکس‌ها"], ["Enter / Space", "مرتب‌سازی ستون"]],
      sr: ["سرستون‌ها scope=col دارند؛ جهت مرتب‌سازی با aria-sort خوانده می‌شود.", "ناحیه با عنوان جدول نام‌گذاری شده است."],
      target: ".k-table__sort",
    },
  },
  "/docs/components/gantt/": {
    video: { width: 720, height: 300 },
    parts: [
      { name: "سرستون شمسی", sel: ".k-gantt__head", pin: { side: "top", at: 0.5 }, desc: "ماه و روز شمسی، چسبیده به بالا؛ امروز با دایرهٔ برند و جمعه قرمز.", css: [".k-gantt__head", ".k-gantt__day"], measure: ["height", "bg"] },
      { name: "ستون نام کار", sel: ".k-gantt__name", pin: { side: "bottom", at: 0.8 }, desc: "rowheader چسبیده به شروع؛ نام و طول کار.", css: [".k-gantt__name", ".k-gantt__label"], measure: ["height", "padding-inline", "font-size", "font-weight", "color"], contrast: true },
      { name: "نوار کار", sel: ".k-gantt__bar", pin: { side: "top", at: 0.3 }, desc: "دکمه؛ زمینه رنگ کار ۲۲٪ و پیشرفت پررنگ. با کیبورد و ماوس جابه‌جا می‌شود.", css: [".k-gantt__bar", ".k-gantt__text"], measure: ["height", "radius", "font-size", "bg", "motion"] },
      { name: "وابستگی", sel: ".k-gantt__dep", pin: { side: "bottom" }, desc: "خط از پایان کار قبلی تا شروع این کار.", css: [".k-gantt__dep"], measure: ["border-color"] },
      { name: "خط امروز", sel: ".k-gantt__now", pin: { side: "bottom" }, desc: "خط برند روی روز جاری.", css: [".k-gantt__now"], measure: ["width", "bg"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "کارها با پیشرفت، وابستگی و نقطهٔ عطف." },
      { key: "readonly", label: "فقط‌خواندنی", desc: "بدون onTaskChange؛ دستگیرهٔ تغییر طول نیست." },
      { ...FOCUS, desc: "حلقهٔ فوکوس روی نوار؛ کلیدهای جهت جابه‌جا می‌کنند." },
    ],
    motion: [
      { key: "keyboard", label: "جابه‌جایی با کیبورد", desc: "Tab به نوار، ← یک روز جلو (در RTL)، Shift + ← طول بیشتر؛ تاریخ تازه اعلام می‌شود.", steps: [["wait", 400], ["key", "Tab"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 500], ["key", "ArrowLeft"], ["wait", 500], ["key", "Shift+ArrowLeft"], ["wait", 900]] },
    ],
    a11y: {
      role: "role=table؛ هر کار یک row با rowheader و نوار دکمه",
      keyboard: [["Tab", "بین نوارها"], ["← →", "جابه‌جایی یک روز (در RTL چپ یعنی بعد)"], ["Shift + ← →", "تغییر روز پایان"]],
      sr: ["نام هر نوار متن کامل است: نام، از تا، درصد پیشرفت و وابستگی.", "بعد از هر جابه‌جایی تاریخ تازه با aria-live اعلام می‌شود و فوکوس روی همان نوار می‌ماند."],
      target: ".k-gantt__bar",
    },
  },
  "/docs/components/signature-pad/": {
    parts: [
      { name: "حالت‌ها", sel: ".k-signature__modes", pin: { side: "top", at: 0.5 }, desc: "radiogroup «رسم امضا» و «تایپ امضا».", css: [".k-signature__modes", ".k-signature__mode"], measure: ["padding-inline", "radius", "font-size", "bg"] },
      { name: "کادر", sel: ".k-signature__pad", pin: { side: "bottom", at: 0.15 }, desc: "حاشیهٔ خط‌چین تا امضا؛ ارتفاع از --k-signature-height.", css: [".k-signature__pad"], measure: ["height", "radius", "border", "border-color", "motion"] },
      { name: "خط امضا", sel: ".k-signature__line", pin: { side: "bottom", at: 0.85 }, desc: "خط و «×»؛ بعد از امضا کم‌رنگ می‌شود.", css: [".k-signature__line"], measure: ["color"] },
      { name: "ابزارها", sel: ".k-signature__tools", pin: { side: "top", at: 0.1 }, desc: "برگرداندن و پاک کردن؛ وقتی کاری ندارند غیرفعال‌اند.", css: [".k-signature__tool"], measure: ["height", "radius", "font-size"] },
      { name: "راهنما", sel: ".k-hint", pin: { side: "bottom" }, desc: "متن راهنما یا خطا زیر کادر.", css: [".k-hint"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "empty", label: "خالی", desc: "حاشیهٔ خط‌چین و راهنما." },
      { key: "typed", label: "تایپ امضا", desc: "نام با فونت نمایشی کاشی." },
      { key: "error", label: "خطا", desc: "حاشیهٔ قرمز و پیام زیر کادر." },
      { key: "disabled", label: "غیرفعال", desc: "بدون ابزار و حالت‌ها." },
    ],
    motion: [
      { key: "type", label: "تایپ امضا", desc: "انتخاب «تایپ امضا» و نوشتن نام؛ تصویر خروجی همان لحظه ساخته می‌شود.", steps: [["wait", 300], ["move", "[data-target]"], ["click", "[data-target]"], ["wait", 400], ["click", ".k-signature__typed-input"], ["type", "عطیه عبائیان"], ["wait", 900]] },
    ],
    a11y: {
      role: "canvas با role=img و نام «کادر امضا»؛ حالت تایپ یک فیلد متنی",
      keyboard: [["Tab", "به حالت‌ها، فیلد تایپ و ابزارها"], ["← →", "بین «رسم» و «تایپ»"]],
      sr: ["تا امضا خالی است «امضا خالی است» خوانده می‌شود.", "«امضا ثبت شد» و «امضا پاک شد» با aria-live اعلام می‌شوند."],
      target: ".k-signature__mode",
    },
  },
  "/docs/components/image-cropper/": {
    parts: [
      { name: "صحنه", sel: ".k-cropper__stage", pin: { side: "top", at: 0.1 }, desc: "فوکوس‌پذیر؛ کشیدن، چرخ ماوس، دو انگشت و کیبورد. ارتفاع از --k-cropper-height.", css: [".k-cropper__stage"], measure: ["height", "radius"] },
      { name: "کادر برش", sel: ".k-cropper__frame", pin: { side: "bottom", at: 0.5 }, desc: "ثابت وسط؛ بیرونش ۵۵٪ تیره. خطوط یک‌سوم فقط هنگام کشیدن.", css: [".k-cropper__frame"], measure: ["border", "motion"] },
      { name: "بزرگ‌نمایی", sel: ".k-cropper__zoom", pin: { side: "bottom", at: 0.5 }, desc: "input range با درصد برای صفحه‌خوان.", css: [".k-cropper__zoom"], measure: ["height"] },
      { name: "دکمه‌ها", sel: ".k-cropper__btn", pin: { side: "top" }, desc: "−، + و چرخش ۹۰ درجه.", css: [".k-cropper__btn"], measure: ["width", "height", "radius", "border"] },
    ],
    states: [
      { key: "circle", label: "دایره", desc: "عکس پروفایل." },
      { key: "wide", label: "۱۶:۹", desc: "کاور و سربرگ." },
      { ...FOCUS, desc: "حلقهٔ فوکوس دور صحنه؛ کلیدها کار می‌کنند." },
    ],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "Tab به صحنه، + بزرگ‌نمایی، کلیدهای جهت جابه‌جایی و ۰ بازنشانی.", steps: [["wait", 300], ["key", "Tab"], ["wait", 300], ["key", "+"], ["wait", 250], ["key", "+"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 250], ["key", "ArrowLeft"], ["wait", 250], ["key", "ArrowUp"], ["wait", 500], ["key", "0"], ["wait", 800]] },
    ],
    a11y: {
      role: "role=application با aria-roledescription «برش تصویر»؛ اسلایدر range بومی",
      keyboard: [["← → ↑ ↓", "جابه‌جایی (با Shift بیشتر)"], ["+ / −", "بزرگ و کوچک کردن"], ["0", "بازنشانی"]],
      sr: ["جای کادر و درصد بزرگ‌نمایی با aria-live اعلام می‌شود.", "دکمه‌های −، + و چرخش نام دارند و در حد بزرگ‌نمایی غیرفعال می‌شوند."],
      target: ".k-cropper__btn",
    },
  },
  "/docs/components/virtual-list/": {
    parts: [
      { name: "ظرف", sel: ".k-vlist", pin: { side: "top", at: 0.1 }, desc: "role=list فوکوس‌پذیر؛ ارتفاع از --k-vlist-height.", css: [".k-vlist"], measure: ["height", "radius", "border"] },
      { name: "مورد", sel: ".k-vlist__item", pin: { side: "bottom", at: 0.8 }, desc: "listitem با aria-posinset و aria-setsize؛ ارتفاع خودکار اندازه گرفته می‌شود.", css: [".k-vlist__item"], measure: ["height"] },
    ],
    states: [{ key: "default", label: "۱۰٬۰۰۰ مورد", desc: "فقط موردهای دیده‌شده ساخته شده‌اند." }],
    motion: [
      { key: "scroll", label: "اسکرول", desc: "Tab به فهرست و Page Down؛ موردهای تازه بی‌پرش ساخته می‌شوند.", steps: [["wait", 300], ["key", "Tab"], ["wait", 300], ["key", "PageDown"], ["wait", 400], ["key", "PageDown"], ["wait", 400], ["key", "End"], ["wait", 800]] },
    ],
    a11y: {
      role: "role=list با نام «فهرست n موردی»؛ هر مورد listitem",
      keyboard: [["Tab", "به فهرست"], ["↑ ↓ / Page Up / Page Down / Home / End", "اسکرول"]],
      sr: ["aria-posinset و aria-setsize جای واقعی هر مورد را در کل فهرست می‌گویند.", "جستجوی مرورگر موردهای ساخته‌نشده را نمی‌بیند؛ فیلد جستجو بگذارید."],
      target: ".k-vlist",
    },
  },
  "/docs/components/infinite-scroll/": {
    parts: [
      { name: "فهرست", sel: ".k-infinite__items", pin: { side: "top", at: 0.1 }, desc: "role=feed با aria-busy هنگام بارگذاری.", css: [".k-infinite__items"], measure: ["gap"] },
      { name: "اسکلت", sel: ".k-infinite__loader", pin: { side: "bottom", at: 0.5 }, desc: "سه اسکلت کم‌رنگ‌شونده.", css: [".k-infinite__sk"], measure: ["height", "radius"] },
      { name: "خطا", sel: ".k-infinite__error", pin: { side: "bottom", at: 0.3 }, desc: "role=alert با «تلاش دوباره».", css: [".k-infinite__error"], measure: ["padding-inline", "radius", "font-size", "color", "bg"], contrast: true },
    ],
    states: [
      { key: "loading", label: "در حال بارگذاری", desc: "اسکلت و aria-busy." },
      { key: "error", label: "خطا", desc: "پیام و «تلاش دوباره»." },
      { key: "end", label: "پایان", desc: "پیام پایان فهرست." },
      { key: "button", label: "دکمه", desc: "mode=\"button\" به‌جای بارگذاری خودکار." },
    ],
    motion: [],
    a11y: {
      role: "role=feed (یا list) با نام؛ aria-busy هنگام بارگذاری",
      keyboard: [["Tab", "به «نمایش بیشتر» یا «تلاش دوباره»"]],
      sr: ["«در حال بارگذاری موارد بیشتر» و «n مورد دیگر بارگذاری شد» اعلام می‌شوند؛ فوکوس جابه‌جا نمی‌شود.", "خطا role=alert دارد."],
      target: ".k-infinite__error .k-btn",
    },
  },
  "/docs/persian/invoice/": {
    parts: [
      { name: "سربرگ", sel: ".k-invoice__head", pin: { side: "top", at: 0.8 }, desc: "عنوان، شماره، تاریخ شمسی و شمارهٔ مالیاتی؛ خط زیرین پررنگ.", css: [".k-invoice__head", ".k-invoice__title"], measure: ["padding-block", "font-size", "font-weight"] },
      { name: "طرفین", sel: ".k-invoice__party", pin: { side: "top", at: 0.5 }, desc: "فروشنده و خریدار با کد اقتصادی و شناسهٔ ملی.", css: [".k-invoice__party"], measure: ["padding-inline", "radius", "bg"] },
      { name: "جدول ردیف‌ها", sel: ".k-invoice__table", pin: { side: "bottom", at: 0.3 }, desc: "جدول واقعی؛ عددها هم‌عرض و تراز انتها.", css: [".k-invoice__table th", ".k-invoice__table td"], measure: ["font-size", "padding-inline"] },
      { name: "جمع و مبلغ به حروف", sel: ".k-invoice__summary", pin: { side: "bottom", at: 0.1 }, desc: "مالیات بر ارزش افزوده و مبلغ قابل پرداخت به عدد و به حروف.", css: [".k-invoice__words"], measure: ["font-size", "color", "bg"], contrast: true },
      { name: "امضا", sel: ".k-invoice__signs", pin: { side: "bottom", at: 0.5 }, desc: "جای مهر و امضای دو طرف.", css: [".k-invoice__sign"], measure: ["height", "border"] },
    ],
    states: [
      { key: "official", label: "صورتحساب رسمی", desc: "با شمارهٔ مالیاتی و امضا." },
      { key: "proforma", label: "پیش‌فاکتور", desc: "با تاریخ اعتبار، بدون امضا." },
    ],
    motion: [],
    a11y: {
      role: "article با عنوان؛ مشخصات با dl و ردیف‌ها با table بومی",
      keyboard: [["Tab", "به دکمهٔ «چاپ یا ذخیرهٔ PDF»"]],
      sr: ["مبلغ به حروف کنار عدد است و هر دو خوانده می‌شوند.", "در چاپ دکمه پنهان و رنگ‌ها سیاه و سفید می‌شوند."],
      target: ".k-invoice__print",
    },
  },
  "/docs/components/code-block/": {
    parts: [
      { name: "سربرگ", sel: ".k-code__head", pin: { side: "top", at: 0.5 }, desc: "زبان و ابزارها.", css: [".k-code__head"], measure: ["height", "padding-inline", "bg"] },
      { name: "زبان", sel: ".k-code__lang", pin: { side: "top" }, desc: "چپ‌به‌راست.", css: [".k-code__lang"], measure: ["font-size", "color"], contrast: true },
      { name: "دکمه‌ها", sel: ".k-code__tools", pin: { side: "bottom" }, desc: "شکستن خط‌های بلند (aria-pressed) و کپی با اعلام «کپی شد».", css: [".k-code__btn"], measure: ["height"] },
      { name: "کد", sel: ".k-code__pre", pin: { side: "bottom", at: 0.7 }, desc: "<pre dir=\"ltr\"> فوکوس‌پذیر برای اسکرول با کیبورد.", css: [".k-code__pre"], measure: ["padding-inline", "font-size", "line-height", "bg"] },
    ],
    states: [{ key: "default", label: "پیش‌فرض", desc: "با شمارهٔ خط." }],
    motion: [],
    a11y: {
      role: "figure با figcaption؛ pre فوکوس‌پذیر با aria-label «کد bash»",
      keyboard: [["Tab", "به ابزارها و ناحیهٔ کد"], ["← →", "اسکرول افقی کد"]],
      sr: ["نتیجهٔ کپی مؤدبانه اعلام می‌شود.", "کد همیشه چپ‌به‌راست است، حتی در صفحهٔ RTL."],
      target: ".k-code__btn",
    },
  },
  "/docs/components/qr-code/": {
    parts: [
      { name: "کد", sel: ".k-qr", pin: { side: "bottom", at: 0.2 }, desc: "SVG تولیدشده در مرورگر، بدون درخواست شبکه.", css: [".k-qr"], measure: ["width", "height", "radius"] },
    ],
    states: [{ key: "default", label: "پیش‌فرض", desc: "گوشه‌های گرد." }, { key: "logo", label: "با نشان", desc: "logo وسط کد؛ سطح تصحیح خطا بالا می‌رود." }],
    motion: [],
    a11y: {
      role: "img با aria-label",
      keyboard: [],
      sr: ["برچسب پیش‌فرض نشانی را می‌خواند؛ بهتر است کار آن را بگویید («پرداخت سفارش ۱۲۴۵»).", "پیوند متنی همان نشانی را هم کنار کد بگذارید."],
      target: ".k-qr",
    },
  },
  "/docs/components/chat/": {
    parts: [
      { name: "پیام کاربر", sel: ".k-msg[data-from=user] .k-msg__bubble", pin: { side: "top", at: 0.5 }, desc: "سمت ابتدا (راست در RTL)، زمینهٔ برند.", css: [".k-msg__bubble"], measure: ["padding-inline", "radius", "font-size", "bg", "color"], contrast: true },
      { name: "پیام دستیار", sel: ".k-msg[data-from=assistant] .k-msg__bubble", pin: { side: "bottom", at: 0.5 }, desc: "dir=auto تا متن انگلیسی هم درست بنشیند.", css: [".k-msg__bubble"], measure: ["color"], contrast: true },
      { name: "اقدام‌ها", sel: ".k-msg__actions", pin: { side: "bottom" }, desc: "کپی، بازخورد و تلاش دوباره.", css: [".k-msg__actions"], measure: ["gap"] },
    ],
    states: [{ key: "thread", label: "گفتگو", desc: "پیام کاربر، دستیار و در حال نوشتن." }],
    motion: [],
    a11y: {
      role: "log با aria-live=polite؛ هر پیام نام فرستنده را برای صفحه‌خوان دارد",
      keyboard: [["Tab", "به اقدام‌های هر پیام"]],
      sr: ["پیام تازه مؤدبانه خوانده می‌شود («دستیار: …»).", "وضعیت ارسال (ارسال شد، خوانده شد) با role=img و برچسب خوانده می‌شود."],
      target: ".k-msg__actions button",
    },
  },
  "/docs/components/chat-composer/": {
    parts: [
      { name: "ظرف", sel: ".k-composer", pin: { side: "bottom", at: 0.05 }, desc: "کادر گرد با دکمهٔ ارسال.", css: [".k-composer"], measure: ["padding-inline", "radius", "border", "bg"] },
      { name: "متن", sel: ".k-composer__input", pin: { side: "top", at: 0.7 }, desc: "textarea با dir=auto که خودکار بلند می‌شود.", css: [".k-composer__input"], measure: ["font-size", "line-height"] },
      { name: "ارسال", sel: ".k-composer__send", pin: { side: "top" }, desc: "تا متن خالی است غیرفعال.", css: [".k-composer__send"], measure: ["width", "height", "radius", "bg"] },
    ],
    states: [{ key: "empty", label: "خالی", desc: "ارسال غیرفعال." }, FOCUS],
    motion: [
      { key: "send", label: "نوشتن و ارسال", desc: "Shift+Enter خط تازه و Enter ارسال؛ هنگام نوشتن فارسی با IME ارسال نمی‌شود.", steps: [["wait", 300], ["move", "textarea"], ["click", "textarea"], ["type", "سلام!"], ["key", "Shift+Enter"], ["type", "یک سؤال دارم."], ["wait", 500], ["key", "Enter"], ["wait", 800]] },
    ],
    a11y: {
      role: "textbox چندخطی با برچسب «پیام» و دکمهٔ «ارسال»",
      keyboard: [["Enter", "ارسال"], ["Shift+Enter", "خط تازه"]],
      sr: ["دکمهٔ ارسال تا متن خالی است disabled است."],
      target: ".k-composer__send",
    },
  },
  "/docs/components/notifications/": {
    parts: [
      { name: "سربرگ", sel: ".k-notif__head", pin: { side: "top", at: 0.5 }, desc: "عنوان و «همه خوانده شد».", css: [".k-notif__head"], measure: ["padding-inline"] },
      { name: "فیلتر", sel: ".k-notif__tabs", pin: { side: "top" }, desc: "همه یا خوانده‌نشده؛ دکمه‌های دوحالته.", css: [".k-notif__tab"], measure: ["font-size"] },
      { name: "اعلان خوانده‌نشده", sel: ".k-notif__item[data-unread]", pin: { side: "bottom", at: 0.3 }, desc: "data-unread با نقطهٔ برند.", css: [".k-notif__item"], measure: ["padding-inline", "gap"] },
    ],
    states: [{ key: "list", label: "فهرست", desc: "گروه‌بندی بر اساس روز." }],
    motion: [],
    a11y: {
      role: "فهرست اعلان‌ها با دکمه‌های فیلتر دوحالته (aria-pressed)",
      keyboard: [["Tab", "بین اعلان‌ها و دکمه‌ها"], ["Enter", "باز کردن اعلان"]],
      sr: ["وضعیت خوانده‌نشده در متن هم آمده، نه فقط نقطهٔ رنگی.", "زمان نسبی با <time datetime> است."],
      target: ".k-notif__tab",
    },
  },
  "/docs/components/streaming-text/": {
    parts: [
      { name: "متن", sel: ".k-stream", pin: { side: "bottom", at: 0.5 }, desc: "dir=auto؛ کلمه‌به‌کلمه با محوشدن نرم.", css: [".k-stream"], measure: ["font-size", "line-height", "color"], contrast: true },
    ],
    states: [{ key: "done", label: "پایان", desc: "متن کامل." }],
    motion: [
      { key: "stream", label: "نوشتن", desc: "کلمه‌ها با سرعت ثابت می‌آیند و نشانگر چشمک می‌زند؛ با «کاهش حرکت» متن یک‌جا نشان داده می‌شود.", steps: [["wait", 300], ["move", "[data-target]"], ["click", "[data-target]"], ["wait", 3000]] },
    ],
    a11y: {
      role: "پاراگراف با یک اعلام aria-live در پایان",
      keyboard: [],
      sr: ["صفحه‌خوان کلمه‌به‌کلمه نمی‌خواند؛ پایان نوشتن یک بار اعلام می‌شود و متن کامل قابل خواندن است."],
      target: ".k-stream",
    },
  },
  "/docs/components/color-picker/": {
    parts: [
      { name: "رنگ‌های پیشنهادی", sel: ".k-color__swatches", pin: { side: "top", at: 0.5 }, desc: "radiogroup با نام فارسی هر رنگ.", css: [".k-color__swatches"], measure: ["gap"] },
      { name: "نمونهٔ رنگ", sel: ".k-color__swatch", pin: { side: "top" }, desc: "رنگ تیک (سفید یا مشکی) خودکار برای کنتراست.", css: [".k-color__swatch"], measure: ["width", "radius"] },
    ],
    states: [{ key: "default", label: "پیش‌فرض", desc: "فیروزه‌ای انتخاب‌شده." }, FOCUS],
    motion: [],
    a11y: {
      role: "radiogroup رنگ‌های پیشنهادی و فیلد متنی کد رنگ",
      keyboard: [["فلش‌ها", "بین رنگ‌های پیشنهادی"], ["Tab", "به فیلد کد رنگ"]],
      sr: ["هر رنگ نام فارسی دارد («فیروزه‌ای»)، نه کد هگز."],
      target: ".k-color__swatch",
    },
  },
  "/docs/persian/date-picker/": {
    video: { width: 560, height: 520 },
    parts: [
      { name: "فیلد", sel: ".k-input", pin: { side: "top", at: 0.75 }, desc: "تاریخ شمسی را تایپی هم می‌پذیرد (۱۴۰۵/۸/۱۶ یا 1405-08-16).", css: [".k-input"], measure: ["height", "radius", "border"] },
      { name: "دکمهٔ تقویم", sel: ".k-datepicker__toggle", pin: { side: "top" }, desc: "برچسبش تاریخ فعلی را هم می‌گوید.", css: [".k-datepicker__toggle"], measure: ["width", "height"] },
      { name: "سرماه", sel: ".k-calendar__header", pin: { side: "bottom", at: 0.5 }, desc: "ماه و سال شمسی و دکمه‌های ماه قبل و بعد.", css: [".k-calendar__header"], measure: ["font-size", "font-weight"] },
      { name: "روز", sel: "[aria-selected=false] .k-calendar__day:not([aria-disabled]):not([aria-current])", pin: { side: "bottom", at: 0.5 }, desc: "هفته از شنبه؛ جمعه و تعطیلات رسمی رنگ دیگر دارند.", css: [".k-calendar__day"], measure: ["width", "height", "radius", "font-size"] },
      { name: "روز انتخاب‌شده", sel: "[aria-selected=true] .k-calendar__day", pin: { side: "bottom" }, desc: "aria-selected روی خانهٔ جدول (gridcell) و زمینهٔ برند.", css: [".k-calendar__day"], measure: ["bg", "color"], contrast: true },
    ],
    states: [{ key: "closed", label: "بسته", desc: "مقدار شمسی با ارقام فارسی." }, FOCUS, { key: "error", label: "خطا", desc: "تاریخ نامعتبر یا بیرون از بازه." }],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "در تقویم، در RTL ← روز بعد و → روز قبل، ↑↓ هفته، PageUp/PageDown ماه و با Shift سال.", steps: [["wait", 300], ["move", ".k-datepicker__toggle"], ["click", ".k-datepicker__toggle"], ["wait", 700], ["key", "ArrowLeft"], ["wait", 300], ["key", "ArrowDown"], ["wait", 400], ["key", "PageDown"], ["wait", 600], ["key", "Enter"], ["wait", 900]] },
    ],
    a11y: {
      role: "فیلد متنی با دکمهٔ باز کردن تقویم (dialog) و grid روزها",
      keyboard: [["← → (در RTL جهت برعکس)", "روز قبل و بعد"], ["↑ ↓", "هفتهٔ قبل و بعد"], ["Home / End", "اول و آخر هفته"], ["PageUp / PageDown", "ماه قبل و بعد"], ["Shift + PageUp / PageDown", "سال قبل و بعد"], ["Enter", "انتخاب"], ["Esc", "بستن"]],
      sr: ["هر روز برچسب کامل شمسی دارد و برای تعطیلات «تعطیل» و نام مناسبت را هم می‌گوید؛ امروز aria-current=date دارد.", "تاریخ تایپی هم پذیرفته می‌شود؛ تقویم تنها راه نیست."],
      target: ".k-datepicker__toggle",
    },
  },
  "/docs/persian/time-picker/": {
    video: { width: 560, height: 520 },
    parts: [
      { name: "فیلد", sel: ".k-input", pin: { side: "bottom", at: 0.1 }, desc: "ساعت تایپی با ارقام فارسی یا لاتین؛ چپ‌به‌راست.", css: [".k-input"], measure: ["height", "radius"] },
      { name: "دکمهٔ ساعت", sel: ".k-datepicker__toggle", pin: { side: "top" }, desc: "صفحهٔ ساعت را باز می‌کند.", css: [".k-datepicker__toggle"], measure: ["width"] },
    ],
    states: [{ key: "value", label: "با مقدار", desc: "۱۴:۳۰." }, FOCUS],
    motion: [
      { key: "clock", label: "صفحهٔ ساعت", desc: "انتخاب ساعت و دقیقه روی صفحه؛ با فلش‌ها هم کار می‌کند.", steps: [["wait", 300], ["move", ".k-datepicker__toggle"], ["click", ".k-datepicker__toggle"], ["wait", 800], ["key", "ArrowUp"], ["wait", 300], ["key", "ArrowUp"], ["wait", 400], ["key", "Enter"], ["wait", 800]] },
    ],
    a11y: {
      role: "فیلد متنی با دکمهٔ باز کردن صفحهٔ ساعت",
      keyboard: [["↑ → / ↓ ←", "ساعت یا دقیقهٔ بعد و قبل"], ["Home / End", "کمترین و بیشترین"], ["Enter", "تأیید و رفتن به دقیقه"], ["Esc", "بستن"]],
      sr: ["دکمهٔ ساعت مقدار فعلی را در برچسب دارد («انتخاب ساعت از روی ساعت، ۱۴:۳۰»)."],
      target: ".k-datepicker__toggle",
    },
  },
  "/docs/persian/month-picker/": {
    parts: [
      { name: "سال", sel: ".k-monthpicker__year", pin: { side: "top" }, desc: "سال شمسی با aria-live.", css: [".k-monthpicker__year"], measure: ["font-size", "font-weight"] },
      { name: "ماه", sel: ".k-monthpicker__month:not([aria-pressed=true])", pin: { side: "bottom", at: 0.5 }, desc: "نام ماه‌های شمسی.", css: [".k-monthpicker__month"], measure: ["height", "radius", "font-size"] },
      { name: "ماه انتخاب‌شده", sel: ".k-monthpicker__month[aria-pressed=true]", pin: { side: "top" }, desc: "aria-pressed و زمینهٔ برند.", css: [".k-monthpicker__month"], measure: ["bg", "color"], contrast: true },
    ],
    states: [{ key: "default", label: "پیش‌فرض", desc: "آبان ۱۴۰۵." }, FOCUS],
    motion: [],
    a11y: {
      role: "group با دکمه‌های دوحالتهٔ ماه",
      keyboard: [["فلش‌ها", "ماه قبل و بعد"], ["PageUp / PageDown", "سال قبل و بعد"], ["Home / End", "فروردین و اسفند"], ["Enter / Space", "انتخاب"]],
      sr: ["سال تازه با aria-live خوانده می‌شود."],
      target: ".k-monthpicker__month",
    },
  },
  "/docs/persian/otp/": {
    parts: [
      { name: "خانه", sel: ".k-otp__slot", pin: { side: "top" }, desc: "نمایشی (aria-hidden)؛ ورودی واقعی یکی است.", css: [".k-otp__slot"], measure: ["width", "height", "radius", "border", "font-size"] },
      { name: "خانهٔ فعال", sel: ".k-otp__slot[data-active]", pin: { side: "bottom" }, desc: "حلقهٔ برند و نشانگر چشمک‌زن.", css: [".k-otp__slot"], measure: [] },
    ],
    states: [{ key: "empty", label: "خالی", desc: "پنج خانه." }, { key: "filled", label: "پر", desc: "ارقام فارسی." }, { key: "error", label: "خطا", desc: "کد اشتباه." }],
    motion: [
      { key: "type", label: "وارد کردن", desc: "یک ورودی واقعی؛ تایپ، چسباندن و پیشنهاد پیامک (autocomplete=one-time-code) همه کار می‌کنند.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["type", "48217"], ["wait", 900]] },
    ],
    a11y: {
      role: "یک textbox واقعی با autocomplete=\"one-time-code\"",
      keyboard: [["ارقام", "پر کردن خانه‌ها"], ["Backspace", "پاک کردن آخرین رقم"]],
      sr: ["صفحه‌خوان یک فیلد با برچسب می‌شنود، نه پنج فیلد جدا.", "ارقام فارسی و عربی خودکار به لاتین تبدیل می‌شوند."],
      target: ".k-otp",
    },
  },
  "/docs/persian/money/": {
    parts: [
      { name: "مبلغ", sel: ".k-money__amount", pin: { side: "top" }, desc: "ارقام فارسی با جداکنندهٔ هزارگان «٬».", css: [".k-money__amount"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "واحد", sel: ".k-money__unit", pin: { side: "bottom" }, desc: "تومان یا ریال.", css: [".k-money__unit"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [{ key: "sizes", label: "اندازه‌ها", desc: "sm، md و lg." }],
    motion: [],
    a11y: {
      role: "<data value> با مقدار ماشینی",
      keyboard: [],
      sr: ["صفحه‌خوان مبلغ را به حروف می‌خواند («یک میلیون و هشتصد و پنجاه هزار تومان»)، نه رقم‌به‌رقم.", "همان متن در title هم هست."],
      target: ".k-money",
    },
  },
  "/docs/persian/bank-card/": {
    parts: [
      { name: "کارت", sel: ".k-bankcard", pin: { side: "bottom", at: 0.1 }, desc: "رنگ و نام بانک خودکار از شش رقم اول.", css: [".k-bankcard"], measure: ["width", "radius"] },
      { name: "بانک", sel: ".k-bankcard__bank", pin: { side: "top", at: 0.7 }, desc: "نام و نشان بانک.", css: [".k-bankcard__bank"], measure: ["font-size"] },
      { name: "شماره", sel: ".k-bankcard__number", pin: { side: "top", at: 0.4 }, desc: "چهار گروه، چپ‌به‌راست.", css: [".k-bankcard__number"], measure: ["font-size"] },
      { name: "دارنده", sel: ".k-bankcard__holder", pin: { side: "bottom", at: 0.7 }, desc: "نام صاحب کارت.", css: [".k-bankcard__holder"], measure: ["font-size"] },
    ],
    states: [{ key: "banks", label: "بانک‌ها", desc: "رنگ هر بانک." }, { key: "iban", label: "با شبا", desc: "شمارهٔ شبا در یک خط، زیر شمارهٔ کارت." }, { key: "variants", label: "طرح‌ها", desc: "دو طرح از دوازده طرح variant." }],
    motion: [],
    a11y: {
      role: "figure با aria-label کامل («کارت بانک ملی، ۶۰۳۷ …»)",
      keyboard: [],
      sr: ["شماره یک بار و یک‌جا خوانده می‌شود.", "شبا، اگر باشد، با برچسب «شبا» پس از آن خوانده می‌شود."],
      target: ".k-bankcard",
    },
  },
  "/docs/persian/price-range/": {
    parts: [
      { name: "عنوان", sel: ".k-price-range__label", pin: { side: "top", at: 0.8 }, desc: "نام گروه.", css: [".k-label"], measure: ["font-size", "color"], contrast: true },
      { name: "فیلد «از»", sel: ".k-price-range__field", pin: { side: "bottom", at: 0.5 }, desc: "عدد با جداکننده و ارقام فارسی؛ «از» و «تومان» کنارش.", css: [".k-price-range__field"], measure: ["height", "radius", "border"] },
    ],
    states: [{ key: "default", label: "پیش‌فرض", desc: "۱ تا ۵ میلیون." }, FOCUS],
    motion: [],
    a11y: {
      role: "group با دو فیلد و یک اسلایدر دوتایی",
      keyboard: [["Tab", "از فیلد «از» به «تا» و دستگیره‌ها"], ["فلش‌ها", "روی دستگیره‌ها، یک گام"]],
      sr: ["هر فیلد برچسب کامل دارد («از قیمت»، «تا قیمت»)."],
      target: ".k-price-range__field",
    },
  },
  "/docs/persian/countdown/": {
    parts: [
      { name: "زمان", sel: ".k-countdown", pin: { side: "bottom", at: 0.5 }, desc: "role=timer؛ ارقام فارسی هم‌عرض تا متن نلرزد.", css: [".k-countdown"], measure: ["font-size", "font-weight", "color"], contrast: true },
    ],
    states: [{ key: "clock", label: "ساعتی", desc: "variant=\"clock\"." }, { key: "blocks", label: "خانه‌ای", desc: "variant=\"blocks\" با برچسب روز، ساعت، دقیقه." }],
    motion: [],
    a11y: {
      role: "timer با aria-label کامل",
      keyboard: [],
      sr: ["timer هر ثانیه اعلام نمی‌شود (aria-live خاموش)؛ برچسب زمان باقی‌مانده را با کلمه می‌گوید."],
      target: ".k-countdown",
    },
  },
  "/docs/persian/date-tile/": {
    parts: [
      { name: "کاشی تاریخ", sel: ".k-datetile", pin: { side: "bottom", at: 0.5 }, desc: "<time datetime>؛ روز، ماه و روز هفتهٔ شمسی.", css: [".k-datetile"], measure: ["width", "radius"] },
    ],
    states: [{ key: "sizes", label: "اندازه‌ها", desc: "sm، md و lg." }],
    motion: [],
    a11y: {
      role: "<time datetime> با تاریخ میلادی ماشینی",
      keyboard: [],
      sr: ["تاریخ کامل شمسی خوانده می‌شود."],
      target: "time",
    },
  },
  "/docs/persian/receipt/": {
    parts: [
      { name: "آیکون وضعیت", sel: ".k-receipt__icon", pin: { side: "top" }, desc: "موفق، ناموفق یا در انتظار.", css: [".k-receipt__icon"], measure: ["width", "color"] },
      { name: "عنوان", sel: ".k-receipt__title", pin: { side: "top", at: 0.8 }, desc: "h2؛ نام بخش رسید (aria-labelledby).", css: [".k-receipt__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "مبلغ", sel: ".k-receipt__amount", pin: { side: "bottom", at: 0.8 }, desc: "Money بزرگ با ارقام فارسی.", css: [".k-money", ".k-money--xl"], measure: ["font-size"] },
      { name: "مبلغ به حروف", sel: ".k-receipt__words", pin: { side: "bottom", at: 0.3 }, desc: "همان مبلغ با حروف، مثل رسید بانکی.", css: [".k-receipt__words"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [{ key: "success", label: "موفق", desc: "status=\"success\"." }, { key: "failed", label: "ناموفق", desc: "status=\"failed\"." }],
    motion: [],
    a11y: {
      role: "section با عنوان h2 (aria-labelledby)",
      keyboard: [["Tab", "به دکمه‌های کپی و اقدام‌ها"]],
      sr: ["مبلغ به حروف هم در متن هست.", "کد رهگیری چپ‌به‌راست و قابل کپی است."],
      target: ".k-receipt",
    },
  },
  "/docs/persian/business-hours/": {
    parts: [
      { name: "روز", sel: ".k-hours__day", pin: { side: "top", at: 0.9 }, desc: "سوییچ باز/بسته با نام روز شمسی، از شنبه.", css: [".k-hours__day"], measure: ["padding-block", "gap"] },
      { name: "سوییچ", sel: ".k-hours__toggle .k-switch", pin: { side: "top" }, desc: "Switch کوچک؛ role=switch.", css: [".k-switch"], measure: ["width", "height"] },
      { name: "بازهٔ ساعت", sel: ".k-hours__range", pin: { side: "bottom", at: 0.5 }, desc: "دو TimePicker: نوشتن یا انتخاب از صفحهٔ ساعت؛ با «+» بازهٔ دوم (مثلاً شیفت عصر).", css: [".k-hours__range"], measure: ["gap"] },
    ],
    states: [{ key: "week", label: "هفته", desc: "شنبه تا جمعه، جمعه بسته." }],
    motion: [],
    a11y: {
      role: "fieldset با legend؛ هر بازه group با برچسب «بازهٔ ۱ شنبه»",
      keyboard: [["Tab", "روز به روز و بازه به بازه"], ["Space", "باز و بسته کردن روز"]],
      sr: ["هر فیلد ساعت برچسب کامل دارد (روز و شروع یا پایان)."],
      target: ".k-hours__toggle",
    },
  },
  "/docs/persian/appointment/": {
    parts: [
      { name: "روز", sel: ".k-appt__day[aria-checked=true]", pin: { side: "top" }, desc: "radio با برچسب کامل («چهارشنبه ۱۱ آذر ۱۴۰۵، ۸ نوبت خالی»).", css: [".k-appt__day"], measure: ["width", "height", "radius", "bg", "color"], contrast: true },
      { name: "روزها", sel: ".k-appt__days", pin: { side: "top", at: 0.1 }, desc: "radiogroup افقی، از امروز.", css: [".k-appt__days"], measure: ["gap"] },
      { name: "ساعت", sel: ".k-appt__time", pin: { side: "bottom", at: 0.5 }, desc: "radio؛ نوبت پر غیرفعال است.", css: [".k-appt__time"], measure: ["height", "radius", "font-size"] },
    ],
    states: [{ key: "default", label: "پیش‌فرض", desc: "روز و ساعت انتخاب‌شده." }, FOCUS],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "در RTL ← روز بعد؛ Home و End اول و آخر.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 400], ["key", "End"], ["wait", 700]] },
    ],
    a11y: {
      role: "group با دو radiogroup (روز و ساعت)",
      keyboard: [["← → ↑ ↓", "گزینهٔ قبلی و بعدی (در RTL ← بعدی)"], ["Home / End", "اولین و آخرین"], ["Tab", "از روزها به ساعت‌ها"]],
      sr: ["هر روز تعداد نوبت خالی را هم می‌گوید.", "فقط گزینهٔ انتخاب‌شده در ترتیب Tab است."],
      target: ".k-appt__day",
    },
  },
  "/docs/persian/address/": {
    parts: [
      { name: "عنوان", sel: ".k-address__legend", pin: { side: "top", at: 0.9 }, desc: "legend «نشانی».", css: [".k-address__legend"], measure: ["font-size", "font-weight"] },
      { name: "استان و شهر", sel: ".k-address__province", pin: { side: "top", at: 0.3 }, desc: "Combobox با جستجوی استان و شهر.", css: [".k-address__province"], measure: [] },
      { name: "فیلدها", sel: ".k-address__fields", pin: { side: "bottom", at: 0.5 }, desc: "خیابان، کوچه، پلاک، واحد و کد پستی با اعتبارسنجی.", css: [".k-address__fields"], measure: ["gap"] },
    ],
    states: [{ key: "empty", label: "خالی", desc: "فیلدهای لازم با ستاره." }],
    motion: [],
    a11y: {
      role: "fieldset با legend؛ فیلدهای جدا با برچسب و autocomplete",
      keyboard: [["Tab", "فیلد به فیلد"]],
      sr: ["فیلدهای لازم aria-required دارند و ستاره تزئینی است."],
      target: ".k-address__province .k-input",
    },
  },
  "/docs/persian/activity-heatmap/": {
    parts: [
      { name: "ماه‌ها", sel: ".k-heatmap__months", pin: { side: "top", at: 0.5 }, desc: "ماه‌های شمسی.", css: [".k-heatmap__months"], measure: ["font-size", "color"] },
      { name: "خانهٔ روز", sel: ".k-heatmap__body .k-heatmap__cell", pin: { side: "bottom", at: 0.5 }, desc: "پنج سطح رنگ؛ هفته از شنبه.", css: [".k-heatmap__cell"], measure: ["width", "radius"] },
      { name: "راهنما", sel: ".k-heatmap__scale", pin: { side: "bottom" }, desc: "کمتر ← بیشتر.", css: [".k-heatmap__scale"], measure: ["font-size"] },
    ],
    states: [{ key: "year", label: "یک سال", desc: "۱۴۰۵." }],
    motion: [],
    a11y: {
      role: "region فوکوس‌پذیر (اسکرول افقی) با یک img که جمع فعالیت را می‌گوید",
      keyboard: [["Tab", "به ناحیه"], ["← →", "اسکرول افقی"]],
      sr: ["صفحه‌خوان فقط جمع سال را می‌شنود («فعالیت در سال ۱۴۰۵: ۲۳۰ فعالیت»)، نه هر روز را؛ اگر جزئیات روزها مهم است، جدول یا خلاصهٔ متنی کنارش بگذارید."],
      target: ".k-heatmap__scroll",
    },
  },
  "/docs/persian/date-range/": {
    parts: [
      { name: "دکمه", sel: ".k-daterange__trigger", pin: { side: "bottom", at: 0.1 }, desc: "بازهٔ انتخاب‌شده یا «انتخاب بازهٔ تاریخ».", css: [".k-select__control"], measure: ["height", "radius", "border"] },
    ],
    states: [{ key: "empty", label: "خالی", desc: "بدون بازه." }, { key: "value", label: "با بازه", desc: "از و تا." }, FOCUS],
    motion: [],
    a11y: {
      role: "دکمه با aria-haspopup=dialog؛ دو تقویم با grid",
      keyboard: [["Enter / Space", "باز کردن"], ["فلش‌ها", "مثل تقویم DatePicker"], ["Esc", "بستن"]],
      sr: ["هر روز برچسب کامل شمسی دارد و روزهای داخل بازه علامت دارند."],
      target: ".k-daterange__trigger",
    },
  },
  "/docs/persian/province/": {
    parts: [
      { name: "فیلد", sel: ".k-input", pin: { side: "bottom", at: 0.1 }, desc: "Combobox با ۳۱ استان و شهرهایشان؛ «ك/ي» عربی را هم پیدا می‌کند.", css: [".k-input"], measure: ["height", "radius"] },
    ],
    states: [{ key: "empty", label: "خالی", desc: "جستجوی استان یا شهر." }, FOCUS],
    motion: [
      { key: "search", label: "جستجو", desc: "با نوشتن بخشی از نام شهر، استانش هم پیدا می‌شود.", steps: [["wait", 300], ["move", "input"], ["click", "input"], ["type", "کاش"], ["wait", 800], ["key", "ArrowDown"], ["wait", 400], ["key", "Enter"], ["wait", 800]] },
    ],
    a11y: {
      role: "combobox با listbox",
      keyboard: [["↓ ↑", "حرکت بین گزینه‌ها"], ["Enter", "انتخاب"], ["Esc", "بستن"]],
      sr: ["تعداد نتیجه با aria-live اعلام می‌شود."],
      target: ".k-input",
    },
  },
  "/docs/persian/input/": {
    parts: [
      { name: "فیلد", sel: ".k-input", pin: { side: "bottom", at: 0.1 }, desc: "inputMode عددی و dir=ltr برای عددها؛ ارقام فارسی و عربی خودکار پذیرفته می‌شوند.", css: [".k-input"], measure: ["height", "radius"] },
      { name: "مقدار", sel: ".k-input__control", pin: { side: "top", at: 0.5 }, desc: "قالب‌بندی هنگام نوشتن (فاصله در کارت و شبا، جداکننده در مبلغ).", css: [".k-input__control"], measure: ["font-size"] },
    ],
    states: [{ key: "national", label: "کد ملی", desc: "رقم کنترل بررسی می‌شود." }, { key: "error", label: "کد ملی نامعتبر", desc: "پیام خطا پس از ترک فیلد." }, { key: "mobile", label: "موبایل", desc: "اپراتور تشخیص داده می‌شود." }],
    motion: [],
    a11y: {
      role: "textbox با inputMode مناسب",
      keyboard: [],
      sr: ["خطای اعتبارسنجی با aria-invalid و aria-describedby به فیلد وصل است.", "فیلدهای عددی چپ‌به‌راست‌اند تا ترتیب ارقام درست خوانده شود."],
      target: ".k-input",
    },
  },
  "/docs/persian/text-fix/": {
    parts: [
      { name: "فیلد", sel: ".k-input", pin: { side: "bottom", at: 0.1 }, desc: "متن انگلیسی‌ای که با کیبورد اشتباه تایپ شده.", css: [".k-input"], measure: ["height"] },
      { name: "پیشنهاد", sel: ".k-kbfix", pin: { side: "bottom", at: 0.6 }, desc: "role=status: «منظورتان «سلام» بود؟».", css: [".k-kbfix"], measure: ["font-size", "color"], contrast: true },
      { name: "دکمهٔ اصلاح", sel: ".k-kbfix__btn", pin: { side: "top" }, desc: "متن درست را جایگزین می‌کند.", css: [".k-kbfix__btn"], measure: ["font-weight", "color"], contrast: true },
    ],
    states: [{ key: "suggest", label: "پیشنهاد", desc: "«sghl» ← «سلام»." }],
    motion: [],
    a11y: {
      role: "textbox با پیام role=status",
      keyboard: [["Tab", "به دکمهٔ اصلاح"], ["Enter", "جایگزینی"]],
      sr: ["پیشنهاد مؤدبانه اعلام می‌شود و فوکوس جابه‌جا نمی‌شود."],
      target: ".k-kbfix__btn",
    },
  },
  "/docs/persian/iran-map/": {
    parts: [
      { name: "استان", sel: ".k-iran-map__province", pin: { side: "top", at: 0.5 }, desc: "مسیر SVG؛ رنگ از داده یا انتخاب.", css: [".k-iran-map__province"], measure: [] },
      { name: "راهنما", sel: ".k-iran-map__legend", pin: { side: "bottom", at: 0.5 }, desc: "مقیاس رنگ با کمینه و بیشینه.", css: [".k-iran-map__legend"], measure: ["font-size"] },
    ],
    states: [{ key: "data", label: "داده", desc: "رنگ هر استان از مقدار." }],
    motion: [],
    a11y: {
      role: "img با برچسب (یا radiogroup/group با selectable)",
      keyboard: [["Tab", "به نقشه (یک استان در ترتیب Tab)"], ["فلش‌ها", "استان قبلی و بعدی"], ["Home / End", "اولین و آخرین"], ["Enter / Space", "انتخاب در حالت selectable"]],
      sr: ["در حالت انتخابی هر استان radio یا checkbox با نام و مقدار است.", "با data، یک جدول پنهان برای صفحه‌خوان مقدار هر استان را می‌گوید و برچسب نقشه به آن اشاره می‌کند."],
      target: ".k-iran-map",
    },
  },
  "/docs/components/bottom-sheet/": {
    viewport: { width: 420, height: 620 },
    parts: [
      { name: "برگه", sel: ".k-sheet", pin: { side: "top", at: 0.1 }, desc: "<dialog> مودال چسبیده به پایین؛ گوشه‌های بالا گرد.", css: [".k-dialog", ".k-sheet"], measure: ["radius", "bg", "motion"] },
      { name: "دستگیره", sel: ".k-sheet__handle", pin: { side: "top" }, desc: "کشیدن برای تغییر ارتفاع یا بستن؛ تزئینی برای صفحه‌خوان.", css: [".k-sheet__handle"], measure: ["width", "height", "radius"] },
      { name: "عنوان", sel: ".k-dialog__title", pin: { side: "bottom", at: 0.7 }, desc: "aria-labelledby برگه.", css: [".k-dialog__title"], measure: ["font-size", "font-weight"] },
      { name: "بدنه", sel: ".k-sheet__body", pin: { side: "bottom", at: 0.3 }, desc: "اسکرول جدا.", css: [".k-dialog__body"], measure: ["padding-inline"] },
    ],
    states: [{ key: "open", label: "باز", desc: "ارتفاع خودکار." }],
    motion: [
      { key: "open", label: "باز و بسته شدن", desc: "از پایین می‌لغزد؛ Esc یا کلیک بیرون می‌بندد.", steps: [["wait", 300], ["move", "button"], ["click", "button"], ["wait", 1200], ["key", "Escape"], ["wait", 900]] },
    ],
    a11y: {
      role: "dialog مودال (<dialog> با showModal)",
      keyboard: [["Tab", "چرخش فوکوس داخل برگه"], ["Esc", "بستن و برگشت فوکوس"]],
      sr: ["کشیدن تنها راه نیست: Esc، دکمهٔ بستن و کلیک بیرون هم کار می‌کنند.", "عنوان با aria-labelledby خوانده می‌شود."],
      target: ".k-sheet",
    },
  },
  "/docs/components/carousel/": {
    parts: [
      { name: "اسلاید", sel: ".k-carousel__slide", pin: { side: "top", at: 0.5 }, desc: "group با aria-roledescription «اسلاید» و برچسب «۱ از ۵».", css: [".k-carousel__slide"], measure: ["radius"] },
      { name: "دکمه‌های قبلی و بعدی", sel: ".k-carousel__nav", pin: { side: "bottom" }, desc: "در RTL جهت فلش‌ها برعکس.", css: [".k-carousel__nav"], measure: ["width", "height", "radius"] },
      { name: "نقطه‌ها", sel: ".k-carousel__dots", pin: { side: "bottom", at: 0.5 }, desc: "رفتن مستقیم به یک اسلاید.", css: [".k-carousel__dots"], measure: ["gap"] },
    ],
    states: [{ key: "default", label: "پیش‌فرض", desc: "با نقطه‌ها." }],
    motion: [
      { key: "keyboard", label: "کیبورد", desc: "فوکوس روی نوار و فلش‌ها (در RTL ← بعدی)؛ Home و End اول و آخر.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowLeft"], ["wait", 900], ["key", "ArrowLeft"], ["wait", 900], ["key", "Home"], ["wait", 900]] },
    ],
    a11y: {
      role: "section با aria-roledescription «اسلایدر»",
      keyboard: [["← →", "اسلاید قبلی و بعدی (در RTL جهت برعکس)"], ["Home / End", "اولین و آخرین"], ["Enter", "نمای بزرگ (با lightbox)"]],
      sr: ["اسلاید تازه مؤدبانه اعلام می‌شود، ولی هنگام پخش خودکار اعلام خاموش است.", "پخش خودکار دکمهٔ توقف دارد (WCAG 2.2.2) و با کاهش حرکت متوقف است."],
      target: ".k-carousel__nav",
    },
  },
  "/docs/components/charts/": {
    parts: [
      { name: "نمودار", sel: ".k-chart", pin: { side: "bottom", at: 0.05 }, desc: "SVG یا CSS با رنگ‌های --k-chart-1 تا ۸ (روشن و تیره).", css: [".k-chart"], measure: [] },
    ],
    states: [{ key: "bars", label: "ستونی", desc: "BarChart." }, { key: "line", label: "خطی", desc: "LineChart." }, { key: "pie", label: "دایره‌ای", desc: "PieChart حلقه‌ای." }, { key: "list", label: "فهرست میله‌ای", desc: "BarList." }],
    motion: [],
    a11y: {
      role: "figure با عنوان؛ جدول داده برای صفحه‌خوان",
      keyboard: [["Tab", "به نقطه‌ها و ستون‌ها برای دیدن مقدار"]],
      sr: ["هر نمودار یک جدول پنهان با همهٔ عددها برای صفحه‌خوان دارد.", "ستون‌ها و نقطه‌ها فوکوس‌پذیرند و با فوکوس مقدار را نشان می‌دهند؛ عددها با ارقام فارسی."],
      target: ".k-chart",
    },
  },
  "/docs/components/command-palette/": {
    viewport: { width: 760, height: 520 },
    parts: [
      { name: "پنجره", sel: ".k-command", pin: { side: "top", at: 0.1 }, desc: "dialog مودال با جستجو و فهرست.", css: [".k-command"], measure: ["width", "radius", "bg"] },
      { name: "فهرست", sel: ".k-command__list", pin: { side: "bottom", at: 0.5 }, desc: "گروه‌بندی‌شده؛ میان‌بر هر دستور کنارش.", css: [".k-command__list"], measure: [] },
    ],
    states: [{ key: "open", label: "باز", desc: "با Ctrl+K یا ⌘K." }],
    motion: [
      { key: "search", label: "جستجو و اجرا", desc: "Ctrl+K باز می‌کند، نوشتن فیلتر می‌کند و Enter اجرا.", steps: [["wait", 300], ["key", "ControlOrMeta+k"], ["wait", 700], ["type", "کار"], ["wait", 600], ["key", "ArrowDown"], ["wait", 400], ["key", "Escape"], ["wait", 700]] },
    ],
    a11y: {
      role: "dialog مودال با combobox و listbox",
      keyboard: [["Ctrl+K / ⌘K", "باز کردن"], ["↑ ↓", "حرکت بین گزینه‌ها"], ["Home / End", "اولین و آخرین"], ["Enter", "اجرا"], ["Esc", "بستن"]],
      sr: ["گزینهٔ فعال با aria-activedescendant خوانده می‌شود و فوکوس در جستجو می‌ماند."],
      target: ".k-command",
    },
  },
  "/docs/components/form/": {
    parts: [
      { name: "فیلد", sel: ".k-field", pin: { side: "top", at: 0.9 }, desc: "useForm مقدار، خطا و touched هر فیلد را نگه می‌دارد.", css: [".k-field"], measure: ["gap"] },
      { name: "پیام خطا", sel: ".k-hint--error", pin: { side: "bottom", at: 0.6 }, desc: "پیام فارسی قاعده (rules.nationalId و…)؛ پس از ترک فیلد یا ارسال.", css: [".k-hint", ".k-hint--error"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [{ key: "errors", label: "پس از ارسال", desc: "خطاها و فوکوس روی اولین فیلد نادرست." }],
    motion: [],
    a11y: {
      role: "form بومی؛ فیلدها با aria-invalid و aria-describedby",
      keyboard: [["Enter", "ارسال"]],
      sr: ["با ارسال ناموفق فوکوس به اولین فیلد نادرست می‌رود و پیامش خوانده می‌شود."],
      target: ".k-field .k-input",
    },
  },
  "/docs/components/gallery/": {
    parts: [
      { name: "شبکه", sel: ".k-gallery", pin: { side: "bottom", at: 0.05 }, desc: "ستون‌ها و فاصله از توکن.", css: [".k-gallery"], measure: ["gap"] },
      { name: "عکس", sel: ".k-gallery__item", pin: { side: "top", at: 0.5 }, desc: "دکمه؛ نمای بزرگ (Lightbox) را باز می‌کند.", css: [".k-gallery__item"], measure: ["radius"] },
    ],
    states: [{ key: "grid", label: "شبکه", desc: "سه ستون." }],
    motion: [],
    a11y: {
      role: "فهرست دکمه‌ها؛ Lightbox یک dialog مودال",
      keyboard: [["Enter", "باز کردن نمای بزرگ"], ["← →", "در نمای بزرگ، عکس قبلی و بعدی"], ["Esc", "بستن"]],
      sr: ["هر عکس دکمه‌ای با برچسب «باز کردن <متن جایگزین>» است و آخرین عکس تعداد عکس‌های پنهان را هم می‌گوید («+۳»)."],
      target: ".k-gallery__item",
    },
  },
  "/docs/components/kanban/": {
    video: { width: 860, height: 400 },
    parts: [
      { name: "ستون", sel: ".k-kanban__col", pin: { side: "top", at: 0.1 }, desc: "عنوان و تعداد کارت‌ها.", css: [".k-kanban__col"], measure: ["width", "padding-inline", "radius", "bg"] },
      { name: "کارت", sel: ".k-kanban__card", pin: { side: "bottom", at: 0.5 }, desc: "کشیدنی با ماوس و لمس، و با کیبورد.", css: [".k-kanban__card"], measure: ["padding-inline", "radius", "bg", "border"] },
      { name: "شمارنده", sel: ".k-kanban__count", pin: { side: "top" }, desc: "تعداد کارت‌ها با ارقام فارسی.", css: [".k-kanban__count"], measure: ["font-size"] },
    ],
    states: [{ key: "board", label: "تخته", desc: "سه ستون." }],
    motion: [
      { key: "keyboard", label: "جابه‌جایی با کیبورد", desc: "Space برمی‌دارد، فلش‌ها جابه‌جا می‌کنند (بین ستون‌ها هم)، Space دوباره می‌گذارد و Esc لغو می‌کند؛ هر حرکت اعلام می‌شود.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "Space"], ["wait", 500], ["key", "ArrowDown"], ["wait", 500], ["key", "ArrowLeft"], ["wait", 600], ["key", "Space"], ["wait", 900]] },
    ],
    a11y: {
      role: "ستون‌ها فهرست؛ کارت‌ها فوکوس‌پذیر با توضیح کشیدن",
      keyboard: [["Space / Enter", "برداشتن و گذاشتن کارت"], ["↑ ↓", "جابه‌جایی در ستون"], ["← →", "رفتن به ستون دیگر"], ["Esc", "لغو"]],
      sr: ["هر حرکت با aria-live فوری اعلام می‌شود («در ستون انجام‌شده، جای ۲ از ۳»)."],
      target: ".k-kanban__card",
    },
  },
  "/docs/components/rich-text/": {
    parts: [
      { name: "نوار ابزار", sel: ".k-rte__bar", pin: { side: "top", at: 0.5 }, desc: "role=toolbar؛ دکمه‌ها با aria-pressed.", css: [".k-rte__bar"], measure: ["gap", "padding-inline"] },
      { name: "ابزار", sel: ".k-rte__tool", pin: { side: "top" }, desc: "پررنگ، کج، فهرست، پیوند و…", css: [".k-rte__tool"], measure: ["width", "height", "radius"] },
      { name: "متن", sel: ".k-rte__area", pin: { side: "bottom", at: 0.5 }, desc: "contenteditable با dir=auto برای هر پاراگراف.", css: [".k-rte__area"], measure: ["padding-inline", "font-size", "line-height"] },
    ],
    states: [{ key: "default", label: "پیش‌فرض", desc: "با متن نمونه." }],
    motion: [],
    a11y: {
      role: "textbox چندخطی (contenteditable) با toolbar",
      keyboard: [["Ctrl+B / Ctrl+I", "پررنگ و کج"], ["Tab", "از نوار ابزار به متن"]],
      sr: ["دکمه‌های نوار ابزار وضعیت فعال را با aria-pressed می‌گویند."],
      target: ".k-rte__tool",
    },
  },
  "/docs/components/scheduler/": {
    parts: [
      { name: "سرستون روز", sel: ".k-sched__dayhead", pin: { side: "top", at: 0.5 }, desc: "روز هفته و تاریخ شمسی؛ هفته از شنبه.", css: [".k-sched__dayhead"], measure: ["font-size"] },
      { name: "رویداد", sel: ".k-sched__event", pin: { side: "bottom", at: 0.5 }, desc: "دکمه با عنوان و ساعت.", css: [".k-sched__event"], measure: ["radius", "padding-inline", "font-size"] },
      { name: "اکنون", sel: ".k-sched__now", pin: { side: "top", at: 0.3 }, desc: "خط زمان فعلی.", css: [".k-sched__now"], measure: [] },
    ],
    states: [{ key: "week", label: "هفته", desc: "نمای هفتگی." }],
    motion: [],
    a11y: {
      role: "ستون هر روز group با برچسب تاریخ؛ رویدادها و خانه‌های خالی دکمه",
      keyboard: [["Tab", "رویدادها و دکمه‌های ناوبری"], ["Enter", "باز کردن رویداد یا ساختن رویداد در خانه"]],
      sr: ["هر رویداد عنوان و ساعتش را می‌گوید و ستون روز برچسب کامل شمسی دارد؛ خط «اکنون» هم ساعت فعلی را می‌گوید.", "هر خانهٔ خالی دکمه‌ای با روز و ساعت است."],
      target: ".k-sched__event",
    },
  },
  "/docs/components/sortable/": {
    parts: [
      { name: "مورد", sel: ".k-sortable__item", pin: { side: "top", at: 0.5 }, desc: "کشیدنی با ماوس و لمس، و با کیبورد.", css: [".k-sortable__item"], measure: ["height", "padding-inline", "radius", "bg", "border"] },
      { name: "دستگیره", sel: ".k-sortable__handle", pin: { side: "bottom" }, desc: "شش نقطه؛ نشانهٔ کشیدنی بودن.", css: [".k-sortable__handle"], measure: ["width", "color"] },
    ],
    states: [{ key: "list", label: "فهرست", desc: "چهار مورد." }, FOCUS],
    motion: [
      { key: "keyboard", label: "جابه‌جایی با کیبورد", desc: "Space برمی‌دارد، ↑↓ جابه‌جا می‌کند، Space می‌گذارد؛ Esc لغو.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "Space"], ["wait", 500], ["key", "ArrowDown"], ["wait", 500], ["key", "ArrowDown"], ["wait", 500], ["key", "Space"], ["wait", 900]] },
    ],
    a11y: {
      role: "فهرست با موردهای فوکوس‌پذیر",
      keyboard: [["Space / Enter", "برداشتن و گذاشتن"], ["↑ ↓ (← → در افقی)", "جابه‌جایی"], ["Home / End", "اول و آخر فهرست"], ["Esc", "لغو و برگشت به جای قبل"]],
      sr: ["هر حرکت با aria-live فوری اعلام می‌شود («جای ۲ از ۴»)."],
      target: ".k-sortable__item",
    },
  },
  "/docs/components/tour/": {
    viewport: { width: 760, height: 460 },
    parts: [
      { name: "کارت", sel: ".k-tour__card", pin: { side: "bottom", at: 0.2 }, desc: "dialog غیرمودال کنار عنصر هدف.", css: [".k-tour__card"], measure: ["width", "padding-inline", "radius", "bg"] },
      { name: "شمارهٔ مرحله", sel: ".k-tour__step", pin: { side: "top", at: 0.8 }, desc: "«مرحلهٔ ۱ از ۳».", css: [".k-tour__step"], measure: ["font-size", "color"] },
      { name: "پیشرفت", sel: ".k-tour__progress", pin: { side: "bottom" }, desc: "نقطه‌ها؛ تزئینی.", css: [".k-tour__progress"], measure: ["gap"] },
    ],
    states: [{ key: "step", label: "مرحلهٔ اول", desc: "با برجسته کردن هدف." }],
    motion: [
      { key: "steps", label: "مرحله‌ها", desc: "در RTL ← مرحلهٔ بعد و → قبلی؛ Esc راهنما را می‌بندد.", steps: [["wait", 300], ["move", ".k-btn--primary"], ["click", ".k-btn--primary"], ["wait", 1000], ["key", "ArrowLeft"], ["wait", 1000], ["key", "Escape"], ["wait", 800]] },
    ],
    a11y: {
      role: "dialog غیرمودال با عنوان و توضیح",
      keyboard: [["← → (در RTL جهت برعکس)", "مرحلهٔ بعد و قبل"], ["Esc", "بستن"], ["Tab", "دکمه‌های رد کردن، قبلی و بعدی"]],
      sr: ["شمارهٔ مرحله و عنوان با aria-labelledby و aria-describedby خوانده می‌شوند."],
      target: ".k-tour__card",
    },
  },
  "/docs/components/navigation-bar/": {
    parts: [
      { name: "نوار", sel: ".k-navigation", pin: { side: "bottom", at: 0.05 }, desc: "<nav> با نام «پیمایش اصلی»؛ با fixed به پایین صفحه می‌چسبد و نوار خانهٔ آیفون را رد می‌کند.", css: [".k-navigation"], measure: ["height", "bg"] },
      { name: "مقصد", sel: "li:nth-child(2) .k-navigation__item", pin: { side: "bottom" }, desc: "پیوند یا دکمه؛ کل ستون هدف لمس است.", css: [".k-navigation__item"], measure: ["height", "gap", "font-size", "font-weight", "color"], contrast: true },
      { name: "مقصد فعال", sel: ".k-navigation__item[aria-current]", pin: { side: "bottom", at: 0.3 }, desc: "aria-current=page با رنگ برند، متن پررنگ‌تر و آیکون پُر.", css: [".k-navigation__item", ".k-navigation__item[aria-current]"], measure: ["color", "font-weight"], contrast: true },
      { name: "قرص آیکون", sel: ".k-navigation__item[aria-current] .k-navigation__icon", pin: { side: "top" }, desc: "پشت آیکون مقصد فعال از وسط باز می‌شود.", css: [".k-navigation__icon"], measure: ["width", "height", "radius"] },
      { name: "شمارنده", sel: ".k-navigation__badge", pin: { side: "top" }, desc: "تا ۹۹+؛ صفحه‌خوان «۳ مورد تازه» می‌خواند.", css: [".k-navigation__badge"], measure: ["height", "font-size", "color", "bg"], contrast: true },
    ],
    states: [
      { key: "always", label: "متن همه", desc: "پیش‌فرض و خواناترین حالت." },
      { key: "selected", label: "متن مقصد فعال", desc: "labels=\"selected\"؛ نام بقیه فقط برای صفحه‌خوان است." },
      { key: "never", label: "فقط آیکون", desc: "labels=\"never\"؛ تنها برای آیکون‌های کاملاً آشنا." },
      FOCUS,
      { key: "disabled", label: "غیرفعال", desc: "aria-disabled؛ با کیبورد پیدا می‌شود ولی کاری نمی‌کند." },
    ],
    motion: [
      { key: "switch", label: "رفتن به مقصد دیگر", desc: "قرص از وسط باز می‌شود و آیکون پُر می‌شود.", steps: [["wait", 300], ["click", "li:nth-child(2) button"], ["wait", 700], ["click", "li:nth-child(4) button"], ["wait", 700], ["click", "li:nth-child(1) button"], ["wait", 700]] },
      { key: "label", label: "متن مقصد فعال", desc: "آیکون بالا می‌رود و متن زیرش می‌آید؛ جای بقیه تکان نمی‌خورد.", steps: [["wait", 300], ["click", "li:nth-child(2) button"], ["wait", 700], ["click", "li:nth-child(3) button"], ["wait", 700], ["click", "li:nth-child(1) button"], ["wait", 700]] },
    ],
    a11y: {
      role: "navigation با فهرست <ul> و پیوند یا دکمه",
      keyboard: [["Tab", "مقصد بعدی"], ["Enter", "رفتن به مقصد"], ["Space", "رفتن به مقصد، اگر دکمه باشد"]],
      sr: ["مقصد فعال با aria-current=page اعلام می‌شود.", "شمارنده با متن خوانده می‌شود («۳ مورد تازه») و نقطه با «مورد تازه».", "اگر نوار دیگری هم در صفحه هست، aria-label متفاوت بدهید."],
      target: ".k-navigation__item",
    },
  },
  "/docs/components/list/": {
    video: { width: 560, height: 320 },
    parts: [
      { name: "عنوان فهرست", sel: ".k-list__header", pin: { side: "top", at: 0.74 }, desc: "نام فهرست برای صفحه‌خوان هم همین است.", css: [".k-list__header"], measure: ["font-size", "color"], contrast: true },
      { name: "ردیف", sel: ".k-list__item:last-child", pin: { side: "bottom", at: 0.92 }, desc: "<li>؛ کل ردیف پیوند یا دکمه می‌شود.", css: [".k-list__main"], measure: ["height"] },
      { name: "ابتدا", sel: ".k-list__leading", pin: { side: "top" }, desc: "leading: آواتار یا آیکون.", css: [".k-list__leading"], measure: ["width", "color"] },
      { name: "عنوان", sel: ".k-list__title", pin: { side: "top", at: 0.3 }, desc: "یک خط؛ بلندتر از ردیف با «…» کوتاه می‌شود.", css: [".k-list__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-list__description", pin: { side: "bottom", at: 0.2 }, desc: "خط دوم، اختیاری.", css: [".k-list__description"], measure: ["font-size", "color"], contrast: true },
      { name: "انتها", sel: ".k-list__trailing", pin: { side: "top" }, desc: "trailing: ساعت، نشان، سوییچ یا فلش.", css: [".k-list__trailing"], measure: ["font-size", "color"], contrast: true },
      { name: "دکمهٔ کارها", sel: ".k-list__more", pin: { side: "bottom" }, desc: "جایگزین کشیدن برای ماوس و کیبورد؛ aria-expanded دارد.", css: [".k-list__more"], measure: ["width", "height", "radius", "color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "variant=\"card\" با خط بین ردیف‌ها." },
      { ...HOVER, desc: "فقط ردیف‌هایی که پیوند یا دکمه‌اند زمینه می‌گیرند." },
      FOCUS,
      { key: "open", label: "کارها باز", desc: "پس از کشیدن یا زدن «⋯»." },
      { key: "selected", label: "انتخاب‌شده", desc: "selected با aria-current=true." },
      { key: "disabled", label: "غیرفعال", desc: "کم‌رنگ؛ با کیبورد پیدا می‌شود." },
    ],
    motion: [
      { key: "swipe", label: "کشیدن ردیف", desc: "ردیف با انگشت می‌آید و کارها پشتش پیدا می‌شوند؛ حذف، ردیف را جمع می‌کند.", steps: [["wait", 400], ["drag", ".k-list__item:nth-child(2) .k-list__main", 150, 0], ["wait", 800], ["click", ".k-list__item:nth-child(2) .k-list__action--danger"], ["wait", 1000]] },
      { key: "keyboard", label: "کیبورد", desc: "کارهای پشت ردیف با دکمهٔ «⋯» هم باز می‌شوند و Esc آن‌ها را می‌بندد.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "Tab"], ["wait", 400], ["key", "Enter"], ["wait", 700], ["key", "Tab"], ["wait", 500], ["key", "Escape"], ["wait", 700]] },
    ],
    a11y: {
      role: "list و listitem؛ داخل هر ردیف پیوند یا دکمهٔ بومی",
      keyboard: [["Tab", "ردیف بعدی و دکمهٔ کارها"], ["Enter / Space", "باز کردن ردیف یا کارهایش"], ["Esc", "بستن کارها و برگشت به دکمه"]],
      sr: ["دکمهٔ «⋯» نام ردیف را دارد («کارهای عطیه عبائیان»).", "پس از حذف، فوکوس به ردیف بعدی می‌رود و گم نمی‌شود.", "کشیدن تنها راه هیچ کاری نیست (WCAG 2.5.7)."],
      target: ".k-list__more",
    },
  },
  "/docs/components/split-button/": {
    video: { width: 560, height: 320 },
    parts: [
      { name: "کار اصلی", sel: ".k-split > .k-btn", pin: { side: "top", at: 0.7 }, desc: "پراستفاده‌ترین حالت؛ با یک کلیک انجام می‌شود.", css: [".k-btn", ".k-btn--primary"], measure: ["height", "padding-inline", "font-size", "color", "bg"], contrast: true },
      { name: "دکمهٔ منو", sel: ".k-split .k-menu-anchor > .k-btn", pin: { side: "top", at: 0.3 }, desc: "نام خودش را دارد (menuLabel)؛ aria-haspopup و aria-expanded.", css: [".k-btn", ".k-btn--icon"], measure: ["width", "height"] },
      { name: "منو", sel: ".k-menu", pin: { side: "bottom", at: 0.2 }, desc: "حالت‌های دیگر همان کار؛ همان DropdownMenu است.", css: [".k-menu"], measure: ["radius", "border", "bg"] },
      { name: "زیرمنو", sel: ".k-menu__item[aria-haspopup]", pin: { side: "bottom", at: 0.8 }, desc: "SubMenu با فلش؛ بیش از یک سطح نگذارید.", css: [".k-menu__item"], measure: ["height", "font-size", "color"], contrast: true },
    ],
    states: [
      { key: "primary", label: "اصلی", desc: "یکی در هر صفحه." },
      { key: "secondary", label: "ثانویه", desc: "variant=\"secondary\"." },
      { key: "outline", label: "خطی", desc: "variant=\"outline\"." },
      HOVER,
      FOCUS,
      { key: "loading", label: "در حال انجام", desc: "loading هر دو بخش را قفل می‌کند." },
      { key: "disabled", label: "غیرفعال", desc: "هر دو بخش با هم." },
    ],
    motion: [
      { key: "menu", label: "باز کردن منو", desc: "فلش می‌چرخد، منو زیر دکمه باز می‌شود و زیرمنو با hover کنارش.", steps: [["wait", 300], ["click", ".k-menu-anchor > .k-btn"], ["wait", 600], ["move", ".k-menu__item[aria-haspopup]"], ["wait", 900], ["key", "Escape"], ["key", "Escape"], ["wait", 600]] },
    ],
    a11y: {
      role: "group با دو دکمه؛ دومی menu باز می‌کند",
      keyboard: [["Tab", "کار اصلی، بعد دکمهٔ منو"], ["Enter / Space", "انجام کار یا باز کردن منو"], ["↓", "باز کردن منو از دکمهٔ منو"], ["← (در RTL)", "باز کردن زیرمنو"], ["→ (در RTL)", "بستن زیرمنو"], ["Esc", "بستن یک سطح"]],
      sr: ["menuLabel بگوید منو چیست («گزینه‌های انتشار»)، نه فقط «بیشتر».", "با loading کار اصلی aria-busy دارد."],
      target: ".k-split .k-menu-anchor > .k-btn",
    },
  },
  "/docs/components/fab/": {
    video: { width: 560, height: 320 },
    parts: [
      { name: "ظرف", sel: ".k-fab", pin: { side: "top", at: 0.8 }, desc: "سایه‌دار، بالاتر از محتوا؛ fixed آن را گوشهٔ پایین صفحه می‌گذارد.", css: [".k-fab", ".k-fab--extended"], measure: ["height", "padding-inline", "gap", "radius", "bg"] },
      { name: "آیکون", sel: ".k-fab > svg", pin: { side: "bottom" }, desc: "یک آیکون آشنا.", css: [".k-fab svg"], measure: ["width", "height"] },
      { name: "متن", sel: ".k-fab__label", pin: { side: "bottom" }, desc: "با extended دیده می‌شود؛ بدون آن فقط نام صفحه‌خوان است.", css: [".k-fab"], measure: ["font-size", "font-weight", "color"], contrast: true },
    ],
    states: [
      { key: "menu", label: "منو باز", desc: "FabMenu: هر کار یک قرص جدا بالای دکمه." },
      { key: "primary", label: "اصلی", desc: "۵۶ پیکسل." },
      HOVER,
      FOCUS,
      { key: "pressed", label: "فشرده", desc: "۵٪ کوچک می‌شود.", act: "press" },
      { key: "secondary", label: "ثانویه", desc: "variant=\"secondary\"." },
      { key: "surface", label: "روی سطح", desc: "variant=\"surface\" و size=\"sm\"." },
      { key: "disabled", label: "غیرفعال", desc: "بی‌سایه." },
    ],
    motion: [
      { key: "menu", label: "باز شدن منو", desc: "آیکون «+» به «×» می‌چرخد و کارها یکی‌یکی از پایین می‌آیند.", steps: [["wait", 300], ["click", ".k-fab"], ["wait", 900], ["move", ".k-fab-menu li:nth-child(1) .k-menu__item"], ["wait", 500], ["key", "Escape"], ["wait", 700]] },
    ],
    a11y: {
      role: "button (یا پیوند با href)؛ در FabMenu دکمهٔ menu",
      keyboard: [["Enter / Space", "انجام کار یا باز کردن منو"], ["↑ ↓", "بین کارهای منو"], ["Esc", "بستن منو و برگشت به دکمه"]],
      sr: ["label همیشه لازم است، حتی وقتی متن دیده نمی‌شود.", "دکمه در DOM نزدیک ابتدای محتوا باشد تا کاربر کیبورد مجبور نباشد از کل صفحه بگذرد."],
      target: ".k-fab",
    },
  },
  "/docs/components/data-import/": {
    video: { width: 720, height: 460 },
    parts: [
      { name: "گام‌ها", sel: ".k-steps", pin: { side: "top", at: 0.8 }, desc: "فایل، ستون‌ها، بررسی؛ aria-current روی گام فعلی.", css: [".k-steps"], measure: ["gap"] },
      { name: "شمارش", sel: ".k-import__counts", pin: { side: "top", at: 0.2 }, desc: "role=status؛ چند ردیف درست و چند ردیف خطادار است.", css: [".k-import__counts"], measure: ["gap", "height"] },
      { name: "شمارهٔ ردیف", sel: "tbody .k-import__no", pin: { side: "bottom", at: 0.9 }, desc: "شمارهٔ ردیف در فایل، تا کاربر همان را در اکسل پیدا کند.", css: [".k-import__no"], measure: ["font-weight", "color"], contrast: true },
      { name: "خانه", sel: "tbody .k-import__cell[aria-invalid]", pin: { side: "bottom", at: 0.5 }, desc: "یک ورودی واقعی؛ تا وقتی درست است بی‌حاشیه و مثل متن جدول.", css: [".k-import__cell"], measure: ["height", "radius", "font-size"] },
      { name: "پیام خطا", sel: "tbody .k-import__error:not([hidden])", pin: { side: "bottom", at: 0.2 }, desc: "زیر همان خانه و وصل با aria-describedby.", css: [".k-import__error"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "file", label: "فایل", desc: "انداختن، انتخاب یا چسباندن از اکسل." },
      { key: "columns", label: "ستون‌ها", desc: "ستون‌ها از روی نام وصل شده‌اند." },
      { key: "good", label: "بدون خطا", desc: "همهٔ ردیف‌ها آمادهٔ ثبت‌اند." },
    ],
    motion: [
      { key: "fix", label: "درست کردن خطا", desc: "کد ملی درست می‌شود؛ خطا می‌رود و شمارش عوض می‌شود، ولی ردیف سر جایش می‌ماند.", steps: [["wait", 600], ["click", "[data-target] tbody .k-import__cell[aria-invalid]"], ["wait", 300], ["key", "ControlOrMeta+a"], ["type", "0499370899"], ["key", "Enter"], ["wait", 1200]] },
    ],
    a11y: {
      role: "section نام‌دار با فهرست گام‌ها؛ جدول بومی با ورودی در هر خانه",
      keyboard: [["Tab", "خانهٔ بعدی"], ["Enter", "بررسی همان خانه"]],
      sr: ["هر خانه «کد ملی، ردیف ۳» خوانده می‌شود، نه فقط «ورودی».", "با رفتن به گام بعد فوکوس به ابتدای آن می‌رود."],
      target: "tbody .k-import__cell",
    },
  },
  "/docs/components/pivot-table/": {
    video: { width: 720, height: 420 },
    parts: [
      { name: "سرستون", sel: "thead th:nth-child(2)", pin: { side: "top", at: 0.5 }, desc: "مقدار ستون؛ با چند مقدار سرستون دوطبقه می‌شود.", css: [".k-table th"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "دکمهٔ گروه", sel: ".k-group-toggle", pin: { side: "top", at: 0.9 }, desc: "aria-expanded؛ گروه را باز و بسته می‌کند.", css: [".k-group-toggle"], measure: ["gap", "font-weight", "color"], contrast: true },
      { name: "سطر گروه", sel: "tbody tr[data-group] td", pin: { side: "bottom", at: 0.6 }, desc: "جمع همهٔ سطرهای زیرش، پررنگ‌تر از آن‌ها.", css: [".k-pivot__table tbody tr[data-group] > *"], measure: ["height", "font-weight", "color"], contrast: true },
      { name: "ستون جمع", sel: "tbody .k-pivot__total", pin: { side: "bottom", at: 0.1 }, desc: "زمینهٔ جدا تا با مقدارها اشتباه نشود.", css: [".k-pivot__total"], measure: ["bg", "color"], contrast: true },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "گروه‌ها باز." },
      { key: "collapsed", label: "بسته", desc: "defaultExpanded={false}؛ فقط جمع گروه‌ها." },
      { key: "multi", label: "چند مقدار", desc: "بدون ستون، هر مقدار یک ستون با محاسبهٔ خودش." },
      { key: "empty", label: "خالی", desc: "وقتی data خالی است." },
    ],
    motion: [
      { key: "toggle", label: "باز و بسته شدن گروه", desc: "سطرهای زیر گروه می‌روند و جمعش می‌ماند.", steps: [["wait", 400], ["click", ".k-group-toggle"], ["wait", 900], ["click", ".k-group-toggle"], ["wait", 900]] },
    ],
    a11y: {
      role: "table بومی؛ سرستون گروهی scope=colgroup و نام سطر scope=row",
      keyboard: [["Tab", "بین انتخاب‌های چینش، جدول و دکمهٔ گروه‌ها"], ["Enter / Space", "باز و بسته کردن گروه"], ["فلش‌ها روی جدول", "اسکرول افقی"]],
      sr: ["عنوان جدول نام ناحیهٔ اسکرول هم هست.", "خانهٔ خالی یعنی داده‌ای نیست؛ صفر جدا نوشته می‌شود."],
      target: ".k-group-toggle",
    },
  },
  "/docs/components/org-chart/": {
    video: { width: 720, height: 440 },
    parts: [
      { name: "کارت", sel: ".k-org__card", pin: { side: "top", at: 0.9 }, desc: "یک نفر یا یک واحد؛ پهنای ثابت در چینش کنار هم.", css: [".k-org__card"], measure: ["width", "height", "padding-inline", "radius", "gap", "bg"] },
      { name: "نام", sel: ".k-org__name", pin: { side: "top", at: 0.4 }, desc: "یک خط؛ نام بلند کوتاه می‌شود.", css: [".k-org__name"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "سمت", sel: ".k-org__item .k-org__item .k-org__title", pin: { side: "bottom", at: 0.9 }, desc: "یک خط کوتاه.", css: [".k-org__title"], measure: ["font-size", "color"], contrast: true },
      { name: "دکمهٔ شاخه", sel: ".k-org__toggle", pin: { side: "top", at: 0.65 }, desc: "باز است: منها؛ بسته است: شمار همهٔ زیرمجموعه‌ها.", css: [".k-org__toggle"], measure: ["height", "radius", "font-size"] },
    ],
    states: [
      { key: "collapsed", label: "شاخهٔ بسته", desc: "عدد روی کارت، شمار همهٔ زیرمجموعه‌هاست." },
      { key: "selected", label: "انتخاب‌شده", desc: "aria-selected=true." },
      { key: "list", label: "فهرست", desc: "در جای باریک خودکار، یا با layout=\"list\"." },
      { ...FOCUS, desc: "حلقهٔ فوکوس دور کارت؛ فلش‌ها در چارت حرکت می‌کنند." },
    ],
    motion: [
      { key: "toggle", label: "بستن شاخه", desc: "زیرمجموعه‌ها می‌روند و شمارشان روی کارت می‌آید.", steps: [["wait", 400], ["click", "[data-id=cto] .k-org__toggle"], ["wait", 900], ["click", "[data-id=cto] .k-org__toggle"], ["wait", 900]] },
    ],
    a11y: {
      role: "tree با treeitem و group؛ یک نقطهٔ Tab و پیمایش با فلش",
      keyboard: [["↑ ↓", "نفر قبلی و بعدی"], ["← →", "باز و بسته کردن شاخه، یا رفتن به زیرمجموعه و مدیر (در RTL چپ یعنی پایین‌تر)"], ["Home / End", "اولین و آخرین"], ["Enter / Space", "انتخاب"]],
      sr: ["نام کارت نام، سمت و شمار زیرمجموعه را با هم دارد.", "سطح هر نفر با aria-level گفته می‌شود."],
      target: ".k-org__item",
    },
  },
  "/docs/components/barcode/": {
    parts: [
      { name: "بارکد", sel: "svg.k-barcode", pin: { side: "top", at: 0.5 }, desc: "role=img؛ همیشه تیره روی سفید، با حاشیهٔ سفید لازم در دو طرف.", css: [".k-barcode"], measure: ["width", "height"] },
      { name: "نوشته", sel: ".k-barcode__text", pin: { side: "bottom", at: 0.5 }, desc: "مقدار با رقم کنترل، برای وقتی که اسکنر کار نمی‌کند.", css: [".k-barcode__text"], measure: [] },
    ],
    states: [
      { key: "ean13", label: "EAN-13", desc: "کد کالای فروشگاهی، ۱۳ رقم." },
      { key: "ean8", label: "EAN-8", desc: "برای بستهٔ کوچک، ۸ رقم." },
      { key: "code128", label: "Code 128", desc: "هر متن لاتین؛ شمارهٔ مرسوله و قفسه." },
      { key: "bare", label: "بدون نوشته", desc: "showText={false}؛ نوشته را جای دیگری بیاورید." },
      { key: "invalid", label: "نامعتبر", desc: "رقم کنترل غلط پیام می‌دهد، نه بارکد خراب." },
    ],
    motion: [],
    a11y: {
      role: "img با نام «بارکد …»",
      keyboard: [],
      sr: ["نام همان مقدار بارکد است؛ برای کالا نام کالا را در aria-label بگذارید."],
      target: "svg.k-barcode",
    },
  },
  "/docs/components/barcode-scanner/": {
    parts: [
      { name: "کادر دوربین", sel: ".k-scanner__stage", pin: { side: "top", at: 0.8 }, desc: "پیش از روشن شدن دکمه و پس از آن تصویر زنده.", css: [".k-scanner__stage"], measure: ["height", "radius", "bg"] },
      { name: "روشن کردن", sel: ".k-scanner__start .k-btn", pin: { side: "top", at: 0.3 }, desc: "کاربر خودش دوربین را روشن می‌کند.", css: [".k-btn"], measure: ["height"] },
      { name: "کد دستی", sel: ".k-scanner__more .k-input", pin: { side: "bottom", at: 0.8 }, desc: "برای بارکد خراب یا دستگاه بی‌دوربین.", css: [".k-input"], measure: ["height"] },
      { name: "از عکس", sel: ".k-scanner__more > .k-btn:last-of-type", pin: { side: "bottom", at: 0.5 }, desc: "عکس گالری یا دوربین.", css: [".k-btn"], measure: ["height"] },
    ],
    states: [
      { key: "idle", label: "خاموش", desc: "پیش از زدن دکمه." },
      { key: "live", label: "روشن", desc: "کادر هدف روی تصویر؛ بیرون آن تیره است." },
      { key: "error", label: "خطا", desc: "پیام جدا برای اجازه ندادن، نبودن و مشغول بودن دوربین." },
    ],
    motion: [],
    a11y: {
      role: "group نام‌دار؛ وضعیت با role=status",
      keyboard: [["Tab", "روشن کردن، کد دستی، ثبت و عکس"], ["Enter در کد دستی", "ثبت کد"]],
      sr: ["کد خوانده‌شده اعلام می‌شود و گوشی لرزش کوتاه دارد.", "ویدیو برای صفحه‌خوان پنهان است."],
      target: ".k-scanner__start .k-btn",
    },
  },
  "/docs/components/reasoning/": {
    parts: [
      { name: "عنوان", sel: ".k-reasoning__toggle", pin: { side: "top", at: 0.8 }, desc: "دکمه‌ای که مراحل را باز و بسته می‌کند.", css: [".k-reasoning__toggle"], measure: ["height", "padding-inline", "radius", "font-size", "color"], contrast: true },
      { name: "نشانهٔ وضعیت", sel: ".k-reasoning__step .k-step-mark", pin: { side: "bottom", at: 0.5 }, desc: "تیک، چرخش یا ضربدر؛ وضعیت با متن هم گفته می‌شود.", css: [".k-step-mark"], measure: ["width", "height"] },
      { name: "نام مرحله", sel: ".k-reasoning__name", pin: { side: "top", at: 0.2 }, desc: "یک کار کوتاه.", css: [".k-reasoning__name"], measure: ["font-weight", "color"], contrast: true },
      { name: "توضیح", sel: ".k-reasoning__detail", pin: { side: "bottom", at: 0.3 }, desc: "یک خط، اختیاری.", css: [".k-reasoning__detail"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "thinking", label: "در حال فکر", desc: "باز می‌ماند تا کاربر جلو رفتن را ببیند." },
      { key: "done", label: "تمام شده", desc: "جمع شده، با زمان." },
      { key: "open", label: "باز", desc: "کاربر مراحل را باز کرده." },
      { key: "error", label: "خطا", desc: "یک مرحله شکست خورده." },
      FOCUS,
    ],
    motion: [
      { key: "toggle", label: "باز و بسته شدن", desc: "با کلیک روی عنوان.", steps: [["wait", 500], ["click", ".k-reasoning__toggle"], ["wait", 1200], ["click", ".k-reasoning__toggle"], ["wait", 600]] },
    ],
    a11y: {
      role: "button با aria-expanded و فهرست مرتب",
      keyboard: [["Tab", "رفتن به عنوان"], ["Enter / Space", "باز و بسته کردن"]],
      sr: ["فقط شروع و پایان فکر کردن اعلام می‌شود.", "مرحلهٔ ناتمام وضعیتش را با متن می‌گوید."],
      target: ".k-reasoning__toggle",
    },
  },
  "/docs/components/sources/": {
    parts: [
      { name: "شمارهٔ داخل متن", sel: ".k-cite", pin: { side: "top", at: 0.5 }, desc: "نامش «منبع ۱: …» است؛ با hover و فوکوس عنوان را نشان می‌دهد.", css: [".k-cite"], measure: ["height", "radius", "font-size", "color"], contrast: true },
      { name: "عنوان", sel: ".k-sources__label", pin: { side: "top", at: 0.9 }, desc: "با تعداد منابع.", css: [".k-sources__label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "کارت منبع", sel: ".k-sources__link", pin: { side: "bottom", at: 0.2 }, desc: "کل کارت پیوند است.", css: [".k-sources__link"], measure: ["padding-inline", "padding-block", "radius", "border"] },
      { name: "سایت", sel: ".k-sources__site", pin: { side: "bottom", at: 0.7 }, desc: "از نشانی ساخته می‌شود.", css: [".k-sources__site"], measure: ["font-size", "color"], contrast: true },
      { name: "نام منبع", sel: ".k-sources__title", pin: { side: "bottom", at: 0.5 }, desc: "دو خط، بعد کوتاه می‌شود.", css: [".k-sources__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
    ],
    states: [
      { key: "cards", label: "کارت", desc: "کنار هم." },
      { key: "list", label: "فهرست", desc: "با تکهٔ متن." },
      { key: "more", label: "بیشتر", desc: "بقیه پشت دکمه." },
      FOCUS,
    ],
    motion: [],
    a11y: {
      role: "section نام‌دار با فهرست پیوند",
      keyboard: [["Tab", "منبع به منبع"], ["Enter", "باز کردن منبع در صفحهٔ تازه"]],
      sr: ["شماره «منبع ۱: شرایط بازگشت کالا» خوانده می‌شود.", "نشانی ناامن پیوند نمی‌شود."],
      target: ".k-sources__link",
    },
  },
  "/docs/components/tool-call/": {
    video: { width: 560, height: 360 },
    parts: [
      { name: "نشانهٔ وضعیت", sel: ".k-tool .k-step-mark", pin: { side: "top", at: 0.5 }, desc: "در صف، در حال اجرا، انجام شد یا خطا.", css: [".k-step-mark"], measure: ["width", "height"] },
      { name: "نام", sel: ".k-tool__name", pin: { side: "bottom", at: 0.5 }, desc: "به زبان کاربر.", css: [".k-tool__name"], measure: ["font-weight", "color"], contrast: true },
      { name: "نام فنی", sel: ".k-tool__id", pin: { side: "top", at: 0.4 }, desc: "همیشه چپ‌به‌راست.", css: [".k-tool__id"], measure: ["font-size", "color"], contrast: true },
      { name: "وضعیت و زمان", sel: ".k-tool__state", pin: { side: "top", at: 0.3 }, desc: "با متن، نه فقط رنگ.", css: [".k-tool__state"], measure: ["font-size", "color"], contrast: true },
      { name: "ورودی و نتیجه", sel: ".k-tool__pre", pin: { side: "bottom", at: 0.5 }, desc: "با کیبورد اسکرول می‌شود.", css: [".k-tool__pre"], measure: ["font-size", "padding-inline", "radius", "bg"] },
    ],
    states: [
      { key: "waiting", label: "در صف", desc: "هنوز شروع نشده." },
      { key: "running", label: "در حال اجرا", desc: "با دکمهٔ توقف." },
      { key: "done", label: "انجام شد", desc: "جزئیات بسته." },
      { key: "error", label: "خطا", desc: "پیام همیشه پیدا، با اجرای دوباره." },
      FOCUS,
    ],
    motion: [
      { key: "toggle", label: "باز شدن جزئیات", desc: "ورودی و نتیجه زیر همان ردیف.", steps: [["wait", 500], ["click", ".k-tool__head"], ["wait", 1200], ["click", ".k-tool__head"], ["wait", 500]] },
    ],
    a11y: {
      role: "group نام‌دار با button",
      keyboard: [["Enter / Space", "باز و بسته کردن جزئیات"], ["↑ ↓ روی کادر", "اسکرول"]],
      sr: ["خطا با role=alert خوانده می‌شود."],
      target: ".k-tool__head",
    },
  },
  "/docs/components/approval-card/": {
    video: { width: 560, height: 340 },
    parts: [
      { name: "کارت", sel: ".k-approval", pin: { side: "top", at: 0.1 }, desc: "با عنوانش نام دارد.", css: [".k-approval"], measure: ["padding-inline", "radius", "border", "bg"] },
      { name: "عنوان", sel: ".k-approval__title", pin: { side: "top", at: 0.6 }, desc: "دقیق: چه کاری، برای چه کسی.", css: [".k-approval__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "جزئیات", sel: ".k-approval__details", pin: { side: "bottom", at: 0.8 }, desc: "پیش از دکمه‌ها خوانده می‌شود.", css: [".k-approval__details"], measure: ["gap", "font-size"] },
      { name: "دیگر نپرس", sel: ".k-approval__remember", pin: { side: "bottom", at: 0.8 }, desc: "در کار برگشت‌ناپذیر نیست.", css: [".k-approval__remember"], measure: ["font-size", "color"], contrast: true },
      { name: "پاسخ", sel: ".k-approval__actions .k-btn--primary", pin: { side: "bottom", at: 0.4 }, desc: "فوکوس خودکار ندارد.", css: [".k-btn"], measure: ["height", "radius", "bg"] },
    ],
    states: [
      { key: "pending", label: "پرسش", desc: "منتظر پاسخ." },
      { key: "danger", label: "برگشت‌ناپذیر", desc: "tone=danger؛ دکمه قرمز." },
      { key: "approved", label: "اجازه داده شد", desc: "نتیجه جای دکمه‌ها." },
      { key: "rejected", label: "رد شد", desc: "نتیجه جای دکمه‌ها." },
      { key: "expired", label: "تمام شده", desc: "مهلت پاسخ گذشته." },
      FOCUS,
    ],
    motion: [
      { key: "approve", label: "اجازه دادن", desc: "نتیجه می‌آید و فوکوس روی آن می‌ماند.", steps: [["wait", 600], ["click", ".k-approval__actions .k-btn--primary"], ["wait", 1600]] },
    ],
    a11y: {
      role: "section نام‌دار",
      keyboard: [["Tab", "تیک، رد، اجازه"], ["Enter / Space", "پاسخ"]],
      sr: ["جزئیات پیش از دکمه‌ها خوانده می‌شود.", "پس از پاسخ فوکوس روی نتیجه می‌رود."],
      target: ".k-approval__actions .k-btn--primary",
    },
  },
  "/docs/components/message-feedback/": {
    video: { width: 560, height: 360 },
    parts: [
      { name: "پرسش", sel: ".k-feedback__question", pin: { side: "top", at: 0.5 }, desc: "نام گروه دکمه‌ها.", css: [".k-feedback__question"], measure: ["font-size", "color"], contrast: true },
      { name: "پسند", sel: ".k-feedback__vote[data-vote=up]", pin: { side: "bottom", at: 0.5 }, desc: "aria-pressed.", css: [".k-feedback__vote"], measure: ["width", "height", "radius"] },
      { name: "نپسند", sel: ".k-feedback__vote[data-vote=down]", pin: { side: "top", at: 0.5 }, desc: "فرم دلیل را باز می‌کند.", css: [".k-feedback__vote"], measure: ["width", "height", "radius", "color"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "بدون رأی." },
      { key: "up", label: "پسندیده", desc: "دکمه پررنگ." },
      { key: "form", label: "فرم دلیل", desc: "پس از نپسندیدن." },
      FOCUS,
    ],
    motion: [
      { key: "reason", label: "گفتن دلیل", desc: "نپسند، دلیل و ارسال.", steps: [["wait", 400], ["click", "[data-vote=down]"], ["wait", 700], ["click", ".k-chip"], ["wait", 500], ["click", ".k-btn--primary"], ["wait", 1200]] },
    ],
    a11y: {
      role: "group با دو button و یک form",
      keyboard: [["Enter / Space", "رأی دادن و پس گرفتن"], ["Esc در فرم", "بستن فرم"]],
      sr: ["«ممنون از بازخوردتان» با role=status خوانده می‌شود."],
      target: ".k-feedback__vote",
    },
  },
  "/docs/components/product-card/": {
    video: { width: 560, height: 480 },
    parts: [
      { name: "عکس", sel: ".k-product__media", pin: { side: "top", at: 0.2 }, desc: "نسبت ثابت؛ صفحه هنگام بارگذاری نمی‌پرد.", css: [".k-product__media"], measure: ["radius"] },
      { name: "تخفیف", sel: ".k-product__off", pin: { side: "top", at: 0.5 }, desc: "از دو قیمت حساب می‌شود.", css: [".k-product__off"], measure: ["height", "radius", "bg", "color"], contrast: true },
      { name: "علاقه‌مندی", sel: ".k-product__heart", pin: { side: "bottom", at: 0.2 }, desc: "نام کالا را هم دارد.", css: [".k-product__heart"], measure: ["width", "height"] },
      { name: "نام", sel: ".k-product__title", pin: { side: "top", at: 0.8 }, desc: "تنها پیوند کارت؛ کل کارت را می‌پوشاند.", css: [".k-product__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "قیمت", sel: ".k-product__now", pin: { side: "bottom", at: 0.8 }, desc: "قیمت قبلی کنارش خط‌خورده.", css: [".k-product__now"], measure: ["font-weight", "color"], contrast: true },
      { name: "افزودن به سبد", sel: ".k-product__add", pin: { side: "bottom", at: 0.3 }, desc: "منتظر می‌ماند و نتیجه را می‌گوید.", css: [".k-btn", ".k-product__add"], measure: ["height", "radius"] },
    ],
    states: [
      { key: "sale", label: "با تخفیف", desc: "قیمت قبلی و درصد." },
      { key: "low", label: "رو به اتمام", desc: "فقط ۲ عدد مانده." },
      { key: "out", label: "ناموجود", desc: "بدون دکمه." },
      { key: "ask", label: "تماس بگیرید", desc: "price={null}." },
      { key: "row", label: "افقی", desc: "برای سبد و فهرست." },
      FOCUS,
    ],
    motion: [
      { key: "add", label: "افزودن به سبد", desc: "انتظار و بعد تیک.", steps: [["wait", 500], ["click", ".k-product__add"], ["wait", 2200]] },
    ],
    a11y: {
      role: "article با یک پیوند و دکمه‌ها",
      keyboard: [["Tab", "کالا، علاقه‌مندی، افزودن"], ["Enter", "باز کردن کالا"]],
      sr: ["«به سبد اضافه شد» با نام کالا اعلام می‌شود.", "قیمت قبلی و الان نام دارند."],
      target: ".k-product__add",
    },
  },
  "/docs/components/pricing-card/": {
    parts: [
      { name: "کارت", sel: ".k-pricing", pin: { side: "top", at: 0.15 }, desc: "با نام طرح نام دارد.", css: [".k-pricing"], measure: ["padding-inline", "radius", "border", "bg"] },
      { name: "نام طرح", sel: ".k-pricing__name", pin: { side: "top", at: 0.5 }, desc: "عنوان واقعی.", css: [".k-pricing__name"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "نشان", sel: ".k-pricing__badge", pin: { side: "top", at: 0.5 }, desc: "فقط روی یک طرح.", css: [".k-pricing__badge"], measure: ["font-size", "radius", "bg", "color"], contrast: true },
      { name: "قیمت", sel: ".k-pricing__now", pin: { side: "bottom", at: 0.8 }, desc: "با دوره کنارش.", css: [".k-pricing__now"], measure: ["gap", "color"], contrast: true },
      { name: "امکانات", sel: ".k-pricing__features", pin: { side: "bottom", at: 0.6 }, desc: "امکانی که نیست «(ندارد)» خوانده می‌شود.", css: [".k-pricing__features"], measure: ["gap"] },
    ],
    states: [
      { key: "default", label: "عادی", desc: "طرح معمولی." },
      { key: "featured", label: "پیشنهادی", desc: "حاشیهٔ برند و نشان." },
      { key: "free", label: "رایگان", desc: "price={0}." },
      { key: "ask", label: "تماس بگیرید", desc: "price={null}." },
      { key: "current", label: "طرح فعلی", desc: "دکمه غیرفعال." },
      FOCUS,
    ],
    motion: [],
    a11y: {
      role: "article نام‌دار",
      keyboard: [["Tab", "دکمهٔ هر طرح"]],
      sr: ["نام دکمه نام طرح را هم دارد: «انتخاب: حرفه‌ای»."],
      target: ".k-pricing .k-btn",
    },
  },
  "/docs/components/testimonial/": {
    parts: [
      { name: "امتیاز", sel: ".k-testimonial .k-rating", pin: { side: "top", at: 0.3 }, desc: "با متن هم خوانده می‌شود.", css: [".k-rating"], measure: ["gap"] },
      { name: "متن", sel: ".k-testimonial__quote", pin: { side: "bottom", at: 0.6 }, desc: "blockquote واقعی.", css: [".k-testimonial__quote"], measure: ["font-size", "line-height", "color"], contrast: true },
      { name: "نام", sel: ".k-testimonial__name", pin: { side: "bottom", at: 0.4 }, desc: "figcaption.", css: [".k-testimonial__name"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "سمت", sel: ".k-testimonial__role", pin: { side: "top", at: 0.2 }, desc: "سمت و شرکت.", css: [".k-testimonial__role"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "card", label: "کارت", desc: "پیش‌فرض." },
      { key: "plain", label: "ساده", desc: "بدون کادر." },
      { key: "large", label: "درشت", desc: "یک نقل‌قول وسط صفحه." },
    ],
    motion: [],
    a11y: {
      role: "figure با blockquote و figcaption",
      keyboard: [["Tab", "فقط اگر href داشته باشد"]],
      sr: ["امتیاز «۵ از ۵» خوانده می‌شود."],
      target: ".k-testimonial",
    },
  },
  "/docs/components/announcement-bar/": {
    parts: [
      { name: "نوار", sel: ".k-announce", pin: { side: "top", at: 0.05 }, desc: "تمام‌عرض، بالای سربرگ.", css: [".k-announce"], measure: ["padding-inline", "font-size", "bg", "color"], contrast: true },
      { name: "ورق زدن و مکث", sel: ".k-announce__nav", pin: { side: "bottom", at: 0.5 }, desc: "فقط برای چند پیام.", css: [".k-announce__nav"], measure: ["gap"] },
      { name: "متن", sel: ".k-announce__text", pin: { side: "bottom", at: 0.5 }, desc: "یک جملهٔ کوتاه.", css: [".k-announce__text"], measure: ["line-height"] },
      { name: "بستن", sel: ".k-announce__close", pin: { side: "bottom", at: 0.5 }, desc: "با storageKey به یاد می‌ماند.", css: [".k-announce__btn"], measure: ["width", "height", "radius"] },
    ],
    states: [
      { key: "brand", label: "برند", desc: "پیش‌فرض." },
      { key: "dark", label: "تیره", desc: "برای تخفیف." },
      { key: "subtle", label: "آرام", desc: "برای خبر معمولی." },
      { key: "many", label: "چند پیام", desc: "با ورق زدن و مکث." },
      FOCUS,
    ],
    motion: [
      { key: "turn", label: "ورق زدن", desc: "با ورق زدن دستی، تعویض خودکار می‌ایستد.", steps: [["wait", 500], ["click", "[aria-label='اعلان بعدی']"], ["wait", 1000], ["click", "[aria-label='اعلان بعدی']"], ["wait", 800]] },
    ],
    a11y: {
      role: "section نام‌دار",
      keyboard: [["Tab", "قبلی، بعدی، مکث، پیوند و بستن"]],
      sr: ["تعویض خودکار خوانده نمی‌شود؛ ورق زدن دستی خوانده می‌شود."],
      target: ".k-announce__btn",
    },
  },
  "/docs/components/site-footer/": {
    parts: [
      { name: "نشان و معرفی", sel: ".k-footer__about", pin: { side: "top", at: 0.3 }, desc: "نام سایت و یک خط.", css: [".k-footer__about"], measure: ["gap"] },
      { name: "عنوان ستون", sel: ".k-footer__title", pin: { side: "top", at: 0.5 }, desc: "نام همان nav.", css: [".k-footer__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "پیوند", sel: ".k-footer__column .k-footer__link", pin: { side: "bottom", at: 0.5 }, desc: "ارتفاع لمس کافی.", css: [".k-footer__link"], measure: ["padding-block", "color"], contrast: true },
      { name: "شبکه‌ها", sel: ".k-footer__social a", pin: { side: "bottom", at: 0.5 }, desc: "آیکون با نام برای صفحه‌خوان.", css: [".k-footer__social"], measure: ["width", "height", "radius"] },
      { name: "خط آخر", sel: ".k-footer__end", pin: { side: "bottom", at: 0.5 }, desc: "حقوق و قوانین.", css: [".k-footer__end"], measure: ["padding-block", "font-size", "color"], contrast: true },
    ],
    states: [
      { key: "full", label: "کامل", desc: "همهٔ بخش‌ها." },
      { key: "simple", label: "ساده", desc: "فقط نام و قوانین." },
      { key: "narrow", label: "گوشی", desc: "ستون‌ها زیر هم." },
    ],
    motion: [],
    a11y: {
      role: "footer با چند nav و address",
      keyboard: [["Tab", "پیوند به پیوند"]],
      sr: ["هر ستون نام خودش را دارد.", "صفحهٔ تازه اعلام می‌شود."],
      target: ".k-footer__link",
    },
  },
  "/docs/components/audio-player/": {
    parts: [
      { name: "پخش و مکث", sel: ".k-audio__play", pin: { side: "top", at: 0.9 }, desc: "نامش با وضعیت عوض می‌شود: «پخش» و «مکث».", css: [".k-audio__play"], measure: ["width", "height", "radius", "bg"] },
      { name: "نام صدا", sel: ".k-audio__title", pin: { side: "top", at: 0.6 }, desc: "نام کل پخش‌کننده هم هست.", css: [".k-audio__title"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "موج یا نوار", sel: ".k-audio__track", pin: { side: "bottom", at: 0.6 }, desc: "یک اسلایدر واقعی، همیشه چپ‌به‌راست.", css: [".k-audio__track"], measure: ["height"] },
      { name: "زمان", sel: ".k-audio__time", pin: { side: "top", at: 0.2 }, desc: "پیش از پخش زمان کل و هنگام پخش زمان گذشته.", css: [".k-audio__time"], measure: ["font-size", "color"], contrast: true },
      { name: "سرعت", sel: ".k-audio__rate", pin: { side: "bottom", at: 0.1 }, desc: "با هر کلیک سرعت بعدی.", css: [".k-audio__rate"], measure: ["height", "radius", "font-size", "color"], contrast: true },
    ],
    states: [
      { key: "bar", label: "نوار ساده", desc: "بدون peaks." },
      { key: "wave", label: "موج صدا", desc: "با peaks." },
      { key: "bare", label: "فشرده", desc: "بدون نام و دکمهٔ سرعت؛ داخل حباب پیام." },
      { ...FOCUS, desc: "حلقهٔ فوکوس روی دکمهٔ پخش." },
    ],
    motion: [
      { key: "play", label: "پخش", desc: "موج با زمان پر می‌شود و دکمه مکث می‌شود.", steps: [["wait", 400], ["click", ".k-audio__play"], ["wait", 2600], ["click", ".k-audio__play"], ["wait", 500]] },
    ],
    a11y: {
      role: "group نام‌دار با button و slider",
      keyboard: [["Enter / Space روی دکمه", "پخش و مکث"], ["← → روی نوار", "۵ ثانیه عقب و جلو"], ["Home / End", "اول و آخر"]],
      sr: ["نوار «۰:۳۱ از ۱:۱۵» خوانده می‌شود، نه درصد.", "فایل خراب یا پیدانشده با role=alert اعلام می‌شود."],
      target: ".k-audio__play",
    },
  },
  "/docs/components/audio-recorder/": {
    parts: [
      { name: "برچسب", sel: ".k-label", pin: { side: "top", at: 0.1 }, desc: "به دکمهٔ شروع وصل است.", css: [".k-label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "کادر", sel: ".k-recorder", pin: { side: "top", at: 0.8 }, desc: "در همهٔ حالت‌ها هم‌قد می‌ماند تا صفحه نپرد.", css: [".k-recorder"], measure: ["height", "padding-inline", "radius", "gap"] },
      { name: "شروع", sel: ".k-recorder__start", pin: { side: "bottom", at: 0.3 }, desc: "با اولین کلیک مرورگر اجازهٔ میکروفن می‌خواهد.", css: [".k-btn"], measure: ["height"] },
      { name: "سقف زمان", sel: ".k-recorder__max", pin: { side: "bottom", at: 0.5 }, desc: "سر این زمان ضبط خودش تمام می‌شود.", css: [".k-recorder__max"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "idle", label: "آماده", desc: "پیش از ضبط." },
      { key: "recording", label: "در حال ضبط", desc: "نقطهٔ قرمز، زمان و موج زنده." },
      { key: "paused", label: "مکث", desc: "موج خاکستری می‌شود؛ ادامه یا پایان." },
      { key: "error", label: "خطا", desc: "مثلاً اجازه ندادن به میکروفن." },
      { key: "disabled", label: "غیرفعال", desc: "disabled." },
    ],
    motion: [],
    a11y: {
      role: "group نام‌دار؛ شروع، مکث و پایان با role=status",
      keyboard: [["Tab", "لغو، مکث و پایان"], ["Enter / Space", "انجام کار دکمه"]],
      sr: ["گذر ثانیه‌ها خوانده نمی‌شود تا روی صدای کاربر نیفتد.", "پس از پایان، فوکوس روی «ضبط دوباره» می‌رود."],
      target: ".k-recorder__start",
    },
  },
  "/docs/components/gauge/": {
    video: { width: 560, height: 320 },
    parts: [
      { name: "مسیر", sel: ".k-gauge__dial", pin: { side: "top", at: 0.1 }, desc: "role=meter؛ کمان ۲۷۰ درجه که در فارسی از راست پر می‌شود.", css: [".k-gauge"], measure: ["width", "height"] },
      { name: "عدد", sel: ".k-gauge__value", pin: { side: "top" }, desc: "با ارقام فارسی و هم‌عرض.", css: [".k-gauge__value"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "واحد", sel: ".k-gauge__unit", pin: { side: "bottom", at: 0.5 }, desc: "اختیاری.", css: [".k-gauge__unit"], measure: ["font-size", "color"], contrast: true },
      { name: "برچسب", sel: ".k-gauge__label", pin: { side: "bottom", at: 0.9 }, desc: "چه چیزی سنجیده شده.", css: [".k-gauge__label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "وضعیت", sel: ".k-gauge__status", pin: { side: "bottom", at: 0.1 }, desc: "متن و آیکون، تا وضعیت فقط با رنگ گفته نشود.", css: [".k-gauge__status"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "ok", label: "عادی", desc: "پایین‌تر از warning." },
      { key: "warning", label: "هشدار", desc: "از warning به بالا." },
      { key: "critical", label: "بحرانی", desc: "از critical به بالا." },
      { key: "low", label: "کم بودن بد است", desc: "اگر warning از critical بزرگ‌تر باشد جهت برعکس می‌شود، مثل شارژ باتری." },
      { key: "half", label: "نیم‌دایره", desc: "shape=\"half\" برای جای کوتاه." },
    ],
    motion: [
      { key: "change", label: "تغییر مقدار", desc: "کمان نرم به مقدار تازه می‌رود و رنگ و متن وضعیت با هم عوض می‌شوند.", steps: [["wait", 300], ["click", "[data-target]"], ["wait", 1000], ["click", "[data-target]"], ["wait", 1000], ["click", "[data-target]"], ["wait", 900]] },
    ],
    a11y: {
      role: "meter با aria-valuenow، aria-valuemin، aria-valuemax و aria-valuetext",
      keyboard: [],
      sr: ["aria-valuetext عدد، واحد و وضعیت را با هم دارد: «۶۸ درصد، عادی».", "اگر مقدار زنده عوض می‌شود، فقط رد شدن از مرزها را با role=status اعلام کنید."],
      target: ".k-gauge__dial",
    },
  },
  "/docs/components/activity-rings/": {
    parts: [
      { name: "نمودار", sel: ".k-rings__chart", pin: { side: "bottom", at: 0.5 }, desc: "تزئینی برای صفحه‌خوان؛ اولین هدف بیرونی‌ترین حلقه است.", css: [".k-rings__chart"], measure: ["width", "height"] },
      { name: "نقطهٔ رنگ", sel: ".k-rings__dot", pin: { side: "top" }, desc: "حلقه را به ردیف راهنما وصل می‌کند.", css: [".k-rings__dot"], measure: ["width", "radius"] },
      { name: "نام هدف", sel: ".k-rings__label", pin: { side: "top", at: 0.3 }, desc: "کوتاه، یک یا دو کلمه.", css: [".k-rings__label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "پیشرفت", sel: ".k-rings__item:last-child .k-rings__value", pin: { side: "bottom", at: 0.3 }, desc: "«۴ لیوان از ۸ لیوان»؛ مقدار دقیق همیشه متن است.", css: [".k-rings__value"], measure: ["font-size", "font-weight", "color"], contrast: true },
    ],
    states: [
      { key: "side", label: "راهنما کنار", desc: "پیش‌فرض." },
      { key: "bottom", label: "راهنما پایین", desc: "legend=\"bottom\" برای ستون باریک." },
      { key: "center", label: "با متن وسط", desc: "children وسط حلقه‌ها." },
      { key: "done", label: "کامل", desc: "بیشتر از هدف هم حلقهٔ کامل است؛ عدد واقعی در متن می‌ماند." },
      { key: "empty", label: "شروع روز", desc: "مقدار صفر فقط مسیر را نشان می‌دهد." },
    ],
    motion: [
      { key: "progress", label: "پیشرفت", desc: "حلقه‌ها با هم و آرام پر می‌شوند.", steps: [["wait", 300], ["click", "[data-target]"], ["wait", 1300], ["click", "[data-target]"], ["wait", 1300]] },
    ],
    a11y: {
      role: "فهرست <ul> با نام؛ خود نمودار aria-hidden است",
      keyboard: [],
      sr: ["هر هدف با نام و مقدار خوانده می‌شود: «آب، ۴ لیوان از ۸ لیوان».", "با legend=\"hidden\" راهنما فقط از دید پنهان می‌شود و صفحه‌خوان آن را می‌خواند."],
      target: ".k-rings__chart",
    },
  },
  "/docs/components/wheel-picker/": {
    parts: [
      { name: "ستون", sel: ".k-wheel", pin: { side: "top" }, desc: "spinbutton؛ با انگشت، چرخ ماوس یا کیبورد می‌چرخد.", css: [".k-wheel"], measure: ["height", "width"] },
      { name: "گزینهٔ وسط", sel: ".k-wheel:nth-child(2) .k-wheel__option[data-selected]", pin: { side: "bottom" }, desc: "مقدار انتخاب‌شده، روی نوار مشترک.", css: [".k-wheel__option", ".k-wheel__option[data-selected]"], measure: ["height", "font-size", "font-weight", "color"], contrast: true },
      { name: "نوار انتخاب", sel: ".k-wheels", pin: { side: "bottom", at: 0.05 }, desc: "یک نوار پشت همهٔ ستون‌ها، تا کل تاریخ یک مقدار دیده شود.", css: [".k-wheels"], measure: ["gap", "padding-inline"] },
    ],
    states: [
      { key: "date", label: "تاریخ", desc: "DateWheelPicker؛ طول ماه و کبیسه خودکار." },
      { key: "time", label: "ساعت", desc: "TimeWheelPicker؛ همیشه از چپ به راست." },
      { key: "decimal", label: "عدد اعشاری", desc: "dir=\"ltr\" با separator؛ «۶۸٫۵» مثل نوشتن." },
      { ...FOCUS, desc: "حلقه دور ردیف وسط همان ستون." },
      { key: "disabled", label: "غیرفعال", desc: "از Tab بیرون می‌رود." },
    ],
    motion: [
      { key: "spin", label: "چرخاندن", desc: "روی نزدیک‌ترین گزینه می‌ایستد؛ گزینه‌های دورتر مثل استوانه خم می‌شوند.", steps: [["wait", 300], ["wheel", ".k-wheel:nth-child(1)", 160], ["wait", 900], ["wheel", ".k-wheel:nth-child(2)", -120], ["wait", 900], ["click", ".k-wheel:nth-child(3) .k-wheel__option[data-selected] + .k-wheel__option"], ["wait", 900]] },
      { key: "keyboard", label: "کیبورد", desc: "↑↓ یک گزینه، ← در راست‌به‌چپ ستون بعد.", steps: [["wait", 300], ["key", "Tab"], ["wait", 400], ["key", "ArrowDown"], ["wait", 500], ["key", "ArrowDown"], ["wait", 500], ["key", "ArrowLeft"], ["wait", 400], ["key", "ArrowUp"], ["wait", 800]] },
    ],
    a11y: {
      role: "group با یک spinbutton برای هر ستون",
      keyboard: [["↑ ↓", "گزینهٔ قبلی و بعدی"], ["PageUp / PageDown", "پنج گزینه"], ["Home / End", "اول و آخر"], ["← →", "ستون کناری"], ["Tab", "ستون بعدی"]],
      sr: ["هر ستون نام و مقدار خودش را می‌گوید: «ماه، تیر».", "برای کاربری که تایپ را ترجیح می‌دهد، فیلد تاریخ را هم در دسترس بگذارید."],
      target: ".k-wheel__option[data-selected]",
    },
  },
  "/docs/components/persona/": {
    parts: [
      { name: "آواتار", sel: ".k-avatar", pin: { side: "top" }, desc: "تصویر یا حرف اول نام؛ برای صفحه‌خوان پنهان، چون نام کنارش هست.", css: [".k-avatar"], measure: ["width", "radius"] },
      { name: "نام", sel: ".k-persona__name", pin: { side: "top", at: 0.3 }, desc: "تنها متن لازم.", css: [".k-persona__name"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "خط دوم", sel: ".k-persona__secondary", pin: { side: "bottom", at: 0.3 }, desc: "سمت یا نام کاربری.", css: [".k-persona__secondary"], measure: ["font-size", "color"], contrast: true },
    ],
    states: [
      { key: "sm", label: "کوچک", desc: "ردیف جدول." },
      { key: "md", label: "متوسط", desc: "پیش‌فرض." },
      { key: "lg", label: "بزرگ و ستونی", desc: "size=\"lg\" با vertical و خط سوم." },
      { key: "hover", label: "پیوند، hover", desc: "با href نام زیرخط می‌گیرد.", act: "hover" },
      FOCUS,
    ],
    motion: [],
    a11y: {
      role: "متن ساده؛ با href یک پیوند",
      keyboard: [["Tab", "رفتن به پیوند (فقط با href)"], ["Enter", "باز کردن"]],
      sr: ["نام یک بار خوانده می‌شود، نه یک بار برای آواتار و یک بار برای متن.", "وضعیت با متن خوانده می‌شود: «آنلاین»."],
      target: ".k-persona",
    },
  },
  "/docs/components/info-label/": {
    video: { width: 560, height: 300 },
    parts: [
      { name: "برچسب", sel: ".k-label", pin: { side: "top", at: 0.7 }, desc: "<label> فیلد؛ زدنش فیلد را فوکوس می‌کند.", css: [".k-label"], measure: ["font-size", "font-weight", "color"], contrast: true },
      { name: "دکمهٔ توضیح", sel: ".k-info-label__button", pin: { side: "top" }, desc: "نامش «توضیح نام صاحب حساب» است.", css: [".k-info-label__button"], measure: ["width", "height", "radius", "color"], contrast: true },
      { name: "پنجره", sel: ".k-popover", pin: { side: "bottom", at: 0.2 }, desc: "همان Popover؛ می‌تواند پیوند داشته باشد.", css: [".k-popover"], measure: ["width", "radius", "bg"] },
    ],
    states: [
      { key: "default", label: "پیش‌فرض", desc: "آیکون کنار متن." },
      { key: "required", label: "لازم", desc: "ستاره پیش از آیکون." },
      { key: "hover", label: "hover", desc: "آیکون پررنگ می‌شود.", act: "hover" },
      FOCUS,
    ],
    motion: [
      { key: "open", label: "باز و بسته", desc: "با کلیک یا لمس باز می‌شود، نه با hover؛ Esc فوکوس را به آیکون برمی‌گرداند.", steps: [["wait", 300], ["click", ".k-info-label__button"], ["wait", 1100], ["key", "Escape"], ["wait", 700]] },
    ],
    a11y: {
      role: "label و دکمه‌ای که dialog غیرمودال باز می‌کند",
      keyboard: [["Tab", "رفتن به دکمهٔ توضیح"], ["Enter / Space", "باز کردن"], ["Esc", "بستن و برگشت به دکمه"]],
      sr: ["دکمه بیرون از <label> است تا نام فیلد شلوغ نشود.", "چیزی که بدون آن فیلد پر نمی‌شود را زیر فیلد بنویسید، نه داخل پنجره."],
      target: ".k-info-label__button",
    },
  },
  "/docs/components/link/": {
    parts: [
      { name: "داخل متن", sel: "p .k-link", pin: { side: "top" }, desc: "همیشه زیرخط دارد؛ فقط با رنگ از متن جدا نمی‌شود.", css: [".k-link"], measure: ["color", "font-weight"], contrast: true },
      { name: "هم‌رنگ متن", sel: ".k-link--subtle", pin: { side: "top" }, desc: "variant=\"subtle\" برای پانویس.", css: [".k-link", ".k-link--subtle"], measure: ["color"], contrast: true },
      { name: "تنها", sel: ".k-link--standalone", pin: { side: "bottom" }, desc: "variant=\"standalone\"؛ بیرون از متن، زیرخط با hover.", css: [".k-link", ".k-link--standalone"], measure: ["color", "font-weight", "gap"], contrast: true },
      { name: "آیکون بیرونی", sel: ".k-link svg", pin: { side: "bottom" }, desc: "external؛ صفحه‌خوان «در صفحهٔ تازه باز می‌شود» می‌خواند.", css: [".k-link svg"], measure: ["width"] },
    ],
    states: [
      { key: "inline", label: "داخل متن", desc: "پیش‌فرض." },
      { key: "standalone", label: "تنها", desc: "بدون زیرخط تا hover." },
      { key: "hover", label: "hover", desc: "رنگ یک پله پررنگ‌تر.", act: "hover" },
      FOCUS,
      { key: "external", label: "بیرونی", desc: "target=_blank و rel=\"noopener noreferrer\"." },
      { key: "disabled", label: "غیرفعال", desc: "href برداشته و aria-disabled گذاشته می‌شود." },
    ],
    motion: [],
    a11y: {
      role: "پیوند بومی <a href>",
      keyboard: [["Tab", "پیوند بعدی"], ["Enter", "باز کردن"]],
      sr: ["متن پیوند بدون جملهٔ اطراف هم معنا داشته باشد؛ نه «این‌جا».", "کاری که صفحه را عوض نمی‌کند دکمه است، نه پیوند."],
      target: ".k-link--standalone",
    },
  },
};

/** نام کوتاه صفحه، کلید نمونه‌ها و پوشهٔ رسانه */
export const specSlug = (path: string) => {
  const last = path.split("/").filter(Boolean).pop() ?? "";
  // صفحه‌های فارسی هم‌نام کامپوننت‌ها دارند (persian/input و components/input)
  return path.startsWith("/docs/persian/") ? `fa-${last}` : last;
};
