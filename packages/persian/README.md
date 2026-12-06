# @kashi-ui/persian

ابزارهای فارسی [کاشی](https://github.com/Sepantapouya/Kashi): تاریخ شمسی، ارقام فارسی، اعتبارسنجی کد ملی و شماره کارت. بدون وابستگی، برای مرورگر، Node.js و هر فریم‌ورکی.

```bash
npm i @kashi-ui/persian
```

```ts
import { formatJalali, parseJalali, toISODate, isValidNationalId, getBankByCard, toEnDigits, isValidPostalCode, formatPlate, parseTime } from "@kashi-ui/persian";

formatJalali(new Date(2024, 7, 2), { style: "full" }); // "جمعه ۱۲ مرداد ۱۴۰۳"
parseJalali("۱۴۰۳/۵/۱۲");                            // Date
toISODate(date);                                      // "2024-08-02" (بدون خطای منطقهٔ زمانی)
isValidNationalId("۰۰۱۳۵۴۲۴۱۹");                      // true
getBankByCard("610433")?.name;                        // "بانک ملت"
toEnDigits("۰۹۱۲");                                   // "0912"
isValidPostalCode("۱۱۹۳۶-۵۳۴۷۱");                     // true
formatPlate({ first: "12", letter: "ب", middle: "345", region: "67" }); // "۱۲ ب ۳۴۵ ایران ۶۷"
parseTime("۹۳۰");                                     // { hours: 9, minutes: 30 }
```

تبدیل تاریخ برای همهٔ روزهای سال‌های ۱۳۰۰ تا ۱۵۰۰ با تقویم persian کتابخانهٔ ICU تست شده است.

برای ابزارهای لینت و ویرایشگر، همان منطقی که [`@kashi-ui/eslint-plugin`](https://www.npmjs.com/package/@kashi-ui/eslint-plugin) و [`@kashi-ui/stylelint-plugin`](https://www.npmjs.com/package/@kashi-ui/stylelint-plugin) استفاده می‌کنند:

```js
lintPersianText("كتاب ها");        // [{ type: "arabic-char", … }, { type: "missing-zwnj", replacement: "‌", … }]
logicalProperty("margin-left");     // "margin-inline-end" (در پروژهٔ راست‌به‌چپ)
logicalTailwindClass("ml-4");       // "me-4"
findBidiControls(source);           // نویسه‌های نامرئی کنترل جهت
```

مستندات کامل: [kashi.sepantapouya.com](https://kashi.sepantapouya.com/docs/persian/utilities/) · کد: [GitHub](https://github.com/Sepantapouya/Kashi) · لایسنس MIT
