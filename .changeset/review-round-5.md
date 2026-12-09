---
"@kashi-ui/persian": patch
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
---

Fixes from the fifth and sixth review rounds:

- An invalid date no longer crashes the page: `DateTile` renders nothing, `Scheduler` (`date`) and `AppointmentPicker` (`start`) fall back to today, `Calendar` ignores an invalid `min`/`max`, and `Gantt` skips tasks with an invalid start or end instead of drawing «NaN». `getIranHoliday` returns `null` for an invalid date.
- `isValidCardNumber` rejects 16 repeated digits (`0000 0000 0000 0000` passed the Luhn check). The PHP, Python, Go and Flutter ports match.
- `formatMoney` returns "" for `NaN` or `Infinity` instead of a lone «تومان», and `numberToWords` gives a clear error for them instead of the internal BigInt one. `PaymentReceipt` (React and element) hides the amount-in-words line instead of crashing on an invalid or out-of-range amount.
- `Progress` with `max={0}` reads «۰٪» instead of «NaN٪». Slider and price range (React and elements) with `min` equal to `max` no longer draw a «NaN» track, and a value outside the range stays inside the rail.
- `parseTime` (and so the time fields) understands «بعدازظهر»، «ب.ظ»، «عصر»، pm and «صبح»، «ق.ظ»، am: «۲:۳۰ بعدازظهر» used to become 02:30, twelve hours off. «شب» is ambiguous and is not read.
- `fixPersianText` writes converted numbers with Persian separators («1,500,000» → «۱٬۵۰۰٬۰۰۰», «2.5» → «۲٫۵») instead of Persian digits with English commas, and turns a comma with no space between Persian words into «، ».
- Flutter: `formatMoney` and `formatNumber` no longer show «−۰» for small negative amounts, and return '' for NaN or infinity instead of throwing.
