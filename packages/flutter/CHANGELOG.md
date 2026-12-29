## 0.2.9

- `KashiBadge.count` and `max` for counters: 120 reads «۹۹+».
- `KashiAvatar` with no name and no image shows a person (or your own `icon`) and is read as «کاربر».
- `KashiCard.disabled`: faded, and nothing in it reacts.
- `KashiPopover.initiallyOpen`, `offset` and `modal`.
- `KashiMultiSegmentedControl`: a segmented control with any number of segments on.
- `KashiTreeView.onCheckedChanged` adds check boxes with a half-ticked state for branches; `loadChildren` loads a branch when it opens; `KashiTreeNode.disabled` and `isLeaf`.
- Fixed: `KashiProgress` and `KashiProgressRing` with `NaN` (0 of 0) threw; `KashiAvatar` shows the initials when its photo does not load.
- Fixed: `KashiTimeField` accepts "9:30" and "930", keeps the caret in place and its arrow keys stay inside `min` and `max`; `JalaliDateRangeField` follows a value changed by its parent.
- Fixed: dialogs, bottom sheets, drawers and toasts stay above the on-screen keyboard and inside the safe area; a sheet that a `PopScope` keeps open goes back to its place.
- Fixed: a long `KashiMenu` scrolls to the row chosen with the keyboard.
- Fixed: `KashiSignaturePad` in a scrolling page draws downward strokes instead of scrolling, and a tap draws a dot.
- Fixed: `KashiTimeClock` moves on to the minutes with a tap inside a scroll view, "now" stays inside `min` and `max`, and `KashiTimeField` follows a value changed by its parent.
- Fixed: `KashiDataTable` sorts booleans and mixed values, keeps equal rows in order and sorts Persian text by the Persian alphabet (`comparePersian`).
- Fixed: `KashiRangeSlider` reaches `max` when the step does not divide the range; `KashiSelect` and `KashiCarousel` survive losing options or slides; `JalaliMonthPicker` opens inside its range.
- Fixed: `KashiNumberInput` kept no decimals with `thousands`, and stepping by 0.1 or 0.2 left float noise.
- Fixed: `KashiPriceRange` rounded a value and called `onChanged` when a field was only passed through.
- Fixed: `JalaliCalendar` opens inside `firstDate`/`lastDate` and no longer jumps to Farvardin after the last month; `JalaliDateField` follows a value changed by its parent.
- Fixed: the `KashiTextarea` counter and the `KashiChatComposer` send button follow text set through the controller.
- Fixed: a half-typed number (mobile, card, national ID and the like) showed no error after leaving the field; now it does, like the web, and the operator or bank name stays next to it.
- `KashiButtonVariant.ghost`: brand-colored text with no border or background, and a soft brand fill on hover (`.k-btn--ghost`).
- `KashiBankCard.iban` shows the IBAN (شبا) under the card number.
- `KashiBankCard.variant`: the twelve designs of the web (`tile`, `aurora`, `holo`, `metal`, `minimal`, `damavand`, `shamsa`, `geometric`, `banknote`, `poster`, `night`, `vertical`), drawn from the same source and tinted with each bank's color. The default is now `tile` in the bank's color, not a turquoise gradient. `logo` places your own bank logo.
- 49 more components, so 99 of the web's 137 pages now have a Flutter counterpart:
  - Assistant: `KashiChatMessage`, `KashiTypingIndicator` (star, dots, or an optional glitch), `KashiChatComposer`, `KashiStreamingText` (never breaks a Persian word), `KashiReasoning`, `KashiToolCall`, `KashiApprovalCard`, `KashiSources` / `KashiCitation`, `KashiMessageFeedback`.
  - Shop and payment: `KashiPrice`, `KashiRating`, `KashiProductCard`, `KashiPricingCard`, `KashiTestimonial`, `KashiStatCard`, `KashiCountdown`, `KashiSwatchGroup`, `KashiBankCard`, `KashiPaymentReceipt`, `KashiInvoice`, `KashiDateTile`.
  - Choosing and moving: `KashiCombobox` (one or `.multiple`, with the forgiving Persian search), `KashiProvinceField`, `JalaliMonthPicker`, `KashiChipGroup`, `KashiToggleGroup`, `KashiButtonGroup`, `KashiTagInput`, `KashiTreeView`, `KashiBreadcrumb`, `KashiStepper`, `KashiSideNav`, `KashiNavbar`, `KashiContextMenu`.
  - Showing: `KashiChart` (bar, line, area), `KashiDonutChart`, `KashiActivityHeatmap`, `KashiTimeline`, `KashiMeter`, `KashiPasswordStrength`, `KashiCodeBlock`, `KashiCopyButton`, `KashiCarousel`, `KashiAnnouncementBar`, `KashiResult`, `KashiInlineEdit`, `KashiSignaturePad`, `KashiSortableList`, `KashiInfiniteList`, `KashiNotificationList`.
- `iranProvinces`: the 31 provinces with capital, area code and cities.
- Fixed: a `KashiMenu` or popover near the edge of the screen opened partly outside it.
- Fixed: a long `KashiBadge` overflowed its parent; it now ends with an ellipsis.
- `iranHoliday` now knows the lunar holidays (Tasua, Ashura, Eid al-Fitr and the rest) of 1403 to 1406 (`iranLunarHolidays`); `lunar: false` turns them off.
- For phones: `KashiNavigationBar`, `KashiList` / `KashiListItem` (swipe to delete, with a button for those who cannot drag), `KashiFab` / `KashiFabMenu`, `JalaliWheelPicker` / `KashiTimeWheelPicker` / `KashiWheelPicker`.
- `KashiGauge`, `KashiActivityRings`, `KashiSplitButton`, `KashiToolbar`, `KashiPersona`, `KashiInfoLabel` and `KashiLink`.
- `KashiBarcode` (EAN-13, EAN-8, Code 128) with `encodeBarcode`, and `KashiOrgChart`: side by side where there is room, a nested list on phones.
- `KashiMenuItem.children` for a submenu; `KashiTabs.overflow` puts the tabs that do not fit in a "more" menu; `KashiButton.borderRadius` for joined buttons.
- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.
- Fixed: `KashiNumberInput` read "2.5" as 25; decimals («۲٫۵» and "2.5") now work. More than 18 typed digits no longer throw, here or in `KashiPriceRange`, and an empty field no longer asserts when a screen reader is on.
- Fixed: empty or broken data no longer throws: `KashiTabs` with no tabs or an old index, `KashiDataTable` with no columns or `pageSize: 0`, `KashiRangeSlider` / `KashiPriceRange` with `NaN`, `step: 0` or `min` above `max`.
- Fixed: a second border inside `KashiNumberInput`, `KashiPriceRange` and `KashiTextarea`.
- Fixed: a six-digit `KashiOtp` overflowed a 320px wide phone; the slots now shrink together.
- `isValidIban` accepts an IBAN pasted with invisible direction marks; `iranHoliday` returns null outside the calendar's range.

## 0.2.8

- `KashiBadge.count` and `max` for counters: 120 reads «۹۹+».
- `KashiAvatar` with no name and no image shows a person (or your own `icon`) and is read as «کاربر».
- `KashiCard.disabled`: faded, and nothing in it reacts.
- `KashiPopover.initiallyOpen`, `offset` and `modal`.
- `KashiMultiSegmentedControl`: a segmented control with any number of segments on.
- `KashiTreeView.onCheckedChanged` adds check boxes with a half-ticked state for branches; `loadChildren` loads a branch when it opens; `KashiTreeNode.disabled` and `isLeaf`.
- Fixed: a half-typed number (mobile, card, national ID and the like) showed no error after leaving the field; now it does, like the web, and the operator or bank name stays next to it.
- `KashiButtonVariant.ghost`: brand-colored text with no border or background, and a soft brand fill on hover (`.k-btn--ghost`).
- `KashiBankCard.iban` shows the IBAN (شبا) under the card number.
- `KashiBankCard.variant`: the twelve designs of the web (`tile`, `aurora`, `holo`, `metal`, `minimal`, `damavand`, `shamsa`, `geometric`, `banknote`, `poster`, `night`, `vertical`), drawn from the same source and tinted with each bank's color. The default is now `tile` in the bank's color, not a turquoise gradient. `logo` places your own bank logo.
- 49 more components, so 99 of the web's 137 pages now have a Flutter counterpart:
  - Assistant: `KashiChatMessage`, `KashiTypingIndicator` (star, dots, or an optional glitch), `KashiChatComposer`, `KashiStreamingText` (never breaks a Persian word), `KashiReasoning`, `KashiToolCall`, `KashiApprovalCard`, `KashiSources` / `KashiCitation`, `KashiMessageFeedback`.
  - Shop and payment: `KashiPrice`, `KashiRating`, `KashiProductCard`, `KashiPricingCard`, `KashiTestimonial`, `KashiStatCard`, `KashiCountdown`, `KashiSwatchGroup`, `KashiBankCard`, `KashiPaymentReceipt`, `KashiInvoice`, `KashiDateTile`.
  - Choosing and moving: `KashiCombobox` (one or `.multiple`, with the forgiving Persian search), `KashiProvinceField`, `JalaliMonthPicker`, `KashiChipGroup`, `KashiToggleGroup`, `KashiButtonGroup`, `KashiTagInput`, `KashiTreeView`, `KashiBreadcrumb`, `KashiStepper`, `KashiSideNav`, `KashiNavbar`, `KashiContextMenu`.
  - Showing: `KashiChart` (bar, line, area), `KashiDonutChart`, `KashiActivityHeatmap`, `KashiTimeline`, `KashiMeter`, `KashiPasswordStrength`, `KashiCodeBlock`, `KashiCopyButton`, `KashiCarousel`, `KashiAnnouncementBar`, `KashiResult`, `KashiInlineEdit`, `KashiSignaturePad`, `KashiSortableList`, `KashiInfiniteList`, `KashiNotificationList`.
- `iranProvinces`: the 31 provinces with capital, area code and cities.
- Fixed: a `KashiMenu` or popover near the edge of the screen opened partly outside it.
- Fixed: a long `KashiBadge` overflowed its parent; it now ends with an ellipsis.
- `iranHoliday` now knows the lunar holidays (Tasua, Ashura, Eid al-Fitr and the rest) of 1403 to 1406 (`iranLunarHolidays`); `lunar: false` turns them off.
- For phones: `KashiNavigationBar`, `KashiList` / `KashiListItem` (swipe to delete, with a button for those who cannot drag), `KashiFab` / `KashiFabMenu`, `JalaliWheelPicker` / `KashiTimeWheelPicker` / `KashiWheelPicker`.
- `KashiGauge`, `KashiActivityRings`, `KashiSplitButton`, `KashiToolbar`, `KashiPersona`, `KashiInfoLabel` and `KashiLink`.
- `KashiBarcode` (EAN-13, EAN-8, Code 128) with `encodeBarcode`, and `KashiOrgChart`: side by side where there is room, a nested list on phones.
- `KashiMenuItem.children` for a submenu; `KashiTabs.overflow` puts the tabs that do not fit in a "more" menu; `KashiButton.borderRadius` for joined buttons.
- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.
- Fixed: `KashiNumberInput` read "2.5" as 25; decimals («۲٫۵» and "2.5") now work. More than 18 typed digits no longer throw, here or in `KashiPriceRange`, and an empty field no longer asserts when a screen reader is on.
- Fixed: empty or broken data no longer throws: `KashiTabs` with no tabs or an old index, `KashiDataTable` with no columns or `pageSize: 0`, `KashiRangeSlider` / `KashiPriceRange` with `NaN`, `step: 0` or `min` above `max`.
- Fixed: a second border inside `KashiNumberInput`, `KashiPriceRange` and `KashiTextarea`.
- Fixed: a six-digit `KashiOtp` overflowed a 320px wide phone; the slots now shrink together.
- `isValidIban` accepts an IBAN pasted with invisible direction marks; `iranHoliday` returns null outside the calendar's range.

## 0.2.7

- Fixed: a half-typed number (mobile, card, national ID and the like) showed no error after leaving the field; now it does, like the web, and the operator or bank name stays next to it.
- `KashiButtonVariant.ghost`: brand-colored text with no border or background, and a soft brand fill on hover (`.k-btn--ghost`).
- `KashiBankCard.iban` shows the IBAN (شبا) under the card number.
- `KashiBankCard.variant`: the twelve designs of the web (`tile`, `aurora`, `holo`, `metal`, `minimal`, `damavand`, `shamsa`, `geometric`, `banknote`, `poster`, `night`, `vertical`), drawn from the same source and tinted with each bank's color. The default is now `tile` in the bank's color, not a turquoise gradient. `logo` places your own bank logo.
- 49 more components, so 99 of the web's 137 pages now have a Flutter counterpart:
  - Assistant: `KashiChatMessage`, `KashiTypingIndicator` (star, dots, or an optional glitch), `KashiChatComposer`, `KashiStreamingText` (never breaks a Persian word), `KashiReasoning`, `KashiToolCall`, `KashiApprovalCard`, `KashiSources` / `KashiCitation`, `KashiMessageFeedback`.
  - Shop and payment: `KashiPrice`, `KashiRating`, `KashiProductCard`, `KashiPricingCard`, `KashiTestimonial`, `KashiStatCard`, `KashiCountdown`, `KashiSwatchGroup`, `KashiBankCard`, `KashiPaymentReceipt`, `KashiInvoice`, `KashiDateTile`.
  - Choosing and moving: `KashiCombobox` (one or `.multiple`, with the forgiving Persian search), `KashiProvinceField`, `JalaliMonthPicker`, `KashiChipGroup`, `KashiToggleGroup`, `KashiButtonGroup`, `KashiTagInput`, `KashiTreeView`, `KashiBreadcrumb`, `KashiStepper`, `KashiSideNav`, `KashiNavbar`, `KashiContextMenu`.
  - Showing: `KashiChart` (bar, line, area), `KashiDonutChart`, `KashiActivityHeatmap`, `KashiTimeline`, `KashiMeter`, `KashiPasswordStrength`, `KashiCodeBlock`, `KashiCopyButton`, `KashiCarousel`, `KashiAnnouncementBar`, `KashiResult`, `KashiInlineEdit`, `KashiSignaturePad`, `KashiSortableList`, `KashiInfiniteList`, `KashiNotificationList`.
- `iranProvinces`: the 31 provinces with capital, area code and cities.
- Fixed: a `KashiMenu` or popover near the edge of the screen opened partly outside it.
- Fixed: a long `KashiBadge` overflowed its parent; it now ends with an ellipsis.
- `iranHoliday` now knows the lunar holidays (Tasua, Ashura, Eid al-Fitr and the rest) of 1403 to 1406 (`iranLunarHolidays`); `lunar: false` turns them off.
- For phones: `KashiNavigationBar`, `KashiList` / `KashiListItem` (swipe to delete, with a button for those who cannot drag), `KashiFab` / `KashiFabMenu`, `JalaliWheelPicker` / `KashiTimeWheelPicker` / `KashiWheelPicker`.
- `KashiGauge`, `KashiActivityRings`, `KashiSplitButton`, `KashiToolbar`, `KashiPersona`, `KashiInfoLabel` and `KashiLink`.
- `KashiBarcode` (EAN-13, EAN-8, Code 128) with `encodeBarcode`, and `KashiOrgChart`: side by side where there is room, a nested list on phones.
- `KashiMenuItem.children` for a submenu; `KashiTabs.overflow` puts the tabs that do not fit in a "more" menu; `KashiButton.borderRadius` for joined buttons.
- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.
- Fixed: `KashiNumberInput` read "2.5" as 25; decimals («۲٫۵» and "2.5") now work. More than 18 typed digits no longer throw, here or in `KashiPriceRange`, and an empty field no longer asserts when a screen reader is on.
- Fixed: empty or broken data no longer throws: `KashiTabs` with no tabs or an old index, `KashiDataTable` with no columns or `pageSize: 0`, `KashiRangeSlider` / `KashiPriceRange` with `NaN`, `step: 0` or `min` above `max`.
- Fixed: a second border inside `KashiNumberInput`, `KashiPriceRange` and `KashiTextarea`.
- Fixed: a six-digit `KashiOtp` overflowed a 320px wide phone; the slots now shrink together.
- `isValidIban` accepts an IBAN pasted with invisible direction marks; `iranHoliday` returns null outside the calendar's range.

## 0.2.6

- `KashiBankCard.iban` shows the IBAN (شبا) under the card number.
- `KashiBankCard.variant`: the twelve designs of the web (`tile`, `aurora`, `holo`, `metal`, `minimal`, `damavand`, `shamsa`, `geometric`, `banknote`, `poster`, `night`, `vertical`), drawn from the same source and tinted with each bank's color. The default is now `tile` in the bank's color, not a turquoise gradient. `logo` places your own bank logo.
- 49 more components, so 99 of the web's 137 pages now have a Flutter counterpart:
  - Assistant: `KashiChatMessage`, `KashiTypingIndicator` (star, dots, or an optional glitch), `KashiChatComposer`, `KashiStreamingText` (never breaks a Persian word), `KashiReasoning`, `KashiToolCall`, `KashiApprovalCard`, `KashiSources` / `KashiCitation`, `KashiMessageFeedback`.
  - Shop and payment: `KashiPrice`, `KashiRating`, `KashiProductCard`, `KashiPricingCard`, `KashiTestimonial`, `KashiStatCard`, `KashiCountdown`, `KashiSwatchGroup`, `KashiBankCard`, `KashiPaymentReceipt`, `KashiInvoice`, `KashiDateTile`.
  - Choosing and moving: `KashiCombobox` (one or `.multiple`, with the forgiving Persian search), `KashiProvinceField`, `JalaliMonthPicker`, `KashiChipGroup`, `KashiToggleGroup`, `KashiButtonGroup`, `KashiTagInput`, `KashiTreeView`, `KashiBreadcrumb`, `KashiStepper`, `KashiSideNav`, `KashiNavbar`, `KashiContextMenu`.
  - Showing: `KashiChart` (bar, line, area), `KashiDonutChart`, `KashiActivityHeatmap`, `KashiTimeline`, `KashiMeter`, `KashiPasswordStrength`, `KashiCodeBlock`, `KashiCopyButton`, `KashiCarousel`, `KashiAnnouncementBar`, `KashiResult`, `KashiInlineEdit`, `KashiSignaturePad`, `KashiSortableList`, `KashiInfiniteList`, `KashiNotificationList`.
- `iranProvinces`: the 31 provinces with capital, area code and cities.
- Fixed: a `KashiMenu` or popover near the edge of the screen opened partly outside it.
- Fixed: a long `KashiBadge` overflowed its parent; it now ends with an ellipsis.
- `iranHoliday` now knows the lunar holidays (Tasua, Ashura, Eid al-Fitr and the rest) of 1403 to 1406 (`iranLunarHolidays`); `lunar: false` turns them off.
- For phones: `KashiNavigationBar`, `KashiList` / `KashiListItem` (swipe to delete, with a button for those who cannot drag), `KashiFab` / `KashiFabMenu`, `JalaliWheelPicker` / `KashiTimeWheelPicker` / `KashiWheelPicker`.
- `KashiGauge`, `KashiActivityRings`, `KashiSplitButton`, `KashiToolbar`, `KashiPersona`, `KashiInfoLabel` and `KashiLink`.
- `KashiBarcode` (EAN-13, EAN-8, Code 128) with `encodeBarcode`, and `KashiOrgChart`: side by side where there is room, a nested list on phones.
- `KashiMenuItem.children` for a submenu; `KashiTabs.overflow` puts the tabs that do not fit in a "more" menu; `KashiButton.borderRadius` for joined buttons.
- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.
- Fixed: `KashiNumberInput` read "2.5" as 25; decimals («۲٫۵» and "2.5") now work. More than 18 typed digits no longer throw, here or in `KashiPriceRange`, and an empty field no longer asserts when a screen reader is on.
- Fixed: empty or broken data no longer throws: `KashiTabs` with no tabs or an old index, `KashiDataTable` with no columns or `pageSize: 0`, `KashiRangeSlider` / `KashiPriceRange` with `NaN`, `step: 0` or `min` above `max`.
- Fixed: a second border inside `KashiNumberInput`, `KashiPriceRange` and `KashiTextarea`.
- Fixed: a six-digit `KashiOtp` overflowed a 320px wide phone; the slots now shrink together.
- `isValidIban` accepts an IBAN pasted with invisible direction marks; `iranHoliday` returns null outside the calendar's range.

## 0.2.5

- 49 more components, so 99 of the web's 137 pages now have a Flutter counterpart:
  - Assistant: `KashiChatMessage`, `KashiTypingIndicator` (star, dots, or an optional glitch), `KashiChatComposer`, `KashiStreamingText` (never breaks a Persian word), `KashiReasoning`, `KashiToolCall`, `KashiApprovalCard`, `KashiSources` / `KashiCitation`, `KashiMessageFeedback`.
  - Shop and payment: `KashiPrice`, `KashiRating`, `KashiProductCard`, `KashiPricingCard`, `KashiTestimonial`, `KashiStatCard`, `KashiCountdown`, `KashiSwatchGroup`, `KashiBankCard`, `KashiPaymentReceipt`, `KashiInvoice`, `KashiDateTile`.
  - Choosing and moving: `KashiCombobox` (one or `.multiple`, with the forgiving Persian search), `KashiProvinceField`, `JalaliMonthPicker`, `KashiChipGroup`, `KashiToggleGroup`, `KashiButtonGroup`, `KashiTagInput`, `KashiTreeView`, `KashiBreadcrumb`, `KashiStepper`, `KashiSideNav`, `KashiNavbar`, `KashiContextMenu`.
  - Showing: `KashiChart` (bar, line, area), `KashiDonutChart`, `KashiActivityHeatmap`, `KashiTimeline`, `KashiMeter`, `KashiPasswordStrength`, `KashiCodeBlock`, `KashiCopyButton`, `KashiCarousel`, `KashiAnnouncementBar`, `KashiResult`, `KashiInlineEdit`, `KashiSignaturePad`, `KashiSortableList`, `KashiInfiniteList`, `KashiNotificationList`.
- `iranProvinces`: the 31 provinces with capital, area code and cities.
- Fixed: a `KashiMenu` or popover near the edge of the screen opened partly outside it.
- Fixed: a long `KashiBadge` overflowed its parent; it now ends with an ellipsis.
- `iranHoliday` now knows the lunar holidays (Tasua, Ashura, Eid al-Fitr and the rest) of 1403 to 1406 (`iranLunarHolidays`); `lunar: false` turns them off.
- For phones: `KashiNavigationBar`, `KashiList` / `KashiListItem` (swipe to delete, with a button for those who cannot drag), `KashiFab` / `KashiFabMenu`, `JalaliWheelPicker` / `KashiTimeWheelPicker` / `KashiWheelPicker`.
- `KashiGauge`, `KashiActivityRings`, `KashiSplitButton`, `KashiToolbar`, `KashiPersona`, `KashiInfoLabel` and `KashiLink`.
- `KashiBarcode` (EAN-13, EAN-8, Code 128) with `encodeBarcode`, and `KashiOrgChart`: side by side where there is room, a nested list on phones.
- `KashiMenuItem.children` for a submenu; `KashiTabs.overflow` puts the tabs that do not fit in a "more" menu; `KashiButton.borderRadius` for joined buttons.
- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.
- Fixed: `KashiNumberInput` read "2.5" as 25; decimals («۲٫۵» and "2.5") now work. More than 18 typed digits no longer throw, here or in `KashiPriceRange`, and an empty field no longer asserts when a screen reader is on.
- Fixed: empty or broken data no longer throws: `KashiTabs` with no tabs or an old index, `KashiDataTable` with no columns or `pageSize: 0`, `KashiRangeSlider` / `KashiPriceRange` with `NaN`, `step: 0` or `min` above `max`.
- Fixed: a second border inside `KashiNumberInput`, `KashiPriceRange` and `KashiTextarea`.
- Fixed: a six-digit `KashiOtp` overflowed a 320px wide phone; the slots now shrink together.
- `isValidIban` accepts an IBAN pasted with invisible direction marks; `iranHoliday` returns null outside the calendar's range.

## 0.2.4

- `iranHoliday` now knows the lunar holidays (Tasua, Ashura, Eid al-Fitr and the rest) of 1403 to 1406 (`iranLunarHolidays`); `lunar: false` turns them off.
- For phones: `KashiNavigationBar`, `KashiList` / `KashiListItem` (swipe to delete, with a button for those who cannot drag), `KashiFab` / `KashiFabMenu`, `JalaliWheelPicker` / `KashiTimeWheelPicker` / `KashiWheelPicker`.
- `KashiGauge`, `KashiActivityRings`, `KashiSplitButton`, `KashiToolbar`, `KashiPersona`, `KashiInfoLabel` and `KashiLink`.
- `KashiBarcode` (EAN-13, EAN-8, Code 128) with `encodeBarcode`, and `KashiOrgChart`: side by side where there is room, a nested list on phones.
- `KashiMenuItem.children` for a submenu; `KashiTabs.overflow` puts the tabs that do not fit in a "more" menu; `KashiButton.borderRadius` for joined buttons.
- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.
- Fixed: `KashiNumberInput` read "2.5" as 25; decimals («۲٫۵» and "2.5") now work. More than 18 typed digits no longer throw, here or in `KashiPriceRange`, and an empty field no longer asserts when a screen reader is on.
- Fixed: empty or broken data no longer throws: `KashiTabs` with no tabs or an old index, `KashiDataTable` with no columns or `pageSize: 0`, `KashiRangeSlider` / `KashiPriceRange` with `NaN`, `step: 0` or `min` above `max`.
- Fixed: a second border inside `KashiNumberInput`, `KashiPriceRange` and `KashiTextarea`.
- Fixed: a six-digit `KashiOtp` overflowed a 320px wide phone; the slots now shrink together.
- `isValidIban` accepts an IBAN pasted with invisible direction marks; `iranHoliday` returns null outside the calendar's range.

## 0.2.3

- For phones: `KashiNavigationBar`, `KashiList` / `KashiListItem` (swipe to delete, with a button for those who cannot drag), `KashiFab` / `KashiFabMenu`, `JalaliWheelPicker` / `KashiTimeWheelPicker` / `KashiWheelPicker`.
- `KashiGauge`, `KashiActivityRings`, `KashiSplitButton`, `KashiToolbar`, `KashiPersona`, `KashiInfoLabel` and `KashiLink`.
- `KashiMenuItem.children` for a submenu; `KashiTabs.overflow` puts the tabs that do not fit in a "more" menu; `KashiButton.borderRadius` for joined buttons.
- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.
- Fixed: `KashiNumberInput` read "2.5" as 25; decimals («۲٫۵» and "2.5") now work. More than 18 typed digits no longer throw, here or in `KashiPriceRange`, and an empty field no longer asserts when a screen reader is on.
- Fixed: empty or broken data no longer throws: `KashiTabs` with no tabs or an old index, `KashiDataTable` with no columns or `pageSize: 0`, `KashiRangeSlider` / `KashiPriceRange` with `NaN`, `step: 0` or `min` above `max`.
- Fixed: a second border inside `KashiNumberInput`, `KashiPriceRange` and `KashiTextarea`.
- `isValidIban` accepts an IBAN pasted with invisible direction marks; `iranHoliday` returns null outside the calendar's range.

## 0.2.2

- For phones: `KashiNavigationBar`, `KashiList` / `KashiListItem` (swipe to delete, with a button for those who cannot drag), `KashiFab` / `KashiFabMenu`, `JalaliWheelPicker` / `KashiTimeWheelPicker` / `KashiWheelPicker`.
- `KashiGauge`, `KashiActivityRings`, `KashiSplitButton`, `KashiToolbar`, `KashiPersona`, `KashiInfoLabel` and `KashiLink`.
- `KashiMenuItem.children` for a submenu; `KashiTabs.overflow` puts the tabs that do not fit in a "more" menu; `KashiButton.borderRadius` for joined buttons.
- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.

## 0.2.1

- `formatJalali` returns an empty string for dates outside the calendar's range (`0001-01-01` from some servers) instead of throwing.

## 0.2.0

Every component below is measured against the same markup on kashi.sepantapouya.com in the tests (`test/metrics_test.dart`); sizes, spacing, radii, colors, the focus ring and the keyboard match the web. The only difference left is that Flutter rounds each line of text to a whole pixel.

- Forms: `KashiSelect` (listbox, type-ahead), `KashiCheckbox` (indeterminate), `KashiRadioGroup` (stacked, inline, cards), `KashiSwitch`, `KashiTextarea` (counter, auto-resize), `KashiOtp`, `KashiNumberInput`, `KashiRangeSlider`, `KashiPriceRange`, `KashiTimeClock` / `KashiTimeField` / `showKashiTimePicker`, `JalaliDateRangeField` / `showJalaliDateRangePicker` with presets.
- Overlays: `showKashiDialog`, `KashiDialog`, `showKashiConfirm`, `showKashiDrawer`, `showKashiBottomSheet`, `KashiToaster` / `showKashiToast`, `KashiTooltip`, `KashiPopover`, `KashiMenu`.
- Display: `KashiTabs` (line, pill, segmented, with the sliding indicator), `KashiSegmentedControl`, `KashiBadge`, `KashiAlert`, `KashiBanner`, `KashiAvatar` / `KashiAvatarGroup`, `KashiDivider`, `KashiSkeleton`, `KashiProgress` / `KashiProgressRing` / `KashiSpinner`, `KashiEmptyState`, `KashiAccordion`.
- Data: `KashiDataTable` (sorting, row selection, pages, Persian digits) and `KashiPagination`.
- `KashiStrings` gained the texts of these components (from `@kashi-ui/persian`), in Persian and English.
- New tokens, also used by the CSS: `KashiColors.backdrop`, `KashiBreakpoint`, `KashiLeading.snug` / `.cozy`, dialog, drawer, menu, empty-state and segmented sizes.
- `BillIdField` and `PaymentIdField`: Iranian bill and payment IDs with both check digits, the bill type and the amount, like the web.
- Utilities: `isValidBillId`, `billService`, `parseBill`, `isValidPaymentId`; `jalaliSeason`, `seasonRange`, `fiscalYearRange`, `fiscalYearOf`; Persian search with finglish and Arabic letters (`normalizeForSearch`, `persianMatch`, `persianFilter`).

## 0.1.0

- First release: `KashiTheme.light()` / `.dark()` and `KashiColors` built from Kashi's tokens, the Kashi typeface (9 weights), the Persian utilities (Jalali dates, digits, national ID, card, IBAN, mobile, postal code, number to words), Persian fields and the Jalali date picker.
