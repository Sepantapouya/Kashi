from django.db import models

from kashi_persian.django import models as kashi


class Customer(models.Model):
    national_id = kashi.NationalIdField()
    mobile = kashi.IranMobileField()
    iban = kashi.IbanField(blank=True)
    postal_code = kashi.PostalCodeField(blank=True)
    birth_date = kashi.JalaliDateField(null=True, blank=True)

    class Meta:
        app_label = "testapp"
