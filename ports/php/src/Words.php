<?php

declare(strict_types=1);

namespace Kashi\Persian;

/** @internal عدد به حروف؛ از Persian::numberToWords استفاده کنید */
final class Words
{
    private const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
    private const TEENS = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
    private const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
    private const HUNDREDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
    private const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];
    private const EN_ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    private const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    private const EN_SCALES = ['', 'thousand', 'million', 'billion', 'trillion'];

    public static function convert(int $value, string $locale): string
    {
        $en = $locale === 'en';
        if ($value === 0) {
            return $en ? 'zero' : 'صفر';
        }
        $negative = $value < 0;
        if ($value <= -1_000_000_000_000_000 || $value >= 1_000_000_000_000_000) {
            throw new OutOfRangeException('عدد بزرگ‌تر از حد پشتیبانی‌شده است');
        }
        $n = abs($value);
        $groups = [];
        for ($i = 0; $n > 0; $i++, $n = intdiv($n, 1000)) {
            $g = $n % 1000;
            if ($g === 0) {
                continue;
            }
            if ($en) {
                array_unshift($groups, self::join(' ', self::under1000En($g), self::EN_SCALES[$i]));
                continue;
            }
            array_unshift($groups, self::join(' ', $i === 1 && $g === 1 ? '' : self::under1000($g), self::SCALES[$i]));
        }
        if ($en) {
            return ($negative ? 'minus ' : '') . implode(' ', $groups);
        }
        return ($negative ? 'منفی ' : '') . implode(' و ', $groups);
    }

    private static function join(string $sep, string ...$parts): string
    {
        return implode($sep, array_filter($parts, static fn (string $p) => $p !== ''));
    }

    private static function under1000(int $n): string
    {
        $parts = [];
        $h = intdiv($n, 100);
        $rest = $n % 100;
        if ($h) {
            $parts[] = self::HUNDREDS[$h];
        }
        if ($rest >= 10 && $rest < 20) {
            $parts[] = self::TEENS[$rest - 10];
        } else {
            if ($rest >= 20) {
                $parts[] = self::TENS[intdiv($rest, 10)];
            }
            if ($rest % 10) {
                $parts[] = self::ONES[$rest % 10];
            }
        }
        return implode(' و ', $parts);
    }

    private static function under1000En(int $n): string
    {
        $h = intdiv($n, 100);
        $rest = $n % 100;
        $tail = $rest < 20 ? self::EN_ONES[$rest] : self::EN_TENS[intdiv($rest, 10)] . ($rest % 10 ? '-' . self::EN_ONES[$rest % 10] : '');
        return self::join(' ', $h ? self::EN_ONES[$h] . ' hundred' : '', $tail);
    }
}
