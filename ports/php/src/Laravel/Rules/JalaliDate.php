<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** تاریخ شمسی مثل «۱۴۰۳/۰۵/۱۲» یا «1403-5-12» */
final class JalaliDate extends KashiRule
{
    protected const KEY = 'jalali_date';

    protected function passes(string $value): bool
    {
        return Persian::parseJalali($value) !== null;
    }
}
