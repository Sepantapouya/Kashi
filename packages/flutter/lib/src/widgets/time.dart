import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'controls.dart' show kashiLine;
import 'fields.dart';
import 'jalali.dart';
import 'shared.dart';
import 'surfaces.dart';

enum KashiClockView { hour, minute }

String _two(int n) => n.toString().padLeft(2, '0');
int _mins(TimeOfDay t) => t.hour * 60 + t.minute;
TimeOfDay _tod(int m) => TimeOfDay(hour: m ~/ 60, minute: m % 60);

/// Kashi's 24-hour clock face, the same as `.k-clock` (React `TimeClock`): a header with the hour and minute
/// (30/600, the active one on `bg-brand-subtle`), and a 256px dial with 1–12 on the inner ring and 00, 13–23 on the
/// outer ring, then the minutes in fives. Tap or drag to choose, the hour view moves on to minutes, and the keyboard
/// works like the web: ↑→ next, ↓← previous, Home/End, Enter.
class KashiTimeClock extends StatefulWidget {
  const KashiTimeClock({super.key, this.value, this.onChanged, this.onComplete, this.view, this.onViewChange, this.step = 5, this.min, this.max, this.persianDigits = true, this.autofocus = false});
  final TimeOfDay? value;
  final ValueChanged<TimeOfDay>? onChanged;
  /// a minute was chosen (released, or Enter in the minute view)
  final ValueChanged<TimeOfDay>? onComplete;
  final KashiClockView? view;
  final ValueChanged<KashiClockView>? onViewChange;
  final int step;
  final TimeOfDay? min, max;
  final bool persianDigits, autofocus;
  // TimeClock.tsx: ring radii in % of the dial; time-picker.css: --_num 2.25rem, the centre 0.5rem
  static const double outer = 0.40, inner = 0.26;
  static const double numSize = KashiSpace.s8 + KashiSpace.s1, centerSize = KashiSpace.s2;
  @override
  State<KashiTimeClock> createState() => _KashiTimeClockState();
}

class _KashiTimeClockState extends State<KashiTimeClock> {
  KashiClockView _innerView = KashiClockView.hour;
  KashiClockView get _view => widget.view ?? _innerView;
  // what the finger chose last; the parent may not have rebuilt with it yet
  TimeOfDay? _hit;
  bool _focus = false;

  int get _lo => widget.min == null ? 0 : _mins(widget.min!);
  int get _hi => widget.max == null ? 24 * 60 - 1 : _mins(widget.max!);
  bool _hourOk(int h) => h * 60 + 59 >= _lo && h * 60 <= _hi;
  bool _minuteOk(int h, int m) => h * 60 + m >= _lo && h * 60 + m <= _hi;
  static bool _isInner(int h) => h >= 1 && h <= 12;

  void _setView(KashiClockView v) {
    if (widget.view == null) setState(() => _innerView = v);
    widget.onViewChange?.call(v);
  }

  TimeOfDay _set(int mins) {
    final t = _tod(mins.clamp(_lo, _hi));
    if (widget.value == null || _mins(widget.value!) != _mins(t)) widget.onChanged?.call(t);
    return t;
  }

  TimeOfDay? _fromPoint(Offset p, double size) {
    final c = size / 2;
    final dx = p.dx - c, dy = p.dy - c;
    final angle = math.atan2(dx, -dy) * 180 / math.pi + 360;
    final dist = math.sqrt(dx * dx + dy * dy) / size;
    final cur = widget.value;
    if (_view == KashiClockView.hour) {
      final i = (angle / 30).round() % 12;
      final h = dist < (KashiTimeClock.outer + KashiTimeClock.inner) / 2 ? (i == 0 ? 12 : i) : (i == 0 ? 0 : i + 12);
      if (!_hourOk(h)) return null;
      return _set(h * 60 + (cur?.minute ?? 0));
    }
    final m = (((angle / 6).round() / widget.step).round() * widget.step) % 60;
    final h = cur?.hour ?? _lo ~/ 60;
    if (!_minuteOk(h, m)) return null;
    return _set(h * 60 + m);
  }

  KeyEventResult _key(FocusNode _, KeyEvent e) {
    if (e is KeyUpEvent) return KeyEventResult.ignored;
    final k = e.logicalKey, cur = widget.value;
    if (k == LogicalKeyboardKey.enter || k == LogicalKeyboardKey.space) {
      if (cur != null) _view == KashiClockView.hour ? _setView(KashiClockView.minute) : widget.onComplete?.call(cur);
      return KeyEventResult.handled;
    }
    final base = cur == null ? _lo : _mins(cur);
    final up = k == LogicalKeyboardKey.arrowUp || k == LogicalKeyboardKey.arrowRight;
    final down = k == LogicalKeyboardKey.arrowDown || k == LogicalKeyboardKey.arrowLeft;
    int next;
    if (_view == KashiClockView.hour) {
      final hh = base ~/ 60;
      if (up || down) {
        var n = hh;
        for (var i = 0; i < 24; i++) {
          n = (n + (up ? 1 : 23)) % 24;
          if (_hourOk(n)) break;
        }
        next = n * 60 + base % 60;
      } else if (k == LogicalKeyboardKey.home) {
        next = _lo;
      } else if (k == LogicalKeyboardKey.end) {
        next = _hi ~/ 60 * 60 + base % 60;
      } else {
        return KeyEventResult.ignored;
      }
    } else {
      final mm = base % 60, hh = base - mm, st = widget.step;
      if (up) {
        next = hh + ((mm ~/ st) * st + st) % 60;
      } else if (down) {
        next = hh + (((mm / st).ceil() * st - st + 60) % 60);
      } else if (k == LogicalKeyboardKey.home) {
        next = hh;
      } else if (k == LogicalKeyboardKey.end) {
        next = hh + (59 ~/ st) * st;
      } else {
        return KeyEventResult.ignored;
      }
    }
    _set(next);
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    String f(String v) => widget.persianDigits ? toFaDigits(v) : v;
    final cur = widget.value;
    final h = cur?.hour, mi = cur?.minute;
    final hourView = _view == KashiClockView.hour;
    const size = KashiComponent.clockSize, numSize = KashiTimeClock.numSize;

    // .k-clock__unit: min 3.5rem, padding 4 × 8, 30/600 at line-height 1.1, radius md
    Widget unit(String text, bool pressed, String label, VoidCallback onTap) => _ClockUnit(text: text, pressed: pressed, label: label, onTap: onTap);
    final unitStyle = m.text(KashiText.heading).copyWith(fontSize: m.fontSizeXl3, fontWeight: KashiWeight.semibold, fontFeatures: const [FontFeature.tabularFigures()]);

    final nums = <Widget>[];
    void addNum(int v, String label, double angle, double r, bool outerRing, bool on, bool off) {
      final rad = angle * math.pi / 180;
      final cx = size / 2 + math.sin(rad) * r * size, cy = size / 2 - math.cos(rad) * r * size;
      final style = m.text(KashiText.body).copyWith(
            fontWeight: on ? KashiWeight.semibold : KashiWeight.medium,
            fontSize: hourView && outerRing ? m.fontSizeSm : m.fontSizeMd,
            color: on ? k.textOnBrand : off ? k.textQuaternary : outerRing ? k.textSecondary : k.textPrimary,
            decoration: off ? TextDecoration.lineThrough : null,
            decorationColor: k.textQuaternary,
            fontFeatures: const [FontFeature.tabularFigures()],
          );
      nums.add(Positioned(left: cx - numSize / 2, top: cy - numSize / 2, width: numSize, height: numSize, child: Center(child: Text(f(label), style: style))));
    }

    if (hourView) {
      for (var hh = 0; hh < 24; hh++) {
        addNum(hh, hh == 0 ? '00' : '$hh', (hh % 12) * 30, _isInner(hh) ? KashiTimeClock.inner : KashiTimeClock.outer, !_isInner(hh), h == hh, !_hourOk(hh));
      }
    } else {
      for (var i = 0; i < 12; i++) {
        addNum(i * 5, _two(i * 5), i * 30.0, KashiTimeClock.outer, true, mi == i * 5, h != null && !_minuteOk(h, i * 5));
      }
    }
    final handAngle = cur == null ? null : hourView ? (h! % 12) * 30.0 : mi! * 6.0;
    final handR = (hourView && h != null && _isInner(h) ? KashiTimeClock.inner : KashiTimeClock.outer) * size;
    final free = !hourView && mi != null && mi % 5 != 0;

    void done() {
      final t = _hit;
      if (t == null) return; // an hour outside min and max
      hourView ? _setView(KashiClockView.minute) : widget.onComplete?.call(t);
    }

    final dial = Focus(
      autofocus: widget.autofocus,
      onKeyEvent: _key,
      onFocusChange: (v) => setState(() => _focus = v),
      child: Semantics(
        slider: true,
        label: hourView ? s.hour : s.minute,
        value: cur == null ? null : f('${_two(cur.hour)}:${_two(cur.minute)}'),
        child: GestureDetector(
          onPanDown: (d) => _hit = _fromPoint(d.localPosition, size),
          onPanUpdate: (d) => _hit = _fromPoint(d.localPosition, size) ?? _hit,
          onPanEnd: (_) => done(),
          // inside a scroll view a tap never becomes a pan
          onTapUp: (_) => done(),
          child: Container(
            width: size,
            height: size,
            decoration: BoxDecoration(color: k.bgSecondary, shape: BoxShape.circle, boxShadow: _focus ? kashiRing(k.ringBrand, m) : null),
            child: Directionality(
              textDirection: TextDirection.ltr,
              child: Stack(clipBehavior: Clip.none, children: [
                if (handAngle != null)
                  Positioned.fill(
                    child: CustomPaint(painter: _HandPainter(angle: handAngle, length: handR, head: numSize, color: k.bgBrand, free: free, dot: k.textOnBrand)),
                  ),
                Positioned(
                  left: (size - KashiTimeClock.centerSize) / 2,
                  top: (size - KashiTimeClock.centerSize) / 2,
                  child: Container(width: KashiTimeClock.centerSize, height: KashiTimeClock.centerSize, decoration: BoxDecoration(color: k.bgBrand, shape: BoxShape.circle)),
                ),
                ...nums,
              ]),
            ),
          ),
        ),
      ),
    );

    return Semantics(
      container: true,
      label: s.clock,
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        Directionality(
          textDirection: TextDirection.ltr,
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            unit(h == null ? '--' : f(_two(h)), hourView, h == null ? s.hour : '${s.hour} ${f(_two(h))}', () => _setView(KashiClockView.hour)),
            const SizedBox(width: KashiSpace.s1),
            ExcludeSemantics(child: Text(':', style: unitStyle.copyWith(height: 1, color: k.textTertiary))),
            const SizedBox(width: KashiSpace.s1),
            unit(mi == null ? '--' : f(_two(mi)), !hourView, mi == null ? s.minute : '${s.minute} ${f(_two(mi))}', () => _setView(KashiClockView.minute)),
          ]),
        ),
        const SizedBox(height: KashiSpace.s3),
        dial,
      ]),
    );
  }
}

class _ClockUnit extends StatefulWidget {
  const _ClockUnit({required this.text, required this.pressed, required this.label, required this.onTap});
  final String text, label;
  final bool pressed;
  final VoidCallback onTap;
  @override
  State<_ClockUnit> createState() => _ClockUnitState();
}

class _ClockUnitState extends State<_ClockUnit> {
  bool _hover = false, _focus = false;
  // time-picker.css .k-clock__unit: line-height 1.1, min-inline-size 3.5rem
  static const double _leading = 1.1, _minWidth = KashiSpace.s12 + KashiSpace.s2;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final style = m.text(KashiText.heading).copyWith(
          fontSize: m.fontSizeXl3,
          fontWeight: KashiWeight.semibold,
          height: _leading,
          leadingDistribution: TextLeadingDistribution.even,
          fontFeatures: const [FontFeature.tabularFigures()],
          color: widget.pressed ? k.textBrand : _hover ? k.textSecondary : k.textTertiary,
        );
    return Semantics(
      button: true,
      toggled: widget.pressed,
      label: widget.label,
      child: FocusableActionDetector(
        mouseCursor: SystemMouseCursors.click,
        onShowHoverHighlight: (v) => setState(() => _hover = v),
        onShowFocusHighlight: (v) => setState(() => _focus = v),
        actions: {ActivateIntent: CallbackAction<ActivateIntent>(onInvoke: (_) => widget.onTap())},
        child: GestureDetector(
          onTap: widget.onTap,
          child: Container(
            constraints: const BoxConstraints(minWidth: _minWidth),
            padding: const EdgeInsets.symmetric(vertical: KashiSpace.s1, horizontal: KashiSpace.s2),
            decoration: BoxDecoration(
              color: widget.pressed ? k.bgBrandSubtle : _hover ? k.bgHover : null,
              borderRadius: BorderRadius.circular(m.radiusMd),
              boxShadow: _focus ? kashiRing(k.ringBrand, m) : null,
            ),
            alignment: Alignment.center,
            child: ExcludeSemantics(child: Text(widget.text, style: style)),
          ),
        ),
      ),
    );
  }
}

class _HandPainter extends CustomPainter {
  _HandPainter({required this.angle, required this.length, required this.head, required this.color, required this.free, required this.dot});
  final double angle, length, head;
  final Color color, dot;
  final bool free;
  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final rad = angle * math.pi / 180;
    final tip = c + Offset(math.sin(rad) * length, -math.cos(rad) * length);
    canvas.drawLine(c, tip, Paint()
      ..color = color
      ..strokeWidth = KashiSpace.s0_5);
    canvas.drawCircle(tip, head / 2, Paint()..color = color);
    // [data-free]: radial-gradient(circle, on-brand 0 3px, brand 3.5px)
    if (free) canvas.drawCircle(tip, 3, Paint()..color = dot);
  }

  @override
  bool shouldRepaint(_HandPainter o) => o.angle != angle || o.length != length || o.color != color || o.free != free;
}

/// The floating panel of the date and time pickers (`.k-datepicker__popover`): 16px padding, radius xl, a hairline
/// border and shadow xl, over a dimmed page; tapping outside or Esc closes it with null.
Future<T?> showKashiPopover<T>(BuildContext context, WidgetBuilder builder) {
  final dark = Theme.of(context).brightness == Brightness.dark;
  return showDialog<T>(
    context: context,
    barrierColor: Colors.black.withValues(alpha: dark ? 0.5 : 0.25),
    builder: (ctx) => Center(
      child: Material(
        type: MaterialType.transparency,
        child: KashiPopIn(
          child: Container(
            padding: const EdgeInsets.all(KashiSpace.s4),
            constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(ctx).width - KashiSpace.s8),
            decoration: kashiPanel(ctx, radius: KashiMetrics.of(ctx).radiusXl, shadow: KashiShadows.of(ctx).xl),
            child: builder(ctx),
          ),
        ),
      ),
    ),
  );
}

/// Opens the clock in Kashi's popover with «اکنون» and «تأیید» under it (`.k-timepicker__footer`). Changes are a
/// draft until «تأیید»; Esc or a tap outside returns null.
Future<TimeOfDay?> showKashiTimePicker(BuildContext context, {TimeOfDay? initialTime, int step = 5, TimeOfDay? min, TimeOfDay? max, bool persianDigits = true, bool showNow = true}) {
  return showKashiPopover<TimeOfDay>(context, (ctx) {
    var draft = initialTime;
    var view = KashiClockView.hour;
    return StatefulBuilder(builder: (ctx, set) {
      final s = KashiStrings.of(ctx), k = ctx.kashi;
      return IntrinsicWidth(
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          KashiTimeClock(
            value: draft,
            view: view,
            step: step,
            min: min,
            max: max,
            persianDigits: persianDigits,
            autofocus: true,
            onViewChange: (v) => set(() => view = v),
            onChanged: (t) => set(() => draft = t),
          ),
          const SizedBox(height: KashiSpace.s3),
          Container(
            padding: const EdgeInsets.only(top: KashiSpace.s3),
            decoration: BoxDecoration(border: Border(top: BorderSide(color: k.borderSecondary))),
            child: Row(children: [
              if (showNow)
                KashiButton(
                  variant: KashiButtonVariant.link,
                  label: s.now,
                  onPressed: () {
                    final n = TimeOfDay.now();
                    final st = math.max(1, step), now = n.hour * 60 + n.minute, near = (now / st).round() * st;
                    // 23:58 stays today, and «now» keeps inside min and max
                    var mins = near < 24 * 60 ? near : now ~/ st * st;
                    if (max != null) mins = math.min(mins, _mins(max));
                    if (min != null) mins = math.max(mins, _mins(min));
                    set(() => draft = _tod(mins));
                  },
                ),
              const Spacer(),
              KashiButton(variant: KashiButtonVariant.primary, size: KashiButtonSize.sm, label: s.confirm, onPressed: draft == null ? null : () => Navigator.pop(ctx, draft)),
            ]),
          ),
        ]),
      );
    });
  });
}

/// The time field, the same as the web TimePicker: type `۰۹:۳۰` (the colon is added for you) or open the clock
/// with the button at the end. ↑↓ change the minutes by [step].
class KashiTimeField extends StatefulWidget {
  const KashiTimeField({super.key, this.label, this.hint, this.error, this.value, this.onChanged, this.step = 5, this.min, this.max, this.persianDigits = true, this.required = false});
  final String? label, hint, error;
  final TimeOfDay? value;
  final ValueChanged<TimeOfDay?>? onChanged;
  final int step;
  final TimeOfDay? min, max;
  final bool persianDigits, required;
  @override
  State<KashiTimeField> createState() => _KashiTimeFieldState();
}

class _KashiTimeFieldState extends State<KashiTimeField> {
  late final TextEditingController _c = TextEditingController(text: _show(widget.value));
  TimeOfDay? _v;

  @override
  void initState() {
    super.initState();
    _v = widget.value;
  }

  @override
  void didUpdateWidget(KashiTimeField old) {
    super.didUpdateWidget(old);
    if (widget.value == old.value || widget.value == _v) return;
    _v = widget.value;
    _c.text = _show(_v);
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  String _show(TimeOfDay? t) {
    if (t == null) return '';
    final v = '${_two(t.hour)}:${_two(t.minute)}';
    return widget.persianDigits ? toFaDigits(v) : v;
  }

  void _commit(TimeOfDay? t) {
    setState(() => _v = t);
    _c.text = _show(t);
    widget.onChanged?.call(t);
  }

  void _bump(int dir) {
    final base = _v == null ? 0 : _mins(_v!), next = base + dir * widget.step;
    if (widget.min == null && widget.max == null) return _commit(_tod((next + 24 * 60) % (24 * 60)));
    final lo = widget.min == null ? 0 : _mins(widget.min!), hi = widget.max == null ? 24 * 60 - 1 : _mins(widget.max!);
    _commit(_tod(next.clamp(lo, math.max(lo, hi))));
  }

  /// leaving the field: "9:30", "930" and "9" are times too, as on the web; anything else goes back
  void _settle() {
    final d = onlyDigits(_c.text);
    if (d.isEmpty || d.length == 4 && _v != null && d == onlyDigits(_show(_v))) return;
    final h = int.parse(d.length <= 2 ? d : d.substring(0, d.length - 2)), mm = d.length <= 2 ? 0 : int.parse(d.substring(d.length - 2));
    h < 24 && mm < 60 ? _commit(TimeOfDay(hour: h, minute: mm)) : setState(() => _c.text = _show(_v));
  }

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context), k = context.kashi, m = KashiMetrics.of(context);
    final body = m.text(KashiText.body, color: k.textPrimary).copyWith(leadingDistribution: TextLeadingDistribution.even);
    Future<void> open() async {
      final t = await showKashiTimePicker(context, initialTime: _v, step: widget.step, min: widget.min, max: widget.max, persianDigits: widget.persianDigits);
      if (t != null && mounted) _commit(t);
    }

    return KashiField(
      label: widget.label ?? s.time,
      hint: widget.hint,
      error: widget.error,
      required: widget.required,
      builder: (context, decoration) => CallbackShortcuts(
        bindings: {
          const SingleActivator(LogicalKeyboardKey.arrowUp): () => _bump(1),
          const SingleActivator(LogicalKeyboardKey.arrowDown): () => _bump(-1),
        },
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onFocusChange: (on) => on ? null : _settle(),
          child: TextField(
          controller: _c,
          onSubmitted: (_) => _settle(),
          keyboardType: TextInputType.datetime,
          textDirection: TextDirection.ltr,
          textAlign: TextAlign.end,
          style: body,
          inputFormatters: [_TimeFormatter(widget.persianDigits)],
          onChanged: (v) {
            final d = onlyDigits(v);
            if (d.length == 4) {
              final hh = int.parse(d.substring(0, 2)), mm = int.parse(d.substring(2));
              if (hh < 24 && mm < 60) {
                setState(() => _v = TimeOfDay(hour: hh, minute: mm));
                widget.onChanged?.call(_v);
              }
            } else if (d.isEmpty) {
              setState(() => _v = null);
              widget.onChanged?.call(null);
            }
          },
          decoration: decoration.copyWith(
            hintText: widget.persianDigits ? '۰۹:۳۰' : '09:30',
            hintTextDirection: TextDirection.ltr,
            hintStyle: body.copyWith(color: k.textTertiary),
            suffixIcon: Padding(
              padding: const EdgeInsetsDirectional.only(start: KashiSpace.s2, end: KashiSpace.s2),
              child: _ActionIcon(icon: Icons.schedule, label: s.openClock, onTap: open),
            ),
            suffixIconConstraints: const BoxConstraints(),
          ),
        ),
        ),
      ),
    );
  }
}

/// `.k-input__action`: a 28px button inside a field, radius sm, tertiary (primary on hover).
class _ActionIcon extends StatefulWidget {
  const _ActionIcon({required this.icon, required this.label, required this.onTap});
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  @override
  State<_ActionIcon> createState() => _ActionIconState();
}

class _ActionIconState extends State<_ActionIcon> {
  bool _hover = false;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    return Semantics(
      button: true,
      label: widget.label,
      child: Tooltip(
        message: widget.label,
        child: MouseRegion(
          cursor: SystemMouseCursors.click,
          onEnter: (_) => setState(() => _hover = true),
          onExit: (_) => setState(() => _hover = false),
          child: GestureDetector(
            onTap: widget.onTap,
            child: Container(
              width: KashiControl.heightXs,
              height: KashiControl.heightXs,
              decoration: BoxDecoration(color: _hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusSm)),
              child: Icon(widget.icon, size: m.controlActionIconSize, color: _hover ? k.textPrimary : k.textTertiary),
            ),
          ),
        ),
      ),
    );
  }
}

class _TimeFormatter extends TextInputFormatter {
  _TimeFormatter(this.persian);
  final bool persian;
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    var d = onlyDigits(newValue.text);
    if (d.length > 4) d = d.substring(0, 4);
    var out = d.length > 2 ? '${d.substring(0, 2)}:${d.substring(2)}' : d;
    if (persian) out = toFaDigits(out);
    // the caret stays after the same digit, so the hour can be corrected without jumping to the end
    final sel = newValue.selection.extentOffset;
    final before = sel < 0 || sel >= newValue.text.length ? 4 : onlyDigits(newValue.text.substring(0, sel)).length;
    final at = before >= d.length ? out.length : before > 2 ? before + 1 : before;
    return TextEditingValue(text: out, selection: TextSelection.collapsed(offset: at));
  }
}

bool _sameDay(DateTime a, DateTime b) => a.year == b.year && a.month == b.month && a.day == b.day;
DateTime _d(DateTime d, [int add = 0]) => DateTime(d.year, d.month, d.day + add);

/// A shortcut beside the range calendar («۷ روز اخیر»…).
class JalaliRangePreset {
  const JalaliRangePreset(this.label, this.range);
  final String label;
  final JalaliRange Function(DateTime today) range;

  /// The web's default shortcuts: the last 7 and 30 days, this Jalali month and the last one.
  static List<JalaliRangePreset> defaults(KashiStrings s, {bool persianDigits = true}) {
    String n(int v) => persianDigits ? toFaDigits(v) : '$v';
    return [
      JalaliRangePreset(s.lastDays(n(7)), (t) => (from: _d(t, -6), to: t)),
      JalaliRangePreset(s.lastDays(n(30)), (t) => (from: _d(t, -29), to: t)),
      JalaliRangePreset(s.thisMonth, (t) {
        final j = toJalali(t);
        return (from: toGregorian(j.year, j.month, 1), to: t);
      }),
      JalaliRangePreset(s.lastMonth, (t) {
        final j = toJalali(t);
        final (py, pm) = j.month == 1 ? (j.year - 1, 12) : (j.year, j.month - 1);
        return (from: toGregorian(py, pm, 1), to: _d(toGregorian(j.year, j.month, 1), -1));
      }),
    ];
  }
}

/// Opens the range picker, the same as the web DateRangePicker's popover: shortcuts on the side (on top under 640px),
/// the calendar with the range shaded, a summary («حالا تاریخ پایان را انتخاب کنید.»), «انصراف» and «تأیید».
Future<JalaliRange?> showJalaliDateRangePicker(BuildContext context, {JalaliRange? initialRange, DateTime? firstDate, DateTime? lastDate, List<JalaliRangePreset>? presets, bool persianDigits = true, DateTime? today}) {
  return showKashiPopover<JalaliRange>(context, (ctx) {
    final s = KashiStrings.of(ctx);
    final list = presets ?? JalaliRangePreset.defaults(s, persianDigits: persianDigits);
    DateTime? start = initialRange?.from, end = initialRange?.to, hover;
    var nav = 0;
    final now = _d(today ?? DateTime.now());
    return StatefulBuilder(builder: (ctx, set) {
      final k = ctx.kashi, m = KashiMetrics.of(ctx);
      final narrow = MediaQuery.sizeOf(ctx).width <= KashiBreakpoint.sm;
      String fmt(DateTime d) => formatJalali(d, persianDigits: persianDigits);
      // while the end is open, the hovered day previews it
      final previewEnd = end ?? (start != null && hover != null ? hover : null);
      final (rs, re) = start != null && previewEnd != null && previewEnd.isBefore(start!) ? (previewEnd, start) : (start, previewEnd);
      final active = list.indexWhere((p) {
        final r = p.range(now);
        return start != null && end != null && _sameDay(r.from, start!) && _sameDay(r.to, end!);
      });
      Widget preset(int i) {
        final on = i == active;
        return _Preset(
          label: list[i].label,
          pressed: on,
          expand: !narrow,
          onTap: () => set(() {
            final r = list[i].range(now);
            start = r.from;
            end = r.to;
            nav++;
          }),
        );
      }

      final presetsBox = list.isEmpty
          ? null
          : Container(
              padding: narrow ? const EdgeInsets.only(bottom: KashiSpace.s3) : const EdgeInsetsDirectional.only(end: KashiSpace.s4),
              decoration: BoxDecoration(
                border: narrow ? Border(bottom: BorderSide(color: k.borderSecondary)) : BorderDirectional(end: BorderSide(color: k.borderSecondary)),
              ),
              child: Semantics(
                container: true,
                label: s.presets,
                child: narrow
                    ? Wrap(spacing: KashiSpace.s0_5, runSpacing: KashiSpace.s0_5, children: [for (var i = 0; i < list.length; i++) preset(i)])
                    : IntrinsicWidth(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [for (var i = 0; i < list.length; i++) ...[if (i > 0) const SizedBox(height: KashiSpace.s0_5), preset(i)]])),
              ),
            );
      final summary = start != null && end != null ? '${fmt(start!)}${s.range}${fmt(end!)}' : start != null ? s.pickEnd : '';
      final main = SizedBox(
        width: 7 * (m.controlCalendarDay + 2), // the calendar's own width (a 1px pad around each day)
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          JalaliCalendar(
            key: ValueKey(nav),
            selected: end ?? start,
            rangeStart: rs,
            rangeEnd: re,
            firstDate: firstDate,
            lastDate: lastDate,
            persianDigits: persianDigits,
            showToday: false,
            onHover: (d) => set(() => hover = d),
            onSelected: (d) => set(() {
              if (start == null || end != null) {
                start = d;
                end = null;
              } else if (d.isBefore(start!)) {
                end = start;
                start = d;
              } else {
                end = d;
              }
            }),
          ),
          const SizedBox(height: KashiSpace.s3),
          Container(
            padding: const EdgeInsets.only(top: KashiSpace.s3),
            decoration: BoxDecoration(border: Border(top: BorderSide(color: k.borderSecondary))),
            child: Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, children: [
              ConstrainedBox(
                // .k-daterange__summary: flex 1, at least 10rem
                constraints: const BoxConstraints(minWidth: KashiSpace.s20 + KashiSpace.s20),
                child: Semantics(liveRegion: true, child: Text(summary, style: m.text(KashiText.hint, color: k.textTertiary))),
              ),
              KashiButton(size: KashiButtonSize.sm, label: s.cancel, onPressed: () => Navigator.pop(ctx)),
              KashiButton(size: KashiButtonSize.sm, variant: KashiButtonVariant.primary, label: s.confirm, onPressed: start == null || end == null ? null : () => Navigator.pop(ctx, (from: start!, to: end!))),
            ]),
          ),
        ]),
      );
      final children = [if (presetsBox != null) presetsBox, main];
      return narrow
          ? Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [children.first, if (children.length > 1) ...[const SizedBox(height: KashiSpace.s4), children.last]])
          : IntrinsicHeight(child: Row(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [children.first, if (children.length > 1) ...[const SizedBox(width: KashiSpace.s4), children.last]]));
    });
  });
}

class _Preset extends StatefulWidget {
  const _Preset({required this.label, required this.pressed, required this.onTap, required this.expand});
  final String label;
  final bool pressed, expand;
  final VoidCallback onTap;
  @override
  State<_Preset> createState() => _PresetState();
}

class _PresetState extends State<_Preset> {
  bool _hover = false, _focus = false;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    return Semantics(
      button: true,
      toggled: widget.pressed,
      child: FocusableActionDetector(
        mouseCursor: SystemMouseCursors.click,
        onShowHoverHighlight: (v) => setState(() => _hover = v),
        onShowFocusHighlight: (v) => setState(() => _focus = v),
        actions: {ActivateIntent: CallbackAction<ActivateIntent>(onInvoke: (_) => widget.onTap())},
        child: GestureDetector(
          onTap: widget.onTap,
          child: Container(
            // .k-daterange__preset: 8 × 12, radius md, 14/500, active on bg-active
            padding: const EdgeInsets.symmetric(vertical: KashiSpace.s2, horizontal: KashiSpace.s3),
            decoration: BoxDecoration(
              color: widget.pressed ? k.bgActive : _hover ? k.bgHover : null,
              borderRadius: BorderRadius.circular(m.radiusMd),
              boxShadow: _focus ? kashiRing(k.ringBrand, m) : null,
            ),
            child: Text(widget.label, softWrap: false, style: kashiLine(m, KashiText.label, KashiFontSize.sm * KashiLeading.normal, color: widget.pressed || _hover ? k.textPrimary : k.textSecondary)),
          ),
        ),
      ),
    );
  }
}

/// The range field, the same as the web DateRangePicker trigger: «۱۴۰۴/۰۱/۰۱ تا ۱۴۰۴/۰۱/۱۵» (or the tertiary
/// placeholder) with a calendar icon, opening [showJalaliDateRangePicker].
class JalaliDateRangeField extends StatefulWidget {
  const JalaliDateRangeField({super.key, this.label, this.hint, this.error, this.value, this.onChanged, this.firstDate, this.lastDate, this.presets, this.persianDigits = true});
  final String? label, hint, error;
  final JalaliRange? value;
  final ValueChanged<JalaliRange>? onChanged;
  final DateTime? firstDate, lastDate;
  final List<JalaliRangePreset>? presets;
  final bool persianDigits;
  @override
  State<JalaliDateRangeField> createState() => _JalaliDateRangeFieldState();
}

class _JalaliDateRangeFieldState extends State<JalaliDateRangeField> {
  late JalaliRange? _v = widget.value;
  bool _hover = false, _focus = false;

  @override
  void didUpdateWidget(JalaliDateRangeField old) {
    super.didUpdateWidget(old);
    if (widget.value != old.value) _v = widget.value;
  }

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context), k = context.kashi, m = KashiMetrics.of(context);
    final text = _v == null ? s.dateRangePlaceholder : '${formatJalali(_v!.from, persianDigits: widget.persianDigits)}${s.range}${formatJalali(_v!.to, persianDigits: widget.persianDigits)}';
    Future<void> open() async {
      final r = await showJalaliDateRangePicker(context, initialRange: _v, firstDate: widget.firstDate, lastDate: widget.lastDate, presets: widget.presets, persianDigits: widget.persianDigits);
      if (r != null && mounted) {
        setState(() => _v = r);
        widget.onChanged?.call(r);
      }
    }

    final bad = widget.error != null;
    return KashiField(
      label: widget.label ?? s.dateRange,
      hint: widget.hint,
      error: widget.error,
      builder: (context, _) => Semantics(
        button: true,
        label: widget.label ?? s.dateRange,
        value: _v == null ? null : text,
        child: FocusableActionDetector(
          mouseCursor: SystemMouseCursors.click,
          onShowHoverHighlight: (v) => setState(() => _hover = v),
          onShowFocusHighlight: (v) => setState(() => _focus = v),
          actions: {ActivateIntent: CallbackAction<ActivateIntent>(onInvoke: (_) => open())},
          child: GestureDetector(
            onTap: open,
            child: AnimatedContainer(
              duration: KashiMotion.fast,
              height: m.controlHeightMd,
              padding: EdgeInsetsDirectional.only(start: m.controlPaddingXMd, end: KashiSpace.s3),
              decoration: BoxDecoration(
                color: k.bgPrimary,
                border: Border.all(color: bad ? k.borderError : _focus ? k.borderBrand : _hover ? k.textQuaternary : k.borderControl),
                borderRadius: BorderRadius.circular(m.radiusControl),
                boxShadow: _focus ? kashiRing(bad ? k.ringError : k.ringBrand, m) : null,
              ),
              child: Row(children: [
                // .k-daterange__trigger svg: 1.25rem, tertiary, then the 8px gap
                Icon(Icons.date_range_outlined, size: m.controlIconSize, color: k.textTertiary),
                const SizedBox(width: KashiSpace.s2),
                Expanded(child: ExcludeSemantics(child: Text(text, maxLines: 1, overflow: TextOverflow.ellipsis, style: m.text(KashiText.body, color: _v == null ? k.textTertiary : k.textPrimary)))),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}
