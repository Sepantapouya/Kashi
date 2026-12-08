# @kashi-ui/codemod

ابزار خودکار مهاجرت [کاشی](https://github.com/Sepantapouya/Kashi). قابلیت‌های منسوخ را در کد شما با جایگزینشان عوض می‌کند، پیش از آنکه در نسخهٔ اصلی بعدی حذف شوند.

```bash
# اول ببینید چه چیزی عوض می‌شود
npx @kashi-ui/codemod v3 src --dry

# بعد اجرا کنید
npx @kashi-ui/codemod v3 src
```

فقط بازه‌های دقیق تغییر نوشته می‌شوند؛ فاصله‌ها، کامنت‌ها و قالب‌بندی کد شما دست نمی‌خورد. فقط importهایی تغییر می‌کنند که از کاشی می‌آیند (`@kashi-ui/react` یا مسیرهای shadcn مثل `@/components/kashi/…`)؛ کامپوننت هم‌نام کتابخانه‌های دیگر دست نمی‌خورد.

## مهاجرت از MUI و Ant Design

```bash
# diff و گزارش، بدون نوشتن
npx @kashi-ui/codemod migrate --from mui src --dry-run --report
# اجرا (روی git تمیز)
npx @kashi-ui/codemod migrate --from antd src --report
# بازبینی در مرورگر: diff کنارهم، کارهای دستی، پذیرفتن یا رد هر فایل
npx @kashi-ui/codemod migrate --from mui src --ui
```

کامپوننت‌ها، propها و امضای handlerها را به معادل دقیق کاشی می‌برد؛ همچنین `sx` (و بخش قابل‌تبدیل `sx` پیچیده)، آیکن‌های `@mui/icons-material` ← `@kashi-ui/icons/react`، تم و Providerها (`ThemeProvider`، `ConfigProvider` فارسی و RTL)، `message`/`notification` ← `toast`، DatePicker میلادی یا جلالی ← DatePicker شمسی کاشی، و فیلدهایی که با الگوی کد ملی، موبایل، کارت یا شبا اعتبارسنجی می‌شوند ← فیلدهای فارسی کاشی. هر جا مطمئن نباشد، کد را دست نمی‌زند، کامنت `TODO(kashi-migrate)` می‌گذارد و در گزارش با فایل و خط می‌آورد.

| گزینه | کار |
| --- | --- |
| `--from mui\|antd` | کتابخانهٔ مبدأ |
| `--dry-run` | فقط diff |
| `--report[=مسیر]` | گزارش JSON و HTML (پوشش، تغییرها، کار دستی) |
| `--ui` | صفحهٔ محلی در مرورگر: فهرست فایل‌ها، diff کنارهم، کارهای دستی و وابستگی‌ها؛ هر فایل را جدا بپذیرید یا رد کنید |
| `--port`، `--no-open` | درگاه رابط و باز نکردن خودکار مرورگر |
| `--interactive`، `-i` | تأیید فایل‌به‌فایل در ترمینال |
| `--update-package-json` | افزودن `@kashi-ui/react` و `@kashi-ui/css`، حذف بسته‌های بی‌استفاده |
| `--no-gitignore` | فایل‌های نادیده‌گرفته را هم بخوان |
| `--force` | نوشتن روی git نا‌تمیز |
| `--json` | گزارش JSON در خروجی |

فایل‌ها با رعایت `.gitignore` پیدا می‌شوند و هر بستهٔ monorepo پیشنهاد `package.json` خودش را می‌گیرد. اجرای دوباره روی کد تبدیل‌شده چیزی را عوض نمی‌کند. راهنما و جدول کامل: [مهاجرت از MUI](https://kashi.sepantapouya.com/docs/migrate-from-mui/) و [مهاجرت از Ant Design](https://kashi.sepantapouya.com/docs/migrate-from-antd/). بدون نصب امتحان کنید: [زمین بازی مهاجرت](https://kashi.sepantapouya.com/docs/migrate-playground/).

رابط `--ui` فقط روی `127.0.0.1` گوش می‌دهد و هر درخواست توکن تصادفی همان اجرا را می‌خواهد. برای محیط بدون node:fs (مرورگر، worker) ورودی `@kashi-ui/codemod/browser` همان تبدیل را در حافظه انجام می‌دهد: `migrateInMemory([{ file, code }], "mui")`.

```js
import { migrateSource, migrateProject } from "@kashi-ui/codemod";

const { code, changes, manual, stats } = migrateSource(source, "App.tsx", { from: "antd" });
```

## تبدیل‌ها

| نام | چه می‌کند |
| --- | --- |
| `toaster-position` | `<Toaster position="top">` ← `placement="top-end"`، و `bottom` ← `bottom-end` |
| `v3` | همهٔ تبدیل‌های لازم برای نسخهٔ ۳ |

```bash
npx @kashi-ui/codemod list
npx @kashi-ui/codemod toaster-position src/App.tsx --print
```

| گزینه | کار |
| --- | --- |
| `--dry` | فقط گزارش، بدون نوشتن |
| `--print` | خروجی را چاپ می‌کند، بدون نوشتن |

اگر مقداری را نتواند با اطمینان تبدیل کند، فایل را دست نمی‌زند و جای دقیقش را (فایل:خط:ستون) هشدار می‌دهد تا خودتان درست کنید.

## از داخل کد

```js
import { applyTransform } from "@kashi-ui/codemod";

const { code, changes, warnings } = applyTransform("toaster-position", source, "App.tsx");
```

راهنمای کامل: [مهاجرت](https://kashi.sepantapouya.com/docs/migration/) و [سیاست تغییرات](https://kashi.sepantapouya.com/docs/versioning/).
