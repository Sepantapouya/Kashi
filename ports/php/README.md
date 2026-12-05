# kashi-ui/persian (PHP و Laravel)

ابزارهای فارسی [کاشی](https://github.com/Sepantapouya/Kashi) برای سرور PHP: کد ملی، شناسهٔ ملی شرکت، کد اقتصادی، شمارهٔ مالیاتی، شماره کارت (Luhn) و تشخیص بانک، شبا (mod 97) و بانک، موبایل و اپراتور، تلفن ثابت، کد پستی، شناسهٔ قبض و پرداخت، شناسهٔ صیادی، پلاک، تاریخ شمسی، ارقام فارسی و عدد به حروف. بدون وابستگی، PHP 8.1 به بالا.

نتیجهٔ هر متد **دقیقاً همان نتیجهٔ فرانت کاشی** (`@kashi-ui/persian`) است: تست‌ها با [`vectors.json`](../../packages/persian/test/vectors.json) اجرا می‌شوند که از خود کد TypeScript ساخته می‌شود (حدود ۲۰٬۶۰۰ مورد، به‌علاوهٔ همهٔ روزهای ۱۳۰۰ تا ۱۵۰۰).

```bash
composer require kashi-ui/persian
```

```php
use Kashi\Persian\Persian;

Persian::isValidNationalId('۰۰۱-۳۵۴۲۴۱-۹');                // true
Persian::normalizeMobile('+98 912 345 6789');               // "09123456789"
Persian::getBankByIban('IR11 0170 0000 0012 3456 7890 01')?->name; // "بانک ملی"
Persian::parseJalali('۱۴۰۳/۵/۱۲');                          // DateTimeImmutable 2024-08-02
Persian::numberToWords(1250000);                            // "یک میلیون و دویست و پنجاه هزار"
```

## Laravel

service provider خودکار ثبت می‌شود (روی Laravel 12 و 13 تست می‌شود؛ خود کلاس `Persian` بدون لاراول روی PHP 8.1 به بالا کار می‌کند):

```php
use Kashi\Persian\Laravel\Rules\{IranMobile, PaymentId, Plate};

$request->validate([
    'national_id' => ['required', 'national_id'],
    'mobile'      => ['required', new IranMobile],
    'iban'        => ['nullable', 'iban'],
    'birth_date'  => ['nullable', 'jalali_date'],
    'payment_id'  => ['nullable', 'payment_id:bill_id'],
    'plate'       => ['nullable', new Plate],   // ['first' => '12', 'letter' => 'ب', 'middle' => '345', 'region' => '67']
]);
```

قانون‌های رشته‌ای: `national_id`، `legal_id`، `economic_code`، `tax_id`، `card_number`، `iban`، `iran_mobile`، `landline`، `postal_code`، `bill_id`، `payment_id:field`، `sayad`، `jalali_date`. برای هر کدام یک Rule class هم در `Kashi\Persian\Laravel\Rules` هست. پیام‌ها همان متن‌های کاشی به فارسی و انگلیسی‌اند (`lang/`)؛ کلید همنام در `lang/{locale}/validation.php` پروژه جای آن را می‌گیرد، یا `php artisan vendor:publish --tag=kashi-lang`.

## English

Persian/Iranian validators for PHP and Laravel that give exactly the same results as the Kashi front end. Laravel string rules (`national_id`, `iran_mobile`, `card_number`, `iban`, …) and rule objects, with Persian and English messages.

## توسعه

```bash
composer install && vendor/bin/phpunit
```

`src/Data.php` و `lang/` ساخته می‌شوند: `node ports/build-data.mjs` در ریشهٔ مخزن. مستندات: [kashi.sepantapouya.com/docs/server](https://kashi.sepantapouya.com/docs/server/) · لایسنس MIT
