// صفحه‌هایی که نسخهٔ انگلیسی دارند. نسخهٔ انگلیسی فایل جدا ندارد: i18n/generate.mjs همین فایل‌های فارسی را با متن
// ترجمه‌شده (i18n/en.json) می‌سازد، پس چیدمان، نمونه‌ها، کد و داده همیشه یکی‌اند. برای صفحهٔ تازه یک خط اضافه کنید
// و npm run en:missing -w @kashi-ui/docs را بزنید.
export const PAGES = [
  "index.astro",
  "font.astro",
  "docs/index.mdx",
  "docs/installation.mdx",
  "docs/theming.mdx",
  "docs/atomic.mdx",
  "docs/figma.astro",
  "docs/components/index.astro",
  "docs/components/button.mdx",
  "docs/components/input.mdx",
  "docs/components/select.mdx",
  "docs/components/checkbox.mdx",
  "docs/components/dialog.mdx",
  "docs/components/table.mdx",
  "docs/components/tabs.mdx",
  "docs/components/toast.mdx",
  "docs/components/form.mdx",
  "docs/icons/index.astro",
  "docs/persian/index.astro",
  "docs/persian/input.mdx",
  "docs/persian/date-picker.mdx",
];
export const route = (page) => `/${page.replace(/(^|\/)index\.(astro|mdx)$/, "$1").replace(/\.(astro|mdx)$/, "/")}`;
export const ROUTES = PAGES.map(route);

// صفحه‌های انگلیسی دیگری که دستی نوشته شده‌اند و همتای فارسی با نشانی دیگر دارند
const TWINS = { "/docs/i18n/": "/en/docs/localization/", "/docs/persian/utilities/": "/en/docs/persian/utilities/", "/docs/accessibility-report/": "/en/docs/accessibility-report/" };
export const ENGLISH = { ...Object.fromEntries(ROUTES.map((r) => [r, `/en${r}`])), ...TWINS };
const PERSIAN = Object.fromEntries(Object.entries(ENGLISH).map(([fa, en]) => [en, fa]));

/** همین صفحه در زبان دیگر؛ undefined اگر ترجمه ندارد */
export const twin = (path) => ENGLISH[path] ?? PERSIAN[path];
/** پیوند زبان در سربرگ: همین صفحه، یا اگر ترجمه ندارد خانهٔ مستندات آن زبان */
export function languageLink(path) {
  const en = path.startsWith("/en/");
  return en
    ? { href: twin(path) ?? "/docs/", code: "fa", label: "FA", title: "فارسی" }
    : { href: twin(path) ?? "/en/docs/", code: "en", label: "EN", title: "English" };
}
