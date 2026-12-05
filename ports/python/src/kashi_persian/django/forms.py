"""form fieldهای Django. ورودی خام (ارقام فارسی، فاصله، ‎+98…) با منطق کاشی بررسی و بعد یکدست می‌شود:
کد ملی → ۱۰ رقم لاتین، موبایل → 09xxxxxxxxx، شبا → IR + ۲۴ رقم، شمارهٔ مالیاتی → حروف بزرگ.
"""
import datetime as dt

from django import forms
from django.core.exceptions import ValidationError

import kashi_persian as K

from . import validators as V


class KashiCharField(forms.CharField):
    kashi_validator: V.KashiValidator = V.KashiValidator()

    @staticmethod
    def normalize(value: str) -> str:
        return value

    def clean(self, value):
        value = self.to_python(value)
        if value not in self.empty_values:
            self.kashi_validator(value)  # روی همان چیزی که کاربر وارد کرده، مثل فرانت
            value = self.normalize(value)
        self.validate(value)
        self.run_validators(value)
        return value


class NationalIdField(KashiCharField):
    kashi_validator, normalize = V.validate_national_id, staticmethod(K.only_digits)


class LegalIdField(KashiCharField):
    kashi_validator, normalize = V.validate_legal_id, staticmethod(K.only_digits)


class EconomicCodeField(KashiCharField):
    kashi_validator, normalize = V.validate_economic_code, staticmethod(K.only_digits)


class TaxIdField(KashiCharField):
    kashi_validator, normalize = V.validate_tax_id, staticmethod(K.normalize_tax_id)


class CardNumberField(KashiCharField):
    kashi_validator, normalize = V.validate_card_number, staticmethod(K.only_digits)


class IbanField(KashiCharField):
    kashi_validator, normalize = V.validate_iban, staticmethod(lambda v: "IR" + K.iban_digits(v))


class IranMobileField(KashiCharField):
    kashi_validator, normalize = V.validate_iran_mobile, staticmethod(K.normalize_mobile)


class LandlineField(KashiCharField):
    kashi_validator, normalize = V.validate_landline, staticmethod(K.normalize_landline)


class PostalCodeField(KashiCharField):
    kashi_validator, normalize = V.validate_postal_code, staticmethod(K.only_digits)


class BillIdField(KashiCharField):
    kashi_validator, normalize = V.validate_bill_id, staticmethod(K.only_digits)


class SayadField(KashiCharField):
    kashi_validator, normalize = V.validate_sayad, staticmethod(K.only_digits)


class JalaliDateField(forms.Field):
    """تاریخ شمسی را از کاربر می‌گیرد («۱۴۰۳/۰۵/۱۲»، «1403-5-12») و datetime.date میلادی برمی‌گرداند."""

    default_error_messages = {"invalid": V.MESSAGES["jalaliDate"]}

    def __init__(self, *, digits: str = "fa", **kwargs):
        self.digits = digits
        super().__init__(**kwargs)

    def prepare_value(self, value):
        if isinstance(value, dt.date):
            return K.format_jalali(value, digits=self.digits)
        return value

    def to_python(self, value):
        if value in self.empty_values:
            return None
        if isinstance(value, dt.datetime):
            return value.date()
        if isinstance(value, dt.date):
            return value
        parsed = K.parse_jalali(str(value))
        if parsed is None:
            raise ValidationError(self.error_messages["invalid"], code="invalid_jalali_date")
        return parsed
