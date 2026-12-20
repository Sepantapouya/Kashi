---
"@kashi-ui/elements": patch
"@kashi-ui/react": patch
---

رفع باگ‌هایی که آزمون تصادفی روی همهٔ وب‌کامپوننت‌ها در مرورگر پیدا کرد:

- عوض شدن `error`، `hint` یا `label` هنگام تایپ، کاربر را از فیلد بیرون می‌انداخت و در بعضی فیلدها نوشتهٔ نیمه‌کاره را پاک می‌کرد. حالا فوکوس، نشانگر و نوشته می‌ماند.
- ویژگی‌هایی که عنصرها می‌خواندند ولی اعلام نکرده بودند، حالا زنده به‌روز می‌شوند و در Vue، Svelte، VS Code و وردپرس دیده می‌شوند؛ مثل `max` در `kashi-toaster` و `value` در `kashi-address-form`.
- `kashi-signature-pad` پس از نمایش خطا امضا را در فرم نگه می‌دارد.
- پنجره‌ای (`kashi-dialog`، `kashi-drawer`، `kashi-command-palette`، گالری) که هنگام باز بودن در صفحه جابه‌جا شود، دوباره درست باز می‌شود.
- نمودار خطی با سری کوتاه‌تر از برچسب‌ها (ماه‌های نیامده) مختصات `NaN` نمی‌سازد؛ در React هم درست شد.
- دادهٔ ناقص یا نادرست در `kashi-event-calendar`، `kashi-menubar`، `kashi-toolbar`، `kashi-invoice`، `kashi-toc`، `kashi-infinite-scroll` و نمودارها کل عنصر را از کار نمی‌اندازد.
- React: `AppointmentPicker`، `BusinessHours`، `Calendar`، `EventCalendar`، `Gantt`، `MonthPicker`، `NotificationList` و `Scheduler` در سایت ایستا یا SSR، وقتی ساعت سرور و مرورگر فرق داشت، خطای hydration می‌دادند یا «امروز» را روی روز اشتباه نشان می‌دادند. حالا بعد از hydrate با ساعت مرورگر ساخته می‌شوند.
