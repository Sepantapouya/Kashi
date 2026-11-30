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
  final neg = value < 0;
  final s = value.abs().round().toString();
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
String formatJalali(DateTime date, {JalaliStyle style = JalaliStyle.numeric, bool english = false, bool? persianDigits}) {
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

/// Fixed official holidays of the solar calendar, keyed `month-day`. Lunar holidays move every year:
/// pass them through `extra` (keys `month-day` Jalali, or `yyyy-mm-dd` Gregorian).
const iranFixedHolidays = {
  '1-1': 'عید نوروز', '1-2': 'عید نوروز', '1-3': 'عید نوروز', '1-4': 'عید نوروز', '1-12': 'روز جمهوری اسلامی', '1-13': 'روز طبیعت',
  '3-14': 'رحلت امام خمینی', '3-15': 'قیام ۱۵ خرداد', '11-22': 'پیروزی انقلاب اسلامی', '12-29': 'ملی شدن صنعت نفت',
};

/// The holiday's name, `'جمعه'` for Fridays, or null.
String? iranHoliday(DateTime date, {Map<String, String> extra = const {}, bool friday = true}) {
  final j = toJalali(date);
  final iso = '${date.year}-${date.month.toString().padLeft(2, '0')}-${date.day.toString().padLeft(2, '0')}';
  return extra[iso] ?? extra['${j.month}-${j.day}'] ?? iranFixedHolidays['${j.month}-${j.day}'] ?? (friday && jalaliWeekday(date) == 6 ? 'جمعه' : null);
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
  return RegExp(r'^\d{16}$').hasMatch(n) && _luhn(n);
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
  final raw = toEnDigits(value).toUpperCase().replaceAll(RegExp(r'[\s-]'), '');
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
    d = '0${d.substring(4)}';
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
String formatMoney(num amount, {bool rial = false, bool showUnit = true, bool persianDigits = true}) =>
    '${amount < 0 ? '−' : ''}${formatNumber(amount.abs(), persianDigits: persianDigits)}${showUnit ? (rial ? ' ریال' : ' تومان') : ''}';
