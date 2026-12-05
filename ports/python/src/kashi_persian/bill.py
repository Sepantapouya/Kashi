"""شناسهٔ قبض و شناسهٔ پرداخت (استاندارد بانک مرکزی)."""
import re
from dataclasses import dataclass
from typing import Optional

from .digits import only_digits

_SERVICES = {"1": "water", "2": "electricity", "3": "gas", "4": "landline", "5": "mobile", "6": "municipality", "8": "tax", "9": "fine"}


@dataclass(frozen=True)
class BillInfo:
    service: str
    amount: int
    """مبلغ به ریال"""
    year: int
    """رقم آخر سال صدور"""
    period: int


def _check_digit(digits: str) -> int:
    total, w = 0, 2
    for c in reversed(digits):
        total += int(c) * w
        w = 2 if w == 7 else w + 1
    r = total % 11
    return 0 if r < 2 else 11 - r


def _clean(value: str) -> str:
    return only_digits(value).lstrip("0")


_BILL = re.compile("[0-9]{6,13}")


def bill_service(bill_id: str) -> Optional[str]:
    """نوع قبض: water، electricity، gas، landline، mobile، municipality، tax، fine؛ نامعتبر → None"""
    d = _clean(bill_id)
    if len(d) < 6 or len(d) > 13:
        return None
    return _SERVICES.get(d[-2])


def is_valid_bill_id(bill_id: str) -> bool:
    d = _clean(bill_id)
    if not _BILL.fullmatch(d) or not bill_service(d):
        return False
    return _check_digit(d[:-1]) == int(d[-1])


def parse_bill(bill_id: str, payment_id: str) -> Optional[BillInfo]:
    """اطلاعات قبض از شناسهٔ قبض و پرداخت؛ اگر یکی نامعتبر یا ناجور باشد None"""
    b, p = _clean(bill_id), _clean(payment_id)
    if not is_valid_bill_id(b) or not _BILL.fullmatch(p):
        return None
    if _check_digit(p[:-2]) != int(p[-2]) or _check_digit(b + p[:-1]) != int(p[-1]):
        return None
    return BillInfo(service=bill_service(b), amount=int(p[:-5] or "0") * 1000, year=int(p[-5]), period=int(p[-4:-2]))


def is_valid_payment_id(bill_id: str, payment_id: str) -> bool:
    """شناسهٔ پرداخت فقط کنار شناسهٔ قبض خودش معتبر است."""
    return parse_bill(bill_id, payment_id) is not None
