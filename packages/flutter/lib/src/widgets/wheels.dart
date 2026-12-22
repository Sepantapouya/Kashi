// Columns that turn under the finger, for a date or a time on a phone: wheel-picker.css and WheelPicker.tsx.
import 'dart:math' as math;
import 'dart:ui' show PointerDeviceKind;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'fields.dart';

/// One column of a [KashiWheelPicker].
class KashiWheelColumn {
  const KashiWheelColumn({required this.label, required this.options, required this.index, required this.onChanged});

  /// name for screen readers, such as "month"
  final String label;
  final List<String> options;

  /// the selected option
  final int index;
  final ValueChanged<int> onChanged;
}

/// Kashi's wheel picker, the same as `.k-wheels`: every column turns with a finger, a mouse or a wheel and stops
/// on an option. [KashiWheelColumn.onChanged] is called once the column rests. With a keyboard: ↑ ↓ one step,
/// PageUp and PageDown five, Home and End the ends, ← → the next column.
class KashiWheelPicker extends StatefulWidget {
  const KashiWheelPicker({super.key, required this.columns, required this.label, this.visible = 5, this.separator, this.disabled = false, this.textDirection});
  final List<KashiWheelColumn> columns;
  final String label;

  /// how many options are seen; odd
  final int visible;

  /// a text between columns, such as ":"
  final String? separator;
  final bool disabled;

  /// order of the columns; a time is always left to right
  final TextDirection? textDirection;
  @override
  State<KashiWheelPicker> createState() => _KashiWheelPickerState();
}

class _KashiWheelPickerState extends State<KashiWheelPicker> {
  final _nodes = <FocusNode>[];

  @override
  void dispose() {
    for (final n in _nodes) {
      n.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final dir = widget.textDirection ?? Directionality.of(context);
    while (_nodes.length < widget.columns.length) {
      _nodes.add(FocusNode());
    }
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.label,
      child: Directionality(
        textDirection: dir,
        child: Opacity(
          opacity: widget.disabled ? 0.5 : 1,
          child: IgnorePointer(
            ignoring: widget.disabled,
            child: Stack(alignment: Alignment.center, children: [
              // the band of the selected row, across all columns
              Positioned(left: 0, right: 0, child: Container(height: KashiComponent.wheelItemHeight, decoration: BoxDecoration(color: k.bgTertiary, borderRadius: BorderRadius.circular(m.radiusMd)))),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  for (final (i, c) in widget.columns.indexed) ...[
                    if (i > 0) const SizedBox(width: KashiSpace.s1),
                    if (i > 0 && widget.separator != null) ...[
                      ExcludeSemantics(child: Text(widget.separator!, style: TextStyle(fontFamily: m.fontFamily, fontSize: m.fontSizeMd, fontWeight: KashiWeight.semibold, color: k.textPrimary))),
                      const SizedBox(width: KashiSpace.s1),
                    ],
                    Flexible(
                      child: _Wheel(
                        column: c,
                        visible: widget.visible,
                        disabled: widget.disabled,
                        node: _nodes[i],
                        onSide: (left) {
                          final to = i + (left == (dir == TextDirection.rtl) ? 1 : -1);
                          if (to >= 0 && to < widget.columns.length) _nodes[to].requestFocus();
                        },
                      ),
                    ),
                  ],
                ]),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

class _Wheel extends StatefulWidget {
  const _Wheel({required this.column, required this.visible, required this.disabled, required this.node, required this.onSide});
  final KashiWheelColumn column;
  final int visible;
  final bool disabled;
  final FocusNode node;
  final void Function(bool left) onSide;
  @override
  State<_Wheel> createState() => _WheelState();
}

class _WheelState extends State<_Wheel> {
  late final _c = FixedExtentScrollController(initialItem: _index);
  bool _focus = false;

  int get _index => widget.column.options.isEmpty ? 0 : widget.column.index.clamp(0, widget.column.options.length - 1);

  @override
  void didUpdateWidget(_Wheel old) {
    super.didUpdateWidget(old);
    if (old.column.index != widget.column.index || old.column.options.length != widget.column.options.length) _sync();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  // after the coming frame; asks for one, as nothing else may
  void _next(VoidCallback fn) {
    WidgetsBinding.instance.addPostFrameCallback((_) => fn());
    WidgetsBinding.instance.ensureVisualUpdate();
  }

  // to the real value; also after a pick that the parent did not take (min and max)
  void _sync() => _next(() {
        if (!mounted || !_c.hasClients || _c.position.isScrollingNotifier.value || (_c.offset - _index * KashiComponent.wheelItemHeight).abs() < 1) return;
        if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) {
          _c.jumpToItem(_index);
        } else {
          _c.animateToItem(_index, duration: KashiMotion.slow, curve: KashiMotion.standard);
        }
      });

  void _pick(int i) {
    final n = widget.column.options.length;
    if (widget.disabled || n == 0) return;
    final to = i.clamp(0, n - 1);
    if (to != _index) widget.column.onChanged(to);
    _sync();
  }

  KeyEventResult _key(FocusNode _, KeyEvent e) {
    if (e is KeyUpEvent) return KeyEventResult.ignored;
    final k = e.logicalKey;
    if (k == LogicalKeyboardKey.arrowLeft || k == LogicalKeyboardKey.arrowRight) {
      widget.onSide(k == LogicalKeyboardKey.arrowLeft);
      return KeyEventResult.handled;
    }
    final to = switch (k) {
      LogicalKeyboardKey.arrowDown => _index + 1,
      LogicalKeyboardKey.arrowUp => _index - 1,
      LogicalKeyboardKey.pageDown => _index + 5,
      LogicalKeyboardKey.pageUp => _index - 5,
      LogicalKeyboardKey.home => 0,
      LogicalKeyboardKey.end => widget.column.options.length - 1,
      _ => null,
    };
    if (to == null) return KeyEventResult.ignored;
    _pick(to);
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final o = widget.column.options, n = o.length, at = _index;
    const h = KashiComponent.wheelItemHeight;
    final calm = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final height = h * widget.visible;
    // as wide as the longest option, at least --k-wheel-column-width
    final style = TextStyle(fontFamily: m.fontFamily, fontSize: m.fontSizeLg, fontWeight: KashiWeight.semibold, height: 1);
    var width = KashiComponent.wheelColumnWidth;
    if (n > 0) {
      final longest = o.reduce((a, b) => b.length > a.length ? b : a);
      final p = TextPainter(text: TextSpan(text: longest, style: style), textDirection: Directionality.of(context), textScaler: MediaQuery.textScalerOf(context), maxLines: 1)..layout();
      width = math.max(width, p.width + KashiSpace.s4 + KashiSpace.s2);
      p.dispose();
    }
    return Semantics(
      container: true,
      label: widget.column.label,
      value: n == 0 ? null : o[at],
      increasedValue: at + 1 < n ? o[at + 1] : null,
      decreasedValue: at > 0 ? o[at - 1] : null,
      onIncrease: !widget.disabled && at + 1 < n ? () => _pick(at + 1) : null,
      onDecrease: !widget.disabled && at > 0 ? () => _pick(at - 1) : null,
      enabled: !widget.disabled,
      child: ExcludeSemantics(
        child: Focus(
          focusNode: widget.node,
          canRequestFocus: !widget.disabled,
          onFocusChange: (v) => setState(() => _focus = v),
          onKeyEvent: _key,
          child: SizedBox(
            width: width,
            height: height,
            child: Stack(alignment: Alignment.center, children: [
              if (_focus && FocusManager.instance.highlightMode == FocusHighlightMode.traditional)
                Container(height: h, decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusMd), border: Border.all(color: k.ringBrand, width: m.controlRingWidth))),
              ShaderMask(
                blendMode: BlendMode.dstIn,
                shaderCallback: (r) => const LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, colors: [Color(0x00000000), Color(0xFF000000), Color(0xFF000000), Color(0x00000000)], stops: [0, 0.35, 0.65, 1]).createShader(r),
                child: ScrollConfiguration(
                  // a mouse can drag the wheel too
                  behavior: ScrollConfiguration.of(context).copyWith(scrollbars: false, overscroll: false, dragDevices: PointerDeviceKind.values.toSet()),
                  child: NotificationListener<ScrollEndNotification>(
                    onNotification: (e) {
                      _next(() => mounted && _c.hasClients ? _pick(_c.selectedItem) : null);
                      return true;
                    },
                    child: GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTapUp: (d) {
                        widget.node.requestFocus();
                        _pick(_c.selectedItem + ((d.localPosition.dy - height / 2) / h).round());
                      },
                      child: ListWheelScrollView.useDelegate(
                        controller: _c,
                        itemExtent: h,
                        diameterRatio: calm ? 100 : 1.6,
                        physics: const FixedExtentScrollPhysics(),
                        childDelegate: ListWheelChildBuilderDelegate(
                          childCount: n,
                          builder: (_, i) => Center(child: Text(o[i], maxLines: 1, softWrap: false, style: style.copyWith(fontWeight: i == at ? KashiWeight.semibold : KashiWeight.regular, color: i == at ? k.textPrimary : k.textTertiary))),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// A Jalali date on three wheels: day, month and year. Month lengths and leap years are worked out; "31" in a
/// 30-day month becomes the 30th. Without a [value] it starts on today and calls [onChanged] only when turned.
class JalaliWheelPicker extends StatelessWidget {
  const JalaliWheelPicker({super.key, required this.value, required this.onChanged, this.min, this.max, this.visible = 5, this.disabled = false, this.persianDigits, this.label});
  final DateTime? value;
  final ValueChanged<DateTime> onChanged;

  /// 100 years ago by default
  final DateTime? min;

  /// ten years ahead by default
  final DateTime? max;
  final int visible;
  final bool disabled;

  /// null follows the locale
  final bool? persianDigits;
  final String? label;

  static int _day(DateTime d) => d.year * 10000 + d.month * 100 + d.day;

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    String f(int n) => persianDigits ?? !s.en ? toFaDigits(n) : '$n';
    final today = DateTime.now(), jy = toJalali(today).year;
    final lo = min ?? toGregorian(jy - 100, 1, 1), hi = max ?? toGregorian(jy + 10, 12, 29);
    DateTime clamp(DateTime d) => _day(d) < _day(lo) ? lo : _day(d) > _day(hi) ? hi : d;
    final cur = toJalali(clamp(value ?? today));
    final first = toJalali(lo).year, last = math.max(first, toJalali(hi).year);
    void set(int y, int mo, int d) {
      final g = clamp(toGregorian(y, mo, math.min(d, jalaliMonthLength(y, mo))));
      // the hour is kept, for a time wheel next to this one
      onChanged(value == null ? DateTime(g.year, g.month, g.day) : DateTime(g.year, g.month, g.day, value!.hour, value!.minute));
    }

    return KashiWheelPicker(
      label: label ?? s.date,
      visible: visible,
      disabled: disabled,
      columns: [
        KashiWheelColumn(label: s.day, options: [for (var d = 1; d <= jalaliMonthLength(cur.year, cur.month); d++) f(d)], index: cur.day - 1, onChanged: (i) => set(cur.year, cur.month, i + 1)),
        KashiWheelColumn(label: s.month, options: s.en ? jalaliMonthsEn : jalaliMonths, index: cur.month - 1, onChanged: (i) => set(cur.year, i + 1, cur.day)),
        KashiWheelColumn(label: s.year, options: [for (var y = first; y <= last; y++) f(y)], index: cur.year - first, onChanged: (i) => set(first + i, cur.month, cur.day)),
      ],
    );
  }
}

/// A 24-hour time on two wheels, always left to right. [step] is the minute step.
class KashiTimeWheelPicker extends StatelessWidget {
  const KashiTimeWheelPicker({super.key, required this.value, required this.onChanged, this.step = 1, this.visible = 5, this.disabled = false, this.persianDigits, this.label});
  final TimeOfDay? value;
  final ValueChanged<TimeOfDay> onChanged;
  final int step, visible;
  final bool disabled;
  final bool? persianDigits;
  final String? label;

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    String f(int n) {
      final t = n.toString().padLeft(2, '0');
      return persianDigits ?? !s.en ? toFaDigits(t) : t;
    }

    final by = step.clamp(1, 30);
    final v = value ?? TimeOfDay.now();
    final minutes = [for (var i = 0; i < 60; i += by) i];
    final at = math.min((v.minute / by).round(), minutes.length - 1);
    return KashiWheelPicker(
      label: label ?? s.time,
      visible: visible,
      disabled: disabled,
      separator: ':',
      textDirection: TextDirection.ltr,
      columns: [
        KashiWheelColumn(label: s.hour, options: [for (var h = 0; h < 24; h++) f(h)], index: v.hour, onChanged: (i) => onChanged(TimeOfDay(hour: i, minute: minutes[at]))),
        KashiWheelColumn(label: s.minute, options: [for (final x in minutes) f(x)], index: at, onChanged: (i) => onChanged(TimeOfDay(hour: v.hour, minute: minutes[i]))),
      ],
    );
  }
}
