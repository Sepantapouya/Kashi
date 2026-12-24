# @kashi-ui/codemod

ابزار خودکار مهاجرت [کاشی](https://github.com/Sepantapouya/Kashi). قابلیت‌های منسوخ را در کد شما با جایگزینشان عوض می‌کند، پیش از آنکه در نسخهٔ اصلی بعدی حذف شوند.

```bash
# اول ببینید چه چیزی عوض می‌شود
npx @kashi-ui/codemod v3 src --dry

# بعد اجرا کنید
npx @kashi-ui/codemod v3 src
```

فقط بازه‌های دقیق تغییر نوشته می‌شوند؛ فاصله‌ها، کامنت‌ها و قالب‌بندی کد شما دست نمی‌خورد. فقط importهایی تغییر می‌کنند که از کاشی می‌آیند (`@kashi-ui/react` یا مسیرهای shadcn مثل `@/components/kashi/…`)؛ کامپوننت هم‌نام کتابخانه‌های دیگر دست نمی‌خورد.

## گزارش سلامت پروژه

```bash
npx @kashi-ui/codemod@latest health
npx @kashi-ui/codemod@latest health src --html
```

می‌گوید کدام کامپوننت‌ها را استفاده کرده‌اید، چه چیزی منسوخ یا عقب است و قدم بعدی چیست. همه‌چیز روی کامپیوتر خودتان است: نه حساب کاربری، نه آپلود، و هیچ فایلی از پروژه عوض نمی‌شود. راهنما: [گزارش سلامت پروژه](https://kashi.sepantapouya.com/docs/health/).

## مهاجرت از MUI و Ant Design

```bash
# diff و گزارش، بدون نوشتن
npx @kashi-ui/codemod migrate --from mui src --dry-run --report
# اجرا (روی git تمیز)
npx @kashi-ui/codemod migrate --from antd src --report
```

کامپوننت‌ها، propها و امضای handlerها را به معادل دقیق کاشی می‌برد؛ همچنین `sx` ساده، تم و Providerها (`ThemeProvider`، `ConfigProvider` فارسی و RTL)، `message`/`notification` ← `toast`، DatePicker میلادی یا جلالی ← DatePicker شمسی کاشی، و فیلدهایی که با الگوی کد ملی، موبایل، کارت یا شبا اعتبارسنجی می‌شوند ← فیلدهای فارسی کاشی. هر جا مطمئن نباشد، کد را دست نمی‌زند، کامنت `TODO(kashi-migrate)` می‌گذارد و در گزارش با فایل و خط می‌آورد.

| گزینه | کار |
| --- | --- |
| `--from mui\|antd` | کتابخانهٔ مبدأ |
| `--dry-run` | فقط diff |
| `--report[=مسیر]` | گزارش JSON و HTML (پوشش، تغییرها، کار دستی) |
| `--interactive`، `-i` | تأیید فایل‌به‌فایل |
| `--update-package-json` | افزودن `@kashi-ui/react` و `@kashi-ui/css`، حذف بسته‌های بی‌استفاده |
| `--no-gitignore` | فایل‌های نادیده‌گرفته را هم بخوان |
| `--force` | نوشتن روی git نا‌تمیز |
| `--json` | گزارش JSON در خروجی |

فایل‌ها با رعایت `.gitignore` پیدا می‌شوند و هر بستهٔ monorepo پیشنهاد `package.json` خودش را می‌گیرد. اجرای دوباره روی کد تبدیل‌شده چیزی را عوض نمی‌کند. راهنما و جدول کامل: [مهاجرت از MUI](https://kashi.sepantapouya.com/docs/migrate-from-mui/) و [مهاجرت از Ant Design](https://kashi.sepantapouya.com/docs/migrate-from-antd/).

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
