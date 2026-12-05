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

## انتشار

نسخهٔ پورت‌ها جدا از پکیج‌های npm است (از 0.1.0 شروع می‌شود).

### Go

کاری لازم نیست جز تگ: `git tag ports/go/v0.1.0 && git push origin ports/go/v0.1.0`. ‏proxy.golang.org و pkg.go.dev ماژول زیرپوشه را با همین شکل تگ می‌شناسند.

### PHP (Packagist)

Packagist فقط `composer.json` در ریشهٔ یک مخزن را می‌خواند، پس `ports/php` با `git subtree split` به یک مخزن فقط‌خواندنی جدا کپی می‌شود (همان کاری که Laravel و Symfony برای پکیج‌هایشان می‌کنند). کارهای یک‌باره:

1. مخزن خالی `Sepantapouya/kashi-persian-php` بسازید (در توضیحش بنویسید «فقط‌خواندنی؛ کد در Sepantapouya/Kashi/ports/php»).
2. یک fine-grained token با دسترسی Contents: Read and write فقط روی همان مخزن بسازید و در مخزن Kashi به اسم secret ‏`PHP_SPLIT_TOKEN` بگذارید.
3. یک بار تگ `php-v0.1.0` را push کنید تا گردش کار `Release server ports` مخزن جدا را پر کند.
4. در packagist.org با حساب GitHub وارد شوید، Submit → آدرس مخزن جدا. vendor ‏`kashi-ui` را اگر آزاد بود بگیرید؛ اگر نه، `name` در `composer.json` را عوض کنید. GitHub hook خودکار Packagist را هم روشن کنید.

بعد از آن هر نسخه: `version` لازم نیست (Packagist از تگ می‌خواند)، فقط `git tag php-v0.2.0 && git push origin php-v0.2.0`.

### Python (PyPI)

1. در pypi.org حساب بسازید (با 2FA) و در Account → Publishing یک «pending publisher» اضافه کنید: project ‏`kashi-persian`، owner ‏`Sepantapouya`، repository ‏`Kashi`، workflow ‏`ports-release.yml`، environment ‏`pypi`. توکنی لازم نیست.
2. در تنظیمات مخزن GitHub یک environment به اسم `pypi` بسازید (بهتر است Required reviewers را روشن کنید).
3. `version` را در `python/pyproject.toml` و `__version__` را بالا ببرید، بعد `git tag py-v0.1.0 && git push origin py-v0.1.0`.
