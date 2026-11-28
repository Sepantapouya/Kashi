# @kashi-ui/svelte

کامپوننت‌های **Svelte 5** کاشی با `bind:value`، روی وب کامپوننت‌های [`@kashi-ui/elements`](https://www.npmjs.com/package/@kashi-ui/elements): فیلدهای فارسی (کد ملی، موبایل، کارت، شبا، مبلغ)، دیت‌پیکر شمسی، فرم نشانی، نقشهٔ ایران، جدول داده، نمودار، منو و پنجره.

```bash
npm i @kashi-ui/svelte @kashi-ui/css
```

```svelte
<script>
  import "@kashi-ui/css";
  import { KashiMobile, KashiDatePicker } from "@kashi-ui/svelte";
  let mobile = $state("");
  let birth = $state("");
</script>

<KashiMobile bind:value={mobile} label="موبایل" name="mobile" required />
<KashiDatePicker bind:value={birth} label="تاریخ تولد" name="birth" />
```

هر تگ `kashi-*` یک کامپوننت با نام PascalCase دارد (`<kashi-date-picker>` ← `KashiDatePicker`). این کامپوننت‌ها از روی فهرست `@kashi-ui/elements/manifest.json` ساخته می‌شوند، پس همیشه با وب کامپوننت‌ها هم‌نسخه و هم‌رفتارند.

مستندات: [kashi.sepantapouya.com/docs/svelte](https://kashi.sepantapouya.com/docs/svelte/) · لایسنس MIT
