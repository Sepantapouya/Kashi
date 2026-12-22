---
name: kashi-new-component
description: Checklist for adding a new component (or a new web component, Figma kit entry or variant of one) to Kashi (کاشی) so it lands everywhere the existing ones are — React, CSS, messages, docs page, nav, gallery card, guidelines, device-fit panel, spec tabs, English data, web component, Vue, Svelte, Flutter, Figma kit, shadcn registry, size budgets, tests, READMEs, changeset — and passes CI and the release. Use it whenever you add, port or finish a Kashi component, when a user asks for a component from a GitHub issue, or when CI fails with "docs pages without a Figma component", "بدون سقف حجم" or an element missing from web-components.mdx.
---

# Adding a component to Kashi

Kashi is a monorepo (`packages/*`, `apps/docs`, `apps/figma-plugin`) where every component exists in several places at once. A component that is only in `packages/react` is **not done**: CI, the Figma test, the docs tests and the release all check the other places, and users expect the same component in React, HTML (web component), Figma and the docs. Work through every section below; tick the "where" list as you go. TimePicker (issue #28, PRs #30 and the web-component follow-up) is the reference example: copy its files when in doubt.

## 0. Before you start

- **Work in your own worktree off `origin/main`**, never in the shared checkout `~/Developer/Kashi` (other sessions switch its branch and commit there):
  `git fetch origin main && git worktree add -b feat/<name> ~/Developer/Kashi-<name> origin/main && cd ~/Developer/Kashi-<name> && npm ci`
- Find the **closest existing component** and mirror it (DatePicker for a field + popover, MonthPicker for a small picker, QRCode for a self-contained display). Read its React file, CSS, docs page and web component before writing anything.
- Decide the **docs section**: `apps/docs/src/pages/docs/components/` (general) or `apps/docs/src/pages/docs/persian/` (Persian/Iranian: dates, IDs, money, time). The page slug (`time-picker`) is the key used everywhere below.
- Reuse what exists: TimePicker wraps the existing `TimeInput` instead of re-implementing parsing; shared popover styles come from `.k-datepicker__popover`.

## 1. Package code

| What | Where | Notes |
|---|---|---|
| React component | `packages/react/src/<Name>.tsx` | `"use client"`, `forwardRef` for fields, `useMessages({ table: faTable, common: faCommon })` for built-in texts (import only the `fa*` namespaces the component reads; never `useKashi()` in a component, it bundles every text) and `useKashiLocale()` for `locale`/`digits`/`n()`/month names, controlled + uncontrolled (`value`/`defaultValue`), hidden `<input name>` for forms. One file = one shadcn registry item, so a standalone sub-part gets its own file (Calendar ↔ DatePicker, TimeClock ↔ TimePicker). |
| Exports | `packages/react/src/index.ts` | Export the component **and** its `Props`/types, next to its relatives. |
| CSS | `packages/css/src/components/<name>.css` | Picked up automatically by `build.mjs`. Only `--k-*` tokens; logical properties; `prefers-reduced-motion` and `forced-colors` blocks; no `!important` (raise specificity instead). Document custom `--k-<name>-*` variables in the header comment. |
| Sizes | (in the CSS) | **One source**: control heights, inline padding, the field gap, the calendar day and the ring width come from `control` in `packages/tokens/src/tokens.js` as `--k-control-*` (`var(--k-<name>-height, var(--k-control-height-md))`). Never write `calc(2.5rem * var(--k-density))` in a component: `packages/tokens/test/control.test.mjs` fails, and Flutter (generated from the same file) would drift. A new shared size goes into `control` first. A size that belongs to one component (avatar size, dialog width, chart height) goes into `component` in `tokens.js` and is read as `var(--k-<name>-<prop>, var(--k-<name>-<prop>-<step>))`, or `…-default` when it has no steps; never `var(--k-avatar-size, 2.5rem)` (`packages/tokens/test/component.test.mjs` fails on a literal rem/px fallback and on any `--k-space-*`/`--k-text-*`/… reference that isn't a real token). Flutter gets it as `KashiComponent`, Figma as `TOKENS.component`. |
| Text and shadows | (in the CSS) | **Also one source**: text roles live in `text` in `tokens.js` (body, body-sm, label, hint, caption, title, heading, button, mono). A label is `font-size: var(--k-type-label-size); font-weight: var(--k-type-label-weight); line-height: var(--k-type-label-leading)`, never `var(--k-text-sm)` + `var(--k-weight-medium)` + `var(--k-leading-tight)` again (`packages/tokens/test/text.test.mjs` fails on a full role combo). A new recurring combo becomes a role first. Shadows are only `var(--k-shadow-*)`; colors only semantic tokens (a translucent color is a palette step + alpha via `a()` in `tokens.js`, never a new `rgb()` in a component). |
| Built-in strings | `packages/persian/src/messages-fa.ts` + `messages.ts` | Persian goes in its own namespace export in `messages-fa.ts` (`export const faGantt = {…}`) and is listed in `faMessages`; English in `enMessages` in `messages.ts`. Export a new namespace from `src/index.ts`. Never hard-code Persian in a component. |
| Persian helpers | `packages/persian/src/*.ts` + `index.ts` | Only if the component needs new pure logic (validators, formatters), with tests in `packages/persian/test`. |

## 2. Docs site (`apps/docs`)

| What | Where |
|---|---|
| Page | `src/pages/docs/<section>/<slug>.mdx`: import line, intro, `<Demo>` blocks, `<Props rows>` tables, keyboard table, accessibility section. Copy `persian/time-picker.mdx` or `persian/month-picker.mdx`. |
| Live demos | `src/components/demos-extra.tsx` (or `demos.tsx`), exported and used with `client:load`. Deterministic: no `Date.now()` in rendered output (visual tests). |
| Sidebar | `src/data/nav.ts`, next to its relatives. |
| Gallery card | `src/components/Previews.tsx` (`"<slug>": <Box>…</Box>`) and `src/components/Gallery.astro` (add the slug to the right group's `slugs`, plus any `.pv-*` sizing CSS so the preview fits the card). |
| Atomic level | `src/data/atomic.ts` (`LIST`): atom, molecule, organism or helper. The build throws without it. |
| **Device fit** | `src/data/devices.ts` (`LIST`): for phone, tablet and desktop a score (`2` best, `1` works, `0` not recommended) and the zone it sits in, plus one sentence saying why. `DeviceFit.astro` draws the panel under the page title from it. The build throws without it. Be honest: a component that is best everywhere is rare. |
| English description | `src/data/en.ts` (`["<slug>", "Title", "One sentence."]`). |
| Usage guidelines | `src/data/guidelines.ts` (`use`, `avoid` with links to alternatives, one do/don't pair). |
| States table | `src/pages/docs/states.mdx` if it is a field or interactive control. |
| Web component section | `src/data/elements.ts` (see §3); the page renders it automatically. |
| "New in" card | Automatic: add `<!-- featured: /docs/<section>/<slug>/ \| title \| one-line text -->` to the changeset of a headline feature; `version-packages` writes it into `src/data/featured.ts` with the new minor. |
| Automatic | shadcn registry (`/r/<file>.json`), llms.txt and the MCP server are generated from the files above. Persian input pages need a `PAGE` entry in `src/data/registry.ts` only if they live on `persian/input`. |

## 2b. Spec tabs (Material-level docs): required for every new component

Every new component ships with the three tabs **نمای کلی / مشخصات / دسترس‌پذیری** (overview, spec, accessibility), like the older ones. A page with only an overview is not done. Order of work: web component first (§3), because the page shows it, then these tabs.

A page listed in `apps/docs/src/data/specs.ts` gets three tabs (نمای کلی / مشخصات / دسترس‌پذیری) with anatomy, measured spec, states, motion videos and an accessibility spec. Nothing in them is typed by hand:

1. Add the page to `SPECS` in `src/data/specs.ts`: parts (selector, the classes whose CSS rules define it, what to measure), states, motion steps, keyboard and screen-reader notes.
2. Add a fixture to `src/components/SpecLab.tsx` (`anatomy`, one node per state, one per motion scene; `data-target` marks what the script hovers, focuses or clicks).
3. Start the docs dev server and run `SPEC_BASE=http://127.0.0.1:<port> npm run media -w @kashi-ui/docs -- <slug>` (or build the site and run without `SPEC_BASE`). It writes `src/data/spec/<slug>.json` and `public/spec/<slug>/*` (WebP 2x, WebM + MP4 2x, posters) and fails if a file is over its size budget.
4. Look at every image and video it made (light and dark) before committing; it is how the button focus-ring bug and the tooltip `<kbd>` gap bug were found.

## 3. Web component (`packages/elements`)

Every interactive component gets a web component. Mirror the React behavior and reuse the same `k-*` classes so `@kashi-ui/css` styles both.

1. Code in an existing module (`forms.ts`, `pickers.ts`…) or a new `src/<module>.ts` (TimePicker → `time.ts`). Extend `HTMLBase`, no Shadow DOM, `define("kashi-<name>", Class, "block")`, `observedAttributes`, a `value` getter/setter, `kashi-change` events, `fieldHTML`/`setMessages`/`syncHidden` from `base.ts`.
2. **Build the DOM once and update it in place.** Re-creating the focused element on every key loses focus and makes screen readers re-announce; it also breaks tests that hold a reference.
3. In popovers, guard `focusout` handlers with `if (this.pop !== pop) return;` (a late event from a closed popover must not close the new one).
4. Register in `src/index.ts` in **four** places: import, `export { … }`, `KASHI_ELEMENTS`, and the `HTMLElementTagNameMap`.
5. `src/cdn.ts`: add the tags to the lazy-load `MODULES` list (a new module gets its own entry).
6. `README.md` of the package: add the tag to the right bullet.
7. `apps/docs/src/pages/docs/web-components.mdx`: add a table row **and** bump the element count (`۷۱ عنصر`; the docs test checks it).
8. `apps/docs/src/data/elements.ts`: entry keyed by the docs path with `tags`, `module`, `html`, `attrs`, `api`.
9. Tests: `test/locale.test.mjs` `ATTRS` sample (it loops over `KASHI_ELEMENTS` and fails on any Persian in English mode) and a behavior test file (`test/<module>.test.mjs`) using `mount`/`type` from `setup.mjs`. happy-dom has no layout, so test keyboard and clicks, not pointer geometry.
10. Vue, Svelte and the **WordPress plugin** (`apps/wordpress`: block, shortcode and Elementor widget) are generated from `dist/manifest.json` on `npm run build`; nothing to write by hand. The plugin takes each attribute's control type (text, number, toggle, select) from the `attrs` value column in `elements.ts` (`بولی` → toggle, `a | b` → select, `عدد` → number) and the new block's starting state from the `html` example, so write those carefully. Check: `node --test apps/wordpress/test/*.test.mjs` passes (it fails if an element is missing or a new hand-written string has no Persian in `apps/wordpress/i18n/fa_IR.json`), and the block looks right in `npm run wordpress:playground`.

## 4. Figma kit (`apps/figma-plugin`)

The Figma test fails CI with **"docs pages without a Figma component"** if the new docs page has no component linked to it.

- Add a `safe("<Name>", () => section(root, "<En> · <فا>", "<one line>", (h) => { componentSet(h, "<Name>", { axes, build, docs: "<slug>" }); }))` in the matching `src/1x-*.js` file, next to its relatives (forms → `11-forms.js`, Persian → `12-persian.js`, work → `16-work.js`).
- Build from the kit helpers (`F`, `T`, `R`, `I`, `field`, `inputBox`, `button`); `dir: "none"` frames place children with logical `x` from the right. Avoid `css:` tags unless you also add measurements to `test/css-metrics.json`.
- `npm run figma:test`, then **commit the rebuilt outputs** `apps/figma-plugin/plugin/code.js` and `apps/docs/public/downloads/kashi-figma-plugin.zip` (CI runs `git diff --exit-code` on them; the build is deterministic).

## 5. Tests, sizes, READMEs, changeset

| What | Where |
|---|---|
| React tests | `packages/react/test/new-components.test.mjs` (SSR markup: roles, aria, hidden input) and a case in `test/locale.test.mjs` `CASES` (English locale, no Persian). Run `npm run build -w @kashi-ui/react` first; tests import `dist`. |
| Size budgets | `scripts/size-budget.json`: add **only the new keys** (`react.<kebab-name>`, `elements.<module>`). Get the values by running `npm run size:update`, copying the new entries, and restoring the file: `size:update` raises every other budget too, which must not be committed. Element modules are read from `cdn.ts`, so a new module is measured automatically. |
| Root README | `README.md`, the **فارسی** or component list (and the English intro if it is a headline feature). |
| Package README | `packages/react/README.md` component list; `packages/elements/README.md` (§3). |
| Changeset | `.changeset/<name>.md`, `minor` for new components, listing every package touched (`react`, `css`, `persian`, `elements`…). Persian description; credit the issue author ("پیشنهاد از X در #28"). |

Don't commit generated files that a build touches: `apps/docs/src/data/sizes.json`, `apps/docs/src/data/releases.json`.

## 5b. Flutter (`packages/flutter`, pub package `kashi`)

Every new component that makes sense in a mobile app gets a widget here too (`lib/src/widgets/`, exported from `lib/kashi.dart`), with an entry in the `FLUTTER` map of `scripts/audit-components.mjs`, a line under `## Unreleased` in `CHANGELOG.md` and a test. Colors, sizes and motion come from `lib/src/tokens.g.dart`, which `npm run build -w @kashi-ui/tokens` regenerates; never hard-code a number a token has. Text styles come from the text roles (`Theme.of(context).textTheme` slots, or `KashiMetrics.of(context).text(KashiText.label)`), shadows from `KashiShadows.of(context)`, and control sizes and radii from `KashiMetrics.of(context)` (so `KashiTheme.light(density:, radiusFactor:, textScale:)` reaches the widget), never from the `KashiControl`/`KashiRadius` constants directly in a build method. Match the web exactly (label above, `KashiField`, `KashiInputBorder` ring, the React placeholders and messages), add a measurement to `test/metrics_test.dart`, and run `flutter analyze && flutter test` in `packages/flutter`.

`node scripts/audit-components.mjs --missing` lists every docs page that is missing from the nav, gallery, English data, guidelines, web components or Flutter.

## 6. Verify before you push

Run what CI runs, in this order, from the worktree:

```bash
npm ci && npm run build
npm test                      # all packages + size check
npm run figma:test            # then: git status shows only intended plugin outputs
npm run build -w @kashi-ui/docs
npm run check:icon-package
npm run test:consumer         # optional locally (~10 min); CI runs it
```

Then check it in the browser (launch config with `astro dev` from the worktree on its own port): open the docs page, use the React demo and the web component section with mouse and keyboard, Esc, min/max, light and dark, and a narrow width (popovers must not overflow; TimePicker needed `inset-inline: 0 auto`).

## 7. Ship

1. Commit on the feature branch, push (`git push git@github-sepantapouya:Sepantapouya/Kashi.git <branch>`), open a PR whose body says `Closes #<issue>`.
2. Watch CI (`curl https://api.github.com/repos/Sepantapouya/Kashi/actions/runs?branch=<branch>`); the build job takes ~30 min.
3. After merge, the Release workflow opens the **version PR** ("نسخهٔ جدید کاشی"); publishing to npm happens only when that PR is merged. A Release run can fail transiently; the next push to `main` retries it.
4. After publishing, `@kashi-ui/react` and `@kashi-ui/icons` can take ~10 minutes longer than the rest to show the new version on npm.
5. The "New in" card updates itself from the changeset's `featured` line (§2).

## Done means

Every box, for every new component. If one does not apply, say why in the PR:

- [ ] React, CSS and `fa` + `en` messages; keyboard, RTL and reduced motion work
- [ ] Web component, and with it Vue, Svelte and WordPress; Flutter widget; Figma component
- [ ] Docs page with live demos, props, keyboard and accessibility; reachable from the sidebar and gallery
- [ ] Device-fit panel under the title (`devices.ts`) and atomic level (`atomic.ts`)
- [ ] The three tabs, overview, spec and accessibility, with measured images and motion videos (`specs.ts`, `SpecLab.tsx`, `npm run media`)
- [ ] Usage guidelines, English description, web component section
- [ ] Numbers with a decimal or time separator are laid out left to right, also in Persian («۷۰٫۷», «۱۴:۳۰»)
- [ ] The "جدید" badge in `nav.ts` only on the newest batch; remove it from the previous one
- [ ] Tests in each package, size budgets, README mentions, changeset
- [ ] `npm test`, `npm run figma:test` and the docs build pass, and you used it in the browser with mouse, keyboard and a phone width
