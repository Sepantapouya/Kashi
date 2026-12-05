"""کد ملی، شناسهٔ ملی شرکت، کد اقتصادی، شمارهٔ مالیاتی، کد پستی و شناسهٔ صیادی."""
import re
from typing import Optional

from .digits import js_upper, only_digits, to_en_digits


def _group4(digits: str) -> str:
    return " ".join(digits[i:i + 4] for i in range(0, len(digits), 4))


def is_valid_national_id(value: str) -> bool:
    """کد ملی ۱۰ رقمی با رقم کنترل؛ ارقام فارسی و عربی و فاصله/خط تیره پذیرفته می‌شوند."""
    nid = only_digits(value)
    if len(nid) != 10 or nid == nid[0] * 10:
        return False
    check = int(nid[9])
    r = sum(int(nid[i]) * (10 - i) for i in range(9)) % 11
    return check == r if r < 2 else check == 11 - r


_LEGAL_COEF = (29, 27, 23, 19, 17, 29, 27, 23, 19, 17)


def is_valid_legal_id(value: str) -> bool:
    """شناسهٔ ملی اشخاص حقوقی (۱۱ رقم با رقم کنترل)."""
    n = only_digits(value)
    if len(n) != 11 or set(n[3:9]) == {"0"}:
        return False
    d = [int(c) for c in n]
    dec = d[9] + 2
    r = sum((d[i] + dec) * _LEGAL_COEF[i] for i in range(10)) % 11
    return (0 if r == 10 else r) == d[10]


def economic_code_type(value: str) -> Optional[str]:
    """نوع کد اقتصادی از روی طول: "person" (۱۰)، "company" (۱۱)، "legacy" (۱۲) یا None"""
    return {10: "person", 11: "company", 12: "legacy"}.get(len(only_digits(value)))


def is_valid_economic_code(value: str) -> bool:
    """کد اقتصادی: کد ملی، شناسهٔ ملی یا کد ۱۲ رقمی قدیمی (فقط طول)."""
    d = only_digits(value)
    kind = economic_code_type(d)
    if kind == "person":
        return is_valid_national_id(d)
    if kind == "company":
        return is_valid_legal_id(d)
    return kind == "legacy" and set(d) != {"0"}


_NOT_TAX = re.compile("[^0-9A-Z]")


def normalize_tax_id(value: str) -> str:
    """شمارهٔ مالیاتی فاکتور: ارقام لاتین، حروف بزرگ، بدون فاصله و خط تیره."""
    return _NOT_TAX.sub("", js_upper(to_en_digits(value)))


def is_valid_tax_id(value: str) -> bool:
    """شمارهٔ منحصربه‌فرد مالیاتی سامانهٔ مودیان: ۲۲ نویسه از ارقام و حروف لاتین (فقط شکل)."""
    return re.fullmatch("[0-9A-Z]{22}", normalize_tax_id(value)) is not None


_POSTAL = re.compile(r"(?!([0-9])\1{3})[13-9]{4}[1346-9][013-9]{5}")


def is_valid_postal_code(value: str) -> bool:
    """کد پستی ۱۰ رقمی ایران."""
    return _POSTAL.fullmatch(only_digits(value)) is not None


def format_postal_code(value: str) -> str:
    """1193653471 → 11936-53471"""
    d = only_digits(value)[:10]
    return f"{d[:5]}-{d[5:]}" if len(d) > 5 else d


def is_valid_sayad(value: str) -> bool:
    """شناسهٔ صیادی چک: ۱۶ رقم (الگوریتم کنترل آن عمومی نیست)."""
    d = only_digits(value)
    return len(d) == 16 and set(d) != {"0"}


def format_sayad(value: str) -> str:
    return _group4(only_digits(value)[:16])
