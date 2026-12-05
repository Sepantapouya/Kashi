# پورت‌های سرور

همان ابزارهای [`@kashi-ui/persian`](../packages/persian) برای بک‌اند، با همان نتیجه:

| پوشه | پکیج | تست |
|---|---|---|
| [`php/`](php) | `kashi-ui/persian` روی Packagist (با قوانین Laravel) | `composer install && vendor/bin/phpunit` |
| [`python/`](python) | `kashi-persian` روی PyPI (با validator و field های Django) | `pip install -e ".[test]" && pytest` |
| [`go/`](go) | `github.com/Sepantapouya/Kashi/ports/go/persian` | `go test ./...` |

## منبع حقیقت

1. `packages/persian/src` (TypeScript) رفتار درست را تعریف می‌کند.
2. `node packages/persian/scripts/build-vectors.mjs` از کد ساخته‌شدهٔ TS فایل `packages/persian/test/vectors.json` را می‌سازد: حدود ۲۰٬۶۰۰ ورودی و خروجی، جدول کامل بانک‌ها و پیش‌شماره‌ها، پیام‌های خطا و ۱ فروردینِ همهٔ سال‌ها. تست `packages/persian/test/vectors.test.mjs` (در `npm test`) مطمئن می‌شود این فایل کهنه نیست.
3. `node ports/build-data.mjs` جدول‌های داده و پیام‌ها را از همان فایل برای هر سه زبان می‌سازد (`php/src/Data.php`، `php/lang/*`، `python/src/kashi_persian/_data.py`، `go/persian/data.go`). CI با `--check` کهنه نبودنشان را چک می‌کند.
4. تست هر پورت همهٔ موردهای vectors.json را اجرا می‌کند و تک‌تک روزهای ۱۳۰۰ تا ۱۵۰۰ را رفت و برگشت تبدیل می‌کند.

اگر رفتار TS را عوض کردید: `npm run build -w @kashi-ui/persian`، بعد دو اسکریپت بالا، بعد تست هر سه پورت.

## انتشار (خودکار)

کاری لازم نیست. هر بار که تغییری در کد پورت‌ها (یا `packages/persian/test/vectors.json`) در main ادغام شود، گردش کار [`ports-release.yml`](../.github/workflows/ports-release.yml) خودش نسخهٔ تازه را حساب می‌کند و هر سه زبان را منتشر می‌کند. تغییر فقط در فایل‌های `.md` انتشار نمی‌سازد.

**نسخه:** patch آخرین نسخهٔ منتشرشده یکی بالا می‌رود (`0.1.3` → `0.1.4`). برای جهش بزرگ‌تر (تغییر ناسازگار یا ویژگی تازه) عدد [`VERSION`](VERSION) را بالا ببرید (مثلاً `0.2.0`) و `node ports/build-data.mjs` را اجرا کنید؛ وقتی `VERSION` از آخرین نسخه بزرگ‌تر باشد، همان منتشر می‌شود.

- **Go:** تست می‌کند و تگ `ports/go/vX.Y.Z` می‌زند؛ proxy.golang.org و pkg.go.dev آن را می‌خوانند.
- **PHP:** تست می‌کند، `ports/php` را با `git subtree split` به مخزن فقط‌خواندنی [`Sepantapouya/kashi-persian-php`](https://github.com/Sepantapouya/kashi-persian-php) می‌فرستد و تگ `vX.Y.Z` می‌زند؛ Packagist فقط `composer.json` در ریشهٔ یک مخزن را می‌خواند و با hook گیت‌هاب خودش به‌روز می‌شود.
- **Python:** تست می‌کند، نسخه را در بستهٔ ساخته‌شده می‌نشاند و با Trusted Publishing (بدون توکن) در PyPI منتشر می‌کند.

هر بخش اگر آن نسخه قبلاً منتشر شده باشد رد می‌شود و اجرای دوباره روی همان commit همان نسخه را می‌گیرد، پس اگر یکی شکست خورد، بعد از رفع مشکل از تب Actions → Release server ports → Re-run دوباره اجرایش کنید.

### تنظیمات یک‌باره

1. مخزن خالی `Sepantapouya/kashi-persian-php`.
2. secret ‏`PHP_SPLIT_TOKEN` در مخزن Kashi: یک fine-grained token فقط روی `kashi-persian-php` با Contents: Read and write.
3. ثبت `https://github.com/Sepantapouya/kashi-persian-php` در packagist.org (vendor ‏`kashi-ui`).
4. PyPI → Account → Publishing → pending publisher: project ‏`kashi-persian`، owner ‏`Sepantapouya`، repository ‏`Kashi`، workflow ‏`ports-release.yml`، environment ‏`pypi`.
5. environment ‏`pypi` در تنظیمات مخزن Kashi.
