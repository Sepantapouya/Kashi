"""شماره کارت (Luhn) و شبا (mod 97) با تشخیص بانک."""
import re
from dataclasses import dataclass
from typing import Optional

from ._data import BANK_NAMES_EN, CARD_BINS, IBAN_BANK_CODES
from .digits import WS_CLASS, js_upper, only_digits, to_en_digits
from .ids import _group4


@dataclass(frozen=True)
class Bank:
    name: str
    """نام فارسی"""
    slug: str
    """شناسهٔ لاتین، مثل "melli" (همان نام فایل لوگو در @kashi-ui/bank-logos)"""

    @property
    def name_en(self) -> str:
        return BANK_NAMES_EN.get(self.slug, self.name)


def _luhn(digits: str) -> bool:
    total = 0
    for i, c in enumerate(reversed(digits)):
        d = int(c)
        if i % 2 == 1:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0


def is_valid_card_number(value: str) -> bool:
    """شماره کارت ۱۶ رقمی با الگوریتم Luhn."""
    n = only_digits(value)
    # ۱۶ رقم تکراری (۰۰۰۰ ۰۰۰۰ ...) از Luhn رد می‌شود ولی کارت واقعی نیست
    return len(n) == 16 and len(set(n)) > 1 and _luhn(n)


def get_bank_by_card(value: str) -> Optional[Bank]:
    """بانک از روی شش رقم اول کارت؛ ناشناخته → None"""
    n = only_digits(value)
    hit = CARD_BINS.get(n[:6]) if len(n) >= 6 else None
    return Bank(*hit) if hit else None


def format_card_number(value: str) -> str:
    """6037991234567890 → 6037 9912 3456 7890"""
    return _group4(only_digits(value)[:16])


def iban_digits(value: str) -> str:
    """۲۴ رقم شبا بدون IR."""
    return only_digits(value)[:24]


# نویسه‌های نامرئی همراه شبای کپی‌شده از صفحهٔ فارسی یا پیام‌رسان می‌آیند
_IBAN_STRIP = re.compile(f"[{WS_CLASS[1:-1]}\u061c\u200b-\u200f\u202a-\u202e\u2066-\u2069-]")


def is_valid_iban(value: str) -> bool:
    """شبا (IBAN ایران): IR + ۲۴ رقم با رقم‌های کنترل ISO 13616. «IR» اختیاری است."""
    raw = _IBAN_STRIP.sub("", js_upper(to_en_digits(value)))
    digits = raw[2:] if raw.startswith("IR") else raw
    if re.fullmatch("[0-9]{24}", digits) is None:
        return False
    return int(digits[2:] + "1827" + digits[:2]) % 97 == 1


def get_bank_by_iban(value: str) -> Optional[Bank]:
    """بانک از روی کد سه‌رقمی شبا؛ ناشناخته → None"""
    d = iban_digits(value)
    hit = IBAN_BANK_CODES.get(d[2:5]) if len(d) >= 5 else None
    return Bank(*hit) if hit else None


def format_iban(value: str) -> str:
    """IR06 0170 0000 …"""
    d = iban_digits(value)
    return _group4("IR" + d) if d else ""
