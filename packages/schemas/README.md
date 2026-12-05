# @kashi-ui/schemas

اسکیماهای آمادهٔ **Zod** و **Yup** برای داده‌های ایرانی، از [کاشی](https://github.com/Sepantapouya/Kashi): کد ملی، موبایل، شماره کارت، شبا، کد پستی، تاریخ شمسی، مبلغ، قبض و پلاک، با پیام خطای فارسی (یا انگلیسی) و مقدار یکدست‌شده. منطق اعتبارسنجی از [`@kashi-ui/persian`](https://www.npmjs.com/package/@kashi-ui/persian) می‌آید.

```bash
npm i @kashi-ui/schemas zod   # یا yup
```

```ts
import { z } from "zod";
import { nationalId, iranMobile, iban, jalaliDate, price } from "@kashi-ui/schemas/zod";

const Order = z.object({
  nationalId: nationalId(),
  mobile: iranMobile(),
  iban: iban(),
  birth: jalaliDate(),            // یا jalaliDate({ output: "iso" }) ← "1991-09-22"
  amount: price({ min: 10_000 }),
});

Order.parse({ nationalId: "۰۰۱۳۵۴۲۴۱۹", mobile: "+98 912 345 6789", iban: "ir11 0170 0000 0012 3456 7890 01", birth: "۱۳۷۰/۶/۳۱", amount: "۱٬۲۵۰٬۰۰۰" });
// { nationalId: "0013542419", mobile: "09123456789", iban: "IR110170000000123456789001", birth: Date, amount: 1250000 }
```

```ts
import * as yup from "yup";
import { nationalId, iranMobile, postalCode } from "@kashi-ui/schemas/yup";

const Profile = yup.object({ nationalId: nationalId(), mobile: iranMobile(), postal: postalCode().optional() });
```

## اسکیماها

`nationalId` · `legalId` · `iranMobile` · `landline` · `cardNumber` · `iban` · `postalCode` · `sayad` · `economicCode` · `taxId` · `billId` · `bill` (شناسهٔ قبض + پرداخت) · `jalaliDate` · `time` · `price` · `plate` · `persianText`

- ورودی با ارقام فارسی/عربی، فاصله و خط تیره پذیرفته می‌شود؛ حرف و نشانهٔ بی‌ربط نه.
- خروجی یکدست است: ارقام لاتین، موبایل همیشه `09…`، شبا `IR` + ۲۴ رقم، تاریخ `Date` (یا ISO یا شمسی با `output`)، مبلغ عدد.
- همه به‌طور پیش‌فرض اجباری‌اند. فیلد اختیاری: در Zod `optional(landline())`، در Yup `landline().optional()`.

## پیام‌ها

```ts
import { createSchemas } from "@kashi-ui/schemas/zod";

const en = createSchemas({ locale: "en" });
const custom = createSchemas({ messages: { required: "لازم است", mobile: "شمارهٔ همراه درست نیست." } });
nationalId({ message: "کد ملی را دوباره بررسی کنید.", requiredMessage: "کد ملی لازم است." });
```

## سازگاری

- `@kashi-ui/schemas/zod`: Zod 4 و Zod 3 (از 3.23)
- `@kashi-ui/schemas/yup`: Yup 1
- ESM با تایپ کامل TypeScript؛ `z.infer` و `yup.InferType` نوع خروجی یکدست‌شده را می‌دهند.

راهنمای کامل با نمونهٔ react-hook-form و Formik: https://kashi.sepantapouya.com/docs/schemas/

مجوز MIT
