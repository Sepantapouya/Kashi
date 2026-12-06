// تست همهٔ قانون‌ها با RuleTester خود ESLint، روی ESLint 10 و ESLint 9
import { describe, it } from "node:test";
import { RuleTester as RuleTester10 } from "eslint";
import { RuleTester as RuleTester9 } from "eslint-v9";
import tsParser from "@typescript-eslint/parser";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import plugin from "../dist/index.js";

const ZWNJ = "‌";
const jsx = { languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } };
const ts = { languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } } };
const vue = { files: ["**/*.vue"], languageOptions: { parser: vueParser } };
const svelte = { files: ["**/*.svelte"], languageOptions: { parser: svelteParser } };

/** هر مورد: {code, output?, errors?, options?, settings?, config?, filename?} */
const cases = {
  "no-arabic-chars": {
    valid: [
      'const s = "کتاب یک";',
      // یک «ي» تنها داده است (جدول تبدیل)، نه متن
      'const map = { "ي": "ی", "ك": "ک" };',
      'const ARABIC_YEH = "ي";',
      // مقایسه و replace دادهٔ ورودی است
      's.replace("كتاب", "کتاب");',
      'if (word === "كتاب") {}',
      'import x from "./كتاب.js";',
      'const s = String.raw`كتاب`;',
      // داخل <code> متن نیست
      { code: "<code>كتاب</code>", ...jsx },
      // lang عربی
      { code: '<p lang="ar">كتاب عربي</p>', ...jsx },
      // ﷼ نماد ریال است
      'const s = "۱۰۰ ﷼ قیمت";',
    ],
    invalid: [
      { code: 'const s = "كتاب";', output: 'const s = "کتاب";', errors: 1 },
      { code: "const s = 'علي';", output: "const s = 'علی';", errors: 1 },
      { code: 'const s = "موسى و يك";', output: 'const s = "موسی و یک";', errors: 2 },
      { code: "const s = `سلام ${name} كجايي`;", output: "const s = `سلام ${name} کجایی`;", errors: 2 },
      { code: "<p>كتاب</p>", output: "<p>کتاب</p>", errors: 1, ...jsx },
      { code: '<img alt="عكس" />', output: '<img alt="عکس" />', errors: 1, ...jsx },
      { code: '<input placeholder={"نام كامل"} />', output: '<input placeholder={"نام کامل"} />', errors: 1, ...jsx },
      { code: '<Field label="شماره كارت" />', output: '<Field label="شماره کارت" />', errors: 1, ...jsx },
      // شکل نمایشی از PDF
      { code: 'const s = "ﺳﻼﻡ دنیا";', output: 'const s = "سلام دنیا";', errors: 1 },
      { code: 'const s: string = "كتاب";', output: 'const s: string = "کتاب";', errors: 1, ...ts },
    ],
  },
  "persian-digits": {
    valid: [
      'const s = "۱۲ سفارش";',
      // کنار کلمهٔ لاتین
      'const s = "در Next.js 15 کار می‌کند";',
      'const s = "Tailwind 4";',
      'const s = "اندازهٔ 16px";',
      // نشانی و ایمیل
      'const s = "نشانی https://example.com/page/2 را ببینید";',
      'const s = "ایمیل user123@mail.com";',
      'const s = "مقدار {count} و %1$s";',
      'const s = "شناسه #123 فارسی";',
      { code: 'const s = "1403 سال";', options: [{ prefer: "latin" }] },
      { code: "<code>سال 1403</code>", ...jsx },
    ],
    invalid: [
      { code: 'const s = "12 سفارش";', output: 'const s = "۱۲ سفارش";', errors: [{ messageId: "toPersian" }] },
      { code: 'const s = "سال1403";', output: 'const s = "سال۱۴۰۳";', errors: 1 },
      { code: 'const s = "تاریخ 1403/01/02 است";', output: 'const s = "تاریخ ۱۴۰۳/۰۱/۰۲ است";', errors: 3 },
      { code: 'const s = "عدد ٤٥٦ عربی";', output: 'const s = "عدد ۴۵۶ عربی";', errors: 1 },
      { code: 'const s = "۱۲ سفارش";', output: 'const s = "12 سفارش";', options: [{ prefer: "latin" }], errors: [{ messageId: "toLatin" }] },
      { code: "<p>3 روز مانده</p>", output: "<p>۳ روز مانده</p>", errors: 1, ...jsx },
    ],
  },
  zwnj: {
    valid: [
      `const s = "می${ZWNJ}شود";`,
      `const s = "کتاب${ZWNJ}ها";`,
      // «می و» حرف ربط است
      'const s = "می و شراب";',
      // «ها» پس از یک حرف
      'const s = "و ها";',
      'const s = "که ای";',
      "const s = `${count} ها`;",
      "const s = `می ${verb}`;",
    ],
    invalid: [
      { code: 'const s = "می شود";', output: `const s = "می${ZWNJ}شود";`, errors: [{ messageId: "missing" }] },
      { code: 'const s = "نمی خواهم";', output: `const s = "نمی${ZWNJ}خواهم";`, errors: 1 },
      { code: 'const s = "کتاب ها";', output: `const s = "کتاب${ZWNJ}ها";`, errors: 1 },
      { code: 'const s = "بزرگ ترین";', output: `const s = "بزرگ${ZWNJ}ترین";`, errors: 1 },
      { code: 'const s = "خسته ام";', output: `const s = "خسته${ZWNJ}ام";`, errors: 1 },
      { code: 'const s = "دانشگاه​ها";', output: `const s = "دانشگاه${ZWNJ}ها";`, errors: [{ messageId: "zwsp" }] },
      { code: "<p>این ها را می بینید</p>", output: `<p>این${ZWNJ}ها را می${ZWNJ}بینید</p>`, errors: 2, ...jsx },
    ],
  },
  "no-invalid-zwnj": {
    valid: [`const s = "می${ZWNJ}شود";`, `const suffix = "${ZWNJ}ها";`, `const s = "خانه${ZWNJ}ای";`],
    invalid: [
      { code: `const s = "کتاب${ZWNJ}${ZWNJ}ها";`, output: `const s = "کتاب${ZWNJ}ها";`, errors: 1 },
      { code: `const s = "کتاب${ZWNJ} خوب";`, output: 'const s = "کتاب خوب";', errors: 1 },
      { code: `const s = "پایان${ZWNJ}.";`, output: 'const s = "پایان.";', errors: 1 },
      { code: `const s = "فارسی${ZWNJ}English";`, output: 'const s = "فارسیEnglish";', errors: 1 },
    ],
  },
  "punctuation-spacing": {
    valid: [
      'const s = "سلام، خوبی؟";',
      'const s = "ادامه دارد ...";',
      'const s = "ق.ظ و ب.ظ";',
      'const s = "نسخهٔ .NET";',
      'const s = "۱،۲،۳";',
    ],
    invalid: [
      { code: 'const s = "سلام ، خوبی ؟";', output: 'const s = "سلام، خوبی؟";', errors: [{ messageId: "before" }, { messageId: "before" }] },
      { code: 'const s = "سلام،خوبی؟بله";', output: 'const s = "سلام، خوبی؟ بله";', errors: [{ messageId: "after" }, { messageId: "after" }] },
      { code: 'const s = "( متن )";', output: 'const s = "(متن)";', errors: 2 },
      { code: 'const s = "« متن »";', output: 'const s = "«متن»";', errors: 2 },
    ],
  },
  "persian-punctuation": {
    valid: [
      'const s = "1,000 تومان";',
      'const s = "نشانی /search?q=کتاب";',
      'const s = "font-family: وزیر; color: red;";',
      'const s = "Hello, world";',
    ],
    invalid: [
      { code: 'const s = "سلام, خوبی?";', output: 'const s = "سلام، خوبی؟";', errors: 2 },
      { code: 'const s = "اول; دوم";', output: 'const s = "اول؛ دوم";', errors: 1 },
      { code: "<p>آماده‌اید?</p>", output: "<p>آماده‌اید؟</p>", errors: 1, ...jsx },
    ],
  },
  "no-kashida": {
    valid: ['const s = "پسوند ـها";', 'const s = "سلام";'],
    invalid: [
      { code: 'const s = "سـلام";', output: 'const s = "سلام";', errors: 1 },
      { code: 'const s = "تخفیـــف ویژه";', output: 'const s = "تخفیف ویژه";', errors: 1 },
    ],
  },
  "no-extra-diacritics": {
    valid: ['const s = "مثلاً خانهٔ مکرّر";', 'const s = "کِشتی";', { code: 'const s = "مثلاً خانهٔ";', options: [{ mode: "all" }] }],
    invalid: [
      { code: 'const s = "کتابَََ";', output: 'const s = "کتابَ";', errors: 1 },
      { code: 'const s = "سلام َ دنیا";', output: 'const s = "سلام  دنیا";', errors: 1 },
      { code: 'const s = "کِشتی";', output: 'const s = "کشتی";', options: [{ mode: "all" }], errors: 1 },
      { code: 'const s = "کِشتیّ";', output: 'const s = "کِشتی";', options: [{ mode: "all", allow: "ِ" }], errors: 1 },
    ],
  },
  "no-bidi-control": {
    valid: [
      'const s = "\\u202E";',
      // LRM کنار رقم اثر دارد
      'const s = "‎+98 912";',
      'const s = "فارسی";',
    ],
    invalid: [
      { code: 'const s = "admin‮";', output: 'const s = "admin\\u202E";', errors: [{ messageId: "control" }] },
      { code: "const s = `a⁧b`;", output: "const s = `a\\u2067b`;", errors: 1 },
      { code: "<p>a⁨b</p>", output: "<p>a&#x2068;b</p>", errors: 1, ...jsx },
      {
        code: "// ‮ comment\nconst x = 1;",
        output: null,
        errors: [{ messageId: "control", suggestions: [{ messageId: "remove", output: "//  comment\nconst x = 1;" }] }],
      },
      { code: 'const s = "فارسی‏فارسی";', output: 'const s = "فارسیفارسی";', errors: [{ messageId: "uselessMark" }] },
      { code: 'const s = "۱‎‎۲";', output: 'const s = "۱‎۲";', errors: 1 },
      { code: "const x = 1; // ‏", output: "const x = 1; // ", errors: [{ messageId: "uselessMark" }] },
    ],
  },
  "html-dir-lang": {
    valid: [
      { code: '<html lang="fa" dir="rtl"><body /></html>', ...jsx },
      { code: "<html {...props}><body /></html>", ...jsx },
      { code: "<div />", ...jsx },
      { code: '<html lang="en" dir="ltr" />', ...jsx },
    ],
    invalid: [
      { code: "<html><body /></html>", output: '<html lang="fa" dir="rtl"><body /></html>', errors: [{ messageId: "missingLang" }, { messageId: "missingDir" }], ...jsx },
      { code: '<html lang="fa" />', output: '<html dir="rtl" lang="fa" />', errors: [{ messageId: "missingDir" }], ...jsx },
      { code: '<html lang="fa" dir="ltr" />', output: '<html lang="fa" dir="rtl" />', errors: [{ messageId: "mismatch" }], ...jsx },
      { code: "<html />", output: '<html lang="en" dir="ltr" />', options: [{ dir: "ltr" }], errors: 2, ...jsx },
      { code: "<html />", output: '<html lang="ar" dir="rtl" />', options: [{ lang: "ar" }], errors: 2, ...jsx },
    ],
  },
  "no-physical-style": {
    valid: [
      { code: "<div style={{ marginInlineStart: 8, textAlign: 'start' }} />", ...jsx },
      // مختصات اندازه‌گیری‌شده با JS
      { code: "<div style={{ left: x, top: y }} />", ...jsx },
      // وسط‌چین
      { code: "<div style={{ left: '50%', transform: 'translateX(-50%)' }} />", ...jsx },
      { code: "<div sx={{ ml: 2, marginLeft: 3 }} />", ...jsx },
    ],
    invalid: [
      { code: "<div style={{ marginLeft: 8 }} />", output: "<div style={{ marginInlineEnd: 8 }} />", errors: [{ messageId: "property" }], ...jsx },
      { code: "<div style={{ paddingRight: 8 }} />", output: "<div style={{ paddingInlineStart: 8 }} />", errors: 1, ...jsx },
      { code: "<div style={{ left: 0 }} />", output: "<div style={{ insetInlineEnd: 0 }} />", errors: 1, ...jsx },
      { code: "<div style={{ 'margin-left': 8 }} />", output: "<div style={{ 'margin-inline-end': 8 }} />", errors: 1, ...jsx },
      { code: "<div style={{ borderTopLeftRadius: 4 }} />", output: "<div style={{ borderStartEndRadius: 4 }} />", errors: 1, ...jsx },
      { code: "<div style={{ textAlign: 'right' }} />", output: "<div style={{ textAlign: 'start' }} />", errors: [{ messageId: "value" }], ...jsx },
      { code: "<div style={{ float: \"left\" }} />", output: "<div style={{ float: \"inline-end\" }} />", errors: 1, ...jsx },
      { code: "<div style={{ direction: 'rtl' }} />", output: null, errors: [{ messageId: "direction" }], ...jsx },
      { code: "<div style={{ marginLeft: 8 }} />", output: "<div style={{ marginInlineStart: 8 }} />", settings: { kashi: { direction: "ltr" } }, errors: 1, ...jsx },
      { code: "<div sx={{ marginLeft: 8 }} />", output: "<div sx={{ marginInlineEnd: 8 }} />", options: [{ attributes: ["sx"] }], errors: 1, ...jsx },
      { code: "<div style={{ left: x }} />", output: "<div style={{ insetInlineEnd: x }} />", options: [{ ignoreComputedPosition: false }], errors: 1, ...jsx },
      // جهت خود عنصر بر جهت پروژه مقدم است
      { code: "<code dir=\"ltr\" style={{ textAlign: 'left' }} />", output: "<code dir=\"ltr\" style={{ textAlign: 'start' }} />", errors: 1, ...jsx },
      { code: "<code style={{ direction: 'ltr', marginLeft: 4 }} />", output: "<code style={{ direction: 'ltr', marginInlineStart: 4 }} />", errors: [{ messageId: "direction" }, { messageId: "property" }], ...jsx },
    ],
  },
  "tailwind-logical": {
    valid: [
      { code: '<div className="ms-4 pe-2 text-start inset-s-0 rounded-s-lg" />', ...jsx },
      // جهت دستی
      { code: '<div className="ml-4 rtl:mr-4 rtl:ml-0" />', ...jsx },
      // وسط‌چین
      { code: '<div className="absolute left-1/2 -translate-x-1/2" />', ...jsx },
      { code: '<div className="translate-x-0" />', ...jsx },
      { code: '<div className="bg-left text-lg" />', ...jsx },
      { code: 'const x = "ml-4";' },
      { code: '<div className="tw-ml-4" />', settings: { kashi: { tailwind: { prefix: "tw-" } } }, output: null, errors: 0, ...jsx, skip: true },
    ].filter((c) => !c.skip),
    invalid: [
      { code: '<div className="ml-4" />', output: '<div className="me-4" />', errors: [{ messageId: "physical" }], ...jsx },
      { code: '<div className="md:hover:-ml-4 pr-2" />', output: '<div className="md:hover:-me-4 ps-2" />', errors: 2, ...jsx },
      { code: '<div className="left-0 right-4" />', output: '<div className="inset-e-0 inset-s-4" />', errors: 2, ...jsx },
      { code: '<div className="left-0" />', output: '<div className="end-0" />', settings: { kashi: { tailwind: { version: "4.1" } } }, errors: 1, ...jsx },
      { code: '<div className="start-0" />', output: '<div className="inset-s-0" />', settings: { kashi: { tailwind: { version: "4.3" } } }, errors: [{ messageId: "removed" }], ...jsx },
      { code: '<div className="text-right float-left rounded-tl-lg border-l-2 border-r-red-500" />', output: '<div className="text-start float-end rounded-se-lg border-e-2 border-s-red-500" />', errors: 5, ...jsx },
      { code: '<div className="ml-2!" />', output: '<div className="me-2!" />', errors: 1, ...jsx },
      { code: "<div className={cn('ml-4', active && 'pl-2', { 'mr-1': x })} />", output: "<div className={cn('me-4', active && 'pe-2', { 'ms-1': x })} />", errors: 3, ...jsx },
      { code: "const button = cva('ml-2', { variants: { size: { sm: 'pr-1' } } });", output: "const button = cva('me-2', { variants: { size: { sm: 'ps-1' } } });", errors: 2 },
      { code: "<div className={`ml-4 ${x}`} />", output: "<div className={`me-4 ${x}`} />", errors: 1, ...jsx },
      { code: '<div className="translate-x-4" />', output: null, errors: [{ messageId: "translate" }], ...jsx },
      { code: '<div className="space-x-4" />', output: null, settings: { kashi: { tailwind: { version: 3 } } }, errors: [{ messageId: "spaceX" }], ...jsx },
      { code: '<div className="ml-4" />', output: '<div className="ms-4" />', settings: { kashi: { direction: "ltr" } }, errors: 1, ...jsx },
      { code: '<div className="tw-ml-4" />', output: '<div className="tw-me-4" />', settings: { kashi: { tailwind: { prefix: "tw-" } } }, errors: 1, ...jsx },
    ],
  },
  "directional-icon": {
    valid: [
      { code: "<IconArrowLeft mirror />", ...jsx },
      { code: '<ChevronRight className="rtl:-scale-x-100" />', ...jsx },
      { code: "<svg data-k-mirror />", ...jsx },
      { code: "<IconArrowUpRight />", ...jsx },
      { code: "<ArrowLeftRight />", ...jsx },
      { code: "<IconChevronDown />", ...jsx },
      { code: "<ArrowLeft {...props} />", ...jsx },
      { code: '<div dir="ltr"><ArrowRight /></div>', ...jsx },
      { code: '<Icon name="arrow-left" mirror />', ...jsx },
      { code: "<ArrowLeft className={iconClass} />", ...jsx },
    ],
    invalid: [
      { code: "<IconArrowLeft />", errors: [{ messageId: "unmirrored" }], ...jsx },
      { code: "<ChevronRightIcon className='h-4 w-4' />", errors: 1, ...jsx },
      { code: "<ArrowBackIos />", errors: 1, ...jsx },
      { code: "<Icons.ChevronLeft />", errors: 1, ...jsx },
      { code: "<FaArrowRight />", errors: 1, ...jsx },
      { code: '<Icon name="chevron-left" />', errors: 1, ...jsx },
      { code: "<NextIcon />", options: [{ components: ["^NextIcon$"] }], errors: 1, ...jsx },
    ],
  },
  "prefer-kashi-validators": {
    valid: [
      "const re = /^\\d+$/;",
      "const zip = /^\\d{5}$/;",
      // ده رقم بدون نام مرتبط
      "const re = /^\\d{10}$/;",
      's.replace(/a/g, "b");',
    ],
    invalid: [
      { code: "const ok = /^09\\d{9}$/.test(value);", errors: [{ messageId: "validator" }] },
      { code: "const re = /^(\\+98|0)?9\\d{9}$/;", errors: 1 },
      { code: "const nationalIdRe = /^\\d{10}$/;", errors: 1 },
      { code: "if (/^\\d{10}$/.test(codeMelli)) {}", errors: 1 },
      { code: "const postalCode = /^\\d{5}-?\\d{5}$/;", errors: 1 },
      { code: "const cardRe = /^\\d{16}$/;", errors: 1 },
      { code: "const sheba = /^IR\\d{24}$/;", errors: 1 },
      { code: 'const re = new RegExp("^09[0-9]{9}$");', errors: 1 },
      { code: "s.replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 1776);", errors: [{ messageId: "helper" }] },
      { code: 's.replace(/\\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);', errors: [{ messageId: "helper" }] },
      { code: 's.replace(/ي/g, "ی").replace(/ك/g, "ک");', errors: 2 },
    ],
  },
  "prefer-tokens": {
    valid: [
      { code: "<div style={{ color: 'var(--k-text-primary)', margin: 3 }} />", ...jsx },
      { code: "<div style={{ color: '#123457' }} />", ...jsx },
      // سفید خالص، خط مو و مختصات
      { code: "<div style={{ color: '#fff', gap: '2px', top: '1rem' }} />", ...jsx },
    ],
    invalid: [
      {
        code: "<div style={{ color: '#0fa89b' }} />",
        errors: [{ messageId: "color", suggestions: [{ messageId: "use", output: "<div style={{ color: 'var(--k-firoozeh-500)' }} />" }] }],
        ...jsx,
      },
      {
        code: "<div style={{ padding: '1rem' }} />",
        errors: [{ messageId: "size", suggestions: [{ messageId: "use", output: "<div style={{ padding: 'var(--k-space-4)' }} />" }] }],
        ...jsx,
      },
      {
        code: "<div style={{ borderRadius: '12px' }} />",
        errors: [{ messageId: "size", suggestions: [{ messageId: "use", output: "<div style={{ borderRadius: 'var(--k-radius-md)' }} />" }] }],
        ...jsx,
      },
    ],
  },
  "no-unknown-token": {
    valid: [
      'const c = "var(--k-bg-brand)";',
      '<div className="bg-[var(--k-text-primary)]" />',
      'const s = { "--k-my-thing": 1, color: "var(--k-my-thing)" };',
      "const c = `var(--k-chart-${i})`;",
      'const c = "var(--k-text-" + tone + ")";',
      'const f = "var(--k-font-kashi-fanum)";',
      { code: 'const c = "var(--k-custom-x)";', options: [{ allow: ["^--k-custom-"] }] },
    ].map((c) => (typeof c === "string" ? { code: c, ...jsx } : { ...c, ...jsx })),
    invalid: [
      {
        code: 'const c = "var(--k-bg-brnd)";',
        errors: [{ messageId: "unknown", suggestions: [{ messageId: "replace", output: 'const c = "var(--k-bg-brand)";' }] }],
      },
      { code: '<div className="text-[var(--k-text-primery)]" />', errors: [{ messageId: "unknown", suggestions: 1 }], ...jsx },
    ],
  },
};

// Vue و Svelte
const templateCases = {
  "no-arabic-chars": {
    valid: [
      { code: '<template><code>كتاب</code></template>', filename: "a.vue", ...vue },
      { code: '<template><p class="كتاب">x</p></template>', filename: "a.vue", ...vue },
    ],
    invalid: [
      { code: '<template><p title="عكس">كتاب</p></template>', output: '<template><p title="عکس">کتاب</p></template>', filename: "a.vue", errors: 2, ...vue },
      { code: '<template><p>{{ "كتاب" }}</p></template>', output: '<template><p>{{ "کتاب" }}</p></template>', filename: "a.vue", errors: 1, ...vue },
      { code: '<p title="عكس">كتاب</p>', output: '<p title="عکس">کتاب</p>', filename: "a.svelte", errors: 2, ...svelte },
    ],
  },
};

function run(RuleTester, label) {
  RuleTester.describe = describe;
  RuleTester.it = it;
  RuleTester.itOnly = it.only;
  const tester = new RuleTester();
  for (const [name, { valid, invalid }] of Object.entries(cases)) {
    describe(`${label}: kashi/${name}`, () => {
      tester.run(name, plugin.rules[name], {
        valid: valid.map((c) => (typeof c === "string" ? { code: c, ...jsx } : c)),
        invalid: invalid.map((c) => ({ output: c.output === undefined ? null : c.output, ...c })),
      });
    });
  }
  for (const [name, { valid, invalid }] of Object.entries(templateCases)) {
    describe(`${label}: kashi/${name} (Vue, Svelte)`, () => {
      tester.run(name, plugin.rules[name], { valid, invalid });
    });
  }
}

run(RuleTester10, "ESLint 10");
run(RuleTester9, "ESLint 9");
