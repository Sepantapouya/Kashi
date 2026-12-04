<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** شماره کارت (Luhn) */
final class CardNumber extends KashiRule
{
    protected const KEY = 'card_number';

    protected function passes(string $value): bool
    {
        return Persian::isValidCardNumber($value);
    }
}
