---
"@kashi-ui/persian": patch
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
---

Fixes from a fifth review round:

- An invalid date no longer crashes the page: `DateTile` renders nothing, `Scheduler` (`date`) and `AppointmentPicker` (`start`) fall back to today, `Calendar` ignores an invalid `min`/`max`, and `Gantt` skips tasks with an invalid start or end instead of drawing «NaN». `getIranHoliday` returns `null` for an invalid date.
- `isValidCardNumber` rejects 16 repeated digits (`0000 0000 0000 0000` passed the Luhn check). The PHP, Python, Go and Flutter ports match.
- `formatMoney` returns "" for `NaN` or `Infinity` instead of a lone «تومان», and `numberToWords` gives a clear error for them instead of the internal BigInt one. `PaymentReceipt` (React and element) hides the amount-in-words line instead of crashing on an invalid or out-of-range amount.
- `Progress` with `max={0}` reads «۰٪» instead of «NaN٪». Slider and price range (React and elements) with `min` equal to `max` no longer draw a «NaN» track, and a value outside the range stays inside the rail.
