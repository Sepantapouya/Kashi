import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';

/// Built-in texts in Persian or English, picked from the app's locale (`Locale('en')` → English).
class KashiStrings {
  const KashiStrings._(this.en);
  final bool en;
  static KashiStrings of(BuildContext context) => KashiStrings._(Localizations.maybeLocaleOf(context)?.languageCode == 'en');
  /// messages.ts common.remove
  String remove(String item) => en ? 'Remove $item' : 'حذف $item';
  /// messages.ts descriptionList
  String copyValue(String label) => en ? 'Copy $label' : 'کپی $label';
  String copiedValue(String label) => en ? '$label copied' : '$label کپی شد';
  String get notRecorded => en ? 'Not set' : 'ثبت نشده';
  String get nationalId => en ? 'National ID' : 'کد ملی';
  String get card => en ? 'Card number' : 'شمارهٔ کارت';
  String get iban => en ? 'IBAN' : 'شمارهٔ شبا';
  String get mobile => en ? 'Mobile' : 'شمارهٔ موبایل';
  String get price => en ? 'Amount' : 'مبلغ';
  String get postal => en ? 'Postal code' : 'کد پستی';
  String get date => en ? 'Date' : 'تاریخ';
  String get badNationalId => en ? 'Invalid national ID.' : 'کد ملی معتبر نیست.';
  String get badCard => en ? 'Invalid card number.' : 'شماره کارت معتبر نیست.';
  String get badIban => en ? 'Invalid IBAN.' : 'شماره شبا معتبر نیست.';
  String get badMobile => en ? 'Invalid mobile number.' : 'شماره موبایل معتبر نیست.';
  String get badPostal => en ? 'Invalid postal code.' : 'کد پستی معتبر نیست.';
  String get required => en ? 'Required.' : 'این بخش را پر کنید.';
  String get toman => en ? 'Toman' : 'تومان';
  String get today => en ? 'Today' : 'امروز';
  String get cancel => en ? 'Cancel' : 'انصراف';
  String get confirm => en ? 'OK' : 'تأیید';
  String get prevMonth => en ? 'Previous month' : 'ماه قبل';
  String get nextMonth => en ? 'Next month' : 'ماه بعد';
  String get pickDate => en ? 'Choose a date' : 'انتخاب تاریخ';
  String get month => en ? 'Month' : 'ماه';
  String get year => en ? 'Year' : 'سال';
  String get calendar => en ? 'Calendar' : 'تقویم';
  String get billId => en ? 'Bill ID' : 'شناسهٔ قبض';
  String get paymentId => en ? 'Payment ID' : 'شناسهٔ پرداخت';
  String get badBillId => en ? 'Invalid bill ID; read it from the bill again.' : 'شناسهٔ قبض معتبر نیست؛ آن را از روی قبض دوباره بخوانید.';
  String get badPaymentId => en ? "This payment ID doesn't match the bill ID." : 'شناسهٔ پرداخت با این شناسهٔ قبض جور نیست.';
  // the same texts as @kashi-ui/persian (messages-fa.ts / messages.ts)
  String get close => en ? 'Close' : 'بستن';
  String get clear => en ? 'Clear' : 'پاک کردن';
  String get loading => en ? 'Loading' : 'در حال بارگذاری';
  String get prev => en ? 'Previous' : 'قبلی';
  String get next => en ? 'Next' : 'بعدی';
  String get noOptions => en ? 'No options to choose from.' : 'گزینه‌ای برای انتخاب نیست.';
  String get otp => en ? 'Verification code' : 'کد تأیید';
  String get quantity => en ? 'Quantity' : 'تعداد';
  String get increment => en ? 'Increase' : 'افزایش';
  String get decrement => en ? 'Decrease' : 'کاهش';
  String get from => en ? 'From' : 'از';
  String get to => en ? 'To' : 'تا';
  String get priceMin => en ? 'Lowest' : 'ارزان‌ترین';
  String get priceMax => en ? 'Highest' : 'گران‌ترین';
  String get priceRange => en ? 'Price range' : 'بازهٔ قیمت';
  String get sliderFrom => en ? 'Minimum' : 'حداقل';
  String get sliderTo => en ? 'Maximum' : 'حداکثر';
  String get clock => en ? 'Choose a time' : 'انتخاب ساعت';
  String get openClock => en ? 'Choose a time from the clock' : 'انتخاب ساعت از روی ساعت';
  String get hour => en ? 'Hour' : 'ساعت';
  String get minute => en ? 'Minute' : 'دقیقه';
  String get now => en ? 'Now' : 'اکنون';
  String get time => en ? 'Time' : 'ساعت';
  String get dateRange => en ? 'Date range' : 'بازهٔ تاریخ';
  String get dateRangePlaceholder => en ? 'Select a date range' : 'انتخاب بازهٔ تاریخ';
  String get pickEnd => en ? 'Now choose the end date.' : 'حالا تاریخ پایان را انتخاب کنید.';
  String get presets => en ? 'Shortcuts' : 'میان‌برها';
  String lastDays(String n) => en ? 'Last $n days' : '$n روز اخیر';
  String get thisMonth => en ? 'This month' : 'این ماه';
  String get lastMonth => en ? 'Last month' : 'ماه قبل';
  String get range => en ? ' – ' : ' تا ';
  String get toasts => en ? 'Notifications' : 'اعلان‌ها';
  String get closeToast => en ? 'Close notification' : 'بستن اعلان';
  String get bannerLabel => en ? 'Announcement' : 'اطلاعیه';
  String get closeBanner => en ? 'Dismiss announcement' : 'بستن اطلاعیه';
  String get expandSheet => en ? 'Expand sheet' : 'باز کردن کامل برگه';
  String get collapseSheet => en ? 'Collapse sheet' : 'کوچک کردن برگه';
  String get avatarUnknown => en ? 'User' : 'کاربر';
  String avatarMore(String n) => en ? '$n more' : '$n نفر دیگر';
  String get online => en ? 'Online' : 'آنلاین';
  String get offline => en ? 'Offline' : 'آفلاین';
  String get busy => en ? 'Busy' : 'مشغول';
  String get away => en ? 'Away' : 'غایب';
  String ofTotal(String a, String b) => en ? '$a of $b' : '$a از $b';
  String percent(String n) => en ? '$n%' : '$n٪';
  String get pagination => en ? 'Pagination' : 'صفحه‌بندی';
  String page(String n) => en ? 'Page $n' : 'صفحهٔ $n';
  String get perPage => en ? 'Per page' : 'در هر صفحه';
  String get selectAll => en ? 'Select all rows' : 'انتخاب همهٔ ردیف‌ها';
  String get selectRow => en ? 'Select row' : 'انتخاب ردیف';
  String sortBy(String col) => en ? 'Sort by $col' : 'مرتب‌سازی بر اساس $col';
  String get tableEmpty => en ? 'No data.' : 'داده‌ای وجود ندارد.';
  String rows(String n) => en ? '$n ${n == '1' ? 'row' : 'rows'}' : '$n ردیف';
  String get rial => en ? 'Rial' : 'ریال';
  String get province => en ? 'Province' : 'استان';
  String get city => en ? 'City' : 'شهر';
  String get plate => en ? 'License plate' : 'پلاک خودرو';
  String get bankCard => en ? 'Bank card' : 'کارت بانکی';
  String get expiry => en ? 'Expires' : 'انقضا';
  /// EmptyState presets: [title, description]
  List<String> get emptyNoData => en ? const ['Nothing here yet', 'Create the first item.'] : const ['هنوز چیزی اینجا نیست', 'اولین مورد را بسازید.'];
  List<String> get emptyNoResults => en ? const ['No results found', 'Try a different search or filter.'] : const ['نتیجه‌ای پیدا نشد', 'عبارت یا فیلتر دیگری را امتحان کنید.'];
  List<String> get emptyError => en ? const ["Couldn't load this", 'Try again.'] : const ['بارگذاری انجام نشد', 'دوباره امتحان کنید.'];
  List<String> get emptyOffline => en ? const ["You're offline", 'Data refreshes once you reconnect.'] : const ['اتصال اینترنت قطع است', 'پس از اتصال، داده‌ها به‌روز می‌شوند.'];
  // navigation bar, list, split button, overflow, gauge, rings, wheels, info label, link
  String get listSeparator => en ? ', ' : '، ';
  String get removeShort => en ? 'Remove' : 'حذف';
  String get navigation => en ? 'Main navigation' : 'پیمایش اصلی';
  String navigationBadge(String n) => en ? '$n new' : '$n مورد تازه';
  String get navigationDot => en ? 'New' : 'مورد تازه';
  String listActionsFor(String title) => en ? 'Actions for $title' : 'کارهای $title';
  String get splitMore => en ? 'More options' : 'گزینه‌های بیشتر';
  String get more => en ? 'More' : 'بیشتر';
  String get moreTools => en ? 'More tools' : 'ابزارهای بیشتر';
  String moreTabs(String n) => en ? '$n more ${n == '1' ? 'tab' : 'tabs'}' : '$n زبانهٔ دیگر';
  String get gaugeOk => en ? 'Normal' : 'عادی';
  String get gaugeWarning => en ? 'Warning' : 'هشدار';
  String get gaugeCritical => en ? 'Critical' : 'بحرانی';
  String get progress => en ? 'Progress' : 'پیشرفت';
  String get day => en ? 'Day' : 'روز';
  String about(String label) => en ? 'About $label' : 'توضیح $label';
  String get newTab => en ? 'opens in a new tab' : 'در صفحهٔ تازه باز می‌شود';
  String get orgChart => en ? 'Organization chart' : 'چارت سازمانی';
  String orgReports(String n) => en ? '$n ${n == '1' ? 'report' : 'reports'}' : '$n زیرمجموعه';
  String expand(String name) => en ? 'Expand $name' : 'باز کردن $name';
  String collapse(String name) => en ? 'Collapse $name' : 'بستن $name';
  String barcode(String value) => en ? 'Barcode $value' : 'بارکد $value';
  String get barcodeInvalid => en ? 'This value does not fit this barcode type.' : 'این مقدار در این نوع بارکد جا نمی‌شود.';
  // assistant (messages-fa.ts chat, composer, reasoning, toolCall, approval, sources, feedback)
  String get you => en ? 'You' : 'شما';
  String get assistant => en ? 'Assistant' : 'دستیار';
  String get typing => en ? 'Typing' : 'در حال نوشتن';
  String typingBy(String name) => en ? '$name is typing' : '$name در حال نوشتن است';
  String get message => en ? 'Message' : 'پیام';
  String get messagePlaceholder => en ? 'Write a message…' : 'پیامتان را بنویسید…';
  String get send => en ? 'Send' : 'ارسال';
  String get stopResponse => en ? 'Stop response' : 'توقف پاسخ';
  String get suggestions => en ? 'Suggestions' : 'پیشنهادها';
  String get copy => en ? 'Copy' : 'کپی';
  String get copied => en ? 'Copied' : 'کپی شد';
  String get retry => en ? 'Try again' : 'تلاش دوباره';
  String get sending => en ? 'Sending' : 'در حال ارسال';
  String get sent => en ? 'Sent' : 'ارسال شد';
  String get read => en ? 'Read' : 'خوانده شد';
  String get notSent => en ? 'Not sent' : 'ارسال نشد';
  String get thinking => en ? 'Thinking' : 'در حال فکر کردن';
  String thoughtFor(String n) => en ? 'Thought for $n ${n == '1' ? 'second' : 'seconds'}' : '$n ثانیه فکر کرد';
  String get reasoningSteps => en ? 'Reasoning steps' : 'مراحل فکر کردن';
  String get stepPending => en ? 'waiting' : 'در انتظار';
  String get stepRunning => en ? 'running' : 'در حال اجرا';
  String get stepDone => en ? 'done' : 'انجام شد';
  String get stepError => en ? 'failed' : 'ناموفق';
  String seconds(String n) => en ? '$n s' : '$n ثانیه';
  String get toolInput => en ? 'Input' : 'ورودی';
  String get toolOutput => en ? 'Result' : 'نتیجه';
  String get stop => en ? 'Stop' : 'توقف';
  String get approve => en ? 'Allow' : 'اجازه می‌دهم';
  String get reject => en ? "Don't allow" : 'اجازه نمی‌دهم';
  String get approved => en ? 'You allowed this' : 'اجازه دادید';
  String get rejected => en ? 'You did not allow this' : 'اجازه ندادید';
  String get expired => en ? 'This request has expired' : 'مهلت پاسخ تمام شد';
  String get actionFailed => en ? 'That did not work; try again.' : 'انجام نشد؛ دوباره امتحان کنید.';
  String get dontAskAgain => en ? "Don't ask again in this chat" : 'برای این گفتگو دیگر نپرس';
  String get sources => en ? 'Sources' : 'منابع';
  String source(String n, String title) => en ? 'Source $n: $title' : 'منبع $n: $title';
  String moreSources(String n) => en ? '$n more' : '$n منبع دیگر';
  String get less => en ? 'Show less' : 'کمتر';
  String get wasUseful => en ? 'Was this answer useful?' : 'این پاسخ به کارتان آمد؟';
  String get goodAnswer => en ? 'Good answer' : 'پاسخ خوب بود';
  String get badAnswer => en ? 'Bad answer' : 'پاسخ خوب نبود';
  String get whatWrong => en ? 'What went wrong?' : 'چه چیزی درست نبود؟';
  List<String> get feedbackReasons => en
      ? const ['Incorrect', 'Incomplete', 'Not what I asked', 'Out of date', 'Wrong tone']
      : const ['نادرست بود', 'ناقص بود', 'به سؤالم ربط نداشت', 'قدیمی بود', 'لحنش مناسب نبود'];
  String get skip => en ? 'Skip' : 'بدون توضیح';
  String get feedbackThanks => en ? 'Thanks for your feedback.' : 'ممنون از بازخوردتان.';
  // shop and flow
  String get breadcrumb => en ? 'Breadcrumb' : 'مسیر';
  String get showFullPath => en ? 'Show full path' : 'نمایش مسیر کامل';
  String get steps => en ? 'Steps' : 'مراحل';
  String get completed => en ? 'completed' : 'انجام شده';
  String get currentStep => en ? 'current step' : 'مرحلهٔ فعلی';
  String get hasError => en ? 'has an error' : 'خطا دارد';
  String get optional => en ? 'optional' : 'اختیاری';
  String get rating => en ? 'Rating' : 'امتیاز';
  String get increase => en ? 'increase' : 'افزایش';
  String get decrease => en ? 'decrease' : 'کاهش';
  String get unchanged => en ? 'No change' : 'بدون تغییر';
  String get addToCart => en ? 'Add to cart' : 'افزودن به سبد';
  String get soldOut => en ? 'Sold out' : 'ناموجود';
  String onlyLeft(String n) => en ? 'Only $n left' : 'فقط $n عدد مانده';
  String off(String percent) => en ? '$percent off' : '$percent تخفیف';
  String wasPrice(String p) => en ? 'Previous price $p' : 'قیمت قبلی $p';
  String get favorite => en ? 'Add to favorites' : 'افزودن به علاقه‌مندی‌ها';
  String get contactUs => en ? 'Contact us' : 'تماس بگیرید';
  String get free => en ? 'Free' : 'رایگان';
  String get choosePlan => en ? 'Choose this plan' : 'انتخاب این پلن';
  String get currentPlan => en ? 'Your current plan' : 'پلن فعلی شما';
  String get recommended => en ? 'Recommended' : 'پیشنهاد ما';
  String get notIncluded => en ? 'not included' : 'ندارد';
  String get passwordStrength => en ? 'Password strength' : 'قدرت رمز';
  List<String> get passwordLevels => en ? const ['Weak', 'Fair', 'Good', 'Strong'] : const ['ضعیف', 'متوسط', 'خوب', 'قوی'];
  List<String> get passwordRules => en
      ? const ['At least 8 characters', 'Upper and lower case letters', 'A digit', 'A symbol']
      : const ['دست‌کم ۸ نویسه', 'حروف بزرگ و کوچک', 'یک رقم', 'یک نشانه'];
  String get hoursUnit => en ? 'hours' : 'ساعت';
  String get minutesUnit => en ? 'minutes' : 'دقیقه';
  String get secondsUnit => en ? 'seconds' : 'ثانیه';
  String get daysUnit => en ? 'days' : 'روز';
  String get tags => en ? 'Tags' : 'برچسب‌ها';
  String get addTag => en ? 'Type and press Enter' : 'بنویسید و Enter بزنید';
  String get duplicateTag => en ? 'Already added.' : 'این مورد قبلاً اضافه شده است.';
  String get copyCode => en ? 'Copy code' : 'کپی کد';
  String get tree => en ? 'Tree' : 'درخت';
  String get edit => en ? 'Edit' : 'ویرایش';
  String get save => en ? 'Save' : 'ذخیره';
  String slide(String a, String b) => en ? 'Slide $a of $b' : 'اسلاید $a از $b';
  // lists, charts and app frame
  String get search => en ? 'Search' : 'جستجو';
  String get chooseMonth => en ? 'Choose a month' : 'انتخاب ماه';
  String get prevYear => en ? 'Previous year' : 'سال قبل';
  String get nextYear => en ? 'Next year' : 'سال بعد';
  String activity(String n) => en ? '$n activities' : '$n فعالیت';
  String get signature => en ? 'Signature' : 'امضا';
  String get signHere => en ? 'Sign here' : 'اینجا امضا کنید';
  String get undo => en ? 'Undo' : 'برگرداندن';
  String get moveUp => en ? 'Move up' : 'بالاتر ببر';
  String get moveDown => en ? 'Move down' : 'پایین‌تر ببر';
  String get showMore => en ? 'Show more' : 'نمایش بیشتر';
  String get endOfList => en ? "That's everything." : 'همه را دیدید.';
  String get loadFailed => en ? "Couldn't load more." : 'بارگذاری انجام نشد.';
  String get markAllRead => en ? 'Mark all as read' : 'همه را خواندم';
  String get noNotifications => en ? 'No notifications yet' : 'هنوز اعلانی نیست';
  String get unread => en ? 'unread' : 'خوانده‌نشده';
  String get menu => en ? 'Menu' : 'منو';
  String get invoice => en ? 'Sales invoice' : 'صورتحساب فروش';
  String get proforma => en ? 'Proforma invoice' : 'پیش‌فاکتور';
  String get number => en ? 'Number' : 'شماره';
  String get seller => en ? 'Seller' : 'فروشنده';
  String get buyer => en ? 'Buyer' : 'خریدار';
  String get subtotal => en ? 'Subtotal' : 'جمع';
  String get discount => en ? 'Discount' : 'تخفیف';
  String vat(String percent) => en ? 'VAT $percent' : 'مالیات ارزش افزوده $percent';
  String get payable => en ? 'Payable' : 'قابل پرداخت';
  String get needBill => en ? 'Enter the bill ID first.' : 'اول شناسهٔ قبض را وارد کنید.';
}

/// Turns whatever the user types (Persian, Arabic or Latin digits, spaces, dashes) into the
/// field's display format, and keeps the caret at the end of the digits it has typed.
class _DigitsFormatter extends TextInputFormatter {
  _DigitsFormatter(this.maxDigits, this.format, this.persian);
  final int maxDigits;
  final String Function(String digits) format;
  final bool persian;
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    var d = onlyDigits(newValue.text);
    if (d.length > maxDigits) d = d.substring(0, maxDigits);
    var out = format(d);
    if (persian) out = toFaDigits(out);
    // caret: after the same number of digits as before it in the raw input
    final before = onlyDigits(newValue.text.substring(0, newValue.selection.end.clamp(0, newValue.text.length))).length.clamp(0, d.length);
    var pos = 0, seen = 0;
    while (pos < out.length && seen < before) {
      if (RegExp(r'[0-9۰-۹]').hasMatch(out[pos])) seen++;
      pos++;
    }
    return TextEditingValue(text: out, selection: TextSelection.collapsed(offset: pos));
  }
}

/// Shared base: an LTR digits field inside an RTL form, with a Kashi label, validation and a live trailing hint
/// (the bank, the operator, the amount in words).
class _PersianDigitsField extends StatefulWidget {
  const _PersianDigitsField({
    super.key, required this.label, required this.maxDigits, required this.format, required this.valid, required this.invalidText,
    this.trailing, this.helper, this.onChanged, this.initialValue, this.persianDigits = true, this.required = false,
    this.hint, this.validateWhen,
  });
  final String label, invalidText;
  final int maxDigits;
  final String Function(String) format;
  final bool Function(String) valid;
  final String? Function(String digits)? trailing, helper;
  final String? hint, initialValue;
  final ValueChanged<String>? onChanged;
  final bool persianDigits, required;
  /// when to show the error while typing: by default once the field has its full length; after leaving the field, always
  final bool Function(String digits)? validateWhen;
  @override
  State<_PersianDigitsField> createState() => _PersianDigitsFieldState();
}

class _PersianDigitsFieldState extends State<_PersianDigitsField> {
  late final TextEditingController _c;
  String _digits = '';
  bool _touched = false;

  @override
  void initState() {
    super.initState();
    _digits = onlyDigits(widget.initialValue ?? '');
    final shown = widget.format(_digits);
    _c = TextEditingController(text: widget.persianDigits ? toFaDigits(shown) : shown);
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  String? _error(String d) {
    if (d.isEmpty) return widget.required && _touched ? KashiStrings.of(context).required : null;
    final ready = _touched || (widget.validateWhen?.call(d) ?? d.length >= widget.maxDigits);
    return ready && !widget.valid(d) ? widget.invalidText : null;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, t = Theme.of(context).textTheme, m = KashiMetrics.of(context);
    final trailing = widget.trailing?.call(_digits);
    final error = _error(_digits);
    return KashiField(
      label: widget.label,
      required: widget.required,
      hint: widget.helper?.call(_digits),
      error: error,
      onFocusChange: (f) => f ? null : setState(() => _touched = true),
      builder: (context, decoration) => TextFormField(
        controller: _c,
        keyboardType: TextInputType.number,
        textDirection: TextDirection.ltr,
        textAlign: TextAlign.end,
        style: t.bodyMedium,
        inputFormatters: [_DigitsFormatter(widget.maxDigits, widget.format, widget.persianDigits)],
        validator: (_) {
          final e = _error(_digits) ?? (widget.required && _digits.isEmpty ? KashiStrings.of(context).required : null);
          if (e != null && !_touched) WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? setState(() => _touched = true) : null);
          return e;
        },
        onChanged: (v) {
          setState(() => _digits = onlyDigits(v));
          widget.onChanged?.call(_digits);
        },
        decoration: decoration.copyWith(
          hintText: widget.hint,
          hintTextDirection: TextDirection.ltr,
          suffixIcon: trailing == null
              ? null
              : Padding(
                  padding: EdgeInsetsDirectional.only(start: KashiSpace.s2, end: m.controlPaddingXMd),
                  // .k-input__meta
                  child: Text(trailing, style: t.bodySmall!.copyWith(color: k.textTertiary)),
                ),
          suffixIconConstraints: const BoxConstraints(),
        ),
      ),
    );
  }
}

/// An outline border that also paints Kashi's focus ring outside itself (`box-shadow: 0 0 0 4px var(--k-ring-brand)`),
/// so the ring hugs the field exactly and animates with the border.
class KashiInputBorder extends OutlineInputBorder {
  const KashiInputBorder({super.borderSide, super.borderRadius = const BorderRadius.all(Radius.circular(KashiRadius.control)), this.ring = const Color(0x00000000)});
  final Color ring;

  @override
  KashiInputBorder copyWith({BorderSide? borderSide, BorderRadius? borderRadius, double? gapPadding, Color? ring}) =>
      KashiInputBorder(borderSide: borderSide ?? this.borderSide, borderRadius: borderRadius ?? this.borderRadius, ring: ring ?? this.ring);

  @override
  ShapeBorder? lerpFrom(ShapeBorder? a, double t) => a is KashiInputBorder
      ? KashiInputBorder(borderSide: BorderSide.lerp(a.borderSide, borderSide, t), borderRadius: BorderRadius.lerp(a.borderRadius, borderRadius, t)!, ring: Color.lerp(a.ring, ring, t)!)
      : super.lerpFrom(a, t);

  @override
  ShapeBorder? lerpTo(ShapeBorder? b, double t) => b is KashiInputBorder
      ? KashiInputBorder(borderSide: BorderSide.lerp(borderSide, b.borderSide, t), borderRadius: BorderRadius.lerp(borderRadius, b.borderRadius, t)!, ring: Color.lerp(ring, b.ring, t)!)
      : super.lerpTo(b, t);

  @override
  void paint(Canvas canvas, Rect rect, {double? gapStart, double gapExtent = 0.0, double gapPercentage = 0.0, TextDirection? textDirection}) {
    if (ring.a > 0) {
      const w = KashiControl.ringWidth;
      final outer = borderRadius.toRRect(rect).inflate(w / 2);
      canvas.drawRRect(outer, Paint()..style = PaintingStyle.stroke..strokeWidth = w..color = ring);
    }
    super.paint(canvas, rect, gapStart: gapStart, gapExtent: gapExtent, gapPercentage: gapPercentage, textDirection: textDirection);
  }

  @override
  bool operator ==(Object other) => other is KashiInputBorder && other.ring == ring && super == other;
  @override
  int get hashCode => Object.hash(super.hashCode, ring);
}

/// Kashi's field frame, the same as `.k-field` on the web: the label above, a 40px control with a 4px focus ring,
/// a hover border, and the hint or error below. Wrap any input in it:
///
/// ```dart
/// KashiField(label: 'ایمیل', builder: (context, d) => TextField(decoration: d.copyWith(hintText: 'you@example.com')))
/// ```
class KashiField extends StatefulWidget {
  const KashiField({super.key, this.label, this.required = false, this.hint, this.error, this.onFocusChange, required this.builder});
  final String? label, hint, error;
  final bool required;
  final ValueChanged<bool>? onFocusChange;
  /// gets an [InputDecoration] with Kashi's borders for the current hover/error state
  final Widget Function(BuildContext context, InputDecoration decoration) builder;
  @override
  State<KashiField> createState() => _KashiFieldState();
}

class _KashiFieldState extends State<KashiField> {
  bool _focus = false, _hover = false;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, t = Theme.of(context).textTheme, m = KashiMetrics.of(context);
    final bad = widget.error != null;
    final ring = bad ? k.ringError : k.ringBrand;
    KashiInputBorder b(Color c, [Color ring = const Color(0x00000000)]) =>
        KashiInputBorder(borderSide: BorderSide(color: c), borderRadius: BorderRadius.circular(m.radiusControl), ring: ring);
    final edge = bad ? k.borderError : _focus ? k.borderBrand : _hover ? k.textQuaternary : k.borderControl;
    final decoration = InputDecoration(
      isDense: true,
      filled: true,
      fillColor: k.bgPrimary,
      // 40px: one line of body text (15 × 1.75 = 26.25) plus the padding, like --k-control-height-md
      contentPadding: EdgeInsets.symmetric(horizontal: m.controlPaddingXMd, vertical: (m.controlHeightMd - m.fontSizeMd * KashiText.body.height - 2) / 2),
      border: b(edge),
      enabledBorder: b(edge),
      focusedBorder: b(edge, ring),
      errorBorder: b(k.borderError),
      focusedErrorBorder: b(k.borderError, ring),
      // the message is drawn under the frame, like .k-hint--error
      errorStyle: const TextStyle(height: 0, fontSize: 0),
      constraints: BoxConstraints(minHeight: m.controlHeightMd),
    );
    final message = widget.error ?? widget.hint;
    return Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (widget.label != null)
        Padding(
          padding: EdgeInsets.only(bottom: m.controlFieldGap),
          child: Text.rich(TextSpan(text: widget.label, children: [if (widget.required) TextSpan(text: ' *', style: TextStyle(color: k.textError))]),
              style: t.labelLarge!.merge(m.text(KashiText.label, color: k.textSecondary))),
        ),
      MouseRegion(
        onEnter: (_) => setState(() => _hover = true),
        onExit: (_) => setState(() => _hover = false),
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onFocusChange: (f) {
            setState(() => _focus = f);
            widget.onFocusChange?.call(f);
          },
          child: widget.builder(context, decoration),
        ),
      ),
      AnimatedSize(
        duration: KashiMotion.normal,
        curve: KashiMotion.standard,
        alignment: AlignmentDirectional.topStart,
        child: message == null
            ? const SizedBox(width: double.infinity)
            : Padding(
                padding: EdgeInsets.only(top: m.controlFieldGap),
                child: Text(message, key: ValueKey(message), style: t.bodySmall!.merge(m.text(KashiText.hint, color: bad ? k.textError : k.textTertiary))),
              ),
      ),
    ]);
  }
}

/// کد ملی: 10 digits with the check digit validated.
class NationalIdField extends StatelessWidget {
  const NationalIdField({super.key, this.label, this.onChanged, this.initialValue, this.persianDigits = true, this.required = false});
  final String? label, initialValue;
  final ValueChanged<String>? onChanged;
  final bool persianDigits, required;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    return _PersianDigitsField(label: label ?? s.nationalId, maxDigits: 10, format: (d) => d, valid: isValidNationalId, invalidText: s.badNationalId,
        onChanged: onChanged, initialValue: initialValue, persianDigits: persianDigits, required: required, hint: persianDigits ? '۰۰۰۰۰۰۰۰۰۰' : '0000000000');
  }
}

/// شماره کارت: grouped in fours, Luhn-checked, with the bank's name as soon as the first six digits are in.
class CardNumberField extends StatelessWidget {
  const CardNumberField({super.key, this.label, this.onChanged, this.initialValue, this.persianDigits = true, this.required = false});
  final String? label, initialValue;
  final ValueChanged<String>? onChanged;
  final bool persianDigits, required;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    return _PersianDigitsField(label: label ?? s.card, maxDigits: 16, format: formatCardNumber, valid: isValidCardNumber, invalidText: s.badCard,
        trailing: (d) => bankByCard(d)?.name, onChanged: onChanged, initialValue: initialValue, persianDigits: persianDigits, required: required, hint: persianDigits ? '۰۰۰۰ ۰۰۰۰ ۰۰۰۰ ۰۰۰۰' : '0000 0000 0000 0000');
  }
}

/// شماره شبا: IR + 24 digits, ISO 13616 check, with the bank's name.
class IbanField extends StatelessWidget {
  const IbanField({super.key, this.label, this.onChanged, this.initialValue, this.persianDigits = false, this.required = false});
  final String? label, initialValue;
  final ValueChanged<String>? onChanged;
  final bool persianDigits, required;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    String fmt(String d) => d.isEmpty ? '' : formatIban(d);
    return _PersianDigitsField(label: label ?? s.iban, maxDigits: 24, format: fmt, valid: isValidIban, invalidText: s.badIban,
        trailing: (d) => bankByIban(d)?.name, onChanged: onChanged, initialValue: initialValue, persianDigits: persianDigits, required: required, hint: 'IR00 0000 0000 0000 0000 0000 00');
  }
}

/// موبایل: accepts +98, 0098 and 9…; shows the operator.
class MobileField extends StatelessWidget {
  const MobileField({super.key, this.label, this.onChanged, this.initialValue, this.persianDigits = true, this.required = false});
  final String? label, initialValue;
  final ValueChanged<String>? onChanged;
  final bool persianDigits, required;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    return _PersianDigitsField(label: label ?? s.mobile, maxDigits: 11, format: (d) => formatMobile(d), valid: isValidMobile, invalidText: s.badMobile,
        trailing: (d) => mobileOperator(d)?.name, onChanged: (d) => onChanged?.call(normalizeMobile(d)), initialValue: initialValue,
        persianDigits: persianDigits, required: required, hint: persianDigits ? '۰۹۱۲ ۳۴۵ ۶۷۸۹' : '0912 345 6789');
  }
}

/// کد پستی: 10 digits as 12345-67890.
class PostalCodeField extends StatelessWidget {
  const PostalCodeField({super.key, this.label, this.onChanged, this.initialValue, this.persianDigits = true, this.required = false});
  final String? label, initialValue;
  final ValueChanged<String>? onChanged;
  final bool persianDigits, required;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    return _PersianDigitsField(label: label ?? s.postal, maxDigits: 10, format: formatPostalCode, valid: isValidPostalCode, invalidText: s.badPostal,
        onChanged: onChanged, initialValue: initialValue, persianDigits: persianDigits, required: required, hint: persianDigits ? '۱۲۳۴۵-۶۷۸۹۰' : '12345-67890');
  }
}

/// مبلغ: thousands separators while typing and the amount in words underneath («یک میلیون و … تومان»).
class PriceField extends StatelessWidget {
  const PriceField({super.key, this.label, this.onChanged, this.initialValue, this.persianDigits = true, this.required = false, this.rial = false});
  final String? label;
  final int? initialValue;
  final ValueChanged<int?>? onChanged;
  final bool persianDigits, required, rial;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    final unit = rial ? 'ریال' : s.toman;
    return _PersianDigitsField(label: label ?? s.price, maxDigits: 15, format: (d) => d.isEmpty ? '' : formatNumber(int.parse(d), persianDigits: persianDigits),
        valid: (d) => true, invalidText: '', validateWhen: (_) => false, trailing: (_) => unit,
        helper: (d) => d.isEmpty || s.en ? null : '${numberToWords(int.parse(d))} $unit',
        onChanged: (d) => onChanged?.call(d.isEmpty ? null : int.parse(d)), initialValue: initialValue?.toString(), persianDigits: persianDigits, required: required, hint: persianDigits ? '۰' : '0');
  }
}

/// شناسهٔ قبض: ۶ تا ۱۳ رقم با رقم کنترل؛ نوع قبض (آب، برق، گاز…) کنار فیلد.
class BillIdField extends StatelessWidget {
  const BillIdField({super.key, this.label, this.onChanged, this.initialValue, this.persianDigits = true, this.required = false});
  final String? label, initialValue;
  final ValueChanged<String>? onChanged;
  final bool persianDigits, required;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    return _PersianDigitsField(label: label ?? s.billId, maxDigits: 13, format: (d) => d, valid: isValidBillId, invalidText: s.badBillId,
        trailing: (d) { final t = isValidBillId(d) ? billService(d) : null; return t == null ? null : billServiceName(t, english: s.en); },
        onChanged: onChanged, initialValue: initialValue, persianDigits: persianDigits, required: required, hint: persianDigits ? '۰۰۰۰۰۰۰۰۰۰۰۰۰' : '0000000000000');
  }
}

/// شناسهٔ پرداخت: هر دو رقم کنترل با شناسهٔ قبض بررسی می‌شوند و مبلغ کنار فیلد می‌آید.
class PaymentIdField extends StatelessWidget {
  const PaymentIdField({super.key, required this.billId, this.label, this.onChanged, this.initialValue, this.persianDigits = true, this.required = false, this.rial = false});
  final String billId;
  final String? label, initialValue;
  final ValueChanged<String>? onChanged;
  final bool persianDigits, required, rial;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    final billOk = isValidBillId(billId);
    return _PersianDigitsField(
      key: ValueKey(billId),
      label: label ?? s.paymentId, maxDigits: 13, format: (d) => d, valid: (d) => isValidPaymentId(billId, d), invalidText: s.badPaymentId,
      validateWhen: (d) => billOk && d.length >= 6,
      trailing: (d) {
        final info = parseBill(billId, d);
        if (info == null) return null;
        final amount = rial ? info.amount : info.amount ~/ 10;
        return '${formatNumber(amount, persianDigits: persianDigits)} ${rial ? (s.en ? 'Rial' : 'ریال') : s.toman}';
      },
      helper: (d) => billOk ? null : s.needBill,
      onChanged: onChanged, initialValue: initialValue, persianDigits: persianDigits, required: required, hint: persianDigits ? '۰۰۰۰۰۰۰۰' : '00000000',
    );
  }
}
