import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:kashi/kashi.dart';

void main() => runApp(const KashiExample());

class KashiExample extends StatefulWidget {
  const KashiExample({super.key});
  @override
  State<KashiExample> createState() => _KashiExampleState();
}

class _KashiExampleState extends State<KashiExample> {
  var _mode = ThemeMode.light;
  var _en = false;
  var _tab = 0;

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Kashi for Flutter',
        debugShowCheckedModeBanner: false,
        theme: KashiTheme.light(),
        darkTheme: KashiTheme.dark(),
        themeMode: _mode,
        locale: Locale(_en ? 'en' : 'fa'),
        supportedLocales: const [Locale('fa'), Locale('en')],
        localizationsDelegates: GlobalMaterialLocalizations.delegates,
        builder: (context, child) => KashiToaster(child: child!),
        home: Builder(builder: (context) {
          final k = context.kashi;
          String t(String fa, String en) => _en ? en : fa;
          return Scaffold(
            backgroundColor: k.bgPrimary,
            appBar: AppBar(
              title: Text(t('کاشی برای Flutter', 'Kashi for Flutter')),
              actions: [
                KashiTooltip(message: 'fa / en', child: IconButton(onPressed: () => setState(() => _en = !_en), icon: const Icon(Icons.translate))),
                KashiTooltip(
                  message: t('تم', 'Theme'),
                  child: IconButton(
                    onPressed: () => setState(() => _mode = _mode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light),
                    icon: Icon(_mode == ThemeMode.light ? Icons.dark_mode_outlined : Icons.light_mode_outlined),
                  ),
                ),
              ],
            ),
            body: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 720),
                child: ListView(padding: const EdgeInsets.all(KashiSpace.s5), children: [
                  KashiTabs(
                    overflow: true,
                    index: _tab,
                    onChanged: (i) => setState(() => _tab = i),
                    tabs: [KashiTab(t('فرم‌ها', 'Forms')), KashiTab(t('پنجره‌ها', 'Overlays')), KashiTab(t('نمایش', 'Display')), KashiTab(t('داده', 'Data')), KashiTab(t('گوشی', 'Phone'))],
                    children: [_Forms(en: _en), _Overlays(en: _en), _Display(en: _en), _Data(en: _en), _Phone(en: _en)],
                  ),
                ]),
              ),
            ),
          );
        }),
      );
}

class _Section extends StatelessWidget {
  const _Section(this.title, this.children);
  final String title;
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: KashiSpace.s8),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(title, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: KashiSpace.s4),
          for (final (i, c) in children.indexed) ...[if (i > 0) const SizedBox(height: KashiSpace.s4), c],
        ]),
      );
}

class _Forms extends StatefulWidget {
  const _Forms({required this.en});
  final bool en;
  @override
  State<_Forms> createState() => _FormsState();
}

class _FormsState extends State<_Forms> {
  String? _city = 'tehran';
  bool? _terms = false;
  var _news = true;
  var _ship = 'post';
  num? _qty = 2;
  var _price = (200000, 1800000);
  TimeOfDay? _time = const TimeOfDay(hour: 9, minute: 30);
  JalaliRange? _range;

  @override
  Widget build(BuildContext context) {
    String t(String fa, String en) => widget.en ? en : fa;
    final digits = !widget.en;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      _Section(t('فیلدهای فارسی', 'Persian fields'), [
        const NationalIdField(initialValue: '0013542419'),
        const MobileField(),
        const CardNumberField(initialValue: '6037991234567893'),
        const PriceField(initialValue: 1250000),
      ]),
      _Section(t('انتخاب', 'Choices'), [
        KashiSelect<String>(
          label: t('شهر', 'City'),
          value: _city,
          onChanged: (v) => setState(() => _city = v),
          options: [KashiOption('tehran', t('تهران', 'Tehran')), KashiOption('shiraz', t('شیراز', 'Shiraz')), KashiOption('tabriz', t('تبریز', 'Tabriz')), KashiOption('mashhad', t('مشهد', 'Mashhad'), disabled: true)],
        ),
        KashiCheckbox(value: _terms, onChanged: (v) => setState(() => _terms = v), label: t('قوانین را می‌پذیرم', 'I accept the terms'), description: t('با ثبت سفارش، قوانین فروشگاه را پذیرفته‌اید.', 'Placing an order accepts the store terms.')),
        KashiSwitch(value: _news, onChanged: (v) => setState(() => _news = v), label: t('خبرنامه', 'Newsletter')),
        KashiRadioGroup<String>(
          legend: t('روش ارسال', 'Shipping'),
          value: _ship,
          onChanged: (v) => setState(() => _ship = v),
          layout: KashiRadioLayout.cards,
          options: [KashiRadioOption('post', t('پست', 'Post'), description: t('۳ تا ۵ روز کاری', '3–5 business days')), KashiRadioOption('courier', t('پیک', 'Courier'), description: t('همان روز', 'Same day'))],
        ),
      ]),
      _Section(t('ورودی‌ها', 'Inputs'), [
        KashiTextarea(label: t('توضیحات', 'Notes'), maxLength: 200, placeholder: t('چیزی بنویسید…', 'Write something…')),
        KashiOtp(label: t('کد تأیید', 'Verification code'), length: 6, persianDigits: digits),
        KashiNumberInput(label: t('تعداد', 'Quantity'), value: _qty, min: 1, max: 10, onChanged: (v) => setState(() => _qty = v), persianDigits: digits),
        KashiPriceRange(label: t('بازهٔ قیمت', 'Price range'), min: 0, max: 5000000, step: 50000, values: _price, onChanged: (v) => setState(() => _price = v), unit: t('تومان', 'Toman'), persianDigits: digits),
        KashiTimeField(label: t('ساعت', 'Time'), value: _time, onChanged: (v) => setState(() => _time = v), persianDigits: digits),
        JalaliDateField(label: t('تاریخ تحویل', 'Delivery date'), firstDate: DateTime.now(), persianDigits: digits),
        JalaliDateRangeField(label: t('بازهٔ تاریخ', 'Date range'), value: _range, onChanged: (v) => setState(() => _range = v), persianDigits: digits),
      ]),
    ]);
  }
}

class _Overlays extends StatelessWidget {
  const _Overlays({required this.en});
  final bool en;
  @override
  Widget build(BuildContext context) {
    String t(String fa, String en) => this.en ? en : fa;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      _Section(t('پنجره‌ها', 'Dialogs and sheets'), [
        Wrap(spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: [
          KashiButton(
            label: t('دیالوگ', 'Dialog'),
            onPressed: () => showKashiDialog(context,
                builder: (ctx) => KashiDialog(
                      icon: Icons.mark_email_read_outlined,
                      title: t('ایمیل را تأیید کنید', 'Verify your email'),
                      description: t('پیوند تأیید به ایمیل شما فرستاده شد.', 'We sent a link to your inbox.'),
                      actions: [KashiButton(label: t('بعداً', 'Later'), onPressed: () => Navigator.pop(ctx)), KashiButton(variant: KashiButtonVariant.primary, label: t('باز کردن ایمیل', 'Open email'), onPressed: () => Navigator.pop(ctx))],
                    )),
          ),
          KashiButton(
            variant: KashiButtonVariant.danger,
            label: t('حذف', 'Delete'),
            onPressed: () async {
              final ok = await showKashiConfirm(context, title: t('پروژه حذف شود؟', 'Delete the project?'), description: t('این کار برگشت‌پذیر نیست.', 'This cannot be undone.'), confirmLabel: t('حذف', 'Delete'), danger: true, icon: Icons.delete_outline);
              if (ok && context.mounted) showKashiToast(context, t('پروژه حذف شد', 'Project deleted'), tone: KashiTone.success);
            },
          ),
          KashiButton(label: t('کشو', 'Drawer'), onPressed: () => showKashiDrawer(context, title: t('فیلترها', 'Filters'), builder: (_) => Text(t('محتوای کشو', 'Drawer content')), actions: [KashiButton(variant: KashiButtonVariant.primary, label: t('اعمال', 'Apply'), onPressed: () => Navigator.pop(context))])),
          KashiButton(label: t('برگهٔ پایین', 'Bottom sheet'), onPressed: () => showKashiBottomSheet(context, title: t('اشتراک‌گذاری', 'Share'), builder: (_) => Text(t('محتوای برگه', 'Sheet content')))),
        ]),
      ]),
      _Section(t('اعلان و راهنما', 'Toasts and hints'), [
        Wrap(spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, crossAxisAlignment: WrapCrossAlignment.center, children: [
          for (final tone in [KashiTone.success, KashiTone.error, KashiTone.warning, KashiTone.info])
            KashiButton(label: tone.name, onPressed: () => showKashiToast(context, t('تغییرات ذخیره شد', 'Changes saved'), description: t('همه‌چیز به‌روز است.', 'Everything is up to date.'), tone: tone)),
          KashiTooltip(message: t('کپی پیوند', 'Copy link'), shortcut: '⌘C', child: KashiButton(label: t('راهنما', 'Tooltip'), onPressed: () {})),
          KashiPopover(title: t('درباره', 'About'), content: t('پاپ‌اور غیرمودال است و با Esc بسته می‌شود.', 'A non-modal popover; Esc closes it.'), builder: (context, toggle, open) => KashiButton(label: t('پاپ‌اور', 'Popover'), onPressed: toggle)),
          KashiMenu(
            items: [
              KashiMenuLabel(t('حساب', 'Account')),
              KashiMenuItem(t('ویرایش', 'Edit'), icon: Icons.edit_outlined, shortcut: '⌘E', onSelected: () {}),
              KashiMenuItem(t('اشتراک', 'Share'), icon: Icons.ios_share, onSelected: () {}),
              const KashiMenuDivider(),
              KashiMenuItem(t('حذف', 'Delete'), icon: Icons.delete_outline, danger: true, onSelected: () {}),
            ],
            builder: (context, toggle, open) => KashiButton(label: t('منو', 'Menu'), onPressed: toggle),
          ),
        ]),
      ]),
    ]);
  }
}

class _Display extends StatefulWidget {
  const _Display({required this.en});
  final bool en;
  @override
  State<_Display> createState() => _DisplayState();
}

class _DisplayState extends State<_Display> {
  var _seg = 'week';
  var _pill = 0, _segTab = 1;

  @override
  Widget build(BuildContext context) {
    String t(String fa, String en) => widget.en ? en : fa;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      _Section(t('زبانه‌ها', 'Tabs'), [
        KashiTabs(variant: KashiTabsVariant.pill, index: _pill, onChanged: (i) => setState(() => _pill = i), tabs: [KashiTab(t('همه', 'All'), badge: t('۱۲', '12')), KashiTab(t('خوانده‌نشده', 'Unread')), KashiTab(t('بایگانی', 'Archive'))]),
        KashiTabs(variant: KashiTabsVariant.segmented, index: _segTab, onChanged: (i) => setState(() => _segTab = i), tabs: [KashiTab(t('ماهانه', 'Monthly')), KashiTab(t('سالانه', 'Yearly'))]),
        KashiSegmentedControl<String>(value: _seg, onChanged: (v) => setState(() => _seg = v), options: [KashiSegment('day', t('روز', 'Day')), KashiSegment('week', t('هفته', 'Week')), KashiSegment('month', t('ماه', 'Month'))]),
      ]),
      _Section(t('نشان و آواتار', 'Badges and avatars'), [
        Wrap(spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, children: [
          KashiBadge(t('پیش‌فرض', 'Default')),
          KashiBadge(t('برند', 'Brand'), tone: KashiTone.brand, dot: true),
          KashiBadge(t('موفق', 'Success'), tone: KashiTone.success),
          KashiBadge(t('هشدار', 'Warning'), tone: KashiTone.warning, size: KashiBadgeSize.sm),
          KashiBadge(t('خطا', 'Error'), tone: KashiTone.error, variant: KashiBadgeVariant.solid),
          KashiBadge(t('تهران', 'Tehran'), variant: KashiBadgeVariant.outline, onRemove: () {}),
        ]),
        const Row(children: [
          KashiAvatar(name: 'سارا احمدی', status: KashiAvatarStatus.online),
          SizedBox(width: KashiSpace.s3),
          KashiAvatar(name: 'Ali Rezaei', size: KashiAvatarSize.lg, tone: KashiTone.brand),
          SizedBox(width: KashiSpace.s6),
          KashiAvatarGroup(names: ['سارا احمدی', 'علی رضایی', 'مینا', 'رضا', 'نگار', 'حسین']),
        ]),
      ]),
      _Section(t('پیام‌ها', 'Messages'), [
        KashiAlert(tone: KashiTone.info, title: t('نسخهٔ تازه', 'New version'), description: t('نسخهٔ ۲ کاشی منتشر شد.', 'Kashi 2 is out.'), onClose: () {}),
        KashiAlert(tone: KashiTone.error, tinted: true, title: t('پرداخت ناموفق بود', 'Payment failed'), description: t('موجودی کارت کافی نیست.', 'Insufficient funds.'), actions: [KashiButton(size: KashiButtonSize.sm, label: t('تلاش دوباره', 'Retry'), onPressed: () {})]),
        KashiBanner(tone: KashiTone.brand, title: t('تازه:', 'New:'), text: t('گزارش‌های ماهانه اضافه شد.', 'Monthly reports are here.'), onClose: () {}),
      ]),
      _Section(t('پیشرفت و بارگذاری', 'Progress and loading'), [
        KashiProgress(value: 0.4, label: t('بارگذاری فایل', 'Uploading')),
        const KashiProgress(),
        const Row(children: [KashiProgressRing(value: 0.72), SizedBox(width: KashiSpace.s6), KashiProgressRing(), SizedBox(width: KashiSpace.s6), KashiSpinner()]),
        const KashiSkeleton.text(lines: 3),
        KashiDivider(label: t('یا', 'or')),
      ]),
      _Section(t('حالت خالی و آکاردئون', 'Empty state and accordion'), [
        KashiEmptyState(preset: KashiEmptyPreset.noResults, bordered: true, actions: [KashiButton(label: t('پاک کردن فیلترها', 'Clear filters'), onPressed: () {})]),
        KashiAccordion(single: true, items: [
          KashiAccordionItem(title: t('ارسال چقدر طول می‌کشد؟', 'How long is shipping?'), initiallyExpanded: true, child: Text(t('دو تا سه روز کاری.', 'Two to three business days.'))),
          KashiAccordionItem(title: t('مرجوعی', 'Returns'), description: t('تا ۷ روز', 'Up to 7 days'), icon: Icons.replay, child: Text(t('کالا را تا ۷ روز می‌توانید پس بدهید.', 'You can return items within 7 days.'))),
          KashiAccordionItem(title: t('غیرفعال', 'Disabled'), disabled: true, child: const SizedBox()),
        ]),
      ]),
    ]);
  }
}

class _Data extends StatelessWidget {
  const _Data({required this.en});
  final bool en;
  @override
  Widget build(BuildContext context) {
    String t(String fa, String en) => this.en ? en : fa;
    final names = en ? ['Sara', 'Ali', 'Mina', 'Reza', 'Negar', 'Hossein', 'Parisa', 'Kaveh', 'Laleh', 'Omid', 'Shirin', 'Babak'] : ['سارا', 'علی', 'مینا', 'رضا', 'نگار', 'حسین', 'پریسا', 'کاوه', 'لاله', 'امید', 'شیرین', 'بابک'];
    final rows = [for (final (i, n) in names.indexed) (id: '$i', name: n, city: [t('تهران', 'Tehran'), t('شیراز', 'Shiraz'), t('تبریز', 'Tabriz')][i % 3], amount: 120000 + i * 37500)];
    return _Section(t('جدول داده', 'Data table'), [
      KashiDataTable<({String id, String name, String city, int amount})>(
        caption: t('سفارش‌ها', 'Orders'),
        description: t('۱۲ سفارش در این ماه', '12 orders this month'),
        selectable: true,
        pageSize: 5,
        rows: rows,
        rowId: (r) => r.id,
        columns: [
          KashiColumn(key: 'name', header: t('مشتری', 'Customer'), value: (r) => r.name, sortable: true),
          KashiColumn(key: 'city', header: t('شهر', 'City'), value: (r) => r.city),
          KashiColumn(key: 'amount', header: t('مبلغ (تومان)', 'Amount (Toman)'), value: (r) => r.amount, numeric: true, sortable: true),
        ],
      ),
    ]);
  }
}

class _Phone extends StatefulWidget {
  const _Phone({required this.en});
  final bool en;
  @override
  State<_Phone> createState() => _PhoneState();
}

class _PhoneState extends State<_Phone> {
  var _at = 0;
  DateTime? _date;
  TimeOfDay? _time = const TimeOfDay(hour: 9, minute: 30);
  var _chats = [0, 1, 2];

  @override
  Widget build(BuildContext context) {
    String t(String fa, String en) => widget.en ? en : fa;
    final chats = [(t('عطیه عبائیان', 'Atiyeh Abaeian'), t('فایل را فرستادم', 'Sent the file')), (t('پشتیبانی', 'Support'), t('سفارش رسید', 'Your order arrived')), (t('تیم طراحی', 'Design team'), t('جلسه ساعت ۱۰', 'Meeting at 10'))];
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      _Section(t('نوار پیمایش و دکمهٔ شناور', 'Navigation bar and FAB'), [
        KashiNavigationBar(
          index: _at,
          onChanged: (i) => setState(() => _at = i),
          labels: KashiNavigationLabels.selected,
          items: [
            KashiDestination(t('خانه', 'Home'), icon: Icons.home_outlined, activeIcon: Icons.home),
            KashiDestination(t('پیام‌ها', 'Chats'), icon: Icons.chat_outlined, activeIcon: Icons.chat, badge: 12),
            KashiDestination(t('پروفایل', 'Profile'), icon: Icons.person_outline, activeIcon: Icons.person, dot: true),
          ],
        ),
        Wrap(spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, crossAxisAlignment: WrapCrossAlignment.center, children: [
          KashiFabMenu(alignEnd: false, label: t('افزودن', 'Add'), items: [KashiMenuItem(t('عکس', 'Photo'), icon: Icons.image_outlined, onSelected: () {}), KashiMenuItem(t('فایل', 'File'), icon: Icons.attach_file, onSelected: () {})]),
          KashiSplitButton(label: t('انتشار', 'Publish'), onPressed: () {}, items: [
            KashiMenuItem(t('زمان‌بندی', 'Schedule'), onSelected: () {}),
            KashiMenuItem(t('اشتراک', 'Share'), children: [KashiMenuItem(t('ایمیل', 'Email'), onSelected: () {}), KashiMenuItem(t('لینک', 'Link'), onSelected: () {})]),
          ]),
        ]),
      ]),
      _Section(t('فهرست؛ ردیف را بکشید', 'List; swipe a row'), [
        KashiList(variant: KashiListVariant.card, children: [
          for (final i in _chats) KashiListItem(key: ValueKey(i), title: chats[i].$1, description: chats[i].$2, leading: KashiAvatar(name: chats[i].$1), onTap: () {}, onDelete: () => setState(() => _chats = [..._chats]..remove(i))),
        ]),
      ]),
      _Section(t('چرخ تاریخ و ساعت', 'Date and time wheels'), [
        Center(child: JalaliWheelPicker(value: _date, onChanged: (d) => setState(() => _date = d))),
        Center(child: KashiTimeWheelPicker(value: _time, step: 5, visible: 3, onChanged: (v) => setState(() => _time = v))),
      ]),
      _Section(t('سنجه‌ها', 'Gauges'), [
        Wrap(spacing: KashiSpace.s8, runSpacing: KashiSpace.s4, crossAxisAlignment: WrapCrossAlignment.center, children: [
          KashiGauge(label: t('امتیاز اعتباری', 'Credit score'), value: 640, max: 900, warning: 500, critical: 350),
          KashiActivityRings(rings: [KashiActivityRing(t('قدم', 'Steps'), value: 6200, max: 8000), KashiActivityRing(t('خواب', 'Sleep'), value: 7, max: 8), KashiActivityRing(t('آب', 'Water'), value: 3, max: 8)]),
        ]),
      ]),
      _Section(t('شخص، برچسب و پیوند', 'Persona, label and link'), [
        KashiPersona(name: t('عطیه عبائیان', 'Atiyeh Abaeian'), secondary: t('مدیر محصول', 'Product manager'), status: KashiAvatarStatus.online),
        KashiInfoLabel(t('نرخ سود', 'Interest rate'), info: t('سالانه حساب می‌شود.', 'Calculated yearly.')),
        Text.rich(TextSpan(text: t('با ', 'I accept the '), children: [KashiLink.span(t('شرایط استفاده', 'terms of use'), onTap: () {}), TextSpan(text: t(' موافقم.', '.'))])),
      ]),
    ]);
  }
}
