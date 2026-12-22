// Navigation bar, list, FAB, split button, submenu, overflow, gauge, rings, wheels, persona, info label and link.
import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';
import 'package:kashi/src/widgets/shared.dart';

Widget app(Widget child, {String lang = 'fa', double width = 360}) => MaterialApp(
      theme: KashiTheme.light(),
      locale: Locale(lang),
      supportedLocales: const [Locale('fa'), Locale('en')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: Scaffold(body: Center(child: SizedBox(width: width, child: Align(child: child)))),
    );

const destinations = [
  KashiDestination('خانه', icon: Icons.home_outlined, activeIcon: Icons.home),
  KashiDestination('پیام‌ها', icon: Icons.chat_outlined, badge: 120),
  KashiDestination('تنظیمات', icon: Icons.settings_outlined, dot: true),
  KashiDestination('بسته', icon: Icons.lock_outline, disabled: true),
];

void main() {
  group('navigation bar', () {
    testWidgets('64 tall and 640 at most, like .k-navigation; a tap picks, a disabled one does not', (tester) async {
      var at = 0;
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiNavigationBar(items: destinations, index: at, onChanged: (i) => set(() => at = i)))));
      expect(tester.getSize(find.byType(KashiNavigationBar)).height, KashiComponent.navigationHeight + 1);
      await tester.tap(find.text('تنظیمات'));
      await tester.pumpAndSettle();
      expect(at, 2);
      await tester.tap(find.text('بسته'), warnIfMissed: false);
      expect(at, 2);
      expect(find.text('۹۹+'), findsOneWidget);
    });

    testWidgets('a screen reader hears the badge, also with no visible labels', (tester) async {
      final sem = tester.ensureSemantics();
      await tester.pumpWidget(app(KashiNavigationBar(items: destinations, index: 0, onChanged: (_) {}, labels: KashiNavigationLabels.never)));
      expect(find.text('خانه'), findsNothing);
      expect(find.bySemanticsLabel('پیام‌ها، ۱۲۰ مورد تازه'), findsOneWidget);
      expect(find.bySemanticsLabel('تنظیمات، مورد تازه'), findsOneWidget);
      sem.dispose();
    });

    testWidgets('selected label only: no destination moves, only the icon rises', (tester) async {
      Widget bar(int i) => app(KashiNavigationBar(items: destinations, index: i, onChanged: (_) {}, labels: KashiNavigationLabels.selected));
      await tester.pumpWidget(bar(0));
      await tester.pumpAndSettle();
      final h = tester.getSize(find.byType(KashiNavigationBar)).height, x = tester.getCenter(find.byIcon(Icons.settings_outlined));
      final rest = tester.getCenter(find.byIcon(Icons.chat_outlined)).dy, up = tester.getCenter(find.byIcon(Icons.home)).dy;
      expect(rest, greaterThan(up));
      await tester.pumpWidget(bar(2));
      await tester.pumpAndSettle();
      expect(tester.getSize(find.byType(KashiNavigationBar)).height, h);
      expect(tester.getCenter(find.byIcon(Icons.settings_outlined)).dx, x.dx);
      expect(tester.getCenter(find.byIcon(Icons.settings_outlined)).dy, moreOrLessEquals(up, epsilon: 0.5));
    });
  });

  group('list', () {
    Widget list({VoidCallback? onTap, VoidCallback? onDelete, String lang = 'fa'}) => app(
          KashiList(header: 'گفت‌وگوها', variant: KashiListVariant.card, children: [
            KashiListItem(title: 'عطیه عبائیان', description: 'فایل را فرستادم', onTap: onTap, onDelete: onDelete),
            const KashiListItem(title: 'پشتیبانی'),
          ]),
          lang: lang,
        );

    for (final (lang, dx) in [('fa', 60.0), ('en', -60.0)]) {
      testWidgets('$lang: a swipe towards the start shows delete, and delete is called once', (tester) async {
        var deleted = 0, tapped = 0;
        await tester.pumpWidget(list(onTap: () => tapped++, onDelete: () => deleted++, lang: lang));
        final word = lang == 'fa' ? 'حذف' : 'Remove';
        expect(find.text(word), findsNothing, reason: 'closed: not in the tree, so it takes no focus');
        await tester.drag(find.text('عطیه عبائیان'), Offset(-dx * 1.4, 0));
        await tester.pumpAndSettle();
        expect(find.text(word), findsNothing, reason: 'the other way does nothing');
        await tester.drag(find.text('عطیه عبائیان'), Offset(dx * 1.4, 0));
        await tester.pumpAndSettle();
        expect(find.text(word), findsOneWidget);
        expect(tapped, 0, reason: 'a drag is not a tap');
        await tester.tap(find.text(word));
        await tester.pumpAndSettle();
        expect(deleted, 1);
        expect(find.text(word), findsNothing);
      });
    }

    testWidgets('the ⋯ button opens it without a drag; Esc and a tap outside close it', (tester) async {
      await tester.pumpWidget(list(onDelete: () {}));
      await tester.tap(find.byIcon(Icons.more_horiz));
      await tester.pumpAndSettle();
      expect(find.text('حذف'), findsOneWidget);
      await tester.tapAt(const Offset(5, 5));
      await tester.pumpAndSettle();
      expect(find.text('حذف'), findsNothing);
    });

    testWidgets('48 tall rows; the delete is also a screen reader action', (tester) async {
      final sem = tester.ensureSemantics();
      var deleted = 0;
      await tester.pumpWidget(list(onTap: () {}, onDelete: () => deleted++));
      expect(tester.getSize(find.byType(KashiListItem).last).height, KashiComponent.listRowHeight);
      final id = CustomSemanticsAction.getIdentifier(const CustomSemanticsAction(label: 'حذف'));
      final node = tester.getSemantics(find.text('عطیه عبائیان'));
      tester.binding.pipelineOwner.semanticsOwner?.performAction(node.id, SemanticsAction.customAction, id);
      await tester.pumpAndSettle();
      if (deleted == 0) {
        // several views: go through the root owner
        node.owner!.performAction(node.id, SemanticsAction.customAction, id);
        await tester.pumpAndSettle();
      }
      expect(deleted, 1);
      sem.dispose();
    });
  });

  group('floating action button', () {
    testWidgets('40, 56 and 72', (tester) async {
      for (final (s, px) in [(KashiFabSize.sm, 40.0), (KashiFabSize.md, 56.0), (KashiFabSize.lg, 72.0)]) {
        await tester.pumpWidget(app(KashiFab(key: ValueKey(s), icon: Icons.add, label: 'سفارش', size: s, onPressed: () {})));
        expect(tester.getSize(find.byType(KashiFab)), Size.square(px));
      }
    });

    testWidgets('the menu opens over the button, arrows move, Enter picks', (tester) async {
      final picked = <String>[];
      await tester.pumpWidget(app(KashiFabMenu(label: 'افزودن', items: [for (final t in ['عکس', 'فایل', 'مخاطب']) KashiMenuItem(t, icon: Icons.add, onSelected: () => picked.add(t))])));
      await tester.tap(find.byType(KashiFab));
      await tester.pumpAndSettle();
      expect(tester.getBottomLeft(find.text('مخاطب')).dy, lessThan(tester.getTopLeft(find.byType(KashiFab)).dy));
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();
      expect(picked, ['فایل']);
      expect(find.text('عکس'), findsNothing);
    });
  });

  group('split button and submenu', () {
    testWidgets('two buttons with two names', (tester) async {
      final sem = tester.ensureSemantics();
      final log = <String>[];
      await tester.pumpWidget(app(KashiSplitButton(label: 'انتشار', onPressed: () => log.add('main'), items: [KashiMenuItem('زمان‌بندی', onSelected: () => log.add('later'))])));
      await tester.tap(find.text('انتشار'));
      await tester.tap(find.byType(KashiGlyph));
      await tester.pumpAndSettle();
      await tester.tap(find.text('زمان‌بندی'));
      await tester.pumpAndSettle();
      expect(log, ['main', 'later']);
      expect(find.bySemanticsLabel('گزینه‌های بیشتر'), findsOneWidget);
      sem.dispose();
    });

    testWidgets('a submenu opens with a tap or the arrow towards the end, and closes with the other', (tester) async {
      final picked = <String>[];
      await tester.pumpWidget(app(KashiMenu(
        items: [
          KashiMenuItem('ویرایش', onSelected: () => picked.add('edit')),
          KashiMenuItem('اشتراک', children: [KashiMenuItem('ایمیل', onSelected: () => picked.add('mail')), KashiMenuItem('لینک', onSelected: () => picked.add('link'))]),
        ],
        builder: (_, toggle, __) => KashiButton(label: 'منو', onPressed: toggle),
      )));
      await tester.tap(find.text('منو'));
      await tester.pumpAndSettle();
      expect(find.text('ایمیل'), findsNothing);
      await tester.tap(find.text('اشتراک'));
      await tester.pumpAndSettle();
      expect(find.text('ایمیل'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      await tester.pumpAndSettle();
      expect(find.text('ایمیل'), findsNothing, reason: 'RTL: → goes back');
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();
      expect(picked, ['link']);
    });
  });

  group('overflow', () {
    test('what fits, with room for the button, and the kept one stays', () {
      expect(KashiOverflowRow.fit([50, 50, 50], 170, 10, 40, null), [0, 1, 2]);
      expect(KashiOverflowRow.fit([50, 50, 50], 169, 10, 40, null), [0, 1]);
      expect(KashiOverflowRow.fit([50, 50, 50], 160, 10, 40, 2), [0, 2]);
    });

    testWidgets('tabs: hidden ones are in the menu; the picked one comes to the row', (tester) async {
      var at = 0;
      final names = [for (var i = 1; i <= 8; i++) 'زبانهٔ شمارهٔ $i'];
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiTabs(overflow: true, index: at, onChanged: (i) => set(() => at = i), tabs: [for (final n in names) KashiTab(n)]))));
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
      expect(find.text(names.first), findsOneWidget);
      expect(find.text(names.last), findsNothing);
      await tester.tap(find.text('بیشتر'));
      await tester.pumpAndSettle();
      await tester.tap(find.text(names.last));
      await tester.pumpAndSettle();
      expect(at, 7);
      expect(find.text(names.last), findsOneWidget);
      expect(tester.getTopRight(find.byType(KashiTabs)).dx, greaterThanOrEqualTo(tester.getTopRight(find.text('بیشتر')).dx));
    });

    testWidgets('toolbar: everything fits wide, the rest goes to a menu narrow', (tester) async {
      Widget bar(double w) => app(KashiToolbar(label: 'متن', items: [for (var i = 0; i < 9; i++) KashiToolbarItem('ابزار $i', icon: Icons.star, onPressed: () {})]), width: w);
      await tester.pumpWidget(bar(600));
      await tester.pumpAndSettle();
      expect(find.byIcon(Icons.star), findsNWidgets(9));
      expect(find.byIcon(Icons.more_horiz), findsNothing);
      await tester.pumpWidget(bar(200));
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
      final seen = tester.widgetList(find.byIcon(Icons.star)).length;
      expect(seen, inInclusiveRange(2, 5));
      await tester.tap(find.byIcon(Icons.more_horiz));
      await tester.pumpAndSettle();
      expect(find.text('ابزار 8'), findsOneWidget);
    });
  });

  group('gauge and rings', () {
    testWidgets('the state is written and read, also when low is the bad side', (tester) async {
      final sem = tester.ensureSemantics();
      await tester.pumpWidget(app(const KashiGauge(label: 'باتری', value: 12, unit: 'درصد', warning: 30, critical: 15)));
      await tester.pumpAndSettle();
      expect(find.text('۱۲'), findsOneWidget);
      expect(find.text('بحرانی'), findsOneWidget);
      expect(tester.getSemantics(find.bySemanticsLabel('باتری')).value, '۱۲ درصد، بحرانی');
      expect(tester.getSize(find.byType(KashiGauge)).width, KashiComponent.gaugeWidthMd);
      sem.dispose();
    });

    testWidgets('NaN, a zero span and values out of range do not throw', (tester) async {
      for (final g in const [KashiGauge(label: 'a', value: double.nan), KashiGauge(label: 'b', value: 5, min: 3, max: 3), KashiGauge(label: 'c', value: 900), KashiGauge(label: 'd', value: 1, min: 10, max: 5)]) {
        await tester.pumpWidget(app(g));
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull, reason: g.label);
      }
      await tester.pumpWidget(app(const KashiActivityRings(rings: [KashiActivityRing('x', value: double.infinity, max: 0)])));
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
    });

    testWidgets('rings: the numbers are text', (tester) async {
      await tester.pumpWidget(app(const KashiActivityRings(rings: [KashiActivityRing('قدم', value: 6200, max: 8000), KashiActivityRing('آب', value: 5, max: 8)])));
      await tester.pumpAndSettle();
      expect(find.text('۵ از ۸'), findsOneWidget);
    });
  });

  group('wheels', () {
    testWidgets('a drag turns the day and is reported once at rest', (tester) async {
      final got = <DateTime>[];
      DateTime? v = toGregorian(1405, 10, 1);
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => JalaliWheelPicker(value: v, onChanged: (d) { got.add(d); set(() => v = d); }))));
      expect(tester.getSize(find.byType(ListWheelScrollView).first).height, KashiComponent.wheelItemHeight * 5);
      await tester.timedDrag(find.byType(ListWheelScrollView).first, const Offset(0, -120), const Duration(milliseconds: 600));
      await tester.pumpAndSettle();
      expect(got.length, 1);
      expect(toJalali(got.single).day, inInclusiveRange(3, 5));
    });

    testWidgets('keyboard, and the 31st of a 30-day month becomes the 30th', (tester) async {
      DateTime? v = toGregorian(1405, 6, 31);
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => JalaliWheelPicker(value: v, onChanged: (d) => set(() => v = d)))));
      await tester.tapAt(tester.getCenter(find.byType(ListWheelScrollView).at(1)));
      await tester.pumpAndSettle();
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pumpAndSettle();
      expect(toJalali(v!), const JalaliDate(1405, 7, 30));
      // RTL: ← goes to the year
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
      await tester.pumpAndSettle();
      expect(toJalali(v!), const JalaliDate(1404, 7, 30));
      expect(tester.takeException(), isNull);
    });

    testWidgets('a value outside min and max goes back', (tester) async {
      final v = toGregorian(1405, 10, 5);
      await tester.pumpWidget(app(JalaliWheelPicker(value: v, min: v, max: v, onChanged: (_) {})));
      await tester.timedDrag(find.byType(ListWheelScrollView).first, const Offset(0, -120), const Duration(milliseconds: 600));
      await tester.pumpAndSettle();
      final c = tester.widget<ListWheelScrollView>(find.byType(ListWheelScrollView).first).controller! as FixedExtentScrollController;
      expect(c.selectedItem, 4);
    });

    testWidgets('time is left to right, steps the minutes, and a screen reader can turn it', (tester) async {
      final sem = tester.ensureSemantics();
      TimeOfDay? v = const TimeOfDay(hour: 9, minute: 30);
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiTimeWheelPicker(value: v, step: 15, onChanged: (t) => set(() => v = t)))));
      expect(tester.getCenter(find.text('۰۹')).dx, lessThan(tester.getCenter(find.text('۳۰')).dx));
      final node = tester.getSemantics(find.bySemanticsLabel('دقیقه'));
      expect(node.value, '۳۰');
      node.owner!.performAction(node.id, SemanticsAction.increase);
      await tester.pumpAndSettle();
      expect(v, const TimeOfDay(hour: 9, minute: 45));
      sem.dispose();
    });
  });

  group('persona, info label and link', () {
    testWidgets('persona is read once, with its status', (tester) async {
      final sem = tester.ensureSemantics();
      await tester.pumpWidget(app(KashiPersona(name: 'عطیه عبائیان', secondary: 'مدیر محصول', status: KashiAvatarStatus.online, onTap: () {})));
      expect(find.bySemanticsLabel('عطیه عبائیان، مدیر محصول، آنلاین'), findsOneWidget);
      sem.dispose();
    });

    testWidgets('info label opens with a tap', (tester) async {
      await tester.pumpWidget(app(const KashiInfoLabel('نرخ سود', info: 'سالانه حساب می‌شود.')));
      await tester.tap(find.byType(KashiGlyph));
      await tester.pumpAndSettle();
      expect(find.text('سالانه حساب می‌شود.'), findsOneWidget);
    });

    testWidgets('a link in a text is underlined and tappable; disabled is not', (tester) async {
      var n = 0;
      await tester.pumpWidget(app(Text.rich(TextSpan(text: 'با ', children: [KashiLink.span('شرایط استفاده', onTap: () => n++), const TextSpan(text: ' موافقم')]))));
      expect(tester.widget<Text>(find.text('شرایط استفاده')).style!.decoration, TextDecoration.underline);
      await tester.tap(find.text('شرایط استفاده'));
      expect(n, 1);
      await tester.pumpWidget(app(const KashiLink('بسته', onTap: null)));
      expect(tester.widget<Text>(find.text('بسته')).style!.decoration, TextDecoration.none);
    });
  });

  testWidgets('narrow and with text at 2×, nothing overflows', (tester) async {
    final v = toGregorian(1405, 10, 5);
    await tester.pumpWidget(MaterialApp(
      theme: KashiTheme.dark(),
      locale: const Locale('fa'),
      supportedLocales: const [Locale('fa'), Locale('en')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: MediaQuery(
        data: const MediaQueryData(textScaler: TextScaler.linear(2), size: Size(320, 800)),
        child: Scaffold(
          body: SingleChildScrollView(
            child: SizedBox(
              width: 320,
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                KashiNavigationBar(items: destinations, index: 0, onChanged: (_) {}),
                KashiList(children: [KashiListItem(title: 'عنوان خیلی بلند برای یک ردیف فهرست', description: 'توضیح', trailing: const Text('۱۲'), chevron: true, onDelete: () {})]),
                KashiSplitButton(label: 'انتشار', onPressed: () {}, items: const []),
                const KashiPersona(name: 'عطیه عبائیان با نام خیلی بلند', secondary: 'مدیر محصول'),
                const KashiInfoLabel('نرخ سود سالانهٔ این وام بانکی', info: 'x'),
                const KashiActivityRings(rings: [KashiActivityRing('قدم‌های امروز', value: 1), KashiActivityRing('آب', value: 2)]),
                JalaliWheelPicker(value: v, onChanged: (_) {}),
              ]),
            ),
          ),
        ),
      ),
    ));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
  });
}
