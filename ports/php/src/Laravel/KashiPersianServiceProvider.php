<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel;

use Illuminate\Contracts\Validation\Factory;
use Illuminate\Support\Arr;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Validator;
use Kashi\Persian\Persian;

/**
 * قانون‌های رشته‌ای اعتبارسنجی لاراول را ثبت می‌کند: 'national_id'، 'iran_mobile'، 'card_number'، 'iban'…
 * پیام‌ها همان متن‌های کاشی‌اند (lang/fa و lang/en با namespace «kashi»). اگر در lang/{locale}/validation.php
 * خود پروژه کلیدی با همین نام باشد، همان استفاده می‌شود.
 */
final class KashiPersianServiceProvider extends ServiceProvider
{
    /** نام قانون → متد بررسی */
    public const RULES = [
        'national_id' => [Persian::class, 'isValidNationalId'],
        'legal_id' => [Persian::class, 'isValidLegalId'],
        'economic_code' => [Persian::class, 'isValidEconomicCode'],
        'tax_id' => [Persian::class, 'isValidTaxId'],
        'card_number' => [Persian::class, 'isValidCardNumber'],
        'iban' => [Persian::class, 'isValidIban'],
        'iran_mobile' => [Persian::class, 'isValidMobile'],
        'landline' => [Persian::class, 'isValidLandline'],
        'postal_code' => [Persian::class, 'isValidPostalCode'],
        'bill_id' => [Persian::class, 'isValidBillId'],
        'sayad' => [Persian::class, 'isValidSayad'],
        'jalali_date' => [self::class, 'isJalaliDate'],
    ];

    public function boot(): void
    {
        $lang = __DIR__ . '/../../lang';
        $this->loadTranslationsFrom($lang, 'kashi');
        $this->publishes([$lang => $this->app->langPath('vendor/kashi')], 'kashi-lang');

        $this->callAfterResolving('validator', function (Factory $factory): void {
            foreach (self::RULES as $name => $check) {
                $factory->extend($name, static fn ($attribute, $value, $parameters) => (is_string($value) || is_int($value)) && $check((string) $value));
                $factory->replacer($name, self::message($name));
            }
            // payment_id:bill_field — شناسهٔ پرداخت کنار شناسهٔ قبضِ فیلد دیگر
            $factory->extend('payment_id', static function ($attribute, $value, $parameters, Validator $validator): bool {
                $bill = Arr::get($validator->getData(), $parameters[0] ?? 'bill_id');
                return (is_string($value) || is_int($value)) && (is_string($bill) || is_int($bill))
                    && Persian::isValidPaymentId((string) $bill, (string) $value);
            });
            $factory->replacer('payment_id', self::message('payment_id'));
        });
    }

    public static function isJalaliDate(string $value): bool
    {
        return Persian::parseJalali($value) !== null;
    }

    /** اگر پروژه پیام خودش را نداشته باشد، پیام کاشی به زبان فعلی */
    private static function message(string $name): \Closure
    {
        return static fn (string $message) => $message === "validation.{$name}" ? (string) __("kashi::validation.{$name}") : $message;
    }
}
