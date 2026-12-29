// Persian utilities: a Dart port of @kashi-ui/persian. Same algorithms and data as the TypeScript
// package, checked against the same test cases (test/persian_test.dart).

// ---------------------------------------------------------------- digits
const _fa = '۰۱۲۳۴۵۶۷۸۹';
const _ar = '٠١٢٣٤٥٦٧٨٩';

/// Latin digits to Persian: `1403` → `۱۴۰۳`.
String toFaDigits(Object value) => value.toString().replaceAllMapped(RegExp(r'\d'), (m) => _fa[int.parse(m[0]!)]);

/// Persian and Arabic digits to Latin: `۱۴۰۳` → `1403`.
String toEnDigits(String value) => value.replaceAllMapped(RegExp('[۰-۹٠-٩]'), (m) {
      final i = _fa.indexOf(m[0]!);
      return '${i >= 0 ? i : _ar.indexOf(m[0]!)}';
    });

/// Keeps only the digits (in any script), returned as Latin.
String onlyDigits(String value) => toEnDigits(value).replaceAll(RegExp(r'\D'), '');

/// Thousands separators: `1250000` → `۱٬۲۵۰٬۰۰۰` (or `1,250,000` with `persianDigits: false`).
String formatNumber(num value, {bool persianDigits = true}) {
  // NaN and infinity have no digits (round() would throw); -0.4 rounds to 0, not "-0"
  if (!value.isFinite) return '';
  final rounded = value.round();
  final neg = rounded < 0;
  final s = rounded.abs().toString();
  final b = StringBuffer();
  for (var i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 == 0) b.write(',');
    b.write(s[i]);
  }
  final out = '${neg ? '-' : ''}$b';
  return persianDigits ? toFaDigits(out).replaceAll(',', '٬') : out;
}

// ---------------------------------------------------------------- Jalali calendar
// Borkowski's algorithm (as in jalaali-js, MIT), checked day by day for 1300–1500 in the TS package.

/// A Jalali (Solar Hijri) date.
class JalaliDate {
  const JalaliDate(this.year, this.month, this.day);
  final int year, month, day;
  @override
  bool operator ==(Object other) => other is JalaliDate && other.year == year && other.month == month && other.day == day;
  @override
  int get hashCode => Object.hash(year, month, day);
  @override
  String toString() => '$year/${month.toString().padLeft(2, '0')}/${day.toString().padLeft(2, '0')}';
}

const jalaliMonths = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const jalaliMonthsEn = ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'];
/// Weekdays starting on Saturday.
const weekdays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
const weekdaysShort = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const weekdaysEn = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const _breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
int _div(int a, int b) => a ~/ b;
int _mod(int a, int b) => a - (a ~/ b) * b;

({int leap, int gy, int march}) _jalCal(int jy) {
  final gy = jy + 621;
  var leapJ = -14, jp = _breaks[0], jump = 0;
  if (jy < jp || jy >= _breaks.last) throw RangeError('Jalali year out of range: $jy');
  for (var i = 1; i < _breaks.length; i++) {
    final jm = _breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += _div(jump, 33) * 8 + _div(_mod(jump, 33), 4);
    jp = jm;
  }
  var n = jy - jp;
  leapJ += _div(n, 33) * 8 + _div(_mod(n, 33) + 3, 4);
  if (_mod(jump, 33) == 4 && jump - n == 4) leapJ += 1;
  final leapG = _div(gy, 4) - _div((_div(gy, 100) + 1) * 3, 4) - 150;
  final march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + _div(jump + 4, 33) * 33;
  var leap = _mod(_mod(n + 1, 33) - 1, 4);
  if (leap == -1) leap = 4;
  return (leap: leap, gy: gy, march: march);
}

int _g2d(int gy, int gm, int gd) {
  var d = _div((gy + _div(gm - 8, 6) + 100100) * 1461, 4) + _div(153 * _mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  return d - _div(_div(gy + 100100 + _div(gm - 8, 6), 100) * 3, 4) + 752;
}

({int gy, int gm, int gd}) _d2g(int jdn) {
  var j = 4 * jdn + 139361631;
  j = j + _div(_div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  final i = _div(_mod(j, 1461), 4) * 5 + 308;
  final gd = _div(_mod(i, 153), 5) + 1;
  final gm = _mod(_div(i, 153), 12) + 1;
  final gy = _div(j, 1461) - 100100 + _div(8 - gm, 6);
  return (gy: gy, gm: gm, gd: gd);
}

int _j2d(int jy, int jm, int jd) {
  final r = _jalCal(jy);
  return _g2d(r.gy, 3, r.march) + (jm - 1) * 31 - _div(jm, 7) * (jm - 7) + jd - 1;
}

JalaliDate _d2j(int jdn) {
  final gy = _d2g(jdn).gy;
  var jy = gy - 621;
  final r = _jalCal(jy);
  var k = jdn - _g2d(gy, 3, r.march);
  if (k >= 0) {
    if (k <= 185) return JalaliDate(jy, 1 + _div(k, 31), _mod(k, 31) + 1);
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap == 1) k += 1;
  }
  return JalaliDate(jy, 7 + _div(k, 30), _mod(k, 30) + 1);
}

bool isLeapJalaliYear(int jy) => _jalCal(jy).leap == 0;
int jalaliMonthLength(int jy, int jm) => jm <= 6 ? 31 : jm <= 11 ? 30 : (isLeapJalaliYear(jy) ? 30 : 29);
bool isValidJalaliDate(int jy, int jm, int jd) => jy >= -61 && jy <= 3177 && jm >= 1 && jm <= 12 && jd >= 1 && jd <= jalaliMonthLength(jy, jm);

/// Gregorian (local date) → Jalali.
JalaliDate toJalali(DateTime date) => _d2j(_g2d(date.year, date.month, date.day));

/// Jalali → Gregorian `DateTime` at local midnight.
DateTime toGregorian(int jy, int jm, int jd) {
  final g = _d2g(_j2d(jy, jm, jd));
  return DateTime(g.gy, g.gm, g.gd);
}

/// Weekday starting on Saturday: 0 = Saturday … 6 = Friday.
int jalaliWeekday(DateTime date) => (date.weekday + 1) % 7;

enum JalaliStyle { numeric, long, full }

/// `۱۴۰۵/۰۸/۰۴`, `۴ آبان ۱۴۰۵` or `دوشنبه ۴ آبان ۱۴۰۵`.
///
/// Empty for dates outside the calendar's range (Gregorian years 562–3797), such as the `0001-01-01`
/// some servers send for "no date", so a bad value never breaks a build method.
String formatJalali(DateTime date, {JalaliStyle style = JalaliStyle.numeric, bool english = false, bool? persianDigits}) {
  if (date.year < 562 || date.year > 3797) return '';
  final j = toJalali(date);
  String out;
  if (style == JalaliStyle.numeric) {
    out = '${j.year}/${j.month.toString().padLeft(2, '0')}/${j.day.toString().padLeft(2, '0')}';
  } else {
    out = '${j.day} ${(english ? jalaliMonthsEn : jalaliMonths)[j.month - 1]} ${j.year}';
    if (style == JalaliStyle.full) out = english ? '${weekdaysEn[jalaliWeekday(date)]}, $out' : '${weekdays[jalaliWeekday(date)]} $out';
  }
  return (persianDigits ?? !english) ? toFaDigits(out) : out;
}

/// Reads `۱۴۰۳/۵/۱۲`, `1403-05-12` or `۱۴۰۳ ۰۵ ۱۲`; null when invalid.
DateTime? parseJalali(String text) {
  final m = RegExp(r'^(\d{4})\s*[/\-.\s]\s*(\d{1,2})\s*[/\-.\s]\s*(\d{1,2})$').firstMatch(toEnDigits(text.trim()));
  if (m == null) return null;
  final jy = int.parse(m[1]!), jm = int.parse(m[2]!), jd = int.parse(m[3]!);
  return isValidJalaliDate(jy, jm, jd) ? toGregorian(jy, jm, jd) : null;
}

/// Fixed official holidays of the solar calendar, keyed `month-day`. Lunar holidays move every year: see [iranLunarHolidays].
const iranFixedHolidays = {
  '1-1': 'عید نوروز', '1-2': 'عید نوروز', '1-3': 'عید نوروز', '1-4': 'عید نوروز', '1-12': 'روز جمهوری اسلامی', '1-13': 'روز طبیعت',
  '3-14': 'رحلت امام خمینی', '3-15': 'قیام ۱۵ خرداد', '11-22': 'پیروزی انقلاب اسلامی', '12-29': 'ملی شدن صنعت نفت', '12-30': 'تعطیل پایان سال',
};

/// Official lunar holidays per Jalali year, from that year's published calendar (they depend on moon sighting, so they
/// cannot be computed): year → `month-day` → name. If a sighting moves a day, pass that day through `extra`.
const iranLunarHolidays = <int, Map<String, String>>{
  1403: {'1-13': 'شهادت امام علی', '1-22': 'عید فطر', '1-23': 'تعطیل به مناسبت عید فطر', '2-15': 'شهادت امام جعفر صادق', '3-28': 'عید قربان', '4-5': 'عید غدیر خم', '4-25': 'تاسوعای حسینی', '4-26': 'عاشورای حسینی', '6-4': 'اربعین حسینی', '6-12': 'رحلت رسول اکرم و شهادت امام حسن مجتبی', '6-14': 'شهادت امام رضا', '6-22': 'شهادت امام حسن عسکری', '6-31': 'ولادت رسول اکرم و امام جعفر صادق', '9-15': 'شهادت حضرت فاطمهٔ زهرا', '10-25': 'ولادت امام علی و روز پدر', '11-9': 'مبعث رسول اکرم', '11-26': 'ولادت حضرت قائم'},
  1404: {'1-2': 'شهادت امام علی', '1-11': 'عید فطر', '1-12': 'تعطیل به مناسبت عید فطر', '2-4': 'شهادت امام جعفر صادق', '3-16': 'عید قربان', '3-24': 'عید غدیر خم', '4-14': 'تاسوعای حسینی', '4-15': 'عاشورای حسینی', '5-23': 'اربعین حسینی', '5-31': 'رحلت رسول اکرم و شهادت امام حسن مجتبی', '6-2': 'شهادت امام رضا', '6-10': 'شهادت امام حسن عسکری', '6-19': 'ولادت رسول اکرم و امام جعفر صادق', '9-3': 'شهادت حضرت فاطمهٔ زهرا', '10-13': 'ولادت امام علی و روز پدر', '10-27': 'مبعث رسول اکرم', '11-15': 'ولادت حضرت قائم', '12-20': 'شهادت امام علی'},
  1405: {'1-1': 'عید فطر', '1-2': 'تعطیل به مناسبت عید فطر', '1-25': 'شهادت امام جعفر صادق', '3-6': 'عید قربان', '3-14': 'عید غدیر خم', '4-3': 'تاسوعای حسینی', '4-4': 'عاشورای حسینی', '5-13': 'اربعین حسینی', '5-21': 'رحلت رسول اکرم و شهادت امام حسن مجتبی', '5-22': 'شهادت امام رضا', '5-30': 'شهادت امام حسن عسکری', '6-8': 'ولادت رسول اکرم و امام جعفر صادق', '8-22': 'شهادت حضرت فاطمهٔ زهرا', '10-2': 'ولادت امام علی و روز پدر', '10-16': 'مبعث رسول اکرم', '11-4': 'ولادت حضرت قائم', '12-9': 'شهادت امام علی', '12-19': 'عید فطر', '12-20': 'تعطیل به مناسبت عید فطر'},
  1406: {'1-14': 'شهادت امام جعفر صادق', '2-27': 'عید قربان', '3-4': 'عید غدیر خم', '3-24': 'تاسوعای حسینی', '3-25': 'عاشورای حسینی', '5-3': 'اربعین حسینی', '5-11': 'رحلت رسول اکرم و شهادت امام حسن مجتبی', '5-12': 'شهادت امام رضا', '5-20': 'شهادت امام حسن عسکری', '5-29': 'ولادت رسول اکرم و امام جعفر صادق', '8-11': 'شهادت حضرت فاطمهٔ زهرا', '9-21': 'ولادت امام علی و روز پدر', '10-5': 'مبعث رسول اکرم', '10-23': 'ولادت حضرت قائم', '11-28': 'شهادت امام علی', '12-8': 'عید فطر', '12-9': 'تعطیل به مناسبت عید فطر'},
};

/// The holiday's name (both names when two fall on one day), `'جمعه'` for Fridays, or null.
/// [extra] wins over everything: keys `month-day` Jalali, or `yyyy-mm-dd` Gregorian.
String? iranHoliday(DateTime date, {Map<String, String> extra = const {}, bool friday = true, bool lunar = true}) {
  // outside the calendar, such as the `0001-01-01` some servers send for "no date": no holiday, not an exception
  if (date.year < 562 || date.year > 3797) return null;
  final j = toJalali(date);
  final iso = '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
  final md = '${j.month}-${j.day}', names = [iranFixedHolidays[md], if (lunar) iranLunarHolidays[j.year]?[md]].whereType<String>().join('، ');
  return extra[iso] ?? extra[md] ?? (names.isEmpty ? null : names) ?? (friday && jalaliWeekday(date) == 6 ? 'جمعه' : null);
}

// ---------------------------------------------------------------- national ID
/// Iranian national ID (10 digits with a check digit). Persian/Arabic digits, spaces and dashes are fine.
bool isValidNationalId(String value) {
  final id = onlyDigits(value);
  if (!RegExp(r'^\d{10}$').hasMatch(id)) return false;
  if (RegExp(r'^(\d)\1{9}$').hasMatch(id)) return false; // never issued, although the checksum passes
  final check = int.parse(id[9]);
  var sum = 0;
  for (var i = 0; i < 9; i++) {
    sum += int.parse(id[i]) * (10 - i);
  }
  final r = sum % 11;
  return r < 2 ? check == r : check == 11 - r;
}

// ---------------------------------------------------------------- bank cards and IBAN
/// An Iranian bank: Persian name and a Latin slug (the same slugs as @kashi-ui/bank-logos).
class Bank {
  const Bank(this.name, this.slug);
  final String name, slug;
  @override
  bool operator ==(Object other) => other is Bank && other.slug == slug;
  @override
  int get hashCode => slug.hashCode;
}

const _bins = {
  '603799': Bank('بانک ملی', 'melli'), '589210': Bank('بانک سپه', 'sepah'), '627648': Bank('بانک توسعه صادرات', 'edbi'),
  '627961': Bank('بانک صنعت و معدن', 'bim'), '603770': Bank('بانک کشاورزی', 'keshavarzi'), '639217': Bank('بانک کشاورزی', 'keshavarzi'),
  '628023': Bank('بانک مسکن', 'maskan'), '627760': Bank('پست بانک', 'postbank'), '502908': Bank('بانک توسعه تعاون', 'tosee-taavon'),
  '627412': Bank('بانک اقتصاد نوین', 'eghtesad-novin'), '622106': Bank('بانک پارسیان', 'parsian'), '639194': Bank('بانک پارسیان', 'parsian'),
  '627884': Bank('بانک پارسیان', 'parsian'), '502229': Bank('بانک پاسارگاد', 'pasargad'), '639347': Bank('بانک پاسارگاد', 'pasargad'),
  '627488': Bank('بانک کارآفرین', 'karafarin'), '502910': Bank('بانک کارآفرین', 'karafarin'), '621986': Bank('بانک سامان', 'saman'),
  '639346': Bank('بانک سینا', 'sina'), '639607': Bank('بانک سرمایه', 'sarmayeh'), '636214': Bank('بانک آینده', 'ayandeh'),
  '502806': Bank('بانک شهر', 'shahr'), '504706': Bank('بانک شهر', 'shahr'), '502938': Bank('بانک دی', 'dey'),
  '603769': Bank('بانک صادرات', 'saderat'), '610433': Bank('بانک ملت', 'mellat'), '991975': Bank('بانک ملت', 'mellat'),
  '627353': Bank('بانک تجارت', 'tejarat'), '585983': Bank('بانک تجارت', 'tejarat'), '589463': Bank('بانک رفاه', 'refah'),
  '505785': Bank('بانک ایران زمین', 'iran-zamin'), '606373': Bank('بانک قرض‌الحسنه مهر ایران', 'mehr-iran'), '505416': Bank('بانک گردشگری', 'gardeshgari'),
  '636795': Bank('بانک مرکزی', 'markazi'), '585947': Bank('بانک خاورمیانه', 'khavarmianeh'), '505809': Bank('بانک خاورمیانه', 'khavarmianeh'),
  '507677': Bank('موسسه اعتباری نور', 'noor'), '606256': Bank('موسسه اعتباری ملل', 'melal'), '628157': Bank('موسسه اعتباری توسعه', 'tosee'),
  '504172': Bank('بانک قرض‌الحسنه رسالت', 'resalat'), '627381': Bank('بانک انصار', 'ansar'), '639599': Bank('بانک قوامین', 'ghavamin'),
  '636949': Bank('بانک حکمت ایرانیان', 'hekmat'), '505801': Bank('موسسه اعتباری کوثر', 'kosar'), '639370': Bank('بانک مهر اقتصاد', 'mehr-eghtesad'),
};

bool _luhn(String d) {
  var sum = 0;
  for (var i = 0; i < d.length; i++) {
    var n = int.parse(d[d.length - 1 - i]);
    if (i.isOdd) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 == 0;
}

/// A 16-digit card number with a valid Luhn checksum.
bool isValidCardNumber(String value) {
  final n = onlyDigits(value);
  // 16 repeated digits (0000 0000 ...) pass Luhn but are not a real card
  return RegExp(r'^\d{16}$').hasMatch(n) && !RegExp(r'^(\d)\1{15}$').hasMatch(n) && _luhn(n);
}

/// The bank from the first six digits, or null.
Bank? bankByCard(String value) {
  final n = onlyDigits(value);
  return n.length >= 6 ? _bins[n.substring(0, 6)] : null;
}

/// `6037991234567890` → `6037 9912 3456 7890`.
String formatCardNumber(String value) {
  final d = onlyDigits(value);
  return (d.length > 16 ? d.substring(0, 16) : d).replaceAllMapped(RegExp(r'(\d{4})(?=\d)'), (m) => '${m[1]} ');
}

const _ibanBanks = {
  '010': Bank('بانک مرکزی', 'markazi'), '011': Bank('بانک صنعت و معدن', 'bim'), '012': Bank('بانک ملت', 'mellat'), '013': Bank('بانک رفاه', 'refah'),
  '014': Bank('بانک مسکن', 'maskan'), '015': Bank('بانک سپه', 'sepah'), '016': Bank('بانک کشاورزی', 'keshavarzi'), '017': Bank('بانک ملی', 'melli'),
  '018': Bank('بانک تجارت', 'tejarat'), '019': Bank('بانک صادرات', 'saderat'), '020': Bank('بانک توسعه صادرات', 'edbi'), '021': Bank('پست بانک', 'postbank'),
  '022': Bank('بانک توسعه تعاون', 'tosee-taavon'), '053': Bank('بانک کارآفرین', 'karafarin'), '054': Bank('بانک پارسیان', 'parsian'),
  '055': Bank('بانک اقتصاد نوین', 'eghtesad-novin'), '056': Bank('بانک سامان', 'saman'), '057': Bank('بانک پاسارگاد', 'pasargad'),
  '058': Bank('بانک سرمایه', 'sarmayeh'), '059': Bank('بانک سینا', 'sina'), '060': Bank('بانک قرض‌الحسنه مهر ایران', 'mehr-iran'),
  '061': Bank('بانک شهر', 'shahr'), '062': Bank('بانک آینده', 'ayandeh'), '064': Bank('بانک گردشگری', 'gardeshgari'), '066': Bank('بانک دی', 'dey'),
  '069': Bank('بانک ایران زمین', 'iran-zamin'), '070': Bank('بانک قرض‌الحسنه رسالت', 'resalat'), '078': Bank('بانک خاورمیانه', 'khavarmianeh'),
};

/// The 24 IBAN digits without `IR`.
String ibanDigits(String value) {
  final d = toEnDigits(value).toUpperCase().replaceFirst(RegExp(r'^\s*IR'), '').replaceAll(RegExp(r'\D'), '');
  return d.length > 24 ? d.substring(0, 24) : d;
}

int _mod97(String s) {
  var r = 0;
  for (var i = 0; i < s.length; i += 7) {
    r = int.parse('$r${s.substring(i, i + 7 > s.length ? s.length : i + 7)}') % 97;
  }
  return r;
}

/// Iranian IBAN (شبا): IR + 24 digits with ISO 13616 check digits.
bool isValidIban(String value) {
  // Invisible characters (ZWNJ, direction marks) come along when an IBAN is copied from a Persian page or messenger
  final raw = toEnDigits(value).toUpperCase().replaceAll(RegExp(r'[\s\u061c\u200b-\u200f\u202a-\u202e\u2066-\u2069-]'), '');
  final d = raw.startsWith('IR') ? raw.substring(2) : raw;
  if (!RegExp(r'^\d{24}$').hasMatch(d)) return false;
  return _mod97('${d.substring(2)}1827${d.substring(0, 2)}') == 1;
}

Bank? bankByIban(String value) {
  final d = ibanDigits(value);
  return d.length >= 5 ? _ibanBanks[d.substring(2, 5)] : null;
}

/// `IR06 0170 0000 …`.
String formatIban(String value) {
  final d = ibanDigits(value);
  return d.isEmpty ? '' : 'IR$d'.replaceAllMapped(RegExp(r'(.{4})(?=.)'), (m) => '${m[1]} ');
}

// ---------------------------------------------------------------- mobile
class Operator {
  const Operator(this.name, this.slug);
  final String name, slug;
}

const _mci = Operator('همراه اول', 'mci'), _irancell = Operator('ایرانسل', 'irancell'), _rightel = Operator('رایتل', 'rightel');
final _prefixes = {
  for (final p in ['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '90', '91', '92', '93', '94']) p: _mci,
  for (final p in ['01', '02', '03', '04', '05', '30', '33', '35', '36', '37', '38', '39', '41']) p: _irancell,
  for (final p in ['20', '21', '22']) p: _rightel,
};

/// `+98912…`, `0098912…`, `98912…`, `912…` → `0912…`.
String normalizeMobile(String value) {
  var d = onlyDigits(value);
  if (d.startsWith('0098')) {
    d = d.startsWith('00980') ? d.substring(4) : '0${d.substring(4)}';
  } else if (d.startsWith('980') && d.length >= 12) {
    d = d.substring(2); // +98 0912…
  } else if (d.startsWith('98') && d.length == 12) {
    d = '0${d.substring(2)}';
  } else if (d.startsWith('9') && d.length == 10) {
    d = '0$d';
  }
  return d;
}

bool isValidMobile(String value) => RegExp(r'^09\d{9}$').hasMatch(normalizeMobile(value));

Operator? mobileOperator(String value) {
  final d = normalizeMobile(value);
  return d.length >= 4 && d.startsWith('09') ? _prefixes[d.substring(2, 4)] : null;
}

/// `0912 345 6789`.
String formatMobile(String value) {
  var d = normalizeMobile(value);
  if (d.length > 11) d = d.substring(0, 11);
  return [d.substring(0, d.length.clamp(0, 4)), if (d.length > 4) d.substring(4, d.length.clamp(4, 7)), if (d.length > 7) d.substring(7)].join(' ');
}

// ---------------------------------------------------------------- postal code
/// 10-digit Iranian postal code.
bool isValidPostalCode(String value) => RegExp(r'^(?!(\d)\1{3})[13-9]{4}[1346-9][013-9]{5}$').hasMatch(onlyDigits(value));

/// `1234567890` → `12345-67890`.
String formatPostalCode(String value) {
  var d = onlyDigits(value);
  if (d.length > 10) d = d.substring(0, 10);
  return d.length > 5 ? '${d.substring(0, 5)}-${d.substring(5)}' : d;
}

// ---------------------------------------------------------------- number to words, money
const _ones = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const _teens = ['ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده'];
const _tens = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const _hundreds = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد'];
const _scales = ['', 'هزار', 'میلیون', 'میلیارد', 'تریلیون'];

String _under1000(int n) {
  final parts = <String>[];
  final h = n ~/ 100, rest = n % 100;
  if (h > 0) parts.add(_hundreds[h]);
  if (rest >= 10 && rest < 20) {
    parts.add(_teens[rest - 10]);
  } else {
    if (rest >= 20) parts.add(_tens[rest ~/ 10]);
    if (rest % 10 > 0) parts.add(_ones[rest % 10]);
  }
  return parts.join(' و ');
}

/// `1250000` → «یک میلیون و دویست و پنجاه هزار». Whole numbers up to 999 trillion.
String numberToWords(int value) {
  if (value == 0) return 'صفر';
  final negative = value < 0;
  var n = value.abs();
  if (n >= 1000000000000000) throw RangeError('Number too large');
  final groups = <String>[];
  for (var i = 0; n > 0; i++, n ~/= 1000) {
    final g = n % 1000;
    if (g == 0) continue;
    final words = i == 1 && g == 1 ? '' : _under1000(g);
    groups.insert(0, [words, _scales[i]].where((s) => s.isNotEmpty).join(' '));
  }
  return '${negative ? 'منفی ' : ''}${groups.join(' و ')}';
}

/// `1250000` → `۱٬۲۵۰٬۰۰۰ تومان`.
String formatMoney(num amount, {bool rial = false, bool showUnit = true, bool persianDigits = true}) => !amount.isFinite
    ? '' // an empty field (NaN) is no text at all, not a lone «تومان»
    : '${amount.round() < 0 ? '−' : ''}${formatNumber(amount.abs(), persianDigits: persianDigits)}${showUnit ? (rial ? ' ریال' : ' تومان') : ''}';

// ---------- قبض: شناسهٔ قبض و شناسهٔ پرداخت (همان الگوی @kashi-ui/persian) ----------

/// نوع خدمت قبض، از رقم یکی‌مانده‌به‌آخر شناسهٔ قبض.
enum BillService { water, electricity, gas, landline, mobile, municipality, tax, fine }

const _billServices = {'1': BillService.water, '2': BillService.electricity, '3': BillService.gas, '4': BillService.landline, '5': BillService.mobile, '6': BillService.municipality, '8': BillService.tax, '9': BillService.fine};

/// نام فارسی و انگلیسی نوع قبض.
String billServiceName(BillService s, {bool english = false}) => english
    ? const {BillService.water: 'Water', BillService.electricity: 'Electricity', BillService.gas: 'Gas', BillService.landline: 'Landline', BillService.mobile: 'Mobile', BillService.municipality: 'Municipality', BillService.tax: 'Tax', BillService.fine: 'Traffic fine'}[s]!
    : const {BillService.water: 'آب', BillService.electricity: 'برق', BillService.gas: 'گاز', BillService.landline: 'تلفن ثابت', BillService.mobile: 'تلفن همراه', BillService.municipality: 'عوارض شهرداری', BillService.tax: 'مالیات', BillService.fine: 'جریمهٔ رانندگی'}[s]!;

int _billCheck(String digits) {
  var sum = 0, w = 2;
  for (var i = digits.length - 1; i >= 0; i--) {
    sum += int.parse(digits[i]) * w;
    w = w == 7 ? 2 : w + 1;
  }
  final r = sum % 11;
  return r < 2 ? 0 : 11 - r;
}

String _billClean(String v) => onlyDigits(v).replaceFirst(RegExp(r'^0+'), '');

/// نوع قبض؛ null اگر طول یا رقم نوع نامعتبر باشد.
BillService? billService(String billId) {
  final d = _billClean(billId);
  if (d.length < 6 || d.length > 13) return null;
  return _billServices[d[d.length - 2]];
}

/// شناسهٔ قبض: ۶ تا ۱۳ رقم با رقم کنترل استاندارد بانک مرکزی.
bool isValidBillId(String billId) {
  final d = _billClean(billId);
  if (!RegExp(r'^\d{6,13}$').hasMatch(d) || billService(d) == null) return false;
  return _billCheck(d.substring(0, d.length - 1)) == int.parse(d[d.length - 1]);
}

/// اطلاعات قبض از شناسهٔ قبض و شناسهٔ پرداخت.
class BillInfo {
  const BillInfo(this.service, this.amount, this.year, this.period);
  final BillService service;
  /// مبلغ به ریال
  final int amount;
  final int year, period;
}

/// شناسهٔ پرداخت را با شناسهٔ قبض بررسی می‌کند (هر دو رقم کنترل) و مبلغ و دوره را برمی‌گرداند.
BillInfo? parseBill(String billId, String paymentId) {
  final b = _billClean(billId), p = _billClean(paymentId);
  if (!isValidBillId(b) || !RegExp(r'^\d{6,13}$').hasMatch(p)) return null;
  if (_billCheck(p.substring(0, p.length - 2)) != int.parse(p[p.length - 2])) return null;
  if (_billCheck(b + p.substring(0, p.length - 1)) != int.parse(p[p.length - 1])) return null;
  final head = p.substring(0, p.length - 5);
  return BillInfo(billService(b)!, (head.isEmpty ? 0 : int.parse(head)) * 1000, int.parse(p[p.length - 5]), int.parse(p.substring(p.length - 4, p.length - 2)));
}

bool isValidPaymentId(String billId, String paymentId) => parseBill(billId, paymentId) != null;

// ---------- فصل و سال مالی ----------

/// بازهٔ تاریخ، هر دو سر شامل.
typedef JalaliRange = ({DateTime from, DateTime to});

/// فصل شمسی: ۱ بهار تا ۴ زمستان.
({int jy, int season}) jalaliSeason(DateTime date) {
  final j = toJalali(date);
  return (jy: j.year, season: ((j.month - 1) ~/ 3) + 1);
}

/// بازهٔ یک فصل شمسی.
JalaliRange seasonRange(int jy, int season) {
  final last = season * 3;
  return (from: toGregorian(jy, last - 2, 1), to: toGregorian(jy, last, jalaliMonthLength(jy, last)));
}

/// سال مالی از اول ماه startMonth تا روز پیش از همان تاریخ در سال بعد.
JalaliRange fiscalYearRange(int jy, {int startMonth = 1}) {
  final next = toGregorian(jy + 1, startMonth, 1);
  return (from: toGregorian(jy, startMonth, 1), to: DateTime(next.year, next.month, next.day - 1));
}

/// سال مالی‌ای که تاریخ در آن است.
int fiscalYearOf(DateTime date, {int startMonth = 1}) {
  final j = toJalali(date);
  return j.month >= startMonth ? j.year : j.year - 1;
}

// ---------- جستجوی فارسی ----------

/// یکدست‌سازی برای مقایسه: حروف کوچک، ارقام لاتین، «ي/ى» ← «ی»، «ك» ← «ک»، «ة/ۀ» ← «ه»، بدون اعراب، کشیده و نیم‌فاصله.
String normalizeForSearch(String text) => toEnDigits(text)
    .toLowerCase()
    .replaceAll(RegExp('[يى]'), 'ی')
    .replaceAll('ك', 'ک')
    .replaceAll(RegExp('[ةۀ]'), 'ه')
    .replaceAll(RegExp('[أإٱ]'), 'ا')
    .replaceAll('ؤ', 'و')
    .replaceAll(RegExp('[ً-ٰٟـ]'), '')
    .replaceAll(RegExp('[‌‍‎‏]'), '')
    .replaceAll(RegExp(r'\s+'), ' ')
    .trim();

const _faSkeleton = {
  'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's', 'ج': 'j', 'چ': 'C', 'ح': 'h', 'خ': 'x', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'ژ': 'J',
  'س': 's', 'ش': 'S', 'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'غ': 'q', 'ف': 'f', 'ق': 'q', 'ک': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm',
  'ن': 'n', 'ه': 'h', 'و': 'v', 'ی': 'y', 'ا': '', 'آ': '', 'ع': '', 'ء': '', 'ئ': 'y',
};

String _faWord(String w) {
  final out = StringBuffer();
  for (var i = 0; i < w.length; i++) {
    final c = w[i];
    if (RegExp(r'\d').hasMatch(c)) { out.write(c); continue; }
    var m = _faSkeleton[c];
    if (m == null) continue;
    if ((c == 'و' || c == 'ی') && i > 0) m = '';
    if (c == 'ه' && i == w.length - 1 && i > 0) m = '';
    out.write(m);
  }
  return out.toString();
}

String _latinWord(String w) {
  final s = w.replaceAll('kh', 'x').replaceAll('gh', 'q').replaceAll('sh', 'S').replaceAll('ch', 'C').replaceAll('zh', 'J')
      .replaceAll('ph', 'f').replaceAll('c', 'k').replaceAll('w', 'v').replaceAll("'", '').replaceFirst(RegExp(r'(?<=[aeiou])h$'), '');
  final out = StringBuffer();
  for (var i = 0; i < s.length; i++) {
    final c = s[i];
    if ('aeiou'.contains(c)) continue;
    if ((c == 'v' || c == 'y') && i > 0) continue;
    if (RegExp(r'[a-zA-Z0-9]').hasMatch(c)) out.write(c);
  }
  return out.toString();
}

String _collapse(String s) => s.replaceAllMapped(RegExp(r'(.)\1+'), (m) => m[1]!);

/// اسکلت صامت متن، واژه‌به‌واژه: «ممد» و «mamad» هر دو [md].
List<String> searchSkeleton(String text) => normalizeForSearch(text)
    .split(RegExp(r'[\s\-_.,،]+'))
    .where((w) => w.isNotEmpty)
    .map((w) => _collapse(RegExp('[a-z]').hasMatch(w) ? _latinWord(w) : _faWord(w)))
    .toList();

double _textScore(String q, String t) => t.startsWith(q) ? 4 : t.contains(' $q') ? 3 : t.contains(q) ? 2 : 0;

double _skeletonScore(List<String> q, List<String> t, int typed) {
  final qs = q.join();
  if (qs.isEmpty) return 0;
  if (qs.length == 1 && typed < 3) return t.isNotEmpty && t.first.startsWith(qs) ? 1.2 : 0;
  var ti = 0, first = -1;
  for (final w in q) {
    while (ti < t.length && !t[ti].startsWith(w)) {
      ti++;
    }
    if (ti == t.length) return q.length == 1 && t.any((w) => w.isNotEmpty && w[0] == qs[0] && w.contains(qs)) ? 0.8 : 0;
    if (first < 0) first = ti;
    ti++;
  }
  return first == 0 ? 1.6 : 1.3;
}

/// امتیاز تطبیق (۰ یعنی نه): ي/ی، نیم‌فاصله و فینگلیش («mamad» ← «ممد»).
double persianMatch(String query, String text) {
  final q = normalizeForSearch(query);
  if (q.isEmpty) return 1;
  final t = normalizeForSearch(text);
  final direct = _textScore(q, t);
  if (direct > 0) return direct;
  return _skeletonScore(searchSkeleton(q), searchSkeleton(t), q.replaceAll(' ', '').length);
}

/// فیلتر و مرتب‌سازی با persianMatch؛ بهترین‌ها اول.
List<T> persianFilter<T>(List<T> items, String query, [String Function(T)? toText]) {
  if (normalizeForSearch(query).isEmpty) return List.of(items);
  final scored = <(T, int, double)>[];
  for (var i = 0; i < items.length; i++) {
    final s = persianMatch(query, toText != null ? toText(items[i]) : items[i].toString());
    if (s > 0) scored.add((items[i], i, s));
  }
  scored.sort((a, b) => b.$3 != a.$3 ? b.$3.compareTo(a.$3) : a.$2.compareTo(b.$2));
  return scored.map((e) => e.$1).toList();
}

const _alphabet = 'آابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی';

/// Persian alphabetical order for `list.sort(comparePersian)`: «پ» comes after «ب», not after «ی» as in Unicode,
/// Arabic «ي» and «ك» count as Persian letters, and numbers inside the text compare by value («۲» before «۱۰»).
int comparePersian(String a, String b) {
  final num = RegExp(r'\d+|\D');
  List<String> parts(String s) => [for (final x in num.allMatches(toEnDigits(s).replaceAll('ي', 'ی').replaceAll('ك', 'ک').replaceAll('\u200c', ' ').toLowerCase())) x[0]!];
  final x = parts(a), y = parts(b);
  for (var i = 0; i < x.length && i < y.length; i++) {
    if (x[i] == y[i]) continue;
    final m = BigInt.tryParse(x[i]), n = BigInt.tryParse(y[i]);
    if (m != null && n != null) {
      if (m != n) return m.compareTo(n);
      continue;
    }
    final p = _alphabet.indexOf(x[i]), q = _alphabet.indexOf(y[i]);
    if (p >= 0 && q >= 0) return p.compareTo(q);
    return x[i].compareTo(y[i]);
  }
  return x.length.compareTo(y.length);
}
