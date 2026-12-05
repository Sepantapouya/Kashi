"""ارقام فارسی، عربی و لاتین."""
import re
from typing import Union

from ._data import UPPER_SPECIAL

_FA = "۰۱۲۳۴۵۶۷۸۹"
_AR = "٠١٢٣٤٥٦٧٨٩"
_TO_EN = {ord(c): str(i) for i, c in enumerate(_FA)}
_TO_EN.update({ord(c): str(i) for i, c in enumerate(_AR)})
_TO_FA = {ord(str(i)): c for i, c in enumerate(_FA)}

# همان فاصله‌هایی که \s و trim() در جاوااسکریپت می‌شناسند (str.strip پایتون چند نویسهٔ دیگر هم دارد)
JS_WHITESPACE = "\t\n\v\f\r \U000000a0\U00001680\U00002000\U00002001\U00002002\U00002003\U00002004\U00002005\U00002006\U00002007\U00002008\U00002009\U0000200a\U00002028\U00002029\U0000202f\U0000205f\U00003000\U0000feff"
WS_CLASS = "[" + re.escape(JS_WHITESPACE) + "]"
_NON_ASCII_DIGIT = re.compile(r"[^0-9]")


def js_trim(value: str) -> str:
    return value.strip(JS_WHITESPACE)


def js_upper(value: str) -> str:
    """مثل toUpperCase در JS، برای نویسه‌هایی که به حرف یا رقم لاتین می‌رسند (ß → SS، ı → I)."""
    return "".join(UPPER_SPECIAL.get(c, c.upper() if "a" <= c <= "z" else c) for c in value)


def to_fa_digits(value: Union[str, int]) -> str:
    """ارقام لاتین را فارسی می‌کند: 1403 → ۱۴۰۳"""
    return str(value).translate(_TO_FA)


def to_en_digits(value: str) -> str:
    """ارقام فارسی و عربی را لاتین می‌کند: ۱۴۰۳ → 1403"""
    return value.translate(_TO_EN)


def only_digits(value: str) -> str:
    """فقط ارقام (فارسی، عربی یا لاتین) را نگه می‌دارد و لاتین برمی‌گرداند."""
    return _NON_ASCII_DIGIT.sub("", to_en_digits(value))


def format_number(value: Union[int, str], digits: str = "fa") -> str:
    """عدد صحیح با جداکنندهٔ هزارگان: 1250000 → ۱٬۲۵۰٬۰۰۰ (با digits="latin" → 1,250,000)"""
    if isinstance(value, bool) or not isinstance(value, (int, str)):
        raise TypeError("format_number accepts int or str")
    n = value if isinstance(value, int) else int(only_digits(value) or "0")
    out = f"{n:,}"
    return to_fa_digits(out).replace(",", "٬") if digits == "fa" else out
