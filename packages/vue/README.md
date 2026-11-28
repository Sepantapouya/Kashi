# @kashi-ui/vue

کامپوننت‌های **Vue 3** کاشی با `v-model`، روی وب کامپوننت‌های [`@kashi-ui/elements`](https://www.npmjs.com/package/@kashi-ui/elements): فیلدهای فارسی (کد ملی، موبایل، کارت، شبا، مبلغ)، دیت‌پیکر شمسی، فرم نشانی، نقشهٔ ایران، جدول داده، نمودار، منو و پنجره.

```bash
npm i @kashi-ui/vue @kashi-ui/css
```

```vue
<script setup>
import "@kashi-ui/css";
import { ref } from "vue";
import { KashiMobile, KashiDatePicker } from "@kashi-ui/vue";
const mobile = ref("");
const birth = ref("");
</script>

<template>
  <KashiMobile v-model="mobile" label="موبایل" name="mobile" required />
  <KashiDatePicker v-model="birth" label="تاریخ تولد" name="birth" />
</template>
```

هر تگ `kashi-*` یک کامپوننت با نام PascalCase دارد (`<kashi-date-picker>` ← `KashiDatePicker`). این کامپوننت‌ها از روی فهرست `@kashi-ui/elements/manifest.json` ساخته می‌شوند، پس همیشه با وب کامپوننت‌ها هم‌نسخه و هم‌رفتارند.

مستندات: [kashi.sepantapouya.com/docs/vue](https://kashi.sepantapouya.com/docs/vue/) · لایسنس MIT
