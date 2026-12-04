import datetime as dt
import json
from pathlib import Path

import pytest
from django import forms
from django.core.exceptions import ValidationError
from django.utils import translation

import kashi_persian as K
from kashi_persian.django import forms as kf
from kashi_persian.django import validators as kv
from conftest import VECTORS
from testapp.models import Customer

_V = json.loads(Path(VECTORS).read_text(encoding="utf-8"))

VALIDATORS = {
    "isValidNationalId": kv.validate_national_id,
    "isValidLegalId": kv.validate_legal_id,
    "isValidEconomicCode": kv.validate_economic_code,
    "isValidTaxId": kv.validate_tax_id,
    "isValidCardNumber": kv.validate_card_number,
    "isValidIban": kv.validate_iban,
    "isValidMobile": kv.validate_iran_mobile,
    "isValidLandline": kv.validate_landline,
    "isValidPostalCode": kv.validate_postal_code,
    "isValidBillId": kv.validate_bill_id,
    "isValidSayad": kv.validate_sayad,
}


def passes(validator, value):
    try:
        validator(value)
        return True
    except ValidationError:
        return False


@pytest.mark.parametrize("fn", sorted(VALIDATORS))
def test_validators_agree_with_ts(fn):
    v = VALIDATORS[fn]
    bad = [args[0] for args, want in _V["cases"][fn] if passes(v, args[0]) != want]
    assert not bad, bad[:10]


def test_jalali_date_validator():
    for (text,), want in _V["cases"]["parseJalali"]:
        assert passes(kv.validate_jalali_date, text) == (want is not None), text


@pytest.mark.parametrize("lang", ["fa", "en"])
def test_messages_are_kashi_messages(lang):
    """پیام‌ها همان متن‌های کاشی‌اند: انگلیسی از msgid و فارسی از locale/fa (فایل .mo)."""
    with translation.override(lang):
        got = {k: str(m) for k, m in kv.MESSAGES.items()}
    assert got == _V["data"]["messages"][lang]


def test_mo_is_fresh():
    import subprocess, sys
    script = Path(__file__).resolve().parents[1] / "scripts/compile_messages.py"
    assert subprocess.run([sys.executable, str(script), "--check"]).returncode == 0


def test_error_code_and_custom_message():
    with pytest.raises(ValidationError) as e:
        kv.validate_national_id("0013542418")
    assert e.value.code == "invalid_national_id"
    custom = kv.NationalIdValidator(message="کد ملی را درست وارد کنید")
    with pytest.raises(ValidationError) as e:
        custom("123")
    assert e.value.messages == ["کد ملی را درست وارد کنید"]
    assert kv.NationalIdValidator() == kv.validate_national_id
    assert custom.deconstruct()[0] == "kashi_persian.django.validators.NationalIdValidator"


class SignupForm(forms.Form):
    national_id = kf.NationalIdField()
    mobile = kf.IranMobileField()
    iban = kf.IbanField(required=False)
    tax_id = kf.TaxIdField(required=False)
    birth = kf.JalaliDateField(required=False)
    bill_id = kf.BillIdField(required=False)
    payment_id = forms.CharField(required=False)

    def clean(self):
        data = super().clean()
        if data.get("bill_id") and data.get("payment_id"):
            kv.validate_payment_id(data["bill_id"], data["payment_id"])
        return data


def bill_pair():
    for (b, p), info in _V["cases"]["parseBill"]:
        if info:
            return b, p


def test_form_normalizes_after_validating():
    b, p = bill_pair()
    f = SignupForm({
        "national_id": "۰۰۱-۳۵۴۲۴۱-۹", "mobile": "+98 912 345 6789", "iban": "ir06 2960 0000 0010 0324 2000 01",
        "tax_id": "a1b2-c3d4-e5f6-g7h8-i9j0-kl", "birth": "۱۴۰۳/۵/۱۲", "bill_id": b, "payment_id": p,
    })
    assert f.is_valid(), f.errors
    assert f.cleaned_data["national_id"] == "0013542419"
    assert f.cleaned_data["mobile"] == "09123456789"
    assert f.cleaned_data["iban"] == "IR062960000000100324200001"
    assert f.cleaned_data["tax_id"] == "A1B2C3D4E5F6G7H8I9J0KL"
    assert f.cleaned_data["birth"] == dt.date(2024, 8, 2)


def test_form_errors_in_persian():
    b, p = bill_pair()
    with translation.override("fa"):
        f = SignupForm({"national_id": "0013542418", "mobile": "0912345678", "iban": "XX062960000000100324200001",
                        "birth": "1404/12/30", "bill_id": b, "payment_id": p[:-1] + str((int(p[-1]) + 1) % 10)})
        assert not f.is_valid()
        errors = {k: [str(m) for m in v] for k, v in f.errors.items()}
    fa = _V["data"]["messages"]["fa"]
    assert errors["national_id"] == [fa["nationalId"]]
    assert errors["mobile"] == [fa["mobile"]]
    assert errors["iban"] == [fa["iban"]]
    assert errors["birth"] == [fa["jalaliDate"]]
    assert errors["__all__"] == [fa["paymentId"]]


def test_jalali_date_field_renders_jalali():
    f = kf.JalaliDateField(digits="latin")
    assert f.prepare_value(dt.date(2024, 8, 2)) == "1403/05/12"
    assert kf.JalaliDateField().prepare_value(dt.date(2024, 8, 2)) == "۱۴۰۳/۰۵/۱۲"


@pytest.mark.django_db
def test_model_fields_clean_and_save():
    c = Customer(national_id=" 0013542419 ", mobile="00989123456789", iban="IR06-2960-0000-0010-0324-2000-01",
                 postal_code="۱۱۹۳۶-۵۳۴۷۱", birth_date=dt.date(2024, 8, 2))
    c.full_clean()
    c.save()
    c.refresh_from_db()
    assert (c.national_id, c.mobile, c.iban, c.postal_code) == ("0013542419", "09123456789", "IR062960000000100324200001", "1193653471")

    bad = Customer(national_id="1111111111", mobile="09123456789")
    with pytest.raises(ValidationError) as e:
        bad.full_clean()
    assert list(e.value.message_dict) == ["national_id"]


def test_model_formfield_accepts_spaced_input():
    from django.forms import modelform_factory
    Form = modelform_factory(Customer, fields=["national_id", "mobile", "birth_date"])
    f = Form({"national_id": "001 354 241 9", "mobile": "+98 912 345 6789", "birth_date": "1403/05/12"})
    assert f.is_valid(), f.errors
    assert f.cleaned_data["mobile"] == "09123456789"
    assert f.cleaned_data["birth_date"] == dt.date(2024, 8, 2)
    assert "maxlength" not in str(f["national_id"])


def test_migration_deconstruct():
    field = Customer._meta.get_field("national_id")
    name, path, args, kwargs = field.deconstruct()
    assert path == "kashi_persian.django.models.NationalIdField" and "max_length" not in kwargs
