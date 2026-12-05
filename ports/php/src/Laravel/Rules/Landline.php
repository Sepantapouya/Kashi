<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** تلفن ثابت */
final class Landline extends KashiRule
{
    protected const KEY = 'landline';

    protected function passes(string $value): bool
    {
        return Persian::isValidLandline($value);
    }
}
