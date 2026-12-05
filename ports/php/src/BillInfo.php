<?php

declare(strict_types=1);

namespace Kashi\Persian;

/** اطلاعات قبض از روی شناسهٔ قبض و شناسهٔ پرداخت */
final class BillInfo implements \JsonSerializable
{
    public function __construct(
        /** water، electricity، gas، landline، mobile، municipality، tax یا fine */
        public readonly string $service,
        /** مبلغ به ریال */
        public readonly int $amount,
        /** رقم آخر سال صدور */
        public readonly int $year,
        public readonly int $period,
    ) {
    }

    /** @return array{service: string, amount: int, year: int, period: int} */
    public function jsonSerialize(): array
    {
        return ['service' => $this->service, 'amount' => $this->amount, 'year' => $this->year, 'period' => $this->period];
    }
}
