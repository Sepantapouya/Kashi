---
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
---

`RelativeTime` and `Countdown` no longer cause hydration errors when the server's clock or time zone differs from the browser's (for example «۵ دقیقه پیش» on the server and «۶ دقیقه پیش» in the browser). `RelativeTime` re-renders with the browser's clock after hydration, and a `refresh` of `0`, a negative number, `Infinity` or a value above the `setInterval` limit no longer starts a busy loop (`0` now means "don't refresh").

`<kashi-relative-time>` gets the same `refresh` guard, and changing its `refresh` attribute now reschedules the update.

`AppointmentPicker` and `<kashi-appointment-picker>` no longer freeze the page when `step` is `0`, negative or infinite (the slot loop never advanced); they fall back to 30 minutes.

`Slider` with a `NaN` value (for example from `parseFloat("")`) no longer renders a `NaN%` track; it falls back to `min` (or `max` for the end of a range).

`<kashi-price-range>` reads a `value` written in Persian digits (`value="۱۵۰۰۰۰۰,۱۸۰۰۰۰۰۰"`) and no longer shows `NaN` for an invalid one.
