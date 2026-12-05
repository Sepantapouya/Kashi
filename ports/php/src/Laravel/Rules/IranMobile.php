<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** موبایل ایران */
final class IranMobile extends KashiRule
{
    protected const KEY = 'iran_mobile';

    protected function passes(string $value): bool
    {
        return Persian::isValidMobile($value);
    }
}
