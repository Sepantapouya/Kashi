// گزارش رسمی دسترس‌پذیری کاشی (Accessibility Conformance Report) بر پایهٔ قالب VPAT® 2.5Rev، نسخهٔ WCAG.
// این فایل تنها منبع گزارش است: صفحهٔ /docs/accessibility-report/، فایل‌های docs/accessibility/*.md و PDF همه از همین ساخته می‌شوند.
// متن گزارش انگلیسی است (زبان رایج این سندها)؛ خلاصهٔ فارسی پایین فایل است.
// عددها و تاریخ از acr-results.json می‌آیند که scripts/acr/refresh.mjs پر می‌کند. راهنما: docs/accessibility/README.md
//
// قرارداد سطح‌ها: همان پنج اصطلاح ITI. «Partially Supports» دو جا به کار رفته و در Notes گفته شده:
//   (۱) بخشی از کامپوننت‌ها معیار را برآورده نمی‌کنند (مثل 2.5.7)، یا
//   (۲) کامپوننت سازوکار را می‌دهد ولی نتیجه به ورودی توسعه‌دهنده بسته است (متن جایگزین، برچسب، رنگ برند).
import results from "./acr-results.json" with { type: "json" };

export const ACR = {
  company: "Kashi",
  title: "Kashi Accessibility Conformance Report",
  edition: "WCAG Edition",
  template: "VPAT® Version 2.5Rev (April 2025)",
  contact: "https://github.com/Sepantapouya/Kashi/issues/new?labels=a11y",
  contactLabel: "GitHub issues with the a11y label: github.com/Sepantapouya/Kashi/issues",
};

export { results };

export const PRODUCT = {
  name: "Kashi design system: web UI packages",
  packages: ["@kashi-ui/react", "@kashi-ui/elements", "@kashi-ui/vue", "@kashi-ui/svelte", "@kashi-ui/css", "@kashi-ui/tokens"],
  description:
    "Kashi is an open-source (MIT) Persian, right-to-left-first design system. The evaluated packages render user-interface components for web applications: React components (@kashi-ui/react), framework-free Web Components (@kashi-ui/elements, which the Vue and Svelte packages wrap), the CSS component layer (@kashi-ui/css) and the design tokens it is built on (@kashi-ui/tokens). Kashi is a component library, not a finished website: the components are evaluated as rendered in the live examples of the reference documentation, and the conformance of an application built with Kashi also depends on how the developer uses them.",
};

const EV = {
  axe: "Automated: axe-core on every live example (tests/a11y/axe.spec.mjs), light, dark and high-contrast themes",
  kbd: "Automated keyboard tests with real key presses (tests/interaction/*.spec.mjs)",
  unit: "Automated ARIA assertions on rendered markup (packages/react/test, packages/elements/test)",
  contrast: "Automated build gate: packages/tokens/contrast.mjs",
  reflow: "Automated: scripts/acr/evaluate.mjs at a 320 CSS px viewport",
  spacing: "Automated: scripts/acr/evaluate.mjs with WCAG text-spacing overrides",
  target: "Automated: scripts/acr/evaluate.mjs target-size and spacing measurement",
  focus: "Automated: scripts/acr/evaluate.mjs focus-indicator and obscured-focus scan, normal and forced-colors",
  manual: "Manual review in Chrome with keyboard",
  code: "Source review",
  na: "Not applicable by scope",
};

// level: A | AA | AAA؛ since: "2.0" | "2.1 and 2.2" | "2.2 only"
// c: Supports | Partially Supports | Does Not Support | Not Applicable | Not Evaluated
export const CRITERIA = [
  // ───────────── Level A
  {
    id: "1.1.1", name: "Non-text Content", level: "A", since: "2.0", c: "Partially Supports", ev: ["axe", "unit", "code"],
    r: "Decorative icons inside components are hidden from assistive technology (aria-hidden). Components that convey information graphically expose a text alternative: Avatar (role=img with the person's name and status), QRCode (role=img with a label), charts (a visually hidden data table), ActivityHeatmap and IranMap (role=img with a summary), loading spinners (role=status text). Partially: images passed to Gallery, Carousel, Lightbox, Card and Avatar, and icon-only buttons, depend on alt text or aria-label supplied by the developer. React <Button iconOnly> logs a development warning when aria-label is missing, and <kashi-button icon-only> and <kashi-toggle icon-only> log a console warning when they have no label, title or text. axe found no missing alternatives in the documented examples.",
  },
  { id: "1.2.1", name: "Audio-only and Video-only (Prerecorded)", level: "A", since: "2.0", c: "Not Applicable", ev: ["na"], r: "The components do not play audio or video. Media placed in Carousel or Lightbox by the developer is the developer's content." },
  { id: "1.2.2", name: "Captions (Prerecorded)", level: "A", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No component plays synchronized media." },
  { id: "1.2.3", name: "Audio Description or Media Alternative (Prerecorded)", level: "A", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No component plays synchronized media." },
  {
    id: "1.3.1", name: "Info and Relationships", level: "A", since: "2.0", c: "Supports", ev: ["axe", "unit", "manual", "code"],
    r: "Structure is conveyed in markup: native form controls with <label for>, hint and error text joined with aria-describedby, aria-invalid and required on invalid fields (verified in the Form example: after submit every invalid field has aria-invalid=true and its error text in its description), fieldset/legend and RadioGroup, real <table> markup in DataTable, lists for menus and navigation, <nav> landmarks with names in Navbar, SideNav, Breadcrumb and Pagination, dialogs with aria-labelledby. Components that render their own headings let the developer set the level so they fit the page outline: CardTitle accepts an as prop (default h3); Kanban, NotificationCenter, Scheduler, Invoice and PaymentReceipt accept headingLevel (Web Components: heading-level), and their sub-headings follow one level below.",
  },
  { id: "1.3.2", name: "Meaningful Sequence", level: "A", since: "2.0", c: "Supports", ev: ["manual", "code"], r: "DOM order matches visual order. Right-to-left layout uses logical CSS properties (inline-start/end), not visual re-ordering, so reading order is correct in both RTL and LTR. Mixed Persian and Latin runs (numbers, codes, IBAN) are isolated with dir=\"ltr\" or <bdi> so their character order is preserved." },
  { id: "1.3.3", name: "Sensory Characteristics", level: "A", since: "2.0", c: "Supports", ev: ["manual"], r: "Component instructions and built-in messages do not rely on shape, position or sound alone. Developer-authored instructions are outside the components." },
  {
    id: "1.4.1", name: "Use of Color", level: "A", since: "2.0", c: "Supports", ev: ["axe", "manual", "code"],
    r: "State is not conveyed by color alone: errors add an icon and text, selected tabs/segments/chips add a shape or weight change and aria-selected/aria-pressed, links inside text are underlined (axe link-in-text-block passes), required fields carry an asterisk and the required attribute, chart series are also identified in the accessible data table.",
  },
  { id: "1.4.2", name: "Audio Control", level: "A", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No component plays audio." },
  {
    id: "2.1.1", name: "Keyboard", level: "A", since: "2.0", c: "Supports", ev: ["kbd", "manual", "code"],
    r: "All interactive components are operable from the keyboard; composite widgets follow WAI-ARIA Authoring Practices with RTL-aware arrow keys. Tested with real key presses: dialog, drawer and bottom sheet, combobox, select, tabs, radio group, menu, accordion, sortable list, kanban, chat composer, lightbox, scheduler, date picker, slider (range), OTP, national-ID and card inputs, number input, tag input, tree view, rating, tooltip, popover and command palette. Pointer-only gestures (drawing in SignaturePad) have keyboard alternatives (typed signature).",
  },
  { id: "2.1.2", name: "No Keyboard Trap", level: "A", since: "2.0", c: "Supports", ev: ["kbd"], r: "Modal components (dialog, drawer, bottom sheet, command palette, lightbox, tour) keep focus inside while open by design and release it with Escape or the close button, returning focus to the trigger; this is verified for each in tests/interaction/keyboard.spec.mjs. Non-modal components never trap focus." },
  { id: "2.1.4", name: "Character Key Shortcuts", level: "A", since: "2.1 and 2.2", c: "Supports", ev: ["code"], r: "No component registers a single-character shortcut. CommandPalette opens with Ctrl/⌘+K (a modifier shortcut). Single keys act only while the relevant component has focus (for example arrow keys in a listbox, Enter in the chat composer)." },
  {
    id: "2.2.1", name: "Timing Adjustable", level: "A", since: "2.0", c: "Supports", ev: ["code"],
    r: "Toasts auto-dismiss after 5 s by default, pause while hovered or focused, never auto-dismiss when they contain an action, and accept duration (including Infinity). Carousel autoplay is off by default; when enabled it pauses on hover, focus and hidden tab, and has a pause button. No component imposes a session time limit; Countdown and OTP resend timers only display time and do not end the user's task.",
  },
  {
    id: "2.2.2", name: "Pause, Stop, Hide", level: "A", since: "2.0", c: "Supports", ev: ["code", "manual"],
    r: "Carousel autoplay has a visible pause/play control and stops on hover and focus. Skeleton shimmer and spinners are loading indicators that stop when loading ends; all animation is reduced to near-zero duration under prefers-reduced-motion (packages/css/src/base.css). StreamingText runs once and stops.",
  },
  { id: "2.3.1", name: "Three Flashes or Below Threshold", level: "A", since: "2.0", c: "Supports", ev: ["code"], r: "No component flashes. Animations are opacity and transform transitions under 1 s." },
  { id: "2.4.1", name: "Bypass Blocks", level: "A", since: "2.0", c: "Partially Supports", ev: ["code"], r: "Bypass is a page-level responsibility. Kashi provides the means: a .k-skip-link class for a \"skip to main content\" link and named <nav> landmarks in Navbar, SideNav, Breadcrumb and Pagination. The application must add the skip link and a <main> landmark." },
  { id: "2.4.2", name: "Page Titled", level: "A", since: "2.0", c: "Not Applicable", ev: ["na"], r: "Components do not set the document title; this belongs to the application. Dialogs, drawers and sheets have accessible names from their title." },
  { id: "2.4.3", name: "Focus Order", level: "A", since: "2.0", c: "Supports", ev: ["kbd", "manual"], r: "Focus order follows DOM order. Overlays move focus inside when opened and return it to the trigger when closed (tested). Menus, comboboxes and tree views use roving focus or aria-activedescendant so Tab leaves the widget in one step. Popovers render in the top layer without moving their DOM position, so focus order is preserved." },
  { id: "2.4.4", name: "Link Purpose (In Context)", level: "A", since: "2.0", c: "Partially Supports", ev: ["axe", "code"], r: "Links generated by components have descriptive names: Breadcrumb items, Pagination (\"page 3\", \"next page\") and SideNav items. Link text inside developer content (Card, Alert, Table cells) is supplied by the developer." },
  {
    id: "2.5.1", name: "Pointer Gestures", level: "A", since: "2.1 and 2.2", c: "Supports", ev: ["code"],
    r: "No component requires a multipoint or path-based gesture. Carousel swipe has previous/next buttons and dots; Lightbox and ImageCropper zoom have + and − buttons; BottomSheet drag has an expand/collapse button; SignaturePad drawing is essential to a handwritten signature and has a typed-signature alternative.",
  },
  { id: "2.5.2", name: "Pointer Cancellation", level: "A", since: "2.1 and 2.2", c: "Supports", ev: ["code"], r: "Activation uses the click event (up-event) on native buttons. Drag operations in SortableList, Kanban, Gantt and Splitter are committed only on pointer-up and are cancelled on pointercancel or Escape, restoring the original order." },
  { id: "2.5.3", name: "Label in Name", level: "A", since: "2.1 and 2.2", c: "Supports", ev: ["axe", "code"], r: "Accessible names of controls with visible text are taken from that text (native <label>, button content). Where an aria-label is added, it starts with the visible text (for example Kanban cards: card title followed by the column). axe label-content-name-mismatch passes on all examples." },
  { id: "2.5.4", name: "Motion Actuation", level: "A", since: "2.1 and 2.2", c: "Not Applicable", ev: ["code"], r: "No component uses device motion or orientation sensors." },
  { id: "3.1.1", name: "Language of Page", level: "A", since: "2.0", c: "Not Applicable", ev: ["na"], r: "Page language is set by the application on <html>. KashiProvider and the locale option change component strings and direction, not the page language. The documentation sets lang=\"fa\" dir=\"rtl\"." },
  { id: "3.2.1", name: "On Focus", level: "A", since: "2.0", c: "Supports", ev: ["kbd", "manual"], r: "Focus never triggers a change of context. Focus shows tooltips (not a change of context) and opens nothing else." },
  { id: "3.2.2", name: "On Input", level: "A", since: "2.0", c: "Supports", ev: ["kbd", "manual"], r: "Changing a value does not submit forms or move focus unexpectedly. OtpInput fires onComplete once when the last digit is entered; whether that submits is the developer's choice and should be described next to the field." },
  { id: "3.2.6", name: "Consistent Help", level: "A", since: "2.2 only", c: "Not Applicable", ev: ["na"], r: "Applies to sets of web pages; components do not place help mechanisms across pages." },
  {
    id: "3.3.1", name: "Error Identification", level: "A", since: "2.0", c: "Supports", ev: ["unit", "manual"],
    r: "Fields with an error show the error in text, set aria-invalid=\"true\" and reference the message with aria-describedby (asserted in packages/react/test/a11y.test.mjs). In the Form example, submitting an empty form moves focus to the first invalid field and announces a summary (\"6 items need correcting\") in a live region. Persian validators (national ID, card, IBAN, mobile, postal code) return specific messages.",
  },
  { id: "3.3.2", name: "Labels or Instructions", level: "A", since: "2.0", c: "Partially Supports", ev: ["axe", "unit", "manual"], r: "Every input component renders a visible <label> when given label, and supports hint text and required/optional markers. Partially: the developer must pass label (or aria-label); a field without it has no label. axe found no unlabeled fields in the documented examples." },
  { id: "3.3.7", name: "Redundant Entry", level: "A", since: "2.2 only", c: "Not Applicable", ev: ["na"], r: "Applies to multi-step processes built by the application. Components keep their own values while mounted; Stepper does not discard entered data." },
  { id: "4.1.1", name: "Parsing", level: "A", since: "2.0", c: "Supports", ev: ["axe"], r: "WCAG 2.0 and 2.1: always supported per the September 2023 errata. WCAG 2.2: obsolete and removed, does not apply. Generated markup is also valid and IDs are unique (React useId)." },
  {
    id: "4.1.2", name: "Name, Role, Value", level: "A", since: "2.0", c: "Supports", ev: ["axe", "unit", "kbd"],
    r: "Native elements are used where they exist (button, input, select, dialog, details, input type=range). Custom widgets expose WAI-ARIA roles, names and states: switch (role=switch), tabs (tablist/tab/tabpanel, aria-selected), combobox/listbox (aria-expanded, aria-activedescendant), tree (aria-expanded, aria-level), slider (aria-valuenow/text), menu, rating (radiogroup), splitter (separator with aria-valuenow), IranMap (radio/checkbox). axe aria-* and name rules pass in all three themes; unit tests assert the attributes. Names that depend on developer input are covered in 1.1.1 and 3.3.2.",
  },

  // ───────────── Level AA
  { id: "1.2.4", name: "Captions (Live)", level: "AA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No component plays live media." },
  { id: "1.2.5", name: "Audio Description (Prerecorded)", level: "AA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No component plays prerecorded video." },
  { id: "1.3.4", name: "Orientation", level: "AA", since: "2.1 and 2.2", c: "Supports", ev: ["code", "reflow"], r: "No component locks orientation; layouts are responsive and work in portrait and landscape." },
  {
    id: "1.3.5", name: "Identify Input Purpose", level: "AA", since: "2.1 and 2.2", c: "Partially Supports", ev: ["code", "manual"],
    r: "Purpose-specific inputs set autocomplete: MobileInput and LandlineInput (tel-national), CardNumberInput (cc-number), PostalCodeInput (postal-code), OtpInput (one-time-code), AddressForm (street-address, address-line2/3), password fields (new-password/current-password). The generic Input sets autocomplete from its type (email, tel, url); the developer can override it, including with off. Partially: for other personal-data fields on a generic Input (for example name or address parts) the developer must add the autocomplete token. Inputs for Iranian identifiers with no HTML autocomplete token (national ID, Sayad, IBAN) correctly use off.",
  },
  {
    id: "1.4.3", name: "Contrast (Minimum)", level: "AA", since: "2.0", c: "Partially Supports", ev: ["contrast", "axe"],
    r: "Every text/background token pair is computed at build time and the build fails below 4.5:1 ({contrastPairs} pairs across light and dark). axe color-contrast passes on every example in light, dark and high-contrast. Partially: a custom brand color passed to createTheme() is not checked by the build; the theme builder on the documentation site reports its contrast, but the developer is responsible for the result.",
  },
  { id: "1.4.4", name: "Resize Text", level: "AA", since: "2.0", c: "Supports", ev: ["code", "reflow"], r: "Type sizes are in rem (tokens: calc(rem × --k-text-scale)), so components follow browser text size and zoom to 200% without loss. Chart axis tick labels use fixed px inside SVG; they scale with page zoom but not with text-only resizing." },
  { id: "1.4.5", name: "Images of Text", level: "AA", since: "2.0", c: "Supports", ev: ["code"], r: "Components render text as text. Logos (bank logos) are the only images containing text, which the criterion exempts." },
  {
    id: "1.4.10", name: "Reflow", level: "AA", since: "2.1 and 2.2", c: "Supports", ev: ["reflow", "manual"],
    r: "At a 320 CSS px viewport every example was measured for content wider than its container. Components reflow to a single column without page-level horizontal scrolling. Data tables, Gantt, Kanban, Scheduler, ActivityHeatmap, code blocks and the tab/segmented strips scroll horizontally inside their own keyboard-focusable region, as allowed for content that needs two-dimensional layout. Found and fixed during this evaluation: Gallery with a fixed columns value kept a 7.5rem minimum per column and overflowed at 320 px (regression test in tests/interaction/a11y-regressions.spec.mjs). The other scan findings were each checked: Calendar/DatePicker, MonthPicker, BankCard, PaymentReceipt and Invoice fit a 288 px container with no page-level scrolling when rendered alone (the overflow came from fixed-width documentation fixtures and demo switches); the charts finding is a data table, which is exempt.",
  },
  {
    id: "1.4.11", name: "Non-text Contrast", level: "AA", since: "2.1 and 2.2", c: "Partially Supports", ev: ["contrast", "focus"],
    r: "Input, checkbox, radio and switch borders are part of the build gate at 3:1 in both themes; chart colors are checked at 3:1 against the dark surface. Focus indicators use the brand border token. In forced-colors mode, checkbox and switch fall back to native rendering so state remains visible, and focus indicators use system colors (fixed for Slider, TreeView, OtpInput and PlateInput during this evaluation). Partially: the same custom-brand-color caveat as 1.4.3 applies.",
  },
  { id: "1.4.12", name: "Text Spacing", level: "AA", since: "2.1 and 2.2", c: "Supports", ev: ["spacing"], r: "With line height 1.5, paragraph spacing 2×, letter spacing 0.12× and word spacing 0.16× the font size applied to every example, no text was clipped in any container with hidden overflow (text deliberately truncated with an ellipsis or line clamp, whose full text is available, was excluded). Note: Persian is written in Arabic script, where letter spacing breaks letter joining; WCAG exempts scripts that do not use a property, but the check was applied anyway." },
  {
    id: "1.4.13", name: "Content on Hover or Focus", level: "AA", since: "2.1 and 2.2", c: "Supports", ev: ["kbd", "manual"],
    r: "Tooltip appears on hover and focus, can be dismissed with Escape without moving pointer or focus, stays visible when the pointer moves onto it, and stays until hover/focus is removed (Escape dismissal tested in tests/interaction/components.spec.mjs; hover persistence checked manually with a scripted pointer in Chrome). Popover and menus open on click, not hover.",
  },
  { id: "2.4.5", name: "Multiple Ways", level: "AA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "Applies to sets of web pages. Kashi provides navigation components (Navbar, SideNav, Breadcrumb, CommandPalette, SearchSuggest) for applications to offer multiple ways." },
  { id: "2.4.6", name: "Headings and Labels", level: "AA", since: "2.0", c: "Partially Supports", ev: ["manual", "code"], r: "Built-in labels are descriptive Persian strings (and English with locale=\"en\"), reviewed manually: close buttons (\"بستن\"), pagination, carousel, calendar navigation, sortable handles (\"move item X\"). Partially: headings and labels supplied by the developer must be descriptive; fixed heading levels in some composite components are noted under 1.3.1." },
  {
    id: "2.4.7", name: "Focus Visible", level: "AA", since: "2.0", c: "Supports", ev: ["focus", "kbd"],
    r: "Every focusable control shows a keyboard focus indicator via :focus-visible (2 px brand outline or a 4 px ring). {controls} focusable controls across all examples were focused from script and compared pixel by pixel before and after focus, in normal and in forced-colors mode. Found and fixed during this evaluation: a read-only Input, and the selected tab of segmented Tabs, showed no change on focus; and in forced-colors mode (where box shadows are removed) Slider, TreeView items, OtpInput and PlateInput lost their indicator. Regression tests: tests/interaction/a11y-regressions.spec.mjs.",
  },
  { id: "2.4.11", name: "Focus Not Obscured (Minimum)", level: "AA", since: "2.2 only", c: "Supports", ev: ["focus", "kbd"], r: "No focused control in any example was fully hidden by other content. Overlays that cover the page (dialog, drawer, sheet, command palette, tour) are modal and keep focus inside. Sticky headers or toasts that an application positions over its own content are the application's responsibility; Toaster is placed at a corner and does not take focus." },
  {
    id: "2.5.7", name: "Dragging Movements", level: "AA", since: "2.2 only", c: "Supports", ev: ["code", "kbd"],
    r: "Slider, PriceRange, ColorPicker and the BottomSheet handle can be operated with a single click or tap (or have buttons). Every component that is moved or resized by dragging also opens a menu with a single click or tap on its handle, in both React and Web Components: SortableList (move up, down, to the top or bottom), Kanban (up, down, move to each other column), editable Gantt (one day earlier or later, shorter or longer; can be turned off with rescheduleMenu when the application opens its own editor from onTaskClick), ImageCropper (up, down, left, right, center) and Splitter (smaller, larger, default size). The menu follows the menu pattern (arrow keys, Escape returns focus to the handle) and dragging no longer than 4 px counts as a click. Browser tests: tests/interaction/drag-alternatives.spec.mjs.",
  },
  { id: "2.5.8", name: "Target Size (Minimum)", level: "AA", since: "2.2 only", c: "Supports", ev: ["target", "code"], r: "Buttons have a minimum of 24 × 24 CSS px at every size (min-block-size and min-inline-size in button.css). Checkbox, radio and switch inputs are smaller but their label is part of the target. The scan measured {controls} controls and found none below 24 × 24 that also failed the spacing exception (a 24 px circle centred on the target not intersecting another target). Inline links in text are exempt." },
  { id: "3.1.2", name: "Language of Parts", level: "AA", since: "2.0", c: "Partially Supports", ev: ["code"], r: "Components isolate Latin-script values (numbers, codes, e-mail, IBAN) with dir=\"ltr\" for correct ordering but do not set lang on them, and built-in strings follow the locale option. Passages in another language inside developer content need lang set by the developer." },
  { id: "3.2.3", name: "Consistent Navigation", level: "AA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "Applies to sets of web pages built by the application." },
  { id: "3.2.4", name: "Consistent Identification", level: "AA", since: "2.0", c: "Supports", ev: ["code"], r: "Built-in labels come from one message catalog per locale, so the same function has the same name in every component (for example \"بستن\" for every close button)." },
  { id: "3.3.3", name: "Error Suggestion", level: "AA", since: "2.0", c: "Supports", ev: ["unit", "manual"], r: "Built-in Persian validators explain how to fix the value (for example the expected number of digits for a card or national ID); @kashi-ui/schemas reuses the same messages for Zod and Yup. Messages written by the developer are their responsibility; the documentation gives guidance." },
  { id: "3.3.4", name: "Error Prevention (Legal, Financial, Data)", level: "AA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "Submitting legal or financial transactions is application behavior. Kashi supplies the means: Dialog for confirmation, input validation for card, IBAN and Sayad check numbers, and Toast with an undo action." },
  { id: "3.3.8", name: "Accessible Authentication (Minimum)", level: "AA", since: "2.2 only", c: "Supports", ev: ["code", "kbd"], r: "Components never require a cognitive function test. Password inputs allow paste and have a show/hide button and autocomplete for password managers; OtpInput accepts pasted codes (Persian or Latin digits) and autocomplete=\"one-time-code\"." },
  { id: "4.1.3", name: "Status Messages", level: "AA", since: "2.1 and 2.2", c: "Supports", ev: ["unit", "manual", "code"], r: "Status messages use live regions without moving focus: Toaster (aria-live polite; role=alert for errors, role=status otherwise), Alert (role=alert / role=status, unit-tested), Button loading state (role=status), form error summary, Sortable and Kanban move announcements, Calendar and Scheduler title changes, chart loading/empty states." },

  // ───────────── Level AAA (reported for information; Kashi targets AA)
  { id: "1.2.6", name: "Sign Language (Prerecorded)", level: "AAA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No synchronized media." },
  { id: "1.2.7", name: "Extended Audio Description (Prerecorded)", level: "AAA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No synchronized media." },
  { id: "1.2.8", name: "Media Alternative (Prerecorded)", level: "AAA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No synchronized media." },
  { id: "1.2.9", name: "Audio-only (Live)", level: "AAA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No live audio." },
  { id: "1.3.6", name: "Identify Purpose", level: "AAA", since: "2.1 and 2.2", c: "Not Evaluated", ev: [], r: "" },
  { id: "1.4.6", name: "Contrast (Enhanced)", level: "AAA", since: "2.0", c: "Partially Supports", ev: ["contrast", "axe"], r: "In high-contrast mode (prefers-contrast: more or data-contrast=\"more\") every text pair is checked at 7:1 by the build ({highPairs} pairs) and axe runs on all examples in that mode. In the default themes some secondary text is between 4.5:1 and 7:1." },
  { id: "1.4.7", name: "Low or No Background Audio", level: "AAA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "No audio." },
  { id: "1.4.8", name: "Visual Presentation", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "1.4.9", name: "Images of Text (No Exception)", level: "AAA", since: "2.0", c: "Supports", ev: ["code"], r: "Components render text as text; bank logos are logotypes." },
  { id: "2.1.3", name: "Keyboard (No Exception)", level: "AAA", since: "2.0", c: "Partially Supports", ev: ["kbd"], r: "Everything is keyboard operable except freehand drawing in SignaturePad, which offers a typed alternative." },
  { id: "2.2.3", name: "No Timing", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "2.2.4", name: "Interruptions", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "2.2.5", name: "Re-authenticating", level: "AAA", since: "2.0", c: "Not Applicable", ev: ["na"], r: "Authentication sessions are application behavior." },
  { id: "2.2.6", name: "Timeouts", level: "AAA", since: "2.1 and 2.2", c: "Not Applicable", ev: ["na"], r: "Components do not store or time out user data." },
  { id: "2.3.2", name: "Three Flashes", level: "AAA", since: "2.0", c: "Supports", ev: ["code"], r: "No component flashes." },
  { id: "2.3.3", name: "Animation from Interactions", level: "AAA", since: "2.1 and 2.2", c: "Supports", ev: ["code", "axe"], r: "Under prefers-reduced-motion: reduce every animation and transition is reduced to 0.01 ms (packages/css/src/base.css); the a11y tests run with reduced motion." },
  { id: "2.4.8", name: "Location", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "2.4.9", name: "Link Purpose (Link Only)", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "2.4.10", name: "Section Headings", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "2.4.12", name: "Focus Not Obscured (Enhanced)", level: "AAA", since: "2.2 only", c: "Not Evaluated", ev: [], r: "" },
  { id: "2.4.13", name: "Focus Appearance", level: "AAA", since: "2.2 only", c: "Not Evaluated", ev: [], r: "The default indicator is a 2 px brand-color outline offset 2 px (4 px on buttons); its contrast against adjacent colors has not been measured for every component." },
  { id: "2.5.5", name: "Target Size", level: "AAA", since: "2.1 and 2.2", c: "Not Evaluated", ev: [], r: "" },
  { id: "2.5.6", name: "Concurrent Input Mechanisms", level: "AAA", since: "2.1 and 2.2", c: "Supports", ev: ["code"], r: "Components use pointer events and keyboard events together and never restrict input to one modality." },
  { id: "3.1.3", name: "Unusual Words", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "3.1.4", name: "Abbreviations", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "3.1.5", name: "Reading Level", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "3.1.6", name: "Pronunciation", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "3.2.5", name: "Change on Request", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "3.3.5", name: "Help", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "3.3.6", name: "Error Prevention (All)", level: "AAA", since: "2.0", c: "Not Evaluated", ev: [], r: "" },
  { id: "3.3.9", name: "Accessible Authentication (Enhanced)", level: "AAA", since: "2.2 only", c: "Not Evaluated", ev: [], r: "" },
];

export const EVIDENCE = EV;

export const TERMS = [
  ["Supports", "The functionality of the product has at least one method that meets the criterion without known defects or meets with equivalent facilitation."],
  ["Partially Supports", "Some functionality of the product does not meet the criterion."],
  ["Does Not Support", "The majority of product functionality does not meet the criterion."],
  ["Not Applicable", "The criterion is not relevant to the product."],
  ["Not Evaluated", "The product has not been evaluated against the criterion. This can only be used in WCAG Level AAA criteria."],
];

/** {contrastPairs} و مانند آن در متن‌ها با عدد واقعی پر می‌شود */
export const fill = (s) => s.replace(/\{(\w+)\}/g, (m, k) => (results[k] ?? results.evaluate?.[k] ?? m).toLocaleString("en-US"));
