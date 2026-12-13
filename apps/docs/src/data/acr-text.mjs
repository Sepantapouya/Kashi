// متن‌های بلند گزارش دسترس‌پذیری (ACR) جدا از جدول معیارها؛ هم صفحهٔ سایت و هم scripts/acr/markdown.mjs از این می‌خوانند.
// GAPS همان فهرست docs-plan/a11y-gaps.md است؛ اگر کمبودی رفع شد از هر دو جا پاک کنید و سطح معیار را در acr.mjs به‌روز کنید.

// نام استاندارد اروپایی؛ رقم‌هایش جزء نام است و فارسی نمی‌شوند
const EN301549 = "EN 301 549";
import { toFaDigits } from "@kashi-ui/persian";

const n = (x) => (x ?? "?").toString();
/** عدد در متن فارسی با رقم فارسی */
const nf = (x) => toFaDigits(n(x));
const list = (a) => (a?.length ? a.map((p) => p.replace(/^(components|persian)\//, "")).join(", ") : "none");

export const NOTES = (r) => [
  `Evaluated version: ${r.version} of @kashi-ui/react, @kashi-ui/elements, @kashi-ui/vue, @kashi-ui/svelte, @kashi-ui/css and @kashi-ui/tokens (all Kashi packages share one version number), source commit ${r.commit}, evaluated ${r.evaluated}. This report supersedes no earlier report; it is the first Kashi ACR.`,
  "Fixed during this evaluation (included in the evaluated source and shipped in the release that follows 2.32.2): visible keyboard focus on read-only Input and on the selected tab of segmented Tabs; focus indicators in forced-colors mode for Slider, TreeView, OtpInput and PlateInput; Gallery with fixed columns overflowing at 320 px. The tables describe the behavior with these fixes. Each has a regression test in tests/interaction/a11y-regressions.spec.mjs.",
  "Kashi is a component library. WCAG conformance is defined for complete web pages, so a library cannot conform by itself. This report states, for each criterion, whether the components as shipped meet it when used as documented, and what the application developer must do. Each component was evaluated as rendered in the live examples of the reference documentation (kashi.sepantapouya.com/docs/components/ and /docs/persian/), which use the published packages.",
  "Vendor note on terms: the ITI definitions are used unchanged. In addition, \"Partially Supports\" is used where a component provides the mechanism but meeting the criterion depends on input from the developer (for example alt text, a label, or the contrast of a custom brand color). The remark names exactly what is required.",
  "Vue and Svelte packages are thin wrappers that render the Web Components of @kashi-ui/elements, so they inherit the results of @kashi-ui/elements. The documentation examples render React components and Web Components; both are covered by the automated tests.",
  "Section 508 and EN 301 549 are not evaluated in this report (it uses the WCAG edition of the template). For information: Revised Section 508 (E205.4) incorporates WCAG 2.0 Level A and AA, and EN 301 549 V3.2.1 clause 9 incorporates WCAG 2.1 Level A and AA; every one of those criteria is answered in the tables below. Their other clauses (for example EN 301 549 chapters 5, 11 and 12; Section 508 chapters 3, 5 and 6) were not evaluated.",
  "Assistive technology: screen reader testing (VoiceOver, NVDA, JAWS, TalkBack) was not performed for this version. Accessible names, roles and states were verified through the Chromium accessibility tree, axe-core and unit tests. Screen reader testing is the main planned addition to the next report.",
  "Platforms: evaluated in Google Chrome (desktop, macOS) via Playwright, at 1280 × 900 and 320 × 640 CSS px, in light, dark and high-contrast (prefers-contrast: more) themes, and in emulated forced-colors mode.",
];

export const METHODS = (r) => [
  `Automated, every live example: axe-core ${n(r.axe?.version)} with the wcag2a, wcag2aa, wcag21a, wcag21aa and wcag22aa rule sets, on ${n(r.axe?.pages)} documentation pages × ${n(r.axe?.themes)} themes (light, dark, high contrast) — ${n(r.axe?.passed)} page runs passed, ${n(r.axe?.failed)} failed (tests/a11y/axe.spec.mjs; known-issue list tests/a11y/known-issues.mjs is empty). Runs in continuous integration on every change.`,
  `Automated keyboard and focus tests with real key presses in a browser: ${n(r.keyboard?.passed)} passed, ${n(r.keyboard?.failed)} failed (tests/interaction/keyboard.spec.mjs, tests/interaction/components.spec.mjs). Runs in continuous integration.`,
  "Automated ARIA assertions on rendered markup: packages/react/test (including a11y.test.mjs) and packages/elements/test, part of npm test.",
  `Automated color contrast build gate: packages/tokens/contrast.mjs computes ${n(r.contrastPairs)} text/background and border pairs at WCAG AA (4.5:1 text, 3:1 non-text), ${n(r.highPairs)} high-contrast pairs at AAA (7:1) and ${n(r.chartPairs)} chart colors at 3:1. The build fails if any pair is below its minimum.`,
  `Automated checks written for this report (scripts/acr/evaluate.mjs), on ${n(r.evaluate?.pages)} pages and ${n(r.evaluate?.controls)} focusable controls: reflow at 320 CSS px (1.4.10), WCAG text-spacing overrides (1.4.12), target size with the spacing exception (2.5.8), visible focus indicator in normal and forced-colors mode (2.4.7), and focused control fully hidden (2.4.11).`,
  "Manual review by the maintainers, who know the components and their intended use: keyboard walk-through of the documentation examples in Chrome; form error flow (Form example); tooltip hover persistence with a scripted pointer; heading and label wording; source review of timing, gesture, drag, autocomplete and live-region behavior.",
  "Test method: Kashi's own method described above. No third-party audit has been performed.",
];

export const SCOPE_OUT = [
  "Kashi for Flutter (packages/flutter): a separate implementation for a different platform; not evaluated in this report.",
  "Kashi for WordPress (apps/wordpress): blocks and shortcodes that render @kashi-ui/elements; the rendered components are covered here, but the WordPress editor integration was not evaluated.",
  "Developer tools that do not render user interface for end users: @kashi-ui/persian, @kashi-ui/schemas, @kashi-ui/icons (icon data), @kashi-ui/font, @kashi-ui/tailwind, @kashi-ui/mcp, @kashi-ui/codemod, the ESLint and Stylelint plugins, the Figma plugins and the VS Code extension.",
  "The documentation website itself (navigation, search, theme builder) is not the product; only the component examples inside it were evaluated.",
];

export const DISCLAIMER =
  "This report describes the accessibility of the stated version of Kashi as evaluated on the stated date, to the best of the maintainers' knowledge. Kashi is provided under the MIT License \"as is\", without warranty of any kind. The report is not a guarantee that an application built with Kashi conforms to WCAG; that depends on the application. Corrections are welcome through the contact above.";

// کمبودهای واقعی که در این بررسی پیدا شد (هم‌زمان در docs-plan/a11y-gaps.md)
export const GAPS = [
  {
    sc: "2.5.7",
    en: "SortableList, Kanban, editable Gantt, ImageCropper (pan) and Splitter need dragging for pointer users. Keyboard alternatives exist and are tested; a single-pointer alternative (for example \"move up/down\" or \"move to column\" buttons or menu items, nudge buttons for the cropper, collapse buttons for the splitter) is still missing in both React and Web Components.",
    fa: "مرتب‌سازی در SortableList و Kanban، جابه‌جایی نوار در Gantt ویرایش‌پذیر، جابه‌جا کردن تصویر در ImageCropper و تغییر اندازهٔ Splitter برای کاربر موس و لمس فقط با کشیدن انجام می‌شود. راه کیبوردی هست و تست شده، ولی معیار 2.5.7 راه تک‌اشاره‌ای (مثلاً دکمه یا منوی «بالا/پایین» و «انتقال به ستون») می‌خواهد. هم در React و هم در وب کامپوننت.",
  },
  {
    sc: "1.3.1",
    en: "Fixed heading levels: Kanban column titles (h3), NotificationCenter (h2/h3), Scheduler (h2), Invoice (h2/h3) and PaymentReceipt (h2) cannot be re-levelled. Add a headingLevel (or as) prop like CardTitle has.",
    fa: "سطح عنوان ثابت: عنوان ستون Kanban (h3)، NotificationCenter (h2/h3)، Scheduler (h2)، Invoice (h2/h3) و PaymentReceipt (h2) قابل تغییر نیستند و در صفحه‌ای با ساختار دیگر، ترتیب عنوان‌ها را به هم می‌زنند. راه‌حل: prop سطح عنوان، مثل as در CardTitle.",
  },
  {
    sc: "1.1.1",
    en: "Web Components do not warn when an icon-only button has no accessible name (React <Button iconOnly> does, in development).",
    fa: "وب کامپوننت‌ها برای دکمهٔ فقط‌آیکونِ بدون نام هشدار نمی‌دهند (React در حالت توسعه هشدار می‌دهد).",
  },
  {
    sc: "1.3.5",
    en: "Input does not infer autocomplete from type (type=\"email\" → email, type=\"tel\" → tel). Developers must add it.",
    fa: "Input از روی type مقدار autocomplete را حدس نمی‌زند (مثلاً email برای type=\"email\")؛ توسعه‌دهنده باید خودش بگذارد.",
  },
];

/** شمارش سطح‌ها برای خلاصه */
export function summarize(criteria) {
  const out = {};
  for (const lvl of ["A", "AA", "AAA"]) {
    out[lvl] = { Supports: 0, "Partially Supports": 0, "Does Not Support": 0, "Not Applicable": 0, "Not Evaluated": 0 };
    for (const c of criteria.filter((c) => c.level === lvl)) out[lvl][c.c]++;
  }
  return out;
}

/** خط «Evaluation:» زیر توضیح هر معیار */
export const evidenceLine = (c, EV) => (c.ev?.length ? `Evaluation: ${c.ev.map((k) => EV[k]).join("; ")}.` : "");

export const FA = {
  title: "گزارش رسمی دسترس‌پذیری کاشی (خلاصهٔ فارسی)",
  intro: (r) => [
    `این خلاصهٔ فارسیِ «گزارش انطباق دسترس‌پذیری» (Accessibility Conformance Report، ACR) کاشی است. سند اصلی به انگلیسی و بر پایهٔ قالب رسمی VPAT® 2.5Rev نسخهٔ WCAG از ITI نوشته شده؛ همان سندی که بانک‌ها، سازمان‌های دولتی و شرکت‌های بزرگ پیش از خرید یا انتخاب یک ابزار می‌خواهند.`,
    `نسخهٔ ارزیابی‌شده: **\`${r.version}\`** (همهٔ پکیج‌ها یک شمارهٔ نسخه دارند)، تاریخ ارزیابی: \`${r.evaluated}\`، commit \`${r.commit}\`. معیارها: WCAG 2.2 سطح A و AA به‌طور کامل، و سطح AAA برای اطلاع.`,
    "کاشی کتابخانهٔ کامپوننت است، نه یک سایت آماده. پس گزارش می‌گوید هر کامپوننت، اگر طبق مستندات به کار رود، کدام معیار را برآورده می‌کند و کدام بخش بر عهدهٔ توسعه‌دهنده است.",
  ],
  fixed: [
    "فیلد فقط‌خواندنی (Input با readOnly) با فوکوس کیبورد هیچ نشانه‌ای نمی‌گرفت (2.4.7).",
    "زبانهٔ انتخاب‌شده در تب‌های segmented با فوکوس کیبورد حلقه نمی‌گرفت (2.4.7).",
    "در حالت کنتراست بالای ویندوز (forced-colors) حلقهٔ فوکوس اسلایدر، درخت، کد یک‌بارمصرف و پلاک دیده نمی‌شد، چون با سایه ساخته شده بود (2.4.7).",
    "گالری با تعداد ستون ثابت در عرض ۳۲۰ پیکسل اسکرول افقی می‌ساخت (1.4.10).",
  ],
  evidence: (r) => [
    `axe-core ${n(r.axe?.version)} روی همهٔ نمونه‌های زندهٔ ${nf(r.axe?.pages)} صفحه در سه تم (روشن، تیره، کنتراست بالا): ${nf(r.axe?.passed)} اجرا موفق، ${nf(r.axe?.failed)} ناموفق.`,
    `تست کیبورد با فشردن کلید واقعی در مرورگر: ${nf(r.keyboard?.passed)} موفق، ${nf(r.keyboard?.failed)} ناموفق.`,
    `کنترل کنتراست در بیلد: ${nf(r.contrastPairs)} جفت با معیار AA، ${nf(r.highPairs)} جفت کنتراست بالا با AAA، ${nf(r.chartPairs)} رنگ نمودار با ۳ به ۱.`,
    `بررسی‌های تازه برای همین گزارش (scripts/acr/evaluate.mjs) روی ${nf(r.evaluate?.controls)} کنترل: جاشدن در عرض ۳۲۰ پیکسل، فاصله‌گذاری متن، اندازهٔ هدف لمسی، دیده شدن فوکوس (عادی و forced-colors) و پنهان نشدن فوکوس.`,
    "بازبینی دستی در Chrome با کیبورد: جریان خطای فرم، ماندن تولتیپ زیر نشانگر، متن برچسب‌ها و عنوان‌ها، و بازبینی کد برای زمان‌بندی، کشیدن، autocomplete و اعلان‌های زنده.",
    "با صفحه‌خوان (VoiceOver، NVDA) در این نسخه آزمایش نشده؛ نام و نقش و حالت کنترل‌ها از درخت دسترس‌پذیری مرورگر، axe و تست‌های واحد بررسی شده‌اند. این اولین کار گزارش بعدی است.",
  ],
  partial: [
    "**متن جایگزین، برچسب و متن لینک (1.1.1، 2.4.4، 3.3.2، 2.4.6):** کامپوننت جایش را دارد، ولی متن را شما می‌دهید.",
    "**ساختار (1.3.1):** چند کامپوننت ترکیبی سطح عنوان ثابت دارند.",
    "**autocomplete (1.3.5):** فیلدهای ویژه (موبایل، کارت، کد پستی، OTP، رمز) خودشان دارند؛ Input عمومی را شما باید تنظیم کنید.",
    "**کنتراست (1.4.3، 1.4.11):** رنگ‌های خود کاشی در بیلد سنجیده می‌شوند؛ رنگ برند سفارشی شما نه.",
    "**کشیدن (2.5.7):** چند کامپوننت برای موس و لمس فقط با کشیدن کار می‌کنند. این کمبود واقعی کاشی است.",
    "**پرش از بلوک‌ها و زبان بخش‌ها (2.4.1، 3.1.2):** کاشی ابزارش را دارد (k-skip-link، لندمارک‌ها، dir)، ولی گذاشتنش در صفحه کار برنامهٔ شماست.",
  ],
  scope: [
    "Flutter و افزونهٔ وردپرس (محیط ویرایشگر) در این گزارش ارزیابی نشده‌اند؛ کامپوننت‌هایی که افزونهٔ وردپرس در صفحه می‌سازد همان وب کامپوننت‌های ارزیابی‌شده‌اند.",
    `Section 508 و ${EN301549} جدا ارزیابی نشده‌اند. چون هر دو معیارهای WCAG 2.0 و 2.1 سطح AA را در خود دارند، پاسخ آن معیارها در همین جدول‌هاست؛ بندهای دیگرشان ارزیابی نشده.`,
    "ابزارهای توسعه (پکیج persian، schemas، فونت، افزونه‌های Figma و VS Code و…) رابط کاربر نهایی نمی‌سازند و بیرون از دامنه‌اند.",
  ],
};
