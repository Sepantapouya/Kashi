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
};

/** نام کوتاه صفحه، کلید نمونه‌ها و پوشهٔ رسانه */
export const specSlug = (path: string) => path.split("/").filter(Boolean).pop() ?? "";
