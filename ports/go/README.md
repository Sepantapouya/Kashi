# Kashi Persian برای Go

ابزارهای فارسی [کاشی](https://github.com/Sepantapouya/Kashi) برای سرور Go: کد ملی، شناسهٔ ملی شرکت، کد اقتصادی، شمارهٔ مالیاتی، شماره کارت (Luhn) و تشخیص بانک، شبا (mod 97) و بانک، موبایل و اپراتور، تلفن ثابت، کد پستی، شناسهٔ قبض و پرداخت، شناسهٔ صیادی، پلاک، تاریخ شمسی، ارقام فارسی و عدد به حروف. بدون وابستگی، Go 1.21 به بالا.

نتیجهٔ هر تابع **دقیقاً همان نتیجهٔ فرانت کاشی** (`@kashi-ui/persian`) است: تست‌ها با [`vectors.json`](../../packages/persian/test/vectors.json) اجرا می‌شوند که از خود کد TypeScript ساخته می‌شود.

```bash
go get github.com/Sepantapouya/Kashi/ports/go
```

```go
import "github.com/Sepantapouya/Kashi/ports/go/persian"

persian.IsValidNationalID("۰۰۱-۳۵۴۲۴۱-۹")    // true
persian.NormalizeMobile("+98 912 345 6789")   // "09123456789"
bank, ok := persian.BankByIBAN("IR11 0170 0000 0012 3456 7890 01") // بانک ملی، true
t, ok := persian.ParseJalali("۱۴۰۳/۵/۱۲")     // 2024-08-02 00:00 UTC
s, _ := persian.FormatJalali(t, persian.FormatOptions{Style: "full"}) // "جمعه ۱۲ مرداد ۱۴۰۳"
w, _ := persian.NumberToWords(1250000, "fa")  // "یک میلیون و دویست و پنجاه هزار"
```

پیام‌های خطای کاشی هم هست: `persian.Messages["fa"]["nationalId"]`.

## English

Persian/Iranian validators for Go that give exactly the same results as the Kashi front end. No dependencies.

## توسعه

```bash
go test ./...
```

`persian/data.go` ساخته می‌شود: `node ports/build-data.mjs` در ریشهٔ مخزن. نسخه‌ها با تگ `ports/go/vX.Y.Z` منتشر می‌شوند. مستندات: [kashi.sepantapouya.com/docs/server](https://kashi.sepantapouya.com/docs/server/) · لایسنس MIT
