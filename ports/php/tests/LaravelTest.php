<?php

declare(strict_types=1);

namespace Kashi\Persian\Tests;

use Illuminate\Support\Facades\Validator;
use Kashi\Persian\Laravel\KashiPersianServiceProvider;
use Kashi\Persian\Laravel\Rules;
use Orchestra\Testbench\TestCase;
use PHPUnit\Framework\Attributes\DataProvider;

final class LaravelTest extends TestCase
{
    protected function getPackageProviders($app): array
    {
        return [KashiPersianServiceProvider::class];
    }

    /** قانون رشته‌ای و Rule class → تابع TS */
    public static function rules(): iterable
    {
        yield 'national_id' => ['national_id', Rules\NationalId::class, 'isValidNationalId'];
        yield 'legal_id' => ['legal_id', Rules\LegalId::class, 'isValidLegalId'];
        yield 'economic_code' => ['economic_code', Rules\EconomicCode::class, 'isValidEconomicCode'];
        yield 'tax_id' => ['tax_id', Rules\TaxId::class, 'isValidTaxId'];
        yield 'card_number' => ['card_number', Rules\CardNumber::class, 'isValidCardNumber'];
        yield 'iban' => ['iban', Rules\Iban::class, 'isValidIban'];
        yield 'iran_mobile' => ['iran_mobile', Rules\IranMobile::class, 'isValidMobile'];
        yield 'landline' => ['landline', Rules\Landline::class, 'isValidLandline'];
        yield 'postal_code' => ['postal_code', Rules\PostalCode::class, 'isValidPostalCode'];
        yield 'bill_id' => ['bill_id', Rules\BillId::class, 'isValidBillId'];
        yield 'sayad' => ['sayad', Rules\Sayad::class, 'isValidSayad'];
    }

    private static function passes(array $rules, array $data = []): bool
    {
        return !Validator::make($data, ['v' => $rules])->fails();
    }

    #[DataProvider('rules')]
    public function testRulesAgreeWithTs(string $name, string $class, string $fn): void
    {
        $bad = [];
        foreach (Vectors::all()['cases'][$fn] as [[$value], $want]) {
            if ($value === '' || trim($value) === '') {
                continue; // رشتهٔ خالی را لاراول (مثل همهٔ قانون‌ها) بررسی نمی‌کند؛ برای آن required بگذارید
            }
            foreach ([[$name], [new $class()]] as $rules) {
                if (self::passes($rules, ['v' => $value]) !== $want) {
                    $bad[] = $value;
                }
            }
        }
        $this->assertSame([], array_slice($bad, 0, 10));
    }

    public function testJalaliDateRule(): void
    {
        foreach (Vectors::all()['cases']['parseJalali'] as [[$text], $want]) {
            if (trim($text) === '') {
                continue;
            }
            $this->assertSame($want !== null, self::passes(['jalali_date'], ['v' => $text]), $text);
            $this->assertSame($want !== null, self::passes([new Rules\JalaliDate()], ['v' => $text]), $text);
        }
    }

    public function testPaymentIdRule(): void
    {
        $checked = 0;
        foreach (Vectors::all()['cases']['isValidPaymentId'] as [[$bill, $pay], $want]) {
            if ($pay === '' || trim($pay) === '') {
                continue;
            }
            $data = ['bill' => $bill, 'v' => $pay];
            $this->assertSame($want, self::passes(['payment_id:bill'], $data), "$bill / $pay");
            $this->assertSame($want, self::passes([new Rules\PaymentId($bill)], $data), "$bill / $pay");
            $checked++;
        }
        $this->assertGreaterThan(700, $checked);
    }

    public function testPlateRule(): void
    {
        foreach (Vectors::all()['cases']['isValidPlate'] as [[$f, $l, $m, $r], $want]) {
            $this->assertSame($want, self::passes([new Rules\Plate()], ['v' => ['first' => $f, 'letter' => $l, 'middle' => $m, 'region' => $r]]));
        }
    }

    #[DataProvider('locales')]
    public function testMessagesAreKashiMessages(string $locale): void
    {
        $this->app->setLocale($locale);
        $msgs = Vectors::all()['data']['messages'][$locale];
        $map = ['national_id' => 'nationalId', 'iran_mobile' => 'mobile', 'card_number' => 'card', 'iban' => 'iban', 'postal_code' => 'postal', 'jalali_date' => 'jalaliDate', 'tax_id' => 'taxId'];
        foreach ($map as $rule => $key) {
            $string = Validator::make(['v' => 'x'], ['v' => $rule])->errors()->first('v');
            $this->assertSame($msgs[$key], $string, $rule);
        }
        $object = Validator::make(['v' => 'x'], ['v' => [new Rules\NationalId()]])->errors()->first('v');
        $this->assertSame($msgs['nationalId'], $object);
        $pay = Validator::make(['bill' => '1', 'v' => '2'], ['v' => 'payment_id:bill'])->errors()->first('v');
        $this->assertSame($msgs['paymentId'], $pay);
    }

    public static function locales(): iterable
    {
        yield 'fa' => ['fa'];
        yield 'en' => ['en'];
    }

    public function testLangFilesMatchKashiMessages(): void
    {
        $msgs = Vectors::all()['data']['messages'];
        foreach (['fa', 'en'] as $locale) {
            $lang = require dirname(__DIR__) . "/lang/{$locale}/validation.php";
            $this->assertSame($msgs[$locale]['nationalId'], $lang['national_id']);
            $this->assertCount(14, $lang);
            $this->assertSame([], array_diff($lang, $msgs[$locale]));
        }
    }

    public function testProjectMessageOverridesKashiMessage(): void
    {
        $this->app['translator']->addLines(['validation.national_id' => 'کد ملی :attribute درست نیست'], 'fa');
        $this->app->setLocale('fa');
        $msg = Validator::make(['code' => '123'], ['code' => 'national_id'])->errors()->first('code');
        $this->assertSame('کد ملی code درست نیست', $msg);
    }

    public function testNonStringValuesFail(): void
    {
        $this->assertFalse(self::passes(['national_id'], ['v' => ['0013542419']]));
        $this->assertFalse(self::passes([new Rules\NationalId()], ['v' => 1.5]));
        $this->assertTrue(self::passes(['iran_mobile'], ['v' => 9123456789]));
    }
}
