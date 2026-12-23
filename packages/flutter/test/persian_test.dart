import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';

List<int> ymd(DateTime d) => [d.year, d.month, d.day];

/// a valid IBAN for the 22-digit BBAN, computed independently with BigInt
String makeIban(String bban) {
  final check = BigInt.from(98) - (BigInt.parse('${bban}182700') % BigInt.from(97));
  return 'IR${check.toString().padLeft(2, '0')}$bban';
}

void main() {
  group('Jalali', () {
    test('known dates', () {
      expect(ymd(toGregorian(1403, 1, 1)), [2024, 3, 20]);
      expect(ymd(toGregorian(1404, 1, 1)), [2025, 3, 21]);
      final j = toJalali(DateTime(2025, 3, 20));
      expect([j.year, j.month, j.day], [1403, 12, 30]);
      expect(isLeapJalaliYear(1403), true);
      expect(isLeapJalaliYear(1404), false);
      expect(jalaliMonthLength(1404, 12), 29);
      expect(jalaliWeekday(DateTime(2024, 3, 23)), 0); // Saturday
    });

    test('round trip, day by day 1300–1500', () {
      var d = toGregorian(1300, 1, 1);
      var checked = 0;
      JalaliDate? prev;
      while (d.year < 2121) {
        final j = toJalali(d);
        expect(ymd(toGregorian(j.year, j.month, j.day)), ymd(d));
        if (prev != null) {
          // consecutive: the next day, or the first of the next month/year
          final nextDay = prev.day < jalaliMonthLength(prev.year, prev.month);
          if (nextDay) {
            expect([j.year, j.month, j.day], [prev.year, prev.month, prev.day + 1]);
          } else {
            expect(j.day, 1);
          }
        }
        prev = j;
        d = DateTime(d.year, d.month, d.day + 1);
        checked++;
      }
      expect(checked, greaterThan(72900));
    });

    test('format and parse', () {
      final d = DateTime(2024, 8, 2); // ۱۲ مرداد ۱۴۰۳
      expect(formatJalali(d), '۱۴۰۳/۰۵/۱۲');
      expect(formatJalali(DateTime(1)), '', reason: 'the empty date of some servers, 0001-01-01');
      expect(formatJalali(DateTime(9999, 12, 31)), '');
      expect(formatJalali(d, style: JalaliStyle.long), '۱۲ مرداد ۱۴۰۳');
      expect(formatJalali(d, style: JalaliStyle.full, persianDigits: false), 'جمعه 12 مرداد 1403');
      expect(formatJalali(d, style: JalaliStyle.long, english: true), '12 Mordad 1403');
      expect(ymd(parseJalali('۱۴۰۳/۵/۱۲')!), [2024, 8, 2]);
      expect(ymd(parseJalali('1403-05-12')!), [2024, 8, 2]);
      expect(parseJalali('1404/12/30'), isNull);
      expect(parseJalali('سلام'), isNull);
    });

    test('holidays', () {
      expect(iranHoliday(toGregorian(1404, 1, 1)), 'عید نوروز');
      expect(iranHoliday(DateTime(1, 1, 1)), isNull); // "no date" from some servers must not throw
      expect(isValidIban('\u200eIR062960000000100324200001\u200f'), isTrue); // pasted with invisible marks
      expect(isValidIban('IR06\u200c2960000000100324200001'), isTrue);
      expect(iranHoliday(DateTime(2024, 8, 2)), 'جمعه');
      expect(iranHoliday(DateTime(2024, 8, 3)), isNull);
      expect(iranHoliday(toGregorian(1405, 4, 4)), 'عاشورای حسینی');
      expect(iranHoliday(toGregorian(1405, 3, 14)), 'رحلت امام خمینی، عید غدیر خم');
      expect(iranHoliday(toGregorian(1405, 4, 4), lunar: false), isNull);
      expect(iranHoliday(DateTime(2024, 8, 3), extra: {'5-13': 'تست'}), 'تست');
    });
  });

  test('digits', () {
    expect(toFaDigits(1403), '۱۴۰۳');
    expect(toEnDigits('۱۴۰۳ و ٢٥'), '1403 و 25');
    expect(onlyDigits('۰۹۱۲-۳۴۵ 67'), '091234567');
    expect(formatNumber(1250000), '۱٬۲۵۰٬۰۰۰');
    expect(formatNumber(1250, persianDigits: false), '1,250');
  });

  test('national ID', () {
    expect(isValidNationalId('0013542419'), true);
    expect(isValidNationalId('۰۰۱۳۵۴۲۴۱۹'), true);
    expect(isValidNationalId('001-354241-9'), true);
    expect(isValidNationalId('0013542418'), false);
    expect(isValidNationalId('1111111111'), false);
    expect(isValidNationalId('12345'), false);
    expect([for (var c = 0; c < 10; c++) if (isValidNationalId('123456789$c')) c].length, 1);
  });

  test('card number', () {
    expect(isValidCardNumber('4111 1111 1111 1111'), true);
    expect(isValidCardNumber('4111111111111112'), false);
    expect(isValidCardNumber('411111111111111'), false);
    expect(formatCardNumber('۶۰۳۷۹۹۱۲۳۴'), '6037 9912 34');
    expect(bankByCard('6037 99')?.name, 'بانک ملی');
    expect(bankByCard('6104 33')?.name, 'بانک ملت');
    expect(bankByCard('1234 56'), isNull);
    expect(bankByCard('6037'), isNull);
  });

  test('IBAN', () {
    final iban = makeIban('0170000000123456789001');
    expect(isValidIban(iban), true);
    expect(isValidIban(iban.toLowerCase()), true);
    expect(isValidIban(toFaDigits(iban.substring(2))), true);
    final last = int.parse(iban[iban.length - 1]);
    expect(isValidIban('${iban.substring(0, iban.length - 1)}${(last + 1) % 10}'), false);
    expect(isValidIban('IR12'), false);
    expect(bankByIban(iban)?.name, 'بانک ملی');
    expect(bankByIban(makeIban('0120000000000000000001'))?.name, 'بانک ملت');
    expect(formatIban(iban).split(' ').length, 7);
    expect(formatIban(iban).replaceAll(' ', ''), iban);
    for (var i = 4; i < 26; i++) {
      final bad = '${iban.substring(0, i)}${(int.parse(iban[i]) + 3) % 10}${iban.substring(i + 1)}';
      expect(isValidIban(bad), false, reason: 'digit $i');
    }
  });

  test('mobile', () {
    for (final v in ['09123456789', '+989123456789', '00989123456789', '989123456789', '9123456789', '۰۹۱۲ ۳۴۵ ۶۷۸۹']) {
      expect(normalizeMobile(v), '09123456789', reason: v);
      expect(isValidMobile(v), true, reason: v);
    }
    expect(isValidMobile('0912345678'), false);
    expect(isValidMobile('08123456789'), false);
    expect(mobileOperator('0912')?.name, 'همراه اول');
    expect(mobileOperator('0935')?.name, 'ایرانسل');
    expect(mobileOperator('0921')?.name, 'رایتل');
    expect(mobileOperator('09'), isNull);
    expect(formatMobile('09123456789'), '0912 345 6789');
    expect(formatMobile('09123'), '0912 3');
  });

  test('postal code', () {
    expect(isValidPostalCode('1193653471'), true);
    expect(formatPostalCode('1193653471'), '11936-53471');
    expect(isValidPostalCode('1111111111'), false);
  });

  test('number to words', () {
    const cases = {
      0: 'صفر', 7: 'هفت', 13: 'سیزده', 21: 'بیست و یک', 105: 'صد و پنج', 320: 'سیصد و بیست',
      1000: 'هزار', 1001: 'هزار و یک', 2000: 'دو هزار', 21000: 'بیست و یک هزار',
      1250000: 'یک میلیون و دویست و پنجاه هزار', 1000000000: 'یک میلیارد',
      1002003: 'یک میلیون و دو هزار و سه', -45: 'منفی چهل و پنج',
    };
    cases.forEach((n, w) => expect(numberToWords(n), w, reason: '$n'));
    expect(numberToWords(123456789012345).startsWith('صد و بیست و سه تریلیون'), true);
    expect(() => numberToWords(1000000000000000), throwsRangeError);
    expect(formatMoney(1250000), '۱٬۲۵۰٬۰۰۰ تومان');
    // no "−۰" for a negative amount that rounds to zero, and NaN/infinity give '' instead of throwing
    expect(formatMoney(-0.4), '۰ تومان');
    expect(formatNumber(-0.4), '۰');
    expect(formatMoney(-1500), '−۱٬۵۰۰ تومان');
    expect(formatMoney(double.nan), '');
    expect(formatNumber(double.infinity), '');
    expect(isValidCardNumber('0000000000000000'), false);
  });

  group('bill, fiscal year and search', () {
    test('bill and payment IDs match @kashi-ui/persian', () {
      expect(isValidBillId('7748317800142'), true);
      expect(isValidBillId('7748317800143'), false);
      expect(billService('7748317800142'), BillService.landline);
      final info = parseBill('7748317800142', '1770160')!;
      expect([info.amount, info.year, info.period], [17000, 7, 1]);
      expect(isValidPaymentId('7748317800142', '1770161'), false);
      expect(billServiceName(BillService.water), 'آب');
    });
    test('seasons and fiscal years', () {
      final s = seasonRange(1405, 3);
      expect(formatJalali(s.from, persianDigits: false), '1405/07/01');
      expect(formatJalali(s.to, persianDigits: false), '1405/09/30');
      final fy = fiscalYearRange(1404, startMonth: 4);
      expect(formatJalali(fy.from, persianDigits: false), '1404/04/01');
      expect(formatJalali(fy.to, persianDigits: false), '1405/03/31');
      expect(fiscalYearOf(toGregorian(1405, 2, 1), startMonth: 4), 1404);
      expect(jalaliSeason(toGregorian(1405, 9, 9)).season, 3);
    });
    test('Persian search: finglish, Arabic letters, half-space', () {
      expect(persianMatch('mamad', 'ممد') > 0, true);
      expect(persianMatch('mohammad', 'محمد حسینی') > 0, true);
      expect(persianMatch('ali', 'علی') > 0, true);
      expect(persianMatch('علي', 'علی') > 0, true);
      expect(persianMatch('میخواهم', 'می‌خواهم') > 0, true);
      expect(persianMatch('shiraz', 'تبریز'), 0);
      expect(persianFilter(['شیراز', 'تهران', 'شهرکرد'], 'sh'), ['شیراز', 'شهرکرد']);
    });
  });
}
