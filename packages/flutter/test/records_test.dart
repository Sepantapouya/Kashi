// Barcode and organization chart.
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';

Widget app(Widget child, {String lang = 'fa'}) => MaterialApp(
      theme: KashiTheme.light(),
      locale: Locale(lang),
      supportedLocales: const [Locale('fa'), Locale('en')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: Scaffold(body: SingleChildScrollView(child: child)),
    );

const company = [
  KashiOrgNode(id: 'ceo', name: 'نرگس رستگار', title: 'مدیرعامل', children: [
    KashiOrgNode(id: 'cto', name: 'سامان', children: [KashiOrgNode(id: 'a', name: 'مینا'), KashiOrgNode(id: 'b', name: 'کیان'), KashiOrgNode(id: 'c', name: 'لیلا')]),
    KashiOrgNode(id: 'cfo', name: 'رضا'),
  ]),
];

void main() {
  group('barcode', () {
    test('the same bars as the web: check digits, modules and the Code 128 start sets', () {
      final ean = encodeBarcode('۶۲۶۰۰۰۰۰۰۰۰۱', KashiBarcodeFormat.ean13)!;
      expect(ean.text, '6260000000019');
      expect(ean.modules, 95);
      expect(encodeBarcode('96385074', KashiBarcodeFormat.ean8)!.modules, 67);
      expect(encodeBarcode('6260000000018', KashiBarcodeFormat.ean13), isNull);
      // start B, five letters, check, stop
      expect(encodeBarcode('KASHI')!.modules, 11 * 7 + 13);
      // start C and two pairs
      expect(encodeBarcode('1405')!.modules, 11 * 4 + 13);
      expect(encodeBarcode('سلام'), isNull);
      expect(encodeBarcode(''), isNull);
    });

    testWidgets('named for screen readers, scales down in a narrow place, and says when a value does not fit', (tester) async {
      final sem = tester.ensureSemantics();
      await tester.pumpWidget(app(const SizedBox(width: 120, child: KashiBarcode(value: '6260000000019', format: KashiBarcodeFormat.ean13))));
      expect(find.bySemanticsLabel('بارکد 6260000000019'), findsOneWidget);
      expect(tester.getSize(find.byType(KashiBarcode)).width, 120);
      await tester.pumpWidget(app(const KashiBarcode(value: '12', format: KashiBarcodeFormat.ean13)));
      expect(find.text('این مقدار در این نوع بارکد جا نمی‌شود.'), findsOneWidget);
      sem.dispose();
    });
  });

  group('org chart', () {
    testWidgets('side by side when wide, from the right in RTL; a nested list on a phone', (tester) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(1000, 900);
      addTearDown(tester.view.reset);
      await tester.pumpWidget(app(const KashiOrgChart(items: company)));
      expect(tester.takeException(), isNull);
      expect(tester.getTopLeft(find.text('سامان')).dy, tester.getTopLeft(find.text('رضا')).dy);
      expect(tester.getCenter(find.text('سامان')).dx, greaterThan(tester.getCenter(find.text('رضا')).dx));
      // three leaves stand in one column
      expect(tester.getTopRight(find.text('مینا')).dx, tester.getTopRight(find.text('لیلا')).dx);
      tester.view.physicalSize = const Size(360, 900);
      await tester.pumpWidget(app(const KashiOrgChart(items: company)));
      expect(tester.takeException(), isNull);
      expect(tester.getTopLeft(find.text('رضا')).dy, greaterThan(tester.getTopLeft(find.text('لیلا')).dy));
    });

    testWidgets('a branch closes by button and by arrow key, a card is picked', (tester) async {
      final sem = tester.ensureSemantics();
      final got = <String>[];
      await tester.pumpWidget(app(KashiOrgChart(items: company, list: true, selected: 'cfo', onSelect: (n) => got.add(n.id))));
      expect(find.bySemanticsLabel('نرگس رستگار، مدیرعامل، ۵ زیرمجموعه'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('بستن سامان'));
      await tester.pump();
      expect(find.text('مینا'), findsNothing);
      expect(find.text('۳'), findsOneWidget);
      await tester.tap(find.text('رضا'));
      expect(got, ['cfo']);
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      await tester.pump();
      expect(find.text('سامان'), findsNothing);
      sem.dispose();
    });
  });
}
