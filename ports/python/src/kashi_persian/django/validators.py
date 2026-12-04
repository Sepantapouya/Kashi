"""validatorهای Django؛ همان منطق و همان متن خطای کاشی (فرانت) را دارند.

پیام‌ها با gettext_lazy ترجمه می‌شوند: msgid انگلیسی و ترجمهٔ فارسی در locale/fa.
با Django REST framework هم کار می‌کنند (serializers.CharField(validators=[...])).
"""
from typing import Callable

from django.core.exceptions import ValidationError
from django.utils.deconstruct import deconstructible
from django.utils.translation import gettext_lazy as _

import kashi_persian as K

# متن‌ها دقیقاً همان MESSAGES["en"] در کاشی هستند (تست: tests/test_django.py)
MESSAGES = {
    "nationalId": _("Invalid national ID."),
    "legalId": _("Invalid company ID."),
    "economicCode": _("Invalid economic code; enter a national ID, company ID or the old 12-digit code."),
    "taxId": _("An invoice tax ID has 22 Latin letters and digits."),
    "card": _("Invalid card number."),
    "iban": _("Invalid IBAN."),
    "mobile": _("Invalid mobile number."),
    "landline": _("Invalid phone number."),
    "postal": _("Invalid postal code."),
    "billId": _("Invalid bill ID; read it from the bill again."),
    "paymentId": _("This payment ID doesn't match the bill ID."),
    "sayad": _("A Sayad ID has 16 digits."),
    "plate": _("Invalid license plate."),
    "jalaliDate": _("Invalid date; enter it like 1403/05/12."),
}


@deconstructible
class KashiValidator:
    """پایهٔ همهٔ validatorها: مقدار را به str تبدیل و با تابع کاشی بررسی می‌کند."""

    key = ""
    code = "invalid"
    check: Callable[[str], bool] = staticmethod(lambda value: True)

    def __init__(self, message=None, code=None):
        if message is not None:
            self.message = message
        if code is not None:
            self.code = code

    @property
    def message(self):
        return self.__dict__.get("message", MESSAGES[self.key])

    @message.setter
    def message(self, value):
        self.__dict__["message"] = value

    def __call__(self, value):
        if not self.check(str(value)):
            raise ValidationError(self.message, code=self.code, params={"value": value})

    def __eq__(self, other):
        return (
            type(self) is type(other)
            and self.__dict__.get("message") == other.__dict__.get("message")
            and self.code == other.code
        )


class NationalIdValidator(KashiValidator):
    key, code, check = "nationalId", "invalid_national_id", staticmethod(K.is_valid_national_id)


class LegalIdValidator(KashiValidator):
    key, code, check = "legalId", "invalid_legal_id", staticmethod(K.is_valid_legal_id)


class EconomicCodeValidator(KashiValidator):
    key, code, check = "economicCode", "invalid_economic_code", staticmethod(K.is_valid_economic_code)


class TaxIdValidator(KashiValidator):
    key, code, check = "taxId", "invalid_tax_id", staticmethod(K.is_valid_tax_id)


class CardNumberValidator(KashiValidator):
    key, code, check = "card", "invalid_card_number", staticmethod(K.is_valid_card_number)


class IbanValidator(KashiValidator):
    key, code, check = "iban", "invalid_iban", staticmethod(K.is_valid_iban)


class IranMobileValidator(KashiValidator):
    key, code, check = "mobile", "invalid_mobile", staticmethod(K.is_valid_mobile)


class LandlineValidator(KashiValidator):
    key, code, check = "landline", "invalid_landline", staticmethod(K.is_valid_landline)


class PostalCodeValidator(KashiValidator):
    key, code, check = "postal", "invalid_postal_code", staticmethod(K.is_valid_postal_code)


class BillIdValidator(KashiValidator):
    key, code, check = "billId", "invalid_bill_id", staticmethod(K.is_valid_bill_id)


class SayadValidator(KashiValidator):
    key, code, check = "sayad", "invalid_sayad", staticmethod(K.is_valid_sayad)


class JalaliDateValidator(KashiValidator):
    """برای رشتهٔ تاریخ شمسی مثل «۱۴۰۳/۰۵/۱۲» (برای ذخیره، JalaliDateField را ببینید)."""

    key, code, check = "jalaliDate", "invalid_jalali_date", staticmethod(lambda v: K.parse_jalali(v) is not None)


def validate_payment_id(bill_id: str, payment_id: str) -> None:
    """شناسهٔ پرداخت فقط کنار شناسهٔ قبض خودش معتبر است؛ در Form.clean() صدا بزنید."""
    if not K.is_valid_payment_id(str(bill_id), str(payment_id)):
        raise ValidationError(MESSAGES["paymentId"], code="invalid_payment_id")


def validate_plate(first: str, letter: str, middle: str, region: str) -> None:
    if not K.is_valid_plate(first, letter, middle, region):
        raise ValidationError(MESSAGES["plate"], code="invalid_plate")


validate_national_id = NationalIdValidator()
validate_legal_id = LegalIdValidator()
validate_economic_code = EconomicCodeValidator()
validate_tax_id = TaxIdValidator()
validate_card_number = CardNumberValidator()
validate_iban = IbanValidator()
validate_iran_mobile = IranMobileValidator()
validate_landline = LandlineValidator()
validate_postal_code = PostalCodeValidator()
validate_bill_id = BillIdValidator()
validate_sayad = SayadValidator()
validate_jalali_date = JalaliDateValidator()
