<p align="center">
  <a href="https://kashi.sepantapouya.com/en/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg">
      <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero-light.svg">
      <img alt="Kashi (کاشی), the open-source design system for Persian products" src=".github/assets/hero-light.svg" width="100%">
    </picture>
  </a>
</p>

<h1 align="center">Kashi · کاشی</h1>

<p align="center"><b>The open-source design system for Persian and right-to-left products</b><br>
RTL from day one, dark and light themes, built for WCAG 2.2 AA. For React, Vue, Svelte, Flutter and plain HTML.</p>

<p align="center">
  <a href="https://kashi.sepantapouya.com/en/docs/"><b>Docs and live demos</b></a> ·
  <a href="https://kashi.sepantapouya.com/en/docs/components/">Components</a> ·
  <a href="https://kashi.sepantapouya.com/en/docs/icons/">Icons</a> ·
  <a href="https://kashi.sepantapouya.com/en/docs/figma/">Figma</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="README.md">فارسی</a>
</p>

<p align="center">
  <a href="https://github.com/Sepantapouya/Kashi/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Sepantapouya/Kashi/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://www.npmjs.com/package/@kashi-ui/react"><img alt="npm" src="https://img.shields.io/npm/v/@kashi-ui/react?color=0b8077&label=npm"></a>
  <a href="https://github.com/Sepantapouya/Kashi"><img alt="Stars" src="https://img.shields.io/github/stars/Sepantapouya/Kashi?style=flat&logo=github&label=stars&color=0b8077&cacheSeconds=3600"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-0b8077"></a>
</p>

Most UI kits are designed in English and flipped to right-to-left at the end. Kashi starts from Persian. The parts every Iranian product team ends up building alone are ready and tested here: a Jalali date picker with official holidays, national ID and bank card fields, amounts spelled out in words, licence plates, addresses and a map of Iran.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/demo-en-dark.gif">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/demo-en-light.gif">
    <img alt="Kashi in use: Persian form fields detect the bank and spell out the amount, a Jalali date picker is used with the keyboard, and provinces are selected on a map of Iran" src=".github/assets/demo-en-light.gif" width="880">
  </picture>
</p>

<table>
<tr>
<td align="center"><b>150+</b><br>React components</td>
<td align="center"><b>173</b><br>Web Components, with Vue and Svelte bindings</td>
<td align="center"><b>15,000</b><br>icons in six styles</td>
<td align="center"><b>156</b><br>components in the Figma kit</td>
<td align="center"><b>50</b><br>bank and payment logos</td>
</tr>
</table>

If Kashi is useful to you, [a star](https://github.com/Sepantapouya/Kashi) helps other people find it.

## Quick start

**React** 18 and 19, in Next.js, Vite or Remix:

```bash
npm i @kashi-ui/react @kashi-ui/css
```

```tsx
import "@kashi-ui/css";
import { Button, DatePicker, KashiProvider, NationalIdInput } from "@kashi-ui/react";

<KashiProvider locale="en">
  <NationalIdInput label="National ID" name="national_id" required />
  <DatePicker label="Birth date" name="birth" />
  <Button variant="primary">Sign up</Button>
</KashiProvider>
```

Persian is the default language. `locale="en"` switches the built-in strings, digits and month names to English; for a left-to-right page, also set `dir="ltr"` on `<html>`.

**shadcn/ui:** Kashi is in the [official registry directory](https://ui.shadcn.com/docs/directory) as `@kashi`, so the component source is copied into your project:

```bash
npx shadcn@latest add @kashi/date-picker @kashi/iran-map
```

**Vue 3 and Svelte 5**, with `v-model` and `bind:value`:

```vue
<!-- npm i @kashi-ui/vue @kashi-ui/css -->
<KashiMobile v-model="mobile" label="Mobile" name="mobile" />
```

```svelte
<!-- npm i @kashi-ui/svelte @kashi-ui/css -->
<KashiMobile bind:value={mobile} label="Mobile" name="mobile" />
```

**HTML, WordPress or Angular**, with no build step:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@kashi-ui/css/dist/kashi.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@kashi-ui/elements/dist/cdn/kashi-elements.js"></script>

<kashi-date-picker label="Birth date" name="birth"></kashi-date-picker>
```

[Installation guide](https://kashi.sepantapouya.com/en/docs/installation/)

## What's inside

| Group | Components |
|---|---|
| **Persian fields** | National ID, mobile, bank card, IBAN, price in words, postal code, licence plate, OTP, cheque and tax IDs |
| **Jalali date and time** | Calendar, date and range pickers (fiscal years and quarters), month and time pickers, appointments, scheduler |
| **Forms** | Select, Combobox, MultiSelect, TreeSelect, Cascader, FileUpload, ImageCropper, SignaturePad, form validation |
| **Data** | DataTable with editing and Excel export, PivotTable, charts, OrgChart, VirtualList, IranMap |
| **AI and chat** | ChatThread, StreamingText, Reasoning, ToolCall, Sources, ApprovalCard |
| **Work** | Kanban, Jalali Gantt, RichTextEditor, NotificationCenter, Splitter |
| **Navigation and overlays** | Tabs, Stepper, CommandPalette, Tour, Dialog, Drawer, BottomSheet, Toaster |

Every component page has live demos, React and HTML code, and keyboard and accessibility notes. [Browse all components](https://kashi.sepantapouya.com/en/docs/components/)

## Useful without the rest of Kashi

These packages work in any project:

- [`@kashi-ui/persian`](https://www.npmjs.com/package/@kashi-ui/persian): Jalali dates, national ID, card and IBAN validation, numbers to words and Persian search. No dependencies. [Docs](https://kashi.sepantapouya.com/en/docs/persian/utilities/)
- [`@kashi-ui/icons`](https://www.npmjs.com/package/@kashi-ui/icons): 15,000 icons as React components, SVG files and sprites. [Browse](https://kashi.sepantapouya.com/en/docs/icons/)
- [`@kashi-ui/eslint-plugin`](https://www.npmjs.com/package/@kashi-ui/eslint-plugin) and [`@kashi-ui/stylelint-plugin`](https://www.npmjs.com/package/@kashi-ui/stylelint-plugin): catch physical CSS such as `margin-left` and `ml-4`, and common Persian typing mistakes, with autofix.
- [`@kashi-ui/schemas`](https://www.npmjs.com/package/@kashi-ui/schemas): Zod and Yup schemas for Iranian data.
- [`@kashi-ui/bank-logos`](https://www.npmjs.com/package/@kashi-ui/bank-logos): SVG logos of 40 Iranian banks and 10 payment gateways (CC0).
- [`kashi` for Flutter](https://pub.dev/packages/kashi): theme, Jalali date picker and Persian fields.
- The same validators for [PHP](ports/php), [Python](ports/python) and [Go](ports/go), and a [WordPress plugin](apps/wordpress).

```js
import { formatJalali, isValidNationalId, numberToWords } from "@kashi-ui/persian";

formatJalali(new Date(2026, 10, 28)); // "۱۴۰۵/۰۹/۰۷"
isValidNationalId("0013542419");      // true
numberToWords(2500000);               // "دو میلیون و پانصد هزار"
```

## Theming

Change the brand colour, corner radius and density in the [theme builder](https://kashi.sepantapouya.com/en/docs/theming/), which checks contrast in both themes and suggests the nearest readable colour. Or do it in code:

```js
import { createTheme, suggestBrand } from "@kashi-ui/tokens";

const css = createTheme({ brand: "#7c3aed", radius: 1.5, density: 0.875 });
suggestBrand("#facc15"); // "#c29500"
```

All styles live in cascade layers, so your own CSS wins without `!important`. `@kashi-ui/tailwind` exposes the same tokens as Tailwind 3 and 4 classes.

## Figma

The **Kashi UI Kit** plugin builds the whole kit in Figma from the same source as the code: 156 components, 1,202 variants and 348 variables. A test compares its sizes, colours and spacing with the real CSS. [Get the plugin](https://kashi.sepantapouya.com/en/docs/figma/)

## AI assistants

The Kashi MCP server gives Claude, Cursor, VS Code and other assistants the real docs, icons and tokens, so they write code against props that exist:

```bash
claude mcp add kashi -- npx -y @kashi-ui/mcp
```

It runs on your machine and needs no API key. The full docs are also available as [llms-full.txt](https://kashi.sepantapouya.com/llms-full.txt) (Persian).

## Quality

- **Accessibility:** the target is WCAG 2.2 AA. Colour contrast is checked in every build, and axe and keyboard tests run on the demos in light, dark and high contrast.
- **Two languages:** a test fails if any Persian text is left in the English locale.
- **Visual tests:** the demos are compared with reference screenshots in both themes.
- **Size budgets:** every component has a gzip limit.
- **Stable upgrades:** SemVer, deprecation before removal, and a [codemod](https://www.npmjs.com/package/@kashi-ui/codemod) for migrations, including from MUI and Ant Design.

## Contributing

You don't need to read Persian to help. Issues and pull requests in English are welcome: start with the [contributing guide](https://kashi.sepantapouya.com/en/docs/contributing/), or [open an issue](https://github.com/Sepantapouya/Kashi/issues/new/choose).

```bash
npm install
npm run build
npm test
npm run docs   # http://localhost:4400, Node 24
```

## License

[MIT](LICENSE), made by [Sepanta Pouya](https://sepantapouya.com). The Kashi typeface and Vazirmatn (by Saber Rastikerdar) are under SIL OFL 1.1. Bank logos come from [zegond/logos-per-banks](https://github.com/zegond/logos-per-banks) (CC0). Icon sources and their licences are listed in [third-party notices](packages/icons/THIRD-PARTY-NOTICES.md).
