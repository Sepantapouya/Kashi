import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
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

  test('Persian alphabetical order', () {
    expect(['یاس', 'پرستو', 'گلاب', 'بهار', 'ژاله', 'واحد ۱۰', 'واحد ۲', 'چنار']..sort(comparePersian), ['بهار', 'پرستو', 'چنار', 'ژاله', 'گلاب', 'واحد ۲', 'واحد ۱۰', 'یاس']);
  });

  testWidgets('table sorts booleans and keeps equal rows in order', (tester) async {
    final rows = [for (var i = 0; i < 40; i++) (i, i.isEven)];
    await tester.pumpWidget(app(SingleChildScrollView(
      child: KashiDataTable<(int, bool)>(rows: rows, rowId: (r) => '${r.$1}', columns: [
        KashiColumn(key: 'n', header: 'شماره', value: (r) => 'r${r.$1}'),
        KashiColumn(key: 'ok', header: 'فعال', value: (r) => r.$2, sortable: true),
      ]),
    )));
    await tester.tap(find.text('فعال'));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    final y = [for (var i = 1; i < 40; i += 2) tester.getTopLeft(find.text('r$i')).dy];
    expect(y, [...y]..sort());
  });

  testWidgets('clock moves to minutes with a tap inside a scroll view', (tester) async {
    TimeOfDay? v;
    KashiClockView? view;
    await tester.pumpWidget(app(StatefulBuilder(
      builder: (_, set) => ListView(children: [KashiTimeClock(value: v, onChanged: (t) => set(() => v = t), onViewChange: (x) => view = x)]),
    )));
    await tester.tap(find.text('۳'));
    await tester.pump();
    expect(v?.hour, 3);
    expect(view, KashiClockView.minute);
  });

  testWidgets('time field and month picker', (tester) async {
    await tester.pumpWidget(app(const KashiTimeField(value: TimeOfDay(hour: 9, minute: 30))));
    await tester.pumpWidget(app(const KashiTimeField()));
    expect(find.text('۰۹:۳۰'), findsNWidgets(1)); // only the hint is left
    await tester.pumpWidget(app(JalaliMonthPicker(value: null, max: (year: 1390, month: 5), onChanged: (_) {})));
    expect(find.text('۱۳۹۰'), findsOneWidget);
  });

  testWidgets('select survives options that shrink while open', (tester) async {
    Widget sel(int n) => app(KashiSelect<int>(options: [for (var i = 0; i < n; i++) KashiOption(i, 'گزینه $i')], value: null, onChanged: (_) {}));
    await tester.pumpWidget(sel(5));
    await tester.tap(find.byType(KashiSelect<int>));
    await tester.pumpAndSettle();
    await tester.sendKeyEvent(LogicalKeyboardKey.end);
    await tester.pumpWidget(sel(2));
    await tester.pump();
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pump();
    expect(tester.takeException(), isNull);
  });

  testWidgets('signature in a scrolling form draws downward strokes and dots', (tester) async {
    List<List<Offset>> got = [];
    final c = ScrollController();
    await tester.pumpWidget(app(ListView(controller: c, children: [KashiSignaturePad(onChanged: (v) => got = v), const SizedBox(height: 2000)])));
    final at = tester.getCenter(find.byType(KashiSignaturePad));
    await tester.dragFrom(at, const Offset(0, -40));
    await tester.pump();
    await tester.tapAt(at);
    await tester.pump();
    expect(got.length, 2);
    expect(c.offset, 0);
    c.dispose();
  });

  testWidgets('dialog, sheet and drawer stay above the keyboard', (tester) async {
    tester.view.physicalSize = const Size(390, 800);
    tester.view.devicePixelRatio = 1;
    tester.view.viewInsets = const FakeViewPadding(bottom: 300);
    addTearDown(tester.view.reset);
    late BuildContext c;
    await tester.pumpWidget(app(Builder(builder: (x) { c = x; return const SizedBox(); })));
    Widget body(BuildContext _) => const Column(mainAxisSize: MainAxisSize.min, children: [SizedBox(height: 120), TextField()]);
    for (final open in [
      () => showKashiDialog<void>(c, builder: (x) => KashiDialog(title: 'نام', actions: [KashiButton(label: 'ذخیره', onPressed: () {})], child: body(x))),
      () => showKashiBottomSheet<void>(c, title: 'نام', builder: body, actions: [KashiButton(label: 'ذخیره', onPressed: () {})]),
      () => showKashiDrawer<void>(c, title: 'نام', builder: body, actions: [KashiButton(label: 'ذخیره', onPressed: () {})]),
    ]) {
      open();
      await tester.pumpAndSettle();
      expect(tester.getBottomLeft(find.text('ذخیره')).dy, lessThanOrEqualTo(500));
      expect(tester.takeException(), isNull);
      Navigator.of(c, rootNavigator: true).pop();
      await tester.pumpAndSettle();
    }
  });

  testWidgets('a long menu scrolls to the row chosen with the keyboard', (tester) async {
    await tester.pumpWidget(app(KashiMenu(
      items: [for (var i = 0; i < 30; i++) KashiMenuItem('item $i', onSelected: () {})],
      builder: (_, toggle, __) => KashiButton(label: 'منو', onPressed: toggle),
    )));
    await tester.tap(find.text('منو'));
    await tester.pumpAndSettle();
    await tester.sendKeyEvent(LogicalKeyboardKey.end);
    await tester.pumpAndSettle();
    expect(find.text('item 29').hitTestable(), findsOneWidget);
  });

  testWidgets('progress with NaN shows 0 and does not throw', (tester) async {
    await tester.pumpWidget(app(const Column(children: [KashiProgress(value: double.nan, label: 'x'), KashiProgressRing(value: double.nan)])));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });

  testWidgets('avatar with a broken photo shows the initials', (tester) async {
    await tester.pumpWidget(app(KashiAvatar(name: 'Sara', image: MemoryImage(Uint8List.fromList([1, 2, 3])))));
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 200)));
    await tester.pumpAndSettle();
    expect(find.text('S'), findsOneWidget);
  });

  testWidgets('time field takes "930" when it loses focus and follows min and max with the arrows', (tester) async {
    TimeOfDay? got;
    await tester.pumpWidget(app(Column(children: [KashiTimeField(onChanged: (v) => got = v, max: const TimeOfDay(hour: 9, minute: 40)), const TextField(key: Key('b'))])));
    await tester.enterText(find.byType(TextField).first, '930');
    await tester.tap(find.byKey(const Key('b')));
    await tester.pump();
    expect(got, const TimeOfDay(hour: 9, minute: 30));
    await tester.tap(find.byType(TextField).first);
    await tester.pump();
    for (var i = 0; i < 4; i++) {
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
    }
    expect(got, const TimeOfDay(hour: 9, minute: 40));
  });
}
