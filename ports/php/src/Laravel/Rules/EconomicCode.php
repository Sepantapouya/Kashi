<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** کد اقتصادی */
final class EconomicCode extends KashiRule
{
    protected const KEY = 'economic_code';

    protected function passes(string $value): bool
    {
        return Persian::isValidEconomicCode($value);
    }
}
