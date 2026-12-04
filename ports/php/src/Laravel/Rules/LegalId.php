<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** شناسهٔ ملی شرکت */
final class LegalId extends KashiRule
{
    protected const KEY = 'legal_id';

    protected function passes(string $value): bool
    {
        return Persian::isValidLegalId($value);
    }
}
