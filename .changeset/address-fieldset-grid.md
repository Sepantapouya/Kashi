---
"@kashi-ui/css": patch
"@kashi-ui/react": patch
"@kashi-ui/elements": patch
---

فرم نشانی با نقشه: در کروم گاهی فیلدهای استان و شهر با اندازهٔ صفر جا می‌افتادند (فرم ۱۶۲ پیکسل کوتاه‌تر). علت grid دوستونه روی خود `<fieldset>` بود؛ چیدمان حالا روی `div.k-address__body` داخل آن است و ظاهر فرم هیچ تغییری نکرده. HTML قدیمی بدون `k-address__body` هم مثل قبل کار می‌کند.

AddressForm with a map: Chrome sometimes laid out the province and city fields at zero size. The two-column grid now lives on an inner `div.k-address__body` instead of the `<fieldset>`; the form looks exactly the same.
