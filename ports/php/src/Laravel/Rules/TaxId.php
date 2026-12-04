<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** شمارهٔ مالیاتی فاکتور (سامانهٔ مودیان) */
final class TaxId extends KashiRule
{
    protected const KEY = 'tax_id';

    protected function passes(string $value): bool
    {
        return Persian::isValidTaxId($value);
    }
}
