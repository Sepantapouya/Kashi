// ESLint خود کاشی: لینتر فارسی و RTL کاشی (@kashi-ui/eslint-plugin) روی کد پکیج‌ها و اپ‌ها.
// npm run lint
import kashi from "@kashi-ui/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import tsParser from "@typescript-eslint/parser";
import * as astroParser from "astro-eslint-parser";
import * as vueParser from "vue-eslint-parser";
import * as svelteParser from "svelte-eslint-parser";

const code = "{js,mjs,ts,tsx,vue,svelte,astro}";

export default [
  { ignores: ["**/dist/**", "**/node_modules/**", "**/.astro/**", "packages/*/src/generated/**"] },
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  { files: ["**/*.{js,mjs,jsx}"], languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } },
  { files: ["**/*.{ts,tsx,mts}"], languageOptions: { parser: tsParser, parserOptions: { ecmaFeatures: { jsx: true } } } },
  { files: ["**/*.astro"], languageOptions: { parser: astroParser, parserOptions: { parser: tsParser, extraFileExtensions: [".astro"] } } },
  { files: ["**/*.vue"], languageOptions: { parser: vueParser, parserOptions: { parser: tsParser } } },
  { files: ["**/*.svelte"], languageOptions: { parser: svelteParser, parserOptions: { parser: tsParser } } },
  // کد کاشی چند «eslint-disable react-hooks/exhaustive-deps» برای ویرایشگر توسعه‌دهنده دارد؛ پلاگین ثبت می‌شود تا آن
  // توضیح‌ها معتبر بمانند، ولی خود قانون این‌جا بررسی نمی‌شود (این پیکربندی فقط لینتر فارسی و RTL است)
  {
    files: [`packages/react/src/**/*.tsx`, `packages/miniapp/src/**/*.tsx`],
    plugins: { "react-hooks": reactHooks },
    rules: { "react-hooks/exhaustive-deps": "off" },
    linterOptions: { reportUnusedDisableDirectives: "off" },
  },

  // نگارش فارسی و RTL: همه‌جا
  { files: [`packages/*/src/**/*.${code}`, `apps/*/src/**/*.${code}`], ...kashi.configs.react },
  // سایت مستندات و سنجه فقط راست‌به‌چپ‌اند؛ «arrow-left» در آن‌ها عمداً یعنی «بعدی» و جهت دیگری ندارند
  { files: [`apps/docs/src/**/*.${code}`, `apps/sanje/src/**/*.${code}`], rules: { "kashi/directional-icon": "off" } },
  // فهرست منتشرشدهٔ آیکون‌ها با hash در packages/icons/test/twelve-thousand-batch.test.mjs قفل است؛
  // اصلاح عنوان و کلیدواژه‌ها («گزارش ها»، «30 درجه») باید همراه به‌روزرسانی آن hash و جدا بررسی شود
  {
    files: ["packages/icons/src/icons.js"],
    rules: { "kashi/zwnj": "off", "kashi/persian-digits": "off" },
  },
  // توکن ناشناخته (غلط تایپی در var(--k-…)): همه‌جا
  { files: [`packages/*/src/**/*.${code}`, `apps/*/src/**/*.${code}`], plugins: { kashi }, rules: { "kashi/no-unknown-token": "error" } },
  // ابزارهای آماده به‌جای کد تکراری؛ خود @kashi-ui/persian (پیاده‌سازی همین ابزارها) و لینترها مستثنا هستند
  {
    files: [`packages/*/src/**/*.${code}`, `apps/*/src/**/*.${code}`],
    ignores: ["packages/persian/src/**", "packages/eslint-plugin/src/**", "packages/stylelint-plugin/src/**"],
    plugins: { kashi },
    rules: { "kashi/prefer-kashi-validators": "error" },
  },
  // کامپوننت‌ها باید توکن بخورند؛ چیدمان دموهای سایت مستندات (gap: 1rem) ساختار صفحه است، نه بخشی از طراحی
  { files: [`packages/*/src/**/*.${code}`], plugins: { kashi }, rules: { "kashi/prefer-tokens": "error" } },
];
