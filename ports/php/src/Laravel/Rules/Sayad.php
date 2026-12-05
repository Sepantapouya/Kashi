<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** شناسهٔ صیادی چک */
final class Sayad extends KashiRule
{
    protected const KEY = 'sayad';

    protected function passes(string $value): bool
    {
        return Persian::isValidSayad($value);
    }
}
