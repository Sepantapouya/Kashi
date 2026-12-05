"""model fieldهای Django. مقدار در full_clean() (و ModelForm) اول با منطق کاشی بررسی و بعد یکدست ذخیره می‌شود."""
from django.db import models

from . import forms as F
from . import validators as V


class KashiCharField(models.CharField):
    form_class = F.KashiCharField
    default_max_length = 255

    def __init__(self, *args, **kwargs):
        kwargs.setdefault("max_length", self.default_max_length)
        super().__init__(*args, **kwargs)

    def deconstruct(self):
        name, path, args, kwargs = super().deconstruct()
        if kwargs.get("max_length") == self.default_max_length:
            del kwargs["max_length"]
        return name, path, args, kwargs

    def clean(self, value, model_instance):
        if value not in self.empty_values:
            self.form_class.kashi_validator(value)
            value = self.form_class.normalize(value)
        return super().clean(value, model_instance)

    def formfield(self, **kwargs):
        kwargs.setdefault("form_class", self.form_class)
        field = super().formfield(**kwargs)
        field.max_length = None  # ورودی خام می‌تواند فاصله و خط تیره داشته باشد
        field.validators = [v for v in field.validators if v.__class__.__name__ != "MaxLengthValidator"]
        field.widget.attrs.pop("maxlength", None)
        return field


def _field(name, form_class, max_length, doc):
    return type(name, (KashiCharField,), {"form_class": form_class, "default_max_length": max_length, "__doc__": doc, "__module__": __name__})


NationalIdField = _field("NationalIdField", F.NationalIdField, 10, "کد ملی؛ ذخیره: ۱۰ رقم لاتین")
LegalIdField = _field("LegalIdField", F.LegalIdField, 11, "شناسهٔ ملی شرکت؛ ذخیره: ۱۱ رقم")
EconomicCodeField = _field("EconomicCodeField", F.EconomicCodeField, 12, "کد اقتصادی؛ ذخیره: ۱۰ تا ۱۲ رقم")
TaxIdField = _field("TaxIdField", F.TaxIdField, 22, "شمارهٔ مالیاتی فاکتور؛ ذخیره: ۲۲ نویسهٔ بزرگ")
CardNumberField = _field("CardNumberField", F.CardNumberField, 16, "شماره کارت؛ ذخیره: ۱۶ رقم")
IbanField = _field("IbanField", F.IbanField, 26, "شبا؛ ذخیره: IR + ۲۴ رقم")
IranMobileField = _field("IranMobileField", F.IranMobileField, 11, "موبایل؛ ذخیره: 09xxxxxxxxx")
LandlineField = _field("LandlineField", F.LandlineField, 11, "تلفن ثابت؛ ذخیره: 0xxxxxxxxxx")
PostalCodeField = _field("PostalCodeField", F.PostalCodeField, 10, "کد پستی؛ ذخیره: ۱۰ رقم")
BillIdField = _field("BillIdField", F.BillIdField, 18, "شناسهٔ قبض")
SayadField = _field("SayadField", F.SayadField, 16, "شناسهٔ صیادی چک")


class JalaliDateField(models.DateField):
    """در پایگاه داده date میلادی است؛ در فرم به شکل شمسی نشان داده و خوانده می‌شود."""

    def formfield(self, **kwargs):
        kwargs.setdefault("form_class", F.JalaliDateField)
        return super().formfield(**kwargs)


__all__ = [
    "BillIdField", "CardNumberField", "EconomicCodeField", "IbanField", "IranMobileField", "JalaliDateField",
    "LandlineField", "LegalIdField", "NationalIdField", "PostalCodeField", "SayadField", "TaxIdField",
]
