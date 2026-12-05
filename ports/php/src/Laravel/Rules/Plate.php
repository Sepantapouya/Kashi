<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Kashi\Persian\Persian;

/** پلاک خودرو به شکل آرایهٔ ['first' => '12', 'letter' => 'ب', 'middle' => '345', 'region' => '67'] */
final class Plate implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $part = static fn (string $k) => is_array($value) && (is_string($value[$k] ?? null) || is_int($value[$k] ?? null)) ? (string) $value[$k] : '';
        if (!Persian::isValidPlate($part('first'), $part('letter'), $part('middle'), $part('region'))) {
            $fail('kashi::validation.plate')->translate();
        }
    }
}
