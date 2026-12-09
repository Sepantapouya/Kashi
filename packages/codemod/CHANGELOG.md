# @kashi-ui/codemod

## 2.31.0

No changes in this release.

## 2.30.0

### Minor Changes

- 86f1e51: ابزار مهاجرت از MUI و Ant Design: `npx @kashi-ui/codemod migrate --from mui|antd [paths]`.
  
  - کامپوننت‌ها و propهای MUI (Button، TextField، Select، Autocomplete، Checkbox، Radio، Switch، Slider، Dialog، Drawer، Tooltip، Tabs، Accordion، Table و DataGrid، Pagination، Avatar، Chip، Alert، Card، Skeleton، Progress، Stepper، Breadcrumbs، DatePicker و…) و Ant Design (Button، Input، Select، DatePicker، Table، Modal، Drawer، Tabs، Collapse، Steps، Tag، Dropdown، Progress، Empty، Result، Card، Descriptions، Pagination و…) به معادل دقیق کاشی، با تبدیل امضای handlerها.
  - ایرانی: DatePicker میلادی یا جلالی (dayjs، moment-jalaali، date-fns) ← DatePicker شمسی کاشی؛ فیلدهایی که با الگوی کد ملی، موبایل، کارت یا شبا اعتبارسنجی می‌شوند ← فیلدهای فارسی کاشی؛ ConfigProvider با `direction="rtl"` و `fa_IR` ← KashiProvider؛ تم MUI و `theme.token` antd ← `createTheme` کاشی.
  - `sx` ساده ← `style` با توکن‌های فاصله و رنگ؛ `message`/`notification` ← `toast`.
  - هر جا مطمئن نباشد کد را دست نمی‌زند و کامنت `TODO(kashi-migrate)` با توضیح می‌گذارد.
  - `--dry-run` (diff)، `--report` (JSON و HTML با درصد پوشش و کارهای دستی)، `--interactive`، `--update-package-json`، رعایت `.gitignore`، monorepo و هشدار git نا‌تمیز. اجرای دوباره چیزی را عوض نمی‌کند.

## 2.29.0

No changes in this release.

## 2.28.0

No changes in this release.

## 2.27.0

No changes in this release.

## 2.26.0

No changes in this release.

## 2.25.0

No changes in this release.

## 2.24.1

No changes in this release.

## 2.24.0

No changes in this release.

## 2.23.0

No changes in this release.

## 2.22.0

No changes in this release.

## 2.21.0

No changes in this release.

## 2.20.0

No changes in this release.

## 2.19.0

No changes in this release.

## 2.18.0

No changes in this release.

## 2.17.0

No changes in this release.

## 2.16.0

No changes in this release.

## 2.15.1

No changes in this release.

## 2.15.0

No changes in this release.

## 2.14.0

### Minor Changes

- 68350a2: پایه‌های کیفیت: حالت کنتراست بالا با متن AAA (خودکار با `prefers-contrast: more` یا `data-contrast="more"`)، پالت داده‌نمایی در توکن‌ها (۸ رنگ دسته‌ای، طیف ترتیبی و واگرا، `chartColor`)، توکن‌های `breakpoint` و لایهٔ `raised`، خروجی استاندارد W3C DTCG برای فیگما و Style Dictionary، و پکیج تازهٔ `@kashi-ui/codemod` برای مهاجرت خودکار. تست خودکار axe و صفحه‌کلید در CI. رفع: ناحیهٔ لمس نقطه‌های Carousel و ورودی Slider و PriceRange به ۲۴ پیکسل رسید؛ Navbar در ظرف باریک بر اساس عرض خودش به منو می‌رود و پیوندها دیگر روی دکمه‌ها نمی‌افتند؛ ناحیهٔ اسکرول ActivityHeatmap با صفحه‌کلید در دسترس است؛ حالت‌های انتخاب و فوکوس چند کامپوننت در حالت رنگ اجباری ویندوز دیده می‌شوند.
