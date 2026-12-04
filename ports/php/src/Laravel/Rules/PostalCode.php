<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** کد پستی */
final class PostalCode extends KashiRule
{
    protected const KEY = 'postal_code';

    protected function passes(string $value): bool
    {
        return Persian::isValidPostalCode($value);
    }
}
