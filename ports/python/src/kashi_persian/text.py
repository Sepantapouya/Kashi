"""یکدست‌سازی متن فارسی."""
import re
from typing import Optional

from .digits import js_trim, to_en_digits, to_fa_digits

_STEPS = [
    (re.compile("[يى]"), "ی"),  # ي ى ← ی
    (re.compile("ك"), "ک"),  # ك ← ک
    (re.compile("ة"), "ه"),  # ة ← ه
    (re.compile("[\U0000064b-\U0000065f\U00000670]"), ""),  # اعراب
    (re.compile("\U00000640"), ""),  # کشیده
    (re.compile("\U0000200c{2,}"), "\U0000200c"),
    (re.compile(" *\U0000200c *"), "\U0000200c"),
    (re.compile("[ \t]{2,}"), " "),
]


def normalize_persian(text: str, digits: Optional[str] = None) -> str:
    """«ي/ى» و «ك» عربی، «ة»، اعراب، کشیده و فاصله‌های تکراری را یکدست می‌کند.

    digits: None (بدون تغییر)، "fa" یا "latin".
    """
    out = text
    for pattern, repl in _STEPS:
        out = pattern.sub(repl, out)
    out = js_trim(out)
    if digits == "fa":
        out = to_fa_digits(to_en_digits(out))
    elif digits == "latin":
        out = to_en_digits(out)
    return out
