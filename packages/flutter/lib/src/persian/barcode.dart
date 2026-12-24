// Linear barcodes: a Dart port of barcode.ts in @kashi-ui/persian (making only, not reading).
import 'persian.dart';

/// [ean13] and [ean8] are product codes in shops; [code128] takes any ASCII text, such as a parcel number.
enum KashiBarcodeFormat { ean13, ean8, code128 }

/// An encoded barcode: [widths] of bar and gap in turn, from the first bar, in units of the narrowest bar.
class KashiBarcodeData {
  const KashiBarcodeData(this.format, this.text, this.widths);
  final KashiBarcodeFormat format;

  /// what is written under the bars; for EAN with the check digit
  final String text;
  final List<int> widths;
  int get modules => widths.fold(0, (a, b) => a + b);
}

const _left = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'];
const _parity = ['000000', '001011', '001101', '001110', '010011', '011001', '011100', '010101', '010110', '011010'];
const _c128 = '212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232';
List<int> _split(String s) => [for (final c in s.split('')) int.parse(c)];

/// The EAN / UPC check digit.
int eanCheckDigit(String digits) {
  var sum = 0;
  for (var i = 0; i < digits.length; i++) {
    sum += int.parse(digits[digits.length - 1 - i]) * (i.isOdd ? 1 : 3);
  }
  return (10 - sum % 10) % 10;
}

List<int> _ean(String d) {
  final long = d.length == 13;
  final left = long ? d.substring(1, 7) : d.substring(0, 4), right = d.substring(long ? 7 : 4);
  final parity = long ? _parity[int.parse(d[0])] : '0000';
  return [
    1, 1, 1,
    for (var i = 0; i < left.length; i++) ...(parity[i] == '1' ? _split(_left[int.parse(left[i])]).reversed : _split(_left[int.parse(left[i])])),
    1, 1, 1, 1, 1,
    for (final c in right.split('')) ..._split(_left[int.parse(c)]),
    1, 1, 1,
  ];
}

List<int> _code128(String s) {
  final codes = <int>[];
  var set = '', i = 0;
  int digits(int from) {
    var n = 0;
    while (from + n < s.length && s.codeUnitAt(from + n) >= 48 && s.codeUnitAt(from + n) <= 57) {
      n++;
    }
    return n;
  }
  void use(String next) {
    if (set == next) return;
    codes.add(set.isEmpty ? const {'A': 103, 'B': 104, 'C': 105}[next]! : const {'A': 101, 'B': 100, 'C': 99}[next]!);
    set = next;
  }
  while (i < s.length) {
    final n = digits(i);
    // moving to set C costs two symbols: worth it from 6 digits in the middle, 4 at either end
    if (set == 'C' ? n >= 2 : (n >= 4 && (i == 0 || i + n == s.length || n >= 6)) || (n == 2 && s.length == 2)) {
      if (set != 'C' && n.isOdd) {
        use(set == 'A' ? 'A' : 'B');
        codes.add(s.codeUnitAt(i++) - 32);
      }
      use('C');
      codes.add(int.parse(s.substring(i, i + 2)));
      i += 2;
      continue;
    }
    final c = s.codeUnitAt(i++);
    use(c < 32 ? 'A' : c > 95 ? 'B' : set == 'A' ? 'A' : 'B');
    codes.add(c < 32 ? c + 64 : c - 32);
  }
  var sum = 0;
  for (var k = 0; k < codes.length; k++) {
    sum += codes[k] * (k == 0 ? 1 : k);
  }
  codes.add(sum % 103);
  return [for (final c in codes) ..._split(_c128.substring(c * 6, c * 6 + 6)), 2, 3, 3, 1, 1, 1, 2];
}

/// The barcode of [value], or null when it does not fit [format]. Persian digits become Latin. An EAN without its
/// check digit (12 or 7 digits) gets one; a wrong check digit gives null.
KashiBarcodeData? encodeBarcode(String value, [KashiBarcodeFormat format = KashiBarcodeFormat.code128]) {
  final s = toEnDigits(value).trim();
  if (format == KashiBarcodeFormat.code128) {
    if (s.isEmpty || s.length > 80 || s.codeUnits.any((c) => c > 127)) return null;
    return KashiBarcodeData(format, s, _code128(s));
  }
  final len = format == KashiBarcodeFormat.ean13 ? 13 : 8;
  var text = s.replaceAll(RegExp(r'[\s-]'), '');
  if (!RegExp(r'^\d+$').hasMatch(text) || (text.length != len && text.length != len - 1)) return null;
  if (text.length == len - 1) {
    text += '${eanCheckDigit(text)}';
  } else if (eanCheckDigit(text.substring(0, len - 1)) != int.parse(text[len - 1])) {
    return null;
  }
  return KashiBarcodeData(format, text, _ean(text));
}
