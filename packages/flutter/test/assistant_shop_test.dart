// The assistant, shop, flow and workspace widgets: what they do on touch, on the keyboard and for a screen reader.
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:kashi/kashi.dart';

Widget app(Widget child, {bool en = false, bool still = false}) => MaterialApp(
      theme: KashiTheme.light(),
      locale: Locale(en ? 'en' : 'fa'),
      supportedLocales: const [Locale('fa'), Locale('en')],
      localizationsDelegates: GlobalMaterialLocalizations.delegates,
      builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(disableAnimations: still), child: w!),
      home: Scaffold(body: SingleChildScrollView(padding: const EdgeInsets.all(16), child: child)),
    );

void main() {
  group('assistant', () {
    testWidgets('composer sends trimmed text with Enter, keeps a new line for Shift+Enter, and stops', (t) async {
      final sent = <String>[];
      var stopped = 0;
      await t.pumpWidget(app(KashiChatComposer(onSend: sent.add, suggestions: const ['وضعیت سفارش'])));
      await t.tap(find.text('وضعیت سفارش'));
      expect(sent, ['وضعیت سفارش']);
      await t.enterText(find.byType(TextField), '   ');
      await t.pump();
      await t.sendKeyEvent(LogicalKeyboardKey.enter);
      expect(sent.length, 1);
      await t.enterText(find.byType(TextField), ' سلام ');
      await t.pump();
      expect(find.text('وضعیت سفارش'), findsNothing);
      await t.sendKeyDownEvent(LogicalKeyboardKey.shiftLeft);
      await t.sendKeyEvent(LogicalKeyboardKey.enter);
      await t.sendKeyUpEvent(LogicalKeyboardKey.shiftLeft);
      expect(sent.length, 1);
      await t.sendKeyEvent(LogicalKeyboardKey.enter);
      expect(sent.last, 'سلام');
      await t.pumpWidget(app(KashiChatComposer(onSend: sent.add, streaming: true, onStop: () => stopped++)));
      await t.tap(find.bySemanticsLabel('توقف پاسخ'));
      expect(stopped, 1);
    });

    testWidgets('composer does not send past maxLength', (t) async {
      final sent = <String>[];
      await t.pumpWidget(app(KashiChatComposer(onSend: sent.add, maxLength: 5)));
      await t.enterText(find.byType(TextField), '123456');
      await t.pump();
      expect(find.text('۶/۵'), findsOneWidget);
      await t.tap(find.bySemanticsLabel('ارسال'));
      expect(sent, isEmpty);
    });

    testWidgets('an English message reads left to right', (t) async {
      await t.pumpWidget(app(const KashiChatMessage(text: 'Your order ships tomorrow.')));
      expect(t.widget<Text>(find.text('Your order ships tomorrow.')).textDirection, TextDirection.ltr);
      await t.pumpWidget(app(const KashiChatMessage(text: '۱۲ سفارش')));
      expect(t.widget<Text>(find.text('۱۲ سفارش')).textDirection, TextDirection.rtl);
    });

    testWidgets('copying a message', (t) async {
      String? copied;
      t.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, (c) async {
        if (c.method == 'Clipboard.setData') copied = (c.arguments as Map)['text'] as String;
        return null;
      });
      await t.pumpWidget(app(const KashiChatMessage(text: 'سلام', copyable: true)));
      await t.tap(find.bySemanticsLabel('کپی'));
      await t.pump();
      expect(copied, 'سلام');
      expect(find.bySemanticsLabel('کپی شد'), findsOneWidget);
      await t.pump(const Duration(seconds: 3));
      expect(find.bySemanticsLabel('کپی'), findsOneWidget);
    });

    testWidgets('the typing indicator is a star by default and stands still with reduced motion', (t) async {
      expect(const KashiTypingIndicator().variant, KashiTypingVariant.star);
      for (final v in KashiTypingVariant.values) {
        await t.pumpWidget(app(KashiTypingIndicator(variant: v, name: 'سارا'), still: true));
        await t.pumpAndSettle(); // would time out with a running animation
        expect(find.bySemanticsLabel('سارا در حال نوشتن است'), findsOneWidget);
      }
    });

    testWidgets('streaming text breaks only at spaces, and a screen reader gets it whole', (t) async {
      var done = 0;
      const text = 'سفارش شما فردا می‌رسد';
      await t.pumpWidget(app(KashiStreamingText(text, onDone: () => done++)));
      for (var i = 0; i < 12; i++) {
        final shown = (t.widget<Text>(find.byWidgetPredicate((w) => w is Text && w.semanticsLabel == text)).textSpan! as TextSpan).children!.first as TextSpan;
        expect(text.split(' '), containsAll(shown.text!.split(' ').where((w) => w.isNotEmpty)));
        await t.pump(const Duration(milliseconds: 45));
      }
      await t.pump();
      expect(done, 1);
    });

    testWidgets('reasoning is open while thinking and folds itself, unless the user opened it', (t) async {
      Widget r(bool thinking) => app(KashiReasoning(thinking: thinking, seconds: 12, steps: const [KashiReasoningStep('خواندن سفارش')]), still: true);
      await t.pumpWidget(r(true));
      expect(find.text('خواندن سفارش'), findsOneWidget);
      await t.pumpWidget(r(false));
      await t.pump();
      expect(find.text('خواندن سفارش'), findsNothing);
      await t.tap(find.text('۱۲ ثانیه فکر کرد'));
      await t.pump();
      expect(find.text('خواندن سفارش'), findsOneWidget);
    });

    testWidgets('a failed tool shows why without being opened, and retries', (t) async {
      var again = 0;
      await t.pumpWidget(app(KashiToolCall(name: 'پیامک', status: KashiStepStatus.error, error: 'سرویس پاسخ نداد.', input: const {'id': 1}, onRetry: () => again++)));
      expect(find.text('سرویس پاسخ نداد.'), findsOneWidget);
      expect(find.text('ورودی'), findsNothing);
      await t.tap(find.text('تلاش دوباره'));
      expect(again, 1);
      await t.tap(find.text('پیامک'));
      await t.pump();
      expect(find.text('{\n  "id": 1\n}'), findsOneWidget);
    });

    testWidgets('approval waits for the answer, and asks again when it fails', (t) async {
      final gate = Completer<void>();
      final got = <bool>[];
      await t.pumpWidget(app(KashiApprovalCard(title: 'ارسال', rememberable: true, onApprove: (r) {
        got.add(r);
        return gate.future;
      })));
      await t.tap(find.text('برای این گفتگو دیگر نپرس'));
      await t.pump();
      await t.tap(find.text('اجازه می‌دهم'));
      await t.pump();
      await t.tap(find.text('اجازه می‌دهم'), warnIfMissed: false);
      expect(got, [true]);
      expect(find.text('اجازه دادید'), findsNothing);
      gate.completeError('offline');
      await t.pump();
      await t.pump();
      expect(find.text('انجام نشد؛ دوباره امتحان کنید.'), findsOneWidget);
      expect(find.text('اجازه می‌دهم'), findsOneWidget);
    });

    testWidgets('a dangerous action is never remembered', (t) async {
      final got = <bool>[];
      await t.pumpWidget(app(KashiApprovalCard(title: 'حذف', danger: true, rememberable: true, onApprove: got.add)));
      expect(find.byType(KashiCheckbox), findsNothing);
      await t.tap(find.text('اجازه می‌دهم'));
      await t.pumpAndSettle();
      expect(got, [false]);
      expect(find.text('اجازه دادید'), findsOneWidget);
    });

    testWidgets('sources open only http addresses, and never hide a single one', (t) async {
      final opened = <String>[];
      await t.pumpWidget(app(KashiSources(max: 2, onOpen: (x) => opened.add(x.title), items: const [KashiSource('خوب', url: 'https://www.kashi.ir/a'), KashiSource('بد', url: 'javascript:alert(1)'), KashiSource('سوم')])));
      expect(find.text('سوم'), findsOneWidget);
      expect(find.text('kashi.ir'), findsOneWidget);
      await t.tap(find.text('خوب'));
      await t.tap(find.text('بد'));
      expect(opened, ['خوب']);
      await t.pumpWidget(app(KashiSources(max: 1, items: const [KashiSource('یک'), KashiSource('دو'), KashiSource('سه')])));
      expect(find.text('سه'), findsNothing);
      await t.tap(find.text('۲ منبع دیگر'));
      await t.pump();
      expect(find.text('سه'), findsOneWidget);
    });

    testWidgets('feedback asks for a reason after a thumbs down, and a second tap takes the vote back', (t) async {
      final votes = <bool?>[];
      List<String>? reasons;
      await t.pumpWidget(app(KashiMessageFeedback(onChanged: votes.add, onSubmit: (r) => reasons = r)));
      await t.tap(find.bySemanticsLabel('پاسخ خوب بود'));
      await t.pump();
      expect(find.text('ممنون از بازخوردتان.'), findsOneWidget);
      await t.tap(find.bySemanticsLabel('پاسخ خوب بود'));
      await t.pump();
      expect(votes, [true, null]);
      await t.tap(find.bySemanticsLabel('پاسخ خوب نبود'));
      await t.pump();
      await t.tap(find.text('ناقص بود'));
      await t.pump();
      await t.tap(find.text('ارسال'));
      await t.pumpAndSettle();
      expect(reasons, ['ناقص بود']);
      expect(find.text('ممنون از بازخوردتان.'), findsOneWidget);
    });
  });

  group('flow', () {
    testWidgets('chips toggle, or keep one with single', (t) async {
      List<int>? out;
      await t.pumpWidget(app(KashiChipGroup<int>(options: const [(1, 'یک'), (2, 'دو')], values: const [1], onChanged: (v) => out = v)));
      await t.tap(find.text('دو'));
      expect(out, [1, 2]);
      await t.tap(find.text('یک'));
      expect(out, isEmpty);
      await t.pumpWidget(app(KashiChipGroup<int>(single: true, options: const [(1, 'یک'), (2, 'دو')], values: const [1], onChanged: (v) => out = v)));
      await t.tap(find.text('دو'));
      expect(out, [2]);
    });

    testWidgets('breadcrumb folds the middle and opens it', (t) async {
      await t.pumpWidget(app(KashiBreadcrumb(items: [for (final x in ['خانه', 'الف', 'ب', 'ج', 'اینجا']) KashiCrumb(x, onTap: () {})])));
      expect(find.text('الف'), findsNothing);
      await t.tap(find.bySemanticsLabel('نمایش مسیر کامل'));
      await t.pump();
      expect(find.text('الف'), findsOneWidget);
    });

    testWidgets('stepper goes back to finished steps only', (t) async {
      final to = <int>[];
      for (final v in [false, true]) {
        await t.pumpWidget(app(KashiStepper(key: ValueKey(v), vertical: v, current: 1, onStepTap: to.add, steps: const [KashiStep('سبد'), KashiStep('نشانی', error: true), KashiStep('پرداخت')])));
        await t.tap(find.text('سبد'));
        await t.tap(find.text('پرداخت'), warnIfMissed: false);
        expect(find.bySemanticsLabel('نشانی، خطا دارد'), findsOneWidget);
      }
      expect(to, [0, 0]);
    });

    testWidgets('meter names its state', (t) async {
      for (final (v, state) in [(10.0, 'عادی'), (85.0, 'هشدار'), (99.0, 'بحرانی')]) {
        await t.pumpWidget(app(KashiMeter(label: 'فضا', value: v)));
        expect(t.getSemantics(find.bySemanticsLabel('فضا')).value, endsWith(state));
      }
    });

    test('password score', () {
      expect(kashiPasswordScore(''), 0);
      expect(kashiPasswordScore('12345678'), 1);
      expect(kashiPasswordScore('۱۲۳۴۵۶۷۸'), 1);
      expect(kashiPasswordScore('aaaaaaaaaaaaaaaa'), 1);
      expect(kashiPasswordScore('Kashi123'), 3);
      expect(kashiPasswordScore('Kashi!Tile2026x'), 4);
    });

    testWidgets('tag input: Enter and «،» add, duplicates do not, Backspace removes', (t) async {
      var tags = <String>[];
      await t.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiTagInput(values: tags, onChanged: (v) => set(() => tags = v)))));
      await t.enterText(find.byType(TextField), 'کتاب، رمان،');
      await t.pump();
      expect(tags, ['کتاب', 'رمان']);
      await t.enterText(find.byType(TextField), 'كتاب');
      await t.testTextInput.receiveAction(TextInputAction.done);
      await t.pump();
      expect(tags.length, 2);
      expect(find.text('این مورد قبلاً اضافه شده است.'), findsOneWidget);
      await t.enterText(find.byType(TextField), '');
      await t.sendKeyEvent(LogicalKeyboardKey.backspace);
      await t.pump();
      expect(tags, ['کتاب']);
      await t.tap(find.bySemanticsLabel('حذف کتاب'));
      await t.pump();
      expect(tags, isEmpty);
    });

    testWidgets('tree: ← opens a branch in RTL and → closes it', (t) async {
      await t.pumpWidget(app(const KashiTreeView(nodes: [KashiTreeNode('a', 'پوشه', children: [KashiTreeNode('b', 'پرونده')])])));
      await t.sendKeyEvent(LogicalKeyboardKey.tab);
      await t.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await t.pump();
      expect(find.text('پرونده'), findsOneWidget);
      await t.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      await t.pump();
      expect(find.text('پرونده'), findsNothing);
    });

    testWidgets('tree with check boxes: a branch ticks its enabled leaves, half ticked in between', (t) async {
      var checked = <String>{'c'};
      const nodes = [KashiTreeNode('a', 'پوشه', children: [KashiTreeNode('b', 'یک'), KashiTreeNode('c', 'دو'), KashiTreeNode('d', 'سه', disabled: true)])];
      await t.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiTreeView(nodes: nodes, initiallyExpanded: const {'a'}, checked: checked, onCheckedChanged: (v) => set(() => checked = v)))));
      expect(t.getSemantics(find.bySemanticsLabel('پوشه')), isSemantics(isCheckStateMixed: true));
      await t.tap(find.text('پوشه'));
      await t.pump();
      expect(checked, {'b', 'c'});
      await t.tap(find.text('سه'));
      await t.pump();
      expect(checked, {'b', 'c'}, reason: 'disabled');
      await t.tap(find.text('پوشه'));
      await t.pump();
      expect(checked, isEmpty);
      expect(find.text('یک'), findsOneWidget, reason: 'a tap on the row does not close the branch');
    });

    testWidgets('tree loads a branch once, and closes it when that fails', (t) async {
      var asked = 0;
      await t.pumpWidget(app(KashiTreeView(
        nodes: const [KashiTreeNode('a', 'پوشه'), KashiTreeNode('x', 'خراب'), KashiTreeNode('f', 'پرونده', isLeaf: true)],
        loadChildren: (n) async {
          asked++;
          if (n.id == 'x') throw Exception('offline');
          return const [KashiTreeNode('b', 'فرزند', isLeaf: true)];
        },
      )));
      await t.tap(find.text('پوشه'));
      await t.pumpAndSettle();
      expect(find.text('فرزند'), findsOneWidget);
      await t.tap(find.text('پوشه'));
      await t.pump();
      await t.tap(find.text('پوشه'));
      await t.pump();
      expect(asked, 1);
      await t.tap(find.text('خراب'));
      await t.pumpAndSettle();
      await t.tap(find.text('خراب'));
      await t.pumpAndSettle();
      expect(asked, 3, reason: 'a failed branch asks again');
      await t.tap(find.text('پرونده'));
      await t.pump();
      expect(asked, 3);
    });

    testWidgets('badge counter, nameless avatar, disabled card, many segments', (t) async {
      var taps = 0;
      var on = <int>{};
      await t.pumpWidget(app(StatefulBuilder(
        builder: (_, set) => Column(children: [
          const KashiBadge('پیام', count: 120),
          const KashiBadge('', count: 7),
          const KashiAvatar(status: KashiAvatarStatus.online),
          KashiCard(title: 'پلن', disabled: true, onTap: () => taps++, child: KashiButton(label: 'انتخاب', onPressed: () => taps++)),
          KashiMultiSegmentedControl<int>(values: on, onChanged: (v) => set(() => on = v), options: const [KashiSegment(1, 'یک'), KashiSegment(2, 'دو'), KashiSegment(3, 'سه', disabled: true)]),
        ]),
      )));
      expect(find.text('۹۹+'), findsOneWidget);
      expect(find.text('۷'), findsOneWidget);
      expect(find.bySemanticsLabel('کاربر، آنلاین'), findsOneWidget);
      await t.tap(find.text('انتخاب'), warnIfMissed: false);
      expect(taps, 0);
      for (final x in ['دو', 'یک', 'سه']) {
        await t.tap(find.text(x));
        await t.pump();
      }
      expect(on.toList(), [1, 2], reason: 'in the order of the options');
      await t.tap(find.text('دو'));
      await t.pump();
      expect(on, {1});
    });

    testWidgets('popover: open from the start, its own offset, modal hides the page', (t) async {
      final handle = t.ensureSemantics();
      Widget pop(bool modal) => app(KashiPopover(key: ValueKey(modal), initiallyOpen: true, offset: 20, modal: modal, title: 'فیلتر', builder: (_, toggle, __) => KashiButton(label: 'باز کن', onPressed: toggle)));
      await t.pumpWidget(pop(false));
      await t.pumpAndSettle();
      expect(find.text('فیلتر'), findsOneWidget);
      expect(find.semantics.byLabel('باز کن'), findsOne);
      await t.pumpWidget(pop(true));
      await t.pumpAndSettle();
      expect(find.semantics.byLabel('باز کن'), findsNothing);
      await t.sendKeyEvent(LogicalKeyboardKey.escape);
      await t.pumpAndSettle();
      expect(find.text('فیلتر'), findsNothing);
      handle.dispose();
    });

    testWidgets('carousel arrows stop at both ends', (t) async {
      final at = <int>[];
      await t.pumpWidget(app(KashiCarousel(height: 80, onChanged: at.add, children: const [Text('۱'), Text('۲')]), still: true));
      await t.tap(find.bySemanticsLabel('قبلی'));
      await t.tap(find.bySemanticsLabel('بعدی'));
      await t.pumpAndSettle();
      await t.tap(find.bySemanticsLabel('بعدی'));
      expect(at, [1]);
    });

    testWidgets('inline edit saves, keeps the text when saving fails, and Esc cancels', (t) async {
      final saved = <String>[];
      var fail = true;
      await t.pumpWidget(app(KashiInlineEdit(value: 'قدیم', onSave: (v) async {
        if (fail) throw 'offline';
        saved.add(v);
      })));
      await t.tap(find.text('قدیم'));
      await t.pump();
      await t.enterText(find.byType(TextField), 'تازه');
      await t.testTextInput.receiveAction(TextInputAction.done);
      await t.pumpAndSettle();
      expect(find.text('انجام نشد؛ دوباره امتحان کنید.'), findsOneWidget);
      expect(find.text('تازه'), findsOneWidget);
      fail = false;
      await t.tap(find.bySemanticsLabel('ذخیره'));
      await t.pumpAndSettle();
      expect(saved, ['تازه']);
      await t.tap(find.text('قدیم'));
      await t.pump();
      await t.sendKeyEvent(LogicalKeyboardKey.escape);
      await t.pump();
      expect(find.byType(TextField), findsNothing);
    });
  });

  group('shop', () {
    test('discounts never promise more than they are', () {
      expect(KashiPrice.percentOff(180000, 240000), 25);
      expect(KashiPrice.percentOff(100, 299), 66);
      expect(KashiPrice.percentOff(999, 1000), null);
      expect(KashiPrice.percentOff(200, 100), null);
      expect(KashiPrice.percentOff(double.nan, 100), null);
    });

    testWidgets('price reads as one text with the old price', (t) async {
      await t.pumpWidget(app(const KashiPrice(180000, oldAmount: 240000)));
      expect(find.bySemanticsLabel('قیمت قبلی ۲۴۰٬۰۰۰ تومان، ۱۸۰٬۰۰۰ تومان'), findsOneWidget);
    });

    testWidgets('rating: tap, second tap clears, arrow keys follow the reading direction', (t) async {
      final out = <int>[];
      await t.pumpWidget(app(KashiRating(value: 3, clearable: true, onChanged: out.add)));
      final r = t.getRect(find.byType(CustomPaint).last);
      expect(r.width, 24);
      final stars = find.descendant(of: find.byType(KashiRating), matching: find.byType(GestureDetector));
      await t.tap(stars.at(4));
      await t.tap(stars.at(2));
      expect(out, [5, 0]);
      await t.sendKeyEvent(LogicalKeyboardKey.tab);
      await t.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await t.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      expect(out, [5, 0, 4, 2]);
    });

    testWidgets('product: card, heart and cart button work on their own; a failed add says so', (t) async {
      final log = <String>[];
      await t.pumpWidget(app(SizedBox(width: 240, child: KashiProductCard(title: 'بوف کور', price: 180000, stock: 3, onTap: () => log.add('open'), favorite: false, onFavorite: (v) => log.add('heart $v'), onAdd: () async => throw 'x'))));
      expect(find.text('فقط ۳ عدد مانده'), findsOneWidget);
      await t.tap(find.text('بوف کور'));
      await t.tap(find.bySemanticsLabel('افزودن به علاقه‌مندی‌ها، بوف کور'));
      await t.tap(find.text('افزودن به سبد'));
      await t.pumpAndSettle();
      expect(log, ['open', 'heart true']);
      expect(find.text('انجام نشد؛ دوباره امتحان کنید.'), findsOneWidget);
      await t.pumpWidget(app(KashiProductCard(title: 'بوف کور', price: 1, stock: 0, onAdd: () {})));
      expect(find.text('ناموجود'), findsOneWidget);
      expect(find.text('افزودن به سبد'), findsNothing);
    });

    testWidgets('plan: free, contact us, and the current plan cannot be bought again', (t) async {
      var bought = 0;
      await t.pumpWidget(app(KashiPricingCard(name: 'پایه', price: 0, current: true, onSelect: () => bought++)));
      expect(find.text('رایگان'), findsOneWidget);
      await t.tap(find.text('پلن فعلی شما'));
      expect(bought, 0);
      await t.pumpWidget(app(const KashiPricingCard(name: 'سازمانی', price: null)));
      expect(find.text('تماس بگیرید'), findsOneWidget);
    });

    testWidgets('countdown ends once, and never shows zero early', (t) async {
      var now = DateTime(2026, 1, 1), done = 0;
      await t.pumpWidget(app(KashiCountdown(compact: true, until: DateTime(2026, 1, 1, 0, 0, 2), now: () => now, onDone: () => done++)));
      expect(find.text('۰۰:۰۰:۰۲'), findsOneWidget);
      now = now.add(const Duration(milliseconds: 1600));
      await t.pump(const Duration(seconds: 1));
      expect(find.text('۰۰:۰۰:۰۱'), findsOneWidget);
      now = now.add(const Duration(seconds: 1));
      await t.pump(const Duration(seconds: 1));
      await t.pump(const Duration(seconds: 1));
      expect(done, 1);
      await t.pumpWidget(const SizedBox());
    });

    testWidgets('bank card shows the IBAN under the number', (t) async {
      await t.pumpWidget(app(const KashiBankCard(number: '6037991234567890', iban: 'IR270170000000100324200001')));
      final iban = find.text('IR۲۷ ۰۱۷۰ ۰۰۰۰ ۰۰۱۰ ۰۳۲۴ ۲۰۰۰ ۰۱');
      expect(iban, findsOneWidget);
      expect(t.getTopLeft(iban).dy, greaterThanOrEqualTo(t.getBottomLeft(find.text('۶۰۳۷ ۹۹•• •••• ۷۸۹۰')).dy));
      expect(find.bySemanticsLabel(RegExp('شمارهٔ شبا IR۲۷ ۰۱۷۰ ۰۰۰۰ ۰۰۱۰ ۰۳۲۴ ۲۰۰۰ ۰۱')), findsOneWidget);
      await t.pumpWidget(app(const KashiBankCard(number: '6037991234567890')));
      expect(find.textContaining('IR'), findsNothing);
      expect(t.takeException(), isNull);
    });

    for (final v in KashiBankCardVariant.values) {
      testWidgets('bank card ${v.name}: every text is inside the card, in both directions', (t) async {
        for (final en in [false, true]) {
          for (final width in [200.0, 336.0]) {
            await t.pumpWidget(app(Align(child: SizedBox(width: width, child: KashiBankCard(variant: v, number: '6037991234567890', iban: 'IR270170000000100324200001', holder: 'سپنتا پویا', expiry: '08/05', logo: const FlutterLogo()))), en: en));
            await t.pumpAndSettle();
            expect(t.takeException(), isNull);
            final card = t.getRect(find.byType(AspectRatio).first);
            expect(card.width / card.height, closeTo(v == KashiBankCardVariant.vertical ? 54 / 85.6 : 85.6 / 54, 0.01));
            for (final text in find.descendant(of: find.byType(KashiBankCard), matching: find.byType(RichText)).evaluate()) {
              final r = t.getRect(find.byWidget(text.widget));
              expect(card.inflate(0.5).contains(r.topLeft) && card.inflate(0.5).contains(r.bottomRight), isTrue, reason: '${(text.widget as RichText).text.toPlainText()} at $r, card $card');
            }
            final iban = t.getRect(find.textContaining('IR')), bottom = t.getRect(find.text('سپنتا پویا'));
            expect(iban.bottom, lessThanOrEqualTo(bottom.top + 0.5));
          }
        }
      });
    }

    testWidgets('bank card and receipt hide the middle digits', (t) async {
      expect(KashiBankCard.mask('۶۰۳۷۹۹۱۲۳۴۵۶۷۸۹۰'), '6037 99•• •••• 7890');
      await t.pumpWidget(app(KashiPaymentReceipt(status: KashiReceiptStatus.success, amount: 1250000, cardNumber: '6037991234567890', trackingCode: '982134', date: DateTime(2026, 12, 24, 9, 5))));
      expect(find.text('۶۰۳۷ ۹۹•• •••• ۷۸۹۰'), findsOneWidget);
      expect(find.text('یک میلیون و دویست و پنجاه هزار تومان'), findsOneWidget);
      expect(find.text('۳ دی ۱۴۰۵، ۰۹:۰۵'), findsOneWidget);
      // a value that reads left to right still sits at the far side
      expect(t.getTopLeft(find.text('۶۰۳۷ ۹۹•• •••• ۷۸۹۰')).dx, lessThan(400));
      expect(t.getSemantics(find.bySemanticsLabel('کپی کد پیگیری')), isNotNull);
    });
  });

  group('workspace', () {
    const cities = [KashiOption(1, 'تهران'), KashiOption(2, 'شیراز'), KashiOption(3, 'یزد')];
    testWidgets('combobox: search with Arabic letters, keyboard, and half typed text goes back', (t) async {
      int? v;
      await t.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiCombobox<int>(label: 'شهر', value: v, options: cities, onChanged: (x) => set(() => v = x)))));
      await t.tap(find.byType(TextField));
      await t.pump();
      await t.pump();
      expect(find.text('یزد'), findsOneWidget);
      await t.enterText(find.byType(TextField), 'شيراز');
      await t.pump();
      expect(find.text('یزد'), findsNothing);
      await t.sendKeyEvent(LogicalKeyboardKey.enter);
      await t.pump();
      expect(v, 2);
      await t.enterText(find.byType(TextField), 'یز');
      await t.pump();
      await t.sendKeyEvent(LogicalKeyboardKey.escape);
      await t.pump();
      expect(v, 2);
      expect(t.widget<TextField>(find.byType(TextField)).controller!.text, 'شیراز');
      await t.tap(find.bySemanticsLabel('پاک کردن'));
      await t.pump();
      expect(v, null);
    });

    testWidgets('combobox: choosing by touch, and several', (t) async {
      var v = <int>[];
      await t.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiCombobox<int>.multiple(values: v, options: cities, onChanged: (x) => set(() => v = x)))));
      await t.tap(find.byType(TextField));
      await t.pump();
      await t.pump();
      await t.tap(find.text('تهران'));
      await t.pump();
      await t.tap(find.text('یزد'));
      await t.pump();
      expect(v, [1, 3]);
      await t.sendKeyEvent(LogicalKeyboardKey.backspace);
      await t.pump();
      expect(v, [1]);
    });

    test('provinces', () {
      expect(iranProvinces.length, 31);
      expect(iranProvinces.every((p) => p.cities.contains(p.capital)), isTrue, reason: iranProvinces.where((p) => !p.cities.contains(p.capital)).map((p) => p.name).join(', '));
    });

    testWidgets('a new province empties the city', (t) async {
      (String?, String?)? out;
      await t.pumpWidget(app(KashiProvinceField(province: 'فارس', city: 'شیراز', onChanged: (p, c) => out = (p, c))));
      await t.enterText(find.byType(TextField).first, 'یزد');
      await t.pump();
      await t.sendKeyEvent(LogicalKeyboardKey.enter);
      expect(out, ('یزد', null));
    });

    testWidgets('month picker keeps inside min and max', (t) async {
      final out = <JalaliMonth>[];
      await t.pumpWidget(app(JalaliMonthPicker(value: (year: 1405, month: 8), max: (year: 1405, month: 9), onChanged: out.add, today: DateTime(2026, 12, 24))));
      await t.tap(find.text('آذر'));
      await t.tap(find.text('دی'));
      await t.tap(find.bySemanticsLabel('سال بعد'));
      await t.pump();
      expect(out, [(year: 1405, month: 9)]);
      expect(find.text('۱۴۰۵'), findsOneWidget);
    });

    testWidgets('chart gives every value as text, and the touched one on screen', (t) async {
      await t.pumpWidget(app(const KashiChart(title: 'فروش', labels: ['دی', 'بهمن'], series: [KashiSeries('فروش', [1200, 1800])])));
      expect(t.getSemantics(find.bySemanticsLabel('فروش')).value, 'دی: ۱٬۲۰۰\nبهمن: ۱٬۸۰۰');
      final box = t.getRect(find.byType(KashiChart));
      await t.tapAt(Offset(box.left + 30, box.center.dy)); // the left of an RTL chart is the last month
      await t.pump();
      expect(find.text('بهمن: ۱٬۸۰۰'), findsOneWidget);
    });

    testWidgets('chart keeps the minus sign beside its number, and round steps', (t) async {
      await t.pumpWidget(app(const KashiChart(labels: ['دی', 'بهمن'], series: [KashiSeries('سود', [-400, 3000])])));
      for (final x in ['\u2066-۱٬۰۰۰\u2069', '۰', '۱٬۰۰۰', '۲٬۰۰۰', '۳٬۰۰۰']) {
        expect(find.text(x), findsOneWidget);
      }
    });

    testWidgets('signature: draw, undo, clear', (t) async {
      final counts = <int>[];
      await t.pumpWidget(app(KashiSignaturePad(onChanged: (s) => counts.add(s.length))));
      final c = t.getCenter(find.text('اینجا امضا کنید'));
      await t.dragFrom(c, const Offset(60, 10));
      await t.dragFrom(c, const Offset(-60, 10));
      await t.pump();
      expect(find.text('اینجا امضا کنید'), findsNothing);
      await t.tap(find.bySemanticsLabel('برگرداندن'));
      await t.pump();
      await t.tap(find.bySemanticsLabel('پاک کردن'));
      expect(counts, [1, 2, 1, 0]);
    });

    testWidgets('sortable list moves with buttons', (t) async {
      var l = ['یک', 'دو', 'سه'];
      await t.pumpWidget(app(StatefulBuilder(builder: (_, set) => KashiSortableList<String>(items: l, idOf: (x) => x, labelOf: (x) => x, onReorder: (v) => set(() => l = v)))));
      await t.tap(find.bySemanticsLabel('پایین‌تر ببر، یک'));
      await t.pump();
      expect(l, ['دو', 'یک', 'سه']);
      await t.tap(find.bySemanticsLabel('بالاتر ببر، سه'));
      await t.pump();
      expect(l, ['دو', 'سه', 'یک']);
    });

    testWidgets('infinite list asks once per page, and not after an error', (t) async {
      var asked = 0;
      Widget list({bool loading = false, bool error = false}) => MaterialApp(theme: KashiTheme.light(), locale: const Locale('fa'), supportedLocales: const [Locale('fa')], localizationsDelegates: GlobalMaterialLocalizations.delegates, home: Scaffold(body: KashiInfiniteList(itemCount: 30, itemBuilder: (_, i) => SizedBox(height: 60, child: Text('$i')), hasMore: true, loading: loading, error: error, onLoadMore: () => asked++)));
      await t.pumpWidget(list());
      await t.pump();
      expect(asked, 0);
      await t.drag(find.byType(ListView), const Offset(0, -1100));
      await t.pump();
      expect(asked, greaterThan(0));
      asked = 0;
      await t.pumpWidget(list(loading: true));
      await t.drag(find.byType(ListView), const Offset(0, -900));
      await t.pump();
      expect(asked, 0);
      await t.pumpWidget(list(error: true));
      await t.pump();
      expect(asked, 0);
      await t.ensureVisible(find.text('تلاش دوباره'));
      await t.pump();
      await t.tap(find.text('تلاش دوباره'));
      expect(asked, 1);
    });

    testWidgets('context menu opens with a long press', (t) async {
      var did = 0;
      await t.pumpWidget(app(KashiContextMenu(items: [KashiMenuItem('حذف', onSelected: () => did++)], child: const Text('پرونده'))));
      await t.longPress(find.text('پرونده'));
      await t.pumpAndSettle();
      await t.tap(find.text('حذف'));
      expect(did, 1);
    });

    testWidgets('side nav opens the branch of the current page', (t) async {
      await t.pumpWidget(MaterialApp(theme: KashiTheme.light(), home: Scaffold(body: Row(children: [KashiSideNav(sections: [(null, [KashiNavItem('Settings', items: [KashiNavItem('Users', current: true, onTap: () {})]), const KashiNavItem('Reports', items: [KashiNavItem('Sales')])])])]))));
      expect(find.text('Users'), findsOneWidget);
      expect(find.text('Sales'), findsNothing);
      await t.tap(find.text('Settings'));
      await t.pump();
      expect(find.text('Users'), findsNothing);
    });

    testWidgets('navbar folds into a menu on a phone', (t) async {
      t.view.physicalSize = const Size(390, 800);
      t.view.devicePixelRatio = 1;
      addTearDown(t.view.reset);
      var went = 0;
      await t.pumpWidget(MaterialApp(theme: KashiTheme.light(), home: Scaffold(appBar: KashiNavbar(brand: const Text('Kashi'), links: [KashiNavItem('Shop', onTap: () => went++)]))));
      expect(find.text('Shop'), findsNothing);
      await t.tap(find.bySemanticsLabel('Menu'));
      await t.pumpAndSettle();
      await t.tap(find.text('Shop'));
      expect(went, 1);
    });

    test('invoice: tax after discounts, rounded once', () {
      final x = kashiInvoiceTotals(const [KashiInvoiceItem('a', quantity: 1, unitPrice: 1000), KashiInvoiceItem('b', quantity: 2.5, unitPrice: 333, discount: 33)], 10);
      expect(x, (subtotal: 1833, discount: 33, vat: 180, payable: 1980));
    });
  });
}
