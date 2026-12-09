---
"@kashi-ui/persian": minor
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
"@kashi-ui/codemod": patch
---

Fix twenty-two bugs found in four rounds of code review (one of them a security fix), and add `parseNumber` and `matchRange`.

- **Security:** `sanitizeRichText` on the server (and so `RichTextEditor`'s server HTML) could be tricked into rebuilding a tag it had just removed: `<<img>img src=x onerror=…>` came out as a working `<img onerror>`. Allowed tags are now rebuilt and every other `<` and `>` is escaped.
- `parseTime` returns `null` for text with no digits. It used to return midnight, so `TimeInput` saved «۰۰:۰۰» for any typo.
- `toXlsx` with `jalali: false` writes the local date. It used UTC, which moved dates back a day in Iran.
- `formatMoney` compact moves up a scale after rounding (999,999 is «۱ میلیون», not «۱۰۰۰ هزار») and no longer shows «−۰».
- `formatNumber` uses the Persian decimal sign «٫», keeps the minus sign and decimals of text input, and returns "" for text without digits.
- New `parseNumber` reads «−۱٬۲۵۰٫۵» as -1250.5.
- `invalidRanges` accepts overnight ranges of up to 12 hours (22:00 to 02:00), as `isOpenAt` already did, and returns indexes in numeric order.
- `formatRelative` says «۱ ساعت» rather than «۶۰ دقیقه», and «۱ سال» rather than «۱۲ ماه».
- `fromISODate` keeps years below 100.
- DataTable (React and `<kashi-data-table>`): date columns sort by date, text with numbers sorts naturally («ردیف ۲» before «ردیف ۱۰»), empty cells go last in both directions, and editing a number with «٫» saves a number.
- NumberInput (React and `<kashi-number-input>`): typing «۱٫۵» gives 1.5 instead of 15, and decimal steps no longer show float noise like 0.30000000000000004.
- Date components (DatePicker, Calendar, DateRangePicker, RelativeTime) show an empty value for an invalid `Date` instead of crashing the page. `formatJalali` and `formatRelative` return "" for one.
- OtpInput (React and `<kashi-otp>`): pasting a whole SMS («کد تأیید شما: ۴۸۲۹۱۵») fills the code. The field's length limit used to cut the text before the digits.
- `fixPersianText` leaves links, emails and Latin codes alone (`example.com/page2` no longer becomes `page۲`), and converts dates and times in one piece («۱۴۰۳/۰۵/۱۲», «۱۲:۳۰»).
- `toast`: showing a toast again with the same `id` right after closing it no longer makes the new one vanish 200 ms later.
- Codemod: a path that doesn't exist prints a short message and exits with code 1, instead of a stack trace.
- FileUpload (React and `<kashi-file-upload>`): `maxFiles` counts accepted files only. A rejected file used to take up a place, so a valid file could be refused as "too many".
- `pageRange` and `<kashi-pagination>`: a page past the end (after a filter shrinks the list) no longer hides pages behind «…».
- Select (React and `<kashi-select>`): typing «ته» after «ت» stays on «تهران» instead of jumping to the next match, and a space typed mid-search («سه شنبه») is part of the search instead of choosing the option.
- Search highlighting (React `highlight`, `<kashi-combobox>`, multi-select and command palette) marked the wrong letters when the option had diacritics or leading spaces: «مُحَمَّد رضا» searched for «رضا» highlighted «َّد». New `matchRange(text, query)` finds the match in the original text.
- Countdown with an invalid `to` date shows zero instead of «NaN».
- An invalid date no longer crashes the page: `DateTile` renders nothing, `Scheduler` (`date`) and `AppointmentPicker` (`start`) fall back to today, `Calendar` ignores an invalid `min`/`max`, and `Gantt` skips tasks with an invalid start or end instead of drawing «NaN». `getIranHoliday` returns `null` for an invalid date.
- `isValidCardNumber` rejects 16 repeated digits (`0000 0000 0000 0000` passed the Luhn check). The PHP, Python, Go and Flutter ports match.
- `formatMoney` returns "" for `NaN` or `Infinity` instead of a lone «تومان», and `numberToWords` gives a clear error for them instead of the internal BigInt one. `PaymentReceipt` (React and element) hides the amount-in-words line instead of crashing on an invalid or out-of-range amount.
- `Progress` with `max={0}` reads «۰٪» instead of «NaN٪». Slider and price range (React and elements) with `min` equal to `max` no longer draw a «NaN» track, and a value outside the range stays inside the rail.
