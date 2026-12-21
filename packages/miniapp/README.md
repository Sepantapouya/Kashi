# @kashi-ui/miniapp

کیت مینی‌اپ تلگرام و بله برای [کاشی](https://kashi.sepantapouya.com): تم و حالت تیرهٔ پیام‌رسان روی توکن‌های کاشی، فاصلهٔ امن، دکمهٔ اصلی و بازگشت، لرزش، و اعتبارسنجی `initData` در سرور. یک کد برای هر دو پیام‌رسان، و همان صفحه در مرورگر معمولی هم کار می‌کند.

```bash
npm i @kashi-ui/miniapp @kashi-ui/css
```

```tsx
import "@kashi-ui/css";
import "@kashi-ui/miniapp/style.css";
import { MainButton, useMiniApp } from "@kashi-ui/miniapp/react";

const app = useMiniApp();
<main className="k-miniapp">
  <h1>سلام {app?.user?.first_name}</h1>
  <MainButton onClick={pay}>پرداخت</MainButton>
</main>
```

```ts
// سرور
import { validateInitData } from "@kashi-ui/miniapp/server";
const { user } = await validateInitData(initData, process.env.BOT_TOKEN!);
```

راهنمای کامل: https://kashi.sepantapouya.com/docs/miniapp/ · نمونهٔ زنده: https://kashi.sepantapouya.com/demo/miniapp/
