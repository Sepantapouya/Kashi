import { test } from "node:test";
import assert from "node:assert/strict";
import { lintPersianText, hasPersianText, findBidiControls, logicalProperty, logicalValue, logicalTailwindClass, splitTailwindClass } from "../dist/index.js";

const Z = "‌";
const fix = (s, o) => {
  // همهٔ اصلاح‌ها تا پایدار شدن
  for (let r = 0; r < 5; r++) {
    const issues = lintPersianText(s, o);
    if (!issues.length) return s;
    let last = Infinity;
    for (const i of [...issues].reverse()) {
      if (i.end > last) continue;
      s = s.slice(0, i.start) + i.replacement + s.slice(i.end);
      last = i.start;
    }
  }
  return s;
};
const types = (s, o) => lintPersianText(s, o).map((i) => i.type);

test("lintPersianText: متن درست بی‌اشکال است", () => {
  for (const s of [
    `کتاب${Z}ها را می${Z}خوانم، خوبی؟`,
    "مثلاً خانهٔ مکرّر",
    "در Next.js 15 کار می‌کند",
    "نشانی https://example.com/a?b=1, و ایمیل a.b@example.com",
    "مقدار {count} و %s و ${x}",
    "<b>متن</b> و `npm i 12`",
    "Hello, world? 12",
    "ي",
    "۱،۲،۳ و ق.ظ",
    "پسوند ـها",
    `${Z}ها`,
    // از یافته‌های اجرای لینتر روی خود کاشی
    "پریست Tailwind 3 و 4، همگام با تم",
    "+98 و 0098 هم پذیرفته می‌شود.",
    "2026-03-21 یا 1405/01/01",
    "1 یا 16/9",
    "تایپی هم می‌پذیرد (۱۴۰۵/۸/۱۶ یا 1405-08-16).",
    "کوتاه‌تر از ۲۴ پیکسل نیست (معیار 2.5.8)؛",
    "لوگوی 1.1.1.1",
    "تاریخ میلادی معتبر نیست؛ مثلاً 2026-11-01",
    "سفارشی‌سازی بدون !important.",
    "ضصثقفغعهخحجچپشسیبلاتنمکگظطزرذدپوژ؟آ",
    "کپ هایت",
    "فیلتر سطل پسماند تر",
  ]) assert.deepEqual(lintPersianText(s), [], s);
});

test("lintPersianText: اصلاح‌ها", () => {
  assert.equal(fix("كتاب ها را مي خوانم"), `کتاب${Z}ها را می${Z}خوانم`);
  assert.equal(fix("سلام , خوبی ?"), "سلام، خوبی؟");
  assert.equal(fix("سلام،خوبی؟بله"), "سلام، خوبی؟ بله");
  assert.equal(fix("( متن ) « نقل »"), "(متن) «نقل»");
  assert.equal(fix("سال 1403 و ٤٥ مورد"), "سال ۱۴۰۳ و ۴۵ مورد");
  assert.equal(fix("۱۲ مورد", { digits: "latin" }), "12 مورد");
  assert.equal(fix("۱۲ مورد", { digits: false }), "۱۲ مورد");
  assert.equal(fix("سـلام"), "سلام");
  assert.equal(fix("کِتابََ", { diacritics: "all" }), "کتاب");
  assert.equal(fix("خسته ام"), `خسته${Z}ام`);
  assert.equal(fix("بزرگ ترین"), `بزرگ${Z}ترین`);
  assert.equal(fix("بیش تر و ساده تری"), `بیش${Z}تر و ساده${Z}تری`);
  assert.equal(fix("از 2 تا 5 روز"), "از ۲ تا ۵ روز");
  assert.equal(fix("30 درجه"), "۳۰ درجه");
  assert.equal(fix(`کتاب${Z}${Z}ها`), `کتاب${Z}ها`);
  assert.equal(fix(`کتاب${Z} خوب`), "کتاب خوب");
  assert.equal(fix("دانشگاه​ها"), `دانشگاه${Z}ها`);
  assert.equal(fix("ﺳﻼﻡ دنیا"), "سلام دنیا");
  assert.equal(fix("فارسی‏فارسی"), "فارسیفارسی");
});

test("lintPersianText: جای دقیق و نوع", () => {
  const [i] = lintPersianText("abc كتاب");
  assert.deepEqual(i, { type: "arabic-char", start: 4, end: 5, found: "ك", replacement: "ک" });
  assert.deepEqual(types("می شود"), ["missing-zwnj"]);
  assert.deepEqual(types("می و شراب"), []);
  assert.deepEqual(types("font-family: وزیر; color: red;"), []);
  assert.equal(hasPersianText("ي"), false);
  assert.equal(hasPersianText("سلام"), true);
});

test("findBidiControls", () => {
  const c = findBidiControls("a‮b‎c");
  assert.deepEqual(c.map((x) => [x.index, x.name, x.kind, x.escape]), [[1, "RLO", "override", "\\u202E"], [3, "LRM", "mark", "\\u200E"]]);
});

test("logicalProperty و logicalValue", () => {
  assert.equal(logicalProperty("margin-left"), "margin-inline-end");
  assert.equal(logicalProperty("margin-left", "ltr"), "margin-inline-start");
  assert.equal(logicalProperty("paddingRight"), "paddingInlineStart");
  assert.equal(logicalProperty("left"), "inset-inline-end");
  assert.equal(logicalProperty("border-right-color"), "border-inline-start-color");
  assert.equal(logicalProperty("border-top-left-radius"), "border-start-end-radius");
  assert.equal(logicalProperty("border-bottom-left-radius", "ltr"), "border-end-start-radius");
  assert.equal(logicalProperty("-webkit-padding-left"), "-webkit-padding-inline-end");
  assert.equal(logicalProperty("margin-top"), undefined);
  assert.equal(logicalValue("text-align", "right"), "start");
  assert.equal(logicalValue("float", "left"), "inline-end");
  assert.equal(logicalValue("clear", "left", "ltr"), "inline-start");
  assert.equal(logicalValue("text-align", "center"), undefined);
});

test("logicalTailwindClass", () => {
  assert.equal(logicalTailwindClass("ml-4"), "me-4");
  assert.equal(logicalTailwindClass("md:hover:-ml-4"), "md:hover:-me-4");
  assert.equal(logicalTailwindClass("!pr-2"), "!ps-2");
  assert.equal(logicalTailwindClass("pr-2!"), "ps-2!");
  assert.equal(logicalTailwindClass("left-0"), "inset-e-0");
  assert.equal(logicalTailwindClass("left-0", { inset: "start" }), "end-0");
  assert.equal(logicalTailwindClass("left-0", { dir: "ltr", inset: "start" }), "start-0");
  assert.equal(logicalTailwindClass("rounded-tl-lg"), "rounded-se-lg");
  assert.equal(logicalTailwindClass("rounded-r"), "rounded-s");
  assert.equal(logicalTailwindClass("border-l-[3px]"), "border-e-[3px]");
  assert.equal(logicalTailwindClass("ml-[calc(1px+2px)]"), "me-[calc(1px+2px)]");
  assert.equal(logicalTailwindClass("[&:hover]:ml-2"), "[&:hover]:me-2");
  assert.equal(logicalTailwindClass("tw-ml-2", { prefix: "tw-" }), "tw-me-2");
  assert.equal(logicalTailwindClass("ml-2", { prefix: "tw-" }), undefined);
  assert.equal(logicalTailwindClass("bg-left"), undefined);
  assert.equal(logicalTailwindClass("mx-2"), undefined);
  assert.deepEqual(splitTailwindClass("md:[&>a]:-ml-2!"), { variants: "md:[&>a]:", important: "suffix", negative: true, base: "ml-2" });
});

test("نقل‌قول لاتین در «» دست نمی‌خورد", () => {
  assert.deepEqual(types("مقدار پیش‌فرض «0, 50, 100» است"), []);
  assert.deepEqual(types("برای دیدن میانبرها کلید «?» را بزنید"), []);
  assert.deepEqual(types("خط‌های «2,4-6» برجسته می‌شوند"), []);
  // نقل‌قول فارسی همچنان بررسی می‌شود
  assert.deepEqual(types("واژهٔ «كتاب» را ببینید"), ["arabic-char"]);
});

test("واژهٔ فارسی در جملهٔ لاتین", () => {
  assert.deepEqual(types("the word كتاب, not كتاب?"), ["arabic-char", "arabic-char"]);
  assert.deepEqual(types("use «کتاب‌ها», not the spaced form"), []);
  // جملهٔ فارسی همچنان
  assert.deepEqual(types("سلام, خوبی?"), ["latin-punctuation", "latin-punctuation"]);
});

test("lintPersianText: موارد مرزی (کشیده و اعراب کنار حرف عربی، ارقام، «تر» و پسوندها، علامت‌ها)", () => {
  const got = (s, o) => lintPersianText(s, o).map((i) => [i.type, i.replacement]);
  // حرف عربی چسبیده به کشیده یا اعراب هم حرف است
  assert.deepEqual(got("كـتاب"), [["arabic-char", "ک"], ["kashida", ""]]);
  assert.deepEqual(got("يَک"), [["arabic-char", "ی"]]);
  // ارقام عربی به ارقام خواسته‌شده؛ ارقام فارسی وقتی لاتین خواسته شده
  assert.deepEqual(got("عدد ٢٣", { digits: "latin" }), [["digit", "23"]]);
  assert.deepEqual(got("عدد ٢٣", { digits: "fa" }), [["digit", "۲۳"]]);
  assert.deepEqual(got("عدد ۲۳", { digits: "latin" }), [["digit", "23"]]);
  // «تر» فقط پس از صفت‌های رایج پسوند است («پسماند تر» یعنی خیس)؛ «ای» پس از «نه» پسوند نیست
  assert.deepEqual(got("پسماند تر"), []);
  assert.deepEqual(got("بزرگ تر"), [["missing-zwnj", Z]]);
  assert.deepEqual(got("نه ای"), []);
  assert.deepEqual(got("خانه ای"), [["missing-zwnj", Z]]);
  // نیم‌فاصله پس از اعراب یا کشیده بی‌جا نیست
  assert.deepEqual(got(`کتابِ${Z}ها`), []);
  assert.deepEqual(got(`ـ${Z}ها`), []);
  // نقطه و دونقطه داخل عدد و متن لاتین دست نمی‌خورند؛ ویرگول لاتین پیش از حرف فارسی، و فاصلهٔ پیش از «،»
  assert.deepEqual(got("نسخهٔ 1.2 و a:b"), []);
  assert.deepEqual(got("سلام ,دنیا"), [["latin-punctuation", "،"]]);
  assert.deepEqual(got("سلام ، دنیا"), [["space-before-punctuation", ""]]);
  // متن بدون فارسی بررسی نمی‌شود
  assert.deepEqual(got(`x${Z}${Z}y`), []);
});

test("lintPersianText: کد کنار متن فارسی دست نمی‌خورد، علامت‌های اشتباه اصلاح می‌شوند", () => {
  const got = (s, o) => lintPersianText(s, o).map((i) => [i.type, i.replacement]);
  // رقم لاتین چسبیده یا کنار کلمهٔ فارسی
  assert.deepEqual(got("سال1403 خوب بود", { digits: "fa" }), [["digit", "۱۴۰۳"]]);
  assert.deepEqual(got("سال 1403"), [["digit", "۱۴۰۳"]]);
  // نام فایل، نسبت، سه‌نقطه، !important و پارامتر نشانی کد یا داده‌اند
  for (const s of ["فایل .gitignore را ببین", "نسبت :1 است", "پایان ..", "قانون !important را نگذار", "خب ,۱۲ تا", "بیا ?x=1 را", "color: red; رنگ", "یک ;۱"]) {
    assert.deepEqual(got(s), [], s);
  }
  assert.deepEqual(got("رنگ; آبی"), [["latin-punctuation", "؛"]]);
  assert.deepEqual(got("سلام،دنیا"), [["missing-space-after-punctuation", " "]]);
  assert.deepEqual(got("سلام ( دنیا )"), [["space-before-punctuation", ""], ["space-before-punctuation", ""]]);
});
