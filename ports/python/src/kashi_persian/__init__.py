"""ابزارهای فارسی کاشی برای سرور: همان نتیجهٔ @kashi-ui/persian در فرانت.

همهٔ تابع‌ها با packages/persian/test/vectors.json (ساخته‌شده از کد TypeScript) تست می‌شوند.
"""
from ._data import (
    BANK_NAMES_EN, BILL_SERVICE_NAMES, BILL_SERVICE_NAMES_EN, JALALI_MONTHS, JALALI_MONTHS_EN, MESSAGES,
    OPERATOR_NAMES_EN, PLATE_LETTERS, PROVINCES, WEEKDAYS, WEEKDAYS_EN,
)
from .banking import (
    Bank, format_card_number, format_iban, get_bank_by_card, get_bank_by_iban, iban_digits, is_valid_card_number,
    is_valid_iban,
)
from .bill import BillInfo, bill_service, is_valid_bill_id, is_valid_payment_id, parse_bill
from .digits import format_number, only_digits, to_en_digits, to_fa_digits
from .ids import (
    economic_code_type, format_postal_code, format_sayad, is_valid_economic_code, is_valid_legal_id,
    is_valid_national_id, is_valid_postal_code, is_valid_sayad, is_valid_tax_id, normalize_tax_id,
)
from .jalali import (
    JalaliDate, JalaliRangeError, format_jalali, is_leap_jalali_year, is_valid_jalali_date, jalali_month_length,
    jalali_weekday, parse_jalali, to_gregorian, to_jalali,
)
from .phone import (
    Operator, format_landline, format_mobile, get_landline_province, get_mobile_operator, is_valid_landline,
    is_valid_mobile, normalize_landline, normalize_mobile,
)
from .plate import is_valid_plate, plate_type
from .text import normalize_persian
from .words import number_to_words

__version__ = "0.1.0"

__all__ = [
    "BANK_NAMES_EN", "BILL_SERVICE_NAMES", "BILL_SERVICE_NAMES_EN", "JALALI_MONTHS", "JALALI_MONTHS_EN", "MESSAGES",
    "OPERATOR_NAMES_EN", "PLATE_LETTERS", "PROVINCES", "WEEKDAYS", "WEEKDAYS_EN",
    "Bank", "BillInfo", "JalaliDate", "JalaliRangeError", "Operator",
    "bill_service", "economic_code_type", "format_card_number", "format_iban", "format_jalali", "format_landline",
    "format_mobile", "format_number", "format_postal_code", "format_sayad", "get_bank_by_card", "get_bank_by_iban",
    "get_landline_province", "get_mobile_operator", "iban_digits", "is_leap_jalali_year", "is_valid_bill_id",
    "is_valid_card_number", "is_valid_economic_code", "is_valid_iban", "is_valid_jalali_date", "is_valid_landline",
    "is_valid_legal_id", "is_valid_mobile", "is_valid_national_id", "is_valid_payment_id", "is_valid_plate",
    "is_valid_postal_code", "is_valid_sayad", "is_valid_tax_id", "jalali_month_length", "jalali_weekday",
    "normalize_landline", "normalize_mobile", "normalize_persian", "normalize_tax_id", "number_to_words",
    "only_digits", "parse_bill", "parse_jalali", "plate_type", "to_en_digits", "to_fa_digits", "to_gregorian",
    "to_jalali",
]
