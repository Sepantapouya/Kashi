// Data that is empty, missing or broken must not turn a screen into Flutter's red error box.
import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';

void main() {
  const nan = double.nan, inf = double.infinity;
  const long = 'یک عنوان خیلی خیلی بلند که در هیچ گوشی کوچکی در یک خط جا نمی‌شود و باید بشکند یا کوتاه شود';
  void n(Object? _) {}
  final cases = <String, Widget Function()>{
    'tabs without tabs': () => KashiTabs(tabs: const [], index: 0, onChanged: n),
    'tabs, index out of range': () => KashiTabs(tabs: const [KashiTab('یک'), KashiTab('دو')], index: 9, onChanged: n, children: const [Text('۱'), Text('۲')]),
    'tabs, index -1': () => KashiTabs(tabs: const [KashiTab('یک')], index: -1, onChanged: n, children: const [Text('۱')]),
    'segmented without options': () => KashiSegmentedControl<int>(options: const [], value: 1, onChanged: n),
    'segmented, unknown value': () => KashiSegmentedControl<int>(options: const [KashiSegment(1, 'یک')], value: 5, onChanged: n),
    'navigation bar without items': () => KashiNavigationBar(items: const [], index: 0, onChanged: n),
    'select without options': () => KashiSelect<int>(options: const [], value: 3, onChanged: n),
    'data table without columns': () => KashiDataTable<int>(columns: const [], rows: const [1, 2], rowId: (r) => '$r'),
    'data table without rows, pageSize 0': () => KashiDataTable<int>(columns: [KashiColumn(key: 'a', header: 'الف', value: (r) => '$r')], rows: const [], rowId: (r) => '$r', pageSize: 0),
    'data table, pageSize 0': () => KashiDataTable<int>(columns: [KashiColumn(key: 'a', header: 'الف', value: (r) => '$r')], rows: const [1, 2], rowId: (r) => '$r', pageSize: 0),
    'data table, sort key that is gone': () => KashiDataTable<int>(columns: [KashiColumn(key: 'a', header: 'الف', value: (r) => '$r', sortable: true)], rows: const [1, 2], rowId: (r) => '$r', sort: const (key: 'zz', direction: KashiSortDirection.ascending)),
    'pagination 0 of 0': () => KashiPagination(page: 0, total: 0, onChanged: n),
    'pagination 99 of 5': () => KashiPagination(page: 99, total: 5, onChanged: n),
    'progress NaN': () => const KashiProgress(value: nan),
    'progress infinity': () => const KashiProgress(value: inf),
    'progress ring NaN': () => const KashiProgressRing(value: nan),
    'avatar without a name': () => const KashiAvatar(name: ''),
    'avatar, emoji name': () => const KashiAvatar(name: '👨‍👩‍👧 💩'),
    'avatar group, max 0': () => const KashiAvatarGroup(names: ['الف', 'ب', 'پ'], max: 0),
    'avatar group, empty': () => const KashiAvatarGroup(names: []),
    'accordion without items': () => const KashiAccordion(items: []),
    'description list without items, 0 columns': () => const KashiDescriptionList(items: [], columns: 0),
    'description list, 0 columns': () => const KashiDescriptionList(items: [KashiDescriptionItem(label: 'نام', value: 'عطیه')], columns: 0),
    'number input NaN': () => KashiNumberInput(value: nan, onChanged: n),
    'number input, min over max, step 0': () => KashiNumberInput(value: 5, min: 10, max: 1, step: 0, onChanged: n),
    'range slider, min = max': () => KashiRangeSlider(values: const (0, 0), min: 0, max: 0, onChanged: n),
    'range slider, step 0': () => KashiRangeSlider(values: const (1, 5), min: 0, max: 10, step: 0, onChanged: n),
    'range slider, NaN': () => KashiRangeSlider(values: const (nan, nan), min: 0, max: 10, onChanged: n),
    'price range, no products yet': () => KashiPriceRange(min: 0, max: 0, values: const (0, 0), onChanged: n),
    'price range, min over max': () => KashiPriceRange(min: 10, max: 0, values: const (3, 4), onChanged: n),
    'skeleton, 0 lines': () => const KashiSkeleton.text(lines: 0),
    'otp, 6 and 8 digits on a narrow phone': () => const Column(children: [KashiOtp(length: 6), KashiOtp(length: 8, groupAfter: 4)]),
    'list without rows': () => const KashiList(children: []),
    'list, long title and description': () => KashiList(children: [KashiListItem(title: long, description: long * 3, trailing: const Text('۱۲۳۴۵۶'), onTap: () {})]),
    'empty state, long text': () => const KashiEmptyState(title: long, description: long),
  };
  for (final MapEntry(key: name, value: build) in cases.entries) {
    testWidgets(name, (tester) async {
      tester.view.physicalSize = const Size(320, 700);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      await tester.pumpWidget(MaterialApp(
        theme: KashiTheme.light(),
        locale: const Locale('fa'),
        supportedLocales: const [Locale('fa')],
        localizationsDelegates: GlobalMaterialLocalizations.delegates,
        home: MediaQuery(
          data: const MediaQueryData(size: Size(320, 700), textScaler: TextScaler.linear(1.6)),
          child: Scaffold(body: SingleChildScrollView(padding: const EdgeInsets.all(12), child: build())),
        ),
      ));
      await tester.pump(const Duration(milliseconds: 400));
      expect(tester.takeException(), isNull);
      expect(find.textContaining(RegExp('NaN|Infinity')), findsNothing);
    });
  }

  Widget screen(Widget child) => MaterialApp(theme: KashiTheme.light(), locale: const Locale('fa'), supportedLocales: const [Locale('fa')], localizationsDelegates: GlobalMaterialLocalizations.delegates, home: Scaffold(body: child));

  testWidgets('number input: decimals, Persian digits and very long numbers', (tester) async {
    num? v;
    await tester.pumpWidget(screen(KashiNumberInput(value: 1, step: 0.5, onChanged: (x) => v = x)));
    for (final (typed, want) in [('2.5', 2.5), ('۲٫۵', 2.5), ('-۳', -3), ('−1.25', -1.25), ('۱٬۲۰۰', 1200), ('', null), ('.', null), ('.5', 0.5)]) {
      await tester.enterText(find.byType(TextField), typed);
      expect(v, want, reason: typed);
    }
    await tester.enterText(find.byType(TextField), '9' * 30);
    expect(tester.takeException(), isNull);
    expect(v, greaterThan(1e29));
  });

  testWidgets('an empty number input does not assert when a screen reader is on', (tester) async {
    final handle = tester.ensureSemantics();
    await tester.pumpWidget(screen(KashiNumberInput(onChanged: (_) {})));
    await tester.pump();
    expect(tester.takeException(), isNull);
    handle.dispose();
  });

  testWidgets('price range: 30 typed digits stay in the range', (tester) async {
    (num, num)? v;
    await tester.pumpWidget(screen(KashiPriceRange(min: 0, max: 5000000, values: const (0, 1000000), onChanged: (x) => v = x)));
    await tester.enterText(find.byType(TextField).last, '9' * 30);
    await tester.testTextInput.receiveAction(TextInputAction.done);
    await tester.pump();
    expect(tester.takeException(), isNull);
    expect(v, (0, 5000000));
  });

  testWidgets('the field inside a number input or price range has no second border', (tester) async {
    await tester.pumpWidget(screen(Column(children: [KashiNumberInput(value: 1, onChanged: (_) {}), KashiPriceRange(min: 0, max: 10, values: const (0, 10), onChanged: (_) {})])));
    final fields = tester.widgetList<InputDecorator>(find.byType(InputDecorator));
    expect(fields.length, 3);
    for (final f in fields) {
      expect(f.decoration.enabledBorder, InputBorder.none);
      expect(f.decoration.focusedBorder, InputBorder.none);
    }
  });
}
