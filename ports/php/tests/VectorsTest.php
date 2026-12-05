<?php

declare(strict_types=1);

namespace Kashi\Persian\Tests;

use DateTimeImmutable;
use DateTimeZone;
use Kashi\Persian\Data;
use Kashi\Persian\OutOfRangeException;
use Kashi\Persian\Persian as P;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class VectorsTest extends TestCase
{
    private static function date(string $s): DateTimeImmutable
    {
        return new DateTimeImmutable($s, new DateTimeZone('UTC'));
    }

    private static function obj(?\JsonSerializable $v): ?array
    {
        return $v?->jsonSerialize();
    }

    /** نام تابع در TS → اجرای متد PHP با آرگومان‌های JSON */
    private static function adapters(): array
    {
        $iso = static fn (?\DateTimeInterface $d) => $d?->format('Y-m-d');
        return [
            'toFaDigits' => static fn ($s) => P::toFaDigits($s),
            'toEnDigits' => static fn ($s) => P::toEnDigits($s),
            'onlyDigits' => static fn ($s) => P::onlyDigits($s),
            'formatNumber' => static fn ($n, $d) => P::formatNumber($n, $d),
            'isValidNationalId' => static fn ($s) => P::isValidNationalId($s),
            'isValidLegalId' => static fn ($s) => P::isValidLegalId($s),
            'economicCodeType' => static fn ($s) => P::economicCodeType($s),
            'isValidEconomicCode' => static fn ($s) => P::isValidEconomicCode($s),
            'normalizeTaxId' => static fn ($s) => P::normalizeTaxId($s),
            'isValidTaxId' => static fn ($s) => P::isValidTaxId($s),
            'isValidCardNumber' => static fn ($s) => P::isValidCardNumber($s),
            'getBankByCard' => static fn ($s) => self::obj(P::getBankByCard($s)),
            'formatCardNumber' => static fn ($s) => P::formatCardNumber($s),
            'isValidIban' => static fn ($s) => P::isValidIban($s),
            'getBankByIban' => static fn ($s) => self::obj(P::getBankByIban($s)),
            'formatIban' => static fn ($s) => P::formatIban($s),
            'ibanDigits' => static fn ($s) => P::ibanDigits($s),
            'normalizeMobile' => static fn ($s) => P::normalizeMobile($s),
            'isValidMobile' => static fn ($s) => P::isValidMobile($s),
            'getMobileOperator' => static fn ($s) => self::obj(P::getMobileOperator($s)),
            'formatMobile' => static fn ($s) => P::formatMobile($s),
            'isValidPostalCode' => static fn ($s) => P::isValidPostalCode($s),
            'formatPostalCode' => static fn ($s) => P::formatPostalCode($s),
            'normalizeLandline' => static fn ($s) => P::normalizeLandline($s),
            'getLandlineProvince' => static fn ($s) => P::getLandlineProvince($s),
            'isValidLandline' => static fn ($s) => P::isValidLandline($s),
            'formatLandline' => static fn ($s) => P::formatLandline($s),
            'isValidBillId' => static fn ($s) => P::isValidBillId($s),
            'billService' => static fn ($s) => P::billService($s),
            'isValidPaymentId' => static fn ($b, $p) => P::isValidPaymentId($b, $p),
            'parseBill' => static fn ($b, $p) => self::obj(P::parseBill($b, $p)),
            'isValidSayad' => static fn ($s) => P::isValidSayad($s),
            'formatSayad' => static fn ($s) => P::formatSayad($s),
            'isValidPlate' => static fn ($a, $b, $c, $d) => P::isValidPlate($a, $b, $c, $d),
            'plateType' => static fn ($s) => P::plateType($s),
            'numberToWords' => static fn ($n, $l) => P::numberToWords($n, $l),
            'normalizePersian' => static fn ($t, $d) => P::normalizePersian($t, $d),
            'isLeapJalaliYear' => static fn ($y) => P::isLeapJalaliYear($y),
            'jalaliMonthLength' => static fn ($y, $m) => P::jalaliMonthLength($y, $m),
            'isValidJalaliDate' => static fn ($y, $m, $d) => P::isValidJalaliDate($y, $m, $d),
            'toJalali' => static fn ($s) => array_values(P::toJalali(self::date($s))->jsonSerialize()),
            'jalaliWeekday' => static fn ($s) => P::jalaliWeekday(self::date($s)),
            'toGregorian' => static fn ($y, $m, $d) => $iso(P::toGregorian($y, $m, $d)),
            'formatJalali' => static fn ($s, $style, $l, $d) => P::formatJalali(self::date($s), $style, $l, $d),
            'parseJalali' => static fn ($s) => $iso(P::parseJalali($s)),
        ];
    }

    public static function functions(): iterable
    {
        foreach (array_keys(Vectors::all()['cases']) as $fn) {
            yield $fn => [$fn];
        }
    }

    public function testEveryFunctionIsCovered(): void
    {
        $this->assertEqualsCanonicalizing(array_keys(Vectors::all()['cases']), array_keys(self::adapters()));
    }

    #[DataProvider('functions')]
    public function testCases(string $fn): void
    {
        $adapter = self::adapters()[$fn];
        $fails = [];
        foreach (Vectors::all()['cases'][$fn] as [$args, $want]) {
            try {
                $got = $adapter(...$args);
            } catch (OutOfRangeException) {
                $got = ['error' => 'range'];
            }
            if ($got !== $want) {
                $fails[] = sprintf('%s(%s) = %s, want %s', $fn, json_encode($args, JSON_UNESCAPED_UNICODE), json_encode($got, JSON_UNESCAPED_UNICODE), json_encode($want, JSON_UNESCAPED_UNICODE));
            }
        }
        $this->assertSame([], array_slice($fails, 0, 15), count($fails) . ' mismatches');
    }

    public function testEveryDay1300To1500(): void
    {
        $start = array_column(Vectors::all()['jalaliYears'], 2, 0);
        $day = self::date($start[1300]);
        $checked = 0;
        for ($jy = 1300; $jy <= 1500; $jy++) {
            $this->assertSame($start[$jy], $day->format('Y-m-d'), "1 Farvardin {$jy}");
            for ($jm = 1; $jm <= 12; $jm++) {
                for ($jd = 1, $len = P::jalaliMonthLength($jy, $jm); $jd <= $len; $jd++) {
                    $j = P::toJalali($day);
                    if ([$j->year, $j->month, $j->day] !== [$jy, $jm, $jd] || P::toGregorian($jy, $jm, $jd, new DateTimeZone('UTC')) != $day) {
                        $this->fail("{$day->format('Y-m-d')} ↔ {$jy}/{$jm}/{$jd}");
                    }
                    $day = $day->modify('+1 day');
                    $checked++;
                }
            }
        }
        $this->assertGreaterThan(73000, $checked);
    }

    public function testYearTableWholeRange(): void
    {
        foreach (Vectors::all()['jalaliYears'] as [$jy, $leap, $g]) {
            $this->assertSame($leap, P::isLeapJalaliYear($jy), "leap {$jy}");
            $this->assertSame($g, P::toGregorian($jy, 1, 1)->format('Y-m-d'), "nowruz {$jy}");
            if ($jy > P::MIN_JALALI_YEAR) {
                $eve = P::toJalali(self::date($g)->modify('-1 day'));
                $this->assertSame([$jy - 1, 12, P::jalaliMonthLength($jy - 1, 12)], [$eve->year, $eve->month, $eve->day]);
            }
        }
    }

    public function testTablesMatch(): void
    {
        $d = Vectors::all()['data'];
        $pairs = static fn (array $m) => array_map(static fn ($v) => ['name' => $v[0], 'slug' => $v[1]], $m);
        $this->assertSame($d['cardBins'], $pairs(Data::CARD_BINS));
        $this->assertSame($d['ibanBankCodes'], $pairs(Data::IBAN_BANK_CODES));
        $this->assertSame($d['mobilePrefixes'], $pairs(Data::MOBILE_PREFIXES));
        $this->assertSame($d['landlineAreas'], Data::LANDLINE_AREAS);
        $this->assertSame($d['bankNamesEn'], Data::BANK_NAMES_EN);
        $this->assertSame($d['messages'], Data::MESSAGES);
        $this->assertSame($d['upperSpecial'], Data::UPPER_SPECIAL);
        $this->assertSame($d['provinces'], array_map(static fn ($p) => ['name' => $p[0], 'capital' => $p[1], 'areaCode' => $p[2]], Data::PROVINCES));
        $this->assertSame('Bank Melli', P::getBankByCard('603799')?->nameEn());
        $this->assertSame('Irancell', P::getMobileOperator('0935')?->nameEn());
    }

    public function testToGregorianUsesGivenTimezone(): void
    {
        $tehran = new DateTimeZone('Asia/Tehran');
        $d = P::toGregorian(1403, 5, 12, $tehran);
        $this->assertSame('2024-08-02 00:00:00 Asia/Tehran', $d->format('Y-m-d H:i:s e'));
        $this->assertSame('۱۴۰۳/۰۵/۱۲', P::formatJalali($d));
    }
}
