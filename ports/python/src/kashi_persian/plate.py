"""پلاک خودرو."""
import re

from ._data import PLATE_LETTERS
from .digits import only_digits

_TYPE_BY_LETTER = {
    "الف": "government", "پ": "police", "ث": "police", "ت": "taxi", "ع": "public", "ک": "agricultural",
    "ش": "army", "ز": "defense", "ف": "defense", "ژ": "disabled",
}


def plate_type(letter: str) -> str:
    """private، taxi، public، agricultural، government، police، army، defense یا disabled"""
    return _TYPE_BY_LETTER.get(letter, "private")


def is_valid_plate(first: str, letter: str, middle: str, region: str) -> bool:
    """پلاک «۱۲ ب ۳۴۵ ایران ۶۷»: first=۱۲، letter=ب، middle=۳۴۵، region=۶۷"""
    return (
        re.fullmatch("[1-9][0-9]", only_digits(first)) is not None
        and re.fullmatch("[1-9][0-9]{2}", only_digits(middle)) is not None
        and re.fullmatch("[1-9][0-9]", only_digits(region)) is not None
        and letter in PLATE_LETTERS
    )
