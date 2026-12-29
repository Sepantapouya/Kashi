// آنچه manifest نمی‌داند: برچسب خوانای هر ویژگی، گروه هر عنصر، فیلدهای بدون کد و بخش‌های قابل استایل.
//
// build.mjs این‌ها را با manifest یکی می‌کند. کد PHP و JS افزونه نام هیچ کامپوننتی را نمی‌داند؛ همه از اینجا می‌آید.
// هر متن دوزبانه «English|فارسی» است: انگلیسی msgid ترجمه می‌شود و فارسی به kashi-fa_IR.po می‌رود.

// ---------- گروه‌ها: دستهٔ پنل المنتور و کلید خاموش و روشن در تنظیمات ----------

export const GROUPS = {
  iran: {
    label: "Kashi: Iranian and bank fields|کاشی: فیلدهای ایرانی و بانکی",
    help: "National ID, mobile, card, IBAN, postal code, plate, province and city|کد ملی، موبایل، کارت، شبا، کد پستی، پلاک، استان و شهر",
    items: "national-id legal-id mobile landline card-number iban postal-code sayad economic-code tax-id bill-id payment-id plate-input province-select city-select address-form iran-map persian-textarea keyboard-fix",
  },
  pay: {
    label: "Kashi: payment and shop|کاشی: پرداخت و فروشگاه",
    help: "Amount, receipt, invoice, product and pricing cards, announcement bar and footer|مبلغ، رسید، فاکتور، کارت محصول و قیمت، نوار اعلان و پایین سایت",
    items: "price money receipt invoice bank-card price-range countdown swatch-group qr-code result product-card pricing-card testimonial announcement-bar site-footer",
  },
  date: {
    label: "Kashi: date and time|کاشی: تاریخ و زمان",
    help: "Persian calendar, date and time pickers, appointments, opening hours|تقویم شمسی، انتخاب تاریخ و ساعت، نوبت‌دهی و ساعت کاری",
    items: "calendar date-picker date-range-picker month-picker date-time-picker time-input time-picker time-clock date-wheel-picker time-wheel-picker wheel-picker date relative-time date-tile appointment-picker business-hours event-calendar scheduler",
  },
  form: {
    label: "Kashi: forms|کاشی: فرم",
    help: "Text, select, checkbox, upload, rating and other form fields|متن، انتخاب، چک‌باکس، آپلود، امتیاز و دیگر فیلدهای فرم",
    items: "form input textarea select checkbox switch radio-group combobox multi-select tag-input number-input slider rating otp file-upload password-strength color-picker inline-edit signature-pad image-cropper rich-text cascader tree-select transfer-list mention-input emoji-picker search-suggest filter-builder",
  },
  layout: {
    label: "Kashi: page design|کاشی: طراحی صفحه",
    help: "Button, tabs, accordion, card, dialog, menu, carousel and gallery|دکمه، تب، آکاردئون، کارت، پنجره، منو، اسلایدر و گالری",
    items: "button button-group tabs accordion card dialog drawer bottom-sheet tooltip popover hover-card dropdown-menu context-menu navbar side-nav menubar breadcrumb pagination stepper timeline carousel gallery badge chip-group avatar avatar-group alert banner divider skeleton empty-state copy-button toggle toggle-group segmented-control toolbar split-button fab fab-menu navigation-bar list list-item link info-label persona splitter toc tour command-palette toaster infinite-scroll description-list",
  },
  data: {
    label: "Kashi: tables and charts|کاشی: جدول و نمودار",
    help: "Data table, charts, stat card, progress and tree|جدول، نمودار، کارت آمار، پیشرفت و درخت",
    items: "data-table pivot-table data-import org-chart bar-chart line-chart pie-chart bar-list proportion-bar sparkline activity-heatmap stat-card gauge activity-rings meter progress tree-view virtual-list",
  },
  work: {
    label: "Kashi: work and chat|کاشی: کار و گفتگو",
    help: "Kanban, Gantt, chat, notifications and code|کانبان، گانت، گفتگو، اعلان‌ها و کد",
    items: "barcode barcode-scanner audio-player audio-recorder kanban gantt sortable chat chat-message typing-indicator chat-composer streaming-text reasoning sources citation tool-call approval-card message-feedback notification-list notification-center code-block diff-viewer json-viewer",
  },
};

// ---------- برچسب ویژگی‌ها ----------

const LABELS = `
warn-at=Turn red at (seconds left)|قرمز شدن در این ثانیهٔ مانده
indicator=Open and close sign|نشانهٔ باز و بسته
animation=Animation|حرکت
pulse=Pulsing dot|نقطهٔ تپنده
modal=Block the rest of the page|بسته بودن بقیهٔ صفحه
count=Counter|شمارنده
checkable=Checkbox for each item|چک‌باکس کنار هر مورد
segments=Number of segments|تعداد تکه‌ها
clickable=Go back by clicking a step|برگشت با کلیک روی مرحله
icons=Check and cross|تیک و ضربدر
thinking=Still thinking|در حال فکر کردن
id-prefix=ID prefix of each source|پیشوند شناسهٔ هر منبع
index=Number|شماره
url=Address of the source|نشانی منبع
site=Site name|نام سایت
tool=Technical name|نام فنی
input=Input|ورودی
output=Result|نتیجه
cancelable=Stop button|دکمهٔ توقف
details=Details|جزئیات
rememberable=“Do not ask again” box|تیک «دیگر نپرس»
approve-label=Text of the allow button|متن دکمهٔ اجازه
reject-label=Text of the decline button|متن دکمهٔ رد
remember-label=Text of the “do not ask again” box|متن تیک «دیگر نپرس»
reasons=Reasons|دلیل‌ها
comment=Comment box|کادر توضیح
quick=Only the two buttons|فقط دو دکمه
image=Image|تصویر
image-alt=Image description|توضیح تصویر
ratio=Image ratio|نسبت تصویر
price=Price (toman)|قیمت (تومان)
old-price=Price before discount|قیمت پیش از تخفیف
rating=Rating (0 to 5)|امتیاز (۰ تا ۵)
reviews=Number of reviews|تعداد نظر
badge=Badge text|متن نشان
stock=Items in stock|موجودی
low-stock=Show “only a few left” from|مرز «فقط چند عدد مانده»
subtitle=Line under the name|خط زیر نام
note=Line under the price|خط زیر قیمت
favoritable=Favorite button|دکمهٔ علاقه‌مندی
favorite=Marked as favorite|در علاقه‌مندی‌ها
period=Period, like “monthly”|دوره، مثل «ماهانه»
price-note=Line under the price|خط زیر قیمت
features=Features|امکانات
featured=Recommended plan|طرح پیشنهادی
action-label=Button text|متن دکمه
job=Role and company|سمت و شرکت
avatar=Photo address|نشانی عکس
interval=Seconds for each message|ثانیهٔ نمایش هر پیام
until=Offer ends at|پایان پیشنهاد
phone=Phone|تلفن
email=Email|ایمیل
address=Address|نشانی
copyright=Copyright line|خط حق نشر
legal=Links of the last line|پیوندهای خط آخر
group-by=Group rows by column|گروه‌بندی بر اساس ستون
groups-collapsed=Groups start closed|گروه‌ها بسته شروع شوند
file-name=File name|نام فایل
page-size=Rows per page|ردیف در هر صفحه
max-size=Largest file (bytes)|بیشترین اندازهٔ فایل (بایت)
skip-invalid=Leave out rows with errors|کنار گذاشتن ردیف‌های خطادار
template=Sample file button|دکمهٔ فایل نمونه
fields=Columns|ستون‌ها
aggregate=Calculation|محاسبه
hide-caption=Hide the title|پنهان کردن عنوان
configurable=People can change the layout|تغییر چینش توسط کاربر
collapsed=Closed at first|بسته در شروع
collapsible=Branches can close|باز و بسته شدن شاخه‌ها
totals=Totals|جمع‌ها
module-width=Narrowest bar (pixels)|پهنای باریک‌ترین خط (پیکسل)
show-text=Write the value under the bars|نوشتن مقدار زیر خط‌ها
formats=Barcode types|نوع بارکدها
continuous=Keep scanning|ادامهٔ اسکن پس از هر کد
auto-start=Start with the page|شروع با باز شدن صفحه
manual=Type the code|نوشتن دستی کد
photo=Read from a photo|خواندن از عکس
duration=Length (seconds)|زمان (ثانیه)
peaks=Waveform|موج صدا
rates=Playback speeds|سرعت‌های پخش
preload=Load before playing|بارگذاری پیش از پخش
max-duration=Longest recording (seconds)|بیشترین زمان ضبط (ثانیه)
overflow=When it does not fit|وقتی جا نمی‌شود
fixed=Fixed at the bottom of the page|چسبیده به پایین صفحه
mobile-only=Only on phones|فقط در گوشی
header=List title|عنوان فهرست
divided=Lines between rows|خط بین ردیف‌ها
chevron=Arrow at the end|فلش انتهای ردیف
menu-label=Name of the menu button|نام دکمهٔ منو
extended=Text next to the icon|متن کنار آیکون
external=Opens a new page|باز شدن در صفحهٔ تازه
secondary=Second line|خط دوم
tertiary=Third line|خط سوم
ltr=Columns from left to right|چیدن ستون‌ها از چپ
visible=Visible options|تعداد گزینه‌های دیده‌شده
label=Label|برچسب
hint=Hint|راهنما
error=Error message|پیام خطا
placeholder=Placeholder|متن داخل فیلد خالی
required=Required|اجباری
disabled=Disabled|غیرفعال
readonly=Read-only|فقط خواندنی
invalid-message=Message for a wrong value|پیام مقدار نادرست
name=Field name in the form|نام فیلد در فرم
value=Initial value|مقدار اولیه
size=Size|اندازه
unit=Unit|واحد
min=Minimum|کمترین مقدار
max=Maximum|بیشترین مقدار
step=Step|گام
digits=Digits|رقم‌ها
show-meta=Show details under the field|نمایش جزئیات زیر فیلد
bank-logo=Bank logo|لوگوی بانک
show-words=Show the amount in words|نمایش مبلغ به حروف
length=Number of digits|تعداد رقم
group-after=Dash after this many digits|خط فاصله بعد از این تعداد رقم
empty-message=Message when nothing is found|پیام وقتی چیزی پیدا نشود
show-capital=Show the province capital|نمایش مرکز استان
province=Only cities of this province|فقط شهرهای این استان
allow-custom=Allow a city outside the list|اجازهٔ شهر خارج از فهرست
data=Data|داده
steps=Number of color steps|تعداد پله‌های رنگ
scale=Color scale|تقسیم رنگ‌ها
legend=Legend|راهنمای رنگ یا عنوان گروه
selectable=Selectable|قابل انتخاب
multiple=Several choices|چند انتخاب
map=Show the map of Iran|نمایش نقشهٔ ایران
holidays=Official holidays|تعطیلات رسمی
today-label=Text of the Today button|متن دکمهٔ امروز
from=From|از
to=To|تا
compact=Compact|فشرده
signed=Green and red with a sign|سبز و قرمز با علامت
words=Amount in words|مبلغ به حروف
datetime=Date and time|تاریخ و زمان
format=Format|شکل نمایش
refresh=Refresh every (seconds)|به‌روزرسانی هر چند ثانیه
seconds=Duration in seconds|مدت به ثانیه
variant=Style|ظاهر
open=Open at first|باز در شروع
heading=Title|عنوان
alert=Must be answered|نیاز به جواب کاربر
initial-focus=Focus at first (CSS selector)|فوکوس شروع (انتخابگر CSS)
description=Description|توضیح
tone=Tone|رنگ معنایی
placement=Position|جای نمایش
close-label=Text of the close button|متن دکمهٔ بستن
block=Full width|تمام‌عرض
orientation=Direction|جهت چیدمان
content=Tooltip text|متن راهنما
shortcut=Keyboard shortcut|میان‌بر صفحه‌کلید
target=Target|هدف
copied-label=Text after copying|متن بعد از کپی
icon-only=Icon only|فقط آیکون
align=Alignment|تراز
allow-duplicates=Allow repeated tags|اجازهٔ برچسب تکراری
thousands=Thousands separator|جداکنندهٔ هزارگان
show-value=Show the value|نمایش مقدار
page=Current page|صفحهٔ فعلی
total=Number of pages|تعداد صفحه‌ها
siblings=Pages next to the current one|صفحه‌های کنار صفحهٔ فعلی
href=Link|پیوند
summary=Summary|خلاصه
searchable=Search box|جستجو
striped=Striped rows|ردیف‌های یک‌درمیان رنگی
sticky-header=Sticky header|سرستون ثابت
caption=Caption|زیرنویس
exportable=Excel export button|دکمهٔ خروجی اکسل
export-name=Name of the exported file|نام فایل خروجی
range=Range with two handles|بازه با دو دستگیره
marks=Marks under the bar|علامت‌های زیر نوار
single=Only one choice|فقط یک انتخاب
show-rules=Show the rules|نمایش قاعده‌ها
rows=Number of lines|تعداد خط
fix-on-blur=Fix the text when leaving the field|اصلاح متن هنگام خروج از فیلد
fix-digits=Fix the digits|اصلاح رقم‌ها
suggest=When to suggest|زمان پیشنهاد
open-label=Text of the open button|متن دکمهٔ باز کردن
delay=Delay before opening (ms)|تأخیر باز شدن (میلی‌ثانیه)
pen-width=Pen width (px)|ضخامت قلم امضا (پیکسل)
label-province=Label of the province field|برچسب فیلد استان
label-city=Label of the city field|برچسب فیلد شهر
label-street=Label of the address field|برچسب فیلد نشانی
label-plaque=Label of the building number field|برچسب فیلد پلاک
label-unit=Label of the unit field|برچسب فیلد واحد
label-postal-code=Label of the postal code field|برچسب فیلد کد پستی
timeout=How long “copied” stays (ms)|زمان نمایش «کپی شد» (میلی‌ثانیه)
remember=Key for remembering it was closed|کلیدی برای یادآوری بسته‌شدن
export-color=Ink color in the saved image|رنگ قلم در تصویر ذخیره‌شده
role-items=ARIA role of the list|نقش ARIA فهرست
no-now=Hide the Now button|بدون دکمهٔ اکنون
view=View|نما
start=Start|شروع
end=End|پایان
presets=Quick ranges|بازه‌های آماده
fiscal-presets=Fiscal year ranges|بازه‌های سال مالی
today=Today’s date|تاریخ امروز
accept=Accepted file types|نوع فایل‌های مجاز
max-size=Largest file size|بیشترین حجم فایل
max-files=Number of files|تعداد فایل
preview=Image preview|پیش‌نمایش عکس
max-dimension=Shrink images to (pixels)|کوچک کردن عکس تا چند پیکسل
quality=Image quality (0 to 1)|کیفیت عکس (۰ تا ۱)
swatches=Suggested colors|رنگ‌های پیشنهادی
show-contrast=Show contrast|نمایش تضاد رنگ
labels=Labels|برچسب‌ها
series=Series|سری‌ها
label-max=Longest label|بیشترین طول برچسب
height=Height|ارتفاع
area=Fill under the line|پر کردن زیر خط
total-label=Text in the center|متن وسط
percent=Percent sign|نمایش درصد
values=Values|مقدارها
year=Year|سال
per-view=Slides per view|تعداد اسلاید در هر نما
dots=Dots|نقطه‌های پایین
effect=Transition|نوع حرکت
autoplay=Autoplay (milliseconds)|پخش خودکار (میلی‌ثانیه)
lightbox=Open large on click|بزرگ‌نمایی با کلیک
selected=Selected item|مورد انتخاب‌شده
expanded=Open items|موردهای باز
collapsed=Collapsed|جمع‌شده
type=Type|نوع
clearable=Clear button|دکمهٔ پاک کردن
revealable=Show password button|دکمهٔ نمایش رمز
show-count=Character counter|شمارندهٔ نویسه
loading=Loading|در حال بارگذاری
optional=“Optional” mark|نشان اختیاری
maxlength=Longest text|بیشترین تعداد نویسه
minlength=Shortest text|کمترین تعداد نویسه
autoresize=Grow with the text|بلند شدن با متن
flush=No border|بدون حاشیه
dismissible=Close button|دکمهٔ بستن
days=Number of days|تعداد روز
booked=Booked times|نوبت‌های پر
closed=Closed on holidays|بسته در روزهای تعطیل
popular=Popular searches|جستجوهای پرطرفدار
suggestions=Suggestions|پیشنهادها
recent=Recent searches|جستجوهای اخیر
storage-key=Remember recent searches as|نام ذخیرهٔ جستجوهای اخیر
action=Results page address|نشانی صفحهٔ نتیجه
bill-id=Bill ID|شناسهٔ قبض
dot=Dot|نقطهٔ رنگی
square=Square corners|گوشهٔ کم
removable=Remove button|دکمهٔ حذف
remove-label=Text of the remove button|متن دکمهٔ حذف
src=Image address|نشانی عکس
brand=Brand color|رنگ برند
color=Color|رنگ
status=Status|وضعیت
status-label=Status text|متن وضعیت
more-label=Text for the rest|متن بقیهٔ موردها
vertical=Vertical|عمودی
width=Width|پهنا
circle=Circle|دایره
lines=Number of text lines|تعداد خط متن
heading-level=Heading level (1 to 6)|سطح عنوان (۱ تا ۶)
padding=Inner spacing|فاصلهٔ داخلی
flat=No shadow|بدون سایه
interactive=Hover effect|واکنش به ماوس
preset=Ready-made state|حالت آماده
bordered=Dashed border|قاب خط‌چین
change=Change (percent)|درصد تغییر
invert-trend=A decrease is good|کاهش خوب است
up-label=Text for increase|متن افزایش
down-label=Text for decrease|متن کاهش
flat-label=Text for no change|متن بدون تغییر
tinted=Tinted background|پس‌زمینهٔ رنگی
layout=Layout|چیدمان
icon=Icon|آیکون
warning=Warning from|مرز هشدار
critical=Critical from|مرز بحرانی
of=Word between value and total|کلمهٔ بین مقدار و سقف
ok-label=Text for the normal state|متن وضعیت عادی
warning-label=Text for the warning state|متن وضعیت هشدار
critical-label=Text for the critical state|متن وضعیت بحرانی
current=Current step|مرحلهٔ فعلی
complete-label=Text for a finished step|متن مرحلهٔ انجام‌شده
current-label=Text for the current step|متن مرحلهٔ فعلی
shape=Shape|شکل
loading-label=Text while loading|متن هنگام بارگذاری
toggle=On and off buttons|دکمه‌های روشن و خاموش
max-items=Most visible items|بیشترین مورد نمایش‌داده
separator=Separator|جداکننده
expand-label=Text of the “…” button|متن دکمهٔ «…»
checked=On|روشن
label-position=Label position|جای برچسب
invalid=Invalid|نامعتبر
indeterminate=Half-checked|نیمه‌انتخاب
native=Browser’s own list|فهرست خود مرورگر
side=Side|سمت
hide-title=Hide the title|پنهان کردن عنوان
snap-points=Stop heights (0 to 1)|ارتفاع‌های ایست (۰ تا ۱)
snap=First stop|ایست اولیه
show-close=Close button|دکمهٔ بستن
brand-href=Logo link|پیوند لوگو
sticky=Sticky|چسبان
centered=Centered links|پیوندها در وسط
floating=Floating|شناور
transparent=Transparent|شفاف
collapse-below=Collapse below|جمع شدن در صفحهٔ کوچک‌تر از
items=Items|موردها
view-all-href=“See all” link|پیوند «دیدن همه»
settings=Settings button|دکمهٔ تنظیمات
now=Current time|زمان فعلی
auto-scroll=Scroll to the newest|رفتن خودکار به آخرین پیام
time=Time|زمان
edited=Edited|ویرایش‌شده
copyable=Copy button|دکمهٔ کپی
copy-text=Text to copy|متن برای کپی
retry=Retry button|دکمهٔ تلاش دوباره
feedback=Like and dislike|دکمه‌های پسند
rated=Chosen rating|پسند انتخاب‌شده
show-label=Show the label|نمایش برچسب
streaming=Being written|در حال نوشتن
attach=Attach button (file types)|دکمهٔ پیوست (نوع فایل)
max-length=Longest text|بیشترین تعداد نویسه
max-rows=Most lines|بیشترین تعداد خط
show-hint=Show the hint|نمایش راهنما
text=Text|متن
speed=Speed|سرعت
cursor=Cursor|نشانگر
code=Code|کد
language=Language|زبان برنامه‌نویسی
filename=File name|نام فایل
line-numbers=Line numbers|شمارهٔ خط
highlight-lines=Highlighted lines|خط‌های برجسته
wrap=Wrap long lines|شکستن خط‌های بلند
highlight=Syntax colors|رنگ‌آمیزی کد
max-height=Largest height|بیشترین ارتفاع
addable=Add button|دکمهٔ افزودن
add-label=Text of the add button|متن دکمهٔ افزودن
events=Events|رویدادها
date=Date|تاریخ
start-hour=First hour|ساعت شروع
end-hour=Last hour|ساعت پایان
hour-height=Height of one hour|ارتفاع هر ساعت
images=Images|تصویرها
columns=Columns|تعداد ستون
aspect=Aspect ratio|نسبت تصویر
loop=Loop|تکرار از اول
thumbnails=Thumbnails|تصویرهای کوچک
level=Error correction level|سطح تصحیح خطا
margin=Empty margin|حاشیهٔ خالی
rounded=Rounded modules|خانه‌های گرد
tools=Toolbar buttons|دکمه‌های نوار ابزار
min-height=Smallest height|کمترین ارتفاع
validate-on=When to check|زمان بررسی
number=Card number|شمارهٔ کارت
iban=IBAN|شمارهٔ شبا
holder=Card holder|نام دارنده
expiry=Expiry date|تاریخ انقضا
masked=Hide middle digits|پنهان کردن رقم‌های میانی
logo=Logo|لوگو
amount=Amount|مبلغ
merchant=Merchant|پذیرنده
tracking-code=Tracking code|کد پیگیری
reference-id=Reference number|شمارهٔ مرجع
card-number=Card number|شمارهٔ کارت
gregorian=Gregorian date|تاریخ میلادی
max-ranges=Most ranges per day|بیشترین بازه در روز
allow-typed=Allow a typed signature|اجازهٔ امضای نوشتاری
alt=Image description|توضیح عکس
max-zoom=Largest zoom|بیشترین بزرگ‌نمایی
rotatable=Rotate button|دکمهٔ چرخش
tasks=Tasks|کارها
editable=Editable by visitors|قابل تغییر توسط بازدیدکننده
task-header=Title of the task column|عنوان ستون کارها
reschedule-menu=Click menu to change dates|منوی تغییر زمان با کلیک
signatures=Place for signatures|جای امضا
print-button=Print button|دکمهٔ چاپ
estimate-size=Estimated row height|ارتفاع تخمینی ردیف
fixed-size=Rows of equal height|ردیف‌های هم‌قد
gap=Gap|فاصله
overscan=Extra rows|ردیف‌های اضافه
has-more=More items remain|مورد بیشتری مانده
mode=Mode|حالت
root-margin=Load this far before the end|بارگذاری پیش از رسیدن به انتها
end-message=Message at the end|پیام پایان فهرست
pressed=On|روشن
menus=Menus|منوها
open-delay=Open delay (milliseconds)|تأخیر باز شدن (میلی‌ثانیه)
close-delay=Close delay (milliseconds)|تأخیر بسته شدن (میلی‌ثانیه)
card=Inside a card|داخل کارت
container=Container of the headings|بخش حاوی عنوان‌ها
headings=Which headings|کدام عنوان‌ها
offset=Height of a fixed header|ارتفاع سرتیتر ثابت
scroll-root=Scrolling container|بخش اسکرول‌شونده
plain=No frame|بدون قاب
trigger=Trigger character|نویسهٔ شروع
categories=Categories|دسته‌ها
recent-key=Remember recent emoji as|نام ذخیرهٔ ایموجی‌های اخیر
inline=Without a popup|بدون پنجرهٔ بازشو
min-time=Earliest time|زودترین ساعت
max-time=Latest time|دیرترین ساعت
default-time=Default time|ساعت پیش‌فرض
max-per-day=Most events per day|بیشترین رویداد در روز
context=Unchanged lines to show|خط‌های بدون تغییر اطراف
ignore-whitespace=Ignore spaces|نادیده گرفتن فاصله‌ها
json=JSON data|دادهٔ JSON
expand-depth=Open levels|تعداد سطح باز
root-name=Name of the root|نام ریشه
no-copy=Without the copy button|بدون دکمهٔ کپی
no-controls=Without the toolbar|بدون نوار ابزار
label-width=Label width|پهنای برچسب
empty=Mark for an empty value|نشانهٔ مقدار خالی
change-on-select=Every level can be chosen|هر سطح قابل انتخاب است
level-labels=Column names|نام ستون‌ها
check-strategy=Which values to send|کدام مقدارها فرستاده شود
selectable-parents=Parents can be chosen|والدها قابل انتخاب‌اند
max-tags=Most visible tags|بیشترین برچسب نمایش‌داده
source-title=Title of the first list|عنوان فهرست اول
target-title=Title of the second list|عنوان فهرست دوم
show-move-all=Move all buttons|دکمه‌های انتقال همه
fields=Fields|فیلدها
max-depth=Nesting depth|عمق گروه‌های تودرتو
symbols=Symbols instead of words|نماد به‌جای کلمه
aria-label=Name for screen readers|نام برای صفحه‌خوان`;
export const ATTR_LABELS = Object.fromEntries(LABELS.trim().split("\n").map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));

/** نام دقیق‌تر یک ویژگی در یک عنصر مشخص */
export const LABELS_FOR = {
  "badge.max": "Largest number written in full|بزرگ‌ترین عددی که کامل نوشته می‌شود",
  "popover.offset": "Distance from the button (pixels)|فاصله از دکمه (پیکسل)",
  "tree-view.checked": "Checked items|موردهای تیک‌خورده",
  "splitter.collapsible": "Panel that can close|پنلی که بسته می‌شود",
  "money.value": "Amount|مبلغ", "money.from": "The amount is in|واحد مبلغ واردشده", "money.unit": "Show in|نمایش به",
  "countdown.to": "End time|زمان پایان", "copy-button.value": "Text to copy|متن برای کپی", "copy-button.target": "Or copy the text of (selector)|یا کپی متن این بخش (سلکتور)",
  "button.target": "Open the link in|باز شدن پیوند در", "stat-card.value": "Number|عدد", "qr-code.value": "Text or link|متن یا پیوند",
  "stepper.steps": "Steps|مرحله‌ها", "receipt.rows": "Extra rows|ردیف‌های دیگر", "avatar.name": "Person’s name|نام شخص",
  "chat-message.name": "Sender’s name|نام فرستنده", "chat-message.from": "Sender|فرستنده", "typing-indicator.name": "Person’s name|نام شخص",
  "meter.value": "Value|مقدار", "progress.value": "Value|مقدار", "toggle.value": "Value|مقدار", "progress.max": "Total|مقدار کامل", "meter.max": "Total|مقدار کامل",
  "avatar-group.max": "Most visible people|بیشترین آواتار نمایش‌داده", "iran-map.steps": "Number of color steps|تعداد پله‌های رنگ",
  "address-form.legend": "Group title|عنوان گروه", "iran-map.legend": "Color legend|راهنمای رنگ", "invoice.data": "Invoice data|دادهٔ فاکتور",
  "password-strength.for": "ID of the password field|شناسهٔ فیلد رمز", "gallery.max": "Most visible images|بیشترین تصویر نمایش‌داده",
  "rating.max": "Number of stars|تعداد ستاره", "tag-input.max": "Most tags|بیشترین برچسب", "tag-input.tone": "Tag color|رنگ برچسب‌ها", "multi-select.max": "Most choices|بیشترین انتخاب",
  "navigation-bar.value": "Current page at first|مقصد فعال در شروع", "gauge.value": "Value|مقدار", "gauge.max": "Top of the scale|بیشترین مقدار", "persona.name": "Person’s name|نام شخص",
  "wheel-picker.columns": "Columns data|دادهٔ ستون‌ها", "activity-rings.rings": "Rings data|دادهٔ حلقه‌ها", "activity-rings.legend": "Place of the legend|جای راهنما", "activity-rings.size": "Diameter|قطر",
  "info-label.info-label": "Button name for screen readers|نام دکمه برای صفحه‌خوان",
  "tabs.value": "Open tab at first|تب باز در شروع", "segmented-control.value": "Chosen value at first|گزینهٔ انتخاب‌شده در شروع",
};

/** ویژگی‌های فنی که بیشتر کاربران لازم ندارند؛ در بخش «تنظیمات فنی» می‌آیند */
export const TECHNICAL = new Set(
  "label-province label-city label-street label-plaque label-unit label-postal-code delay timeout remember role-items name aria-label aria-describedby aria-controls aria-expanded aria-haspopup aria-pressed autocomplete inputmode pattern spellcheck dir form rel download title for minlength storage-key recent-key root-margin estimate-size overscan now refresh trigger level scroll-root container headings open-delay close-delay close-label initial-focus remove-label open-label expand-label more-label up-label down-label flat-label ok-label warning-label critical-label complete-label current-label status-label loading-label copied-label level-labels hour-height native".split(" "),
);

// ---------- گزینه‌ها ----------

const OPTIONS_TEXT = `
plus=Plus and minus|به‌علاوه و منها
wave=Wave|موج
pulse=Pulse|تپش آرام
star=Star|ستاره
dashed=Dashed|خط‌چین
center=Center|وسط
tinted=Tinted|رنگی ملایم
bar=Thin bar|نوار باریک
numbers=Numbers|شماره
compact=Compact|فشرده
alternate=Both sides|یکی در میان
simple=Simple|ساده
pages=Page numbers|شمارهٔ صفحه‌ها
dots=Dots|نقطه‌ها
ring=Ring|حلقه
heart=Heart|قلب
contained=Inside a bar|داخل نوار
dot=Dot|نقطه
chips=Chips|چیپ
labels=With text|با متن
icons=Icons only|فقط آیکون
glitch=Glitch|گلیچ
bubble=Bubble|حباب
enclosed=Joined to the panel|چسبیده به پنل
scroll=Scroll sideways|اسکرول افقی
menu=“More” menu|منوی «بیشتر»
wrap=Next line|رفتن به خط بعد
subtle=Same color as the text|هم‌رنگ متن
standalone=On its own|تنها
selected=Only the current one|فقط مورد فعلی
never=Never|هیچ‌وقت
surface=White|سفید
arc=Arc|کمان
half=Half circle|نیم‌دایره
side=Beside|کنار
hidden=Hidden|پنهان
card=Card|کارت
fa=Persian|فارسی
latin=Latin|لاتین
xs=Very small|خیلی کوچک
sm=Small|کوچک
md=Medium|متوسط
lg=Large|بزرگ
xl=Very large|خیلی بزرگ
2xl=Huge|بسیار بزرگ
full=Full|کامل
linear=Linear|خطی
quantile=Equal groups|گروه‌های مساوی
toman=Toman|تومان
rial=Rial|ریال
numeric=Numeric|عددی
long=Long|بلند
blocks=Blocks|بلوکی
danger=Danger|خطر
start=Start|شروع
end=End|پایان
top=Top|بالا
bottom=Bottom|پایین
line=Underline|خط زیر
pill=Pill|قرصی
segmented=Segmented|یکپارچه
vertical=Vertical|عمودی
horizontal=Horizontal|افقی
bottom-start=Below, start side|پایین، سمت شروع
bottom-end=Below, end side|پایین، سمت پایان
top-start=Above, start side|بالا، سمت شروع
top-end=Above, end side|بالا، سمت پایان
always=Always|همیشه
hour=Hour|ساعت
minute=Minute|دقیقه
pie=Pie|دایره‌ای
brand=Brand|برند
success=Success|موفق
error=Error|خطا
neutral=Neutral|خنثی
info=Info|اطلاع
warning=Warning|هشدار
slide=Slide|لغزش
fade=Fade|محو شدن
code=Code|کد
soft=Soft|ملایم
solid=Solid|توپر
outline=Outline|خط دور
auto=Automatic|خودکار
online=Online|آنلاین
offline=Offline|آفلاین
busy=Busy|مشغول
away=Away|بیرون
outlined=Outlined|با خط دور
elevated=Raised|برجسته
filled=Filled|پرشده
none=None|هیچ
no-data=No data|بدون داده
no-results=No results|بدون نتیجه
no-access=No access|بدون دسترسی
done=Done|انجام شد
banner=Banner|نواری
circular=Circular|حلقه‌ای
primary=Primary|اصلی
secondary=Secondary|دومی
tertiary=Text only|فقط متن
ghost=Text only, brand color|فقط متن، رنگ برند
link=Link|پیوند
danger-secondary=Danger, light|خطر، ملایم
square=Square|مربع
single=One|یکی
multiple=Several|چندتا
chevron=Arrow|پیکان
slash=Slash|خط مورب
list=List|فهرست
inline=In one row|در یک ردیف
cards=Cards|کارتی
user=Visitor|کاربر
assistant=Support|پشتیبان
system=System|سامانه
week=Week|هفته
day=Day|روز
month=Month|ماه
blur=On leaving the field|هنگام خروج از فیلد
change=On every change|با هر تغییر
submit=On submit|هنگام ارسال
failed=Failed|ناموفق
pending=Pending|در انتظار
rect=Rectangle|مستطیل
circle=Circle|دایره
button=With a button|با دکمه
payment-success=Payment succeeded|پرداخت موفق
payment-failed=Payment failed|پرداخت ناموفق
unified=One column|یک ستونی
split=Two columns|دو ستونی
plain=Simple|ساده
bordered=With borders|با خط دور
child=Only the last level|فقط آخرین سطح
parent=Only the parents|فقط والدها
all=All|همه
true=Yes|بله
text=Text|متن
email=Email|ایمیل
tel=Phone|تلفن
url=Web address|نشانی وب
password=Password|رمز عبور
number=Number|عدد
search=Search|جستجو
reset=Reset|پاک کردن فرم
_blank=New tab|زبانهٔ تازه
_self=Same tab|همین زبانه
read=Seen|دیده‌شده
sent=Sent|ارسال‌شده
delivered=Delivered|تحویل‌شده
sending=Sending|در حال ارسال
tile=Tilework|کاشی
aurora=Aurora|شفق
holo=Hologram|هولوگرام
metal=Metal|فلز
minimal=Minimal|مینیمال
damavand=Damavand|دماوند
shamsa=Shamsa|شمسه
geometric=Geometric|هندسی
banknote=Banknote|اسکناس
poster=Poster|پوستر
night=Night|شب`;
export const OPTION_LABELS = Object.fromEntries(OPTIONS_TEXT.trim().split("\n").map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));

/** گزینه‌های ویژگی‌هایی که مستندات برایشان فهرست ندارد. کلید: «عنصر.ویژگی» یا فقط «ویژگی» */
const SML = ["sm", "md", "lg"];
export const OPTIONS = {
  size: SML, "otp.size": ["sm", "md"], "copy-button.size": ["xs", ...SML, "xl"], "copy-button.variant": ["primary", "secondary", "outline", "tertiary"],
  "toggle.size": ["sm", "md"], "toggle-group.size": ["sm", "md"], "toggle.variant": ["outline"], "toggle-group.variant": ["outline"], "toggle-group.orientation": ["horizontal", "vertical"],
  "input.type": ["text", "email", "tel", "url", "password", "number", "search"], "button.type": ["button", "submit", "reset"], "button.target": ["_self", "_blank"],
  "toaster.placement": ["top-start", "top-end", "bottom-start", "bottom-end"], digits: ["fa", "latin"], "chat-message.status": ["sending", "sent", "delivered", "read", "error"],
  "tag-input.tone": ["neutral", "brand", "info", "success", "warning", "error"],
  "countdown.variant": ["blocks"], "pie-chart.variant": ["pie"], "iran-map.scale": ["linear", "quantile"], "toc.container": null, "toc.headings": null, "toc.scroll-root": null,
};
/** این‌ها متن یا عددند، نه size به معنی کوچک و بزرگ */
/** مقدار شروع، وقتی نمونهٔ مستندات آن را ندارد و ویجت بدونش خالی می‌ماند */
export const DEFAULTS = { "sparkline.values": "12, 18, 15, 22, 19, 27, 31" };

export const NOT_OPTIONS = new Set(["pie-chart.size", "splitter.size", "qr-code.size", "activity-rings.size"]);

// ---------- فیلدهای بدون کد ----------
//
// هر عنصر فهرستی از بخش‌هاست:
//   repeater: سطرهایی که در المنتور اضافه، حذف و جابه‌جا می‌شوند
//   fields:   چند فیلد تکی
// to: "html" (با tpl)، { attr } یا { prop } (با map به JSON). group: موردهای هم‌نام پشت هم در یک پوشش؛ tree: تودرتو با «سطح».
//
// قالب: {{x}} امن‌شده، {{{x}}} HTML (بعد از wp_kses)، {{a|b}} اولین پر، {{#x}}…{{/x}} اگر پر باشد، {{^x}}…{{/x}} اگر خالی باشد.

const f = (type, label, more = {}) => ({ type, label, ...more });
const text = (l, m) => f("text", l, m);
const area = (l, m) => f("textarea", l, m);
const html = (l, m) => f("html", l, m);
const num = (l, m) => f("number", l, m);
const sw = (l, m) => f("switch", l, m);
const sel = (l, options, m) => f("select", l, { options, ...m });
const url = (l, m) => f("url", l, m);
const img = (l, m) => f("image", l, m);
const color = (l, m) => f("color", l, m);

const TITLE = text("Title|عنوان");
const TEXT = text("Text|متن");
const VALUE = text("Value (optional)|مقدار (اختیاری)", { help: "Sent with the form. Empty: the text itself.|با فرم فرستاده می‌شود؛ خالی یعنی خود متن." });
const DESC = text("Description|توضیح");
const LINK = url("Link|پیوند");
const OFF = sw("Disabled|غیرفعال");
const ON = sw("Chosen at first|انتخاب‌شده در شروع");
const GROUP = text("Group|گروه", { help: "Rows with the same group are shown together.|سطرهای هم‌گروه کنار هم می‌آیند." });
const LEVEL = sel("Level|سطح", ["1", "2", "3", "4"], { default: "1", help: "Level 2 goes under the level 1 row above it.|سطح ۲ زیرمجموعهٔ سطح ۱ بالای خودش می‌شود." });
const TONE = sel("Tone|رنگ معنایی", ["neutral", "brand", "info", "success", "warning", "error"]);
const COLOR = color("Color|رنگ");
const DATE = (l = "Date|تاریخ") => f("date", l);
const DATETIME = (l) => f("datetime", l);

const repeater = (id, label, title, fields, rows, rest) => ({ kind: "repeater", id, label, title, fields, rows, ...rest });
const fields = (id, label, fs, rest) => ({ kind: "fields", id, label, fields: fs, ...rest });

const LINKATTR = ' href="{{link}}"{{#link_blank}} target="_blank" rel="noopener"{{/link_blank}}';
/** دکمه‌های آماده؛ slot جای نشستن داخل کامپوننت است و close دکمه را به بستن پنجره وصل می‌کند */
const buttons = (rows, { slot, close, label = "Buttons|دکمه‌ها", size = "" } = {}) => {
  const inner = `class="k-btn k-btn--{{variant|secondary}}${size}"`;
  return repeater("buttons", label, "text", {
    text: TEXT, link: LINK, variant: sel("Style|ظاهر", ["primary", "secondary", "outline", "tertiary", "danger"], { default: "secondary" }),
    ...(close ? { close: sw("Closes the window|پنجره را می‌بندد", { default: true }) } : {}),
  }, rows, {
    to: "html",
    tpl: `{{#link}}<a ${inner}${LINKATTR}>{{text}}</a>{{/link}}{{^link}}<button type="button" ${inner}${close ? '{{#close}} data-kashi-close="{{text}}"{{/close}}' : ""}>{{text}}</button>{{/link}}`,
    ...(slot ? { wrap: [`<div slot="${slot}" style="display:flex;flex-wrap:wrap;gap:0.5rem">`, "</div>"] } : {}),
  });
};
const body = (label, def, control = html) => fields("body", "Content|محتوا", { body: control(label, { default: def }) }, { to: "html", tpl: control === html ? "{{{body}}}" : "{{body}}" });
/** دکمه‌ای که بیرون از عنصر می‌نشیند و پنجره، تور یا پالت را باز می‌کند */
const opener = (def, attr = "data-kashi-open") => ({
  kind: "opener", id: "opener", label: "Open button|دکمهٔ باز کردن", attr,
  fields: {
    opener_text: text("Button text|متن دکمه", { default: def, help: "Empty: no button; open it from a button of your own.|خالی یعنی بدون دکمه؛ با دکمهٔ خودتان بازش کنید." }),
    opener_variant: sel("Button style|ظاهر دکمه", ["primary", "secondary", "outline", "tertiary", "danger"], { default: "primary" }),
  },
});
const trigger = (def) => fields("trigger", "Trigger|دکمهٔ اصلی", { trigger: text("Button text|متن دکمه", { default: def }), trigger_variant: sel("Button style|ظاهر دکمه", ["primary", "secondary", "outline", "tertiary"], { default: "secondary" }) }, { to: "html", tpl: '<button type="button" class="k-btn k-btn--{{trigger_variant|secondary}}">{{trigger}}</button>' });

const OPTION_TPL = '<option value="{{value|text}}"{{#description}} data-description="{{description}}"{{/description}}{{#badge}} data-badge="{{badge}}"{{/badge}}{{#on}} selected{{/on}}{{#off}} disabled{{/off}}>{{text}}</option>';
const choices = (rows, { group, on, extra = {}, tpl = OPTION_TPL } = {}) =>
  repeater("options", "Options|گزینه‌ها", "text", { text: TEXT, value: VALUE, description: DESC, ...(group ? { group: GROUP } : {}), ...extra, ...(on ? { on: ON } : {}), off: OFF }, rows, {
    to: "html", tpl, ...(group ? { group: "group", groupWrap: ['<optgroup label="{{group}}">', "</optgroup>"] } : {}),
  });
const tree = (rows, tpl, extra = {}) => repeater("items", "Items|موردها", "text", { text: TEXT, level: LEVEL, ...extra, value: VALUE, off: OFF }, rows, { to: "html", tree: "level", tpl, treeWrap: ["<ul>", "</ul>"], wrap: ["<ul>", "</ul>"] });
const points = (rows, attr = "data") => repeater("points", "Data|داده", "label", { label: text("Name|نام"), value: num("Number|عدد") }, rows, { to: { attr }, map: { label: "label", value: "value" } });
const series = (labels, rows) => [
  fields("axis", "Horizontal axis|محور افقی", { axis: area("Names, one per line|نام‌ها، هر خط یکی", { default: labels }) }, { to: { attr: "labels" }, shape: "lines" }),
  repeater("series", "Lines|سری‌ها", "name", { name: text("Name|نام"), values: text("Numbers, separated by commas|عددها، جدا با ویرگول") }, rows, { to: { attr: "series" }, map: { name: "name", values: "values:numbers" } }),
];
const MENU_FIELDS = { text: TEXT, value: VALUE, link: LINK, shortcut: text("Keyboard shortcut|میان‌بر صفحه‌کلید"), danger: sw("Red (dangerous)|قرمز (خطرناک)"), line: sw("Line before it|خط جداکننده بالای آن"), off: OFF };
const MENU_TPL = '{{#line}}<hr>{{/line}}{{#link}}<a' + LINKATTR + '>{{text}}</a>{{/link}}{{^link}}<button type="button" data-value="{{value|text}}"{{#shortcut}} data-shortcut="{{shortcut}}"{{/shortcut}}{{#danger}} data-tone="danger"{{/danger}}{{#off}} disabled{{/off}}>{{text}}</button>{{/link}}';
const menuRows = [{ text: "ویرایش", value: "edit", shortcut: "⌘E" }, { text: "کپی", value: "copy", shortcut: "⌘C" }, { text: "حذف", value: "delete", danger: true, line: true }];
const PROVINCES = "آذربایجان شرقی|آذربایجان غربی|اردبیل|اصفهان|البرز|ایلام|بوشهر|تهران|چهارمحال و بختیاری|خراسان جنوبی|خراسان رضوی|خراسان شمالی|خوزستان|زنجان|سمنان|سیستان و بلوچستان|فارس|قزوین|قم|کردستان|کرمان|کرمانشاه|کهگیلویه و بویراحمد|گلستان|گیلان|لرستان|مازندران|مرکزی|هرمزگان|همدان|یزد".split("|");
const PARTY = (who, name, code) => ({ [`${who}_name`]: text("Name|نام", { default: name }), [`${who}_code`]: text("Economic code|کد اقتصادی", { default: code }), [`${who}_national`]: text("National ID|شناسهٔ ملی"), [`${who}_postal`]: text("Postal code|کد پستی"), [`${who}_phone`]: text("Phone|تلفن"), [`${who}_address`]: area("Address|نشانی") });
const partyMap = (who) => ({ [`${who}.name`]: `${who}_name`, [`${who}.economicCode`]: `${who}_code`, [`${who}.nationalId`]: `${who}_national`, [`${who}.postalCode`]: `${who}_postal`, [`${who}.phone`]: `${who}_phone`, [`${who}.address`]: `${who}_address` });
const CELLS = [1, 2, 3, 4, 5, 6, 7, 8];

/** آیکون‌های آماده برای نوار پیمایش و دکمهٔ شناور؛ کاربر از فهرست انتخاب می‌کند و SVG لازم ندارد */
const ICON_SET = {
  home: ["Home|خانه", '<path d="M3.5 8.5 10 3l6.5 5.5V16a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z"/>'],
  search: ["Search|جستجو", '<circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.3 3.3"/>'],
  cart: ["Shopping bag|سبد خرید", '<path d="M4 6.5h12l-1 10H5ZM7 6.5a3 3 0 0 1 6 0"/>'],
  user: ["Person|شخص", '<circle cx="10" cy="6.5" r="3"/><path d="M4 16.5c1-3 3.3-4 6-4s5 1 6 4"/>'],
  chat: ["Chat|گفتگو", '<path d="M3.5 5.5a1.5 1.5 0 0 1 1.5-1.5h10a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 15 14H9l-3.5 3v-3H5a1.5 1.5 0 0 1-1.5-1.5Z"/>'],
  phone: ["Phone|تلفن", '<path d="M6.5 3 8 6.5 6.2 8a9 9 0 0 0 5.8 5.8l1.5-1.8 3.5 1.5v2A1.5 1.5 0 0 1 15.5 17C9 17 3 11 3 4.5A1.5 1.5 0 0 1 4.5 3Z"/>'],
  heart: ["Favorites|علاقه‌مندی", '<path d="M10 16.5S3.5 12.5 3.5 7.8A3.3 3.3 0 0 1 10 6.5a3.3 3.3 0 0 1 6.5 1.3c0 4.7-6.5 8.7-6.5 8.7Z"/>'],
  grid: ["Categories|دسته‌ها", '<path d="M3.5 3.5h5v5h-5ZM11.5 3.5h5v5h-5ZM3.5 11.5h5v5h-5ZM11.5 11.5h5v5h-5Z"/>'],
  plus: ["Plus|به‌علاوه", '<path d="M10 4v12M4 10h12"/>'],
};
const iconSel = (def) => sel("Icon|آیکون", Object.keys(ICON_SET), { default: def, optionLabels: Object.fromEntries(Object.entries(ICON_SET).map(([k, [l]]) => [k, l])) });
const ICON_TPL = Object.entries(ICON_SET).map(([k, [, d]]) => `{{#icon=${k}}}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>{{/icon=${k}}}`).join("");

export const STRUCT = {
  accordion: [repeater("items", "Rows|ردیف‌ها", "title", { title: TITLE, content: html("Content|محتوا"), description: text("Text under the title|متن زیر عنوان"), open: sw("Open at first|باز در شروع") }, [
    { title: "ارسال چقدر طول می‌کشد؟", content: "تهران یک روز کاری، شهرستان دو تا چهار روز.", open: true }, { title: "می‌توانم سفارش را لغو کنم؟", content: "تا پیش از ارسال، از صفحهٔ سفارش‌ها." }, { title: "بازگشت کالا چطور است؟", content: "تا ۷ روز پس از تحویل." },
  ], { to: "html", tpl: '<section data-title="{{title}}"{{#description}} data-description="{{description}}"{{/description}}{{#open}} data-open{{/open}}>{{{content}}}</section>' })],
  tabs: [repeater("items", "Tabs|تب‌ها", "title", { title: TITLE, content: html("Content|محتوا") }, [
    { title: "پروفایل", content: "نام، تصویر و نام کاربری." }, { title: "امنیت", content: "رمز عبور و ورود دومرحله‌ای." }, { title: "اعلان‌ها", content: "پیامک و ایمیل." },
  ], { to: "html", tpl: '<section data-tab="{{title}}">{{{content}}}</section>' })],
  button: [fields("body", "Text|متن", { body: text("Button text|متن دکمه", { default: "ذخیره" }) }, { to: "html", tpl: "{{body}}" })],
  "button-group": [repeater("buttons", "Buttons|دکمه‌ها", "text", { text: TEXT, value: VALUE, on: ON, off: OFF }, [{ text: "راست", value: "right", on: true }, { text: "وسط", value: "center" }, { text: "چپ", value: "left" }], { to: "html", tpl: '<button type="button" class="k-btn k-btn--secondary" data-value="{{value|text}}"{{#on}} aria-pressed="true"{{/on}}{{#off}} disabled{{/off}}>{{text}}</button>' })],
  badge: [body("Text|متن", "فعال", text)],
  alert: [body("Text|متن", "تأیید بانک ممکن است تا ۷۲ ساعت طول بکشد."), buttons([{ text: "پیگیری" }], { slot: "actions", size: " k-btn--sm" })],
  banner: [body("Text|متن", "نسخهٔ تازه منتشر شد."), buttons([{ text: "ببینید" }], { slot: "actions", size: " k-btn--sm" })],
  card: [
    fields("media", "Image|تصویر", { image: img("Image|تصویر") }, { to: "html", tpl: '{{#image}}<img class="k-card__media" src="{{image}}" alt="{{image_alt}}" style="width:100%;height:auto;margin-bottom:1rem">{{/image}}' }),
    body("Text|متن", "۱۲ ماه دسترسی کامل به همهٔ امکانات، با پشتیبانی تلفنی."), buttons([{ text: "تمدید", variant: "primary" }], { slot: "footer", size: " k-btn--sm" }),
  ],
  "empty-state": [buttons([{ text: "پاک کردن فیلترها" }], { slot: "actions", size: " k-btn--sm" })],
  result: [buttons([{ text: "مشاهدهٔ سفارش", variant: "primary" }, { text: "بازگشت به فروشگاه" }], { slot: "actions" })],
  receipt: [
    repeater("rows", "Extra rows|ردیف‌های دیگر", "title", { title: TITLE, value: text("Value|مقدار") }, [], { to: { attr: "rows" }, map: { 0: "title", 1: "value" }, shape: "pairs" }),
    buttons([{ text: "بازگشت به فروشگاه", variant: "primary" }], { size: " k-btn--block" }),
  ],
  dialog: [opener("حذف سفارش"), body("Text|متن", ""), buttons([{ text: "انصراف", variant: "secondary", close: true }, { text: "حذف", variant: "danger", close: true }], { slot: "footer", close: true })],
  drawer: [opener("باز کردن فیلترها"), body("Content|محتوا", "محتوای کشو…"), buttons([{ text: "انصراف", variant: "secondary", close: true }, { text: "اعمال", variant: "primary", close: true }], { slot: "footer", close: true })],
  "bottom-sheet": [opener("انتخاب روش پرداخت"), body("Content|محتوا", "درگاه بانکی، کیف پول یا پرداخت در محل.")],
  tooltip: [trigger("ذخیره")],
  popover: [trigger("فیلتر"), body("Content|محتوا", "محتوای پنجرهٔ کوچک…")],
  "hover-card": [
    fields("anchor", "Link|پیوند", { anchor: text("Link text|متن پیوند", { default: "عطیه عبائیان" }), link: LINK }, { to: "html", tpl: '<a href="{{link|#}}"{{#link_blank}} target="_blank" rel="noopener"{{/link_blank}}>{{anchor}}</a>' }),
    fields("card", "Card|کارت", { card_title: text("Title|عنوان", { default: "عطیه عبائیان" }), card_body: html("Text|متن", { default: "طراح محصول. عضو تیم از مهر ۱۴۰۲." }) }, { to: "html", tpl: '<div slot="card"><p class="k-hovercard__title">{{card_title}}</p><div class="k-hovercard__body">{{{card_body}}}</div></div>' }),
  ],
  "dropdown-menu": [trigger("بیشتر"), repeater("items", "Menu items|موردهای منو", "text", MENU_FIELDS, menuRows, { to: "html", tpl: MENU_TPL })],
  "context-menu": [
    fields("body", "Right-click area|بخش کلیک راست", { body: html("Content|محتوا", { default: "روی این کارت راست‌کلیک کنید" }) }, { to: "html", tpl: '<div class="k-card" tabindex="0" style="padding: 2rem; text-align: center">{{{body}}}</div>' }),
    repeater("items", "Menu items|موردهای منو", "text", MENU_FIELDS, menuRows, { to: "html", tpl: MENU_TPL, wrap: ["<div data-menu>", "</div>"] }),
  ],
  menubar: [repeater("items", "Menus|منوها", "text", { text: TEXT, level: sel("Level|سطح", ["1", "2"], { default: "1", help: "1 is a menu, 2 is an item under it.|۱ خود منو است و ۲ موردی زیر آن." }), link: LINK, shortcut: text("Keyboard shortcut|میان‌بر صفحه‌کلید"), off: OFF }, [
    { text: "فایل", level: "1" }, { text: "سند تازه", level: "2", shortcut: "Ctrl+N" }, { text: "ذخیره", level: "2", shortcut: "Ctrl+S" }, { text: "ویرایش", level: "1" }, { text: "برگرداندن", level: "2", shortcut: "Ctrl+Z" },
  ], { to: { attr: "menus" }, tree: "level", children: "items", map: { label: "text", href: "link", shortcut: "shortcut", disabled: "off" } })],
  navbar: [
    fields("brand", "Logo|لوگو", { brand_image: img("Logo image|تصویر لوگو"), brand_text: text("Name|نام", { default: "کاشی" }) }, { to: "html", tpl: '{{#brand_image}}<img slot="brand" src="{{brand_image}}" alt="{{brand_text}}" style="height:2rem;width:auto">{{/brand_image}}{{^brand_image}}<strong slot="brand">{{brand_text}}</strong>{{/brand_image}}' }),
    repeater("items", "Links|پیوندها", "text", { text: TEXT, link: LINK, badge: text("Badge|نشان"), on: sw("Current page|صفحهٔ فعلی") }, [{ text: "خانه", on: true }, { text: "محصولات" }, { text: "قیمت‌ها", badge: "جدید" }], { to: "html", tpl: '<a href="{{link|#}}"{{#link_blank}} target="_blank" rel="noopener"{{/link_blank}}{{#badge}} data-badge="{{badge}}"{{/badge}}{{#on}} aria-current="page"{{/on}}>{{text}}</a>' }),
    repeater("buttons", "Buttons|دکمه‌ها", "text", { text: TEXT, link: LINK, variant: sel("Style|ظاهر", ["primary", "secondary", "outline", "tertiary"], { default: "primary" }) }, [{ text: "ورود", variant: "primary" }], { to: "html", tpl: '<a slot="actions" class="k-btn k-btn--{{variant|primary}} k-btn--sm" href="{{link|#}}"{{#link_blank}} target="_blank" rel="noopener"{{/link_blank}}>{{text}}</a>' }),
  ],
  "side-nav": [repeater("items", "Items|موردها", "text", { text: TEXT, level: sel("Level|سطح", ["1", "2"], { default: "1", help: "Level 2 goes under the level 1 row above it.|سطح ۲ زیرمجموعهٔ سطح ۱ بالای خودش می‌شود." }), link: LINK, on: sw("Current page|صفحهٔ فعلی") }, [
    { text: "داشبورد", level: "1", on: true }, { text: "سفارش‌ها", level: "1" }, { text: "همه", level: "2" }, { text: "در انتظار", level: "2" },
  ], {
    to: "html", tree: "level", treeWrap: ['<ul class="k-sidenav__sub" id="{{uid}}" role="list" hidden>', "</ul>"], wrap: ['<nav class="k-sidenav" aria-label="اصلی"><ul class="k-sidenav__group" role="list">', "</ul></nav>"],
    tpl: '<li>{{#children}}<button type="button" class="k-sidenav__item" aria-expanded="false" aria-controls="{{uid}}"><span class="k-sidenav__text">{{text}}</span></button>{{{children}}}{{/children}}{{^children}}<a class="k-sidenav__item" href="{{link|#}}"{{#on}} aria-current="page"{{/on}}><span class="k-sidenav__text">{{text}}</span></a>{{/children}}</li>',
  })],
  breadcrumb: [repeater("items", "Path|مسیر", "text", { text: TEXT, link: LINK }, [{ text: "خانه", link: "/" }, { text: "فروشگاه", link: "/shop/" }, { text: "کفش" }], { to: "html", tpl: "{{#link}}<a" + LINKATTR + ">{{text}}</a>{{/link}}{{^link}}<span>{{text}}</span>{{/link}}" })],
  stepper: [repeater("items", "Steps|مرحله‌ها", "text", { text: TEXT, description: DESC }, [{ text: "سبد خرید" }, { text: "نشانی", description: "تهران، خیابان ولیعصر" }, { text: "پرداخت" }], { to: "html", tpl: '<li{{#description}} data-description="{{description}}"{{/description}}>{{text}}</li>' })],
  timeline: [repeater("items", "Events|رویدادها", "title", { title: TITLE, time: text("Time|زمان"), tone: TONE, content: html("Text|متن") }, [
    { title: "سفارش ثبت شد", time: "ساعت ۹:۱۵", tone: "brand" }, { title: "پرداخت تأیید شد", time: "ساعت ۹:۱۶", tone: "success" }, { title: "یادداشت فروشنده", time: "ساعت ۱۰:۴۰", content: "بسته‌بندی کادویی انجام شود." },
  ], { to: "html", tpl: '<div data-title="{{title}}"{{#time}} data-time="{{time}}"{{/time}}{{#tone}} data-tone="{{tone}}"{{/tone}}>{{{content}}}</div>' })],
  carousel: [repeater("items", "Slides|اسلایدها", "title", { image: img("Image|تصویر"), title: TITLE, content: html("Text|متن"), link: LINK }, [{ title: "محصول ۱" }, { title: "محصول ۲" }, { title: "محصول ۳" }, { title: "محصول ۴" }], {
    to: "html", tpl: '<div class="k-card" style="padding: 1.5rem">{{#image}}<img src="{{image}}" alt="{{image_alt|title}}" style="width:100%;height:auto;border-radius:0.5rem">{{/image}}{{#title}}<h3 class="k-card__title">{{#link}}<a' + LINKATTR + ">{{title}}</a>{{/link}}{{^link}}{{title}}{{/link}}</h3>{{/title}}{{{content}}}</div>",
  })],
  gallery: [repeater("items", "Images|تصویرها", "caption", { image: img("Image|تصویر"), caption: text("Caption|زیرنویس") }, [{ image: "@sample", caption: "تصویر ۱" }, { image: "@sample", caption: "تصویر ۲" }, { image: "@sample", caption: "تصویر ۳" }], { to: "html", tpl: '{{#image}}<img src="{{image}}" alt="{{image_alt|caption}}"{{#caption}} data-caption="{{caption}}"{{/caption}}>{{/image}}' })],
  "avatar-group": [repeater("items", "People|افراد", "name", { name: text("Name|نام"), image: img("Image|تصویر") }, [{ name: "مریم کاظمی" }, { name: "رضا احمدی" }, { name: "نگار صادقی" }, { name: "حسین نوری" }], { to: "html", tpl: '<kashi-avatar name="{{name}}" color="auto"{{#image}} src="{{image}}"{{/image}}></kashi-avatar>' })],
  "chip-group": [repeater("items", "Chips|چیپ‌ها", "text", { text: TEXT, value: VALUE, count: text("Count|تعداد"), on: ON }, [{ text: "همه", value: "all", on: true }, { text: "تازه‌ها", value: "new", count: "12" }, { text: "تخفیف‌دار", value: "sale", count: "5" }], { to: "html", tpl: '<button type="button" data-value="{{value|text}}"{{#count}} data-count="{{count}}"{{/count}}{{#on}} data-pressed{{/on}}>{{text}}</button>' })],
  toggle: [body("Text|متن", "پررنگ", text)],
  "toggle-group": [repeater("items", "Buttons|دکمه‌ها", "text", { text: TEXT, value: VALUE }, [{ text: "راست", value: "right" }, { text: "وسط", value: "center" }, { text: "چپ", value: "left" }], { to: "html", tpl: '<kashi-toggle value="{{value|text}}">{{text}}</kashi-toggle>' })],
  toolbar: [repeater("items", "Buttons|دکمه‌ها", "text", { text: TEXT, kind: sel("Kind|نوع", ["button", "toggle", "line", "space"], { default: "button", optionLabels: { button: "Button|دکمه", toggle: "On and off|روشن و خاموش", line: "Line|خط جداکننده", space: "Empty space|فضای خالی" } }), value: VALUE, variant: sel("Style|ظاهر", ["primary", "secondary", "tertiary"], { default: "tertiary" }) }, [
    { text: "برگرداندن", kind: "button", variant: "tertiary" }, { text: "", kind: "line" }, { text: "پررنگ", value: "bold", kind: "toggle" }, { text: "", kind: "space" }, { text: "انتشار", kind: "button", variant: "primary" },
  ], { to: "html", tpl: '{{#kind=line}}<div class="k-toolbar__separator" role="separator"></div>{{/kind=line}}{{#kind=space}}<div class="k-toolbar__spacer"></div>{{/kind=space}}{{#kind=toggle}}<kashi-toggle value="{{value|text}}" size="sm">{{text}}</kashi-toggle>{{/kind=toggle}}{{#kind=button}}<button type="button" class="k-btn k-btn--{{variant|tertiary}} k-btn--sm" data-value="{{value|text}}">{{text}}</button>{{/kind=button}}' })],
  "navigation-bar": [repeater("items", "Pages|مقصدها", "text", { text: TEXT, icon: iconSel("home"), link: LINK, value: VALUE, badge: num("Counter|شمارنده") }, [{ text: "خانه", icon: "home", value: "home" }, { text: "جستجو", icon: "search", value: "search" }, { text: "سبد خرید", icon: "cart", value: "cart", badge: 3 }, { text: "حساب من", icon: "user", value: "me" }], { to: "html", tpl: '<a href="{{link|#}}"{{#link_blank}} target="_blank" rel="noopener"{{/link_blank}} data-value="{{value|text}}"{{#badge}} data-badge="{{badge}}"{{/badge}}>' + ICON_TPL + "{{text}}</a>" })],
  list: [repeater("items", "Rows|ردیف‌ها", "title", { title: TITLE, description: DESC, image: img("Image|تصویر"), link: LINK, trailing: text("Text at the end|متن انتهای ردیف"), off: OFF }, [{ title: "عطیه عبائیان", description: "فاکتور را فرستادم؛ نگاه می‌کنید؟", trailing: "۱۰:۲۴" }, { title: "پشتیبانی", description: "سفارش شما رسید", trailing: "دیروز" }, { title: "تیم طراحی", description: "جلسه ساعت ۱۰" }], { to: "html", tpl: '<kashi-list-item heading="{{title}}"{{#description}} description="{{description}}"{{/description}}{{#link}} href="{{link}}"{{/link}}{{#off}} disabled{{/off}}>{{#image}}<img slot="leading" src="{{image}}" alt="" style="width:2.5rem;height:2.5rem;object-fit:cover;border-radius:.5rem">{{/image}}{{#trailing}}<span slot="trailing">{{trailing}}</span>{{/trailing}}</kashi-list-item>' })],
  "list-item": [fields("body", "Row|ردیف", { trailing: text("Text at the end|متن انتهای ردیف", { default: "۱۰:۲۴" }) }, { to: "html", tpl: '{{#trailing}}<span slot="trailing">{{trailing}}</span>{{/trailing}}' })],
  "split-button": [repeater("items", "Menu items|موردهای منو", "text", MENU_FIELDS, [{ text: "انتشار زمان‌بندی‌شده", value: "schedule" }, { text: "ذخیرهٔ پیش‌نویس", value: "draft" }, { text: "دور ریختن تغییرها", value: "discard", danger: true, line: true }], { to: "html", tpl: MENU_TPL })],
  fab: [fields("body", "Icon|آیکون", { icon: iconSel("plus") }, { to: "html", tpl: ICON_TPL })],
  "fab-menu": [repeater("items", "Menu items|موردهای منو", "text", MENU_FIELDS, [{ text: "تماس تلفنی", value: "call" }, { text: "گفتگوی آنلاین", value: "chat" }], { to: "html", tpl: MENU_TPL })],
  "wheel-picker": [repeater("items", "Columns|ستون‌ها", "label", { label: text("Name|نام"), options: text("Options, separated by commas|گزینه‌ها، جدا با ویرگول") }, [{ label: "اندازه", options: "کوچک، متوسط، بزرگ" }, { label: "رنگ", options: "فیروزه‌ای، لاجوردی، زعفرانی" }], { to: { attr: "columns" }, map: { key: "label", label: "label", options: "options:choices" } })],
  link: [body("Text|متن", "شرایط استفاده", text)],
  "info-label": [body("Explanation|توضیح", "۲۴ رقم پس از IR؛ در اپ بانک، بخش «مشخصات حساب».")],
  "activity-rings": [repeater("items", "Rings|حلقه‌ها", "label", { label: text("Name|نام"), value: num("Value|مقدار"), max: num("Total|مقدار کامل", { default: 100 }), unit: text("Unit|واحد"), color: COLOR }, [{ label: "قدم", value: 7400, max: 10000 }, { label: "ورزش", value: 25, max: 30, unit: "دقیقه" }, { label: "آب", value: 4, max: 8, unit: "لیوان" }], { to: { attr: "rings" }, map: { label: "label", value: "value", max: "max", unit: "unit", color: "color" } })],
  splitter: [fields("panes", "Panes|دو بخش", { first: html("First pane|بخش اول", { default: "فهرست" }), second: html("Second pane|بخش دوم", { default: "جزئیات" }) }, { to: "html", tpl: '<div style="padding: 1rem">{{{first}}}</div><div style="padding: 1rem">{{{second}}}</div>' })],
  tour: [opener("شروع تور", "data-kashi-tour"), repeater("items", "Steps|مرحله‌ها", "title", { title: TITLE, content: area("Text|متن"), target: text("Selector of the element on the page|سلکتور بخش صفحه", { help: "For example #menu or .price. Give the element an ID in its Advanced tab.|مثلاً ‎#menu یا ‎.price. شناسه را در زبانهٔ پیشرفتهٔ همان المان بدهید." }) }, [{ title: "شروع از اینجا", content: "با این تور با صفحه آشنا می‌شوید.", target: "h1" }], { to: "html", tpl: '<div data-target="{{target}}" data-title="{{title}}">{{content}}</div>' })],
  "command-palette": [opener("جستجو", "data-kashi-command"), repeater("items", "Commands|دستورها", "text", { text: TEXT, link: LINK, value: VALUE, group: GROUP, description: DESC, keywords: text("Search words, separated by commas|کلیدواژه‌ها، جدا با ویرگول"), shortcut: text("Keyboard shortcut|میان‌بر صفحه‌کلید") }, [
    { text: "خانه", link: "/", group: "صفحه‌ها" }, { text: "فروشگاه", link: "/shop/", group: "صفحه‌ها" }, { text: "تغییر تم", value: "theme", group: "دستورها", shortcut: "⌘D" },
  ], { to: "html", tpl: '{{#link}}<a href="{{link}}"{{/link}}{{^link}}<button type="button" data-value="{{value|text}}"{{/link}}{{#group}} data-group="{{group}}"{{/group}}{{#description}} data-description="{{description}}"{{/description}}{{#keywords}} data-keywords="{{keywords}}"{{/keywords}}{{#shortcut}} data-shortcut="{{shortcut}}"{{/shortcut}}>{{text}}{{#link}}</a>{{/link}}{{^link}}</button>{{/link}}' })],
  "infinite-scroll": [repeater("items", "Items|موردها", "title", { title: TITLE, content: html("Text|متن") }, [{ title: "خبر ۱" }, { title: "خبر ۲" }], { to: "html", tpl: '<article class="k-card" style="padding: 1rem">{{#title}}<h3 class="k-card__title">{{title}}</h3>{{/title}}{{{content}}}</article>' })],
  "description-list": [repeater("items", "Rows|ردیف‌ها", "title", { title: TITLE, content: html("Value|مقدار"), copyable: sw("Copy button|دکمهٔ کپی"), wide: sw("Full width|تمام‌عرض"), hint: text("Hint|راهنما") }, [
    { title: "مشتری", content: "عطیه عبائیان" }, { title: "وضعیت", content: '<span class="k-badge k-badge--success">پرداخت‌شده</span>' }, { title: "کد رهگیری", content: "58392017", copyable: true }, { title: "نشانی", content: "تهران، خیابان ولیعصر، پلاک ۱۲", wide: true },
  ], { to: "html", tpl: '<div data-label="{{title}}"{{#copyable}} data-copyable{{/copyable}}{{#wide}} data-span="full"{{/wide}}{{#hint}} data-hint="{{hint}}"{{/hint}}>{{{content}}}</div>' })],

  // فرم
  select: [choices([{ text: "تهران", value: "thr" }, { text: "اصفهان", value: "isf" }, { text: "کاشان", value: "kashan" }, { text: "رشت", value: "rasht", group: "شمال" }, { text: "ساری", value: "sari", group: "شمال" }], { group: true })],
  combobox: [choices([{ text: "تایپ‌اسکریپت", value: "ts", description: "TypeScript", group: "وب" }, { text: "جاوااسکریپت", value: "js", group: "وب" }, { text: "پایتون", value: "py" }, { text: "گو", value: "go" }], { group: true })],
  "multi-select": [choices([{ text: "فیگما", value: "figma", on: true }, { text: "ری‌اکت", value: "react" }, { text: "CSS", value: "css", description: "Cascade Layers" }, { text: "دسترس‌پذیری", value: "a11y" }], { on: true })],
  "radio-group": [choices([{ text: "پست پیشتاز", value: "post", description: "۳ تا ۵ روز کاری" }, { text: "پیک", value: "courier", description: "امروز، فقط تهران", badge: "سریع" }, { text: "تحویل حضوری", value: "pickup", off: true }], { extra: { badge: text("Badge|نشان") } })],
  "segmented-control": [repeater("options", "Options|گزینه‌ها", "text", { text: TEXT, value: VALUE, off: OFF }, [{ text: "فهرست", value: "list" }, { text: "کارت", value: "grid" }, { text: "جدول", value: "table" }], { to: "html", tpl: OPTION_TPL })],
  "transfer-list": [choices([{ text: "دیدن سفارش‌ها", value: "orders.read", on: true }, { text: "ویرایش سفارش‌ها", value: "orders.edit" }, { text: "بازپرداخت", value: "orders.refund", description: "فقط با تأیید مدیر مالی" }], { on: true })],
  "swatch-group": [repeater("options", "Colors|رنگ‌ها", "text", { text: text("Name|نام"), color: COLOR, value: VALUE, off: OFF }, [{ text: "آبی", value: "blue", color: "#3b6fd4" }, { text: "سفید", value: "white", color: "#ffffff" }, { text: "مشکی", value: "black", color: "#111111" }], { to: "html", tpl: '<option value="{{value|text}}" data-color="{{color}}"{{#off}} disabled{{/off}}>{{text}}</option>' })],
  "color-picker": [repeater("swatches", "Suggested colors|رنگ‌های پیشنهادی", "text", { color: COLOR, text: text("Name|نام") }, [], { to: { attr: "swatches" }, shape: "csv", tpl: "{{color}} {{text}}" })],
  cascader: [tree([{ text: "تهران", level: "1" }, { text: "شهر تهران", level: "2" }, { text: "منطقهٔ ۱", level: "3" }, { text: "منطقهٔ ۲", level: "3" }, { text: "شمیرانات", level: "2" }, { text: "اصفهان", level: "1" }, { text: "کاشان", level: "2" }], '<li data-value="{{value|text}}"{{#off}} data-disabled{{/off}}>{{text}}{{{children}}}</li>')],
  "tree-select": [tree([{ text: "فروش", level: "1", meta: "۴۲ نفر" }, { text: "شرق کشور", level: "2" }, { text: "غرب کشور", level: "2" }, { text: "منابع انسانی", level: "1" }], '<li data-id="{{value|text}}"{{#meta}} data-meta="{{meta}}"{{/meta}}{{#off}} data-disabled{{/off}}>{{text}}{{{children}}}</li>', { meta: text("Text at the end|متن انتهای ردیف") })],
  "tree-view": [tree([{ text: "src", level: "1" }, { text: "App.tsx", level: "2", meta: "۲ کیلوبایت" }, { text: "main.tsx", level: "2" }, { text: "README.md", level: "1" }], '<li data-id="{{value|text}}"{{#meta}} data-meta="{{meta}}"{{/meta}}{{#off}} data-disabled{{/off}}>{{text}}{{{children}}}</li>', { meta: text("Text at the end|متن انتهای ردیف") })],
  "mention-input": [repeater("people", "People|افراد", "label", { label: text("Name|نام"), description: DESC, id: text("ID|شناسه") }, [{ id: "u1", label: "عطیه_عبائیان", description: "طراح محصول" }, { id: "u2", label: "سپنتا_پویا", description: "توسعه‌دهندهٔ ارشد" }], { to: { prop: "options" }, map: { id: "id|label", label: "label", description: "description" } })],
  "filter-builder": [repeater("items", "Fields|فیلدها", "label", { label: text("Name|نام"), name: text("Key|کلید"), type: sel("Type|نوع", ["text", "number", "money", "date", "select"], { default: "text", optionLabels: { money: "Amount|مبلغ", date: "Date|تاریخ", select: "List|فهرست" } }), options: text("Options, separated by commas (only for a list)|گزینه‌ها، جدا با ویرگول (فقط برای فهرست)") }, [
    { label: "وضعیت", name: "status", type: "select", options: "فعال، در انتظار" }, { label: "مبلغ", name: "amount", type: "money" }, { label: "تاریخ", name: "date", type: "date" }, { label: "مشتری", name: "customer", type: "text" },
  ], { to: { attr: "fields" }, map: { name: "name|label", label: "label", type: "type", options: "options:choices" } })],
  form: [
    repeater("items", "Fields|فیلدها", "label", {
      label: text("Label|برچسب"), name: text("Field name|نام فیلد"),
      type: sel("Type|نوع", ["input", "email", "textarea", "national-id", "mobile", "postal-code", "card-number", "iban", "date-picker", "province-select", "checkbox"], { default: "input", optionLabels: { input: "Text|متن", email: "Email|ایمیل", textarea: "Long text|متن بلند", "national-id": "National ID|کد ملی", mobile: "Mobile|موبایل", "postal-code": "Postal code|کد پستی", "card-number": "Card number|شمارهٔ کارت", iban: "IBAN (Sheba)|شمارهٔ شبا", "date-picker": "Date|تاریخ", "province-select": "Province|استان", checkbox: "Checkbox|چک‌باکس" } }),
      required: sw("Required|اجباری"), hint: text("Hint|راهنما"),
    }, [{ label: "نام و نام خانوادگی", name: "name", type: "input", required: true }, { label: "کد ملی", name: "nationalId", type: "national-id", required: true }, { label: "قوانین را می‌پذیرم", name: "agree", type: "checkbox", required: true }], {
      to: "html", wrap: ['<form method="post"{{#form_action}} action="{{form_action}}"{{/form_action}} style="display: grid; gap: 1rem">', '<button class="k-btn k-btn--primary">{{submit_text}}</button></form>'],
      tpl: ["textarea", "national-id", "mobile", "postal-code", "card-number", "iban", "date-picker", "province-select", "checkbox"].map((t) => {
        const rule = { "national-id": " nationalId", mobile: " mobile", "postal-code": " postalCode", "card-number": " cardNumber", iban: " iban" }[t] ?? "";
        return `{{#type=${t}}}<kashi-${t} label="{{label}}" name="{{name|label}}"{{#hint}} hint="{{hint}}"{{/hint}} data-rules="{{#required}}required{{/required}}${rule}"></kashi-${t}>{{/type=${t}}}`;
      }).join("") + '{{#type=input}}<kashi-input label="{{label}}" name="{{name|label}}"{{#hint}} hint="{{hint}}"{{/hint}} data-rules="{{#required}}required{{/required}}"></kashi-input>{{/type=input}}{{#type=email}}<kashi-input type="email" label="{{label}}" name="{{name|label}}"{{#hint}} hint="{{hint}}"{{/hint}} data-rules="{{#required}}required{{/required}} email"></kashi-input>{{/type=email}}',
      extra: { submit_text: text("Button text|متن دکمه", { default: "ثبت‌نام" }), form_action: text("Address that receives the form|نشانی دریافت فرم") },
    }),
  ],
  "rich-text": [body("Text at first|متن اولیه", "این کتاب <strong>چاپ دوم</strong> است.")],

  // داده
  "data-table": [
    repeater("cols", "Columns|ستون‌ها", "title", { title: TITLE, numeric: sw("Numbers|عددی"), sortable: sw("Sortable|قابل مرتب‌سازی", { default: true }) }, [{ title: "مشتری", sortable: true }, { title: "شهر", sortable: true }, { title: "مبلغ (تومان)", numeric: true, sortable: true }], { to: "html", tpl: "<th{{#sortable}} data-sort{{/sortable}}{{#numeric}} data-numeric{{/numeric}}>{{title}}</th>", wrap: ["<table><thead><tr>", "</tr></thead>"] }),
    repeater("rows", "Rows|ردیف‌ها", "c1", Object.fromEntries(CELLS.map((i) => [`c${i}`, text(`Column ${i}|ستون ${"۰۱۲۳۴۵۶۷۸"[i]}`)])), [{ c1: "عطیه عبائیان", c2: "تهران", c3: "۱٬۲۰۰٬۰۰۰" }, { c1: "سپنتا پویا", c2: "اصفهان", c3: "۹۸۰٬۰۰۰" }, { c1: "مینا کریمی", c2: "شیراز", c3: "۳۵۰٬۰۰۰" }], {
      to: "html", tpl: `<tr data-id="{{n}}">${CELLS.map((i) => `{{@cell ${i}}}`).join("")}</tr>`, columnsFrom: "cols", wrap: ["<tbody>", "</tbody></table>"],
      extra: { paste: area("Or paste from Excel|یا از اکسل بچسبانید", { help: "Copy the cells in Excel or Google Sheets and paste them here. They replace the rows above.|خانه‌ها را در اکسل یا Google Sheets کپی کنید و اینجا بچسبانید؛ جای ردیف‌های بالا را می‌گیرد." }) },
    }),
  ],
  "bar-chart": [points([{ label: "فروردین", value: 120 }, { label: "اردیبهشت", value: 180 }, { label: "خرداد", value: 150 }]), ...series("", [])],
  "line-chart": series("شنبه\nیکشنبه\nدوشنبه\nسه‌شنبه", [{ name: "وب", values: "40, 65, 58, 80" }, { name: "اپ", values: "20, 30, 45, 50" }]),
  "pie-chart": [points([{ label: "جستجو", value: 520 }, { label: "مستقیم", value: 310 }, { label: "شبکه‌های اجتماعی", value: 170 }])],
  "bar-list": [points([{ label: "تهران", value: 820 }, { label: "اصفهان", value: 430 }, { label: "شیراز", value: 260 }])],
  "proportion-bar": [points([{ label: "موبایل", value: 64 }, { label: "دسکتاپ", value: 30 }, { label: "تبلت", value: 6 }])],
  "activity-heatmap": [repeater("points", "Days|روزها", "date", { date: DATE(), value: num("Number|عدد") }, [{ date: "2026-03-21", value: 4 }, { date: "2026-03-22", value: 9 }, { date: "2026-04-02", value: 2 }, { date: "2026-05-10", value: 7 }], { to: { attr: "data" }, shape: "map", map: { key: "date", value: "value" } })],
  "iran-map": [repeater("points", "Provinces|استان‌ها", "province", { province: sel("Province|استان", PROVINCES, { raw: true, default: "تهران" }), value: num("Number|عدد") }, [{ province: "تهران", value: 1200 }, { province: "اصفهان", value: 420 }, { province: "خراسان رضوی", value: 380 }, { province: "فارس", value: 260 }], { to: { attr: "data" }, shape: "map", map: { key: "province", value: "value" } })],
  "virtual-list": [fields("items", "Items|موردها", { lines: area("Items, one per line|موردها، هر خط یکی", { default: "مورد ۱\nمورد ۲\nمورد ۳\nمورد ۴\nمورد ۵" }) }, { to: { prop: "items" }, shape: "lines" })],

  // تاریخ
  scheduler: [repeater("items", "Events|رویدادها", "title", { title: TITLE, start: DATETIME("Start|شروع"), end: DATETIME("End|پایان"), description: DESC, color: COLOR }, [{ title: "جلسهٔ تیم", start: "2026-11-30 10:00", end: "2026-11-30 11:00", description: "اتاق ۲" }, { title: "دمو برای مشتری", start: "2026-12-01 13:00", end: "2026-12-01 14:30" }], { to: { attr: "events" }, map: { id: "n", title: "title", start: "start", end: "end", description: "description", color: "color" } })],
  "event-calendar": [repeater("items", "Events|رویدادها", "title", { title: TITLE, start: DATETIME("Start|شروع"), end: DATETIME("End|پایان"), all_day: sw("All day|تمام روز"), tone: TONE }, [{ title: "جلسهٔ هفتگی تیم", start: "2026-12-15 10:00", end: "2026-12-15 11:00" }, { title: "دمو برای مشتری", start: "2026-12-16 14:00", tone: "success" }], { to: { attr: "events" }, map: { id: "n", title: "title", start: "start", end: "end", allDay: "all_day", tone: "tone" } })],
  "appointment-picker": [repeater("items", "Booked times|نوبت‌های پر", "date", { date: DATE(), times: text("Times, separated by commas|ساعت‌ها، جدا با ویرگول") }, [], { to: { attr: "booked" }, shape: "map", map: { key: "date", value: "times:list" } })],
  "business-hours": [repeater("items", "Days|روزها", "day", { day: sel("Day|روز", ["0", "1", "2", "3", "4", "5", "6"], { default: "0", optionLabels: { 0: "Saturday|شنبه", 1: "Sunday|یکشنبه", 2: "Monday|دوشنبه", 3: "Tuesday|سه‌شنبه", 4: "Wednesday|چهارشنبه", 5: "Thursday|پنجشنبه", 6: "Friday|جمعه" } }), from: text("From|از"), to: text("To|تا") }, [...[0, 1, 2, 3, 4].map((d) => ({ day: String(d), from: "09:00", to: "17:00" })), { day: "5", from: "09:00", to: "13:00" }], { to: { attr: "value" }, shape: "week" })],

  // فروشگاه
  invoice: [
    fields("head", "Invoice|فاکتور", { number: text("Number|شماره", { default: "۱۴۰۵-۰۴۷" }), issued: { ...DATE(), default: "2026-11-30" }, variant: sel("Kind|نوع", ["official", "proforma"], { default: "official", optionLabels: { official: "Official|رسمی", proforma: "Proforma|پیش‌فاکتور" } }), vat: num("Tax (percent)|مالیات (درصد)", { default: 10 }), currency: sel("Currency|واحد پول", ["rial", "toman"], { default: "rial" }), notes: area("Notes|توضیحات") }, { to: { attr: "data" }, map: { number: "number", date: "issued", variant: "variant", vatRate: "vat", currency: "currency", notes: "notes" } }),
    fields("seller", "Seller|فروشنده", PARTY("seller", "شرکت نرم‌افزاری کاشی", "10380284790"), { to: { attr: "data" }, map: partyMap("seller") }),
    fields("buyer", "Buyer|خریدار", PARTY("buyer", "فروشگاه آفتاب", "10103265743"), { to: { attr: "data" }, map: partyMap("buyer") }),
    repeater("items", "Goods and services|کالا و خدمات", "description", { description: DESC, quantity: num("Quantity|تعداد", { default: 1 }), unit: text("Unit|واحد"), price: num("Unit price|مبلغ واحد"), discount: num("Discount|تخفیف") }, [{ description: "طراحی رابط کاربری", quantity: 40, unit: "ساعت", price: 4500000 }, { description: "پیاده‌سازی", quantity: 60, unit: "ساعت", price: 5000000, discount: 15000000 }], { to: { attr: "data", path: "items" }, map: { description: "description", quantity: "quantity", unit: "unit", unitPrice: "price", discount: "discount" } }),
  ],

  // کار و گفتگو
  kanban: [
    repeater("cols", "Columns|ستون‌ها", "title", { title: TITLE, limit: num("Most cards|بیشترین کارت"), color: COLOR }, [{ title: "انجام نشده", color: "#3b82f6" }, { title: "در حال انجام", limit: 2, color: "#f59e0b" }, { title: "انجام شد", color: "#22c55e" }], { to: "html", tpl: '<section data-column="{{n}}" data-title="{{title}}"{{#limit}} data-limit="{{limit}}"{{/limit}}{{#color}} data-color="{{color}}"{{/color}}>{{{inside}}}</section>', inside: "cards" }),
    repeater("cards", "Cards|کارت‌ها", "title", { title: TITLE, column: num("Column number|شمارهٔ ستون", { default: 1, help: "1 is the first column.|۱ یعنی ستون اول." }) }, [{ title: "طراحی صفحهٔ ورود", column: 1 }, { title: "متن‌های خطا", column: 1 }, { title: "اتصال پیامک", column: 2 }], { to: "parent", by: "column", tpl: '<div data-id="t{{n}}">{{title}}</div>' }),
  ],
  gantt: [repeater("items", "Tasks|کارها", "name", { name: text("Name|نام"), start: DATE("Start|شروع"), end: DATE("End|پایان"), progress: num("Progress (percent)|پیشرفت (درصد)"), after: num("After task number|بعد از کار شمارهٔ", { help: "Draws an arrow from that task.|از آن کار یک پیکان می‌کشد." }), milestone: sw("Milestone|نقطهٔ عطف"), color: COLOR }, [
    { name: "پژوهش کاربر", start: "2026-11-22", end: "2026-11-26", progress: 100 }, { name: "طراحی رابط", start: "2026-11-27", end: "2026-12-04", progress: 60, after: 1 }, { name: "پیاده‌سازی", start: "2026-12-05", end: "2026-12-16", progress: 10, after: 2 }, { name: "انتشار", start: "2026-12-18", end: "2026-12-18", milestone: true, after: 3 },
  ], { to: { attr: "tasks" }, map: { id: "n", name: "name", start: "start", end: "end", progress: "progress", dependsOn: "after:ids", milestone: "milestone", color: "color" } })],
  sortable: [repeater("items", "Items|موردها", "text", { text: TEXT, value: VALUE }, [{ text: "طراحی صفحهٔ پرداخت" }, { text: "اتصال به درگاه" }, { text: "تست روی گوشی" }], { to: "html", tpl: '<li data-id="{{value|text}}">{{text}}</li>' })],
  chat: [repeater("items", "Messages|پیام‌ها", "content", { from: sel("Sender|فرستنده", ["user", "assistant", "system"], { default: "assistant" }), name: text("Name|نام"), content: area("Text|متن"), time: text("Time|زمان"), status: sel("Status|وضعیت", ["sent", "delivered", "read"]) }, [{ from: "user", content: "کد تخفیف من کار نمی‌کند.", time: "۱۰:۲۱", status: "read" }, { from: "assistant", content: "کد را بدون فاصله وارد کنید؛ اگر باز هم خطا داد، تاریخ انقضایش را بفرستید." }], {
    to: "html", tpl: '<kashi-chat-message from="{{from|assistant}}"{{#name}} name="{{name}}"{{/name}}{{#time}} time="{{time}}"{{/time}}{{#status}} status="{{status}}"{{/status}}>{{content}}</kashi-chat-message>',
  })],
  "chat-message": [body("Text|متن", "کد تخفیف من کار نمی‌کند.", area)],
  "notification-list": [],
  "notification-center": [],
  "diff-viewer": [fields("texts", "Two texts|دو متن", { before: area("Before|قبل", { default: '"version": "1.4.0",\n"currency": "IRR",\n"timeout": 30' }), after: area("After|بعد", { default: '"version": "1.5.0",\n"currency": "IRR",\n"timeout": 45,\n"retry": 2' }) }, { to: { props: true }, map: { oldText: "before", newText: "after" } })],
  "json-viewer": [fields("body", "Data|داده", { json_text: area("JSON data|دادهٔ JSON", { default: '{"id": 12, "status": "paid", "items": [{"sku": "KSH-101", "qty": 2}], "coupon": null}' }) }, { to: { attr: "json" }, shape: "text" })],
  "code-block": [fields("body", "Code|کد", { code_text: area("Code|کد", { default: 'import { toFaDigits } from "@kashi-ui/persian";\n\ntoFaDigits("1405"); // ۱۴۰۵' }) }, { to: { attr: "code" }, shape: "text" })],
};
const NOTIFS = repeater("items", "Notifications|اعلان‌ها", "title", { title: TITLE, body: area("Text|متن"), time: DATETIME("Time|زمان"), tone: TONE, link: LINK, read: sw("Seen|دیده‌شده") }, [{ title: "سفارش ۱۰۲۴ ارسال شد", body: "کد رهگیری پست برایتان پیامک شد.", time: "2026-11-30 08:00", tone: "success" }, { title: "پرداخت موفق", time: "2026-11-29 18:30", read: true }], { to: { attr: "items" }, map: { id: "n", title: "title", body: "body", time: "time", tone: "tone", href: "link", read: "read" } });
STRUCT["notification-list"] = [NOTIFS];
STRUCT["notification-center"] = [NOTIFS];

// ---------- بخش‌های قابل استایل ----------
//
// هر بخش: [برچسب، سلکتور، توانایی‌ها]
//   c رنگ متن · b پس‌زمینه · t تایپوگرافی · p فاصلهٔ داخلی · r گردی گوشه · o خط دور · s سایه · h حالت ماوس · a حالت فعال (سلکتور چهارم) · g فاصلهٔ بین موردها · z اندازه (پهنا و ارتفاع) · m فاصلهٔ بیرونی

const LABEL_P = ["Label|برچسب", ".k-label", "ct"];
const HINT_P = ["Hint|راهنما", ".k-hint", "ct"];
const INPUT_P = ["Field box|کادر فیلد", ".k-input", "cbtproh"];
const FIELD = [INPUT_P, LABEL_P, HINT_P];
const BTN = ["Button|دکمه", ".k-btn", "cbtprohsz"];
const ITEM = (sel, active) => ["Items|موردها", sel, "cbtprh" + (active ? "a" : ""), active];
const TITLE_P = (sel) => ["Title|عنوان", sel, "ct"];
const TEXT_P = (sel) => ["Text|متن", sel, "ct"];
const BOX = (sel) => ["Box|کادر", sel, "bposrm"];
const LISTBOX = ["Open list|فهرست باز", ".k-listbox, {{WRAPPER}} .k-select__list", "bors"];
const CHART = [["Chart title|عنوان نمودار", ".k-chart__title", "ct"], ["Legend and numbers|راهنما و عددها", ".k-chart__legend, {{WRAPPER}} .k-chart__tick, {{WRAPPER}} .k-pie__legend, {{WRAPPER}} .k-barlist__value", "c"]];
const POP = (sel) => ["Window|پنجره", sel, "bpors"];

const PARTS = {
  "navigation-bar": [BOX(".k-navigation"), ["Pages|مقصدها", ".k-navigation__item", "cta", ".k-navigation__item[aria-current]"], ["Counter|شمارنده", ".k-navigation__badge", "cb"]],
  list: [BOX(".k-list"), ["Heading|عنوان فهرست", ".k-list__header", "ct"], ["Rows|ردیف‌ها", ".k-list__row", "cbph"], ["Row title|عنوان ردیف", ".k-list__title", "ct"], ["Description|توضیح", ".k-list__description", "ct"]],
  "list-item": [["Row|ردیف", ".k-list__row", "cbph"], ["Row title|عنوان ردیف", ".k-list__title", "ct"], ["Description|توضیح", ".k-list__description", "ct"]],
  "split-button": [BTN, POP(".k-menu"), ITEM(".k-menu__item")], fab: [["Button|دکمه", ".k-fab", "cbtprohs"]], "fab-menu": [["Button|دکمه", ".k-fab", "cbtprohs"], ITEM(".k-menu__item")],
  link: [["Link|پیوند", ".k-link", "cth"]], "info-label": [LABEL_P, ["Button|دکمه", ".k-info-label__button", "cbh"], POP(".k-popover")],
  gauge: [["Number|عدد", ".k-gauge__value", "ct"], ["Unit|واحد", ".k-gauge__unit", "ct"], TITLE_P(".k-gauge__label")],
  "activity-rings": [["Names|نام‌ها", ".k-rings__label", "ct"], ["Numbers|عددها", ".k-rings__value", "ct"]],
  persona: [["Avatar|آواتار", ".k-avatar", "cbtro"], ["Name|نام", ".k-persona__name", "ct"], TEXT_P(".k-persona__secondary, {{WRAPPER}} .k-persona__tertiary")],
  "wheel-picker": [BOX(".k-wheels"), ["Options|گزینه‌ها", ".k-wheel__option", "ct"]], "date-wheel-picker": [BOX(".k-wheels"), ["Options|گزینه‌ها", ".k-wheel__option", "ct"]], "time-wheel-picker": [BOX(".k-wheels"), ["Options|گزینه‌ها", ".k-wheel__option", "ct"]],
  button: [BTN], "copy-button": [BTN], "button-group": [BTN, ["Chosen button|دکمهٔ انتخاب‌شده", '.k-btn[aria-pressed="true"]', "cb"]],
  accordion: [ITEM(".k-accordion__trigger", ".k-accordion__item[open] .k-accordion__trigger"), ["Content|محتوا", ".k-accordion__content", "cbtp"], ["Each row|هر ردیف", ".k-accordion__item", "borm"], ["Icon|آیکون", ".k-accordion__icon", "c"], BOX(".k-accordion")],
  tabs: [["Tabs|تب‌ها", ".k-tabs__tab", "ctprha", '.k-tabs__tab[aria-selected="true"]'], ["Tab bar|نوار تب‌ها", ".k-tabs__list", "bpror"], ["Indicator|نشانگر تب باز", ".k-tabs__indicator", "b"], ["Content|محتوا", ".k-tabs__panel", "cbtpro"]],
  badge: [["Badge|نشان", ".k-badge", "cbtpro"]], alert: [BOX(".k-alert"), TITLE_P(".k-alert__title"), TEXT_P(".k-alert__description"), ["Icon|آیکون", ".k-alert__icon", "c"], BTN],
  banner: [BOX(".k-banner"), TEXT_P(".k-banner__text"), ["Icon|آیکون", ".k-banner__icon", "c"], BTN],
  card: [BOX(".k-card"), TITLE_P(".k-card__title"), TEXT_P(".k-card__body, {{WRAPPER}} .k-card__description"), BTN],
  "stat-card": [BOX(".k-stat"), ["Number|عدد", ".k-stat__value", "ct"], TITLE_P(".k-stat__label"), ["Icon|آیکون", ".k-stat__icon", "cb"]],
  "empty-state": [BOX(".k-empty"), TITLE_P(".k-empty__title"), TEXT_P(".k-empty__description"), ["Icon|آیکون", ".k-empty__icon", "cb"], BTN],
  result: [BOX(".k-result"), TITLE_P(".k-result__title"), TEXT_P(".k-result__description"), ["Icon|آیکون", ".k-result__icon", "cb"], BTN],
  receipt: [BOX(".k-receipt"), TITLE_P(".k-receipt__title"), ["Amount|مبلغ", ".k-receipt__amount", "ct"], ["Rows|ردیف‌ها", ".k-receipt__row", "ctp"], BTN],
  invoice: [BOX(".k-invoice"), TITLE_P(".k-invoice__title"), ["Table|جدول", ".k-invoice__table", "ct"], ["Amount to pay|مبلغ قابل پرداخت", ".k-invoice__payable", "cbt"]],
  "bank-card": [["Card|کارت", ".k-bankcard", "cbrs"], ["Number|شماره", ".k-bankcard__number", "ct"]],
  dialog: [POP(".k-dialog"), TITLE_P(".k-dialog__title"), TEXT_P(".k-dialog__description, {{WRAPPER}} .k-dialog__body"), BTN], drawer: [POP(".k-drawer"), TITLE_P(".k-dialog__title"), TEXT_P(".k-drawer__body"), BTN], "bottom-sheet": [POP(".k-sheet"), TITLE_P(".k-dialog__title"), TEXT_P(".k-sheet__body"), BTN],
  tooltip: [["Tooltip|راهنما", ".k-tooltip", "cbtpr"], BTN], popover: [POP(".k-popover"), TITLE_P(".k-popover__title"), BTN], "hover-card": [POP(".k-hovercard"), TITLE_P(".k-hovercard__title"), TEXT_P(".k-hovercard__body"), ["Link|پیوند", "a", "cth"]],
  "dropdown-menu": [BTN, POP(".k-menu"), ITEM(".k-menu__item")], "context-menu": [POP(".k-menu"), ITEM(".k-menu__item"), BOX(".k-card")], menubar: [BOX(".k-menubar"), ITEM(".k-menubar__trigger"), POP(".k-menu")],
  navbar: [BOX(".k-navbar"), ["Links|پیوندها", ".k-navbar__link", "cbtprha", '.k-navbar__link[aria-current="page"]'], ["Logo|لوگو", ".k-navbar__brand", "ct"], BTN],
  "side-nav": [BOX(".k-sidenav"), ["Items|موردها", ".k-sidenav__item", "cbtprha", '.k-sidenav__item[aria-current="page"]']],
  breadcrumb: [["Links|پیوندها", ".k-breadcrumb__link", "cth"], ["Current page|صفحهٔ فعلی", ".k-breadcrumb__text", "ct"]],
  pagination: [["Pages|صفحه‌ها", ".k-pagination__page", "cbtrohaz", '.k-pagination__page[aria-current="page"]']],
  stepper: [TITLE_P(".k-steps__title"), TEXT_P(".k-steps__description"), ["Circle|دایره", ".k-steps__marker", "cbotz"]],
  timeline: [TITLE_P(".k-timeline__title"), TEXT_P(".k-timeline__content"), ["Time|زمان", ".k-timeline__time", "ct"], ["Circle|دایره", ".k-timeline__marker", "cbo"]],
  carousel: [["Slides|اسلایدها", ".k-card", "cbtpors"], ["Arrows|پیکان‌ها", ".k-carousel__nav .k-btn", "cborh"], ["Dots|نقطه‌ها", ".k-carousel__dot", "b"]],
  gallery: [["Images|تصویرها", ".k-gallery__item", "ros"], ["Gallery|گالری", ".k-gallery", "g"]],
  avatar: [["Avatar|آواتار", ".k-avatar", "cbtroz"]], "avatar-group": [["Avatar|آواتار", ".k-avatar", "cbtro"]],
  "chip-group": [["Chips|چیپ‌ها", ".k-chip", "cbtproha", '.k-chip[aria-pressed="true"]']],
  toggle: [["Button|دکمه", ".k-toggle", "cbtproha", '.k-toggle[aria-pressed="true"]']], "toggle-group": [["Buttons|دکمه‌ها", ".k-toggle", "cbtproha", '.k-toggle[aria-pressed="true"]'], BOX(".k-toggle-group")],
  "segmented-control": [BOX(".k-segmented"), ["Items|موردها", ".k-segmented__item", "ctpha", '.k-segmented__item:has(:checked), {{WRAPPER}} .k-segmented__item[aria-checked="true"]'], ["Chosen background|پس‌زمینهٔ انتخاب‌شده", ".k-segmented__indicator", "brs"]],
  toolbar: [BOX(".k-toolbar"), BTN], splitter: [BOX(".k-splitter"), ["Handle|دستگیره", ".k-splitter__handle", "b"]], toc: [TITLE_P(".k-toc__title"), ["Links|پیوندها", ".k-toc__link", "ctha", ".k-toc__link[aria-current]"]],
  tour: [BTN, POP(".k-tour__card"), TITLE_P(".k-tour__title"), TEXT_P(".k-tour__body")], "command-palette": [BTN, POP(".k-command"), ITEM(".k-option")], divider: [["Line|خط", ".k-divider", "ct"]], skeleton: [["Placeholder|جای خالی", ".k-skeleton", "br"]],
  "infinite-scroll": [["Items|موردها", ".k-card", "cbtpors"], BTN], "description-list": [BOX(".k-dl"), ["Labels|برچسب‌ها", ".k-dl__label", "ct"], ["Values|مقدارها", ".k-dl__value", "ct"], TITLE_P(".k-dl__title")],
  "data-table": [["Header|سرستون", ".k-table thead th", "cbtp"], ["Cells|خانه‌ها", ".k-table tbody td", "cbtp"], ["Row on hover|ردیف زیر ماوس", ".k-table tbody tr:hover td", "cb"], BOX(".k-table-wrap"), ["Caption|عنوان جدول", ".k-table caption", "ct"]],
  "bar-chart": CHART, "line-chart": CHART, "pie-chart": CHART, sparkline: [], "activity-heatmap": CHART, "bar-list": [["Names|نام‌ها", ".k-barlist__label", "ct"], ["Numbers|عددها", ".k-barlist__value", "ct"], ["Bars|میله‌ها", ".k-barlist__fill", "br"]], "proportion-bar": [["Legend|راهنما", ".k-proportion__legend", "ct"]],
  meter: [TITLE_P(".k-meter__label"), ["Number|عدد", ".k-meter__value", "ct"], ["Bar|نوار", ".k-meter__fill", "b"], ["Track|مسیر", ".k-meter__track", "br"]],
  progress: [["Label|برچسب", ".k-progress-field__label", "ct"], ["Bar|نوار", ".k-progress__bar", "b"], ["Track|مسیر", ".k-progress", "br"]],
  "tree-view": [ITEM(".k-tree__row", '.k-tree__item[aria-selected="true"] > .k-tree__row')], "virtual-list": [BOX(".k-vlist"), ["Items|موردها", ".k-vlist__item", "cbtp"]],
  countdown: [["Numbers|عددها", ".k-countdown__num", "cbtpro"], ["Names|نام‌ها", ".k-countdown__name", "ct"]], money: [["Amount|مبلغ", ".k-money__amount", "ct"], ["Unit|واحد", ".k-money__unit", "ct"]], "price-range": [["Boxes|کادرها", ".k-price-range__input", "cbtpro"], LABEL_P, ["Bar|نوار", ".k-slider__fill", "b"]],
  "swatch-group": [["Colors|رنگ‌ها", ".k-swatch__color", "rz"], ["Names|نام‌ها", ".k-swatch__label", "ct"]], "qr-code": [["Code|کد", ".k-qr__fg", "f"], BOX(".k-qr")],
  calendar: [BOX(".k-calendar"), ["Days|روزها", ".k-calendar__day", "cbtrha", '.k-calendar__day[aria-pressed="true"], {{WRAPPER}} .k-calendar__day[aria-selected="true"]']], "date-tile": [BOX(".k-datetile"), ["Day|روز", ".k-datetile__day", "ct"], ["Header|سربرگ", ".k-datetile__head", "cb"]],
  "month-picker": [BOX(".k-monthpicker"), ["Months|ماه‌ها", ".k-monthpicker__month", "cbtrh"]], "time-clock": [BOX(".k-clock")], "appointment-picker": [["Days|روزها", ".k-appt__day", "cbtorh"], ["Times|ساعت‌ها", ".k-appt__time", "cbtorh"]],
  "business-hours": [BOX(".k-hours"), ["Days|روزها", ".k-hours__name", "ct"]], "event-calendar": [BOX(".k-evcal"), TITLE_P(".k-evcal__title"), ["Events|رویدادها", ".k-evcal__event", "cbtr"]], scheduler: [BOX(".k-sched"), TITLE_P(".k-sched__title"), ["Events|رویدادها", ".k-sched__event", "cbtr"]],
  kanban: [["Columns|ستون‌ها", ".k-kanban__col", "bporsz"], ["Cards|کارت‌ها", ".k-kanban__card", "cbtporsh"], TITLE_P(".k-kanban__title")], gantt: [BOX(".k-gantt"), ["Bars|میله‌ها", ".k-gantt__bar", "cbr"], ["Names|نام کارها", ".k-gantt__label", "ctb"]], sortable: [["Items|موردها", ".k-sortable__item", "cbtporsh"]],
  chat: [BOX(".k-chat"), ["Bubbles|حباب پیام", ".k-msg__bubble", "cbtpr"], ["Visitor’s bubbles|حباب کاربر", '.k-msg[data-from="user"] .k-msg__bubble', "cb"]], "chat-message": [["Bubbles|حباب پیام", ".k-msg__bubble", "cbtpr"]], "chat-composer": [BOX(".k-composer")], "typing-indicator": [["Dots|نقطه‌ها", ".k-typing__dots", "c"]],
  "streaming-text": [TEXT_P(".k-stream")], "notification-list": [BOX(".k-notif"), ["Items|موردها", ".k-notif__item", "bph"], TITLE_P(".k-notif__item-title")], "notification-center": [["Bell|زنگ", ".k-notif__bell", "cbrh"], ["Items|موردها", ".k-notif__item", "bph"], TITLE_P(".k-notif__item-title")],
  "code-block": [BOX(".k-code"), ["Code|کد", ".k-code__pre", "cbt"]], "diff-viewer": [BOX(".k-diff")], "json-viewer": [BOX(".k-json")],
  checkbox: [["Label|برچسب", ".k-check__label", "ct"], ["Box|کادر", ".k-checkbox", "bor"]], switch: [["Label|برچسب", ".k-check__label", "ct"], ["Switch|کلید", ".k-switch", "b"], ["Switch when on|کلید روشن", ".k-switch:checked", "b"]], "radio-group": [LABEL_P, ["Options|گزینه‌ها", ".k-check", "cbtpro"], HINT_P],
  select: [["Field box|کادر فیلد", ".k-select__control", "cbtproh"], LABEL_P, HINT_P, LISTBOX], combobox: [...FIELD, LISTBOX], "province-select": [...FIELD, LISTBOX], "city-select": [...FIELD, LISTBOX], "multi-select": [LABEL_P, HINT_P, LISTBOX], otp: [["Boxes|خانه‌ها", ".k-otp__slot", "cbtroz"], LABEL_P, HINT_P],
  rating: [["Stars|ستاره‌ها", ".k-rating__star", "c"]], slider: [LABEL_P, ["Bar|نوار", ".k-slider__fill", "b"], ["Track|مسیر", ".k-slider__track", "br"], ["Number|عدد", ".k-slider__value", "ct"]], "file-upload": [["Box|کادر", ".k-dropzone", "bporh"], TITLE_P(".k-dropzone__title"), LABEL_P],
  "password-strength": [["Text|متن", ".k-strength__label", "ct"]], "inline-edit": [TEXT_P(".k-inline-edit__view")], "signature-pad": [["Box|کادر", ".k-signature__pad", "bor"], LABEL_P], "image-cropper": [["Box|کادر", ".k-cropper__stage", "br"]], "rich-text": [["Box|کادر", ".k-rte__box", "bor"], ["Text|متن", ".k-rte__area", "ctp"], ["Toolbar|نوار ابزار", ".k-rte__bar", "bp"], LABEL_P],
  cascader: [...FIELD, POP(".k-cascader__popup")], "tree-select": [["Field box|کادر فیلد", ".k-tree-select__box", "cbtproh"], LABEL_P, HINT_P], "transfer-list": [["Lists|فهرست‌ها", ".k-transfer__panel", "bors"], TITLE_P(".k-transfer__title"), ["Items|موردها", ".k-transfer__item", "ctph"]],
  "emoji-picker": [BOX(".k-emoji")], "search-suggest": [["Search box|کادر جستجو", ".k-search-suggest__box", "bpor"], ["Panel|پنجرهٔ پیشنهاد", ".k-search-suggest__panel", "bpors"]], "filter-builder": [BOX(".k-filter"), BTN], form: [LABEL_P, INPUT_P, HINT_P, BTN],
  "iran-map": [["Provinces|استان‌ها", ".k-iran-map__province", "f"]], "address-form": [...FIELD, TITLE_P(".k-address__legend")], "plate-input": [["Plate|پلاک", ".k-plate", "rs"], LABEL_P, HINT_P], date: [["Date|تاریخ", "time", "ct"]], "relative-time": [["Date|تاریخ", "time", "ct"]], toaster: [["Toast|اعلان", ".k-toast", "cbtprs"]], "tag-input": [["Field box|کادر فیلد", ".k-tag-input", "cbtpro"], LABEL_P, HINT_P, ["Tags|برچسب‌ها", ".k-badge", "cb"]],
};
/** فیلدهای معمولی: برچسب، کادر و راهنما */
export const partsFor = (slug) => PARTS[slug] ?? FIELD;
export const PARTS_SLUGS = Object.keys(PARTS);

/** رنگ‌های معنایی که در زبانهٔ استایل می‌آیند؛ هر کدام فقط اگر CSS همان کامپوننت از آن استفاده کند */
export const TOKENS = {
  hover: ["Brand color on hover|رنگ اصلی زیر ماوس", ["--k-bg-brand-hover"]],
  onbrand: ["Text on the brand color|متن روی رنگ اصلی", ["--k-text-on-brand"]],
  text: ["Text|متن", ["--k-text-primary"]],
  muted: ["Secondary text|متن کم‌رنگ", ["--k-text-secondary", "--k-text-tertiary", "--k-text-quaternary"]],
  surface: ["Background|پس‌زمینه", ["--k-bg-primary", "--k-bg-elevated"]],
  subtle: ["Light background|پس‌زمینهٔ ملایم", ["--k-bg-secondary", "--k-bg-tertiary", "--k-bg-muted", "--k-bg-hover"]],
  border: ["Borders|خط‌ها", ["--k-border-primary", "--k-border-secondary", "--k-border-input", "--k-border-control"]],
};

/** آیکون پنل المنتور */
export const ICONS_FOR = Object.fromEntries(`accordion=accordion
tabs=tabs
button=button
button-group=dual-button
card=info-box
gallery=gallery-grid
carousel=slides
data-table=table
bar-chart=skill-bar
line-chart=dashboard
pie-chart=counter-circle
countdown=countdown
rating=rating
progress=skill-bar
timeline=time-line
navbar=nav-menu
side-nav=sidebar
breadcrumb=breadcrumbs
pagination=post-navigation
alert=alert
banner=notification
dialog=lightbox
drawer=off-canvas
calendar=calendar
date-picker=calendar
date-range-picker=date
event-calendar=calendar
scheduler=calendar
iran-map=google-maps
address-form=map-pin
invoice=price-table
receipt=price-list
bank-card=credit-card
price=price-list
money=price-list
form=form-horizontal
input=text-field
textarea=text-area
select=select
checkbox=checkbox
switch=toggle
toggle=toggle
radio-group=radio
file-upload=upload
search-suggest=search
toc=table-of-contents
divider=divider
code-block=code
json-viewer=code-bold
diff-viewer=code
avatar=person
persona=person
navigation-bar=nav-menu
list=bullet-list
list-item=bullet-list
split-button=dual-button
fab=plus-circle
fab-menu=plus-circle
link=link
info-label=info-circle-o
gauge=dashboard
activity-rings=counter-circle
wheel-picker=number-field
date-wheel-picker=date
time-wheel-picker=clock-o
avatar-group=person
chat=commenting-o
chat-message=commenting-o
kanban=columns
gantt=time-line
tooltip=help-o
stepper=number-field
qr-code=barcode
rich-text=text-area
time-picker=clock-o
time-input=clock-o
business-hours=clock-o
splitter=columns
mobile=device-mobile
landline=tel-field
stat-card=counter
copy-button=copy
description-list=bullet-list
tree-view=editor-list-ul
notification-list=notification
notification-center=notification
image-cropper=image
color-picker=paint-brush`.split("\n").map((l) => l.split("=")));
