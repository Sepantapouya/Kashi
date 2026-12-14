# انتشار نسخه

## یک‌بار: راه‌اندازی

### ۱. ساخت سازمان در npm

در [npmjs.com](https://www.npmjs.com) وارد شوید و سازمان `kashi-ui` را بسازید (Add Organization، پلن رایگان برای پکیج‌های عمومی).

### ۲. اولین انتشار (دستی)

Trusted Publishing فقط برای پکیجی قابل‌تنظیم است که از قبل روی npm وجود دارد؛ پس اولین نسخه را از سیستم خودتان منتشر کنید:

```bash
npm login
npm run build && npm test
npm publish -w @kashi-ui/tokens
npm publish -w @kashi-ui/persian
npm publish -w @kashi-ui/bank-logos
npm publish -w @kashi-ui/css
npm publish -w @kashi-ui/react
```

ترتیب مهم است: `css` به `tokens` وابسته است و `react` به `css`، `persian` و `bank-logos`.

> **نکته‌هایی که در اولین انتشار (۰.۲.۰) یاد گرفتیم:**
> - ورود دومرحله‌ای (2FA) حساب npm باید روی **Authorization and Publishing** فعال باشد؛ وگرنه npm خطای `E403` می‌دهد و کدی نمی‌پرسد. وضعیت را با `npm profile get` ببینید.
> - npm در اولین انتشار هر پکیج یک نسخهٔ موقت `0.0.0-stage` می‌سازد. این نسخه بی‌خطر است و هیچ نصب معمولی آن را انتخاب نمی‌کند.
> - پس از انتشار، چند دقیقه طول می‌کشد تا نسخهٔ جدید `latest` شود.
> - اگر npm نسخه را «staged» کرد، با `npm stage list` آن را ببینید و از تب Staged Packages در npmjs.com یا با `npm stage approve <stage-id>` تأیید کنید (به npm نسخهٔ ۱۱.۱۵ یا بالاتر نیاز دارد).

### ۳. انتشار خودکار از GitHub

روش پیشنهادی **Trusted Publishing** است و به هیچ توکنی نیاز ندارد:

1. در npmjs.com برای هر سه پکیج: Settings ← Trusted Publisher ← GitHub Actions
   - Organization or user: `Sepantapouya`
   - Repository: `Kashi`
   - Workflow filename: `release.yml`
2. در GitHub: Settings ← Actions ← General ← بخش Workflow permissions: گزینهٔ **Read and write permissions** را انتخاب و **Allow GitHub Actions to create and approve pull requests** را فعال کنید. بدون این، Release با خطای «GitHub Actions is not permitted to create or approve pull requests» شکست می‌خورد.
3. در GitHub: Settings ← Secrets and variables ← Actions ← Variables، متغیر `NPM_PUBLISH` را با مقدار `true` بسازید.

(روش جایگزین: یک Granular Access Token در npm بسازید و آن را با نام `NPM_TOKEN` در Secrets ذخیره کنید.)

> **نکته‌ها:**
> - بدون متغیر `NPM_PUBLISH=true` گردش کار Release در هر push به `main` «skipped» می‌شود و هیچ نسخه‌ای منتشر نمی‌شود، حتی اگر نسخهٔ پکیج‌ها در مخزن بالا رفته باشد. وضعیت را در تب Actions ببینید.
> - توکن npm باید گزینهٔ **Bypass two-factor authentication** را داشته باشد؛ وگرنه انتشار از GitHub با `E403` رد می‌شود.
> - Trusted Publishing فقط برای پکیجی که از قبل روی npm هست کار می‌کند. پکیج تازه (مثل `@kashi-ui/codemod`) اولین بار با توکن یا دستی منتشر می‌شود و بعد می‌توان Trusted Publisher را برایش تنظیم کرد.

### CI روی PR نسخه و قفل main

PR «نسخهٔ جدید کاشی» را گردش کار Release می‌سازد. اگر با توکن پیش‌فرض (`GITHUB_TOKEN`) ساخته شود، گیت‌هاب برایش CI اجرا نمی‌کند و خطاها فقط بعد از ادغام، هنگام انتشار، پیدا می‌شوند (۲.۲۵ همین‌طور شکست خورد). یک بار:

1. یک [توکن fine-grained](https://github.com/settings/personal-access-tokens/new) فقط برای مخزن `Sepantapouya/Kashi` بسازید با دسترسی **Contents: Read and write** و **Pull requests: Read and write**.
2. در Settings ← Secrets and variables ← Actions ← Secrets آن را با نام `RELEASE_TOKEN` ذخیره کنید. Release خودش از آن استفاده می‌کند.
3. در Settings ← Rules ← Rulesets یک قانون برای `main` بسازید: «Require a pull request before merging» و «Require status checks to pass» با این چک‌ها: `Build, contrast check and tests`، `Accessibility (axe) and keyboard tests`، `Install in a Next.js app (npm + shadcn)` و `Flutter package (kashi)`. از این به بعد PR با چک قرمز ادغام نمی‌شود.

بدون قدم ۱ و ۲، قدم ۳ PR نسخه را برای همیشه قفل می‌کند (چکی رویش اجرا نمی‌شود)؛ ترتیب را رعایت کنید.

## هر بار: انتشار نسخهٔ جدید

بستهٔ آیکون‌ها پیش از انتشار با `npm run check:icon-package` بررسی می‌شود: شمار فایل‌ها باید کمتر از ۶۴۰۰۰ باشد و تمام مسیرهای عمومی SVG، اسپرایت‌ها و مجوزها در آرشیو موجود باشند. فایل SVG نشان‌های رسمی در سبک‌های مختلف یکسان است. نسخه‌های منحنی و دورنگِ عیناً یکسان با SVG پایه هم از طریق `exports` به فایل پایه اشاره می‌کنند. پس از تغییر هندسه یا موتور سبک‌ها، با `node packages/icons/scripts/update-svg-exports.mjs` نگاشت‌ها را به‌روز کنید.

> **آیکون‌های تازه:** پس از `npx changeset version` (یا در PR «نسخهٔ جدید کاشی»)، `node packages/icons/scripts/releases.mjs` را اجرا و `packages/icons/releases.json` را کامیت کنید. صفحهٔ «آیکون‌های تازه» (`/docs/icons/new/`) و نوار همان در صفحهٔ آیکون‌ها از این فایل می‌خوانند؛ تست `releases.test.mjs` اگر فایل با نسخهٔ بسته یکی نباشد شکست می‌خورد.

1. همراه هر تغییر، یک changeset بسازید:
   ```bash
   npx changeset
   ```
2. پس از ادغام در `main`، گردش کار Release یک PR با عنوان «نسخهٔ جدید کاشی» می‌سازد که نسخه‌ها و CHANGELOG را به‌روز می‌کند.
3. با ادغام آن PR، هر سه پکیج با یک نسخهٔ یکسان روی npm منتشر می‌شوند، همراه با provenance که نشان می‌دهد پکیج دقیقاً از همین مخزن ساخته شده است.

### GitHub Releases

پس از هر ادغام در `main` که نسخهٔ پکیج‌ها را بالا می‌برد، گردش کار `github-release.yml` برای همان نسخه یک Release با نام «Kashi X.Y.Z» و برچسب `vX.Y.Z` می‌سازد. یادداشت انتشار از CHANGELOG همهٔ پکیج‌ها جمع می‌شود و خط‌های «Updated dependencies» حذف می‌شوند. نسخه‌هایی که Release دارند رد می‌شوند، پس اجرای دوباره بی‌خطر است. پیش‌نمایش بدون ساختن چیزی:

```bash
node scripts/github-release.mjs --dry-run
```

### SBOM (فهرست وابستگی‌ها)

`npm run release` پیش از `changeset publish` دستور `node scripts/sbom.mjs generate` را اجرا می‌کند: برای هر پکیج عمومی `@kashi-ui/*` دو فایل `sbom.cdx.json` (CycloneDX 1.6) و `sbom.spdx.json` (SPDX 2.3) کنار `package.json` ساخته می‌شود. این دو در `files` همهٔ پکیج‌ها هستند، پس داخل tarball npm می‌روند و provenance همان پکیج آن‌ها را هم امضا می‌کند. در git نمی‌آیند (`.gitignore`)، چون نسخهٔ پکیج‌ها در آن‌هاست.

- **چه چیزی:** `dependencies` و `optionalDependencies` خود پکیج و زنجیرهٔ کامل آن‌ها (و peerهای اجباری وابستگی‌های بیرونی که npm خودش نصب می‌کند)، با نسخه‌های `package-lock.json`. بدون devDependencies و بدون peerهای خود پکیج.
- **چرا اسکریپت خودمان و نه `npm sbom`:** `npm sbom -w` در این monorepo بدون `version` در `package.json` ریشه شکست می‌خورد (`EINVALIDPURLTYPE`) و با آن هم ریشهٔ سند را monorepo می‌گذارد، peerها و پکیج‌های نامربوط (`@kashi-ui/font` برای `css`) را می‌آورد و بخشی از وابستگی‌های `@kashi-ui/mcp` (مثل express) را جا می‌اندازد.
- **بررسی:** هر SBOM با schema رسمی (پوشهٔ `scripts/sbom/schema/`، از مخزن‌های CycloneDX/specification 1.6.1 و spdx/spdx-spec v2.3) با ajv سنجیده می‌شود و فهرستش با پیمایش مستقل `node_modules` روی دیسک (الگوریتم یافتن پکیج خود Node) مقایسه می‌شود: هر وابستگیِ جاافتاده یا اضافه، با نامش، خطا می‌دهد. CI همین را در هر PR اجرا می‌کند (`node scripts/sbom.mjs check` و `scripts/sbom.test.mjs`) و بررسی می‌کند که `npm pack` فایل‌ها را در پکیج می‌گذارد.
- **GitHub Release:** پس از انتشار، گردش کار Release (`release.yml`) همان فایل‌ها را با نام `kashi-ui-<پکیج>-<نسخه>.cdx.json` و `.spdx.json` به Release «Kashi X.Y.Z» پیوست می‌کند (`node scripts/sbom.mjs attach`) و یک بخش «SBOM» به یادداشت Release می‌افزاید. اگر Release هنوز ساخته نشده باشد، اول `github-release.mjs` آن را می‌سازد. پیوست تکراری رد می‌شود، پس اجرای دوباره بی‌خطر است.
- **تکرارپذیر:** زمان سند زمان commit است و شناسه‌ها از نام و نسخه ساخته می‌شوند؛ دو بار ساختن یک نسخه یک فایل می‌دهد.

پیش‌نمایش بدون انتشار:

```bash
node scripts/sbom.mjs check                      # ساختن در پوشهٔ موقت و همهٔ بررسی‌ها
node scripts/sbom.mjs generate --out /tmp/sbom   # دیدن فایل‌ها
```

### تست تصویری پیش از انتشار

تست تصویری فعلاً روی سیستم خود نگهدارنده اجرا می‌شود (عکس‌های مرجع به سیستم‌عامل و فونت وابسته‌اند و برای macOS ذخیره شده‌اند). پیش از هر انتشار:

```bash
npm run docs:build && npm run test:visual
```

اگر تفاوتی عمدی است (ظاهر کامپوننتی را خودتان عوض کرده‌اید)، گزارش را در `tests/visual/report` ببینید و بعد عکس‌های مرجع را تازه کنید: `npm run test:visual:update`.

این عکس‌ها مال مک‌اند. CI روی لینوکس با عکس‌های جدای `tests/visual/__screenshots__/linux` تست می‌کند که خودش آن‌ها را می‌سازد: **روی PR برچسب `update-screenshots` بگذارید.** گردش کار «Visual baselines» آخرین `main` را در شاخهٔ PR ادغام می‌کند (CI هم همین ادغام را تست می‌کند)، عکس‌ها را می‌سازد و دوباره می‌آزماید، روی شاخه commit می‌کند، برچسب را برمی‌دارد و نتیجه را روی PR می‌نویسد. فقط وقتی تغییر ظاهری عمدی است؛ تغییر ناخواسته را باید درست کرد، نه عکسش را. حالت‌های خطا، متن بلند و انگلیسی در صفحهٔ پنهان `/test/states/` (فایل `apps/docs/src/components/VisualStates.tsx`) هستند؛ حالت حساس تازه را همان‌جا اضافه کنید.

### تست مصرف‌کننده پیش از انتشار

`npm run release` پیش از `changeset publish` دستور `npm run test:consumer` را اجرا می‌کند و CI هم آن را روی هر کامیت `main` و هر PR اجرا می‌کند. اگر دستی منتشر می‌کنید (`npx changeset publish`)، اول همین را بزنید:

```bash
npm run build && npm run test:consumer
```

این تست ([scripts/consumer-test.mjs](scripts/consumer-test.mjs)) کاشیِ همین کامیت را مثل یک کاربر نصب می‌کند:

- هر ۸ پکیج در یک رجیستری npm موقت روی `localhost` (verdaccio) منتشر می‌شوند تا نسخهٔ منتشرنشده هم نصب شود؛
- پروژهٔ آزمایشی [tests/consumer](tests/consumer) (Next.js با App Router، React 19 و Tailwind 4) از همان رجیستری نصب می‌شود؛
- همهٔ آیتم‌های رجیستری shadcn از سایتِ همین کامیت با `shadcn add …/r/all.json` اضافه می‌شوند؛
- `next build` با بررسی TypeScript هم صفحهٔ سرور (import مستقیم از `@kashi-ui/react`) و هم صفحهٔ کلاینت (کدهای کپی‌شده) را می‌سازد.

حدود چند دقیقه طول می‌کشد و به اینترنت نیاز دارد (Next.js و وابستگی‌های دیگر از npm می‌آیند). با `KEEP=1` پوشهٔ موقت برای بررسی نگه داشته می‌شود.

## افزونهٔ VS Code

افزونه (`apps/vscode`) جدا از پکیج‌های npm منتشر می‌شود. برای نسخهٔ تازه، `version` را در `apps/vscode/package.json` بالا ببرید و یک خط در `apps/vscode/CHANGELOG.md` بنویسید. با ادغام در `main`، گردش کار **VS Code extension** افزونه را در Open VSX (برای Cursor، Windsurf و VSCodium) منتشر می‌کند؛ VS Code Marketplace فعلاً استفاده نمی‌شود و بدون `VSCE_PAT` رد می‌شود. نسخه‌ای که قبلاً منتشر شده دوباره فرستاده نمی‌شود. Secretها: `OVSX_PAT` (توکن Open VSX) و `VSCE_PAT` (توکن Azure DevOps با دسترسی Marketplace: Manage).
