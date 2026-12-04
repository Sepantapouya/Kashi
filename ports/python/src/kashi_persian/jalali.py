"""تاریخ شمسی ↔ میلادی (الگوریتم Borkowski، همان کد کاشی و jalaali-js)."""
import datetime as _dt
import re
from typing import NamedTuple, Optional

from ._data import JALALI_MONTHS, JALALI_MONTHS_EN, WEEKDAYS, WEEKDAYS_EN
from .digits import WS_CLASS, js_trim, to_en_digits, to_fa_digits

MIN_YEAR = -61
MAX_YEAR = 3177

_BREAKS = (-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178)


class JalaliDate(NamedTuple):
    jy: int
    jm: int
    jd: int


class JalaliRangeError(ValueError):
    """سال شمسی خارج از محدودهٔ -61 تا 3177 (RangeError در نسخهٔ TS)."""


def _div(a: int, b: int) -> int:
    q = abs(a) // abs(b)
    return q if (a >= 0) == (b >= 0) else -q


def _mod(a: int, b: int) -> int:
    return a - _div(a, b) * b


def _jal_cal(jy: int):
    gy = jy + 621
    leap_j = -14
    jp = _BREAKS[0]
    jump = 0
    if jy < jp or jy >= _BREAKS[-1]:
        raise JalaliRangeError(f"سال شمسی خارج از محدوده: {jy}")
    for jm in _BREAKS[1:]:
        jump = jm - jp
        if jy < jm:
            break
        leap_j += _div(jump, 33) * 8 + _div(_mod(jump, 33), 4)
        jp = jm
    n = jy - jp
    leap_j += _div(n, 33) * 8 + _div(_mod(n, 33) + 3, 4)
    if _mod(jump, 33) == 4 and jump - n == 4:
        leap_j += 1
    leap_g = _div(gy, 4) - _div((_div(gy, 100) + 1) * 3, 4) - 150
    march = 20 + leap_j - leap_g
    if jump - n < 6:
        n = n - jump + _div(jump + 4, 33) * 33
    leap = _mod(_mod(n + 1, 33) - 1, 4)
    if leap == -1:
        leap = 4
    return leap, gy, march


def _g2d(gy: int, gm: int, gd: int) -> int:
    d = _div((gy + _div(gm - 8, 6) + 100100) * 1461, 4) + _div(153 * _mod(gm + 9, 12) + 2, 5) + gd - 34840408
    return d - _div(_div(gy + 100100 + _div(gm - 8, 6), 100) * 3, 4) + 752


def _d2g(jdn: int):
    j = 4 * jdn + 139361631
    j = j + _div(_div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908
    i = _div(_mod(j, 1461), 4) * 5 + 308
    gd = _div(_mod(i, 153), 5) + 1
    gm = _mod(_div(i, 153), 12) + 1
    gy = _div(j, 1461) - 100100 + _div(8 - gm, 6)
    return gy, gm, gd


def _j2d(jy: int, jm: int, jd: int) -> int:
    _, gy, march = _jal_cal(jy)
    return _g2d(gy, 3, march) + (jm - 1) * 31 - _div(jm, 7) * (jm - 7) + jd - 1


def _d2j(jdn: int) -> JalaliDate:
    gy = _d2g(jdn)[0]
    jy = gy - 621
    leap, _, march = _jal_cal(jy)
    k = jdn - _g2d(gy, 3, march)
    if k >= 0:
        if k <= 185:
            return JalaliDate(jy, 1 + _div(k, 31), _mod(k, 31) + 1)
        k -= 186
    else:
        jy -= 1
        k += 179
        if leap == 1:
            k += 1
    return JalaliDate(jy, 7 + _div(k, 30), _mod(k, 30) + 1)


def is_leap_jalali_year(jy: int) -> bool:
    """آیا سال شمسی کبیسه است؟ بیرون از -61 تا 3177 خطای JalaliRangeError می‌دهد."""
    return _jal_cal(jy)[0] == 0


def jalali_month_length(jy: int, jm: int) -> int:
    """تعداد روزهای یک ماه شمسی."""
    if jm <= 6:
        return 31
    if jm <= 11:
        return 30
    return 30 if is_leap_jalali_year(jy) else 29


def _is_int(v) -> bool:
    return isinstance(v, int) and not isinstance(v, bool)


def is_valid_jalali_date(jy: int, jm: int, jd: int) -> bool:
    """آیا این تاریخ شمسی وجود دارد؟"""
    return (
        _is_int(jy) and _is_int(jm) and _is_int(jd)
        and MIN_YEAR <= jy <= MAX_YEAR and 1 <= jm <= 12 and 1 <= jd <= jalali_month_length(jy, jm)
    )


def to_jalali(date: _dt.date) -> JalaliDate:
    """تاریخ میلادی (date یا datetime، بدون تبدیل منطقهٔ زمانی) → شمسی."""
    return _d2j(_g2d(date.year, date.month, date.day))


def to_gregorian(jy: int, jm: int, jd: int) -> _dt.date:
    """شمسی → datetime.date"""
    return _dt.date(*_d2g(_j2d(jy, jm, jd)))


def jalali_weekday(date: _dt.date) -> int:
    """روز هفته با شروع از شنبه: ۰ = شنبه … ۶ = جمعه"""
    return (date.weekday() + 2) % 7


def format_jalali(date: _dt.date, style: str = "numeric", locale: str = "fa", digits: Optional[str] = None) -> str:
    """style: "numeric" (۱۴۰۳/۰۵/۱۲)، "long" (۱۲ مرداد ۱۴۰۳) یا "full" (جمعه ۱۲ مرداد ۱۴۰۳).

    digits پیش‌فرض: "fa" برای locale="fa" و "latin" برای "en".
    """
    if digits is None:
        digits = "latin" if locale == "en" else "fa"
    jy, jm, jd = to_jalali(date)
    en = locale == "en"
    if style == "numeric":
        out = f"{jy}/{jm:02d}/{jd:02d}"
    else:
        out = f"{jd} {(JALALI_MONTHS_EN if en else JALALI_MONTHS)[jm - 1]} {jy}"
        if style == "full":
            w = jalali_weekday(date)
            out = f"{WEEKDAYS_EN[w]}, {out}" if en else f"{WEEKDAYS[w]} {out}"
    return to_fa_digits(out) if digits == "fa" else out


_SEP = f"{WS_CLASS}*[/\\-.{WS_CLASS[1:-1]}]{WS_CLASS}*"
_PARSE = re.compile(f"([0-9]{{4}}){_SEP}([0-9]{{1,2}}){_SEP}([0-9]{{1,2}})")


def parse_jalali(text: str) -> Optional[_dt.date]:
    """«۱۴۰۳/۵/۱۲»، «1403-05-12» یا «۱۴۰۳ ۰۵ ۱۲» را به date میلادی تبدیل می‌کند؛ نامعتبر → None"""
    m = _PARSE.fullmatch(to_en_digits(js_trim(text)))
    if not m:
        return None
    jy, jm, jd = (int(g) for g in m.groups())
    return to_gregorian(jy, jm, jd) if is_valid_jalali_date(jy, jm, jd) else None
