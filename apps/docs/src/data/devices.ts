// هر کامپوننت بیشتر به کار کدام اندازهٔ صفحه می‌آید و کجای آن می‌نشیند. انتخاب ماست و دستی نوشته می‌شود؛
// DeviceFit.astro آن را بالای صفحهٔ کامپوننت می‌کشد و همان متن به llms.txt و سرور MCP هم می‌رسد (docs-to-md.mjs).
// صفحهٔ کامپوننت تازه بدون این داده، بیلد را نگه می‌دارد (devicesOf).
// این فایل را Node هم مستقیم می‌خواند (type stripping)، پس import ندارد.

/** ۲ بهترین جا، ۱ خوب کار می‌کند، ۰ پیشنهاد نمی‌شود */
export type Fit = 0 | 1 | 2;
/** جای کامپوننت در صفحه */
export type Zone =
  | "text" | "control" | "field" | "pair" | "bar" | "list" | "card" | "cards" | "panel" | "full" | "table"
  | "top" | "bottom" | "sheet" | "modal" | "start" | "end" | "corner" | "toast" | "menu" | "split" | "columns" | "center" | "calendar";
export type Device = "phone" | "tablet" | "desktop";
export const DEVICES: Record<Device, string> = { phone: "گوشی", tablet: "تبلت", desktop: "دسکتاپ" };
export const FIT: Record<Fit, string> = { 2: "بهترین جا", 1: "خوب کار می‌کند", 0: "پیشنهاد نمی‌شود" };

/** [گوشی، تبلت، دسکتاپ، چرا] — هر دستگاه «امتیاز جا» */
type Row = [`${Fit} ${Zone}`, `${Fit} ${Zone}`, `${Fit} ${Zone}`, string];

const LIST: Record<string, Row> = {
  // دکمه‌ها و کارها
  "/docs/components/button/": ["2 control", "2 control", "2 control", "در گوشی با block تمام‌عرض می‌شود تا شست راحت به آن برسد."],
  "/docs/components/button-group/": ["1 control", "2 control", "2 control", "در گوشی سه دکمهٔ کوتاه جا می‌شود؛ بیشتر از آن را در منو بگذارید."],
  "/docs/components/split-button/": ["1 control", "2 control", "2 control", "کار اصلی و حالت‌هایش کنار هم؛ در گوشی یک دکمهٔ تمام‌عرض و یک برگهٔ پایین ساده‌تر است."],
  "/docs/components/fab/": ["2 corner", "2 corner", "1 corner", "گوشهٔ پایین در دسترس شست است؛ در دسکتاپ همان کار را در نوار بالای صفحه بگذارید."],
  "/docs/components/copy-button/": ["2 control", "2 control", "2 control", "در گوشی بیشترین سود را دارد، چون انتخاب متن با انگشت سخت است."],
  "/docs/components/link/": ["2 text", "2 text", "2 text", "داخل متن همیشه زیرخط دارد، پس بدون hover هم در گوشی پیداست."],
  "/docs/components/toggle-group/": ["1 bar", "2 bar", "2 bar", "برای ابزارهای پراستفاده؛ در گوشی پنج دکمه یا کمتر."],
  "/docs/components/segmented-control/": ["2 bar", "2 bar", "2 bar", "دو تا چهار گزینه، در گوشی تمام‌عرض."],
  "/docs/components/toolbar/": ["1 top", "2 top", "2 top", "با overflow=\"menu\" ابزارهایی که در گوشی جا نمی‌شوند پشت «بیشتر» می‌روند."],
  "/docs/components/chips/": ["2 bar", "2 bar", "2 bar", "در گوشی یک ردیف افقی می‌شود و با انگشت اسکرول می‌خورد."],
  // فیلدها
  "/docs/components/input/": ["2 field", "2 field", "2 field", "کیبورد مناسب هر داده در گوشی خودش باز می‌شود."],
  "/docs/components/number-input/": ["2 field", "2 field", "2 field", "دکمه‌های کم و زیاد در گوشی از کیبورد سریع‌ترند."],
  "/docs/components/tag-input/": ["1 field", "2 field", "2 field", "با کیبورد واقعی سریع‌تر است؛ در گوشی پیشنهاد هم نشان دهید."],
  "/docs/components/select/": ["2 field", "2 field", "2 menu", "در گوشی فهرست از پایین صفحه باز می‌شود."],
  "/docs/components/combobox/": ["2 field", "2 field", "2 menu", "برای فهرست‌های بلند؛ تایپ دو سه حرف در هر اندازه‌ای بس است."],
  "/docs/components/multi-select/": ["1 field", "2 field", "2 menu", "در گوشی چند تگ زود فیلد را بلند می‌کند."],
  "/docs/components/cascader/": ["1 field", "2 columns", "2 columns", "ستون‌ها در تبلت و دسکتاپ کنار هم دیده می‌شوند و در گوشی یکی‌یکی."],
  "/docs/components/tree-select/": ["1 field", "2 menu", "2 menu", "درخت بیش از سه سطح در گوشی باریک می‌شود."],
  "/docs/components/search-suggest/": ["2 top", "2 top", "2 top", "بالای صفحه، همیشه در دسترس."],
  "/docs/components/mention-input/": ["2 field", "2 field", "2 menu", "پیشنهادها بالای کیبورد گوشی هم دیده می‌شوند."],
  "/docs/components/emoji-picker/": ["1 sheet", "2 menu", "2 menu", "کیبورد گوشی خودش اموجی دارد؛ برای واکنش سریع به پیام خوب است."],
  "/docs/components/color-picker/": ["1 sheet", "2 menu", "2 menu", "انتخاب دقیق رنگ با ماوس راحت‌تر است؛ در گوشی رنگ‌های آماده بگذارید."],
  "/docs/components/swatch-group/": ["2 bar", "2 bar", "2 bar", "برای رنگ کالا در فروشگاه، در هر اندازه‌ای."],
  "/docs/components/date-time-picker/": ["1 sheet", "2 menu", "2 menu", "در گوشی چرخ انتخاب همین کار را با یک دست می‌کند."],
  "/docs/components/wheel-picker/": ["2 sheet", "2 sheet", "1 menu", "برای چرخاندن با شست ساخته شده؛ در دسکتاپ تقویم و فیلد سریع‌ترند."],
  "/docs/components/file-upload/": ["1 card", "2 card", "2 card", "کشیدن و رها کردن فایل مال دسکتاپ است؛ در گوشی دوربین و گالری باز می‌شود."],
  "/docs/components/signature-pad/": ["2 card", "2 card", "1 card", "امضا با انگشت یا قلم طبیعی است و با ماوس سخت."],
  "/docs/components/inline-edit/": ["1 text", "2 text", "2 text", "ویرایش بدون باز کردن فرم؛ در گوشی یک صفحهٔ ویرایش جدا روشن‌تر است."],
  "/docs/components/password-strength/": ["2 field", "2 field", "2 field", "زیر فیلد رمز، در هر اندازه‌ای."],
  "/docs/components/checkbox/": ["2 list", "2 field", "2 field", "کل ردیف هدف لمس است، نه فقط مربع."],
  "/docs/components/radio/": ["2 list", "2 field", "2 field", "با layout=\"cards\" در گوشی هدف‌های بزرگ می‌سازد."],
  "/docs/components/switch/": ["2 list", "2 list", "2 list", "جای همیشگی‌اش انتهای ردیف تنظیمات است."],
  "/docs/components/slider/": ["1 field", "2 field", "2 field", "برای مقدار تقریبی؛ در گوشی عدد دقیق را هم قابل تایپ کنید."],
  "/docs/components/rating/": ["2 control", "2 control", "2 control", "پنج ستاره در هر اندازه‌ای جا می‌شود و با لمس راحت است."],
  "/docs/components/info-label/": ["2 field", "2 field", "2 field", "با لمس باز می‌شود؛ جایگزین راهنمایی که فقط با hover دیده می‌شد."],
  "/docs/components/form/": ["2 full", "2 modal", "2 modal", "در گوشی یک ستون؛ در صفحهٔ بزرگ هم پهنایش را محدود کنید."],
  // پیمایش
  "/docs/components/navigation-bar/": ["2 bottom", "1 bottom", "0 bottom", "پایین گوشی زیر شست است؛ در تبلت و دسکتاپ سایدبار یا نوار بالا بگذارید."],
  "/docs/components/navbar/": ["1 top", "2 top", "2 top", "در گوشی پیوندها پشت دکمهٔ منو می‌روند."],
  "/docs/components/side-nav/": ["0 start", "1 start", "2 start", "ستون کناری جا می‌خواهد؛ در گوشی داخل کشو بگذارید یا نوار پایین."],
  "/docs/components/tabs/": ["2 top", "2 top", "2 top", "در گوشی اسکرول می‌شود یا زبانه‌های آخر در «بیشتر» می‌آیند."],
  "/docs/components/breadcrumb/": ["1 top", "2 top", "2 top", "در گوشی مسیر بلند جمع می‌شود؛ یک دکمهٔ «برگشت» هم کافی است."],
  "/docs/components/pagination/": ["1 bottom", "2 bottom", "2 bottom", "در گوشی حالت compact یا بارگذاری پیوسته."],
  "/docs/components/stepper/": ["1 top", "2 top", "2 top", "در گوشی عمودی بچینید."],
  "/docs/components/table-of-contents/": ["0 start", "1 start", "2 start", "کنار متن بلند می‌ایستد؛ در گوشی جایی برایش نیست."],
  "/docs/components/tree-view/": ["1 list", "2 start", "2 start", "برای فایل‌ها و دسته‌ها در ستون کناری."],
  "/docs/components/command-palette/": ["0 modal", "1 modal", "2 modal", "با ⌘K باز می‌شود؛ بی کیبورد کاربردی ندارد."],
  // لایه‌ها
  "/docs/components/dialog/": ["1 modal", "2 modal", "2 modal", "در گوشی برای تأیید کوتاه؛ محتوای بلند را در برگهٔ پایین بگذارید."],
  "/docs/components/drawer/": ["1 end", "2 end", "2 end", "جزئیات کنار فهرست می‌ماند؛ در گوشی تقریباً کل صفحه را می‌گیرد."],
  "/docs/components/bottom-sheet/": ["2 sheet", "1 sheet", "0 sheet", "با کشیدن بسته می‌شود و دکمه‌هایش زیر شست است؛ در دسکتاپ دیالوگ یا پاپ‌اور."],
  "/docs/components/popover/": ["1 menu", "2 menu", "2 menu", "محتوای کوتاه کنار دکمه؛ در گوشی داخل صفحه می‌ماند ولی برگهٔ پایین جادارتر است."],
  "/docs/components/hover-card/": ["0 menu", "0 menu", "2 menu", "با بردن ماوس باز می‌شود؛ در صفحهٔ لمسی hover نیست، پس فقط چیز اضافه نشان دهد."],
  "/docs/components/tooltip/": ["0 menu", "0 menu", "2 menu", "با hover و فوکوس؛ در گوشی به‌جایش برچسب با توضیح."],
  "/docs/components/dropdown-menu/": ["2 menu", "2 menu", "2 menu", "زیرمنو در گوشی روی منوی پدر می‌نشیند؛ کوتاه نگهش دارید."],
  "/docs/components/context-menu/": ["1 menu", "1 menu", "2 menu", "راست‌کلیک در دسکتاپ و نگه داشتن انگشت در گوشی؛ راه دیگری هم برای همان کارها بگذارید."],
  "/docs/components/tour/": ["1 menu", "2 menu", "2 menu", "در گوشی سه قدم یا کمتر."],
  "/docs/components/toast/": ["2 toast", "2 toast", "2 toast", "در گوشی تمام‌عرض و پایین صفحه."],
  "/docs/components/alert/": ["2 card", "2 card", "2 card", "همان جایی که مشکل هست، در هر اندازه‌ای."],
  "/docs/components/banner/": ["2 top", "2 top", "2 top", "بالای کل صفحه؛ در گوشی یک جمله بس است."],
  "/docs/components/notifications/": ["2 full", "2 end", "2 menu", "در گوشی یک صفحهٔ کامل و در دسکتاپ پنجره‌ای کنار زنگوله."],
  // نمایش داده
  "/docs/components/list/": ["2 full", "2 start", "1 panel", "تنظیمات و گفت‌وگوها در گوشی؛ در دسکتاپ برای دادهٔ چندستونه جدول بگذارید."],
  "/docs/components/table/": ["1 table", "2 table", "2 table", "مقایسهٔ ردیف‌ها پهنا می‌خواهد؛ در گوشی با cards هر ردیف یک کارت می‌شود."],
  "/docs/components/pivot-table/": ["1 table", "2 table", "2 table", "گزارش پهن است؛ در گوشی ستون نام می‌ماند و بقیه با اسکرول دیده می‌شود."],
  "/docs/components/data-import/": ["1 full", "2 full", "2 panel", "فایل اکسل معمولاً روی کامپیوتر است؛ در گوشی هم کار می‌کند ولی درست کردن خطاها جا می‌خواهد."],
  "/docs/components/org-chart/": ["2 list", "2 full", "2 full", "در گوشی فهرست تودرتو و در جای پهن شاخه‌های کنار هم."],
  "/docs/components/barcode/": ["2 card", "2 center", "2 center", "روی برچسب و رسید چاپ می‌شود؛ روی صفحهٔ گوشی هم خوانده می‌شود."],
  "/docs/components/barcode-scanner/": ["2 full", "2 center", "1 modal", "دوربین پشت گوشی بهترین است؛ وب‌کم لپ‌تاپ روی بارکد کوچک سخت فوکوس می‌کند."],
  "/docs/components/reasoning/": ["2 list", "2 list", "2 list", "داخل پیام دستیار؛ پس از پایان یک خط می‌شود."],
  "/docs/components/sources/": ["2 list", "2 list", "2 list", "در گوشی کارت‌ها دو ستون می‌شوند."],
  "/docs/components/tool-call/": ["2 list", "2 list", "2 list", "جزئیات فنی بسته می‌ماند تا در گوشی جا نگیرد."],
  "/docs/components/approval-card/": ["2 card", "2 card", "2 card", "در گوشی دکمه‌ها زیر هم و تمام‌عرض می‌شوند."],
  "/docs/components/message-feedback/": ["2 list", "2 list", "2 list", "زیر هر پاسخ؛ فرم دلیل همان‌جا باز می‌شود."],
  "/docs/components/product-card/": ["2 card", "2 card", "2 card", "در گوشی یک ستون؛ برای دو ستون پهنای کمینه را کم کنید."],
  "/docs/components/pricing-card/": ["1 card", "2 card", "2 card", "در گوشی زیر هم؛ طرح پیشنهادی را اول بگذارید."],
  "/docs/components/testimonial/": ["2 card", "2 card", "2 card", "در گوشی یک ستون یا داخل کاروسل."],
  "/docs/components/announcement-bar/": ["1 top", "2 top", "2 top", "در گوشی یک جملهٔ کوتاه؛ متن بلند چند خط می‌شود."],
  "/docs/components/site-footer/": ["2 bottom", "2 bottom", "2 bottom", "ستون‌ها در گوشی دوتایی و زیر هم می‌آیند."],
  "/docs/components/audio-player/": ["2 list", "2 list", "2 list", "در پیام‌ها، پادکست و پروندهٔ مشتری."],
  "/docs/components/audio-recorder/": ["2 bottom", "2 panel", "1 panel", "حرف زدن با گوشی از نوشتن راحت‌تر است؛ همهٔ کامپیوترها میکروفن ندارند."],
  "/docs/components/description-list/": ["2 panel", "2 panel", "2 panel", "در گوشی خودش یک‌ستونه می‌شود."],
  "/docs/components/card/": ["2 list", "2 cards", "2 cards", "در گوشی زیر هم و در دسکتاپ کنار هم."],
  "/docs/components/stat-card/": ["2 list", "2 cards", "2 cards", "چهار کارت کنار هم در دسکتاپ، دو تا در تبلت."],
  "/docs/components/persona/": ["2 list", "2 list", "2 table", "در ردیف فهرست، جدول و سرصفحهٔ پروفایل."],
  "/docs/components/avatar/": ["2 list", "2 list", "2 list", "از ۲۴ پیکسل کنار متن تا بزرگ در پروفایل."],
  "/docs/components/badge/": ["2 text", "2 text", "2 text", "کوچک و بدون کار؛ هر جا که وضعیت مهم است."],
  "/docs/components/divider/": ["2 text", "2 text", "2 text", "کلید میان‌بر فقط جایی که کیبورد هست معنا دارد."],
  "/docs/components/accordion/": ["2 list", "2 panel", "2 panel", "در گوشی صفحهٔ بلند را کوتاه می‌کند."],
  "/docs/components/timeline/": ["2 list", "2 panel", "2 panel", "پیگیری سفارش در گوشی، تاریخچه در پنل."],
  "/docs/components/carousel/": ["2 card", "2 cards", "1 cards", "کشیدن با انگشت طبیعی است؛ در دسکتاپ شبکه همه را یک‌جا نشان می‌دهد."],
  "/docs/components/gallery/": ["2 cards", "2 cards", "2 cards", "بزرگ‌نمایی در گوشی با دو انگشت."],
  "/docs/components/progress/": ["2 text", "2 text", "2 text", "حلقه در جای کم و نوار در جای پهن."],
  "/docs/components/meter/": ["2 text", "2 text", "2 text", "سهم مصرف‌شده در یک نگاه."],
  "/docs/components/gauge/": ["2 card", "2 cards", "2 cards", "یک عدد مهم در کارت؛ در داشبورد دسکتاپ چند تا کنار هم."],
  "/docs/components/activity-rings/": ["2 card", "2 cards", "1 cards", "هدف‌های روزانه در اپ گوشی؛ در داشبورد دسکتاپ نمودار دقیق‌تر است."],
  "/docs/components/charts/": ["1 card", "2 cards", "2 cards", "در گوشی نقطه‌های کمتر و یک سری داده."],
  "/docs/components/skeleton/": ["2 full", "2 full", "2 full", "شکل همان محتوایی که می‌آید."],
  "/docs/components/empty-state/": ["2 center", "2 center", "2 center", "وسط همان جایی که داده باید باشد."],
  "/docs/components/result/": ["2 full", "2 center", "2 center", "پایان پرداخت یا ثبت‌نام."],
  "/docs/components/qr-code/": ["1 center", "2 center", "2 modal", "روی صفحهٔ بزرگ نشان دهید تا با گوشی اسکن شود."],
  "/docs/components/virtual-list/": ["2 full", "2 full", "2 full", "هزاران ردیف بدون کندی؛ در گوشی ضعیف بیشتر به چشم می‌آید."],
  "/docs/components/infinite-scroll/": ["2 full", "2 full", "1 full", "برای گشتن با انگشت؛ در دسکتاپ صفحه‌بندی رسیدن به پانویس را آسان‌تر می‌کند."],
  "/docs/components/splitter/": ["0 split", "1 split", "2 split", "دو پنل کنار هم پهنا می‌خواهد؛ در گوشی تب بگذارید."],
  // ابزار کار
  "/docs/components/chat/": ["2 full", "2 full", "2 end", "در گوشی کل صفحه و در دسکتاپ پنلی کنار کار."],
  "/docs/components/chat-composer/": ["2 bottom", "2 bottom", "2 bottom", "بالای کیبورد گوشی می‌ماند."],
  "/docs/components/streaming-text/": ["2 text", "2 text", "2 text", "پاسخ هوش مصنوعی، کلمه‌به‌کلمه."],
  "/docs/components/code-block/": ["1 panel", "2 panel", "2 panel", "در گوشی خط بلند افقی اسکرول می‌شود."],
  "/docs/components/diff-viewer/": ["0 split", "1 split", "2 split", "دو نسخهٔ کنار هم؛ در گوشی حالت unified."],
  "/docs/components/json-viewer/": ["1 panel", "2 panel", "2 panel", "ابزار توسعه‌دهنده است و بیشتر در دسکتاپ باز می‌شود."],
  "/docs/components/sortable/": ["1 list", "2 list", "2 list", "با کشیدن یا دکمه‌های جابه‌جایی؛ در گوشی فهرست کوتاه."],
  "/docs/components/kanban/": ["1 card", "2 columns", "2 columns", "چند ستون کنار هم؛ در گوشی یک ستون دیده می‌شود و بقیه با کشیدن می‌آیند."],
  "/docs/components/scheduler/": ["1 calendar", "2 calendar", "2 calendar", "نمای هفته پهنا می‌خواهد؛ در گوشی نمای روز."],
  "/docs/components/event-calendar/": ["1 calendar", "2 calendar", "2 calendar", "نام رویدادها در خانهٔ ماه جا می‌خواهد."],
  "/docs/components/gantt/": ["0 calendar", "1 calendar", "2 calendar", "زمان افقی و کارها عمودی؛ هرچه پهن‌تر بهتر."],
  "/docs/components/image-cropper/": ["2 full", "2 modal", "2 modal", "در گوشی با دو انگشت و در دسکتاپ با چرخ ماوس."],
  "/docs/components/rich-text/": ["1 full", "2 panel", "2 panel", "نوشتن طولانی کیبورد واقعی می‌خواهد؛ در گوشی ابزارهای کمتر."],
  "/docs/components/transfer-list/": ["0 columns", "2 columns", "2 columns", "دو فهرست کنار هم؛ در گوشی انتخاب چندتایی."],
  "/docs/components/filter-builder/": ["0 panel", "1 panel", "2 panel", "شرط‌های تودرتو برای گزارش‌گیری در دسکتاپ؛ در گوشی چند چیپس آماده."],
  // فارسی
  "/docs/persian/input/": ["2 field", "2 field", "2 field", "کد ملی، کارت و موبایل با کیبورد عددی گوشی باز می‌شوند."],
  "/docs/persian/otp/": ["2 center", "2 modal", "2 modal", "کد پیامک در گوشی خودکار پر می‌شود."],
  "/docs/persian/date-picker/": ["1 sheet", "2 menu", "2 menu", "تقویم ماهانه با دیدن روز هفته؛ تاریخ تولد را در گوشی با چرخ انتخاب بگیرید."],
  "/docs/persian/time-picker/": ["2 sheet", "2 menu", "2 menu", "عقربه با انگشت می‌چرخد و با کیبورد هم نوشته می‌شود."],
  "/docs/persian/date-range/": ["1 full", "2 menu", "2 menu", "دو ماه کنار هم در دسکتاپ و یک ماه در گوشی."],
  "/docs/persian/month-picker/": ["2 sheet", "2 menu", "2 menu", "دوازده خانهٔ بزرگ، مناسب لمس."],
  "/docs/persian/countdown/": ["2 card", "2 card", "2 card", "ارسال دوبارهٔ کد یا پایان حراج."],
  "/docs/persian/activity-heatmap/": ["1 card", "2 panel", "2 panel", "یک سال روز پهنا می‌خواهد؛ در گوشی سه ماه آخر."],
  "/docs/persian/province/": ["2 field", "2 field", "2 field", "با تایپ سریع پیدا می‌شود."],
  "/docs/persian/iran-map/": ["1 card", "2 panel", "2 panel", "استان‌های کوچک در گوشی سخت لمس می‌شوند؛ فهرست استان را هم بگذارید."],
  "/docs/persian/address/": ["2 full", "2 modal", "2 modal", "کد پستی استان و شهر را پر می‌کند و تایپ در گوشی کم می‌شود."],
  "/docs/persian/appointment/": ["2 full", "2 panel", "2 panel", "روزها با کشیدن و ساعت‌ها دکمه‌های بزرگ."],
  "/docs/persian/business-hours/": ["1 list", "2 panel", "2 panel", "تنظیمش در پنل دسکتاپ راحت‌تر است و نمایشش در گوشی."],
  "/docs/persian/text-fix/": ["1 field", "2 field", "2 field", "برای نوشته‌های بلند در پنل محتوا."],
  "/docs/persian/money/": ["2 text", "2 text", "2 table", "در جدول ارقام زیر هم تراز می‌شوند."],
  "/docs/persian/price-range/": ["1 sheet", "2 start", "2 start", "ستون فیلتر فروشگاه؛ در گوشی داخل برگهٔ پایین."],
  "/docs/persian/bank-card/": ["2 card", "2 cards", "2 cards", "هم‌اندازهٔ کارت واقعی در اپ گوشی."],
  "/docs/persian/invoice/": ["1 full", "2 full", "2 full", "اندازهٔ کاغذ A4 و آمادهٔ چاپ؛ در گوشی خلاصه‌اش را نشان دهید."],
  "/docs/persian/receipt/": ["2 full", "2 center", "2 center", "در گوشی ذخیره یا فرستاده می‌شود."],
  "/docs/persian/date-tile/": ["2 list", "2 cards", "2 cards", "کنار رویداد یا نوبت."],
  "/docs/persian/bank-logos/": ["2 text", "2 text", "2 text", "کنار شمارهٔ کارت، از ۱۶ پیکسل."],
};

export interface DeviceFit { device: Device; name: string; fit: Fit; zone: Zone }
const KEYS: Device[] = ["phone", "tablet", "desktop"];

/** جمله‌ای که از امتیازها درمی‌آید، مثل «بیشتر برای گوشی و تبلت» */
const HEADLINE: Record<string, string> = {
  "phone,tablet,desktop": "برای همهٔ اندازه‌ها",
  "phone,tablet": "بیشتر برای گوشی و تبلت",
  "tablet,desktop": "بیشتر برای تبلت و دسکتاپ",
  phone: "بیشتر برای گوشی",
  tablet: "بیشتر برای تبلت",
  desktop: "بیشتر برای دسکتاپ",
};

export function devicesOf(href: string): { headline: string; note: string; devices: DeviceFit[] } | undefined {
  const key = /\/docs\/(?:components|persian)\/[\w-]+\//.exec(href)?.[0];
  // صفحهٔ ابزارها تابع دارد، نه کامپوننت
  if (!key || key.endsWith("/utilities/")) return undefined;
  // در نسخهٔ انگلیسی، i18n/generate.mjs پیوندهای این فایل (و کلیدهای LIST) را به /en/… برمی‌گرداند
  const row = LIST[key] ?? LIST[`/en${key}`];
  if (!row) throw new Error(`devices: ${key} has no device fit; add it to src/data/devices.ts`);
  const devices = KEYS.map((device, i) => {
    const [fit, zone] = row[i].split(" ");
    return { device, name: DEVICES[device], fit: Number(fit) as Fit, zone: zone as Zone };
  });
  return { headline: HEADLINE[devices.filter((d) => d.fit === 2).map((d) => d.device).join()], note: row[3], devices };
}
