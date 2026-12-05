<?php

declare(strict_types=1);

namespace Kashi\Persian;

/** اپراتور موبایل */
final class Operator implements \JsonSerializable
{
    public function __construct(
        public readonly string $name,
        /** "mci"، "irancell" یا "rightel" */
        public readonly string $slug,
    ) {
    }

    public function nameEn(): string
    {
        return Data::OPERATOR_NAMES_EN[$this->slug];
    }

    /** @return array{name: string, slug: string} */
    public function jsonSerialize(): array
    {
        return ['name' => $this->name, 'slug' => $this->slug];
    }
}
