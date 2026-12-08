// تست قانون‌ها با stylelint.lint خود Stylelint: هشدارها، و خروجی --fix
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import stylelint from "stylelint";
import postcssScss from "postcss-scss";
import plugins from "../dist/index.js";

const ZWNJ = "‌";
const major = globalThis.__KASHI_STYLELINT_MAJOR ?? 18;

async function lint(rule, code, options = true, { fix = false, syntax } = {}) {
  const res = await stylelint.lint({
    code,
    config: { plugins, rules: { [`kashi/${rule}`]: options } },
    fix,
    ...(syntax ? { customSyntax: syntax } : {}),
  });
  const r = res.results[0];
  const invalid = r.invalidOptionWarnings ?? [];
  assert.deepEqual(invalid, [], "گزینهٔ نامعتبر");
  return { warnings: r.warnings.filter((w) => w.rule === `kashi/${rule}`), output: res.code ?? res.output };
}

/** هر مورد: [code, expectedWarnings, fixedOutput?, options?] */
const cases = {
  "use-logical-properties": {
    accept: [
      ".a { margin-inline-start: 1rem; inset-inline-end: 0; }",
      ".a { margin: 0 1rem; padding: 1px 2px 3px; }",
      ".a { margin: 1px 2px 3px 2px; }",
      // وسط‌چین
      ".a { position: absolute; left: 50%; transform: translateX(-50%); }",
      ".a { left: 50%; translate: -50% 0; }",
      // جهت را خودش مدیریت می‌کند
      ".a:dir(rtl) { right: 0; }",
      "[dir=ltr] .a { margin-left: 4px; }",
      // سمت فیزیکی در selector آمده است
      '.tip[data-side="left"]::after { left: 100%; border-left-color: red; }',
      // مختصات اندازه‌گیری‌شده با JS
      ".menu { top: var(--_y); left: var(--_x); }",
      ".a { --margin-left: 4px; }",
      ".a { border-radius: 4px 4px 0 0; }",
      ".a { border-radius: 8px; }",
      // وسط‌چین با inset
      ".a { position: absolute; inset: 50% auto auto 50%; translate: -50% -50%; }",
      // left: auto قاعدهٔ فیزیکی دیگری را خنثی می‌کند
      ".a { left: auto; }",
      // بخش افقی را padding-inline بازنویسی می‌کند
      ".a { padding: 1px 2px 1px 4px; padding-inline: 4px 2px; }",
      // عنصر چپ‌به‌راست ثابت و بلوک کد
      ".a { direction: ltr; padding-left: 1rem; }",
      ".k-code__pre { padding-right: 3rem; }",
    ],
    reject: [
      [".a { margin-left: 4px; }", 1, ".a { margin-inline-end: 4px; }"],
      [".a { padding-right: 4px; }", 1, ".a { padding-inline-start: 4px; }"],
      [".a { margin-left: 4px; }", 1, ".a { margin-inline-start: 4px; }", [true, { direction: "ltr" }]],
      [".a { left: 0; right: 0; }", 2, ".a { inset-inline-end: 0; inset-inline-start: 0; }"],
      [".a { left: var(--k-space-4); }", 1, ".a { inset-inline-end: var(--k-space-4); }"],
      [".menu { left: var(--_x); }", 1, ".menu { inset-inline-end: var(--_x); }", [true, { ignoreLocalVariables: false }]],
      [".a { border-left: 1px solid; border-right-color: red; }", 2, ".a { border-inline-end: 1px solid; border-inline-start-color: red; }"],
      [".a { -webkit-margin-left: 1px; }", 1, ".a { -webkit-margin-inline-end: 1px; }"],
      [".a { border-top-left-radius: 4px; border-bottom-right-radius: 2px; }", 2, ".a { border-start-end-radius: 4px; border-end-start-radius: 2px; }"],
      [".a { scroll-padding-left: 1rem; }", 1, ".a { scroll-padding-inline-end: 1rem; }"],
      [".a { margin: 0 1rem 0 2rem; }", 1, ".a { margin-block: 0; margin-inline: 1rem 2rem; }"],
      // left/right با جهت قاب والد سنجیده می‌شوند، نه direction خود عنصر
      [".a { direction: ltr; right: 0; }", 1, ".a { direction: ltr; inset-inline-start: 0; }"],
      [".a { padding: 1px 2px 3px 4px; }", 1, ".a { padding-block: 1px 3px; padding-inline: 2px 4px; }"],
      [".a { inset: 0 auto 0 0; }", 1, ".a { inset-block: 0; inset-inline: auto 0; }"],
      [".a { border-width: 1px 2px 1px 0; }", 1, ".a { border-block-width: 1px; border-inline-width: 2px 0; }"],
      [".a { border-radius: 4px 0 0 4px; }", 1, ".a { border-end-end-radius: 4px; border-end-start-radius: 0; border-start-end-radius: 4px; border-start-start-radius: 0; }"],
      [".a { border-radius: 4px 0 0 4px / 2px; }", 1, null],
      [".a { margin-left: 4px; }", 0, null, [true, { ignoreProperties: ["margin-left"] }]],
      [".a { margin-left: 4px; }", 0, null, [true, { ignoreSelectors: ["^\\.a$"] }]],
      ["@media (min-width: 40rem) { .a { margin-left: 4px; } }", 1, "@media (min-width: 40rem) { .a { margin-inline-end: 4px; } }"],
    ],
  },
  "use-logical-values": {
    accept: [".a { text-align: start; float: inline-end; }", ".a { text-align: center; }", ".a:dir(rtl) { text-align: right; }", ".pull-left { float: left; }", "pre { text-align: left; }", ".k-code__num { text-align: right; }", ".a { direction: ltr; text-align: left; }"],
    reject: [
      [".a { text-align: right; }", 1, ".a { text-align: start; }"],
      [".a { text-align: left !important; }", 1, ".a { text-align: end !important; }"],
      [".a { float: left; clear: right; }", 2, ".a { float: inline-end; clear: inline-start; }"],
      [".a { text-align: left; }", 1, ".a { text-align: start; }", [true, { direction: "ltr" }]],
    ],
  },
  "no-physical-transform": {
    accept: [
      ".a { transform: translateY(4px) scale(2); }",
      ".a { transform: translateX(0); }",
      ".a { left: 50%; transform: translate(-50%, -50%); }",
      ".a:dir(rtl) { transform: translateX(-4px); }",
      ".a { transform: translateX(var(--x)); }",
      ".a { translate: 0 4px; }",
      ".a { transform: scaleX(-1); }",
      // انیمیشنی که در :dir(ltr) برعکس می‌شود
      "@keyframes s { to { transform: translateX(100%); } } .k:dir(ltr) { animation-direction: reverse; }",
      // ‎±50%‎: وسط‌چینی دور یک نقطه
      ".tip { translate: -50% calc(-100% - 0.5rem); }",
      ".tip { inset-inline-start: 50%; translate: 50% 0; }",
      // لرزش به هر دو سمت
      "@keyframes shake { 25% { translate: 3px 0; } 75% { translate: -3px 0; } }",
      // نسخهٔ ltr همین selector در فایل آمده
      ".toc a:hover { translate: -2px 0; } [dir=\"ltr\"] .toc a:hover { translate: 2px 0; }",
    ],
    reject: [
      [".a { transform: translateX(4px); }", 1],
      [".a { transform: translate(10px, 0) rotate(3deg); }", 1],
      [".a { transform: translate3d(-1rem, 0, 0); }", 1],
      [".a { translate: 1rem; }", 1],
      ["@keyframes s { to { transform: translateX(100%); } }", 1],
      [".a:hover { translate: -2px 0; } [dir=\"ltr\"] .b:hover { translate: 2px 0; }", 1],
    ],
  },
  "no-root-direction": {
    accept: [".code { direction: ltr; unicode-bidi: isolate; }", "html { direction: inherit; }", "html[dir] { color: red; }"],
    reject: [["html { direction: rtl; }", 1], ["body, .x { direction: rtl; }", 1], [":root { direction: ltr; }", 1]],
  },
  "tailwind-logical": {
    accept: [".a { @apply ms-4 text-start; }", ".a { @apply ml-4 rtl:mr-4; }", ".a { @apply absolute left-1/2 -translate-x-1/2; }"],
    reject: [
      [".a { @apply ml-4 text-right; }", 2, ".a { @apply me-4 text-start; }"],
      [".a { @apply md:hover:pl-2 left-0; }", 2, ".a { @apply md:hover:pe-2 end-0; }", [true, { tailwindVersion: "4.1" }]],
      [".a { @apply left-0; }", 1, ".a { @apply inset-e-0; }", [true, { tailwindVersion: "4.3" }]],
    ],
  },
  "persian-text": {
    accept: ['.a::before { content: "کتاب‌ها"; }', '.a::before { content: "ي"; }', '.a::before { content: attr(data-x); }', '.a { font-family: "Kashi"; }'],
    reject: [
      ['.a::before { content: "كتاب ها"; }', 2, `.a::before { content: "کتاب${ZWNJ}ها"; }`],
      [".a::after { content: '12 مورد'; }", 1, ".a::after { content: '۱۲ مورد'; }"],
      ['.a { --label: "سلام ,"; }', 1, '.a { --label: "سلام،"; }'],
    ],
  },
  "persian-typography": {
    accept: [
      ".a { letter-spacing: 0; font-style: normal; }",
      "code { letter-spacing: 0.1em; }",
      ".a:lang(en) { font-style: italic; }",
      ".a { letter-spacing: normal; }",
      ".a { letter-spacing: var(--ls); }",
      // فشرده‌سازی کم اتصال را نمی‌شکند
      "h1 { letter-spacing: -0.02em; }",
      // لاتین یا رقم
      ".a { font-family: var(--k-font-mono); letter-spacing: 0.02em; }",
      ".a { text-transform: uppercase; letter-spacing: 0.08em; }",
      '.k-input[inputmode="numeric"] { letter-spacing: 0.02em; }',
    ],
    reject: [
      [".a { letter-spacing: 0.05em; }", 1],
      ["em { font-style: italic; }", 1],
      ["h1 { letter-spacing: -0.02em; }", 1, null, [true, { negativeLetterSpacing: true }]],
    ],
  },
  "use-tokens": {
    accept: [
      ".a { color: var(--k-text-primary); padding: 3px; }",
      ".a { color: #123457; }",
      ".a { width: 16px; }",
      ".a { --brand: #0fa89b; }",
      // سفید و سیاه خالص، خط مو، مختصات و محاسبه
      ".a { color: #fff; background: color-mix(in srgb, var(--x), #000 8%); }",
      ".a { gap: 2px; padding-block: 0.125rem; }",
      ".a { inset-block-start: 1rem; }",
      ".a { margin-block-start: calc(100% + 8px); }",
    ],
    reject: [
      [".a { color: #0fa89b; }", 1],
      [".a { background: #0FA89B url(x.png); }", 1],
      [".a { padding: 1rem 8px; }", 2],
      [".a { border-radius: 12px; }", 1],
      [".a { font-size: 0.875rem; }", 1],
    ],
  },
  "no-unknown-token": {
    accept: [".a { color: var(--k-bg-brand); }", ".a { --k-mine: 1px; margin: var(--k-mine); }", ".a { color: var(--k-tooltip-bg, red); }"],
    reject: [[".a { color: var(--k-bg-brnd); }", 1], ["@media (min-width: var(--k-nope)) {}", 1]],
  },
};

for (const [rule, { accept, reject }] of Object.entries(cases)) {
  describe(`Stylelint ${major}: kashi/${rule}`, () => {
    for (const code of accept) {
      it(`✓ ${code}`, async () => {
        const { warnings } = await lint(rule, code);
        assert.deepEqual(warnings.map((w) => w.text), []);
      });
    }
    for (const [code, count, fixed, options = true] of reject) {
      it(`✗ ${code}`, async () => {
        const { warnings } = await lint(rule, code, options);
        assert.equal(warnings.length, count, warnings.map((w) => w.text).join("\n"));
        for (const w of warnings) assert.match(w.text, /\(kashi\//);
        if (fixed !== undefined) {
          const { output } = await lint(rule, code, options, { fix: true });
          assert.equal(output, fixed ?? code);
        }
      });
    }
  });
}

describe(`Stylelint ${major}: پیام‌ها، SCSS و پیکربندی‌ها`, () => {
  it("locale: fa و en", async () => {
    const fa = await lint("use-logical-properties", ".a { margin-left: 1px; }", [true, { locale: "fa" }]);
    assert.match(fa.warnings[0].text, /فیزیکی است/);
    assert.doesNotMatch(fa.warnings[0].text, /is physical/);
    const en = await lint("use-logical-properties", ".a { margin-left: 1px; }", [true, { locale: "en" }]);
    assert.match(en.warnings[0].text, /is physical/);
  });
  it("گزینهٔ نامعتبر گزارش می‌شود", async () => {
    const res = await stylelint.lint({ code: "a{}", config: { plugins, rules: { "kashi/use-logical-properties": [true, { direction: "up" }] } } });
    assert.equal(res.results[0].invalidOptionWarnings.length, 1);
  });
  it("SCSS تودرتو", async () => {
    const { warnings, output } = { ...(await lint("use-logical-properties", ".a { .b { margin-left: 1px; } &:dir(rtl) { left: 0; } }", true, { syntax: postcssScss })) };
    assert.equal(warnings.length, 1);
    const fixed = await lint("use-logical-properties", ".a { .b { margin-left: 1px; } }", true, { fix: true, syntax: postcssScss });
    assert.equal(fixed.output, ".a { .b { margin-inline-end: 1px; } }");
    void output;
  });
  for (const name of ["config", "strict", "kashi"]) {
    it(`@kashi-ui/stylelint-plugin/${name} بارگذاری می‌شود`, async () => {
      const config = (await import(`../dist/${name}.js`)).default;
      const res = await stylelint.lint({ code: "html { direction: rtl; } .a { margin-left: 1px; color: var(--k-nope); }", config });
      assert.deepEqual(res.results[0].invalidOptionWarnings, []);
      assert.ok(res.results[0].warnings.length >= 1);
    });
  }
});
