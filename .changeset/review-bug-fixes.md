---
"@kashi-ui/persian": minor
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
"@kashi-ui/codemod": patch
---

Fix sixteen bugs found in two rounds of code review, and add `parseNumber`.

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
