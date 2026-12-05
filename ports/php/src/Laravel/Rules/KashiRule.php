<?php

declare(strict_types=1);

namespace Kashi\Persian\Laravel\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** پایهٔ Rule class ها؛ پیام از kashi::validation.{KEY} به زبان فعلی خوانده می‌شود. */
abstract class KashiRule implements ValidationRule
{
    protected const KEY = '';

    abstract protected function passes(string $value): bool;

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (!(is_string($value) || is_int($value)) || !$this->passes((string) $value)) {
            $fail('kashi::validation.' . static::KEY)->translate();
        }
    }
}
