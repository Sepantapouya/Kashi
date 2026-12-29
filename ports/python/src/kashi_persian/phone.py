"""موبایل و تلفن ثابت."""
import re
from dataclasses import dataclass
from typing import Optional

from ._data import LANDLINE_AREAS, MOBILE_PREFIXES, OPERATOR_NAMES_EN
from .digits import only_digits


@dataclass(frozen=True)
class Operator:
    name: str
    slug: str
    """"mci"، "irancell" یا "rightel" """

    @property
    def name_en(self) -> str:
        return OPERATOR_NAMES_EN[self.slug]


def _parts(d: str, *cuts: int) -> str:
    bounds = (0,) + cuts
    return " ".join(p for p in (d[a:b] for a, b in zip(bounds, bounds[1:])) if p)


def normalize_mobile(value: str) -> str:
    """+98912…، 0098912…، 98912… و 912… → 0912…؛ اگر ساختار درست نباشد، همان ارقام برمی‌گردد."""
    d = only_digits(value)
    if d.startswith("0098"):
        d = d[4:] if d[4:5] == "0" else "0" + d[4:]
    elif d.startswith("980") and len(d) >= 12:  # +98 0912…
        d = d[2:]
    elif d.startswith("98") and len(d) == 12:
        d = "0" + d[2:]
    elif d.startswith("9") and len(d) == 10:
        d = "0" + d
    return d


def is_valid_mobile(value: str) -> bool:
    """موبایل ایران: ۱۱ رقم که با ۰۹ شروع می‌شود."""
    return re.fullmatch("09[0-9]{9}", normalize_mobile(value)) is not None


def get_mobile_operator(value: str) -> Optional[Operator]:
    d = normalize_mobile(value)
    hit = MOBILE_PREFIXES.get(d[2:4]) if len(d) >= 4 and d.startswith("09") else None
    return Operator(*hit) if hit else None


def format_mobile(value: str) -> str:
    """0912 345 6789"""
    return _parts(normalize_mobile(value)[:11], 4, 7, 11)


def normalize_landline(value: str) -> str:
    """+98 21…، 0098… و 21… → 021…"""
    d = only_digits(value)
    if d.startswith("0098"):
        d = d[4:] if d[4:5] == "0" else "0" + d[4:]
    elif d.startswith("980") and len(d) >= 12:  # +98 0912…
        d = d[2:]
    elif d.startswith("98") and len(d) == 12:
        d = "0" + d[2:]
    elif d[:1] in ("1", "2", "3", "4", "5", "6", "7", "8") and len(d) == 10:
        d = "0" + d
    return d


def get_landline_province(value: str) -> Optional[str]:
    """نام استان از روی پیش‌شماره؛ ناشناخته → None"""
    d = normalize_landline(value)
    return LANDLINE_AREAS.get(d[1:3]) if len(d) >= 3 and d[0] == "0" else None


def is_valid_landline(value: str) -> bool:
    """تلفن ثابت: ۱۱ رقم، پیش‌شمارهٔ معتبر استان و شمارهٔ ۸ رقمی که با ۰ یا ۱ شروع نمی‌شود."""
    d = normalize_landline(value)
    return re.fullmatch("0[0-9]{2}[2-9][0-9]{7}", d) is not None and get_landline_province(d) is not None


def format_landline(value: str) -> str:
    """021 8877 6655"""
    return _parts(normalize_landline(value)[:11], 3, 7, 11)
