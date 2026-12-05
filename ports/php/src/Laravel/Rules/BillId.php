<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** شناسهٔ قبض */
final class BillId extends KashiRule
{
    protected const KEY = 'bill_id';

    protected function passes(string $value): bool
    {
        return Persian::isValidBillId($value);
    }
}
