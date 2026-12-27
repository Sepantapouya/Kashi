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
    'chat, empty and very long': () => Column(children: [const KashiChatMessage(), KashiChatMessage(from: KashiMessageFrom.user, text: 'بدون‌فاصله' * 40, name: long, time: long)]),
    'composer, zero lines': () => KashiChatComposer(onSend: n, maxLines: 0, suggestions: const [long, '']),
    'reasoning and tool, broken numbers': () => const Column(children: [KashiReasoning(initiallyOpen: true, card: true, steps: [KashiReasoningStep(long, detail: long)]), KashiToolCall(name: long, tool: 'a_very_long_tool_name_without_spaces_at_all_anywhere', seconds: nan, input: {'a': long}, initiallyOpen: true)]),
    'approval, long rows': () => const KashiApprovalCard(title: long, description: long, details: [('مبلغ', long)]),
    'sources, max 0': () => const Column(children: [KashiSources(items: []), KashiSources(max: 0, items: [KashiSource(long, url: ':::'), KashiSource(''), KashiSource(long)])]),
    'breadcrumb, long and max 0': () => const KashiBreadcrumb(max: 0, items: [KashiCrumb(long), KashiCrumb('ب'), KashiCrumb('ج'), KashiCrumb(long)]),
    'stepper, out of range': () => const Column(children: [KashiStepper(steps: [], current: 0), KashiStepper(steps: [KashiStep(long), KashiStep('ب', description: long), KashiStep('ج')], current: 99), KashiStepper(vertical: true, steps: [KashiStep(long)], current: -1)]),
    'meter, broken': () => const Column(children: [KashiMeter(label: long, value: nan), KashiMeter(label: 'ب', value: inf, max: 0), KashiMeter(label: 'ج', value: -5)]),
    'rating, broken': () => const Column(children: [KashiRating(value: nan), KashiRating(value: 99, max: 0), KashiRating(value: -3, showValue: true)]),
    'stat, broken': () => const Column(children: [KashiStatCard(label: long, value: nan, change: inf, note: long), KashiStatCard(label: '', value: long)]),
    'price, broken': () => const Column(children: [KashiPrice(nan), KashiPrice(100, oldAmount: inf), KashiPrice(1e15)]),
    'product, long, no price': () => const Column(children: [KashiProductCard(title: long, subtitle: long, price: null, rating: nan, badge: 'تازه'), KashiProductCard(title: long, price: 1e12, oldPrice: 2e12, horizontal: true, rating: 4, reviews: 100000)]),
    'plan, long': () => const KashiPricingCard(name: long, price: 1e12, oldPrice: 2e12, period: long, featured: true, features: [KashiPlanFeature(long)]),
    'bank card, half a number': () => Column(children: [const KashiBankCard(number: ''), const KashiBankCard(number: '6037', holder: long, expiry: ''), for (final v in KashiBankCardVariant.values) KashiBankCard(number: '6037991234567890', iban: '1', holder: long, expiry: long, variant: v)]),
    'receipt, long and out of the calendar': () => KashiPaymentReceipt(status: KashiReceiptStatus.failed, amount: nan, merchant: long, trackingCode: '1' * 40, date: DateTime(1)),
    'date tile, year 1': () => KashiDateTile(DateTime(1)),
    'countdown, long ago': () => KashiCountdown(until: DateTime(1)),
    'combobox, value that is gone': () => Column(children: [KashiCombobox<int>(options: const [], value: 3, onChanged: n), KashiCombobox<int>.multiple(options: const [KashiOption(1, long)], values: const [1, 9], onChanged: n)]),
    'heatmap, bad year and negative days': () => Column(children: [const KashiActivityHeatmap(data: {}, year: 99999), KashiActivityHeatmap(data: {DateTime(2026, 5): -4, DateTime(1): 3}, year: 1405)]),
    'chart, broken values': () => const Column(children: [KashiChart(labels: [], series: []), KashiChart(labels: ['الف', long, 'ج'], series: [KashiSeries(long, [nan, inf]), KashiSeries('ب', [-5, 0, 1e12])], type: KashiChartType.line), KashiChart(labels: ['الف'], series: [KashiSeries('ب', [0])])]),
    'donut, nothing to show': () => const Column(children: [KashiDonutChart(slices: []), KashiDonutChart(slices: [('الف', nan), (long, 1), ('ب', -4)])]),
    'invoice, no items, long names': () => KashiInvoice(number: '1' * 20, date: DateTime(1), seller: const KashiInvoiceParty(long, address: long), buyer: const KashiInvoiceParty(''), items: const [], vatRate: 0),
    'notifications, long': () => Column(children: [const KashiNotificationList(items: []), KashiNotificationList(onMarkAllRead: () {}, title: long, items: const [KashiNotice(id: '1', title: long, description: long, unread: true)])]),
    'tree and tags, long': () => Column(children: [const KashiTreeView(nodes: [KashiTreeNode('a', long)]), KashiTagInput(values: const [long, ''], onChanged: n)]),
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
