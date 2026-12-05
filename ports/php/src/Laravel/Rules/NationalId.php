<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** کد ملی */
final class NationalId extends KashiRule
{
    protected const KEY = 'national_id';

    protected function passes(string $value): bool
    {
        return Persian::isValidNationalId($value);
    }
}
