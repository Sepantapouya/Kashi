<?php

declare(strict_types=1);

namespace Kashi\Persian\Tests;

/** packages/persian/test/vectors.json (خروجی خود کد TypeScript کاشی) */
final class Vectors
{
    private static ?array $data = null;

    public static function all(): array
    {
        if (self::$data === null) {
            $path = getenv('KASHI_VECTORS') ?: dirname(__DIR__, 3) . '/packages/persian/test/vectors.json';
            self::$data = json_decode((string) file_get_contents($path), true, 512, JSON_THROW_ON_ERROR);
        }
        return self::$data;
    }
}
