import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';

Widget app(Widget child, {Brightness b = Brightness.light}) => MaterialApp(
      theme: b == Brightness.light ? KashiTheme.light() : KashiTheme.dark(),
      locale: const Locale('fa'),
      supportedLocales: const [Locale('fa'), Locale('en')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: Scaffold(body: Padding(padding: const EdgeInsets.all(16), child: child)),
    );

void main() {
  test('theme carries Kashi colors', () {
    final t = KashiTheme.light();
    expect(t.extension<KashiColors>()!.bgBrand, KashiColors.light.bgBrand);
    expect(t.colorScheme.primary, KashiColors.light.bgBrand);
    expect(KashiTheme.dark().colorScheme.brightness, Brightness.dark);
    expect(KashiTheme.light(brand: const Color(0xFF7C3AED)).colorScheme.primary, const Color(0xFF7C3AED));
    expect(KashiColors.light.lerp(KashiColors.dark, 1).textPrimary, KashiColors.dark.textPrimary);
  });

  testWidgets('card field: Persian digits, grouped, shows the bank', (tester) async {
    String? out;
    await tester.pumpWidget(app(CardNumberField(onChanged: (v) => out = v)));
    await tester.enterText(find.byType(TextFormField), '603799');
    await tester.pump();
    expect(find.text('۶۰۳۷ ۹۹'), findsOneWidget);
    expect(find.text('بانک ملی'), findsOneWidget);
    expect(out, '603799');
  });

  testWidgets('national ID field flags a bad check digit only when complete', (tester) async {
    await tester.pumpWidget(app(const NationalIdField()));
    await tester.enterText(find.byType(TextFormField), '001354241');
    await tester.pump();
    expect(find.text('کد ملی معتبر نیست.'), findsNothing);
    await tester.enterText(find.byType(TextFormField), '0013542418');
    await tester.pump();
    expect(find.text('کد ملی معتبر نیست.'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField), '۰۰۱۳۵۴۲۴۱۹');
    await tester.pump();
    expect(find.text('کد ملی معتبر نیست.'), findsNothing);
  });

  testWidgets('IBAN field keeps IR in the value, like the web', (tester) async {
    await tester.pumpWidget(app(const IbanField()));
    expect(find.text('IR00 0000 0000 0000 0000 0000 00'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField), 'IR0601700000001');
    await tester.pump();
    expect(find.text('IR06 0170 0000 001'), findsOneWidget);
    expect(find.text('بانک ملی'), findsOneWidget);
  });

  testWidgets('mobile field normalizes and names the operator', (tester) async {
    String? out;
    await tester.pumpWidget(app(MobileField(onChanged: (v) => out = v)));
    await tester.enterText(find.byType(TextFormField), '09351234567');
    await tester.pump();
    expect(find.text('ایرانسل'), findsOneWidget);
    expect(out, '09351234567');
  });

  testWidgets('price field writes the amount in words', (tester) async {
    int? out;
    await tester.pumpWidget(app(PriceField(onChanged: (v) => out = v)));
    await tester.enterText(find.byType(TextFormField), '1250000');
    await tester.pump();
    expect(find.text('۱٬۲۵۰٬۰۰۰'), findsOneWidget);
    expect(find.text('یک میلیون و دویست و پنجاه هزار تومان'), findsOneWidget);
    expect(out, 1250000);
  });

  testWidgets('bill ID field names the service; payment ID shows the amount', (tester) async {
    await tester.pumpWidget(app(const BillIdField()));
    await tester.enterText(find.byType(TextFormField), '7748317800142');
    await tester.pump();
    expect(find.text('تلفن ثابت'), findsOneWidget);
    await tester.pumpWidget(app(const PaymentIdField(billId: '')));
    await tester.pump();
    expect(find.text('اول شناسهٔ قبض را وارد کنید.'), findsOneWidget);
    await tester.pumpWidget(app(const PaymentIdField(billId: '7748317800142')));
    await tester.enterText(find.byType(TextFormField), '1770160');
    await tester.pump();
    expect(find.text('۱٬۷۰۰ تومان'), findsOneWidget);
  });

  testWidgets('Jalali calendar starts on Saturday and selects a day', (tester) async {
    DateTime? picked;
    final selected = toGregorian(1404, 1, 1); // a Friday
    await tester.pumpWidget(app(SizedBox(width: 360, child: JalaliCalendar(selected: selected, onSelected: (d) => picked = d))));
    expect(find.text('فروردین'), findsOneWidget);
    expect(find.text('۱۴۰۴'), findsOneWidget);
    expect(find.text('ش'), findsOneWidget);
    await tester.tap(find.text('۱۵'));
    expect(ymd(picked!), ymd(toGregorian(1404, 1, 15)));
    await tester.tap(find.byTooltip('ماه بعد'));
    await tester.pump();
    expect(find.text('اردیبهشت'), findsOneWidget);
  });

  testWidgets('date field opens the picker and returns the day', (tester) async {
    DateTime? out;
    await tester.pumpWidget(app(JalaliDateField(value: toGregorian(1404, 5, 1), onChanged: (d) => out = d)));
    expect(find.text('۱۴۰۴/۰۵/۰۱'), findsOneWidget);
    await tester.tap(find.byType(JalaliDateField));
    await tester.pumpAndSettle();
    await tester.tap(find.text('۲۰')); // like the web: picking a day closes the popover
    await tester.pumpAndSettle();
    expect(ymd(out!), ymd(toGregorian(1404, 5, 20)));
    expect(find.text('۱۴۰۴/۰۵/۲۰'), findsOneWidget);
  });
}

List<int> ymd(DateTime d) => [d.year, d.month, d.day];
