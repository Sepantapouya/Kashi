// The same numbers as the web, measured on the rendered widgets: every size here comes from
// @kashi-ui/tokens (tokens.g.dart), and the CSS reads the same --k-control-* variables.
import 'package:flutter/gestures.dart' show kLongPressTimeout;
import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';
import 'package:kashi/src/widgets/shared.dart';

Widget app(Widget child) => MaterialApp(
      theme: KashiTheme.light(),
      locale: const Locale('fa'),
      supportedLocales: const [Locale('fa'), Locale('en')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      home: Scaffold(body: Center(child: SizedBox(width: 360, child: child))),
    );

void main() {
  testWidgets('field: label, gap and control height match .k-field / .k-input', (tester) async {
    await tester.pumpWidget(app(const NationalIdField(label: 'کد ملی')));
    final box = tester.getRect(find.byType(InputDecorator));
    final label = tester.getRect(find.text('کد ملی'));
    expect(box.height, moreOrLessEquals(KashiControl.heightMd));
    expect(box.top - label.bottom, moreOrLessEquals(KashiControl.fieldGap));
  });

  testWidgets('date field has the same height as the text fields', (tester) async {
    await tester.pumpWidget(app(const JalaliDateField(label: 'تاریخ')));
    expect(tester.getRect(find.byType(InputDecorator)).height, moreOrLessEquals(KashiControl.heightMd));
  });

  testWidgets('calendar days are --k-control-calendar-day circles', (tester) async {
    await tester.pumpWidget(app(JalaliCalendar(selected: toGregorian(1404, 1, 10))));
    final day = find.ancestor(of: find.text('۱۰'), matching: find.byType(Material)).first;
    final r = tester.getRect(day);
    expect(r.width, moreOrLessEquals(KashiControl.calendarDay));
    expect(r.height, moreOrLessEquals(KashiControl.calendarDay));
    expect(tester.widget<Material>(day).shape, isA<CircleBorder>());
  });

  testWidgets('buttons are --k-control-height-md tall', (tester) async {
    await tester.pumpWidget(app(Row(children: [FilledButton(onPressed: () {}, child: const Text('پرداخت'))])));
    expect(tester.getSize(find.byType(FilledButton)).height, KashiControl.heightMd);
  });

  testWidgets('KashiButton ghost is brand text with no fill or border, like .k-btn--ghost', (tester) async {
    await tester.pumpWidget(app(Row(children: [KashiButton(variant: KashiButtonVariant.ghost, label: 'افزودن ردیف', onPressed: () {})])));
    final k = tester.element(find.byType(KashiButton)).kashi;
    expect(tester.widget<Text>(find.text('افزودن ردیف')).style!.color, k.textBrand);
    final box = tester.widget<AnimatedContainer>(find.descendant(of: find.byType(KashiButton), matching: find.byType(AnimatedContainer))).decoration! as BoxDecoration;
    expect(box.color!.a, 0);
    expect((box.border! as Border).top.color.a, 0);
    expect(tester.getSize(find.byType(KashiButton)).height, KashiControl.heightMd);
  });

  testWidgets('the operator stays next to a mobile number that is not valid', (tester) async {
    await tester.pumpWidget(app(const MobileField()));
    await tester.enterText(find.byType(TextField), '0912345');
    FocusManager.instance.primaryFocus?.unfocus();
    await tester.pumpAndSettle();
    expect(find.text(KashiStrings.of(tester.element(find.byType(MobileField))).badMobile), findsOneWidget);
    expect(find.text('همراه اول'), findsOneWidget);
  });

  testWidgets('calendar is 294 wide with a 32px weekday row, even in a wide parent', (tester) async {
    await tester.pumpWidget(app(JalaliCalendar(selected: toGregorian(1404, 1, 10))));
    expect(tester.getSize(find.byType(Table)).width, moreOrLessEquals(JalaliCalendar.width));
    expect(JalaliCalendar.width, 294);
    expect(tester.getSize(find.ancestor(of: find.text('ش'), matching: find.byType(SizedBox)).first).height, 32);
  });

  // Measured on kashi.sepantapouya.com (Chrome) for the same markup; Flutter must give the same numbers.
  testWidgets('KashiButton md is 40 tall with 14px padding, like .k-btn', (tester) async {
    await tester.pumpWidget(app(Row(children: [KashiButton(variant: KashiButtonVariant.primary, label: 'پرداخت', onPressed: () {})])));
    final r = tester.getSize(find.byType(KashiButton));
    expect(r.height, KashiControl.heightMd);
    expect(tester.widget<Text>(find.text('پرداخت')).style!.fontSize, 14);
    for (final s in KashiButtonSize.values) {
      await tester.pumpWidget(app(Row(children: [KashiButton(key: ValueKey(s), size: s, label: 'x', onPressed: () {})])));
      expect(tester.getSize(find.byType(KashiButton)).height, KashiButton.heightOf(s), reason: '$s');
    }
  });

  testWidgets('Material buttons in the Kashi theme are 40 tall too', (tester) async {
    await tester.pumpWidget(app(Row(children: [FilledButton(onPressed: () {}, child: const Text('پرداخت')), OutlinedButton(onPressed: () {}, child: const Text('انصراف'))])));
    expect(tester.getSize(find.byType(FilledButton)).height, 40);
    expect(tester.getSize(find.byType(OutlinedButton)).height, 40);
  });

  testWidgets('KashiCard header is 99.45 tall (24 + 22.95 + 4 + 24.5 + 24), like .k-card__header', (tester) async {
    await tester.pumpWidget(app(const KashiCard(title: 'عنوان', description: 'توضیح')));
    final card = tester.getRect(find.byType(KashiCard));
    // Flutter's TextPainter rounds each text box up to a whole pixel (22.95 → 23, 24.5 → 25), so a card with
    // two text lines is up to 1px taller than the browser; every other part must match exactly.
    final ceil = (17 * 1.35).ceilToDouble() + (14 * 1.75).ceilToDouble();
    expect(card.height, 2 + 24 + 4 + 24 + ceil); // + the 1px border top and bottom
    expect(card.height - (99.45 + 2), lessThan(1));
    expect(tester.getRect(find.text('عنوان')).top - card.top, moreOrLessEquals(1 + 24));
  });

  test('ring colors are the web --k-ring-* colors', () {
    expect(KashiColors.light.ringBrand, KashiPalette.firoozeh500.withValues(alpha: 0.2));
    expect(KashiColors.dark.ringError, const Color(0x47F83B47));
  });

  testWidgets('density, radiusFactor and textScale work like --k-density, --k-radius-factor and --k-text-scale', (tester) async {
    Widget themed(ThemeData theme, Widget child) => MaterialApp(theme: theme, home: Scaffold(body: Center(child: child)));
    await tester.pumpWidget(themed(KashiTheme.light(density: 0.875, radiusFactor: 0, textScale: 1.125), Row(children: [KashiButton(label: 'x', onPressed: () {})])));
    expect(tester.getSize(find.byType(KashiButton)).height, KashiControl.heightMd * 0.875);
    expect(tester.widget<Text>(find.text('x')).style!.fontSize, KashiFontSize.sm * 1.125);
    final m = Theme.of(tester.element(find.byType(KashiButton))).extension<KashiMetrics>()!;
    expect(m.radiusControl, 0);
    expect(m.radiusFull, KashiRadius.full);
    expect(m.controlRingWidth, KashiControl.ringWidth); // not a density size on the web either
    expect(Theme.of(tester.element(find.byType(KashiButton))).textTheme.titleLarge!.fontSize, KashiFontSize.lg * 1.125);

    await tester.pumpWidget(themed(KashiTheme.light(density: 1.125), JalaliCalendar(selected: toGregorian(1404, 1, 10))));
    await tester.pumpAndSettle(); // MaterialApp animates from the previous theme
    expect(tester.getSize(find.byType(Table)).width, moreOrLessEquals(7 * (KashiControl.calendarDay * 1.125 + 2)));
    await tester.pumpWidget(themed(KashiTheme.light(density: 0.875), JalaliCalendar(selected: toGregorian(1404, 1, 10))));
    await tester.pumpAndSettle();
    expect(tester.getSize(find.byType(Table)).width, moreOrLessEquals(7 * (KashiControl.calendarDay * 0.875 + 2)));
    expect(tester.takeException(), isNull); // the header still fits
    // the defaults are the old constants
    expect(KashiMetrics.standard.controlHeightMd, KashiControl.heightMd);
    expect(KashiButton.heightOf(KashiButtonSize.lg), KashiControl.heightLg);
  });

  test('text roles are the web --k-type-* roles', () {
    expect(KashiText.label.size, 14);
    expect(KashiText.label.weight, FontWeight.w500);
    expect(KashiText.label.height, 1.35);
    expect(KashiText.title.size, 17);
    expect(KashiText.button.height, 1);
    final t = KashiTheme.light().textTheme;
    expect(t.labelLarge!.fontSize, KashiText.label.size);
    expect(t.bodyMedium!.height, KashiText.body.height);
  });

  test('shadows are the web --k-shadow-* (light = the base shadows, dark = the dark theme)', () {
    expect(KashiShadows.light.xs, isEmpty);
    expect(KashiShadows.dark.lg.first, const BoxShadow(color: Color(0x8C000000), offset: Offset(0, 12), blurRadius: 24, spreadRadius: -4));
    expect(KashiShadows.light.xl.last, const BoxShadow(color: Color(0x080A0D12), offset: Offset(0, 8), blurRadius: 8, spreadRadius: -4));
    expect(KashiTheme.dark().extension<KashiShadows>(), KashiShadows.dark);
  });

  test('component sizes are the web --k-<component>-*-defaults', () {
    expect(KashiComponent.avatarSizeMd, 40);
    expect(KashiComponent.dialogWidthMd, 480);
    expect(KashiComponent.switchWidthMd, 36);
    expect(KashiComponent.checkLineHeight, 20);
    expect(const KashiMetrics(density: 0.875).componentAlertPaddingSm, 12 * 0.875);
    expect(KashiPalette.nemoodar101, const Color(0xFF3987E5));
    expect(KashiColors.dark.chart1, KashiPalette.nemoodar101);
  });

  // ---- forms, measured on kashi.sepantapouya.com (Chrome, 360px wide, RTL) ----
  group('forms match the web', () {
    testWidgets('checkbox: 18 (lg 20) box with radius 5, centred on a 20px line, 8px to the text, description 2px under', (tester) async {
      await tester.pumpWidget(app(Align(alignment: AlignmentDirectional.topStart, child: KashiCheckbox(value: true, onChanged: (_) {}, label: 'مرا به خاطر بسپار', description: 'توضیح اختیاری'))));
      final box = tester.getRect(find.byType(AnimatedContainer).first);
      final row = tester.getRect(find.byType(KashiCheckbox));
      final label = tester.getRect(find.text('مرا به خاطر بسپار')), desc = tester.getRect(find.text('توضیح اختیاری'));
      expect(box.size, const Size(18, 18)); // web: 18 × 18
      expect(box.top - row.top, 1); // web: 1.2 - 0.2
      expect(row.right - box.right, 0);
      expect(box.left - label.right, 8); // web: label x = -26 = 18 + 8
      expect(label.height, 20); // web: 20
      expect(desc.top - label.top, 22); // web: 22.2 - 0.2
      expect(row.height, 42); // web: 42
      final deco = tester.widget<AnimatedContainer>(find.byType(AnimatedContainer).first).decoration as BoxDecoration;
      expect(deco.borderRadius, BorderRadius.circular(5));
      await tester.pumpWidget(app(Align(alignment: AlignmentDirectional.topStart, child: KashiCheckbox(value: false, onChanged: (_) {}, size: KashiCheckboxSize.lg))));
      expect(tester.getSize(find.byType(AnimatedContainer).first), const Size(20, 20)); // web: 20
    });

    testWidgets('radio group: 18.9 legend, 12px to the first radio, rows 20 tall and 12 apart', (tester) async {
      await tester.pumpWidget(app(KashiRadioGroup<String>(legend: 'روش ارسال', value: 'a', onChanged: (_) {}, options: const [KashiRadioOption('a', 'پست'), KashiRadioOption('b', 'پیک')])));
      final legend = tester.getRect(find.text('روش ارسال'));
      final a = tester.getRect(find.text('پست')), b = tester.getRect(find.text('پیک'));
      // Flutter rounds the 18.9px legend line to 19 (the one accepted difference); the 12px gaps are exact
      expect(legend.height, (14 * 1.35).ceilToDouble());
      expect(a.top - legend.bottom, 12); // web: 30.9 - 18.9
      expect(a.height, 20);
      expect(b.top - a.top, 32); // web: 62.9 - 30.9
      final dot = find.byWidgetPredicate((w) => w is AnimatedContainer && (w.decoration as BoxDecoration?)?.shape == BoxShape.circle).first;
      expect(tester.getSize(dot), const Size(18, 18)); // web: 18
      expect(tester.getRect(dot).top - a.top, 1); // web: 31.9 - 30.9
    });

    testWidgets('switch: 36 × 20 (sm 28 × 16, lg 44 × 24) with a 16px thumb and 2px padding', (tester) async {
      for (final (size, w, h) in [(KashiSwitchSize.sm, 28.0, 16.0), (KashiSwitchSize.md, 36.0, 20.0), (KashiSwitchSize.lg, 44.0, 24.0)]) {
        await tester.pumpWidget(app(Align(alignment: AlignmentDirectional.topStart, child: KashiSwitch(key: ValueKey(size), value: true, onChanged: (_) {}, size: size))));
        await tester.pumpAndSettle();
        final track = tester.getRect(find.byType(AnimatedContainer).first);
        expect(track.size, Size(w, h), reason: '$size');
        final thumb = tester.getRect(find.byType(DecoratedBox).last);
        expect(thumb.height, h - 4, reason: '$size');
        // on: the thumb sits at the inline end (left in RTL), 2px in
        expect(thumb.left - track.left, 2, reason: '$size');
      }
    });

    testWidgets('textarea: 153.25 tall (10 + 5 × 26.25 + 10 + 2), like .k-input--textarea', (tester) async {
      await tester.pumpWidget(app(const KashiTextarea()));
      final h = tester.getSize(find.byType(InputDecorator)).height;
      expect(h, moreOrLessEquals(153.25, epsilon: 1)); // web: 153.25; Flutter rounds the text box to whole pixels
      expect(h, greaterThanOrEqualTo(153.25));
    });

    testWidgets('OTP: 52 × 59.8 slots (sm 40 × 46), 8 apart, 26px digits', (tester) async {
      await tester.pumpWidget(app(const KashiOtp(length: 2, value: '1')));
      final slots = find.byType(AnimatedContainer);
      expect(tester.getSize(slots.first).width, 52);
      expect(tester.getSize(slots.first).height, moreOrLessEquals(59.8));
      expect(tester.getRect(slots.at(1)).left - tester.getRect(slots.first).right, 8); // web: gap 8, LTR
      expect(tester.widget<Text>(find.text('۱')).style!.fontSize, 26);
      await tester.pumpWidget(app(const KashiOtp(length: 1, small: true)));
      await tester.pumpAndSettle();
      expect(tester.getSize(find.byType(AnimatedContainer).first).width, 40);
      expect(tester.getSize(find.byType(AnimatedContainer).first).height, moreOrLessEquals(46));
    });

    testWidgets('number input: 40 tall, steps 36 × 32 with radius 6, 4px from the edges', (tester) async {
      await tester.pumpWidget(app(const KashiNumberInput(value: 1)));
      final field = tester.getRect(find.byType(AnimatedContainer).first);
      expect(field.height, 40);
      final steps = find.descendant(of: find.byType(KashiNumberInput), matching: find.byWidgetPredicate((w) => w is Container && w.constraints?.maxWidth == KashiNumberInput.stepWidth));
      expect(steps, findsNWidgets(2));
      final minus = tester.getRect(steps.first);
      expect(minus.size, const Size(36, 32)); // web: 36 × 32
      expect(field.right - minus.right, 5); // web: x -5 (1px border + 4px padding); − at the start (right in RTL)
      expect(minus.top - field.top, 4); // web: y 4
    });

    testWidgets('price range: 44px fields, 12px padding, stacked under 384px with a 12px gap', (tester) async {
      await tester.pumpWidget(app(KashiPriceRange(min: 0, max: 1000000, values: (100000, 900000), onChanged: (_) {})));
      final fields = find.byWidgetPredicate((w) => w is AnimatedContainer && w.constraints?.maxHeight == KashiControl.heightLg);
      expect(fields, findsNWidgets(2));
      final a = tester.getRect(fields.first), b = tester.getRect(fields.last);
      expect(a.height, 44); // web: 44
      expect(a.width, 360); // stacked at 360px, like the container query
      expect(b.top - a.bottom, 12); // web: fields block 100 = 44 + 12 + 44
      expect(tester.getRect(find.text('از')).right, a.right - 13); // web: edge x -13 (1 + 12)
    });

    testWidgets('select: 40 tall, 18px chevron 12px from the end; listbox 6px under, radius 16, 40px options', (tester) async {
      await tester.pumpWidget(app(KashiSelect<int>(value: 1, onChanged: (_) {}, options: const [KashiOption(0, 'اصفهان'), KashiOption(1, 'تهران')])));
      final box = tester.getRect(find.byType(AnimatedContainer).first);
      expect(box.height, 40); // web: 40
      final chev = tester.getRect(find.byType(KashiGlyph).first);
      expect(chev.size, const Size(18, 18)); // web: 18
      expect(chev.left - box.left, 13); // web: 12 + 1
      expect(tester.getRect(find.text('تهران')).right, box.right - 15); // web: value x -15 (14 + 1)
      await tester.tap(find.byType(KashiSelect<int>));
      await tester.pumpAndSettle();
      final list = find.byType(ListView);
      final panel = tester.getRect(find.ancestor(of: list, matching: find.byType(Container)).first);
      expect(panel.top - box.bottom, 6);
      expect(panel.width, box.width);
      final opt = tester.getRect(find.ancestor(of: find.text('اصفهان'), matching: find.byType(Container)).first);
      expect(opt.height, 40); // web: 39.2 / 0.98 (mid k-pop-in) = 40
      expect(opt.top - panel.top, 7); // 1px border + 6px padding
      final deco = tester.widget<Container>(find.ancestor(of: list, matching: find.byType(Container)).first).decoration as BoxDecoration;
      expect(deco.borderRadius, BorderRadius.circular(16));
    });

    testWidgets('time clock: 256 dial, 36px numbers, 41px header units', (tester) async {
      await tester.pumpWidget(app(KashiTimeClock(value: const TimeOfDay(hour: 9, minute: 30), onChanged: (_) {})));
      final dial = find.byWidgetPredicate((w) => w is Container && w.constraints?.maxWidth == KashiComponent.clockSize);
      expect(tester.getSize(dial), const Size(256, 256)); // web: 256
      final unit = tester.getRect(find.ancestor(of: find.text('۰۹').first, matching: find.byType(Container)).first);
      expect(unit.height, moreOrLessEquals(41, epsilon: 1)); // web: 41 (33 + 8)
      expect(unit.width, greaterThanOrEqualTo(56)); // web: 56.37 (min 3.5rem)
      expect(tester.getRect(find.text('۰۹').first).top >= unit.top, isTrue);
      expect(tester.getRect(dial).top - unit.bottom, moreOrLessEquals(12, epsilon: 1)); // web: 53 - 41
      expect(tester.getSize(find.ancestor(of: find.text('۱۲'), matching: find.byType(Positioned)).first), const Size(36, 36));
    });
  });

  // Measured on kashi.sepantapouya.com: the same markup injected and read with getBoundingClientRect.
  group('overlays match the web', () {
    testWidgets('dialog sm: 384 wide, icon and close in the header corners, 24px footer', (tester) async {
      await tester.pumpWidget(app(Builder(
        builder: (ctx) => KashiButton(
          label: 'باز',
          onPressed: () => showKashiDialog(ctx,
              builder: (_) => KashiDialog(
                    size: KashiDialogSize.sm,
                    icon: Icons.delete_outline,
                    danger: true,
                    title: 'حذف پروژه',
                    description: 'این کار برگشت‌پذیر نیست.',
                    actions: [KashiButton(label: 'انصراف', onPressed: () {}), KashiButton(variant: KashiButtonVariant.danger, label: 'حذف', onPressed: () {})],
                    child: const Text('متن'),
                  )),
        ),
      )));
      await tester.tap(find.text('باز'));
      await tester.pumpAndSettle();
      final d = tester.getRect(find.byType(KashiDialog));
      expect(d.width, KashiComponent.dialogSizeSm); // web 384
      final icon = tester.getRect(find.ancestor(of: find.byIcon(Icons.delete_outline), matching: find.byType(Container)).first);
      expect(icon.size, const Size(48, 48));
      expect(icon.top - d.top, 25); // web 25 (1px border + 24)
      expect(d.right - icon.right, 25);
      final close = tester.getRect(find.byType(KashiCloseButton));
      expect(close.top - d.top, 21); // web 21: margin-block -4
      expect(close.left - d.left, 17); // web 17: margin-inline-end -8 (the end is on the left)
      expect(close.size, const Size(36, 36));
      final title = tester.getRect(find.text('حذف پروژه'));
      expect(title.top - d.top, 29); // web 29
      expect(tester.getRect(find.ancestor(of: find.text('حذف پروژه'), matching: find.byType(Column)).first).width, 226); // web 226
      final primary = tester.getRect(find.ancestor(of: find.text('حذف'), matching: find.byType(KashiButton)));
      expect(d.bottom - primary.bottom, 25); // web: 24 padding + 1 border
      expect(d.height, moreOrLessEquals(215.7, epsilon: 1.5)); // web 215.7; Flutter rounds each of the 3 text lines
    });

    testWidgets('toast: 16px padding, 20px icon 2px down, close bleeding 6px into the corner', (tester) async {
      await tester.pumpWidget(app(KashiToast(data: KashiToastData(title: 'ذخیره شد', description: 'تغییرات ذخیره شد.', tone: KashiTone.success, duration: const Duration(minutes: 1)), onClose: () {})));
      await tester.pumpAndSettle(const Duration(milliseconds: 100));
      final t = tester.getRect(find.byType(KashiToast));
      expect(t.height, moreOrLessEquals(85, epsilon: 1)); // web 85
      final icon = tester.getRect(find.byType(KashiGlyph).first);
      expect(icon.size, const Size(20, 20));
      expect(icon.top - t.top, 19); // web 19
      expect(t.right - icon.right, 17); // web 17
      final close = tester.getRect(find.byType(KashiCloseButton));
      expect(close.top - t.top, 11); // web 11
      expect(close.left - t.left, 11); // web 11
      final title = tester.getRect(find.text('ذخیره شد'));
      expect(title.top - t.top, 17); // web 17
      expect(tester.getRect(find.ancestor(of: find.text('ذخیره شد'), matching: find.byType(Column)).first).width, 252); // web 252
    });

    testWidgets('tooltip: 31 tall, 8px over its target, radius 12', (tester) async {
      await tester.pumpWidget(app(Row(mainAxisAlignment: MainAxisAlignment.center, children: [KashiTooltip(message: 'ذخیره', child: KashiButton(label: 'x', onPressed: () {}))])));
      final g = await tester.startGesture(tester.getCenter(find.byType(KashiButton)));
      await tester.pump(kLongPressTimeout + const Duration(milliseconds: 50));
      await tester.pumpAndSettle();
      final bubble = find.ancestor(of: find.text('ذخیره'), matching: find.byType(Container)).first;
      final b = tester.getRect(bubble);
      expect(b.height, moreOrLessEquals(31.2, epsilon: 0.5)); // web 31.2 (6 + 19.2 + 6)
      expect(tester.getRect(find.byType(KashiButton)).top - b.bottom, 8); // web 8
      expect((tester.widget<Container>(bubble).decoration! as BoxDecoration).borderRadius, BorderRadius.circular(12));
      await g.up();
      await tester.pumpAndSettle(const Duration(seconds: 2));
    });

    testWidgets('menu: 6px under the button, 192 wide, 36px items, label 36.5', (tester) async {
      await tester.pumpWidget(app(Row(children: [
        KashiMenu(
          items: [const KashiMenuLabel('حساب'), KashiMenuItem('ویرایش', shortcut: '⌘E', onSelected: () {}), const KashiMenuDivider(), KashiMenuItem('حذف', danger: true, onSelected: () {})],
          builder: (_, toggle, __) => KashiButton(label: 'x', onPressed: toggle),
        ),
      ])));
      await tester.tap(find.text('x'));
      await tester.pumpAndSettle();
      final btn = tester.getRect(find.byType(KashiButton));
      final panel = tester.getRect(find.ancestor(of: find.text('حساب'), matching: find.byType(Container)).last);
      expect(panel.top - btn.bottom, 6); // web 6
      expect(panel.width, KashiComponent.menuMinWidth); // web 192
      final label = tester.getRect(find.ancestor(of: find.text('حساب'), matching: find.byType(Padding)).first);
      expect(label.top - panel.top, 7); // web 7 (1 + 6)
      expect(label.height, moreOrLessEquals(36.5, epsilon: 0.5)); // web 36.5
      final item = tester.getRect(find.ancestor(of: find.text('ویرایش'), matching: find.byType(Container)).first);
      expect(item.height, 36); // web 36
      expect(item.width, 178); // web 178
      final danger = tester.getRect(find.ancestor(of: find.text('حذف'), matching: find.byType(Container)).first);
      expect(danger.top - item.bottom, 13); // web 13: 6 + 1 + 6
      expect(panel.bottom - danger.bottom, 7); // web 7
    });

    testWidgets('popover: 8px under the button, 320 wide, 16px padding', (tester) async {
      await tester.pumpWidget(app(Row(children: [
        KashiPopover(title: 'عنوان', content: 'متن کوتاه', builder: (_, toggle, __) => KashiButton(label: 'x', onPressed: toggle)),
      ])));
      await tester.tap(find.text('x'));
      await tester.pumpAndSettle();
      final btn = tester.getRect(find.byType(KashiButton));
      final panel = tester.getRect(find.ancestor(of: find.text('عنوان'), matching: find.byType(Container)).first);
      expect(panel.top - btn.bottom, 8); // web 8
      expect(panel.width, KashiComponent.popoverWidth); // web 320
      expect(tester.getRect(find.text('عنوان')).top - panel.top, 17); // web 17
      expect(panel.height, moreOrLessEquals(87, epsilon: 1)); // web 87
    });
  });

  // Measured on kashi.sepantapouya.com with the same markup (see the "web vs Flutter" table in CHANGELOG.md).
  group('display matches the web', () {
    testWidgets('tabs: line 40 + 1px rule, tabs 16 apart; pill 4 apart; segmented rail 42 with 36px tabs', (tester) async {
      for (final v in KashiTabsVariant.values) {
        await tester.pumpWidget(app(KashiTabs(key: ValueKey(v), variant: v, index: 0, onChanged: (_) {}, tabs: const [KashiTab('نمای کلی'), KashiTab('گزارش')])));
        await tester.pumpAndSettle();
        final a = tester.getRect(find.ancestor(of: find.text('نمای کلی'), matching: find.byType(AnimatedContainer)).first);
        final b = tester.getRect(find.ancestor(of: find.text('گزارش'), matching: find.byType(AnimatedContainer)).first);
        switch (v) {
          case KashiTabsVariant.line:
            expect(a.height, 40); // web 40
            expect(a.left - b.right, 16); // web 16
            expect(a.width, moreOrLessEquals(59.58, epsilon: 1)); // web 59.58 (4px padding)
          case KashiTabsVariant.pill:
            expect(a.height, 40);
            expect(a.left - b.right, 4); // web 4
            expect(a.width, moreOrLessEquals(75.58, epsilon: 1)); // web 75.58 (12px padding)
          case KashiTabsVariant.segmented:
            expect(a.height, 36); // web 36
            final rail = tester.getRect(find.ancestor(of: find.text('نمای کلی'), matching: find.byType(Container)).last);
            expect(rail.height, 42); // web 42
            expect(a.top - rail.top, 3); // web 3
        }
      }
    });

    testWidgets('segmented control: 34px items on a 40px rail, 2px apart', (tester) async {
      await tester.pumpWidget(app(KashiSegmentedControl<int>(value: 0, onChanged: (_) {}, options: const [KashiSegment(0, 'روز'), KashiSegment(1, 'هفته')])));
      await tester.pumpAndSettle();
      final a = tester.getRect(find.ancestor(of: find.text('روز'), matching: find.byType(AnimatedContainer)).first);
      final b = tester.getRect(find.ancestor(of: find.text('هفته'), matching: find.byType(AnimatedContainer)).first);
      expect(a.height, 34); // web 34
      expect(a.left - b.right, 2); // web 2
      expect(a.width, moreOrLessEquals(40.9, epsilon: 1)); // web 40.9
    });

    testWidgets('badge: 27 tall (sm 24, lg 31)', (tester) async {
      for (final (s, h) in [(KashiBadgeSize.sm, 24.0), (KashiBadgeSize.md, 27.0), (KashiBadgeSize.lg, 31.0)]) {
        await tester.pumpWidget(app(Row(children: [KashiBadge('جدید', key: ValueKey(s), size: s)])));
        expect(tester.getSize(find.byType(KashiBadge)).height, h, reason: '$s'); // web 24 / 27 / 31
      }
      await tester.pumpWidget(app(const Row(children: [KashiBadge('جدید')])));
      expect(tester.getSize(find.byType(KashiBadge)).width, moreOrLessEquals(52.1, epsilon: 1)); // web 52.1
    });

    testWidgets('alert: 16px padding, icon 23px in, title 19 down, 89 tall; sm 52.5', (tester) async {
      await tester.pumpWidget(app(const SizedBox(width: 400, child: KashiAlert(tone: KashiTone.info, title: 'به‌روزرسانی', description: 'نسخهٔ تازه آماده است.'))));
      final r = tester.getRect(find.byType(KashiAlert));
      final icon = tester.getRect(find.byType(KashiGlyph));
      expect(icon.size, const Size(20, 20));
      expect(icon.top - r.top, 23); // web 23
      expect(r.right - icon.right, 23); // web 23
      expect(tester.getRect(find.text('به‌روزرسانی')).top - r.top, 19); // web 19
      expect(r.right - tester.getRect(find.text('به‌روزرسانی')).right, 65); // web 65
      expect(r.height, moreOrLessEquals(89, epsilon: 1)); // web 89
      await tester.pumpWidget(app(const SizedBox(width: 400, child: KashiAlert(small: true, title: 'به‌روزرسانی'))));
      final s = tester.getRect(find.byType(KashiAlert));
      expect(tester.getRect(find.byType(KashiGlyph)).top - s.top, 17); // web 17
      expect(tester.getRect(find.byType(KashiGlyph)).size, const Size(16, 16));
      expect(s.height, moreOrLessEquals(52.5, epsilon: 0.5)); // web 52.5
    });

    testWidgets('banner: 58 tall with a 32px icon tile 13px down', (tester) async {
      await tester.pumpWidget(app(const SizedBox(width: 500, child: KashiBanner(title: 'تازه:', text: 'متن'))));
      final r = tester.getRect(find.byType(KashiBanner));
      expect(r.height, 58); // web 58
      final tile = tester.getRect(find.ancestor(of: find.byType(KashiGlyph), matching: find.byType(Container)).first);
      expect(tile.size, const Size(32, 32));
      expect(tile.top - r.top, 13); // web 13
      expect(r.right - tile.right, 17); // web 17
    });

    testWidgets('avatar: 40px, initials at 13.6px, an 11.2px status dot in the end corner', (tester) async {
      await tester.pumpWidget(app(const Row(children: [KashiAvatar(name: 'سارا احمدی', status: KashiAvatarStatus.online)])));
      final r = tester.getRect(find.byType(KashiAvatar));
      expect(r.size, const Size(40, 40));
      expect(tester.widget<Text>(find.text('س‌ا')).style!.fontSize, moreOrLessEquals(13.6));
      final dot = tester.getRect(find.ancestor(of: find.byType(Container), matching: find.byType(PositionedDirectional)).first);
      expect(dot.width, moreOrLessEquals(11.2)); // web 11.2
      expect(dot.bottom, r.bottom);
      expect(dot.left, r.left); // the end corner is on the left in RTL
    });

    testWidgets('divider: 16px margins, a 24.5px label row', (tester) async {
      await tester.pumpWidget(app(const Column(mainAxisSize: MainAxisSize.min, children: [KashiDivider(label: 'یا')])));
      expect(tester.getSize(find.byType(KashiDivider)).height, moreOrLessEquals(16 + 24.5 + 16, epsilon: 0.5)); // web 24.5 + 2 × 16
      await tester.pumpWidget(app(const Column(mainAxisSize: MainAxisSize.min, children: [KashiDivider()])));
      expect(tester.getSize(find.byType(KashiDivider)).height, 33); // web 1 + 2 × 16
    });

    testWidgets('progress field: head, 8px, an 8px bar filled to the value', (tester) async {
      await tester.pumpWidget(app(const KashiProgress(value: 0.4, label: 'بارگذاری')));
      await tester.pumpAndSettle();
      final f = tester.getRect(find.byType(KashiProgress));
      final bar = tester.getRect(find.byType(ClipRRect));
      expect(bar.height, 8); // web 8
      expect(bar.top - f.top, moreOrLessEquals(32.5, epsilon: 0.5)); // web 32.5
      expect(tester.getSize(find.descendant(of: find.byType(FractionallySizedBox), matching: find.byType(DecoratedBox))).width, moreOrLessEquals(bar.width * 0.4)); // web 120 of 300
      expect(find.text('۴۰٪'), findsOneWidget);
    });

    testWidgets('empty state: icon tile 48 at 48px, title at 116, 280.75 tall', (tester) async {
      await tester.pumpWidget(app(SizedBox(width: 500, child: KashiEmptyState(title: 'هنوز چیزی نیست', description: 'اولین مورد را بسازید.', actions: [KashiButton(label: 'ساختن', onPressed: () {})]))));
      await tester.pumpAndSettle();
      final r = tester.getRect(find.byType(KashiEmptyState));
      final tile = tester.getRect(find.ancestor(of: find.byType(Icon), matching: find.byType(Container)).first);
      expect(tile.size, const Size(48, 48)); // web 48
      expect(tile.top - r.top, 48); // web 48
      expect(tester.getRect(find.text('هنوز چیزی نیست')).top - r.top, moreOrLessEquals(116, epsilon: 0.5)); // web 116
      expect(r.height, moreOrLessEquals(280.75, epsilon: 1.5)); // web 280.75
      for (final (s, h) in [(KashiEmptySize.sm, 191.9), (KashiEmptySize.lg, 325.2)]) {
        await tester.pumpWidget(app(SizedBox(width: 500, child: KashiEmptyState(key: ValueKey(s), size: s, title: 'هنوز چیزی نیست', description: 'اولین مورد را بسازید.', actions: [KashiButton(label: 'ساختن', onPressed: () {})]))));
        await tester.pumpAndSettle();
        expect(tester.getSize(find.byType(KashiEmptyState)).height, moreOrLessEquals(h, epsilon: 1.5), reason: '$s'); // web
      }
    });

    testWidgets('accordion: 66.25 trigger, 50 content, 12 apart; sm 48.5 / 40 / 8', (tester) async {
      for (final (small, trig, body, gap) in [(false, 66.25, 50.0, 12.0), (true, 48.5, 40.0, 8.0)]) {
        await tester.pumpWidget(app(SizedBox(
          width: 500,
          child: KashiAccordion(key: ValueKey(small), small: small, items: const [
            KashiAccordionItem(title: 'ارسال چقدر طول می‌کشد؟', initiallyExpanded: true, child: Text('دو تا سه روز کاری.')),
            KashiAccordionItem(title: 'مرجوعی', child: Text('x')),
          ]),
        )));
        await tester.pumpAndSettle();
        final first = tester.getRect(find.byType(AnimatedContainer).first);
        final second = tester.getRect(find.byType(AnimatedContainer).last);
        expect(first.height, moreOrLessEquals(trig + body, epsilon: 1), reason: 'small $small'); // web 116.25 / 88.5
        expect(second.top - first.bottom, gap); // web 12 / 8
        expect(second.height, moreOrLessEquals(trig, epsilon: 0.5)); // web 66.25 / 48.5
      }
    });
  });

  group('data matches the web', () {
    testWidgets('table: caption 94.25, the checkbox column 42 wide, rows grow around the checkbox like the web', (tester) async {
      final rows = [
        {'id': '1', 'name': 'سارا', 'amount': 120000},
        {'id': '2', 'name': 'علی', 'amount': 90000},
      ];
      await tester.pumpWidget(app(SizedBox(
        width: 600,
        child: KashiDataTable<Map<String, Object>>(
          caption: 'سفارش‌ها',
          description: '۳ سفارش',
          selectable: true,
          rows: rows,
          rowId: (r) => r['id']! as String,
          columns: [
            KashiColumn(key: 'name', header: 'نام', value: (r) => r['name'], sortable: true),
            KashiColumn(key: 'amount', header: 'مبلغ', value: (r) => r['amount'], numeric: true),
          ],
        ),
      )));
      final t = tester.getRect(find.byType(KashiDataTable<Map<String, Object>>));
      expect(tester.getRect(find.text('سفارش‌ها')).top - t.top, moreOrLessEquals(21, epsilon: 0.5)); // web 21
      expect(tester.getRect(find.text('۳ سفارش')).top - t.top, moreOrLessEquals(54.75, epsilon: 1)); // web 54.75
      final box = tester.getRect(find.byType(KashiCheckbox).at(1));
      expect(t.right - box.right, 25); // web 25: 1 + 24, the check column has no end padding
      expect(find.text('۱۲۰٬۰۰۰'), findsOneWidget);
      // web 253.36: caption 94.25, then rows that grow around the checkbox sitting on the text baseline
      // Chrome puts the baseline by the font's hhea metrics and Flutter by its OS/2 typo metrics, so a checkbox
      // standing on the baseline lifts a row ~0.4px less here; with the rounded caption lines that is ~2.4 in all.
      expect(t.height, moreOrLessEquals(253.36, epsilon: 2.5));
      expect(tester.getCenter(find.text('سارا')).dy - t.top, moreOrLessEquals(173.55, epsilon: 1.5)); // web 173.55
      expect(t.bottom - tester.getCenter(find.text('علی')).dy, moreOrLessEquals(27.1, epsilon: 1)); // web 27.1
    });

    testWidgets('pagination: 40px pages 2px apart, sm buttons 36 tall', (tester) async {
      await tester.pumpWidget(app(SizedBox(width: 600, child: KashiPagination(page: 5, total: 10, onChanged: (_) {}))));
      final cur = tester.getRect(find.ancestor(of: find.text('۵'), matching: find.byType(AnimatedContainer)).first);
      expect(cur.size, const Size(40, 40)); // web 40 × 40
      final four = tester.getRect(find.ancestor(of: find.text('۴'), matching: find.byType(AnimatedContainer)).first);
      expect(four.left - cur.right, 2); // web 2
      expect(tester.getSize(find.ancestor(of: find.text('قبلی'), matching: find.byType(KashiButton))).height, 36); // web 36
      expect(find.text('…'), findsNWidgets(2));
    });
  });
}
