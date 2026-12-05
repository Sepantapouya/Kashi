<?php

declare(strict_types=1);

namespace Kashi\Persian;

/** بانک یا مؤسسهٔ اعتباری */
final class Bank implements \JsonSerializable
{
    public function __construct(
        /** نام فارسی */
        public readonly string $name,
        /** شناسهٔ لاتین، مثل "melli" (همان نام لوگو در @kashi-ui/bank-logos) */
        public readonly string $slug,
    ) {
    }

    public function nameEn(): string
    {
        return Data::BANK_NAMES_EN[$this->slug] ?? $this->name;
    }

    /** @return array{name: string, slug: string} */
    public function jsonSerialize(): array
    {
        return ['name' => $this->name, 'slug' => $this->slug];
    }
}
