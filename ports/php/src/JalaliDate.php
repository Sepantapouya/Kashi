<?php

declare(strict_types=1);

namespace Kashi\Persian;

/** تاریخ شمسی */
final class JalaliDate implements \Stringable, \JsonSerializable
{
    public function __construct(
        public readonly int $year,
        public readonly int $month,
        public readonly int $day,
    ) {
    }

    /** 1403/05/12 */
    public function __toString(): string
    {
        return sprintf('%d/%02d/%02d', $this->year, $this->month, $this->day);
    }

    /** @return array{jy: int, jm: int, jd: int} */
    public function jsonSerialize(): array
    {
        return ['jy' => $this->year, 'jm' => $this->month, 'jd' => $this->day];
    }
}
