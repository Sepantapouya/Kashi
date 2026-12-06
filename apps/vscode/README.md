# Kashi for VS Code · کاشی

Editor support for [Kashi](https://kashi.sepantapouya.com), the Persian, RTL-first design system.

افزونهٔ VS Code برای [کاشی](https://kashi.sepantapouya.com)، دیزاین‌سیستم فارسی و راست‌به‌چپ.

## Install · نصب

Cursor, Windsurf, VSCodium: search for **Kashi** in the Extensions panel ([Open VSX](https://open-vsx.org/extension/kashi-ui/kashi-vscode)). VS Code: download [kashi-vscode.vsix](https://kashi.sepantapouya.com/downloads/kashi-vscode.vsix) and use **Install from VSIX…**.

## What it does · چه می‌کند

- **`k-*` class completion** in `class`, `className`, `cx(…)`, `clsx(…)` and `classList.add(…)`, in HTML, JSX/TSX, Vue, Svelte and Astro. Blocks first, then modifiers (`--`) and parts (`__`), each with a one-line description and a link to its docs page.
  پیشنهاد کلاس‌های `k-*` با توضیح و پیوند صفحهٔ مستندات.
- **`--k-*` token completion** inside `var(…)` in CSS, SCSS, Less and inline styles, with the light-theme value; colors show a swatch.
  پیشنهاد توکن‌های `--k-*` با مقدار.
- **Hover docs** for Kashi React components (`<DataTable>`, `import { Invoice }`), `<kashi-*>` web components and `k-*` classes.
  راهنما با نگه داشتن نشانگر روی کامپوننت، وب کامپوننت و کلاس.
- **`<kashi-*>` tags and attributes** with descriptions in HTML, Vue, Svelte and Astro (VS Code HTML custom data).
  تگ‌ها و ویژگی‌های وب کامپوننت‌ها با توضیح.
- **Snippets** for every component: type `k-` and the component name, e.g. `k-table`, `k-invoice`, `k-gantt` in React, or `kashi-date-picker` in HTML.
  snippet همهٔ کامپوننت‌ها: `k-` و نام کامپوننت.
- **Hard-coded Persian text warning** (off by default): flags Persian strings and JSX text in component code that should come from `faMessages` / `enMessages`, with quick fixes to ignore a line (`// kashi-ignore-persian`) or a file (`/* kashi-ignore-persian-file */`).
  هشدار متن فارسی سخت‌کدشده؛ پیش‌فرض خاموش.
- **Persian text and RTL lint** (Arabic ي/ك, ZWNJ, digits, `margin-left`, physical Tailwind classes) comes from [`@kashi-ui/eslint-plugin`](https://www.npmjs.com/package/@kashi-ui/eslint-plugin) and [`@kashi-ui/stylelint-plugin`](https://www.npmjs.com/package/@kashi-ui/stylelint-plugin); install them and the official ESLint and Stylelint extensions show the warnings as you type, with quick fixes. [Setup](https://kashi.sepantapouya.com/docs/lint/)
  هشدارهای نگارش فارسی و RTL از پلاگین‌های ESLint و Stylelint کاشی می‌آیند.

## Settings · تنظیمات

| Setting | Default | |
|---|---|---|
| `kashi.persianText.severity` | `"off"` | `off`, `info`, `warning` or `error` |
| `kashi.persianText.include` | `["**/src/**"]` | files to check |
| `kashi.persianText.exclude` | `["**/*.test.*", "**/test/**", "**/demos*"]` | files to skip |

Persian text in your own app's pages is normal, so the warning is off unless you turn it on, for example in a component library:

```json
{ "kashi.persianText.severity": "warning", "kashi.persianText.include": ["packages/*/src/**"] }
```

## Data · داده‌ها

Classes, tokens, components, attributes and snippets are generated from Kashi's own sources (`npm run build -w kashi-vscode`), so they match the Kashi version they were built with. Docs: [kashi.sepantapouya.com/docs/vscode](https://kashi.sepantapouya.com/docs/vscode/).
