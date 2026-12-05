<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Kashi\Persian\Persian;

/** شناسهٔ پرداخت، فقط کنار شناسهٔ قبض خودش: new PaymentId($request->input('bill_id')) */
final class PaymentId extends KashiRule
{
    protected const KEY = 'payment_id';

    public function __construct(private readonly ?string $billId)
    {
    }

    protected function passes(string $value): bool
    {
        return $this->billId !== null && Persian::isValidPaymentId($this->billId, $value);
    }
}
