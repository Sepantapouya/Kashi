<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** شبا */
final class Iban extends KashiRule
{
    protected const KEY = 'iban';

    protected function passes(string $value): bool
    {
        return Persian::isValidIban($value);
    }
}
