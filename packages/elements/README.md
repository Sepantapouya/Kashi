# @kashi-ui/elements

وب کامپوننت‌های [کاشی](https://kashi.sepantapouya.com)، دیزاین‌سیستم فارسی و راست‌به‌چپ؛ برای HTML ساده، وردپرس، Vue، Svelte، Angular و هر فریم‌ورک دیگری. بدون وابستگی به React و بدون Shadow DOM، تا تم و CSS شما مستقیم اعمال شود.

```html
<html lang="fa" dir="rtl">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@kashi-ui/css/dist/kashi.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@kashi-ui/elements/dist/cdn/kashi-elements.js"></script>

<form action="/checkout" method="post">
  <kashi-national-id name="national_id" required></kashi-national-id>
  <kashi-mobile name="mobile"></kashi-mobile>
  <kashi-date-picker label="تاریخ تحویل" name="delivery" holidays></kashi-date-picker>
  <button class="k-btn k-btn--primary">ثبت سفارش</button>
</form>
```

یا با npm:

```bash
npm i @kashi-ui/elements @kashi-ui/css
```

```js
import "@kashi-ui/css";
import "@kashi-ui/elements";
```

## زبان انگلیسی

```ts
import { setLocale } from "@kashi-ui/elements";
setLocale("en"); // عنصرهای داخل HTML هم انگلیسی می‌شوند
```

راهنما: https://kashi.sepantapouya.com/docs/i18n/

## عنصرها

- **فیلدهای فارسی:** `kashi-national-id`، `kashi-legal-id`، `kashi-mobile`، `kashi-landline`، `kashi-card-number`، `kashi-iban`، `kashi-postal-code`، `kashi-price`، `kashi-sayad`، `kashi-economic-code`، `kashi-tax-id`، `kashi-bill-id`، `kashi-payment-id`
- **فیلد متنی و اطلاعیه:** `kashi-input` (پاک کردن، نمایش رمز، شمارنده)، `kashi-textarea`، `kashi-banner` (با دکمهٔ بستن)
- **فیلدهای دیگر:** `kashi-time-input`، `kashi-plate-input`، `kashi-persian-textarea`، `kashi-keyboard-fix`، `kashi-password-strength`، `kashi-inline-edit`، `kashi-mention-input`، `kashi-emoji-picker`
- **انتخاب:** `kashi-date-picker`، `kashi-calendar`، `kashi-time-picker`، `kashi-time-clock`، `kashi-date-range-picker`، `kashi-month-picker`، `kashi-appointment-picker`، `kashi-otp`، `kashi-combobox`، `kashi-multi-select`، `kashi-province-select`، `kashi-city-select`، `kashi-tag-input`، `kashi-chip-group`، `kashi-number-input`، `kashi-slider`، `kashi-rating`، `kashi-color-picker`، `kashi-file-upload`، `kashi-price-range`، `kashi-swatch-group`، `kashi-search-suggest`، `kashi-cascader`، `kashi-tree-select`، `kashi-transfer-list`، `kashi-filter-builder`، `kashi-date-time-picker`، `kashi-date-wheel-picker`، `kashi-time-wheel-picker`، `kashi-wheel-picker`
- **نشانی و نقشه:** `kashi-address-form`، `kashi-iran-map`
- **دستیار هوش مصنوعی:** `kashi-reasoning`، `kashi-sources`، `kashi-citation`، `kashi-tool-call`، `kashi-approval-card`، `kashi-message-feedback`
- **فروشگاه و معرفی:** `kashi-product-card`، `kashi-pricing-card`، `kashi-testimonial`، `kashi-announcement-bar`، `kashi-site-footer`
- **داده و نمودار:** `kashi-data-table` (با گروه‌بندی)، `kashi-pivot-table`، `kashi-data-import` (ورود از اکسل)، `kashi-org-chart`، `kashi-pagination`، `kashi-bar-chart`، `kashi-line-chart`، `kashi-pie-chart`، `kashi-bar-list`، `kashi-proportion-bar`، `kashi-sparkline`، `kashi-activity-heatmap`
- **نمایش:** `kashi-money`، `kashi-date`، `kashi-relative-time`، `kashi-countdown`
- **تعاملی:** `kashi-dialog`، `kashi-tabs`، `kashi-tooltip`، `kashi-dropdown-menu`، `kashi-popover`، `kashi-context-menu`، `kashi-command-palette`، `kashi-toaster` (و تابع `toast()`)، `kashi-copy-button`، `kashi-hover-card`، `kashi-toolbar`، `kashi-menubar`
- **چیدمان:** `kashi-carousel`، `kashi-tree-view`، `kashi-description-list`، `kashi-tour`، `kashi-splitter`، `kashi-side-nav`، `kashi-navbar`، `kashi-breadcrumb`، `kashi-accordion`، `kashi-card`، `kashi-divider`، `kashi-drawer`، `kashi-bottom-sheet`، `kashi-toc`، `kashi-navigation-bar`، `kashi-list`، `kashi-list-item`
- **دکمه و انتخاب:** `kashi-button`، `kashi-button-group`، `kashi-segmented-control`، `kashi-checkbox`، `kashi-switch`، `kashi-radio-group`، `kashi-select`، `kashi-toggle`، `kashi-toggle-group`، `kashi-split-button`، `kashi-fab`، `kashi-fab-menu`، `kashi-link`، `kashi-info-label`
- **وضعیت و بازخورد:** `kashi-alert`، `kashi-badge`، `kashi-avatar`، `kashi-avatar-group`، `kashi-skeleton`، `kashi-empty-state`، `kashi-progress`، `kashi-meter`، `kashi-stepper`، `kashi-timeline`، `kashi-stat-card`، `kashi-notification-center`، `kashi-notification-list`، `kashi-result`، `kashi-gauge`، `kashi-activity-rings`، `kashi-persona`
- **گفتگو و هوش مصنوعی:** `kashi-chat`، `kashi-chat-message`، `kashi-typing-indicator`، `kashi-chat-composer`، `kashi-streaming-text`، `kashi-code-block`
- **کار و محتوا:** `kashi-sortable`، `kashi-kanban`، `kashi-scheduler`، `kashi-gantt`، `kashi-signature-pad`، `kashi-image-cropper`، `kashi-virtual-list`، `kashi-infinite-scroll`، `kashi-gallery`، `kashi-qr-code`، `kashi-rich-text`، `kashi-form` (اعتبارسنجی با `data-rules`)، `kashi-barcode`، `kashi-barcode-scanner`، `kashi-audio-player`، `kashi-audio-recorder`، `kashi-event-calendar`، `kashi-diff-viewer`، `kashi-json-viewer`
- **نمایش‌های فارسی:** `kashi-bank-card`، `kashi-receipt`، `kashi-date-tile`، `kashi-business-hours`، `kashi-invoice`

فایل CDN فقط بخش‌هایی را دانلود می‌کند که تگشان در صفحه هست.

هر فیلد با `name` مقدار خام را با ارقام انگلیسی در فرم ارسال می‌کند، مقدار نامعتبر جلوی ارسال فرم را می‌گیرد و با هر تغییر رویداد `kashi-change` می‌فرستد.

راهنمای کامل، نمونه‌های زنده و تنظیم Vue و Angular: [kashi.sepantapouya.com/docs/web-components](https://kashi.sepantapouya.com/docs/web-components/)

MIT
