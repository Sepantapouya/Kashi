---
"@kashi-ui/persian": minor
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
---

Fix eleven bugs found in a code review, and add `parseNumber`.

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
