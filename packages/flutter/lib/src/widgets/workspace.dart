// The parts of an app around its forms: search fields, month picker, charts, signature, lists, notifications,
// navigation and the invoice — the same parts as the matching files in packages/css/src/components.
import 'dart:math' as math;

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../persian/persian.dart';
import '../persian/provinces.g.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'display.dart' show KashiBadge, KashiBadgeSize, KashiSpinner, KashiSpinnerSize, kashiDigits;
import 'fields.dart';
import 'inputs.dart' show KashiOption;
import 'overlays.dart' show KashiMenu, KashiMenuEntry, KashiMenuItem, KashiTone;
import 'shared.dart';
import 'surfaces.dart';

// ─── combobox ───────────────────────────────────────────────────────────────────────────────────────────────

/// A field to search and choose in (`.k-combobox`). The search forgives Arabic letters, missing half-spaces and
/// close spellings. [KashiCombobox.multiple] keeps several, as tags.
class KashiCombobox<T> extends StatefulWidget {
  const KashiCombobox({super.key, required this.options, required T? value, required ValueChanged<T?>? onChanged, this.label, this.hint, this.error, this.placeholder, this.required = false})
      : values = value == null ? const [] : null,
        _value = value,
        _one = onChanged,
        _many = null,
        multiple = false;
  const KashiCombobox.multiple({super.key, required this.options, required List<T> this.values, required ValueChanged<List<T>>? onChanged, this.label, this.hint, this.error, this.placeholder, this.required = false})
      : _value = null,
        _one = null,
        _many = onChanged,
        multiple = true;
  final List<KashiOption<T>> options;
  final List<T>? values;
  final T? _value;
  final ValueChanged<T?>? _one;
  final ValueChanged<List<T>>? _many;
  final bool multiple, required;
  final String? label, hint, error, placeholder;
  @override
  State<KashiCombobox<T>> createState() => _KashiComboboxState<T>();
}

class _KashiComboboxState<T> extends State<KashiCombobox<T>> {
  final _c = TextEditingController(), _node = FocusNode(), _scroll = ScrollController();
  bool _open = false, _typed = false;
  int _active = 0;

  List<T> get _chosen => widget.values ?? [widget._value as T];
  bool get _enabled => widget._one != null || widget._many != null;
  String? get _label {
    for (final o in widget.options) {
      if (!widget.multiple && _chosen.contains(o.value)) return o.label;
    }
    return null;
  }

  List<KashiOption<T>> get _shown => _typed && _c.text.trim().isNotEmpty ? persianFilter(widget.options, _c.text, (o) => o.label) : widget.options;

  @override
  void initState() {
    super.initState();
    _c.text = _label ?? '';
    _node.addListener(_focus);
  }

  @override
  void didUpdateWidget(KashiCombobox<T> old) {
    super.didUpdateWidget(old);
    if (!_typed && !widget.multiple && _c.text != (_label ?? '')) _c.text = _label ?? '';
  }

  @override
  void dispose() {
    _c.dispose();
    _node.dispose();
    _scroll.dispose();
    super.dispose();
  }

  void _focus() {
    if (_node.hasFocus) {
      _c.selection = TextSelection(baseOffset: 0, extentOffset: _c.text.length);
      setState(() {});
    } else {
      _close();
    }
  }

  void _show() {
    if (!_enabled || _open) return;
    final at = widget.multiple ? 0 : widget.options.indexWhere((o) => _chosen.contains(o.value));
    setState(() {
      _open = true;
      _active = math.max(0, at);
    });
    WidgetsBinding.instance.addPostFrameCallback((_) => _reveal());
  }

  // what is half typed is not a choice: the field goes back to the chosen label
  void _close() => setState(() {
        _open = false;
        _typed = false;
        _c.text = _label ?? '';
      });

  void _choose(KashiOption<T> o) {
    if (o.disabled) return;
    if (widget.multiple) {
      widget._many!(_chosen.contains(o.value) ? [for (final v in _chosen) if (v != o.value) v] : [..._chosen, o.value]);
      setState(() {
        _c.clear();
        _typed = false;
      });
    } else {
      widget._one!(o.value);
      setState(() {
        _open = false;
        _typed = false;
        _c.text = o.label;
      });
    }
  }

  double get _h => KashiMetrics.of(context).controlHeightMd;
  void _reveal() {
    if (!_scroll.hasClients) return;
    final top = _active * _h, view = _scroll.position.viewportDimension, at = _scroll.offset;
    if (top < at) _scroll.jumpTo(top);
    if (top + _h > at + view) _scroll.jumpTo(top + _h - view);
  }

  KeyEventResult _key(FocusNode _, KeyEvent e) {
    if (e is KeyUpEvent || !_enabled) return KeyEventResult.ignored;
    final k = e.logicalKey, list = _shown;
    if (k == LogicalKeyboardKey.arrowDown || k == LogicalKeyboardKey.arrowUp) {
      if (!_open) {
        _show();
      } else if (list.isNotEmpty) {
        final step = k == LogicalKeyboardKey.arrowDown ? 1 : -1;
        for (var j = 1, i = _active; j <= list.length; j++) {
          i = (i + step + list.length) % list.length;
          if (!list[i].disabled) {
            setState(() => _active = i);
            break;
          }
        }
        _reveal();
      }
      return KeyEventResult.handled;
    }
    if (k == LogicalKeyboardKey.enter && _open) {
      if (_active < list.length) _choose(list[_active]);
      return KeyEventResult.handled;
    }
    if (k == LogicalKeyboardKey.escape && _open) {
      _close();
      return KeyEventResult.handled;
    }
    if (k == LogicalKeyboardKey.backspace && widget.multiple && _c.text.isEmpty && _chosen.isNotEmpty) {
      widget._many!(_chosen.sublist(0, _chosen.length - 1));
      return KeyEventResult.handled;
    }
    return KeyEventResult.ignored;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), list = _shown, bad = widget.error != null, lit = _node.hasFocus;
    final field = TextField(
      controller: _c,
      focusNode: _node,
      enabled: _enabled,
      style: m.text(KashiText.body, color: _enabled ? k.textPrimary : k.textQuaternary),
      onTap: _show,
      onChanged: (_) => setState(() {
        _typed = true;
        _open = true;
        _active = 0;
      }),
      decoration: InputDecoration(isDense: true, filled: false, hintText: widget.multiple && _chosen.isNotEmpty ? null : widget.placeholder ?? s.search, hintStyle: m.text(KashiText.body, color: k.textTertiary), contentPadding: EdgeInsets.zero, border: InputBorder.none, enabledBorder: InputBorder.none, focusedBorder: InputBorder.none, disabledBorder: InputBorder.none),
    );
    final tags = widget.multiple
        ? [
            for (final v in _chosen)
              if (widget.options.where((o) => o.value == v).firstOrNull case final o?)
                KashiBadge(o.label, size: KashiBadgeSize.md, onRemove: _enabled ? () => widget._many!([for (final x in _chosen) if (x != v) x]) : null, removeLabel: s.remove(o.label)),
          ]
        : const <Widget>[];
    final target = AnimatedContainer(
      duration: KashiMotion.fast,
      constraints: BoxConstraints(minHeight: m.controlHeightMd),
      padding: EdgeInsetsDirectional.only(start: tags.isEmpty ? m.controlPaddingXMd : KashiSpace.s2, end: KashiSpace.s3, top: KashiSpace.s1, bottom: KashiSpace.s1),
      decoration: BoxDecoration(color: _enabled ? k.bgPrimary : k.bgSecondary, borderRadius: BorderRadius.circular(m.radiusControl), border: Border.all(color: bad ? k.borderError : lit ? k.borderBrand : k.borderControl), boxShadow: lit ? kashiRing(bad ? k.ringError : k.ringBrand, m) : null),
      child: Row(children: [
        Expanded(child: tags.isEmpty ? field : Wrap(spacing: KashiSpace.s1, runSpacing: KashiSpace.s1, crossAxisAlignment: WrapCrossAlignment.center, children: [...tags, SizedBox(width: 90, child: field)])),
        const SizedBox(width: KashiSpace.s2),
        if (!widget.multiple && widget._value != null && !widget.required && _enabled)
          KashiIconAction(glyph: GlyphShape.close, size: 26, label: s.clear, onTap: () {
            widget._one!(null);
            setState(() {
              _typed = false;
              _c.clear();
            });
          })
        else
          KashiGlyph(GlyphShape.chevronDown, size: m.controlActionIconSize, color: k.textTertiary),
      ]),
    );
    return KashiField(
      label: widget.label,
      hint: widget.hint,
      error: widget.error,
      required: widget.required,
      builder: (context, _) => KashiAnchoredPanel(
        open: _open,
        modal: false,
        onClose: _close,
        maxHeight: math.min(KashiComponent.listboxMaxHeight, math.max(1, list.length) * _h + 14),
        panel: (ctx, _) => TextFieldTapRegion(
          child: Container(
            constraints: const BoxConstraints(maxHeight: KashiComponent.listboxMaxHeight),
            decoration: kashiPanel(context, radius: m.radiusLg),
            child: Material(
              type: MaterialType.transparency,
              child: list.isEmpty
                  ? Padding(padding: const EdgeInsets.all(KashiSpace.s6), child: Semantics(liveRegion: true, child: Text(widget.options.isEmpty ? s.noOptions : s.emptyNoResults.first, textAlign: TextAlign.center, style: m.text(KashiText.bodySm, color: k.textTertiary))))
                  : ListView.builder(
                      controller: _scroll,
                      shrinkWrap: true,
                      padding: const EdgeInsets.all(KashiSpace.s1_5),
                      itemExtent: _h,
                      itemCount: list.length,
                      itemBuilder: (_, i) {
                        final o = list[i], sel = _chosen.contains(o.value), act = i == _active;
                        return Semantics(
                          button: true,
                          selected: sel,
                          enabled: !o.disabled,
                          label: o.label,
                          onTap: () => _choose(o),
                          child: ExcludeSemantics(
                            child: MouseRegion(
                              onEnter: (_) => setState(() => _active = i),
                              child: GestureDetector(
                                behavior: HitTestBehavior.opaque,
                                onTap: () => _choose(o),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2_5),
                                  decoration: BoxDecoration(color: act && !o.disabled ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd)),
                                  child: Row(children: [
                                    Expanded(child: Text(o.label, maxLines: 1, overflow: TextOverflow.ellipsis, style: m.text(KashiText.hint, color: o.disabled ? k.textQuaternary : sel || act ? k.textPrimary : k.textSecondary).copyWith(fontWeight: sel ? KashiWeight.semibold : null))),
                                    if (sel) KashiGlyph(GlyphShape.optionCheck, size: 18, color: k.textBrand),
                                  ]),
                                ),
                              ),
                            ),
                          ),
                        );
                      },
                    ),
            ),
          ),
        ),
        target: Focus(canRequestFocus: false, skipTraversal: true, onKeyEvent: _key, child: Semantics(expanded: _open, label: widget.label, child: target)),
      ),
    );
  }
}

/// Province, then city, from [iranProvinces]; the city empties when the province changes (`.k-province`).
class KashiProvinceField extends StatelessWidget {
  const KashiProvinceField({super.key, required this.province, required this.city, required this.onChanged, this.withCity = true, this.required = false});
  final String? province, city;
  final void Function(String? province, String? city) onChanged;
  final bool withCity, required;
  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context), cities = [for (final p in iranProvinces) if (p.name == province) ...p.cities];
    return Column(mainAxisSize: MainAxisSize.min, children: [
      KashiCombobox<String>(label: s.province, required: required, value: province, options: [for (final p in iranProvinces) KashiOption(p.name, p.name)], onChanged: (v) => onChanged(v, v == province ? city : null)),
      if (withCity) ...[
        const SizedBox(height: KashiSpace.s4),
        KashiCombobox<String>(key: ValueKey(province), label: s.city, required: required, value: city, options: [for (final c in cities) KashiOption(c, c)], onChanged: province == null ? null : (v) => onChanged(province, v)),
      ],
    ]);
  }
}

// ─── month picker, heatmap ──────────────────────────────────────────────────────────────────────────────────

/// A Jalali month; [month] from 1.
typedef JalaliMonth = ({int year, int month});

/// Twelve months of a Jalali year (`.k-month-picker`).
class JalaliMonthPicker extends StatefulWidget {
  const JalaliMonthPicker({super.key, required this.value, required this.onChanged, this.min, this.max, this.today});
  final JalaliMonth? value;
  final ValueChanged<JalaliMonth> onChanged;
  final JalaliMonth? min, max;

  /// for tests; now without it
  final DateTime? today;
  @override
  State<JalaliMonthPicker> createState() => _JalaliMonthPickerState();
}

class _JalaliMonthPickerState extends State<JalaliMonthPicker> {
  late final _now = toJalali(widget.today ?? DateTime.now());
  // opened outside min and max, both arrows would be off
  late int _year = () {
    var y = widget.value?.year ?? _now.year;
    if (widget.max != null) y = math.min(y, widget.max!.year);
    if (widget.min != null) y = math.max(y, widget.min!.year);
    return y;
  }();
  bool _ok(int y, int mo) {
    final n = y * 12 + mo, a = widget.min, b = widget.max;
    return (a == null || n >= a.year * 12 + a.month) && (b == null || n <= b.year * 12 + b.month);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), rtl = Directionality.of(context) == TextDirection.rtl;
    final names = s.en ? jalaliMonthsEn : jalaliMonths, year = kashiDigits(context, _year);
    Widget cell(int mo) {
      final on = widget.value?.year == _year && widget.value?.month == mo, now = _now.year == _year && _now.month == mo, ok = _ok(_year, mo);
      final tap = ok ? () => widget.onChanged((year: _year, month: mo)) : null;
      return KashiPressable(
        onTap: tap,
        semantics: (c) => Semantics(button: true, selected: on, enabled: ok, label: '${names[mo - 1]} $year', onTap: tap, child: ExcludeSemantics(child: c)),
        builder: (_, hover, focus, __) => Container(
          height: 40,
          alignment: Alignment.center,
          decoration: BoxDecoration(color: on ? k.bgBrand : hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), border: now && !on ? Border.all(color: k.borderBrand) : null, boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
          child: FittedBox(fit: BoxFit.scaleDown, child: Text(names[mo - 1], style: m.text(KashiText.label, color: !ok ? k.textQuaternary : on ? k.textOnBrand : k.textPrimary))),
        ),
      );
    }

    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: s.chooseMonth,
      child: SizedBox(
        width: 294,
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Row(children: [
            KashiIconAction(glyph: rtl ? GlyphShape.chevronRight : GlyphShape.chevronLeft, label: s.prevYear, onTap: _ok(_year - 1, 12) ? () => setState(() => _year--) : null),
            Expanded(child: Semantics(liveRegion: true, child: Text(year, textAlign: TextAlign.center, style: m.text(KashiText.label, color: k.textPrimary).copyWith(fontWeight: KashiWeight.semibold)))),
            KashiIconAction(glyph: rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, label: s.nextYear, onTap: _ok(_year + 1, 1) ? () => setState(() => _year++) : null),
          ]),
          const SizedBox(height: KashiSpace.s2),
          for (var r = 0; r < 4; r++)
            Padding(
              padding: EdgeInsets.only(top: r == 0 ? 0 : KashiSpace.s1),
              child: Row(children: [for (var c = 0; c < 3; c++) Expanded(child: Padding(padding: EdgeInsetsDirectional.only(start: c == 0 ? 0 : KashiSpace.s1), child: cell(r * 3 + c + 1)))]),
            ),
        ]),
      ),
    );
  }
}

/// A Jalali year of days, darker where more happened (`.k-heatmap`). Scrolls sideways on a phone.
class KashiActivityHeatmap extends StatelessWidget {
  const KashiActivityHeatmap({super.key, required this.data, required this.year, this.label, this.onDayTap});

  /// how much happened on each day; the time of day does not matter
  final Map<DateTime, int> data;
  final int year;
  final String? label;
  final void Function(DateTime day, int count)? onDayTap;
  static const double _cell = 12, _gap = 3;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), rtl = Directionality.of(context) == TextDirection.rtl;
    if (!isValidJalaliDate(year, 1, 1)) return const SizedBox.shrink();
    final start = toGregorian(year, 1, 1), days = isLeapJalaliYear(year) ? 366 : 365, lead = jalaliWeekday(start);
    final counts = List.filled(days, 0);
    for (final MapEntry(key: d, value: n) in data.entries) {
      final i = DateTime.utc(d.year, d.month, d.day).difference(DateTime.utc(start.year, start.month, start.day)).inDays;
      if (i >= 0 && i < days && n > 0) counts[i] += n;
    }
    final top = counts.fold(0, math.max), total = counts.fold(0, (a, b) => a + b), weeks = ((lead + days) / 7).ceil(), size = Size(weeks * (_cell + _gap) - _gap, 7 * (_cell + _gap) - _gap);
    final colors = [k.bgTertiary, k.chartSeq1, k.chartSeq2, k.chartSeq3, k.chartSeq4];
    final levels = [for (final n in counts) n == 0 ? 0 : (n / top * 4).ceil().clamp(1, 4)];
    return Semantics(
      container: true,
      image: onDayTap == null,
      label: '${label ?? kashiDigits(context, year)}${s.listSeparator}${s.activity(kashiDigits(context, total))}',
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: ExcludeSemantics(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            SizedBox(
              width: size.width,
              height: 20,
              child: Stack(children: [
                for (var mo = 1, at = 0; mo <= 12; at += jalaliMonthLength(year, mo), mo++)
                  PositionedDirectional(start: ((lead + at) / 7).ceil() * (_cell + _gap), child: Text((s.en ? jalaliMonthsEn : jalaliMonths)[mo - 1], style: m.text(KashiText.caption, color: k.textTertiary).copyWith(fontSize: 10))),
              ]),
            ),
            GestureDetector(
              onTapUp: onDayTap == null
                  ? null
                  : (e) {
                      final x = rtl ? size.width - e.localPosition.dx : e.localPosition.dx;
                      final i = (x ~/ (_cell + _gap)) * 7 + e.localPosition.dy ~/ (_cell + _gap) - lead;
                      if (i >= 0 && i < days) onDayTap!(DateTime(start.year, start.month, start.day + i), counts[i]);
                    },
              child: CustomPaint(size: size, painter: _HeatPainter(levels, lead, colors, rtl)),
            ),
          ]),
        ),
      ),
    );
  }
}

class _HeatPainter extends CustomPainter {
  _HeatPainter(this.levels, this.lead, this.colors, this.rtl);
  final List<int> levels;
  final int lead;
  final List<Color> colors;
  final bool rtl;
  @override
  void paint(Canvas canvas, Size size) {
    const c = KashiActivityHeatmap._cell, step = c + KashiActivityHeatmap._gap;
    for (final (i, l) in levels.indexed) {
      final x = (lead + i) ~/ 7 * step, y = (lead + i) % 7 * step;
      canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(rtl ? size.width - x - c : x, y, c, c), const Radius.circular(3)), Paint()..color = colors[l]);
    }
  }

  @override
  bool shouldRepaint(_HeatPainter old) => true;
}

// ─── charts ─────────────────────────────────────────────────────────────────────────────────────────────────

/// One line, one set of bars or one slice of a chart; colors come from the theme, in the same order as the web.
class KashiSeries {
  const KashiSeries(this.name, this.values, {this.color});
  final String name;
  final List<double> values;
  final Color? color;
}

enum KashiChartType { bar, line, area }

List<Color> _chartColors(KashiColors k) => [k.chart1, k.chart2, k.chart3, k.chart4, k.chart5, k.chart6, k.chart7, k.chart8];

/// Bars or lines over [labels], with Persian numbers, a legend from two series up, and the values under a finger
/// or pointer (`.k-chart`). Time runs the way the page reads. A screen reader gets every value as text.
class KashiChart extends StatefulWidget {
  const KashiChart({super.key, required this.labels, required this.series, this.type = KashiChartType.bar, this.height = 220, this.title, this.format});
  final List<String> labels;
  final List<KashiSeries> series;
  final KashiChartType type;
  final double height;
  final String? title;
  final String Function(double value)? format;
  @override
  State<KashiChart> createState() => _KashiChartState();
}

class _KashiChartState extends State<KashiChart> {
  int? _at;

  /// a round step for about four lines on the axis: 1, 2, 2.5 or 5 times a power of ten
  static double _step(double span) {
    final v = span / 4;
    if (v <= 0) return 1;
    final p = math.pow(10, (math.log(v) / math.ln10).floor()).toDouble();
    for (final f in [1, 2, 2.5, 5]) {
      if (v <= f * p * (1 + 1e-9)) return f * p;
    }
    return 10 * p;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), n = widget.labels.length, rtl = Directionality.of(context) == TextDirection.rtl;
    if (n == 0 || widget.series.isEmpty) return const SizedBox.shrink();
    String f(double v) {
      final out = widget.format?.call(v) ?? (v == v.roundToDouble() ? formatNumber(v, persianDigits: !s.en) : kashiDigits(context, (v * 100).round() / 100));
      return v < 0 ? '\u2066$out\u2069' : out; // isolated, or the minus would move to the other side in RTL
    }

    double? at(KashiSeries x, int i) => i < x.values.length && x.values[i].isFinite ? x.values[i] : null;
    final all = [for (final x in widget.series) for (var i = 0; i < n; i++) if (at(x, i) case final v?) v];
    final max = all.fold(0.0, math.max), min = all.fold(0.0, math.min), step = _step(max - min);
    final lo = (min / step).floor() * step, hi = math.max(lo + step, (max / step).ceil() * step), ticks = ((hi - lo) / step).round();
    final palette = _chartColors(k), colors = [for (final (i, x) in widget.series.indexed) x.color ?? palette[i % palette.length]];
    final small = m.text(KashiText.caption, color: k.textTertiary).copyWith(fontWeight: KashiWeight.regular);
    final legend = widget.series.length > 1
        ? Wrap(spacing: KashiSpace.s4, runSpacing: KashiSpace.s1, children: [
            for (final (i, x) in widget.series.indexed) Row(mainAxisSize: MainAxisSize.min, children: [Container(width: 10, height: 10, decoration: BoxDecoration(color: colors[i], borderRadius: BorderRadius.circular(3))), const SizedBox(width: KashiSpace.s1_5), Flexible(child: Text(x.name, style: small))]),
          ])
        : null;
    final text = [for (var i = 0; i < n; i++) '${widget.labels[i]}: ${[for (final x in widget.series) if (at(x, i) case final v?) '${widget.series.length > 1 ? '${x.name} ' : ''}${f(v)}'].join(s.listSeparator)}'].join('\n');
    return Semantics(
      container: true,
      image: true,
      label: widget.title,
      value: text,
      child: ExcludeSemantics(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
          if (widget.title != null) Padding(padding: const EdgeInsets.only(bottom: KashiSpace.s2), child: Text(widget.title!, style: m.text(KashiText.label, color: k.textPrimary).copyWith(fontWeight: KashiWeight.semibold))),
          if (legend != null) Padding(padding: const EdgeInsets.only(bottom: KashiSpace.s3), child: legend),
          LayoutBuilder(builder: (context, box) {
            final axis = math.min(box.maxWidth * 0.3, [for (final v in [lo, hi]) (TextPainter(text: TextSpan(text: f(v), style: small), textDirection: TextDirection.ltr, textScaler: MediaQuery.textScalerOf(context))..layout()).width].reduce(math.max) + KashiSpace.s2);
            final w = math.max(1.0, box.maxWidth - axis), slot = w / n;
            // as many names under the axis as fit
            final every = math.max(1, (56 / slot).ceil());
            int hit(Offset p) => ((rtl ? w - p.dx : p.dx) / slot).floor().clamp(0, n - 1);
            return Column(mainAxisSize: MainAxisSize.min, children: [
              SizedBox(
                height: widget.height,
                child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  SizedBox(width: axis, child: Stack(clipBehavior: Clip.none, children: [for (var g = 0; g <= ticks; g++) Positioned.fill(child: Align(alignment: AlignmentDirectional(-1, 1 - 2 * g / ticks), child: FractionalTranslation(translation: Offset(0, 0.5 - g / ticks), child: Text(f(lo + step * g), maxLines: 1, style: small))))])),
                  Expanded(
                    child: MouseRegion(
                      onHover: (e) => setState(() => _at = hit(e.localPosition)),
                      onExit: (_) => setState(() => _at = null),
                      child: GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTapDown: (e) => setState(() => _at = hit(e.localPosition)),
                        onHorizontalDragUpdate: (e) => setState(() => _at = hit(e.localPosition)),
                        child: CustomPaint(painter: _ChartPainter(type: widget.type, n: n, values: [for (final x in widget.series) [for (var i = 0; i < n; i++) at(x, i)]], colors: colors, lo: lo, hi: hi, ticks: ticks, grid: k.borderSecondary, base: k.borderPrimary, band: k.bgHover, surface: k.bgPrimary, at: _at != null && _at! < n ? _at : null, rtl: rtl)),
                      ),
                    ),
                  ),
                ]),
              ),
              const SizedBox(height: KashiSpace.s1_5),
              Padding(
                padding: EdgeInsetsDirectional.only(start: axis),
                child: Row(children: [for (var i = 0; i < n; i += every) Expanded(flex: math.min(every, n - i), child: Text(widget.labels[i], maxLines: 1, overflow: TextOverflow.ellipsis, textAlign: every == 1 ? TextAlign.center : TextAlign.start, style: small))]),
              ),
              if (_at case final i? when i < n)
                Padding(
                  padding: const EdgeInsets.only(top: KashiSpace.s2),
                  child: Text('${widget.labels[i]}: ${[for (final x in widget.series) if (at(x, i) case final v?) '${widget.series.length > 1 ? '${x.name} ' : ''}${f(v)}'].join(s.listSeparator)}', style: m.text(KashiText.caption, color: k.textPrimary)),
                ),
            ]);
          }),
        ]),
      ),
    );
  }
}

class _ChartPainter extends CustomPainter {
  _ChartPainter({required this.type, required this.n, required this.values, required this.colors, required this.lo, required this.hi, required this.ticks, required this.grid, required this.base, required this.band, required this.surface, required this.at, required this.rtl});
  final KashiChartType type;
  final int n, ticks;
  final List<List<double?>> values;
  final List<Color> colors;
  final double lo, hi;
  final Color grid, base, band, surface;
  final int? at;
  final bool rtl;
  @override
  void paint(Canvas canvas, Size size) {
    final slot = size.width / n, zero = size.height * hi / (hi - lo);
    double y(double v) => size.height * (hi - v) / (hi - lo);
    double x(double units) => rtl ? size.width - units * slot : units * slot;
    if (at case final i?) canvas.drawRect(Rect.fromPoints(Offset(x(i.toDouble()), 0), Offset(x(i + 1.0), size.height)), Paint()..color = band);
    for (var g = 0; g <= ticks; g++) {
      canvas.drawLine(Offset(0, size.height * g / ticks), Offset(size.width, size.height * g / ticks), Paint()..color = grid);
    }
    if (type == KashiChartType.bar) {
      final count = values.length, group = math.min(slot * 0.7, 48.0 * count), bar = math.max(1.0, (group - 2 * (count - 1)) / count);
      for (final (j, list) in values.indexed) {
        for (final (i, v) in list.indexed) {
          if (v == null || v == 0) continue;
          final from = (slot - group) / 2 + j * (bar + 2), left = rtl ? size.width - i * slot - from - bar : i * slot + from;
          final r = Radius.circular(math.min(4, bar / 2)), up = v > 0;
          canvas.drawRRect(RRect.fromRectAndCorners(Rect.fromLTRB(left, up ? y(v) : zero, left + bar, up ? zero : y(v)), topLeft: up ? r : Radius.zero, topRight: up ? r : Radius.zero, bottomLeft: up ? Radius.zero : r, bottomRight: up ? Radius.zero : r), Paint()..color = colors[j]);
        }
      }
    } else {
      for (final (j, list) in values.indexed) {
        // a missing value breaks the line instead of falling to zero
        final runs = <List<Offset>>[[]];
        for (final (i, v) in list.indexed) {
          v == null ? runs.add([]) : runs.last.add(Offset(x(i + 0.5), y(v)));
        }
        for (final run in runs.where((r) => r.isNotEmpty)) {
          final path = Path()..addPolygon(run, false);
          if (type == KashiChartType.area && run.length > 1) {
            canvas.drawPath(Path.from(path)..lineTo(run.last.dx, zero)..lineTo(run.first.dx, zero)..close(), Paint()..color = colors[j].withValues(alpha: 0.12));
          }
          canvas.drawPath(path, Paint()
            ..color = colors[j]
            ..style = PaintingStyle.stroke
            ..strokeWidth = 2
            ..strokeCap = StrokeCap.round
            ..strokeJoin = StrokeJoin.round);
          if (run.length == 1) canvas.drawCircle(run.first, 3, Paint()..color = colors[j]);
        }
        if (at case final i? when list[i] != null) {
          final o = Offset(x(i + 0.5), y(list[i]!));
          canvas
            ..drawCircle(o, 6, Paint()..color = surface)
            ..drawCircle(o, 4, Paint()..color = colors[j]);
        }
      }
    }
    canvas.drawLine(Offset(0, zero), Offset(size.width, zero), Paint()..color = base);
  }

  @override
  bool shouldRepaint(_ChartPainter old) => true;
}

/// Parts of a whole, with a gap between slices and the total in the middle (`.k-chart` donut).
class KashiDonutChart extends StatelessWidget {
  const KashiDonutChart({super.key, required this.slices, this.size = 160, this.centerLabel, this.format, this.title});

  /// (name, value); negative and broken values are left out
  final List<(String, double)> slices;
  final double size;
  final String? centerLabel, title;
  final String Function(double value)? format;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), colors = _chartColors(k);
    final ok = [for (final x in slices) if (x.$2.isFinite && x.$2 > 0) x], total = ok.fold(0.0, (a, x) => a + x.$2);
    if (total <= 0) return const SizedBox.shrink();
    String f(double v) => format?.call(v) ?? formatNumber(v, persianDigits: !s.en);
    String pct(double v) => s.percent(kashiDigits(context, (v / total * 100).round()));
    return Semantics(
      container: true,
      image: true,
      label: title,
      value: [for (final (n, v) in ok) '$n ${f(v)}${s.listSeparator}${pct(v)}'].join('\n'),
      child: ExcludeSemantics(
        child: Wrap(spacing: KashiSpace.s6, runSpacing: KashiSpace.s4, crossAxisAlignment: WrapCrossAlignment.center, children: [
          SizedBox.square(
            dimension: size,
            child: CustomPaint(
              painter: _DonutPainter([for (final x in ok) x.$2 / total], colors, Directionality.of(context) == TextDirection.rtl),
              child: Center(
                child: SizedBox(
                  width: size * 0.56,
                  child: FittedBox(fit: BoxFit.scaleDown, child: Column(mainAxisSize: MainAxisSize.min, children: [Text(f(total), style: m.text(KashiText.title, color: k.textPrimary).copyWith(fontWeight: KashiWeight.bold)), if (centerLabel != null) Text(centerLabel!, style: m.text(KashiText.caption, color: k.textTertiary))])),
                ),
              ),
            ),
          ),
          Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
            for (final (i, (n, v)) in ok.indexed)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: KashiSpace.s1),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  Container(width: 10, height: 10, decoration: BoxDecoration(color: colors[i % colors.length], borderRadius: BorderRadius.circular(3))),
                  const SizedBox(width: KashiSpace.s2),
                  Flexible(child: Text(n, style: m.text(KashiText.hint, color: k.textSecondary))),
                  const SizedBox(width: KashiSpace.s2),
                  Text(pct(v), style: m.text(KashiText.label, color: k.textPrimary)),
                ]),
              ),
          ]),
        ]),
      ),
    );
  }
}

class _DonutPainter extends CustomPainter {
  _DonutPainter(this.parts, this.colors, this.rtl);
  final List<double> parts;
  final List<Color> colors;
  final bool rtl;
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width * 0.16, r = (Offset.zero & size).deflate(w / 2), gap = parts.length > 1 ? 0.035 : 0.0, dir = rtl ? -1 : 1;
    var at = 0.0;
    for (final (i, p) in parts.indexed) {
      final sweep = math.max(0.01, p * 2 * math.pi - gap);
      canvas.drawArc(r, -math.pi / 2 + dir * (at + gap / 2), dir * sweep, false, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = w
        ..color = colors[i % colors.length]);
      at += p * 2 * math.pi;
    }
  }

  @override
  bool shouldRepaint(_DonutPainter old) => true;
}

// ─── signature ──────────────────────────────────────────────────────────────────────────────────────────────

/// A place to sign with a finger or a pen (`.k-signature`). The strokes are points in the pad's own size.
class KashiSignaturePad extends StatefulWidget {
  const KashiSignaturePad({super.key, this.label, this.height = 160, this.initial = const [], this.onChanged, this.enabled = true});
  final String? label;
  final double height;
  final List<List<Offset>> initial;

  /// after every stroke, undo and clear
  final ValueChanged<List<List<Offset>>>? onChanged;
  final bool enabled;
  @override
  State<KashiSignaturePad> createState() => _KashiSignaturePadState();
}

class _KashiSignaturePadState extends State<KashiSignaturePad> {
  late var _strokes = [for (final s in widget.initial) [...s]];
  int? _pen;
  void _lift(PointerEvent e) {
    if (e.pointer != _pen) return;
    _pen = null;
    _tell(_strokes);
  }

  void _tell(List<List<Offset>> next) {
    setState(() => _strokes = next);
    widget.onChanged?.call([for (final s in next) List.unmodifiable(s)]);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), empty = _strokes.isEmpty, on = widget.enabled;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Row(children: [
        Expanded(child: Text(widget.label ?? s.signature, style: m.text(KashiText.label, color: k.textSecondary))),
        KashiIconAction(glyph: GlyphShape.retry, label: s.undo, onTap: !on || empty ? null : () => _tell(_strokes.sublist(0, _strokes.length - 1))),
        KashiIconAction(glyph: GlyphShape.close, label: s.clear, onTap: !on || empty ? null : () => _tell([])),
      ]),
      const SizedBox(height: KashiSpace.s1),
      Semantics(
        image: true,
        label: widget.label ?? s.signature,
        value: empty ? s.signHere : s.stepDone,
        child: ExcludeSemantics(
          child: Container(
            height: widget.height,
            clipBehavior: Clip.antiAlias,
            decoration: BoxDecoration(color: on ? k.bgPrimary : k.bgSecondary, borderRadius: BorderRadius.circular(m.radiusLg), border: Border.all(color: k.borderControl)),
            // the pad takes the finger at once: in a scrolling form a downward stroke would scroll the page, and a
            // tap (the dot of a letter) is a stroke too
            child: RawGestureDetector(
              gestures: {if (on) EagerGestureRecognizer: GestureRecognizerFactoryWithHandlers<EagerGestureRecognizer>(EagerGestureRecognizer.new, (_) {})},
              child: Listener(
              behavior: HitTestBehavior.opaque,
              onPointerDown: on
                  ? (e) {
                      if (_pen != null) return;
                      _pen = e.pointer;
                      setState(() => _strokes = [..._strokes, [e.localPosition]]);
                    }
                  : null,
              onPointerMove: (e) => e.pointer == _pen && _strokes.isNotEmpty ? setState(() => _strokes.last.add(e.localPosition)) : null,
              onPointerUp: _lift,
              onPointerCancel: _lift,
              child: Stack(fit: StackFit.expand, children: [
                PositionedDirectional(start: KashiSpace.s6, end: KashiSpace.s6, bottom: widget.height * 0.25, child: Container(height: 1, color: k.borderSecondary)),
                if (empty) Center(child: Text(s.signHere, style: m.text(KashiText.bodySm, color: k.textTertiary))),
                CustomPaint(painter: _InkPainter(_strokes, k.textPrimary)),
              ]),
            ),
            ),
          ),
        ),
      ),
    ]);
  }
}

class _InkPainter extends CustomPainter {
  _InkPainter(this.strokes, this.color);
  final List<List<Offset>> strokes;
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    for (final s in strokes) {
      if (s.isEmpty) continue;
      if (s.length == 1) {
        canvas.drawCircle(s.first, 1.5, Paint()..color = color);
        continue;
      }
      final path = Path()..moveTo(s.first.dx, s.first.dy);
      // curves through the middle of each pair of points, so the line has no corners
      for (var i = 1; i < s.length; i++) {
        final mid = (s[i - 1] + s[i]) / 2;
        path.quadraticBezierTo(s[i - 1].dx, s[i - 1].dy, mid.dx, mid.dy);
      }
      path.lineTo(s.last.dx, s.last.dy);
      canvas.drawPath(path, p);
    }
  }

  @override
  bool shouldRepaint(_InkPainter old) => true;
}

// ─── lists ──────────────────────────────────────────────────────────────────────────────────────────────────

/// A list whose order the user changes: by dragging the handle, or with the up and down buttons for those who
/// cannot drag (`.k-sortable`).
class KashiSortableList<T> extends StatelessWidget {
  const KashiSortableList({super.key, required this.items, required this.idOf, required this.labelOf, required this.onReorder, this.itemBuilder, this.enabled = true});
  final List<T> items;
  final Object Function(T item) idOf;
  final String Function(T item) labelOf;
  final ValueChanged<List<T>> onReorder;
  final Widget Function(BuildContext context, T item)? itemBuilder;
  final bool enabled;
  void _move(int from, int to) {
    if (to < 0 || to >= items.length || from == to) return;
    final next = [...items];
    next.insert(to, next.removeAt(from));
    onReorder(next);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    return ReorderableListView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      buildDefaultDragHandles: false,
      itemCount: items.length,
      onReorder: (from, to) => _move(from, to > from ? to - 1 : to),
      proxyDecorator: (child, _, __) => Material(color: Colors.transparent, child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: KashiShadows.of(context).lg), child: child)),
      itemBuilder: (context, i) {
        final x = items[i], name = labelOf(x);
        return Padding(
          key: ValueKey(idOf(x)),
          padding: const EdgeInsets.only(bottom: KashiSpace.s2),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2, vertical: KashiSpace.s1),
            decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusMd), border: Border.all(color: k.borderSecondary)),
            child: Row(children: [
              if (enabled) ReorderableDragStartListener(index: i, child: ExcludeSemantics(child: MouseRegion(cursor: SystemMouseCursors.grab, child: Padding(padding: const EdgeInsets.all(KashiSpace.s1_5), child: CustomPaint(size: const Size(10, 16), painter: _GripPainter(k.textQuaternary)))))),
              const SizedBox(width: KashiSpace.s1),
              Expanded(child: itemBuilder?.call(context, x) ?? Text(name, style: m.text(KashiText.label, color: k.textPrimary))),
              if (enabled) ...[
                KashiIconAction(glyph: GlyphShape.chevronUp, label: '${s.moveUp}${s.listSeparator}$name', onTap: i > 0 ? () => _move(i, i - 1) : null),
                KashiIconAction(glyph: GlyphShape.chevronDown, label: '${s.moveDown}${s.listSeparator}$name', onTap: i < items.length - 1 ? () => _move(i, i + 1) : null),
              ],
            ]),
          ),
        );
      },
    );
  }
}

class _GripPainter extends CustomPainter {
  _GripPainter(this.color);
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 2; c++) {
        canvas.drawCircle(Offset(2 + c * 6, 2 + r * 6), 1.5, Paint()..color = color);
      }
    }
  }

  @override
  bool shouldRepaint(_GripPainter old) => old.color != color;
}

/// A list that asks for more near its end (`.k-infinite`), or with a button when [button] is on.
class KashiInfiniteList extends StatelessWidget {
  const KashiInfiniteList({super.key, required this.itemCount, required this.itemBuilder, required this.hasMore, required this.onLoadMore, this.loading = false, this.error = false, this.button = false, this.preload = 320, this.endMessage, this.padding, this.controller});
  final int itemCount;
  final IndexedWidgetBuilder itemBuilder;
  final bool hasMore, loading, error, button;

  /// called once for each page: set [loading] in it
  final VoidCallback onLoadMore;
  final double preload;
  final String? endMessage;
  final EdgeInsetsGeometry? padding;
  final ScrollController? controller;
  void _ask(ScrollMetrics x) {
    if (hasMore && !loading && !error && !button && x.extentAfter < preload) onLoadMore();
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), note = m.text(KashiText.bodySm, color: k.textTertiary);
    final Widget foot;
    if (error) {
      foot = Column(children: [Semantics(liveRegion: true, child: Text(s.loadFailed, style: note.copyWith(color: k.textError))), const SizedBox(height: KashiSpace.s2), KashiButton(onPressed: onLoadMore, label: s.retry, size: KashiButtonSize.sm)]);
    } else if (loading) {
      foot = Center(child: KashiSpinner(size: KashiSpinnerSize.md, label: s.loading));
    } else if (hasMore) {
      foot = button ? Center(child: KashiButton(onPressed: onLoadMore, label: s.showMore)) : const SizedBox(height: 24);
    } else {
      foot = Text(endMessage ?? s.endOfList, textAlign: TextAlign.center, style: note);
    }
    return NotificationListener<ScrollMetricsNotification>(
      onNotification: (e) {
        if (e.depth == 0) _ask(e.metrics); // not a row that scrolls inside an item
        return false;
      },
      child: NotificationListener<ScrollUpdateNotification>(
        onNotification: (e) {
          if (e.depth == 0) _ask(e.metrics);
          return false;
        },
        child: ListView.builder(controller: controller, padding: padding, itemCount: itemCount + 1, itemBuilder: (c, i) => i < itemCount ? itemBuilder(c, i) : Padding(padding: const EdgeInsets.all(KashiSpace.s4), child: foot)),
      ),
    );
  }
}

class KashiNotice {
  const KashiNotice({required this.id, required this.title, this.description, this.time, this.unread = false, this.icon});
  final String id, title;
  final String? description, time;
  final bool unread;
  final IconData? icon;
}

/// Notifications in a list, the unread ones marked, with "mark all as read" (`.k-notifications`).
class KashiNotificationList extends StatelessWidget {
  const KashiNotificationList({super.key, required this.items, this.onTap, this.onMarkAllRead, this.title});
  final List<KashiNotice> items;
  final ValueChanged<KashiNotice>? onTap;
  final VoidCallback? onMarkAllRead;
  final String? title;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), unread = items.where((x) => x.unread).length;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Row(children: [
        Flexible(child: Semantics(header: true, child: Text(title ?? s.toasts, style: m.text(KashiText.title, color: k.textPrimary)))),
        if (unread > 0) Padding(padding: const EdgeInsetsDirectional.only(start: KashiSpace.s2), child: KashiBadge(kashiDigits(context, unread), tone: KashiTone.brand, size: KashiBadgeSize.sm)),
        const Spacer(),
        if (onMarkAllRead != null && unread > 0) KashiButton(onPressed: onMarkAllRead, label: s.markAllRead, size: KashiButtonSize.sm, variant: KashiButtonVariant.tertiary),
      ]),
      const SizedBox(height: KashiSpace.s2),
      if (items.isEmpty) Padding(padding: const EdgeInsets.all(KashiSpace.s8), child: Text(s.noNotifications, textAlign: TextAlign.center, style: m.text(KashiText.bodySm, color: k.textTertiary))),
      for (final x in items)
        KashiPressable(
          onTap: onTap == null ? null : () => onTap!(x),
          semantics: (c) => Semantics(button: onTap != null, label: [if (x.unread) s.unread, x.title, if (x.description != null) x.description!, if (x.time != null) x.time!].join(s.listSeparator), onTap: onTap == null ? null : () => onTap!(x), child: ExcludeSemantics(child: c)),
          builder: (_, hover, focus, __) => Container(
            margin: const EdgeInsets.only(bottom: KashiSpace.s0_5),
            padding: const EdgeInsets.all(KashiSpace.s3),
            decoration: BoxDecoration(color: hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Container(width: 36, height: 36, decoration: BoxDecoration(color: x.unread ? k.bgBrandSubtle : k.bgSecondary, shape: BoxShape.circle), child: Icon(x.icon ?? Icons.notifications_none, size: 18, color: x.unread ? k.textBrand : k.textTertiary)),
              const SizedBox(width: KashiSpace.s3),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(x.title, style: m.text(KashiText.label, color: k.textPrimary).copyWith(fontWeight: x.unread ? KashiWeight.semibold : null)),
                  if (x.description != null) Text(x.description!, style: m.text(KashiText.bodySm, color: k.textTertiary)),
                  if (x.time != null) Text(x.time!, style: m.text(KashiText.caption, color: k.textTertiary)),
                ]),
              ),
              if (x.unread) Container(margin: const EdgeInsetsDirectional.only(start: KashiSpace.s2, top: 6), width: 8, height: 8, decoration: BoxDecoration(color: k.bgBrand, shape: BoxShape.circle)),
            ]),
          ),
        ),
    ]);
  }
}

/// A menu at any widget: a long press, or a right click (`.k-context-menu`).
class KashiContextMenu extends StatelessWidget {
  const KashiContextMenu({super.key, required this.items, required this.child, this.label});
  final List<KashiMenuEntry> items;
  final Widget child;
  final String? label;
  @override
  Widget build(BuildContext context) => KashiMenu(
        items: items,
        label: label,
        builder: (context, toggle, open) => Semantics(
          onLongPress: toggle,
          onLongPressHint: KashiStrings.of(context).menu,
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            excludeFromSemantics: true,
            onLongPress: () {
              HapticFeedback.mediumImpact();
              toggle();
            },
            onSecondaryTap: toggle,
            child: child,
          ),
        ),
      );
}

// ─── navigation ─────────────────────────────────────────────────────────────────────────────────────────────

class KashiNavItem {
  const KashiNavItem(this.label, {this.icon, this.badge, this.current = false, this.onTap, this.items = const []});
  final String label;
  final IconData? icon;
  final String? badge;
  final bool current;
  final VoidCallback? onTap;

  /// a submenu; the parent then opens and closes it
  final List<KashiNavItem> items;
}

/// The menu beside a wide app or in a drawer (`.k-sidenav`); [collapsed] leaves the icons, with names in tooltips.
class KashiSideNav extends StatefulWidget {
  const KashiSideNav({super.key, required this.sections, this.header, this.footer, this.collapsed = false, this.width = 256});

  /// (heading or null, items)
  final List<(String?, List<KashiNavItem>)> sections;
  final Widget? header, footer;
  final bool collapsed;
  final double width;
  @override
  State<KashiSideNav> createState() => _KashiSideNavState();
}

class _KashiSideNavState extends State<KashiSideNav> {
  final _toggled = <String, bool>{};
  static bool _has(KashiNavItem x) => x.current || x.items.any(_has);

  Widget _item(BuildContext context, KashiNavItem x, String path, int depth) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), sub = x.items.isNotEmpty && !widget.collapsed, open = _toggled[path] ?? _has(x), rtl = Directionality.of(context) == TextDirection.rtl;
    final tap = sub ? () => setState(() => _toggled[path] = !open) : x.onTap;
    final row = KashiPressable(
      onTap: tap,
      semantics: (c) => Semantics(button: true, selected: x.current, expanded: sub ? open : null, label: x.badge == null ? x.label : '${x.label}${s.listSeparator}${x.badge}', onTap: tap, child: ExcludeSemantics(child: c)),
      builder: (_, hover, focus, __) {
        final fg = x.current ? k.textBrand : hover ? k.textPrimary : k.textSecondary;
        return Container(
          constraints: const BoxConstraints(minHeight: 40),
          margin: const EdgeInsets.only(bottom: KashiSpace.s0_5),
          padding: EdgeInsetsDirectional.only(start: widget.collapsed ? 0 : KashiSpace.s3 + depth * KashiSpace.s5, end: widget.collapsed ? 0 : KashiSpace.s3),
          decoration: BoxDecoration(color: x.current ? k.bgBrandSubtle : hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
          child: widget.collapsed
              ? Center(child: x.icon == null ? Text(x.label.characters.first, style: m.text(KashiText.label, color: fg)) : Icon(x.icon, size: 20, color: fg))
              : Row(children: [
                  if (x.icon != null) ...[Icon(x.icon, size: 20, color: x.current ? k.textBrand : k.textTertiary), const SizedBox(width: KashiSpace.s3)],
                  Expanded(child: Text(x.label, style: m.text(KashiText.label, color: fg))),
                  if (x.badge != null) KashiBadge(x.badge!, size: KashiBadgeSize.sm, tone: x.current ? KashiTone.brand : KashiTone.neutral),
                  if (sub) KashiGlyph(open ? GlyphShape.chevronDown : rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, size: 16),
                ]),
        );
      },
    );
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      widget.collapsed ? Tooltip(message: x.label, excludeFromSemantics: true, child: row) : row,
      if (sub && open) for (final (i, c) in x.items.indexed) _item(context, c, '$path/$i', depth + 1),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: KashiStrings.of(context).navigation,
      child: AnimatedContainer(
        duration: kashiStill(context) ? Duration.zero : KashiMotion.normal,
        width: widget.collapsed ? 64 : widget.width,
        padding: const EdgeInsets.all(KashiSpace.s3),
        decoration: BoxDecoration(color: k.bgPrimary, border: BorderDirectional(end: BorderSide(color: k.borderSecondary))),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          if (widget.header != null) Padding(padding: const EdgeInsets.only(bottom: KashiSpace.s3), child: widget.header!),
          Expanded(
            child: ListView(padding: EdgeInsets.zero, children: [
              for (final (i, (heading, items)) in widget.sections.indexed) ...[
                if (heading != null && !widget.collapsed) Padding(padding: EdgeInsetsDirectional.fromSTEB(KashiSpace.s3, i == 0 ? 0 : KashiSpace.s4, KashiSpace.s3, KashiSpace.s1_5), child: Semantics(header: true, child: Text(heading, style: m.text(KashiText.caption, color: k.textTertiary)))),
                for (final (j, x) in items.indexed) _item(context, x, '$i/$j', 0),
              ],
            ]),
          ),
          if (widget.footer != null) Padding(padding: const EdgeInsets.only(top: KashiSpace.s3), child: widget.footer!),
        ]),
      ),
    );
  }
}

/// The bar at the top (`.k-navbar`): links where there is room, a menu button below [collapseBelow].
class KashiNavbar extends StatelessWidget implements PreferredSizeWidget {
  const KashiNavbar({super.key, required this.brand, this.links = const [], this.actions = const [], this.collapseBelow = 768, this.pill = false});
  final Widget brand;
  final List<KashiNavItem> links;
  final List<Widget> actions;
  final double collapseBelow;

  /// a pill behind the current link instead of a line under it
  final bool pill;
  @override
  Size get preferredSize => const Size.fromHeight(64);
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    return Material(
      color: k.bgPrimary,
      child: Container(
        decoration: BoxDecoration(border: Border(bottom: BorderSide(color: k.borderSecondary))),
        child: SafeArea(
          bottom: false,
          child: SizedBox(
            height: 63,
            child: LayoutBuilder(builder: (context, c) {
              final narrow = c.maxWidth < collapseBelow;
              return Padding(
                padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s4),
                child: Row(children: [
                  if (narrow && links.isNotEmpty)
                    Padding(
                      padding: const EdgeInsetsDirectional.only(end: KashiSpace.s2),
                      child: KashiMenu(label: s.menu, items: [for (final x in links) KashiMenuItem(x.label, icon: x.icon, onSelected: x.onTap)], builder: (_, toggle, __) => KashiIconAction(glyph: GlyphShape.menu, label: s.menu, size: 40, onTap: toggle)),
                    ),
                  Flexible(child: brand),
                  const SizedBox(width: KashiSpace.s6),
                  if (!narrow)
                    for (final x in links)
                      KashiPressable(
                        onTap: x.onTap,
                        semantics: (c) => Semantics(link: true, selected: x.current, label: x.label, onTap: x.onTap, child: ExcludeSemantics(child: c)),
                        builder: (_, hover, focus, __) => Container(
                          height: pill ? 36 : 63,
                          margin: const EdgeInsets.symmetric(horizontal: KashiSpace.s1),
                          padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s3),
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: pill && x.current ? k.bgBrandSubtle : null,
                            borderRadius: pill ? BorderRadius.circular(m.radiusFull) : null,
                            border: !pill && x.current ? Border(bottom: BorderSide(color: k.borderBrand, width: 2)) : null,
                            boxShadow: focus ? kashiRing(k.ringBrand, m) : null,
                          ),
                          child: Text(x.label, style: m.text(KashiText.label, color: x.current ? k.textBrand : hover ? k.textPrimary : k.textSecondary)),
                        ),
                      ),
                  const Spacer(),
                  for (final a in actions) Padding(padding: const EdgeInsetsDirectional.only(start: KashiSpace.s2), child: a),
                ]),
              );
            }),
          ),
        ),
      ),
    );
  }
}

// ─── invoice ────────────────────────────────────────────────────────────────────────────────────────────────

class KashiInvoiceParty {
  const KashiInvoiceParty(this.name, {this.economicCode, this.nationalId, this.phone, this.address});
  final String name;
  final String? economicCode, nationalId, phone, address;
}

class KashiInvoiceItem {
  const KashiInvoiceItem(this.description, {required this.quantity, required this.unitPrice, this.unit, this.discount = 0});
  final String description;
  final double quantity;
  final int unitPrice, discount;
  final String? unit;
  int get total => math.max(0, (quantity * unitPrice).round() - discount);
}

/// The sums of an invoice; tax is on the amount after discounts, rounded once.
({int subtotal, int discount, int vat, int payable}) kashiInvoiceTotals(List<KashiInvoiceItem> items, double vatRate) {
  final sub = items.fold(0, (a, x) => a + (x.quantity * x.unitPrice).round()), after = items.fold(0, (a, x) => a + x.total), vat = (after * vatRate / 100).round();
  return (subtotal: sub, discount: sub - after, vat: vat, payable: after + vat);
}

/// A sales invoice or a proforma (`.k-invoice`), with the payable amount in words. You give the tax rate of the
/// year; Kashi does not guess it.
class KashiInvoice extends StatelessWidget {
  const KashiInvoice({super.key, required this.number, required this.date, required this.seller, required this.buyer, required this.items, required this.vatRate, this.proforma = false, this.toman = false, this.note});
  final String number;
  final DateTime date;
  final KashiInvoiceParty seller, buyer;
  final List<KashiInvoiceItem> items;
  final double vatRate;
  final bool proforma, toman;
  final String? note;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), sum = kashiInvoiceTotals(items, vatRate), unit = toman ? s.toman : s.rial;
    final small = m.text(KashiText.caption, color: k.textTertiary), value = m.text(KashiText.label, color: k.textPrimary);
    String n(num v) => formatNumber(v, persianDigits: !s.en);
    Widget party(String role, KashiInvoiceParty p) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(role, style: small),
          Text(p.name, style: value.copyWith(fontWeight: KashiWeight.semibold)),
          for (final x in [if (p.nationalId != null) kashiDigits(context, p.nationalId!), if (p.economicCode != null) kashiDigits(context, p.economicCode!), if (p.phone != null) kashiDigits(context, p.phone!), if (p.address != null) p.address!]) Text(x, style: small),
        ]);
    Widget line(String label, String amount, {bool strong = false}) => MergeSemantics(
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: KashiSpace.s1),
            child: Row(children: [Expanded(child: Text(label, style: strong ? value.copyWith(fontWeight: KashiWeight.bold) : m.text(KashiText.bodySm, color: k.textSecondary))), Text(amount, style: strong ? m.text(KashiText.title, color: k.textBrand) : value)]),
          ),
        );
    final rule = Container(height: 1, margin: const EdgeInsets.symmetric(vertical: KashiSpace.s3), color: k.borderSecondary);
    return Container(
      padding: EdgeInsets.all(m.controlSurfacePaddingMd),
      decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusLg), border: Border.all(color: k.borderSecondary)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Expanded(child: Semantics(header: true, child: Text(proforma ? s.proforma : s.invoice, style: m.text(KashiText.title, color: k.textPrimary)))),
          Column(crossAxisAlignment: CrossAxisAlignment.end, children: [Text('${s.number}: ${kashiDigits(context, number)}', style: small), Text(formatJalali(date, english: s.en), style: small)]),
        ]),
        rule,
        Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Expanded(child: party(s.seller, seller)), const SizedBox(width: KashiSpace.s4), Expanded(child: party(s.buyer, buyer))]),
        rule,
        for (final x in items)
          MergeSemantics(
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: KashiSpace.s1_5),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Expanded(
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(x.description, style: value),
                    Text('${kashiDigits(context, x.quantity)}${x.unit == null ? '' : ' ${x.unit}'} × ${n(x.unitPrice)}${x.discount > 0 ? '${s.listSeparator}${s.discount} ${n(x.discount)}' : ''}', style: small),
                  ]),
                ),
                const SizedBox(width: KashiSpace.s3),
                Text(n(x.total), style: value),
              ]),
            ),
          ),
        rule,
        line(s.subtotal, n(sum.subtotal)),
        if (sum.discount > 0) line(s.discount, n(sum.discount)),
        line(s.vat(s.percent(kashiDigits(context, vatRate))), n(sum.vat)),
        line(s.payable, '${n(sum.payable)} $unit', strong: true),
        if (!s.en) Text('${numberToWords(sum.payable)} $unit', style: small),
        if (note != null) ...[rule, Text(note!, style: m.text(KashiText.bodySm, color: k.textSecondary))],
      ]),
    );
  }
}
