import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';

Widget app(Widget child) => MaterialApp(
      theme: KashiTheme.light(),
      locale: const Locale('fa'),
      supportedLocales: const [Locale('fa'), Locale('en')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: Scaffold(body: Padding(padding: const EdgeInsets.all(16), child: child)),
    );

void main() {
  testWidgets('number field: decimals survive grouping and stepping', (tester) async {
    num? out;
    await tester.pumpWidget(app(KashiNumberInput(value: 1234.5, thousands: true, onChanged: (v) => out = v)));
    expect(find.text('۱٬۲۳۴٫۵'), findsOneWidget);
    await tester.pumpWidget(app(KashiNumberInput(key: const ValueKey(1), value: 0.1, step: 0.2, onChanged: (v) => out = v)));
    await tester.tap(find.bySemanticsLabel('افزایش').first);
    await tester.pump();
    expect(out, 0.3);
  });

  testWidgets('price range: leaving an untouched field changes nothing', (tester) async {
    var calls = 0;
    await tester.pumpWidget(app(KashiPriceRange(min: 0, max: 1000000, step: 1000, values: const (1500, 900500), onChanged: (_) => calls++)));
    await tester.tap(find.byType(TextField).first);
    await tester.pump();
    FocusManager.instance.primaryFocus?.unfocus();
    await tester.pump();
    expect(calls, 0);
  });

  testWidgets('textarea counter and composer follow text set from outside', (tester) async {
    final c = TextEditingController(text: 'سلام'), d = TextEditingController();
    String? sent;
    await tester.pumpWidget(app(Column(children: [
      KashiTextarea(controller: c, maxLength: 10),
      KashiChatComposer(controller: d, onSend: (v) => sent = v),
    ])));
    expect(find.text('۴ / ۱۰'), findsOneWidget);
    c.clear();
    d.text = 'پیش‌نویس';
    await tester.pump();
    expect(find.text('۰ / ۱۰'), findsOneWidget);
    await tester.tap(find.bySemanticsLabel('ارسال').last);
    expect(sent, 'پیش‌نویس');
    await tester.pumpWidget(const SizedBox());
    c.dispose();
    d.dispose();
  });

  testWidgets('calendar opens inside its bounds and stays on the last month', (tester) async {
    await tester.pumpWidget(app(JalaliCalendar(firstDate: toGregorian(1350, 1, 1), lastDate: toGregorian(1385, 12, 29))));
    expect(find.text('۱۳۸۵'), findsOneWidget);
    expect(find.text('اسفند'), findsOneWidget);
    await tester.tap(find.byIcon(Icons.chevron_left));
    await tester.pump();
    expect(find.text('۱۳۸۵'), findsOneWidget);
    expect(find.text('اسفند'), findsOneWidget);
  });

  testWidgets('date field follows a value reset by the parent', (tester) async {
    await tester.pumpWidget(app(JalaliDateField(value: toGregorian(1405, 1, 1))));
    expect(find.text('۱۴۰۵/۰۱/۰۱'), findsOneWidget);
    await tester.pumpWidget(app(const JalaliDateField()));
    expect(find.text('۱۴۰۵/۰۱/۰۱'), findsNothing);
  });
}
