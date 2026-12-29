import 'package:flutter/material.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'fields.dart';

DateTime _day(DateTime d) => DateTime(d.year, d.month, d.day);
bool _same(DateTime? a, DateTime? b) => a != null && b != null && a.year == b.year && a.month == b.month && a.day == b.day;

// calendar.css, measured on the web: a 1px cell padding around each 40px day, a 32px weekday row,
// 8px between header, grid and footer, and a 36px header with icon buttons and two selects.
const double _cellPad = 1;
const double _gap = KashiSpace.s2;
const double _weekdayRow = KashiSpace.s8;

/// The Jalali month calendar, the same as `.k-calendar` on the web: weeks start on Saturday,
/// month and year selects, today in brand with a dot, the selected day filled, Fridays and holidays in red.
class JalaliCalendar extends StatefulWidget {
  const JalaliCalendar({super.key, this.selected, this.onSelected, this.firstDate, this.lastDate, this.holidays = const {}, this.persianDigits = true, this.showToday = true, this.rangeStart, this.rangeEnd, this.onHover});
  final DateTime? selected;
  /// a date range to shade (`td[data-in-range]`, round ends filled in brand), as in the DateRangePicker
  final DateTime? rangeStart, rangeEnd;
  /// the day under the pointer (or null), to preview a range before its end is picked
  final ValueChanged<DateTime?>? onHover;
  final ValueChanged<DateTime>? onSelected;
  final DateTime? firstDate, lastDate;
  /// extra holidays: `'1-1'` (Jalali month-day) or `'2026-03-21'` (Gregorian) → name
  final Map<String, String> holidays;
  final bool persianDigits;
  /// the «امروز» link under the grid
  final bool showToday;
  /// 7 days × (40 + 2 × 1) at the default density; the calendar itself follows [KashiMetrics.density]
  static const double width = 7 * (KashiControl.calendarDay + 2 * _cellPad);
  @override
  State<JalaliCalendar> createState() => _JalaliCalendarState();
}

class _JalaliCalendarState extends State<JalaliCalendar> {
  late int _y, _m;
  @override
  void initState() {
    super.initState();
    // a birthday calendar that ends in 1385 opens in 1385, not in today's month
    var at = widget.selected ?? DateTime.now();
    if (widget.lastDate != null && at.isAfter(widget.lastDate!)) at = widget.lastDate!;
    if (widget.firstDate != null && at.isBefore(widget.firstDate!)) at = widget.firstDate!;
    final j = toJalali(at);
    _y = j.year;
    _m = j.month;
  }

  int get _minYear => widget.firstDate == null ? 1300 : toJalali(widget.firstDate!).year;
  int get _maxYear => widget.lastDate == null ? toJalali(DateTime.now()).year + 10 : toJalali(widget.lastDate!).year;

  void _go(int y, int m) => setState(() {
        while (m < 1) { m += 12; y--; }
        while (m > 12) { m -= 12; y++; }
        // past the last year stays on the last month instead of jumping back to its first
        if (y > _maxYear) {
          _y = _maxYear;
          _m = 12;
        } else if (y < _minYear) {
          _y = _minYear;
          _m = 1;
        } else {
          _y = y;
          _m = m;
        }
      });

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, t = Theme.of(context).textTheme, s = KashiStrings.of(context), m = KashiMetrics.of(context);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    String n(Object v) => widget.persianDigits ? toFaDigits(v) : '$v';
    final first = toGregorian(_y, _m, 1), len = jalaliMonthLength(_y, _m), lead = jalaliWeekday(first);
    final today = _day(DateTime.now());
    // the label role at 600 (.k-calendar__select, the «امروز» link)
    final strong = t.labelLarge!.merge(m.text(KashiText.label)).copyWith(fontWeight: KashiWeight.semibold);
    final selectStyle = strong.copyWith(color: k.textPrimary);
    final cell = m.controlCalendarDay + 2 * _cellPad;

    // .k-btn--tertiary.k-btn--icon.k-btn--sm: 36 × 36, radius control, secondary text
    Widget navButton(String tip, bool next) => SizedBox.square(
          dimension: m.controlHeightSm,
          child: IconButton(
            tooltip: tip,
            padding: EdgeInsets.zero,
            style: IconButton.styleFrom(
              foregroundColor: k.textSecondary,
              hoverColor: k.bgHover,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(m.radiusControl)),
            ),
            onPressed: () => _go(_y, _m + (next ? 1 : -1)),
            // «previous» sits on the right in RTL and points right; drawn without auto-mirroring
            icon: Directionality(textDirection: TextDirection.ltr, child: Icon((next ^ rtl) ? Icons.chevron_right : Icons.chevron_left, size: 18)),
          ),
        );

    // .k-calendar__select, like a native <select>: as wide as its widest option, plus padding-inline 12px (start)
    // and 24px (end) with a 16px chevron 6px from the end, and a transparent 1px border; 36 tall, 14/600.
    Widget select(String label, int value, List<int> items, String Function(int) text, ValueChanged<int> onChanged) {
      final widest = items.map((i) => (TextPainter(text: TextSpan(text: text(i), style: selectStyle), textDirection: TextDirection.rtl, textScaler: MediaQuery.textScalerOf(context))..layout()).width).reduce((a, b) => a > b ? a : b);
      return PopupMenuButton<int>(
        tooltip: label,
        initialValue: value,
        onSelected: onChanged,
        color: k.bgElevated,
        constraints: const BoxConstraints(maxHeight: 320),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(m.radiusControl), side: BorderSide(color: k.borderSecondary)),
        itemBuilder: (_) => [for (final i in items) PopupMenuItem(value: i, height: m.controlHeightSm, child: Text(text(i), style: selectStyle))],
        style: ButtonStyle(
          padding: const WidgetStatePropertyAll(EdgeInsets.zero),
          overlayColor: WidgetStatePropertyAll(k.bgHover),
          shape: WidgetStatePropertyAll(RoundedRectangleBorder(borderRadius: BorderRadius.circular(m.radiusControl))),
        ),
        child: SizedBox(
          height: m.controlHeightSm,
          width: widest.ceilToDouble() + KashiSpace.s3 + KashiSpace.s6 + 2,
          child: Stack(alignment: AlignmentDirectional.centerStart, children: [
            Padding(padding: const EdgeInsetsDirectional.only(start: KashiSpace.s3 + 1), child: Text(text(value), style: selectStyle)),
            PositionedDirectional(end: KashiSpace.s1_5 + 1, child: Icon(Icons.expand_more, size: 16, color: k.textTertiary)),
          ]),
        ),
      );
    }

    Widget day(int d) {
      final date = toGregorian(_y, _m, d);
      final off = (widget.firstDate != null && date.isBefore(_day(widget.firstDate!))) || (widget.lastDate != null && date.isAfter(_day(widget.lastDate!)));
      final hol = iranHoliday(date, extra: widget.holidays);
      final rs = widget.rangeStart == null ? null : _day(widget.rangeStart!), re = widget.rangeEnd == null ? null : _day(widget.rangeEnd!);
      final isStart = _same(date, rs), isEnd = _same(date, re);
      final inRange = rs != null && re != null && !date.isBefore(rs) && !date.isAfter(re);
      final edge = inRange && (isStart || isEnd);
      final sel = _same(date, widget.selected) || edge, now = _same(date, today);
      final color = sel ? k.textOnBrand : inRange && !off ? k.textPrimary : off ? k.textQuaternary : hol != null ? k.textError : now ? k.textBrand : k.textSecondary;
      final r = Radius.circular(m.radiusFull);
      return Container(
        padding: const EdgeInsets.all(_cellPad),
        decoration: inRange
            ? BoxDecoration(
                color: rs == re ? null : k.bgBrandSubtle,
                borderRadius: BorderRadiusDirectional.horizontal(start: isStart ? r : Radius.zero, end: isEnd ? r : Radius.zero).resolve(Directionality.of(context)),
              )
            : null,
        child: Semantics(
          button: true,
          selected: sel,
          enabled: !off,
          label: '${formatJalali(date, style: JalaliStyle.full, english: s.en)}${hol != null && hol != 'جمعه' ? '، $hol' : ''}',
          child: SizedBox.square(
            dimension: m.controlCalendarDay,
            child: Material(
              color: sel ? k.bgBrand : Colors.transparent,
              shape: const CircleBorder(),
              child: InkWell(
                customBorder: const CircleBorder(),
                hoverColor: off ? Colors.transparent : k.bgHover,
                onHover: widget.onHover == null || off ? null : (v) => widget.onHover!(v ? date : null),
                onTap: off ? null : () => widget.onSelected?.call(date),
                child: Stack(alignment: Alignment.center, children: [
                  Text(n(d), style: t.labelMedium!.copyWith(
                    height: 1,
                    fontWeight: sel ? KashiWeight.semibold : now ? KashiWeight.bold : KashiWeight.regular,
                    color: color,
                    decoration: off ? TextDecoration.lineThrough : null,
                    decorationColor: color,
                  )),
                  // ::after on today: a 0.25rem dot, 0.3rem above the bottom
                  if (now && !sel) Positioned(bottom: 0.3 * 16, child: Container(width: KashiSpace.s1, height: KashiSpace.s1, decoration: BoxDecoration(color: color, shape: BoxShape.circle))),
                ]),
              ),
            ),
          ),
        ),
      );
    }

    final cells = <Widget>[for (var i = 0; i < lead; i++) const SizedBox(), for (var d = 1; d <= len; d++) day(d)];
    while (cells.length % 7 != 0) {
      cells.add(const SizedBox());
    }
    final weekNames = s.en ? const ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr'] : weekdaysShort;

    // a fixed 294px like the web, even inside a wider or tight parent
    return Align(
      alignment: AlignmentDirectional.topStart,
      widthFactor: 1,
      heightFactor: 1,
      child: SizedBox(
      width: 7 * cell,
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        SizedBox(
          height: m.controlHeightSm,
          child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
            navButton(s.prevMonth, false),
            // a compact density narrows the calendar but not the month names; shrink the selects instead of overflowing
            Flexible(
              child: FittedBox(
                fit: BoxFit.scaleDown,
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  select(s.month, _m, [for (var i = 1; i <= 12; i++) i], (i) => (s.en ? jalaliMonthsEn : jalaliMonths)[i - 1], (v) => _go(_y, v)),
                  const SizedBox(width: KashiSpace.s1),
                  select(s.year, _y, [for (var y = _maxYear; y >= _minYear; y--) y], n, (v) => _go(v, _m)),
                ]),
              ),
            ),
            navButton(s.nextMonth, true),
          ]),
        ),
        const SizedBox(height: _gap),
        Table(
          defaultColumnWidth: FixedColumnWidth(cell),
          children: [
            TableRow(children: [
              for (final w in weekNames)
                SizedBox(height: _weekdayRow, child: Center(child: Text(w, style: t.labelSmall!.copyWith(fontWeight: KashiWeight.medium, color: k.textTertiary)))),
            ]),
            for (var r = 0; r < cells.length; r += 7) TableRow(children: cells.sublist(r, r + 7)),
          ],
        ),
        if (widget.showToday) ...[
          const SizedBox(height: _gap),
          // .k-calendar__footer: a hairline, 8px, and a link button
          Container(
            padding: const EdgeInsets.only(top: KashiSpace.s2),
            decoration: BoxDecoration(border: Border(top: BorderSide(color: k.borderSecondary))),
            alignment: AlignmentDirectional.centerStart,
            child: InkWell(
              borderRadius: BorderRadius.circular(m.radiusSm),
              onTap: () {
                final now = toJalali(today);
                _go(now.year, now.month);
                widget.onSelected?.call(today);
              },
              child: SizedBox(
                height: KashiSpace.s6,
                child: Center(widthFactor: 1, child: Text(s.today, style: strong.copyWith(color: k.textBrand))),
              ),
            ),
          ),
        ],
      ]),
    ),
    );
  }
}

/// Opens Kashi's date popover (`.k-datepicker__popover`: 16px padding, radius surface, a hairline border and
/// shadow xl) as a dialog. Picking a day returns it at once, like the web; tapping outside returns null.
Future<DateTime?> showJalaliDatePicker(BuildContext context, {DateTime? initialDate, DateTime? firstDate, DateTime? lastDate, Map<String, String> holidays = const {}}) {
  final dark = Theme.of(context).brightness == Brightness.dark;
  final shadows = KashiShadows.of(context), m = KashiMetrics.of(context);
  return showDialog<DateTime>(
    context: context,
    barrierColor: Colors.black.withValues(alpha: dark ? 0.5 : 0.25),
    builder: (ctx) {
      final k = ctx.kashi;
      return Center(
        child: Material(
          type: MaterialType.transparency,
          child: Container(
            padding: const EdgeInsets.all(KashiSpace.s4),
            decoration: BoxDecoration(
              color: k.bgElevated,
              borderRadius: BorderRadius.circular(m.radiusSurface),
              border: Border.all(color: k.borderSecondary),
              boxShadow: shadows.xl, // --k-shadow-xl
            ),
            child: JalaliCalendar(selected: initialDate, firstDate: firstDate, lastDate: lastDate, holidays: holidays, onSelected: (d) => Navigator.pop(ctx, d)),
          ),
        ),
      );
    },
  );
}

/// The date field, the same as the web DatePicker: `۱۴۰۳/۰۱/۰۱`, a calendar button at the end, and Kashi's popover.
class JalaliDateField extends StatefulWidget {
  const JalaliDateField({super.key, this.label, this.value, this.onChanged, this.firstDate, this.lastDate, this.holidays = const {}, this.persianDigits = true, this.hint});
  final String? label, hint;
  final DateTime? value;
  final ValueChanged<DateTime?>? onChanged;
  final DateTime? firstDate, lastDate;
  final Map<String, String> holidays;
  final bool persianDigits;
  @override
  State<JalaliDateField> createState() => _JalaliDateFieldState();
}

class _JalaliDateFieldState extends State<JalaliDateField> {
  DateTime? _v;
  @override
  void initState() {
    super.initState();
    _v = widget.value;
  }

  @override
  void didUpdateWidget(JalaliDateField old) {
    super.didUpdateWidget(old);
    if (widget.value != old.value) _v = widget.value;
  }

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context), k = context.kashi, t = Theme.of(context).textTheme, m = KashiMetrics.of(context);
    Future<void> open() async {
      final d = await showJalaliDatePicker(context, initialDate: _v, firstDate: widget.firstDate, lastDate: widget.lastDate, holidays: widget.holidays);
      if (d != null) {
        setState(() => _v = d);
        widget.onChanged?.call(d);
      }
    }

    return KashiField(
      label: widget.label ?? s.date,
      hint: widget.hint,
      builder: (context, decoration) => InkWell(
        borderRadius: BorderRadius.circular(m.radiusControl),
        onTap: open,
        child: InputDecorator(
          textAlign: TextAlign.start,
          decoration: decoration.copyWith(
            hintText: widget.persianDigits ? '۱۴۰۳/۰۱/۰۱' : '1403/01/01',
            hintStyle: t.bodyMedium!.copyWith(color: k.textQuaternary),
            suffixIcon: Padding(
              padding: const EdgeInsetsDirectional.only(start: KashiSpace.s2, end: KashiSpace.s2),
              child: Tooltip(message: s.calendar, child: Icon(Icons.calendar_today_outlined, size: m.controlActionIconSize, color: k.textSecondary)),
            ),
            suffixIconConstraints: const BoxConstraints(),
          ),
          isEmpty: _v == null,
          child: Text(_v == null ? '' : formatJalali(_v!, persianDigits: widget.persianDigits), style: t.bodyMedium),
        ),
      ),
    );
  }
}
