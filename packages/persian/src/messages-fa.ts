// متن‌های فارسی کامپوننت‌ها، هر بخش یک export جدا تا هر کامپوننت فقط بخش‌های خودش را در بسته داشته باشد
// (useMessages در @kashi-ui/react). faMessages در messages.ts همهٔ این‌ها را کنار هم می‌گذارد؛ متن تازه را این‌جا و در enMessages اضافه کنید.

export const faCommon = {
    close: "بستن",
    loading: "در حال بارگذاری",
    optional: "اختیاری",
    remove: (item: string) => `حذف ${item}`,
    removeShort: "حذف",
    clear: "پاک کردن",
    clearAll: "پاک کردن همه",
    cancel: "انصراف",
    confirm: "تأیید",
    save: "ثبت",
    edit: "ویرایش",
    prev: "قبلی",
    next: "بعدی",
    today: "امروز",
    tomorrow: "فردا",
    noResults: "نتیجه‌ای پیدا نشد.",
    noOptions: "گزینه‌ای برای انتخاب نیست.",
    noData: "داده‌ای برای نمایش نیست.",
    searching: "در حال جستجو…",
    results: (n: string) => `${n} نتیجه`,
    added: (item: string) => `${item} اضافه شد`,
    removed: (item: string) => `${item} حذف شد`,
    selected: (item: string) => `${item} انتخاب شد`,
    max: (n: string) => `حداکثر ${n} مورد`,
    total: "جمع",
    other: "سایر",
    of: (a: string, b: string) => `${a} از ${b}`,
    and: " و ",
    list: "، ",
    range: " تا ",
    percent: (n: string) => `${n}٪`,
    /** جداکنندهٔ فهرست در متن صفحه‌خوان */
    comma: "، ",
    decimal: "٫",
  };

export const faMoney = { toman: "تومان", rial: "ریال", positive: "مثبت " };

export const faAlert = { close: "بستن" };

export const faBanner = { label: "اطلاعیه", close: "بستن اطلاعیه" };

export const faAvatar = { online: "آنلاین", offline: "آفلاین", busy: "مشغول", away: "غایب", unknown: "کاربر", more: (n: string) => `${n} نفر دیگر` };

export const faBankCard = { card: "کارت بانکی", cardOf: (bank: string) => `کارت ${bank}`, bank: "بانکی", endingIn: (last4: string) => `مختوم به ${last4}`, expiry: "انقضا", iban: "شبا" };

export const faBreadcrumb = { label: "مسیر", expand: "نمایش مسیر کامل" };

export const faCalendar = { label: "تقویم", prevMonth: "ماه قبل", nextMonth: "ماه بعد", month: "ماه", year: "سال", holiday: "تعطیل" };

export const faCarousel = { slider: "اسلایدر", slide: "اسلاید", slideOf: (n: string, total: string) => `${n} از ${total}`, slides: (label: string) => `اسلایدهای ${label}`,
    play: "پخش خودکار اسلایدها", pause: "توقف پخش خودکار", expand: "نمایش بزرگ", lightbox: (label: string) => `${label}، نمای بزرگ`,
    thumbnails: (label: string) => `تصویرهای کوچک ${label}` };

export const faChart = {
    period: "دوره", value: "مقدار", share: "سهم از کل", count: "تعداد",
    keyboard: (title: string) => `${title}. با کلیدهای جهت بین نقطه‌ها حرکت کنید.`,
    thousand: " هزار", million: " م", billion: " میلیارد",
  };

export const faCity = { label: "شهر", outside: "خارج از فهرست", custom: "شهر دیگر؛ همین نام ثبت شود", search: "جستجوی شهر", hint: "نام شهر، مثلاً کاشان" };

export const faProvince = { label: "استان", search: "جستجوی استان یا شهر", capital: (c: string) => `مرکز: ${c}` };

export const faColorPicker = {
    label: "رنگ", custom: "انتخاب رنگ دلخواه", area: "اشباع و روشنایی", areaValue: (s: string, v: string) => `اشباع ${s}، روشنایی ${v}`,
    eyedropper: "برداشتن رنگ از صفحه", hue: "رنگ‌مایه", degrees: (n: string) => `${n} درجه`, red: "قرمز", green: "سبز", blue: "آبی",
    invalid: "کد رنگ معتبر نیست؛ مثل ‎#0fa89b‎ وارد کنید.", swatches: "رنگ‌های پیشنهادی", sample: "متن نمونه",
    contrast: (ink: "white" | "black", ratio: string, pass: boolean) => `کنتراست با متن ${ink === "white" ? "سفید" : "مشکی"}: ${ratio} به ۱ ${pass ? "(AA)" : "(کمتر از AA)"}`,
    names: { firoozeh: "فیروزه‌ای", lajvard: "لاجوردی", violet: "بنفش", anar: "اناری", zafaran: "زعفرانی", peste: "پسته‌ای", shab: "شب" },
  };

export const faCombobox = { toggle: "نمایش گزینه‌ها", more: (n: string) => `${n} گزینهٔ دیگر؛ برای پیدا کردن تایپ کنید.` };

export const faOtp = { label: "کد تأیید" };

export const faCommand = { placeholder: "جستجوی دستور یا صفحه…", empty: "دستوری پیدا نشد.", title: "پالت فرمان", navigate: "حرکت", select: "انتخاب" };

export const faContextMenu = { label: "گزینه‌ها", hint: "برای دیدن گزینه‌ها، دکمهٔ راست ماوس را بزنید، انگشت را روی آن نگه دارید یا ‎Shift+F10‎ را بزنید." };

export const faCopy = { copy: "کپی", copied: "کپی شد", failed: "کپی نشد" };

export const faCountdown = { days: "روز", hours: "ساعت", minutes: "دقیقه", seconds: "ثانیه", left: "مانده" };

export const faTable = { pinned: "ستون ثابت", edit: (col: string, row: string) => `ویرایش ${col} در ${row}`, editHint: "برای ویرایش Enter یا دوبار کلیک کنید؛ Esc برای انصراف.", saved: "ذخیره شد.", exportExcel: "خروجی اکسل", selectAll: "انتخاب همهٔ ردیف‌ها", selectRow: "انتخاب ردیف", selectNamed: (row: string) => `انتخاب ${row}`, empty: "داده‌ای وجود ندارد.", sort: (col: string) => `مرتب‌سازی بر اساس ${col}`, search: "جستجو در جدول", rows: (n: string) => `${n} ردیف` };

export const faDatePicker = { label: "تاریخ", invalid: "این تاریخ معتبر نیست؛ آن را به شکل ۱۴۰۳/۰۵/۱۲ وارد کنید.", open: "انتخاب تاریخ از تقویم" };

export const faDateRange = {
    label: "بازهٔ تاریخ", placeholder: "انتخاب بازهٔ تاریخ", presets: "میان‌برها", pickEnd: "حالا تاریخ پایان را انتخاب کنید.",
    last7: (n: string) => `${n} روز اخیر`, last30: (n: string) => `${n} روز اخیر`, thisMonth: "این ماه", lastMonth: "ماه قبل",
    today: "امروز", thisSeason: "فصل جاری", lastSeason: "فصل قبل", fiscalYear: (y: string) => `سال مالی ${y}`,
  };

export const faMonthPicker = { label: "انتخاب ماه", prevYear: "سال قبل", nextYear: "سال بعد" };

export const faTimePicker = { clock: "انتخاب ساعت", open: "انتخاب ساعت از روی ساعت", hour: "ساعت", minute: "دقیقه", now: "اکنون" };

export const faFileUpload = {
    units: ["بایت", "کیلوبایت", "مگابایت", "گیگابایت"], browse: "انتخاب فایل", drop: "یا فایل را اینجا رها کنید",
    tooBig: (max: string) => `حجم فایل بیشتر از ${max} است.`, wrongType: "این نوع فایل پذیرفته نیست.", tooMany: (n: string) => `حداکثر ${n} فایل.`,
    done: "بارگذاری شد", uploading: "در حال بارگذاری", uploadingFile: (name: string) => `در حال بارگذاری ${name}`, error: "خطا در بارگذاری",
    preview: (name: string) => `پیش‌نمایش ${name}`,
    resized: (w: string, h: string) => `برای بارگذاری سریع‌تر به ${w}×${h} پیکسل کوچک شد.`,
  };

export const faInput = { clear: "پاک کردن", show: "نمایش رمز", hide: "پنهان کردن رمز", checking: "در حال بررسی" };

export const faInvalid = {
    card: "شماره کارت معتبر نیست.", iban: "شماره شبا معتبر نیست.", nationalId: "کد ملی معتبر نیست.", legalId: "شناسهٔ ملی معتبر نیست.",
    sayad: "شناسهٔ صیادی باید ۱۶ رقم باشد.", economicCode: "کد اقتصادی معتبر نیست؛ کد ملی، شناسهٔ ملی یا کد ۱۲ رقمی قدیمی را وارد کنید.",
    taxId: "شمارهٔ مالیاتی فاکتور باید ۲۲ نویسه از ارقام و حروف لاتین باشد.",
    billId: "شناسهٔ قبض معتبر نیست؛ آن را از روی قبض دوباره بخوانید.", paymentId: "شناسهٔ پرداخت با این شناسهٔ قبض جور نیست.",
    mobile: "شماره موبایل معتبر نیست.", landline: "شمارهٔ تلفن ثابت معتبر نیست.", postal: "کد پستی معتبر نیست.", plate: "پلاک خودرو معتبر نیست.",
    time: "ساعت معتبر نیست؛ آن را به شکل ۰۹:۳۰ وارد کنید.", timeRange: (a: string, b: string) => `ساعت باید بین ${a} و ${b} باشد.`,
    priceMin: (n: string) => `مبلغ باید حداقل ${n} باشد.`, priceMax: (n: string) => `مبلغ باید حداکثر ${n} باشد.`,
    priceRange: (a: string, b: string) => `مبلغ باید حداقل ${a} و حداکثر ${b} باشد.`,
  };

export const faSheet = { expand: "باز کردن کامل برگه", collapse: "کوچک کردن برگه" };

export const faNavbar = { label: "ناوبری اصلی", menu: "باز کردن منو", menuTitle: "منو" };

export const faEmpty = {
    noData: ["هنوز چیزی اینجا نیست", "اولین مورد را بسازید."],
    noResults: ["نتیجه‌ای پیدا نشد", "عبارت یا فیلتر دیگری را امتحان کنید."],
    error: ["بارگذاری انجام نشد", "دوباره امتحان کنید."],
    offline: ["اتصال اینترنت قطع است", "پس از اتصال، داده‌ها به‌روز می‌شوند."],
    noAccess: ["به این بخش دسترسی ندارید", "از مدیر تیم دسترسی بخواهید."],
    done: ["همه‌چیز انجام شده", ""],
  };

export const faForm = {
    required: "این بخش را پر کنید.", email: "نشانی ایمیل درست نیست؛ مثلاً name@example.com.",
    minLength: (n: string) => `دست‌کم ${n} نویسه بنویسید.`, maxLength: (n: string) => `حداکثر ${n} نویسه مجاز است.`,
    min: (n: string) => `مقدار باید دست‌کم ${n} باشد.`, max: (n: string) => `مقدار باید حداکثر ${n} باشد.`,
    pattern: "قالب این مقدار درست نیست.", match: "این دو مقدار یکسان نیستند.",
    summary: (n: string) => `${n} مورد را اصلاح کنید.`,
  };

export const faInlineEdit = { empty: "خالی", failed: "ذخیره نشد؛ دوباره امتحان کنید." };

export const faIranMap = { label: "نقشهٔ استان‌های ایران", tableNote: "؛ جدول داده در ادامه", onMap: (label: string) => `${label} روی نقشه` };

export const faKeyboardFix = { before: "منظورتان", after: "بود؟" };

export const faMeter = { ok: "در محدودهٔ مجاز", warning: "نزدیک به سقف", critical: "سقف تقریباً پر شده" };

export const faMultiSelect = { label: "انتخاب", selected: (n: string) => `${n} مورد انتخاب شده`, clearedAll: "همه حذف شد" };

export const faNumberInput = { label: "تعداد", increment: "افزایش", decrement: "کاهش" };

export const faPagination = { nav: "صفحه‌بندی", page: (n: string) => `صفحهٔ ${n}`, perPage: "در هر صفحه", jump: "برو به صفحه", jumpRange: (jump: string, a: string, b: string) => `${jump}، از ${a} تا ${b}` };

export const faPassword = {
    title: "قدرت رمز", strength: (level: string) => `قدرت رمز: ${level}`, levels: ["ضعیف", "متوسط", "خوب", "قوی"], persian: "رمز حروف فارسی دارد؛ شاید صفحه‌کلید روی فارسی مانده است.",
    length: (n: string) => `حداقل ${n} نویسه`, cases: "حروف بزرگ و کوچک انگلیسی", digit: "دست‌کم یک عدد", symbol: "دست‌کم یک نماد، مثل ! یا @", // eslint-disable-line kashi/punctuation-spacing -- «!» نمونهٔ نماد است، نه نشانهٔ تعجب
    met: "، رعایت شده", unmet: "، رعایت نشده",
  };

export const faReceipt = {
    success: "پرداخت موفق", failed: "پرداخت ناموفق", pending: "در انتظار تأیید بانک",
    merchant: "پذیرنده", tracking: "کد پیگیری", copyTracking: "کپی کد پیگیری", reference: "شمارهٔ مرجع", card: "کارت", date: "تاریخ", at: (time: string) => `ساعت ${time}`,
  };

export const faPersianInput = {
    text: "متن", "national-id": "کد ملی", "legal-id": "شناسهٔ ملی شرکت", mobile: "شمارهٔ موبایل", landline: "تلفن ثابت",
    card: "شمارهٔ کارت", iban: "شمارهٔ شبا", price: "مبلغ", postal: "کد پستی", time: "ساعت", plate: "پلاک خودرو",
    sayad: "شناسهٔ صیادی چک", "economic-code": "کد اقتصادی", "tax-id": "شمارهٔ مالیاتی فاکتور", "bill-id": "شناسهٔ قبض", "payment-id": "شناسهٔ پرداخت",
  };

export const faTaxCode = { person: "شخص حقیقی", company: "شخص حقوقی", legacy: "کد قدیمی" };

export const faTextFix = {
    fix: "اصلاح نگارش", clean: "نگارش متن درست است.", count: (n: string, summary: string) => `${n} مورد قابل اصلاح: ${summary}`,
    arabic: "حرف عربی", zwnj: "نیم‌فاصله", punctuation: "علامت", digits: "رقم", spacing: "فاصله",
  };

export const faPlate = {
  label: "پلاک خودرو", first: "دو رقم اول پلاک", letter: "حرف پلاک", middle: "سه رقم پلاک", region: "کد استان", iran: "ایران",
  // انتخابگر حرف: نام رنگ پلاک‌های غیرسفید، برای صفحه‌خوان کنار هر حرف
  colors: { white: "", yellow: "پلاک زرد", red: "پلاک قرمز", green: "پلاک سبز", khaki: "پلاک خاکی", blue: "پلاک آبی" },
};

export const faRating = { label: "امتیاز" };

export const faSideNav = { label: "اصلی" };

export const faPriceRange = { from: "از", to: "تا", min: "ارزان‌ترین", max: "گران‌ترین", range: "بازهٔ قیمت" };

export const faSearchSuggest = { label: "جستجو", recent: "جستجوهای اخیر", popular: "جستجوهای پرطرفدار", clear: "پاک کردن", remove: (q: string) => `حذف «${q}» از جستجوهای اخیر`, suggestions: "پیشنهادها" };

export const faSwatch = { selected: "انتخاب شده" };

export const faSlider = { from: "حداقل", to: "حداکثر" };

export const faSplitter = { label: "تغییر اندازهٔ پنل‌ها", menu: "اندازهٔ پنل‌ها", smaller: "پنل اول کوچک‌تر", larger: "پنل اول بزرگ‌تر", reset: "اندازهٔ پیش‌فرض", collapse: "بستن پنل", expand: "باز کردن پنل" };

export const faStat = { up: "افزایش", down: "کاهش", flat: "بدون تغییر" };

export const faStepper = { label: "مراحل", complete: "انجام شده", current: "مرحلهٔ فعلی", error: "خطا دارد" };

export const faTagInput = { label: "برچسب‌ها", duplicate: "این مورد قبلاً اضافه شده است." };

export const faToast = { region: "اعلان‌ها", close: "بستن اعلان" };

export const faTour = { done: "تمام", skip: "رد کردن", step: (n: string, total: string) => `مرحلهٔ ${n} از ${total}` };

export const faHeatmap = {
    unit: "فعالیت", weekdays: ["ش", "", "د", "", "چ", "", "ج"], inYear: (unit: string, year: string) => `${unit} در سال ${year}`,
    total: (n: string, unit: string, year: string) => `${n} ${unit} در ${year}`, less: "کمتر", more: "بیشتر", byMonth: (name: string) => `${name}، به تفکیک ماه`,
  };

export const faAppointment = {
    label: "انتخاب نوبت", day: "روز", morning: "صبح", afternoon: "بعدازظهر", evening: "عصر",
    closed: "تعطیل", full: "پر", free: (n: string) => `${n} نوبت`, freeLong: (n: string) => `${n} نوبت خالی`, none: "نوبت خالی ندارد",
    closedDay: "این روز تعطیل است.", noSlots: "نوبت خالی برای این روز نمانده است؛ روز دیگری را انتخاب کنید.",
    time: (t: string) => `ساعت ${t}`, booked: "، پر", yours: "نوبت شما:", at: (date: string, time: string) => `${date}، ساعت ${time}`,
  };

export const faAddress = {
    legend: "نشانی", province: "استان", city: "شهر", street: "نشانی", plaque: "پلاک", unit: "واحد", postalCode: "کد پستی",
    provinceSearch: "جستجوی استان", streetHint: "خیابان، کوچه، نام ساختمان",
  };

export const faBusinessHours = {
    label: "ساعت کاری", weekdays: "روزهای کاری", open: "باز", closed: "تعطیل", from: "از", to: "تا",
    addRange: "افزودن بازهٔ دیگر", removeRange: "حذف این بازه", copyAll: "همین ساعت برای همهٔ روزهای باز",
    invalid: "ساعت پایان باید بعد از شروع باشد و بازه‌ها روی هم نیفتند.", openNow: "الان باز است", closedNow: "الان بسته است",
    rangeOf: (day: string, n: string) => `بازهٔ ${n} ${day}`,
  };

export const faChat = {
    thread: "گفتگو", you: "شما", assistant: "دستیار", typing: (name: string) => `${name} در حال نوشتن است`, typingShort: "در حال نوشتن",
    copy: "کپی پیام", copied: "کپی شد", retry: "تلاش دوباره", like: "پاسخ خوب بود", dislike: "پاسخ خوب نبود", actions: "کارهای پیام",
    sending: "در حال ارسال", sent: "ارسال شد", delivered: "رسید", read: "خوانده شد", failed: "ارسال نشد", edited: "ویرایش‌شده",
    scrollDown: "رفتن به آخرین پیام", newMessages: (n: string) => `${n} پیام تازه`,
  };

export const faComposer = {
    label: "پیام", placeholder: "پیامتان را بنویسید…", send: "ارسال", stop: "توقف پاسخ", attach: "پیوست فایل",
    attachments: "پیوست‌ها", removeAttachment: (name: string) => `حذف ${name}`, hint: "Enter برای ارسال، Shift+Enter برای خط تازه", suggestions: "پیشنهادها",
    tooMany: (n: string) => `حداکثر ${n} پیوست.`, tooLarge: (name: string, size: string) => `${name} بیشتر از ${size} است.`,
  };

export const faStreaming = { writing: "در حال نوشتن پاسخ", done: "پاسخ کامل شد" };

export const faCodeBlock = { copy: "کپی کد", copied: "کپی شد", code: (lang: string) => `کد ${lang}`, wrap: "شکستن خط‌های بلند", lines: (n: string) => `${n} خط` };

export const faSortable = {
    handle: (item: string) => `جابه‌جا کردن ${item}`, instructions: "برای جابه‌جایی فاصله را بزنید؛ با کلیدهای جهت حرکت دهید، دوباره فاصله برای رها کردن و Escape برای لغو.",
    grabbed: (item: string, pos: string, total: string) => `${item} برداشته شد؛ جای ${pos} از ${total}.`,
    moved: (item: string, pos: string, total: string) => `${item}، جای ${pos} از ${total}`,
    dropped: (item: string, pos: string, total: string) => `${item} در جای ${pos} از ${total} گذاشته شد.`,
    menu: (item: string) => `جابه‌جا کردن ${item}`, up: "یکی بالاتر", down: "یکی پایین‌تر", first: "اول فهرست", last: "آخر فهرست",
    cancelled: (item: string) => `جابه‌جایی ${item} لغو شد.`,
  };

export const faKanban = {
    label: "تابلو", add: "افزودن کارت", count: (n: string) => `${n} کارت`, empty: "کارتی در این ستون نیست؛ کارتی را اینجا بکشید.",
    instructions: "برای جابه‌جایی کارت فاصله را بزنید؛ بالا و پایین داخل ستون، چپ و راست بین ستون‌ها، دوباره فاصله برای رها کردن و Escape برای لغو.",
    grabbed: (item: string, col: string) => `${item} از ستون ${col} برداشته شد.`,
    moved: (item: string, col: string, pos: string) => `${item}، ستون ${col}، جای ${pos}`,
    dropped: (item: string, col: string, pos: string) => `${item} در ستون ${col}، جای ${pos} گذاشته شد.`,
    menu: (item: string) => `جابه‌جا کردن ${item}`, up: "یکی بالاتر", down: "یکی پایین‌تر", toColumn: (col: string) => `انتقال به ستون ${col}`,
    cancelled: (item: string) => `جابه‌جایی ${item} لغو شد.`,
  };

export const faLightbox = {
    gallery: "گالری تصاویر", label: "نمایش تصویر", open: (alt: string) => `بزرگ کردن ${alt}`, close: "بستن", prev: "تصویر قبلی", next: "تصویر بعدی",
    counter: (n: string, total: string) => `${n} از ${total}`, zoomIn: "بزرگ‌نمایی", zoomOut: "اندازهٔ عادی",
  };

export const faRichText = {
    label: "ویرایشگر متن", toolbar: "قالب‌بندی", bold: "پررنگ", italic: "کج", underline: "زیرخط", strike: "خط‌خورده", heading: "عنوان",
    quote: "نقل‌قول", bullet: "فهرست نقطه‌ای", ordered: "فهرست شماره‌دار", link: "پیوند", linkUrl: "نشانی پیوند", apply: "ثبت", unlink: "حذف پیوند",
    rtl: "راست‌به‌چپ", ltr: "چپ‌به‌راست", undo: "واگرد", redo: "ازنو", clear: "پاک کردن قالب", placeholder: "بنویسید…",
    zwnj: "Shift+Space نیم‌فاصله می‌گذارد", words: (n: string) => `${n} کلمه`, chars: (n: string) => `${n} نویسه`,
  };

export const faNotifications = {
    label: "اعلان‌ها", button: (n: string) => `اعلان‌ها، ${n} خوانده‌نشده`, all: "همه", unread: "خوانده‌نشده", markAll: "خواندن همه",
    markRead: "علامت خوانده‌شده", empty: "اعلانی ندارید.", emptyUnread: "همهٔ اعلان‌ها را خوانده‌اید.", today: "امروز", yesterday: "دیروز",
    earlier: "قبل‌تر", settings: "تنظیمات اعلان‌ها", viewAll: "دیدن همهٔ اعلان‌ها", unreadDot: "خوانده‌نشده",
  };

export const faQr = { label: (value: string) => `کد QR برای ${value}`, tooLong: "این متن برای کد QR خیلی طولانی است.", download: "دانلود کد QR" };

export const faScheduler = {
    label: "برنامهٔ زمانی", week: "هفته", day: "روز", prevWeek: "هفتهٔ قبل", nextWeek: "هفتهٔ بعد", prevDay: "روز قبل", nextDay: "روز بعد",
    now: "اکنون", view: "نما", events: (n: string) => `${n} رویداد`, noEvents: "بدون رویداد", slot: (day: string, time: string) => `${day} ساعت ${time}، افزودن رویداد`,
  };

export const faBill = {
    service: { water: "آب", electricity: "برق", gas: "گاز", landline: "تلفن ثابت", mobile: "تلفن همراه", municipality: "عوارض شهرداری", tax: "مالیات", fine: "جریمهٔ رانندگی" },
    amount: "مبلغ", period: (year: string, period: string) => `دورهٔ ${period}، سال …${year}`, needBill: "اول شناسهٔ قبض را وارد کنید.",
  };

export const faInvoice = {
    official: "صورتحساب فروش کالا و خدمات", proforma: "پیش‌فاکتور", number: "شماره", date: "تاریخ", validUntil: "اعتبار تا",
    seller: "مشخصات فروشنده", buyer: "مشخصات خریدار", name: "نام", economicCode: "کد اقتصادی", nationalId: "شناسهٔ ملی / کد ملی",
    postal: "کد پستی", phone: "تلفن", address: "نشانی", taxId: "شمارهٔ مالیاتی",
    row: "ردیف", description: "شرح کالا یا خدمت", quantity: "تعداد", unit: "واحد", unitPrice: "مبلغ واحد", discount: "تخفیف",
    lineTotal: "مبلغ کل", subtotal: "جمع کل", totalDiscount: "جمع تخفیف", vat: (rate: string) => `مالیات و عوارض ارزش افزوده (${rate}٪)`,
    payable: "مبلغ قابل پرداخت", inWords: (words: string, unit: string) => `${words} ${unit}`, rial: "ریال", toman: "تومان",
    notes: "توضیحات", sellerSign: "مهر و امضای فروشنده", buyerSign: "امضای خریدار", print: "چاپ یا ذخیرهٔ PDF",
  };

export const faSignature = {
    label: "امضا", clear: "پاک کردن", undo: "برگرداندن آخرین خط", draw: "رسم امضا", type: "تایپ امضا",
    hint: "با ماوس، قلم یا انگشت داخل کادر امضا کنید.", typedLabel: "نام خود را برای امضا تایپ کنید", empty: "امضا خالی است.",
    signed: "امضا ثبت شد.", cleared: "امضا پاک شد.", area: "کادر امضا",
  };

export const faCropper = {
    label: "برش تصویر", zoom: "بزرگ‌نمایی", rotate: "چرخش ۹۰ درجه", reset: "بازنشانی", apply: "برش",
    area: "کادر برش؛ با کلیدهای جهت جابه‌جا کنید و با + و − بزرگ و کوچک کنید.", moved: (x: string, y: string) => `کادر در ${x}٪ و ${y}٪`,
    menu: "جابه‌جایی تصویر", up: "بالا", down: "پایین", left: "چپ", right: "راست", center: "وسط",
    zoomed: (z: string) => `بزرگ‌نمایی ${z}٪`,
  };

export const faGantt = {
    label: "نمودار گانت", task: "کار", start: "شروع", end: "پایان", today: "امروز", days: (n: string) => `${n} روز`,
    progress: (p: string) => `${p}٪ انجام‌شده`, bar: (name: string, from: string, to: string, p: string) => `${name}، از ${from} تا ${to}، ${p}٪ انجام‌شده`,
    moved: (name: string, from: string, to: string) => `${name} به ${from} تا ${to} منتقل شد.`, dependsOn: (name: string) => `وابسته به ${name}`,
    menu: (name: string) => `تغییر زمان ${name}`, earlier: "یک روز زودتر", later: "یک روز دیرتر", shorter: "یک روز کوتاه‌تر", longer: "یک روز بلندتر",
    hint: "با کلیدهای جهت جابه‌جا کنید و با Shift طول را تغییر دهید؛ با کلیک منوی تغییر زمان باز می‌شود.",
  };

export const faInfinite = {
    loading: "در حال بارگذاری موارد بیشتر", end: "همهٔ موارد نمایش داده شد.", error: "موارد بیشتر بارگذاری نشد.", retry: "تلاش دوباره",
    loadMore: "نمایش موارد بیشتر", loaded: (n: string) => `${n} مورد دیگر بارگذاری شد.`,
  };

export const faVirtualList = { label: (n: string) => `فهرست ${n} موردی` };

export const faResult = {
    success: ["عملیات با موفقیت انجام شد", ""],
    error: ["عملیات انجام نشد", "دوباره امتحان کنید یا با پشتیبانی تماس بگیرید."],
    info: ["درخواست شما ثبت شد", "نتیجه را به شما اطلاع می‌دهیم."],
    warning: ["کار با هشدار انجام شد", "جزئیات را بررسی کنید."],
    paymentSuccess: ["پرداخت موفق", "مبلغ از حساب شما برداشت شد و سفارش ثبت شد."],
    paymentFailed: ["پرداخت ناموفق", "اگر مبلغی از حساب شما کم شده، تا ۷۲ ساعت آینده به حسابتان برمی‌گردد."],
    notFound: ["صفحه پیدا نشد", "نشانی را بررسی کنید یا به صفحهٔ اصلی برگردید."],
    forbidden: ["به این صفحه دسترسی ندارید", "اگر فکر می‌کنید اشتباه شده، از مدیر دسترسی بخواهید."],
    serverError: ["خطایی در سرور رخ داد", "ما در حال بررسی هستیم؛ چند دقیقهٔ دیگر دوباره امتحان کنید."],
    code: (c: string) => `خطای ${c}`,
  };

export const faToc = { label: "در این صفحه", back: "بازگشت به بالا" };

export const faMention = {
    suggestions: "پیشنهادها", noResults: "کسی با این نام پیدا نشد.", loading: "در حال جستجو…",
    count: (n: string) => `${n} پیشنهاد؛ با کلیدهای بالا و پایین انتخاب کنید و Enter بزنید.`,
    mentioned: (name: string) => `${name} اشاره شد.`,
    hint: "برای اشاره به کسی @ بنویسید.",
  };

export const faEmoji = {
    label: "انتخاب اموجی", search: "جستجوی اموجی", noResults: "اموجی‌ای پیدا نشد.", recent: "اخیر",
    categories: { smileys: "شکلک‌ها", people: "آدم‌ها و دست‌ها", nature: "طبیعت", food: "خوراکی", activity: "فعالیت", travel: "سفر و مکان", objects: "اشیا", symbols: "نمادها", flags: "پرچم‌ها" },
    picked: (name: string) => `${name} انتخاب شد.`, results: (n: string) => `${n} اموجی پیدا شد.`,
    open: "افزودن اموجی",
  };

export const faDateTime = {
    date: "تاریخ", time: "ساعت", label: "تاریخ و ساعت", needDate: "اول تاریخ را انتخاب کنید.",
    summary: (date: string, time: string) => `${date}، ساعت ${time}`,
  };

export const faEventCalendar = {
    label: "تقویم رویدادها", today: "امروز", prevMonth: "ماه قبل", nextMonth: "ماه بعد", prevWeek: "هفتهٔ قبل", nextWeek: "هفتهٔ بعد",
    month: "ماه", week: "هفته", view: "نمای تقویم", allDay: "تمام روز", more: (n: string) => `${n} رویداد دیگر`,
    events: (n: string) => `${n} رویداد`, noEvents: "بدون رویداد", holiday: "تعطیل",
    event: (title: string, when: string) => `${title}، ${when}`, range: (from: string, to: string) => `از ${from} تا ${to}`,
  };

export const faDiff = {
    label: "مقایسهٔ تغییرات", added: "افزوده", removed: "حذف‌شده", unchanged: "بدون تغییر",
    summary: (add: string, del: string) => `${add} خط افزوده، ${del} خط حذف‌شده`,
    split: "کنار هم", unified: "یکپارچه", layout: "نمای مقایسه", before: "قبل", after: "بعد",
    expand: (n: string) => `نمایش ${n} خط بدون تغییر`, noChanges: "دو متن یکسان‌اند.",
  };

export const faJson = {
    label: "نمایش JSON", expand: "باز کردن", collapse: "بستن", expandAll: "باز کردن همه", collapseAll: "بستن همه",
    items: (n: string) => `${n} مورد`, keys: (n: string) => `${n} کلید`, copy: "کپی", copyPath: (p: string) => `کپی مسیر ${p}`,
    copied: "کپی شد.", invalid: "JSON معتبر نیست.",
  };
export const faDescriptionList = {
  /** جای مقدار خالی */
  empty: "—",
  /** نام مقدار خالی برای صفحه‌خوان */
  emptyLabel: "ثبت نشده",
  copy: (label: string) => `کپی ${label}`,
  copied: (label: string) => `${label} کپی شد`,
};

export const faCascader = {
  placeholder: "انتخاب کنید",
  toggle: "نمایش گزینه‌ها",
  level: (n: string) => `سطح ${n}`,
  loading: "در حال بارگذاری…",
  loadError: "گزینه‌ها بارگذاری نشد؛ دوباره تلاش کنید.",
  /** نام گزینه‌ای که زیرشاخه دارد، برای صفحه‌خوان */
  hasChildren: "زیرشاخه دارد",
  selected: (path: string) => `${path} انتخاب شد`,
  separator: " / ",
};

export const faTreeSelect = {
  placeholder: "انتخاب کنید",
  toggle: "نمایش درخت",
  selected: (n: string) => `${n} مورد انتخاب شده`,
  more: (n: string) => `+${n}`,
  loading: "در حال بارگذاری…",
  loadError: "زیرشاخه‌ها بارگذاری نشد.",
};

export const faTransfer = {
  source: "موجود",
  target: "انتخاب‌شده",
  search: (title: string) => `جستجو در ${title}`,
  selectAll: (title: string) => `انتخاب همهٔ ${title}`,
  count: (selected: string, total: string) => `${selected} از ${total}`,
  total: (n: string) => `${n} مورد`,
  moveTo: (title: string) => `انتقال انتخاب‌ها به ${title}`,
  moveAllTo: (title: string) => `انتقال همه به ${title}`,
  moved: (n: string, title: string) => `${n} مورد به «${title}» منتقل شد.`,
  empty: "موردی نیست.",
  instructions: "با Space انتخاب کنید و با Enter منتقل کنید؛ Shift و پیکان‌ها چند مورد را با هم انتخاب می‌کنند.",
};

export const faFilter = {
  label: "فیلتر",
  and: "و",
  or: "یا",
  combinator: "ترکیب شرط‌ها",
  all: "همهٔ شرط‌ها",
  any: "دست‌کم یک شرط",
  addRule: "افزودن شرط",
  addGroup: "افزودن گروه",
  remove: (name: string) => `حذف ${name}`,
  rule: (n: string) => `شرط ${n}`,
  group: (n: string) => `گروه ${n}`,
  field: "فیلد",
  operator: "عملگر",
  value: "مقدار",
  from: "از",
  to: "تا",
  pick: "انتخاب کنید",
  empty: "هنوز شرطی نیست؛ «افزودن شرط» را بزنید.",
  clear: "پاک کردن همهٔ شرط‌ها",
  /** خلاصهٔ فیلتر بدون شرط */
  none: "بدون فیلتر",
  added: "شرط تازه اضافه شد.",
  cleared: "همهٔ شرط‌ها پاک شد.",
  removed: (name: string) => `${name} حذف شد.`,
  /** نام عملگرها */
  ops: {
    eq: "برابر",
    neq: "نابرابر",
    contains: "شامل",
    notContains: "شامل نباشد",
    startsWith: "شروع با",
    endsWith: "پایان با",
    gt: "بیشتر از",
    gte: "دست‌کم",
    lt: "کمتر از",
    lte: "حداکثر",
    between: "بین",
    before: "پیش از",
    after: "پس از",
    in: "یکی از",
    notIn: "هیچ‌کدام از",
    empty: "خالی",
    notEmpty: "خالی نباشد",
  },
};

export const faNavigationBar = { label: "پیمایش اصلی", badge: (n: string) => `${n} مورد تازه`, dot: "مورد تازه" };

export const faList = { actions: "کارهای دیگر", actionsFor: (title: string) => `کارهای ${title}` };

export const faSplitButton = { more: "گزینه‌های بیشتر" };

export const faOverflow = { more: "بیشتر", tools: "ابزارهای بیشتر", tabs: (n: string) => `${n} زبانهٔ دیگر` };

export const faGauge = { ok: "عادی", warning: "هشدار", critical: "بحرانی" };

export const faActivityRings = { label: "پیشرفت", of: (value: string, max: string) => `${value} از ${max}` };

export const faWheel = { date: "تاریخ", time: "ساعت", day: "روز", month: "ماه", year: "سال", hour: "ساعت", minute: "دقیقه" };

export const faInfoLabel = { more: "توضیح بیشتر", about: (label: string) => `توضیح ${label}` };

export const faLink = { newTab: "در صفحهٔ تازه باز می‌شود" };

export const faGroup = { count: (n: string) => `${n} ردیف`, empty: "بدون نام", expand: (name: string) => `باز کردن ${name}`, collapse: (name: string) => `بستن ${name}`, total: "جمع کل", expandAll: "باز کردن همه", collapseAll: "بستن همه" };

export const faPivot = {
    rows: "سطر", rows2: "سطر دوم", columns: "ستون", value: "مقدار", aggregate: "محاسبه", none: "هیچ‌کدام", layout: "چینش جدول", exportExcel: "خروجی اکسل", empty: "داده‌ای برای این گزارش نیست.",
    aggregates: { sum: "جمع", count: "تعداد", avg: "میانگین", min: "کمترین", max: "بیشترین", distinct: "تعداد متفاوت" },
    of: (aggregate: string, name: string) => `${aggregate} ${name}`,
  };

export const faOrgChart = { label: "چارت سازمانی", reports: (n: string) => `${n} زیرمجموعه` };

export const faBarcode = { label: (value: string) => `بارکد ${value}`, invalid: "این مقدار در این نوع بارکد جا نمی‌شود." };

export const faScanner = {
    label: "اسکن بارکد", start: "روشن کردن دوربین", stop: "خاموش کردن دوربین", aim: "بارکد را داخل کادر بگیرید.", found: (value: string) => `خوانده شد: ${value}`,
    torch: "چراغ", photo: "خواندن از عکس", manual: "وارد کردن دستی کد", submit: "ثبت", notFound: "در این عکس بارکدی پیدا نشد؛ از نزدیک‌تر و در نور بهتر عکس بگیرید.",
    noQr: "این مرورگر کد QR را نمی‌خواند؛ فقط بارکد خطی.",
    errors: {
      insecure: "دوربین فقط در صفحهٔ امن (https) باز می‌شود.", unsupported: "این مرورگر به دوربین دسترسی نمی‌دهد.", denied: "اجازهٔ دوربین داده نشد؛ آن را از تنظیمات همین سایت در مرورگر روشن کنید.",
      "no-camera": "دوربینی پیدا نشد.", busy: "برنامهٔ دیگری دوربین را گرفته است؛ آن را ببندید و دوباره امتحان کنید.",
    },
  };

export const faAudio = {
    play: "پخش", pause: "توقف", seek: "جای پخش", rate: (n: string) => `سرعت ${n} برابر`, times: (n: string) => `${n}×`, position: (at: string, total: string) => `${at} از ${total}`, error: "این صدا پخش نشد.", label: "پخش صدا",
  };

export const faRecorder = {
    label: "ضبط صدا", start: "شروع ضبط", pause: "مکث", resume: "ادامهٔ ضبط", stop: "پایان ضبط", cancel: "لغو ضبط", remove: "حذف صدا", again: "ضبط دوباره", recording: "در حال ضبط", paused: "ضبط متوقف است",
    done: (time: string) => `ضبط شد، ${time}`, max: (time: string) => `حداکثر ${time}`, result: "صدای ضبط‌شده",
    errors: {
      insecure: "میکروفن فقط در صفحهٔ امن (https) باز می‌شود.", unsupported: "این مرورگر ضبط صدا ندارد.", denied: "اجازهٔ میکروفن داده نشد؛ آن را از تنظیمات همین سایت در مرورگر روشن کنید.",
      "no-mic": "میکروفنی پیدا نشد.", busy: "برنامهٔ دیگری میکروفن را گرفته است؛ آن را ببندید و دوباره امتحان کنید.",
    },
  };

export const faDataImport = {
    label: "ورود داده از فایل", steps: ["فایل", "ستون‌ها", "بررسی"] as readonly string[], browse: "انتخاب فایل اکسل", drop: "یا فایل را اینجا رها کنید", hint: "xlsx یا csv؛ ردیف‌های کپی‌شده از اکسل را هم می‌توانید همین‌جا بچسبانید.",
    template: "دانلود فایل نمونه", reading: "در حال خواندن فایل", fileInfo: (name: string, rows: string) => `${name}، ${rows} ردیف`, change: "فایل دیگر",
    sheet: "برگه", header: "ردیف اول، نام ستون‌هاست", field: "اطلاعات", column: "ستون فایل", sample: "نمونه", unmapped: "وارد نشود", columnN: (n: string) => `ستون ${n}`, needed: (names: string) => `برای این موارد ستون انتخاب کنید: ${names}`,
    review: "بررسی ردیف‌ها", back: "برگشت", ready: (n: string) => `${n} ردیف درست`, bad: (n: string) => `${n} ردیف با خطا`, onlyErrors: "فقط ردیف‌های خطادار", row: "ردیف", cell: (field: string, row: string) => `${field}، ردیف ${row}`,
    removeRow: (row: string) => `حذف ردیف ${row}`, downloadErrors: "دانلود ردیف‌های خطادار", errorColumn: "خطا", submit: (n: string) => `ثبت ${n} ردیف`, skipped: (n: string) => `${n} ردیف خطادار ثبت نمی‌شود.`, importing: "در حال ثبت",
    done: (n: string) => `${n} ردیف ثبت شد.`, again: "ورود فایل دیگر", allGood: "همهٔ ردیف‌ها درست‌اند.", noRows: "ردیفی نمانده است.", failed: "ثبت انجام نشد؛ دوباره امتحان کنید.",
    fileErrors: { "old-xls": "این فایل xls قدیمی است؛ در اکسل آن را با قالب xlsx ذخیره کنید.", format: "این فایل اکسل یا CSV نیست، یا خراب است.", empty: "این فایل ردیفی ندارد.", "too-big": "این فایل خیلی بزرگ است." },
    errors: {
      required: "این خانه نباید خالی باشد.", number: "عدد نیست.", min: (n: string) => `باید حداقل ${n} باشد.`, max: (n: string) => `باید حداکثر ${n} باشد.`, date: "تاریخ معتبر نیست؛ مثل ۱۴۰۵/۰۲/۱۰ بنویسید.",
      email: "نشانی ایمیل معتبر نیست.", select: (names: string) => `یکی از این‌ها باشد: ${names}`, duplicate: (row: string) => `تکراری؛ ردیف ${row} همین مقدار را دارد.`,
    },
  };

export const faReasoning = {
    thinking: "در حال فکر کردن", label: "مراحل پاسخ", thought: (time: string) => `${time} فکر کرد`, ready: "فکر کردن تمام شد",
    time: (minutes: string, seconds: string) => [minutes && `${minutes} دقیقه`, seconds && `${seconds} ثانیه`].filter(Boolean).join(" و "),
    pending: "در صف", running: "در حال انجام", done: "انجام شد", error: "ناموفق",
  };

export const faSources = { label: "منابع", count: (n: string) => `${n} منبع`, more: (n: string) => `${n} منبع دیگر`, less: "نمایش کمتر", source: (n: string, title: string) => `منبع ${n}: ${title}` };

export const faToolCall = {
    running: "در حال اجرا", done: "انجام شد", error: "ناموفق", waiting: "در انتظار اجازه", input: "ورودی", output: "نتیجه", retry: "اجرای دوباره", cancel: "توقف",
    label: (name: string) => `ابزار ${name}`, time: (seconds: string) => `${seconds} ثانیه`,
  };

export const faApproval = {
    approve: "اجازه می‌دهم", reject: "اجازه نمی‌دهم", remember: "برای این گفتگو دیگر نپرس", approved: "اجازه داده شد", rejected: "اجازه داده نشد", expired: "مهلت پاسخ تمام شد",
    failed: "ثبت نشد؛ دوباره امتحان کنید.",
  };

export const faFeedback = {
    question: "این پاسخ به کارتان آمد؟", up: "پاسخ خوب بود", down: "پاسخ خوب نبود", short: { up: "خوب بود", down: "خوب نبود" }, why: "چه چیزی درست نبود؟", comment: "توضیح بیشتر (اختیاری)", submit: "ارسال", skip: "بدون توضیح", thanks: "ممنون از بازخوردتان.",
    failed: "ارسال نشد؛ دوباره امتحان کنید.",
    reasons: ["نادرست بود", "ناقص بود", "به سؤالم ربط نداشت", "قدیمی بود", "لحنش مناسب نبود"] as readonly string[],
  };

export const faProduct = {
    add: "افزودن به سبد", adding: "در حال افزودن", added: "به سبد اضافه شد", soldOut: "ناموجود", low: (n: string) => `فقط ${n} عدد مانده`, was: "قیمت قبلی", now: "قیمت", off: (percent: string) => `${percent} تخفیف`,
    favorite: "افزودن به علاقه‌مندی‌ها", rating: (value: string, max: string) => `امتیاز ${value} از ${max}`, reviews: (n: string) => `${n} نظر`, ask: "تماس بگیرید", failed: "به سبد اضافه نشد؛ دوباره امتحان کنید.",
  };

export const faPricing = { free: "رایگان", ask: "تماس بگیرید", select: "انتخاب این طرح", current: "طرح فعلی شما", excluded: "ندارد", included: "دارد", was: "قیمت قبلی", featured: "پیشنهاد ما", features: (name: string) => `امکانات ${name}` };

export const faAnnouncement = { label: "اعلان سایت", close: "بستن اعلان", next: "اعلان بعدی", previous: "اعلان قبلی", pause: "توقف تعویض خودکار", play: "تعویض خودکار", position: (n: string, total: string) => `${n} از ${total}`, left: "زمان باقی‌مانده" };

export const faSiteFooter = { label: "پایین سایت", social: "شبکه‌های اجتماعی", contact: "تماس", phone: "تلفن", email: "ایمیل", address: "نشانی", legal: "قوانین" };
