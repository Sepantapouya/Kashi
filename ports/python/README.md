# kashi-persian (Python و Django)

ابزارهای فارسی [کاشی](https://github.com/Sepantapouya/Kashi) برای سرور پایتون: کد ملی، شناسهٔ ملی شرکت، کد اقتصادی، شمارهٔ مالیاتی، شماره کارت (Luhn) و تشخیص بانک، شبا (mod 97) و بانک، موبایل و اپراتور، تلفن ثابت، کد پستی، شناسهٔ قبض و پرداخت، شناسهٔ صیادی، پلاک، تاریخ شمسی، ارقام فارسی و عدد به حروف. بدون وابستگی، Python 3.10 به بالا، با type hint.

نتیجهٔ هر تابع **دقیقاً همان نتیجهٔ فرانت کاشی** (`@kashi-ui/persian`) است: تست‌ها با [`vectors.json`](https://github.com/Sepantapouya/Kashi/blob/main/packages/persian/test/vectors.json) اجرا می‌شوند که از خود کد TypeScript ساخته می‌شود.

```bash
pip install kashi-persian
```

```python
import kashi_persian as kp

kp.is_valid_national_id("۰۰۱-۳۵۴۲۴۱-۹")              # True
kp.normalize_mobile("+98 912 345 6789")               # "09123456789"
kp.get_bank_by_iban("IR11 0170 0000 0012 3456 7890 01").name  # "بانک ملی"
kp.parse_jalali("۱۴۰۳/۵/۱۲")                         # datetime.date(2024, 8, 2)
kp.number_to_words(1250000)                           # "یک میلیون و دویست و پنجاه هزار"
```

## Django

`"kashi_persian.django"` را به `INSTALLED_APPS` اضافه کنید (برای ترجمهٔ فارسی پیام‌ها).

```python
from kashi_persian.django import forms as kf, models as km
from kashi_persian.django.validators import validate_national_id

class Customer(models.Model):
    national_id = km.NationalIdField()     # ذخیره: ۱۰ رقم لاتین
    mobile = km.IranMobileField()          # ذخیره: 09123456789
    iban = km.IbanField(blank=True)        # ذخیره: IR + ۲۴ رقم
    birth_date = km.JalaliDateField(null=True)

class SignupForm(forms.Form):
    national_id = kf.NationalIdField()
    birth = kf.JalaliDateField()           # «۱۴۰۳/۵/۱۲» → date(2024, 8, 2)
```

validatorها: `validate_national_id`، `validate_legal_id`، `validate_economic_code`، `validate_tax_id`، `validate_card_number`، `validate_iban`، `validate_iran_mobile`، `validate_landline`، `validate_postal_code`، `validate_bill_id`، `validate_sayad`، `validate_jalali_date`، و `validate_payment_id(bill, payment)` و `validate_plate(...)` برای `Form.clean()`. با Django REST framework هم کار می‌کنند. پیام‌ها همان متن‌های کاشی‌اند (msgid انگلیسی، ترجمهٔ فارسی در `locale/fa`).

## English

Persian/Iranian validators for Python and Django that give exactly the same results as the Kashi front end. Django validators, form fields and model fields with translatable messages (English + Persian).

## توسعه

```bash
pip install -e ".[test]" && pytest
```

`_data.py` ساخته می‌شود: `node ports/build-data.mjs` در ریشهٔ مخزن؛ فایل `.mo` با `python scripts/compile_messages.py`. مستندات: [kashi.sepantapouya.com/docs/server](https://kashi.sepantapouya.com/docs/server/) · لایسنس MIT
