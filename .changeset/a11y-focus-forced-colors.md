---
"@kashi-ui/css": patch
---

Accessibility fixes found while preparing the Accessibility Conformance Report (`/en/docs/accessibility-report/`):

- A read-only `Input` (and `kashi-input` with `readonly`) now shows the focus ring when it receives keyboard focus; before, it looked the same focused or not (WCAG 2.4.7).
- The selected tab of segmented `Tabs` now shows the focus ring; the rule that hides its shadow under the moving indicator also removed the ring.
- In Windows High Contrast / `forced-colors` mode, keyboard focus is now visible on `Slider` and `PriceRange` thumbs, `TreeView` items, `OtpInput` and `PlateInput`. Their rings were box shadows, which forced-colors mode removes.
- `Gallery` with a fixed `columns` value no longer overflows narrow screens: each column's minimum is its share of the width instead of 7.5rem, so a 3-column gallery fits at 320px (WCAG 1.4.10). Galleries without `columns` are unchanged.
