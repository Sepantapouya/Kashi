// The same numbers as the web, measured on the rendered widgets: every size here comes from
// @kashi-ui/tokens (tokens.g.dart), and the CSS reads the same --k-control-* variables.
import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';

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
}
