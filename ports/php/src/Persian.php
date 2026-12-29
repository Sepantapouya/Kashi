<?php

declare(strict_types=1);

namespace Kashi\Persian;

/**
 * ابزارهای فارسی کاشی برای سرور PHP. نتیجهٔ هر متد دقیقاً همان نتیجهٔ @kashi-ui/persian در فرانت است:
 * همه با packages/persian/test/vectors.json (ساخته‌شده از کد TypeScript) تست می‌شوند.
 *
 * ورودی‌ها رشتهٔ UTF-8 هستند؛ ارقام فارسی و عربی، فاصله و خط تیره پذیرفته می‌شوند.
 */
final class Persian
{
    public const MIN_JALALI_YEAR = -61;
    public const MAX_JALALI_YEAR = 3177;

    /** همان نویسه‌هایی که \s و trim() در جاوااسکریپت می‌شناسند */
    private const WS = '\t\n\x{0b}\f\r \x{00a0}\x{1680}\x{2000}-\x{200a}\x{2028}\x{2029}\x{202f}\x{205f}\x{3000}\x{feff}';

    private const FA = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    private const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

    private const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

    private const LEGAL_COEF = [29, 27, 23, 19, 17, 29, 27, 23, 19, 17];

    private const BILL_SERVICES = ['1' => 'water', '2' => 'electricity', '3' => 'gas', '4' => 'landline', '5' => 'mobile', '6' => 'municipality', '8' => 'tax', '9' => 'fine'];

    private const PLATE_TYPES = [
        'الف' => 'government', 'پ' => 'police', 'ث' => 'police', 'ت' => 'taxi', 'ع' => 'public', 'ک' => 'agricultural',
        'ش' => 'army', 'ز' => 'defense', 'ف' => 'defense', 'ژ' => 'disabled',
    ];

    // ---------------------------------------------------------------- ارقام

    /** ارقام لاتین را فارسی می‌کند: 1403 → ۱۴۰۳ */
    public static function toFaDigits(string|int $value): string
    {
        return strtr((string) $value, array_combine(range(0, 9), self::FA));
    }

    /** ارقام فارسی و عربی را لاتین می‌کند: ۱۴۰۳ → 1403 */
    public static function toEnDigits(string $value): string
    {
        return strtr($value, array_flip(self::FA) + array_flip(self::AR));
    }

    /** فقط ارقام (فارسی، عربی یا لاتین) را نگه می‌دارد و لاتین برمی‌گرداند */
    public static function onlyDigits(string $value): string
    {
        return (string) preg_replace('/[^0-9]+/', '', self::toEnDigits($value));
    }

    /** عدد صحیح با جداکنندهٔ هزارگان: 1250000 → ۱٬۲۵۰٬۰۰۰ (یا 1,250,000 با digits: 'latin') */
    public static function formatNumber(int|string $value, string $digits = 'fa'): string
    {
        $s = is_int($value) ? (string) $value : ltrim(self::onlyDigits($value), '0');
        if ($s === '' || $s === '-0') {
            $s = '0';
        }
        $sign = $s[0] === '-' ? '-' : '';
        $s = ltrim($s, '-');
        $out = $sign . strrev(implode(',', str_split(strrev($s), 3)));
        return $digits === 'fa' ? str_replace(',', '٬', self::toFaDigits($out)) : $out;
    }

    // ---------------------------------------------------------------- کد ملی و شناسه‌ها

    /** کد ملی ۱۰ رقمی با رقم کنترل */
    public static function isValidNationalId(string $value): bool
    {
        $id = self::onlyDigits($value);
        if (strlen($id) !== 10 || $id === str_repeat($id[0], 10)) {
            return false;
        }
        $sum = 0;
        for ($i = 0; $i < 9; $i++) {
            $sum += (int) $id[$i] * (10 - $i);
        }
        $r = $sum % 11;
        $check = (int) $id[9];
        return $r < 2 ? $check === $r : $check === 11 - $r;
    }

    /** شناسهٔ ملی اشخاص حقوقی (۱۱ رقم با رقم کنترل) */
    public static function isValidLegalId(string $value): bool
    {
        $n = self::onlyDigits($value);
        if (strlen($n) !== 11 || trim(substr($n, 3, 6), '0') === '') {
            return false;
        }
        $dec = (int) $n[9] + 2;
        $sum = 0;
        for ($i = 0; $i < 10; $i++) {
            $sum += ((int) $n[$i] + $dec) * self::LEGAL_COEF[$i];
        }
        $r = $sum % 11;
        return ($r === 10 ? 0 : $r) === (int) $n[10];
    }

    /** نوع کد اقتصادی از روی طول: 'person' (۱۰)، 'company' (۱۱)، 'legacy' (۱۲) یا null */
    public static function economicCodeType(string $value): ?string
    {
        return [10 => 'person', 11 => 'company', 12 => 'legacy'][strlen(self::onlyDigits($value))] ?? null;
    }

    /** کد اقتصادی: کد ملی، شناسهٔ ملی یا کد ۱۲ رقمی قدیمی (فقط طول) */
    public static function isValidEconomicCode(string $value): bool
    {
        $d = self::onlyDigits($value);
        return match (self::economicCodeType($d)) {
            'person' => self::isValidNationalId($d),
            'company' => self::isValidLegalId($d),
            'legacy' => trim($d, '0') !== '',
            default => false,
        };
    }

    /** شمارهٔ مالیاتی فاکتور: ارقام لاتین، حروف بزرگ، بدون فاصله و خط تیره */
    public static function normalizeTaxId(string $value): string
    {
        return (string) preg_replace('/[^0-9A-Z]+/', '', self::jsUpper(self::toEnDigits($value)));
    }

    /** شمارهٔ منحصربه‌فرد مالیاتی سامانهٔ مودیان: ۲۲ نویسه از ارقام و حروف لاتین (فقط شکل) */
    public static function isValidTaxId(string $value): bool
    {
        return preg_match('/^[0-9A-Z]{22}$/D', self::normalizeTaxId($value)) === 1;
    }

    /** کد پستی ۱۰ رقمی ایران */
    public static function isValidPostalCode(string $value): bool
    {
        return preg_match('/^(?!(\d)\1{3})[13-9]{4}[1346-9][013-9]{5}$/D', self::onlyDigits($value)) === 1;
    }

    /** 1193653471 → 11936-53471 */
    public static function formatPostalCode(string $value): string
    {
        $d = substr(self::onlyDigits($value), 0, 10);
        return strlen($d) > 5 ? substr($d, 0, 5) . '-' . substr($d, 5) : $d;
    }

    /** شناسهٔ صیادی چک: ۱۶ رقم (الگوریتم کنترل آن عمومی نیست) */
    public static function isValidSayad(string $value): bool
    {
        $d = self::onlyDigits($value);
        return strlen($d) === 16 && trim($d, '0') !== '';
    }

    public static function formatSayad(string $value): string
    {
        return self::group4(substr(self::onlyDigits($value), 0, 16));
    }

    // ---------------------------------------------------------------- کارت و شبا

    /** شماره کارت ۱۶ رقمی با الگوریتم Luhn */
    public static function isValidCardNumber(string $value): bool
    {
        $n = self::onlyDigits($value);
        // ۱۶ رقم تکراری (۰۰۰۰ ۰۰۰۰ ...) از Luhn رد می‌شود ولی کارت واقعی نیست
        if (strlen($n) !== 16 || count_chars($n, 3) === $n[0]) {
            return false;
        }
        $sum = 0;
        for ($i = 0; $i < 16; $i++) {
            $d = (int) $n[15 - $i];
            if ($i % 2 === 1) {
                $d *= 2;
                if ($d > 9) {
                    $d -= 9;
                }
            }
            $sum += $d;
        }
        return $sum % 10 === 0;
    }

    /** بانک از روی شش رقم اول کارت؛ ناشناخته → null */
    public static function getBankByCard(string $value): ?Bank
    {
        $n = self::onlyDigits($value);
        $hit = strlen($n) >= 6 ? (Data::CARD_BINS[substr($n, 0, 6)] ?? null) : null;
        return $hit ? new Bank(...$hit) : null;
    }

    /** 6037991234567890 → 6037 9912 3456 7890 */
    public static function formatCardNumber(string $value): string
    {
        return self::group4(substr(self::onlyDigits($value), 0, 16));
    }

    /** ۲۴ رقم شبا بدون IR */
    public static function ibanDigits(string $value): string
    {
        return substr(self::onlyDigits($value), 0, 24);
    }

    /** شبا (IBAN ایران): IR + ۲۴ رقم با رقم‌های کنترل ISO 13616. «IR» اختیاری است */
    public static function isValidIban(string $value): bool
    {
        // نویسه‌های نامرئی همراه شبای کپی‌شده از صفحهٔ فارسی یا پیام‌رسان می‌آیند
        $raw = (string) preg_replace('/[' . self::WS . '\x{061c}\x{200b}-\x{200f}\x{202a}-\x{202e}\x{2066}-\x{2069}-]+/u', '', self::jsUpper(self::toEnDigits($value)));
        $d = str_starts_with($raw, 'IR') ? substr($raw, 2) : $raw;
        if (preg_match('/^[0-9]{24}$/D', $d) !== 1) {
            return false;
        }
        $r = 0;
        foreach (str_split(substr($d, 2) . '1827' . substr($d, 0, 2)) as $c) {
            $r = ($r * 10 + (int) $c) % 97;
        }
        return $r === 1;
    }

    /** بانک از روی کد سه‌رقمی شبا؛ ناشناخته → null */
    public static function getBankByIban(string $value): ?Bank
    {
        $d = self::ibanDigits($value);
        $hit = strlen($d) >= 5 ? (Data::IBAN_BANK_CODES[substr($d, 2, 3)] ?? null) : null;
        return $hit ? new Bank(...$hit) : null;
    }

    /** IR06 0170 0000 … */
    public static function formatIban(string $value): string
    {
        $d = self::ibanDigits($value);
        return $d === '' ? '' : self::group4('IR' . $d);
    }

    // ---------------------------------------------------------------- موبایل و تلفن ثابت

    /** +98912…، 0098912…، 98912… و 912… → 0912…؛ اگر ساختار درست نباشد همان ارقام برمی‌گردد */
    public static function normalizeMobile(string $value): string
    {
        $d = self::onlyDigits($value);
        if (str_starts_with($d, '0098')) {
            return substr($d, 4, 1) === '0' ? substr($d, 4) : '0' . substr($d, 4);
        }
        // +98 0912…
        if (str_starts_with($d, '980') && strlen($d) >= 12) {
            return substr($d, 2);
        }
        if (str_starts_with($d, '98') && strlen($d) === 12) {
            return '0' . substr($d, 2);
        }
        if (str_starts_with($d, '9') && strlen($d) === 10) {
            return '0' . $d;
        }
        return $d;
    }

    /** موبایل ایران: ۱۱ رقم که با ۰۹ شروع می‌شود */
    public static function isValidMobile(string $value): bool
    {
        return preg_match('/^09[0-9]{9}$/D', self::normalizeMobile($value)) === 1;
    }

    public static function getMobileOperator(string $value): ?Operator
    {
        $d = self::normalizeMobile($value);
        $hit = strlen($d) >= 4 && str_starts_with($d, '09') ? (Data::MOBILE_PREFIXES[substr($d, 2, 2)] ?? null) : null;
        return $hit ? new Operator(...$hit) : null;
    }

    /** 0912 345 6789 */
    public static function formatMobile(string $value): string
    {
        return self::cut(substr(self::normalizeMobile($value), 0, 11), 4, 7, 11);
    }

    /** +98 21…، 0098… و 21… → 021… */
    public static function normalizeLandline(string $value): string
    {
        $d = self::onlyDigits($value);
        if (str_starts_with($d, '0098')) {
            return substr($d, 4, 1) === '0' ? substr($d, 4) : '0' . substr($d, 4);
        }
        // +98 0912…
        if (str_starts_with($d, '980') && strlen($d) >= 12) {
            return substr($d, 2);
        }
        if (str_starts_with($d, '98') && strlen($d) === 12) {
            return '0' . substr($d, 2);
        }
        if (strlen($d) === 10 && $d[0] >= '1' && $d[0] <= '8') {
            return '0' . $d;
        }
        return $d;
    }

    /** نام استان از روی پیش‌شمارهٔ تلفن ثابت؛ ناشناخته → null */
    public static function getLandlineProvince(string $value): ?string
    {
        $d = self::normalizeLandline($value);
        return strlen($d) >= 3 && $d[0] === '0' ? (Data::LANDLINE_AREAS[substr($d, 1, 2)] ?? null) : null;
    }

    /** تلفن ثابت: ۱۱ رقم، پیش‌شمارهٔ معتبر استان و شمارهٔ ۸ رقمی که با ۰ یا ۱ شروع نمی‌شود */
    public static function isValidLandline(string $value): bool
    {
        $d = self::normalizeLandline($value);
        return preg_match('/^0[0-9]{2}[2-9][0-9]{7}$/D', $d) === 1 && self::getLandlineProvince($d) !== null;
    }

    /** 021 8877 6655 */
    public static function formatLandline(string $value): string
    {
        return self::cut(substr(self::normalizeLandline($value), 0, 11), 3, 7, 11);
    }

    // ---------------------------------------------------------------- قبض

    /** نوع قبض: water، electricity، gas، landline، mobile، municipality، tax، fine؛ نامعتبر → null */
    public static function billService(string $billId): ?string
    {
        $d = ltrim(self::onlyDigits($billId), '0');
        if (strlen($d) < 6 || strlen($d) > 13) {
            return null;
        }
        return self::BILL_SERVICES[$d[strlen($d) - 2]] ?? null;
    }

    /** شناسهٔ قبض: ۶ تا ۱۳ رقم، رقم آخر کنترل و رقم یکی‌مانده‌به‌آخر نوع خدمت */
    public static function isValidBillId(string $billId): bool
    {
        $d = ltrim(self::onlyDigits($billId), '0');
        if (preg_match('/^[0-9]{6,13}$/D', $d) !== 1 || self::billService($d) === null) {
            return false;
        }
        return self::billCheckDigit(substr($d, 0, -1)) === (int) substr($d, -1);
    }

    /** اطلاعات قبض؛ اگر شناسهٔ قبض یا پرداخت نامعتبر یا ناجور باشد null */
    public static function parseBill(string $billId, string $paymentId): ?BillInfo
    {
        $b = ltrim(self::onlyDigits($billId), '0');
        $p = ltrim(self::onlyDigits($paymentId), '0');
        if (!self::isValidBillId($b) || preg_match('/^[0-9]{6,13}$/D', $p) !== 1) {
            return null;
        }
        $n = strlen($p);
        if (self::billCheckDigit(substr($p, 0, -2)) !== (int) $p[$n - 2] || self::billCheckDigit($b . substr($p, 0, -1)) !== (int) $p[$n - 1]) {
            return null;
        }
        return new BillInfo((string) self::billService($b), (int) substr($p, 0, -5) * 1000, (int) $p[$n - 5], (int) substr($p, -4, 2));
    }

    /** شناسهٔ پرداخت فقط کنار شناسهٔ قبض خودش معتبر است */
    public static function isValidPaymentId(string $billId, string $paymentId): bool
    {
        return self::parseBill($billId, $paymentId) !== null;
    }

    // ---------------------------------------------------------------- پلاک

    /** پلاک «۱۲ ب ۳۴۵ ایران ۶۷»: first=۱۲، letter=ب، middle=۳۴۵، region=۶۷ */
    public static function isValidPlate(string $first, string $letter, string $middle, string $region): bool
    {
        return preg_match('/^[1-9][0-9]$/D', self::onlyDigits($first)) === 1
            && preg_match('/^[1-9][0-9]{2}$/D', self::onlyDigits($middle)) === 1
            && preg_match('/^[1-9][0-9]$/D', self::onlyDigits($region)) === 1
            && in_array($letter, Data::PLATE_LETTERS, true);
    }

    /** private، taxi، public، agricultural، government، police، army، defense یا disabled */
    public static function plateType(string $letter): string
    {
        return self::PLATE_TYPES[$letter] ?? 'private';
    }

    // ---------------------------------------------------------------- عدد به حروف

    /**
     * 1250000 → «یک میلیون و دویست و پنجاه هزار»؛ با locale: 'en' → «one million two hundred fifty thousand».
     *
     * @throws OutOfRangeException اگر قدر مطلق عدد ۱۰ به توان ۱۵ یا بیشتر باشد
     */
    public static function numberToWords(int $value, string $locale = 'fa'): string
    {
        return Words::convert($value, $locale);
    }

    // ---------------------------------------------------------------- متن

    /**
     * «ي/ى» و «ك» عربی، «ة»، اعراب، کشیده و فاصله‌های تکراری را یکدست می‌کند.
     *
     * @param 'fa'|'latin'|null $digits
     */
    public static function normalizePersian(string $text, ?string $digits = null): string
    {
        $out = (string) preg_replace(
            ['/[\x{064a}\x{0649}]/u', '/\x{0643}/u', '/\x{0629}/u', '/[\x{064b}-\x{065f}\x{0670}]/u', '/\x{0640}/u', '/\x{200c}{2,}/u', '/ *\x{200c} */u', '/[ \t]{2,}/u'],
            ['ی', 'ک', 'ه', '', '', "\u{200c}", "\u{200c}", ' '],
            $text,
        );
        $out = self::jsTrim($out);
        return match ($digits) {
            'fa' => self::toFaDigits(self::toEnDigits($out)),
            'latin' => self::toEnDigits($out),
            default => $out,
        };
    }

    // ---------------------------------------------------------------- تاریخ شمسی

    /** @throws OutOfRangeException بیرون از -61 تا 3177 */
    public static function isLeapJalaliYear(int $jy): bool
    {
        return self::jalCal($jy)[0] === 0;
    }

    public static function jalaliMonthLength(int $jy, int $jm): int
    {
        if ($jm <= 6) {
            return 31;
        }
        if ($jm <= 11) {
            return 30;
        }
        return self::isLeapJalaliYear($jy) ? 30 : 29;
    }

    public static function isValidJalaliDate(int $jy, int $jm, int $jd): bool
    {
        return $jy >= self::MIN_JALALI_YEAR && $jy <= self::MAX_JALALI_YEAR && $jm >= 1 && $jm <= 12
            && $jd >= 1 && $jd <= self::jalaliMonthLength($jy, $jm);
    }

    /**
     * تاریخ میلادی → شمسی (سال و ماه و روزِ همان منطقهٔ زمانیِ $date).
     *
     * @throws OutOfRangeException
     */
    public static function toJalali(\DateTimeInterface $date): JalaliDate
    {
        [$y, $m, $d] = array_map('intval', explode('-', $date->format('Y-n-j')));
        return self::d2j(self::g2d($y, $m, $d));
    }

    /**
     * شمسی → DateTimeImmutable نیمه‌شب (پیش‌فرض: منطقهٔ زمانی پیش‌فرض PHP).
     *
     * @throws OutOfRangeException
     */
    public static function toGregorian(int $jy, int $jm, int $jd, ?\DateTimeZone $timezone = null): \DateTimeImmutable
    {
        [$gy, $gm, $gd] = self::d2g(self::j2d($jy, $jm, $jd));
        return (new \DateTimeImmutable('now', $timezone))->setDate($gy, $gm, $gd)->setTime(0, 0);
    }

    /** روز هفته با شروع از شنبه: ۰ = شنبه … ۶ = جمعه */
    public static function jalaliWeekday(\DateTimeInterface $date): int
    {
        return ((int) $date->format('w') + 1) % 7;
    }

    /**
     * @param 'numeric'|'long'|'full' $style numeric: ۱۴۰۳/۰۵/۱۲، long: ۱۲ مرداد ۱۴۰۳، full: جمعه ۱۲ مرداد ۱۴۰۳
     * @param 'fa'|'en' $locale
     * @param 'fa'|'latin'|null $digits پیش‌فرض: fa برای فارسی و latin برای انگلیسی
     */
    public static function formatJalali(\DateTimeInterface $date, string $style = 'numeric', string $locale = 'fa', ?string $digits = null): string
    {
        $en = $locale === 'en';
        $digits ??= $en ? 'latin' : 'fa';
        $j = self::toJalali($date);
        if ($style === 'numeric') {
            $out = (string) $j;
        } else {
            $out = $j->day . ' ' . ($en ? Data::JALALI_MONTHS_EN : Data::JALALI_MONTHS)[$j->month - 1] . ' ' . $j->year;
            if ($style === 'full') {
                $w = self::jalaliWeekday($date);
                $out = $en ? Data::WEEKDAYS_EN[$w] . ', ' . $out : Data::WEEKDAYS[$w] . ' ' . $out;
            }
        }
        return $digits === 'fa' ? self::toFaDigits($out) : $out;
    }

    /** «۱۴۰۳/۵/۱۲»، «1403-05-12» یا «۱۴۰۳ ۰۵ ۱۲» → تاریخ میلادی؛ نامعتبر → null */
    public static function parseJalali(string $text, ?\DateTimeZone $timezone = null): ?\DateTimeImmutable
    {
        $sep = '[' . self::WS . ']*[\/\-.' . self::WS . '][' . self::WS . ']*';
        if (preg_match('/^([0-9]{4})' . $sep . '([0-9]{1,2})' . $sep . '([0-9]{1,2})$/Du', self::toEnDigits(self::jsTrim($text)), $m) !== 1) {
            return null;
        }
        [$jy, $jm, $jd] = [(int) $m[1], (int) $m[2], (int) $m[3]];
        return self::isValidJalaliDate($jy, $jm, $jd) ? self::toGregorian($jy, $jm, $jd, $timezone) : null;
    }

    // ---------------------------------------------------------------- داخلی

    /** @internal مثل trim() در جاوااسکریپت */
    public static function jsTrim(string $value): string
    {
        return (string) preg_replace('/^[' . self::WS . ']+|[' . self::WS . ']+$/Du', '', $value);
    }

    /** @internal مثل toUpperCase در JS برای نویسه‌هایی که به حرف یا رقم لاتین می‌رسند (ß → SS، ı → I) */
    public static function jsUpper(string $value): string
    {
        return strtoupper(strtr($value, Data::UPPER_SPECIAL));
    }

    private static function group4(string $d): string
    {
        return $d === '' ? '' : implode(' ', str_split($d, 4));
    }

    private static function cut(string $d, int ...$bounds): string
    {
        $parts = [];
        $prev = 0;
        foreach ($bounds as $b) {
            $part = substr($d, $prev, $b - $prev);
            if ($part !== '') {
                $parts[] = $part;
            }
            $prev = $b;
        }
        return implode(' ', $parts);
    }

    private static function billCheckDigit(string $d): int
    {
        $sum = 0;
        $w = 2;
        for ($i = strlen($d) - 1; $i >= 0; $i--) {
            $sum += (int) $d[$i] * $w;
            $w = $w === 7 ? 2 : $w + 1;
        }
        $r = $sum % 11;
        return $r < 2 ? 0 : 11 - $r;
    }

    /** @return array{int, int, int} [leap, gy, march] */
    private static function jalCal(int $jy): array
    {
        $gy = $jy + 621;
        $leapJ = -14;
        $jp = self::BREAKS[0];
        $jump = 0;
        if ($jy < $jp || $jy >= self::BREAKS[count(self::BREAKS) - 1]) {
            throw new OutOfRangeException("سال شمسی خارج از محدوده: {$jy}");
        }
        for ($i = 1; $i < count(self::BREAKS); $i++) {
            $jm = self::BREAKS[$i];
            $jump = $jm - $jp;
            if ($jy < $jm) {
                break;
            }
            $leapJ += intdiv($jump, 33) * 8 + intdiv($jump % 33, 4);
            $jp = $jm;
        }
        $n = $jy - $jp;
        $leapJ += intdiv($n, 33) * 8 + intdiv($n % 33 + 3, 4);
        if ($jump % 33 === 4 && $jump - $n === 4) {
            $leapJ++;
        }
        $leapG = intdiv($gy, 4) - intdiv((intdiv($gy, 100) + 1) * 3, 4) - 150;
        $march = 20 + $leapJ - $leapG;
        if ($jump - $n < 6) {
            $n = $n - $jump + intdiv($jump + 4, 33) * 33;
        }
        $leap = (($n + 1) % 33 - 1) % 4;
        if ($leap === -1) {
            $leap = 4;
        }
        return [$leap, $gy, $march];
    }

    private static function g2d(int $gy, int $gm, int $gd): int
    {
        $d = intdiv(($gy + intdiv($gm - 8, 6) + 100100) * 1461, 4) + intdiv(153 * (($gm + 9) % 12) + 2, 5) + $gd - 34840408;
        return $d - intdiv(intdiv($gy + 100100 + intdiv($gm - 8, 6), 100) * 3, 4) + 752;
    }

    /** @return array{int, int, int} */
    private static function d2g(int $jdn): array
    {
        $j = 4 * $jdn + 139361631;
        $j = $j + intdiv(intdiv(4 * $jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
        $i = intdiv($j % 1461, 4) * 5 + 308;
        $gd = intdiv($i % 153, 5) + 1;
        $gm = intdiv($i, 153) % 12 + 1;
        $gy = intdiv($j, 1461) - 100100 + intdiv(8 - $gm, 6);
        return [$gy, $gm, $gd];
    }

    private static function j2d(int $jy, int $jm, int $jd): int
    {
        [, $gy, $march] = self::jalCal($jy);
        return self::g2d($gy, 3, $march) + ($jm - 1) * 31 - intdiv($jm, 7) * ($jm - 7) + $jd - 1;
    }

    private static function d2j(int $jdn): JalaliDate
    {
        [$gy] = self::d2g($jdn);
        $jy = $gy - 621;
        [$leap, , $march] = self::jalCal($jy);
        $k = $jdn - self::g2d($gy, 3, $march);
        if ($k >= 0) {
            if ($k <= 185) {
                return new JalaliDate($jy, 1 + intdiv($k, 31), $k % 31 + 1);
            }
            $k -= 186;
        } else {
            $jy--;
            $k += 179;
            if ($leap === 1) {
                $k++;
            }
        }
        return new JalaliDate($jy, 7 + intdiv($k, 30), $k % 30 + 1);
    }
}
