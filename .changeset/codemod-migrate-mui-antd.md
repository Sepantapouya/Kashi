---
"@kashi-ui/codemod": minor
---

ابزار مهاجرت از MUI و Ant Design: `npx @kashi-ui/codemod migrate --from mui|antd [paths]`.

- کامپوننت‌ها و propهای MUI (Button، TextField، Select، Autocomplete، Checkbox، Radio، Switch، Slider، Dialog، Drawer، Tooltip، Tabs، Accordion، Table و DataGrid، Pagination، Avatar، Chip، Alert، Card، Skeleton، Progress، Stepper، Breadcrumbs، DatePicker و…) و Ant Design (Button، Input، Select، DatePicker، Table، Modal، Drawer، Tabs، Collapse، Steps، Tag، Dropdown، Progress، Empty، Result، Card، Descriptions، Pagination و…) به معادل دقیق کاشی، با تبدیل امضای handlerها.
- ایرانی: DatePicker میلادی یا جلالی (dayjs، moment-jalaali، date-fns) ← DatePicker شمسی کاشی؛ فیلدهایی که با الگوی کد ملی، موبایل، کارت یا شبا اعتبارسنجی می‌شوند ← فیلدهای فارسی کاشی؛ ConfigProvider با `direction="rtl"` و `fa_IR` ← KashiProvider؛ تم MUI و `theme.token` antd ← `createTheme` کاشی.
- `sx` ساده ← `style` با توکن‌های فاصله و رنگ؛ `message`/`notification` ← `toast`.
- `sx` جزئی: بخش‌های قابل‌تبدیل نوشته می‌شوند و فقط حالت‌هایی مثل `&:hover` یا نقطه‌های شکست کار دستی می‌شوند؛ `sx` که فقط ظاهر داخلی MUI (`.MuiOutlinedInput-root`) را عوض می‌کند کنار می‌رود و const بی‌مصرفش پاک می‌شود.
- آیکن‌های `@mui/icons-material` ← `@kashi-ui/icons/react` (با رنگ و اندازه)؛ دکمهٔ نمایش رمز با `aria-label` و `revealable={false}`؛ الگوی `error`/`helperText` ساده‌تر.
- هر جا مطمئن نباشد کد را دست نمی‌زند و کامنت `TODO(kashi-migrate)` با توضیح می‌گذارد.
- `--dry-run` (diff)، `--report` (JSON و HTML با درصد پوشش و کارهای دستی)، `--interactive`، `--update-package-json`، رعایت `.gitignore`، monorepo و هشدار git نا‌تمیز. اجرای دوباره چیزی را عوض نمی‌کند.
- `--ui`: رابط بصری محلی در مرورگر با diff کنارهم، فهرست کارهای دستی، وابستگی‌ها و پذیرفتن یا رد هر فایل؛ فقط روی `127.0.0.1` و با توکن.
- ورودی `@kashi-ui/codemod/browser` برای اجرا در مرورگر (`migrateInMemory`)؛ زمین بازی مهاجرت در مستندات از آن استفاده می‌کند.
