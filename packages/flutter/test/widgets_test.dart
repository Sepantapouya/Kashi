import 'dart:ui' show SemanticsFlag;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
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

  group('forms', () {
    testWidgets('checkbox toggles from the row, the keyboard, and indeterminate becomes checked', (tester) async {
      bool? v = false;
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiCheckbox(value: v, label: 'قبول دارم', onChanged: (n) => set(() => v = n)))));
      await tester.tap(find.text('قبول دارم'));
      await tester.pump();
      expect(v, isTrue);
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      await tester.sendKeyEvent(LogicalKeyboardKey.space);
      await tester.pump();
      expect(v, isFalse);
      v = null;
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiCheckbox(value: v, label: 'همه', onChanged: (n) => set(() => v = n)))));
      expect(tester.getSemantics(find.byType(KashiCheckbox)), containsSemantics(isCheckStateMixed: true, label: 'همه'));
      await tester.tap(find.text('همه'));
      expect(v, isTrue);
    });

    testWidgets('radio group: ← picks the next option in RTL and skips disabled ones', (tester) async {
      var v = 'a';
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiRadioGroup<String>(
            legend: 'ارسال',
            value: v,
            onChanged: (n) => set(() => v = n),
            options: const [KashiRadioOption('a', 'پست'), KashiRadioOption('b', 'پیک', disabled: true), KashiRadioOption('c', 'حضوری')],
          ))));
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await tester.pump();
      expect(v, 'c');
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown); // wraps
      await tester.pump();
      expect(v, 'a');
      await tester.tap(find.text('پیک'));
      expect(v, 'a');
    });

    testWidgets('switch toggles and reports toggled to screen readers', (tester) async {
      var v = false;
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiSwitch(value: v, label: 'اعلان‌ها', onChanged: (n) => set(() => v = n)))));
      await tester.tap(find.text('اعلان‌ها'));
      await tester.pumpAndSettle();
      expect(v, isTrue);
      expect(tester.getSemantics(find.byType(KashiSwitch)), containsSemantics(isToggled: true, label: 'اعلان‌ها'));
    });

    testWidgets('select: ↓ opens, ↓ moves, Enter picks, Esc closes, type-ahead jumps', (tester) async {
      int? v;
      const opts = [KashiOption(0, 'اصفهان'), KashiOption(1, 'تبریز', disabled: true), KashiOption(2, 'تهران'), KashiOption(3, 'شیراز')];
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiSelect<int>(label: 'شهر', placeholder: 'انتخاب کنید', value: v, options: opts, onChanged: (n) => set(() => v = n)))));
      expect(find.text('انتخاب کنید'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pumpAndSettle();
      expect(find.byType(ListView), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown); // skips the disabled تبریز
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();
      expect(v, 2);
      expect(find.byType(ListView), findsNothing);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pumpAndSettle();
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();
      expect(find.byType(ListView), findsNothing);
      expect(v, 2);
      await tester.tap(find.byType(KashiSelect<int>));
      await tester.pumpAndSettle();
      await tester.tap(find.text('شیراز').last);
      await tester.pumpAndSettle();
      expect(v, 3);
    });

    testWidgets('OTP keeps digits only, shows them in Persian and completes', (tester) async {
      String? done;
      await tester.pumpWidget(app(KashiOtp(length: 4, onCompleted: (v) => done = v)));
      await tester.enterText(find.byType(TextField), '۱2a34');
      await tester.pump();
      expect(done, '1234');
      expect(find.text('۴'), findsOneWidget);
    });

    testWidgets('number input: buttons, arrow keys and clamping to min/max', (tester) async {
      num? v = 1;
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiNumberInput(value: v, min: 0, max: 3, onChanged: (n) => set(() => v = n)))));
      await tester.tap(find.bySemanticsLabel('افزایش'));
      await tester.pump();
      expect(v, 2);
      await tester.tap(find.byType(TextField));
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
      await tester.pump();
      expect(v, 3);
      expect(find.text('۳'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.home);
      await tester.pump();
      expect(v, 0);
      await tester.enterText(find.byType(TextField), '9');
      FocusManager.instance.primaryFocus!.unfocus();
      await tester.pump();
      expect(v, 3);
    });

    testWidgets('price range commits typed amounts on Enter, rounded to the step and kept in order', (tester) async {
      var v = (0, 1000000);
      await tester.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiPriceRange(min: 0, max: 1000000, values: v, onChanged: (n) => set(() => v = n)))));
      expect(find.text('۱٬۰۰۰٬۰۰۰'), findsOneWidget);
      await tester.enterText(find.byType(TextField).first, '250400');
      await tester.testTextInput.receiveAction(TextInputAction.done);
      await tester.pump();
      expect(v, (250000, 1000000));
      expect(find.text('۲۵۰٬۰۰۰'), findsOneWidget);
      expect(find.text('ارزان‌ترین'), findsOneWidget);
    });

    testWidgets('time picker: hour then minute on the dial, «تأیید» returns the time', (tester) async {
      TimeOfDay? out;
      await tester.pumpWidget(app(KashiTimeField(onChanged: (t) => out = t)));
      await tester.tap(find.bySemanticsLabel('انتخاب ساعت از روی ساعت'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('۱۰'));
      await tester.pumpAndSettle();
      expect(find.text('۴۵'), findsOneWidget); // the minute view
      await tester.tap(find.text('۴۵'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('تأیید'));
      await tester.pumpAndSettle();
      expect(out, const TimeOfDay(hour: 10, minute: 45));
      expect(find.text('۱۰:۴۵'), findsOneWidget);
    });

    testWidgets('time field accepts typing and ↑ steps by five minutes', (tester) async {
      TimeOfDay? out;
      await tester.pumpWidget(app(KashiTimeField(onChanged: (t) => out = t)));
      await tester.enterText(find.byType(TextField), '1045');
      await tester.pump();
      expect(find.text('۱۰:۴۵'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
      await tester.pump();
      expect(out, const TimeOfDay(hour: 10, minute: 50));
    });

    testWidgets('date range: two taps make a range, a shortcut fills it, «تأیید» returns it', (tester) async {
      ({DateTime from, DateTime to})? out;
      await tester.pumpWidget(app(JalaliDateRangeField(onChanged: (r) => out = r)));
      expect(find.text('انتخاب بازهٔ تاریخ'), findsOneWidget);
      await tester.tap(find.byType(JalaliDateRangeField));
      await tester.pumpAndSettle();
      await tester.tap(find.text('۱۵'));
      await tester.pump();
      expect(find.text('حالا تاریخ پایان را انتخاب کنید.'), findsOneWidget);
      await tester.tap(find.text('۱۰'));
      await tester.pump();
      await tester.tap(find.text('تأیید'));
      await tester.pumpAndSettle();
      expect(out!.to.difference(out!.from).inDays, 5); // swapped into order
      await tester.tap(find.byType(JalaliDateRangeField));
      await tester.pumpAndSettle();
      await tester.tap(find.text('۷ روز اخیر'));
      await tester.pump();
      await tester.tap(find.text('تأیید'));
      await tester.pumpAndSettle();
      expect(out!.to.difference(out!.from).inDays, 6);
    });
  });

  group('overlays', () {
    testWidgets('confirm dialog returns true, Esc dismisses with false', (tester) async {
      bool? result;
      await tester.pumpWidget(app(Builder(builder: (ctx) => KashiButton(label: 'باز', onPressed: () async => result = await showKashiConfirm(ctx, title: 'حذف؟', confirmLabel: 'حذف', danger: true)))));
      await tester.tap(find.text('باز'));
      await tester.pumpAndSettle();
      expect(find.text('حذف؟'), findsOneWidget);
      await tester.tap(find.text('حذف'));
      await tester.pumpAndSettle();
      expect(result, isTrue);
      await tester.tap(find.text('باز'));
      await tester.pumpAndSettle();
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();
      expect(find.text('حذف؟'), findsNothing);
      expect(result, isFalse);
    });

    testWidgets('drawer and bottom sheet open with their title and close from the close button', (tester) async {
      await tester.pumpWidget(app(Builder(
        builder: (ctx) => Column(children: [
          KashiButton(label: 'کشو', onPressed: () => showKashiDrawer(ctx, title: 'فیلترها', builder: (_) => const Text('بدنه'))),
          KashiButton(label: 'برگه', onPressed: () => showKashiBottomSheet(ctx, title: 'اشتراک', builder: (_) => const Text('بدنه'))),
        ]),
      )));
      await tester.tap(find.text('کشو'));
      await tester.pumpAndSettle();
      expect(find.text('فیلترها'), findsOneWidget);
      // the drawer comes from the end: the left in RTL
      expect(tester.getRect(find.text('فیلترها')).left, lessThan(400));
      await tester.tap(find.byType(KashiCloseButton));
      await tester.pumpAndSettle();
      expect(find.text('فیلترها'), findsNothing);
      await tester.tap(find.text('برگه'));
      await tester.pumpAndSettle();
      expect(find.text('اشتراک'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();
      expect(find.text('اشتراک'), findsNothing);
    });

    testWidgets('toasts show, stack and close themselves after 5 seconds', (tester) async {
      await tester.pumpWidget(MaterialApp(
        theme: KashiTheme.light(),
        builder: (_, child) => KashiToaster(child: child!),
        home: Scaffold(body: Builder(builder: (ctx) => KashiButton(label: 'ذخیره', onPressed: () => showKashiToast(ctx, 'ذخیره شد', tone: KashiTone.success)))),
      ));
      await tester.tap(find.text('ذخیره'));
      await tester.pump();
      await tester.tap(find.text('ذخیره'));
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.text('ذخیره شد'), findsNWidgets(2));
      await tester.pump(const Duration(seconds: 5));
      await tester.pumpAndSettle();
      expect(find.text('ذخیره شد'), findsNothing);
    });

    testWidgets('menu: arrows move, Enter picks, Esc closes', (tester) async {
      String? picked;
      await tester.pumpWidget(app(Row(children: [
        KashiMenu(
          items: [KashiMenuItem('ویرایش', onSelected: () => picked = 'edit'), const KashiMenuItem('غیرفعال'), const KashiMenuDivider(), KashiMenuItem('حذف', danger: true, onSelected: () => picked = 'delete')],
          builder: (_, toggle, __) => KashiButton(label: 'گزینه‌ها', onPressed: toggle),
        ),
      ])));
      await tester.tap(find.text('گزینه‌ها'));
      await tester.pumpAndSettle();
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown); // skips the disabled item
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pumpAndSettle();
      expect(picked, 'delete');
      expect(find.text('ویرایش'), findsNothing);
      await tester.tap(find.text('گزینه‌ها'));
      await tester.pumpAndSettle();
      expect(find.text('ویرایش'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();
      expect(find.text('ویرایش'), findsNothing);
    });

    testWidgets('popover toggles and closes on Esc; tooltip is in the semantics', (tester) async {
      await tester.pumpWidget(app(Row(children: [
        KashiPopover(title: 'راهنما', content: 'توضیح', builder: (_, toggle, __) => KashiButton(label: '؟', onPressed: toggle)),
        KashiTooltip(message: 'کپی', child: KashiButton(label: 'c', onPressed: () {})),
      ])));
      await tester.tap(find.text('؟'));
      await tester.pumpAndSettle();
      expect(find.text('توضیح'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();
      expect(find.text('توضیح'), findsNothing);
      expect(tester.getSemantics(find.byType(KashiTooltip)), containsSemantics(tooltip: 'کپی'));
    });
  });

  group('display', () {
    testWidgets('tabs: tap and arrow keys (mirrored in RTL) change the panel', (tester) async {
      var index = 0;
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (ctx, set) => KashiTabs(
          index: index,
          onChanged: (i) => set(() => index = i),
          tabs: const [KashiTab('یک'), KashiTab('دو'), KashiTab('سه', disabled: true)],
          children: const [Text('پنل ۱'), Text('پنل ۲'), Text('پنل ۳')],
        ),
      )));
      expect(find.text('پنل ۱'), findsOneWidget);
      await tester.tap(find.text('دو'));
      await tester.pumpAndSettle();
      expect(find.text('پنل ۲'), findsOneWidget);
      // ← is the next tab in RTL; the disabled one is skipped
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await tester.pumpAndSettle();
      expect(index, 0);
      await tester.sendKeyEvent(LogicalKeyboardKey.end);
      await tester.pumpAndSettle();
      expect(index, 1);
      expect(tester.getSemantics(find.text('دو')), containsSemantics(isSelected: true));
    });

    testWidgets('segmented control picks with taps and keys', (tester) async {
      var v = 'day';
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (ctx, set) => KashiSegmentedControl<String>(value: v, onChanged: (x) => set(() => v = x), options: const [KashiSegment('day', 'روز'), KashiSegment('week', 'هفته')]),
      )));
      await tester.tap(find.text('هفته'));
      await tester.pumpAndSettle();
      expect(v, 'week');
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight); // previous in RTL
      await tester.pumpAndSettle();
      expect(v, 'day');
    });

    testWidgets('accordion opens one section at a time when single', (tester) async {
      await tester.pumpWidget(app(const KashiAccordion(single: true, items: [
        KashiAccordionItem(title: 'الف', child: Text('متن الف')),
        KashiAccordionItem(title: 'ب', child: Text('متن ب')),
      ])));
      expect(find.text('متن الف'), findsNothing);
      await tester.tap(find.text('الف'));
      await tester.pumpAndSettle();
      expect(find.text('متن الف'), findsOneWidget);
      expect(tester.getSemantics(find.text('الف')), containsSemantics(isExpanded: true));
      await tester.tap(find.text('ب'));
      await tester.pumpAndSettle();
      expect(find.text('متن الف'), findsNothing);
      expect(find.text('متن ب'), findsOneWidget);
    });

    testWidgets('badge remove, alert close, banner close', (tester) async {
      final h = tester.ensureSemantics();
      var removed = false, closed = 0;
      await tester.pumpWidget(app(Column(children: [
        KashiBadge('تهران', onRemove: () => removed = true),
        KashiAlert(title: 'خطا', tone: KashiTone.error, onClose: () => closed++),
        KashiBanner(text: 'اطلاعیه', onClose: () => closed++),
      ])));
      await tester.tap(find.bySemanticsLabel('حذف تهران'));
      await tester.tap(find.byType(KashiCloseButton).first);
      await tester.tap(find.byType(KashiCloseButton).last);
      expect(removed, isTrue);
      expect(closed, 2);
      h.dispose();
    });

    testWidgets('progress semantics, avatar group overflow, empty presets, skeleton', (tester) async {
      await tester.pumpWidget(app(const Column(children: [
        KashiProgress(value: 0.25, label: 'آپلود'),
        KashiProgress(),
        KashiAvatarGroup(names: ['سارا احمدی', 'علی رضایی', 'مینا', 'رضا', 'نگار', 'حسین'], max: 4),
        KashiEmptyState(preset: KashiEmptyPreset.noResults, size: KashiEmptySize.sm),
        KashiSkeleton.text(lines: 2),
        KashiSpinner(),
        KashiProgressRing(value: 0.5),
      ])));
      await tester.pump(const Duration(seconds: 1));
      expect(tester.getSemantics(find.bySemanticsLabel('آپلود')), containsSemantics(label: 'آپلود', value: '۲۵٪'));
      expect(find.text('+۳'), findsOneWidget);
      expect(find.text('نتیجه‌ای پیدا نشد'), findsOneWidget);
      expect(find.text('۵۰٪'), findsOneWidget);
    });
  });

  group('data', () {
    final rows = [for (var i = 1; i <= 12; i++) (id: '$i', name: 'ردیف $i', n: 13 - i)];
    List<KashiColumn<({String id, String name, int n})>> cols() => [
          KashiColumn(key: 'name', header: 'نام', value: (r) => r.name),
          KashiColumn(key: 'n', header: 'عدد', value: (r) => r.n, numeric: true, sortable: true),
        ];

    testWidgets('sorting cycles ascending, descending, none', (tester) async {
      await tester.pumpWidget(app(SingleChildScrollView(child: KashiDataTable(columns: cols(), rows: rows.take(3).toList(), rowId: (r) => r.id))));
      double y(String s) => tester.getRect(find.text(s)).top;
      expect(y('ردیف 1'), lessThan(y('ردیف 3')));
      await tester.tap(find.text('عدد'));
      await tester.pumpAndSettle();
      expect(y('ردیف 3'), lessThan(y('ردیف 1'))); // ascending by n: 10, 11, 12
      await tester.tap(find.text('عدد'));
      await tester.pumpAndSettle();
      expect(y('ردیف 1'), lessThan(y('ردیف 3')));
      await tester.tap(find.text('عدد'));
      await tester.pumpAndSettle();
      expect(y('ردیف 1'), lessThan(y('ردیف 2')));
    });

    testWidgets('selection: rows and select-all with a mixed state', (tester) async {
      Set<String> sel = {};
      await tester.pumpWidget(app(SingleChildScrollView(child: KashiDataTable(columns: cols(), rows: rows.take(3).toList(), rowId: (r) => r.id, selectable: true, onSelectedChanged: (s) => sel = s))));
      await tester.tap(find.byType(KashiCheckbox).at(1));
      await tester.pumpAndSettle();
      expect(sel, {'1'});
      expect(tester.getSemantics(find.byType(KashiCheckbox).first), containsSemantics(isCheckStateMixed: true));
      await tester.tap(find.byType(KashiCheckbox).first);
      await tester.pumpAndSettle();
      expect(sel, {'1', '2', '3'});
    });

    testWidgets('pages: 5 rows a page, Persian page numbers, next', (tester) async {
      await tester.pumpWidget(app(SingleChildScrollView(child: KashiDataTable(columns: cols(), rows: rows, rowId: (r) => r.id, pageSize: 5))));
      expect(find.text('ردیف 6'), findsNothing);
      expect(find.text('۳'), findsOneWidget);
      await tester.tap(find.text('بعدی'));
      await tester.pumpAndSettle();
      expect(find.text('ردیف 6'), findsOneWidget);
      expect(find.text('ردیف 1'), findsNothing);
      expect(kashiPageRange(5, 10), [1, null, 4, 5, 6, null, 10]);
      expect(kashiPageRange(3, 10), [1, 2, 3, 4, null, 10]);
    });
  });

  group('KashiDescriptionList', () {
    const items = [
      KashiDescriptionItem(label: 'مشتری', value: 'سارا احمدی'),
      KashiDescriptionItem(label: 'کد رهگیری', value: '۵۸۳۹۲۰۱۷', copy: '58392017', hint: 'برای پیگیری'),
      KashiDescriptionItem(label: 'کد تخفیف'),
      KashiDescriptionItem(label: 'نشانی', value: 'تهران، ولیعصر', span: 0),
    ];

    testWidgets('labels, values, title, hint and the empty placeholder', (tester) async {
      await tester.pumpWidget(app(const SizedBox(width: 900, child: KashiDescriptionList(title: 'سفارش', items: items, bordered: true))));
      for (final t in ['سفارش', 'مشتری', 'سارا احمدی', 'کد تخفیف', '—', 'برای پیگیری', 'تهران، ولیعصر']) {
        expect(find.text(t), findsOneWidget, reason: t);
      }
      final sem = tester.ensureSemantics();
      expect(tester.getSemantics(find.text('—')).label, 'ثبت نشده');
      expect(tester.getSemantics(find.byIcon(Icons.copy_rounded)).label, 'کپی کد رهگیری');
      expect(tester.getSemantics(find.text('سفارش')).hasFlag(SemanticsFlag.isHeader), isTrue);
      sem.dispose();
      // two columns side by side, the full-width row below
      final a = tester.getTopLeft(find.text('مشتری')), b = tester.getTopLeft(find.text('کد رهگیری'));
      expect((a.dy - b.dy).abs() < 1, isTrue);
      expect(a.dx > b.dx, isTrue, reason: 'RTL: the first column is on the right');
    });

    testWidgets('one column under collapseBelow, label above value when very narrow', (tester) async {
      await tester.pumpWidget(app(const SizedBox(width: 360, child: KashiDescriptionList(items: items))));
      final label = tester.getTopLeft(find.text('مشتری')), value = tester.getTopLeft(find.text('سارا احمدی'));
      expect(value.dy > label.dy, isTrue);
      expect(tester.getTopLeft(find.text('کد رهگیری')).dy > value.dy, isTrue);
    });

    testWidgets('copy puts the raw value on the clipboard and reports it', (tester) async {
      final copied = <String>[];
      tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, (call) async {
        if (call.method == 'Clipboard.setData') copied.add((call.arguments as Map)['text'] as String);
        return null;
      });
      KashiDescriptionItem? got;
      await tester.pumpWidget(app(SizedBox(width: 900, child: KashiDescriptionList(items: items, onCopy: (i) => got = i))));
      await tester.tap(find.byIcon(Icons.copy_rounded));
      await tester.pump();
      expect(copied, ['58392017']);
      expect(got?.label, 'کد رهگیری');
      expect(find.byIcon(Icons.check_rounded), findsOneWidget);
      await tester.pump(const Duration(seconds: 2));
      expect(find.byIcon(Icons.copy_rounded), findsOneWidget);
      tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, null);
    });

    testWidgets('English strings', (tester) async {
      await tester.pumpWidget(MaterialApp(
        theme: KashiTheme.light(),
        locale: const Locale('en'),
        supportedLocales: const [Locale('fa'), Locale('en')],
        localizationsDelegates: GlobalMaterialLocalizations.delegates,
        home: const Scaffold(body: SizedBox(width: 900, child: KashiDescriptionList(items: [KashiDescriptionItem(label: 'Code', value: 'A-12', copy: 'A-12'), KashiDescriptionItem(label: 'Note')]))),
      ));
      final sem = tester.ensureSemantics();
      expect(tester.getSemantics(find.text('—')).label, 'Not set');
      expect(tester.getSemantics(find.byIcon(Icons.copy_rounded)).label, 'Copy Code');
      sem.dispose();
    });
  });
}

List<int> ymd(DateTime d) => [d.year, d.month, d.day];
