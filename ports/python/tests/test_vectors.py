"""همهٔ موردهای packages/persian/test/vectors.json (خروجی خود کد TypeScript کاشی)."""
import dataclasses
import datetime as dt
import json
from pathlib import Path

import pytest

import kashi_persian as K
from kashi_persian import _data
from conftest import VECTORS


def iso(d: dt.date) -> str:
    return f"{d.year:04d}-{d.month:02d}-{d.day:02d}"


def date(s: str) -> dt.date:
    return dt.date.fromisoformat(s)


def obj(v):
    if v is None:
        return None
    d = dataclasses.asdict(v)
    return d


def bank(v):
    return None if v is None else {"name": v.name, "slug": v.slug}


# نام تابع در TS → تابع پایتون که آرگومان‌های JSON را می‌گیرد و خروجی هم‌شکل JSON برمی‌گرداند
ADAPTERS = {
    "toFaDigits": K.to_fa_digits,
    "toEnDigits": K.to_en_digits,
    "onlyDigits": K.only_digits,
    "formatNumber": lambda n, d: K.format_number(n, digits=d),
    "isValidNationalId": K.is_valid_national_id,
    "isValidLegalId": K.is_valid_legal_id,
    "economicCodeType": K.economic_code_type,
    "isValidEconomicCode": K.is_valid_economic_code,
    "normalizeTaxId": K.normalize_tax_id,
    "isValidTaxId": K.is_valid_tax_id,
    "isValidCardNumber": K.is_valid_card_number,
    "getBankByCard": lambda s: bank(K.get_bank_by_card(s)),
    "formatCardNumber": K.format_card_number,
    "isValidIban": K.is_valid_iban,
    "getBankByIban": lambda s: bank(K.get_bank_by_iban(s)),
    "formatIban": K.format_iban,
    "ibanDigits": K.iban_digits,
    "normalizeMobile": K.normalize_mobile,
    "isValidMobile": K.is_valid_mobile,
    "getMobileOperator": lambda s: bank(K.get_mobile_operator(s)),
    "formatMobile": K.format_mobile,
    "isValidPostalCode": K.is_valid_postal_code,
    "formatPostalCode": K.format_postal_code,
    "normalizeLandline": K.normalize_landline,
    "getLandlineProvince": K.get_landline_province,
    "isValidLandline": K.is_valid_landline,
    "formatLandline": K.format_landline,
    "isValidBillId": K.is_valid_bill_id,
    "billService": K.bill_service,
    "isValidPaymentId": K.is_valid_payment_id,
    "parseBill": lambda b, p: obj(K.parse_bill(b, p)),
    "isValidSayad": K.is_valid_sayad,
    "formatSayad": K.format_sayad,
    "isValidPlate": K.is_valid_plate,
    "plateType": K.plate_type,
    "numberToWords": lambda n, loc: K.number_to_words(n, locale=loc),
    "normalizePersian": lambda t, d: K.normalize_persian(t, digits=d),
    "isLeapJalaliYear": K.is_leap_jalali_year,
    "jalaliMonthLength": K.jalali_month_length,
    "isValidJalaliDate": K.is_valid_jalali_date,
    "toJalali": lambda s: list(K.to_jalali(date(s))),
    "jalaliWeekday": lambda s: K.jalali_weekday(date(s)),
    "toGregorian": lambda y, m, d: iso(K.to_gregorian(y, m, d)),
    "formatJalali": lambda s, style, loc, d: K.format_jalali(date(s), style=style, locale=loc, digits=d),
    "parseJalali": lambda s: (lambda r: iso(r) if r else None)(K.parse_jalali(s)),
}

_ALL = json.loads(Path(VECTORS).read_text(encoding="utf-8"))


def run(fn, args):
    try:
        return ADAPTERS[fn](*args)
    except (ValueError, OverflowError):  # JalaliRangeError و عدد خیلی بزرگ = RangeError در TS
        return {"error": "range"}


def test_every_function_is_covered():
    assert set(_ALL["cases"]) == set(ADAPTERS)


@pytest.mark.parametrize("fn", sorted(_ALL["cases"]))
def test_cases(fn):
    failures = []
    for args, want in _ALL["cases"][fn]:
        got = run(fn, args)
        if got != want:
            failures.append(f"{fn}{tuple(args)!r}: got {got!r}, want {want!r}")
    assert not failures, f"{len(failures)} mismatches:\n" + "\n".join(failures[:20])


def test_every_day_1300_to_1500(vectors):
    """همهٔ روزهای ۱۳۰۰ تا ۱۵۰۰: رفت و برگشت، روزبه‌روز از ۱ فروردین هر سال (جدول سال‌ها از TS)."""
    years = {jy: (leap, date(g)) for jy, leap, g in vectors["jalaliYears"]}
    day = years[1300][1]
    checked = 0
    for jy in range(1300, 1501):
        assert years[jy][1] == day, jy
        for jm in range(1, 13):
            for jd in range(1, K.jalali_month_length(jy, jm) + 1):
                assert K.to_jalali(day) == (jy, jm, jd)
                assert K.to_gregorian(jy, jm, jd) == day
                day += dt.timedelta(days=1)
                checked += 1
    assert checked > 73000


def test_year_table_whole_range(vectors):
    """کبیسه و ۱ فروردین برای همهٔ سال‌های -61 تا 3177، و روز پیش از آن."""
    for jy, leap, g in vectors["jalaliYears"]:
        assert K.is_leap_jalali_year(jy) is leap, jy
        assert iso(K.to_gregorian(jy, 1, 1)) == g, jy
        if jy > -61:
            assert K.to_jalali(date(g) - dt.timedelta(days=1)) == (jy - 1, 12, K.jalali_month_length(jy - 1, 12))


def test_tables_match(vectors):
    d = vectors["data"]
    assert {k: {"name": n, "slug": s} for k, (n, s) in _data.CARD_BINS.items()} == d["cardBins"]
    assert {k: {"name": n, "slug": s} for k, (n, s) in _data.IBAN_BANK_CODES.items()} == d["ibanBankCodes"]
    assert {k: {"name": n, "slug": s} for k, (n, s) in _data.MOBILE_PREFIXES.items()} == d["mobilePrefixes"]
    assert _data.LANDLINE_AREAS == d["landlineAreas"]
    assert K.BANK_NAMES_EN == d["bankNamesEn"]
    assert K.OPERATOR_NAMES_EN == d["operatorNamesEn"]
    assert K.MESSAGES == d["messages"]
    assert list(K.JALALI_MONTHS) == d["jalaliMonths"]
    assert [{"name": n, "capital": c, "areaCode": a} for n, c, a in K.PROVINCES] == d["provinces"]
    assert K.get_bank_by_card("603799").name_en == "Bank Melli"
    assert K.get_mobile_operator("0935").name_en == "Irancell"


def test_upper_special_matches_js(vectors):
    assert _data.UPPER_SPECIAL == vectors["data"]["upperSpecial"]
