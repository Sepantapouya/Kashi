import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'controls.dart' show kashiLine;
import 'fields.dart';
import 'shared.dart';

/// A field drawn by its parent box: the theme's own border, fill and padding must not show inside it.
const _bare = InputDecoration(
  isCollapsed: true,
  filled: false,
  border: InputBorder.none,
  enabledBorder: InputBorder.none,
  focusedBorder: InputBorder.none,
  disabledBorder: InputBorder.none,
  errorBorder: InputBorder.none,
  focusedErrorBorder: InputBorder.none,
);

/// One choice in a [KashiSelect].
class KashiOption<T> {
  const KashiOption(this.value, this.label, {this.disabled = false});
  final T value;
  final String label;
  final bool disabled;
}

/// Kashi's select, the same as the React `Select` (`.k-select--custom`): a 40px field with the value (or a tertiary
/// placeholder) and an 18px chevron that turns when open, and a listbox 6px under it (or over it, without room):
/// radius lg, 6px padding, shadow lg, up to 288px tall, 40px options with a brand check on the chosen one.
/// Keyboard: ↑↓ Home End PageUp PageDown, Enter/Space, Esc, Tab and type-ahead, with focus kept on the field.
class KashiSelect<T> extends StatefulWidget {
  const KashiSelect({super.key, required this.options, required this.value, required this.onChanged, this.label, this.hint, this.error, this.placeholder, this.required = false, this.size = KashiSelectSize.md, this.focusNode});
  final List<KashiOption<T>> options;
  final T? value;
  /// null disables it
  final ValueChanged<T>? onChanged;
  final String? label, hint, error, placeholder;
  final bool required;
  final KashiSelectSize size;
  final FocusNode? focusNode;
  @override
  State<KashiSelect<T>> createState() => _KashiSelectState<T>();
}

enum KashiSelectSize { sm, md, lg }

class _KashiSelectState<T> extends State<KashiSelect<T>> {
  bool _open = false, _hover = false, _focus = false;
  int _active = -1;
  FocusNode? _own;
  FocusNode get _node => widget.focusNode ?? (_own ??= FocusNode());
  final _scroll = ScrollController();
  String _typed = '';
  Timer? _typeTimer;

  @override
  void didUpdateWidget(KashiSelect<T> old) {
    super.didUpdateWidget(old);
    // options that shrink while the list is open (a live search, a reload)
    if (_active >= widget.options.length) _active = _chosen >= 0 ? _chosen : _first;
  }

  @override
  void dispose() {
    _own?.dispose();
    _scroll.dispose();
    _typeTimer?.cancel();
    super.dispose();
  }

  int get _chosen => widget.options.indexWhere((o) => o.value == widget.value);
  bool get _enabled => widget.onChanged != null;

  int _step(int from, int dir) {
    final n = widget.options.length;
    var i = from;
    for (var j = 0; j < n; j++) {
      i = (i + dir).clamp(0, n - 1);
      if (!widget.options[i].disabled) return i;
      if (i == 0 || i == n - 1) break;
    }
    return from;
  }

  int get _first => widget.options.indexWhere((o) => !o.disabled);
  int get _last => widget.options.lastIndexWhere((o) => !o.disabled);

  void _openList([int? at]) {
    setState(() {
      _open = true;
      _active = at ?? (_chosen >= 0 ? _chosen : _first);
    });
    WidgetsBinding.instance.addPostFrameCallback((_) => _reveal());
  }

  void _close() => setState(() => _open = false);

  void _choose(int i) {
    if (i < 0 || i >= widget.options.length || widget.options[i].disabled) return;
    widget.onChanged?.call(widget.options[i].value);
    _close();
  }

  double get _optionH => KashiMetrics.of(context).controlHeightMd;

  void _reveal() {
    if (!_scroll.hasClients || _active < 0) return;
    final top = _active * _optionH, bottom = top + _optionH;
    final view = _scroll.position.viewportDimension, at = _scroll.offset;
    if (top < at) _scroll.jumpTo(top);
    if (bottom > at + view) _scroll.jumpTo(bottom - view);
  }

  void _typeahead(String ch) {
    _typeTimer?.cancel();
    _typed += ch.toLowerCase();
    _typeTimer = Timer(const Duration(milliseconds: 500), () => _typed = '');
    final n = widget.options.length;
    final start = _open ? _active : _chosen;
    for (var j = 1; j <= n; j++) {
      final i = (start + j + (_typed.length > 1 ? n - 1 : 0)) % n;
      final o = widget.options[i];
      if (!o.disabled && o.label.toLowerCase().startsWith(_typed)) {
        if (_open) {
          setState(() => _active = i);
          _reveal();
        } else {
          widget.onChanged?.call(o.value);
        }
        return;
      }
    }
  }

  KeyEventResult _key(FocusNode _, KeyEvent e) {
    if (!_enabled || e is KeyUpEvent) return KeyEventResult.ignored;
    final k = e.logicalKey;
    bool handled(void Function() f) {
      f();
      _reveal();
      return true;
    }

    final ch = e.character;
    final printable = ch != null && ch.length == 1 && ch.trim().isNotEmpty && !HardwareKeyboard.instance.isControlPressed && !HardwareKeyboard.instance.isMetaPressed;
    bool done;
    if (!_open) {
      if (k == LogicalKeyboardKey.arrowDown || k == LogicalKeyboardKey.arrowUp || k == LogicalKeyboardKey.enter || k == LogicalKeyboardKey.space) {
        done = handled(_openList);
      } else if (k == LogicalKeyboardKey.home) {
        done = handled(() => _openList(_first));
      } else if (k == LogicalKeyboardKey.end) {
        done = handled(() => _openList(_last));
      } else if (printable) {
        done = handled(() => _typeahead(ch));
      } else {
        done = false;
      }
    } else if (k == LogicalKeyboardKey.arrowDown) {
      done = handled(() => setState(() => _active = _step(_active, 1)));
    } else if (k == LogicalKeyboardKey.arrowUp) {
      done = handled(() => setState(() => _active = _step(_active, -1)));
    } else if (k == LogicalKeyboardKey.home || k == LogicalKeyboardKey.pageUp) {
      done = handled(() => setState(() => _active = _first));
    } else if (k == LogicalKeyboardKey.end || k == LogicalKeyboardKey.pageDown) {
      done = handled(() => setState(() => _active = _last));
    } else if (k == LogicalKeyboardKey.enter || k == LogicalKeyboardKey.space) {
      done = handled(() => _active >= 0 && !widget.options[_active].disabled ? _choose(_active) : _close());
    } else if (k == LogicalKeyboardKey.escape) {
      done = handled(_close);
    } else if (k == LogicalKeyboardKey.tab) {
      _close();
      done = false;
    } else if (printable) {
      done = handled(() => _typeahead(ch));
    } else {
      done = false;
    }
    return done ? KeyEventResult.handled : KeyEventResult.ignored;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final h = switch (widget.size) { KashiSelectSize.sm => m.controlHeightSm, KashiSelectSize.md => m.controlHeightMd, KashiSelectSize.lg => m.controlHeightLg };
    final bad = widget.error != null;
    final chosen = _chosen;
    final lit = _focus || _open;
    final edge = !_enabled ? k.borderSecondary : bad ? k.borderError : lit ? k.borderBrand : _hover ? k.textQuaternary : k.borderControl;
    final body = m.text(KashiText.body).copyWith(leadingDistribution: TextLeadingDistribution.even);
    final valueText = chosen >= 0 ? widget.options[chosen].label : widget.placeholder ?? '';

    final box = AnimatedContainer(
      duration: KashiMotion.fast,
      height: h,
      // .k-select--custom .k-select__control: padding-inline 14 (start) and 12 (end), gap 8
      padding: EdgeInsetsDirectional.only(start: m.controlPaddingXMd, end: KashiSpace.s3),
      decoration: BoxDecoration(
        color: _enabled ? k.bgPrimary : k.bgSecondary,
        border: Border.all(color: edge),
        borderRadius: BorderRadius.circular(m.radiusControl),
        boxShadow: lit && _enabled ? kashiRing(bad ? k.ringError : k.ringBrand, m) : null,
      ),
      child: Row(children: [
        Expanded(
          child: Text(valueText, maxLines: 1, overflow: TextOverflow.ellipsis, style: body.copyWith(color: !_enabled ? k.textQuaternary : chosen >= 0 ? k.textPrimary : k.textTertiary)),
        ),
        const SizedBox(width: KashiSpace.s2),
        AnimatedRotation(
          turns: _open ? 0.5 : 0,
          duration: KashiMotion.fast,
          curve: KashiMotion.standard,
          child: KashiGlyph(GlyphShape.chevronDown, size: m.controlActionIconSize, color: k.textTertiary),
        ),
      ]),
    );

    Widget panel(BuildContext ctx, bool up) {
      final opt = kashiLine(m, KashiText.hint, KashiFontSize.sm * KashiLeading.normal);
      return Container(
        constraints: const BoxConstraints(maxHeight: KashiComponent.listboxMaxHeight),
        decoration: kashiPanel(context, radius: m.radiusLg),
        child: Material(
          type: MaterialType.transparency,
          child: widget.options.isEmpty
              ? Padding(
                  // .k-listbox__empty: 24 × 12, centred, tertiary
                  padding: const EdgeInsets.symmetric(vertical: KashiSpace.s6, horizontal: KashiSpace.s3),
                  child: Text(KashiStrings.of(context).noOptions, textAlign: TextAlign.center, style: opt.copyWith(color: k.textTertiary)),
                )
              : ListView.builder(
                  controller: _scroll,
                  shrinkWrap: true,
                  padding: const EdgeInsets.all(KashiSpace.s1_5),
                  itemExtent: _optionH,
                  itemCount: widget.options.length,
                  itemBuilder: (_, i) {
                    final o = widget.options[i];
                    final sel = i == chosen, act = i == _active;
                    return Semantics(
                      selected: sel,
                      enabled: !o.disabled,
                      button: true,
                      label: o.label,
                      child: MouseRegion(
                        cursor: o.disabled ? SystemMouseCursors.forbidden : SystemMouseCursors.click,
                        onEnter: (_) => o.disabled ? null : setState(() => _active = i),
                        child: GestureDetector(
                          behavior: HitTestBehavior.opaque,
                          onTap: () => _choose(i),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2_5),
                            decoration: BoxDecoration(color: act && !o.disabled ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd)),
                            child: Row(children: [
                              Expanded(
                                child: Text(o.label, maxLines: 1, overflow: TextOverflow.ellipsis,
                                    style: opt.copyWith(color: o.disabled ? k.textQuaternary : sel || act ? k.textPrimary : k.textSecondary, fontWeight: sel ? KashiWeight.semibold : KashiWeight.regular)),
                              ),
                              if (sel) ...[const SizedBox(width: KashiSpace.s2), KashiGlyph(GlyphShape.optionCheck, size: m.controlActionIconSize, color: k.textBrand)],
                            ]),
                          ),
                        ),
                      ),
                    );
                  },
                ),
        ),
      );
    }

    return KashiField(
      label: widget.label,
      hint: widget.hint,
      error: widget.error,
      required: widget.required,
      builder: (context, _) => KashiAnchoredPanel(
        open: _open,
        maxHeight: math.min(KashiComponent.listboxMaxHeight, widget.options.length * _optionH + 2 * KashiSpace.s1_5 + 2),
        onClose: _close,
        panel: panel,
        target: Semantics(
          button: true,
          expanded: _open,
          enabled: _enabled,
          label: widget.label,
          value: chosen >= 0 ? widget.options[chosen].label : null,
          child: Focus(
            focusNode: _node,
            canRequestFocus: _enabled,
            onKeyEvent: _key,
            onFocusChange: (f) => setState(() {
              _focus = f;
              if (!f) _open = false;
            }),
            child: MouseRegion(
              cursor: _enabled ? SystemMouseCursors.click : SystemMouseCursors.forbidden,
              onEnter: (_) => setState(() => _hover = true),
              onExit: (_) => setState(() => _hover = false),
              child: GestureDetector(
                onTap: !_enabled
                    ? null
                    : () {
                        _node.requestFocus();
                        _open ? _close() : _openList();
                      },
                child: box,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Kashi's multi-line field, the same as `.k-input--textarea`: 10px block padding (with density), five 26.25px
/// lines, and a `۱۲ / ۲۰۰` counter at the end of the hint row when [maxLength] is set. [autoResize] grows from
/// three lines like `.k-input--autoresize`.
class KashiTextarea extends StatefulWidget {
  const KashiTextarea({super.key, this.controller, this.label, this.hint, this.error, this.placeholder, this.maxLength, this.required = false, this.enabled = true, this.autoResize = false, this.onChanged, this.textDirection});
  final TextEditingController? controller;
  final String? label, hint, error, placeholder;
  final int? maxLength;
  final bool required, enabled, autoResize;
  final ValueChanged<String>? onChanged;
  final TextDirection? textDirection;
  /// `min-block-size: 5lh` (autoresize: `3lh`)
  static const int lines = 5, autoLines = 3;
  @override
  State<KashiTextarea> createState() => _KashiTextareaState();
}

class _KashiTextareaState extends State<KashiTextarea> {
  TextEditingController? _own;
  TextEditingController get _c => widget.controller ?? (_own ??= TextEditingController());

  // The counter also follows text set from outside, e.g. controller.clear() after sending.
  void _changed() => setState(() {});

  @override
  void initState() {
    super.initState();
    _c.addListener(_changed);
  }

  @override
  void didUpdateWidget(KashiTextarea old) {
    super.didUpdateWidget(old);
    if (old.controller == widget.controller) return;
    (old.controller ?? _own)?.removeListener(_changed);
    _c.addListener(_changed);
  }

  @override
  void dispose() {
    _c.removeListener(_changed);
    _own?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final body = m.text(KashiText.body, color: widget.enabled ? k.textPrimary : k.textQuaternary).copyWith(leadingDistribution: TextLeadingDistribution.even);
    final len = _c.text.characters.length;
    final over = widget.maxLength != null && len > widget.maxLength!;
    final counter = widget.maxLength == null ? null : '${toFaDigits(len)} / ${toFaDigits(widget.maxLength!)}';
    final field = KashiField(
      label: widget.label,
      hint: widget.hint,
      error: widget.error ?? (over ? '' : null),
      required: widget.required,
      builder: (context, decoration) {
        final pad = KashiSpace.s2_5 * m.density;
        final line = body.fontSize! * body.height!;
        final input = TextField(
          controller: _c,
          enabled: widget.enabled,
          // a fixed box of exactly five lines, like min-block-size: 5lh (Flutter would round each line to 26px)
          expands: !widget.autoResize,
          minLines: widget.autoResize ? KashiTextarea.autoLines : null,
          maxLines: null,
          textAlignVertical: TextAlignVertical.top,
          keyboardType: TextInputType.multiline,
          textDirection: widget.textDirection,
          style: body,
          onChanged: widget.onChanged,
          decoration: decoration.copyWith(
            hintText: widget.placeholder,
            hintStyle: body.copyWith(color: k.textTertiary),
            // padding-block: calc(0.625rem * var(--k-density)), inside the 1px border
            contentPadding: EdgeInsets.symmetric(horizontal: m.controlPaddingXMd, vertical: pad + 1),
            fillColor: widget.enabled ? k.bgPrimary : k.bgSecondary,
          ),
        );
        return widget.autoResize ? input : SizedBox(height: KashiTextarea.lines * line + 2 * pad + 2, child: input);
      },
    );
    if (counter == null) return field;
    // .k-counter sits at the end of the hint row, 14px tertiary (error, semibold, when over)
    return Stack(children: [
      field,
      PositionedDirectional(
        end: 0,
        bottom: 0,
        child: Text(counter, style: m.text(KashiText.hint, color: over ? k.textError : k.textTertiary).copyWith(fontWeight: over ? KashiWeight.semibold : null)),
      ),
      if (widget.hint == null && widget.error == null) SizedBox(height: 0, child: Text('', style: m.text(KashiText.hint))),
    ]);
  }
}

/// Kashi's one-time-code input, the same as `.k-otp`: 52 × 59.8 slots (sm 40 × 46), 8px apart, 26/600 digits,
/// a brand border and ring on the active slot with a blinking caret, one real text field underneath so paste and
/// SMS autofill work. LTR even in RTL pages, like the web.
class KashiOtp extends StatefulWidget {
  const KashiOtp({super.key, this.length = 6, this.value, this.onChanged, this.onCompleted, this.label, this.hint, this.error, this.groupAfter, this.small = false, this.enabled = true, this.persianDigits = true, this.autofocus = false});
  final int length;
  final String? value, label, hint, error;
  final ValueChanged<String>? onChanged, onCompleted;
  /// draws the `.k-otp__sep` dash after this many slots
  final int? groupAfter;
  final bool small, enabled, persianDigits, autofocus;
  static double slotWidth(bool small) => small ? KashiComponent.otpSizeSm : KashiComponent.otpSizeMd;
  // otp.css: block-size calc(var(--_s) * 1.15), font-size calc(var(--_s) * 0.5)
  static double slotHeight(bool small) => slotWidth(small) * 1.15;
  @override
  State<KashiOtp> createState() => _KashiOtpState();
}

class _KashiOtpState extends State<KashiOtp> with SingleTickerProviderStateMixin {
  late final TextEditingController _c = TextEditingController(text: onlyDigits(widget.value ?? ''));
  final _node = FocusNode();
  late final AnimationController _blink = AnimationController(vsync: this, duration: const Duration(seconds: 1));

  @override
  void initState() {
    super.initState();
    _node.addListener(() {
      _node.hasFocus ? _blink.repeat() : _blink.stop();
      setState(() {});
    });
  }

  @override
  void didUpdateWidget(KashiOtp old) {
    super.didUpdateWidget(old);
    if (widget.value != null && onlyDigits(widget.value!) != _c.text) _c.text = onlyDigits(widget.value!);
  }

  @override
  void dispose() {
    _c.dispose();
    _node.dispose();
    _blink.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final s = KashiOtp.slotWidth(widget.small), sh = KashiOtp.slotHeight(widget.small);
    final code = _c.text;
    final active = math.min(code.length, widget.length - 1);
    final bad = widget.error != null;
    final digit = m.text(KashiText.body, color: widget.enabled ? k.textPrimary : k.textQuaternary).copyWith(fontSize: s * 0.5, fontWeight: KashiWeight.semibold, height: 1, fontFeatures: const [FontFeature.tabularFigures()]);
    Widget slot(int i) {
      final filled = i < code.length, isActive = i == active && _node.hasFocus;
      return AnimatedContainer(
        duration: KashiMotion.fast,
        width: s,
        height: sh,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: widget.enabled ? k.bgPrimary : k.bgSecondary,
          borderRadius: BorderRadius.circular(m.radiusControl),
          border: Border.all(color: bad ? k.borderError : isActive ? k.borderBrand : filled ? k.borderPrimary : k.borderControl),
          boxShadow: [if (widget.enabled) ...KashiShadows.of(context).xs, if (isActive) ...kashiRing(bad ? k.ringError : k.ringBrand, m)],
        ),
        child: filled
            ? Text(widget.persianDigits ? toFaDigits(code[i]) : code[i], style: digit)
            : isActive
                ? FadeTransition(
                    // k-caret: steps(1), visible for the first half of each second
                    opacity: _blink.drive(TweenSequence([TweenSequenceItem(tween: ConstantTween(1.0), weight: 1), TweenSequenceItem(tween: ConstantTween(0.0), weight: 1)])),
                    child: Container(width: KashiSpace.s0_5, height: sh * 0.4, decoration: BoxDecoration(color: k.textBrand, borderRadius: BorderRadius.circular(1))),
                  )
                : null,
      );
    }

    final slots = <Widget>[];
    for (var i = 0; i < widget.length; i++) {
      if (i > 0) slots.add(const SizedBox(width: KashiSpace.s2));
      if (widget.groupAfter != null && i == widget.groupAfter) {
        // .k-otp__sep: 12 × 2, border-primary, with the 8px gap on both sides
        slots.addAll([Container(width: KashiSpace.s3, height: KashiSpace.s0_5, color: k.borderPrimary), const SizedBox(width: KashiSpace.s2)]);
      }
      slots.add(slot(i));
    }
    final s0 = KashiStrings.of(context);
    return KashiField(
      label: widget.label,
      hint: widget.hint,
      error: widget.error,
      builder: (context, _) => Align(
        alignment: AlignmentDirectional.centerStart,
        child: Semantics(
          textField: true,
          label: widget.label ?? s0.otp,
          value: code,
          child: Directionality(
            textDirection: TextDirection.ltr,
            child: Stack(children: [
              GestureDetector(
                onTap: () => _node.requestFocus(),
                // Six slots are 352px wide: on a 320px phone they shrink together instead of overflowing.
                child: FittedBox(fit: BoxFit.scaleDown, alignment: Alignment.centerLeft, child: Row(mainAxisSize: MainAxisSize.min, children: slots)),
              ),
              Positioned.fill(
                child: Opacity(
                  opacity: 0,
                  child: TextField(
                    controller: _c,
                    focusNode: _node,
                    enabled: widget.enabled,
                    autofocus: widget.autofocus,
                    keyboardType: TextInputType.number,
                    autofillHints: const [AutofillHints.oneTimeCode],
                    showCursor: false,
                    enableInteractiveSelection: false,
                    decoration: _bare,
                    inputFormatters: [_OtpFormatter(widget.length)],
                    onChanged: (v) {
                      setState(() {});
                      widget.onChanged?.call(v);
                      if (v.length == widget.length) widget.onCompleted?.call(v);
                    },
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

class _OtpFormatter extends TextInputFormatter {
  _OtpFormatter(this.length);
  final int length;
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    var d = onlyDigits(newValue.text);
    if (d.length > length) d = d.substring(0, length);
    return TextEditingValue(text: d, selection: TextSelection.collapsed(offset: d.length));
  }
}

/// Kashi's number input, the same as `.k-number`: a 40px field with 4px inline padding, − and + buttons (36 × 32,
/// radius sm, secondary) at its ends, the number centred in between, Persian digits and optional thousands
/// separators. ↑↓ step by [step], PageUp/PageDown by ten steps, Home/End jump to [min]/[max]; typing is clamped on blur.
class KashiNumberInput extends StatefulWidget {
  const KashiNumberInput({super.key, this.value, this.onChanged, this.min, this.max, this.step = 1, this.label, this.hint, this.error, this.unit, this.thousands = false, this.persianDigits = true, this.enabled = true});
  final num? value, min, max;
  final num step;
  final ValueChanged<num?>? onChanged;
  final String? label, hint, error, unit;
  final bool thousands, persianDigits, enabled;
  /// `.k-number__step`: 2.25rem wide, the field minus 0.5rem tall (36 × 32 at 40px)
  static const double stepWidth = KashiSpace.s8 + KashiSpace.s1;
  @override
  State<KashiNumberInput> createState() => _KashiNumberInputState();
}

int _decimals(num n) {
  final t = '$n';
  if (t.contains('e')) return 20;
  final i = t.indexOf('.');
  return i < 0 || t.endsWith('.0') ? 0 : t.length - i - 1;
}

/// [n] with no more decimals than the numbers it was made from: 0.1 + 0.2 is 0.3, not 0.30000000000000004
num _exact(num n, num a, num b) {
  final d = math.max(_decimals(a), _decimals(b));
  return d == 0 || d > 15 || !n.isFinite ? n : num.parse(n.toStringAsFixed(d));
}

class _KashiNumberInputState extends State<KashiNumberInput> {
  late num? _v = _given;
  late final TextEditingController _c = TextEditingController(text: _show(_v));
  final _node = FocusNode();
  bool _hover = false;

  @override
  void initState() {
    super.initState();
    _node.addListener(() {
      setState(() {});
      if (!_node.hasFocus) {
        if (_v != null && _v != _clamp(_v!)) _set(_clamp(_v!));
        _c.text = _show(_v);
      }
    });
  }

  @override
  void didUpdateWidget(KashiNumberInput old) {
    super.didUpdateWidget(old);
    if (widget.value != old.value && _given != _v) {
      _v = _given;
      _c.text = _show(_v);
    }
  }

  @override
  void dispose() {
    _c.dispose();
    _node.dispose();
    super.dispose();
  }

  /// NaN and infinity (0/0 from an API) are "no value"
  num? get _given => widget.value?.isFinite ?? false ? widget.value : null;

  String _show(num? n) {
    if (n == null) return '';
    // 3.0 reads «3», and a decimal value keeps its decimals next to the grouped digits
    final plain = n is double && n == n.truncateToDouble() && n.abs() < 1e15 ? '${n.toInt()}' : '$n';
    final dot = plain.indexOf('.'), exp = plain.contains('e');
    final s = !widget.thousands || exp ? plain : '${n < 0 && n > -1 ? '-' : ''}${formatNumber(n.toInt(), persianDigits: false)}${dot < 0 ? '' : plain.substring(dot)}';
    return widget.persianDigits ? toFaDigits(s).replaceAll(',', '٬').replaceAll('.', '٫') : s;
  }

  /// typed text to a number: Persian digits, «٫» or "." for decimals; more digits than an int holds become a double
  static num? _parse(String raw) {
    final t = toEnDigits(raw).replaceAll('٫', '.').replaceAll('−', '-').replaceAll(RegExp(r'[^0-9.\-]'), '');
    final neg = t.startsWith('-');
    final parts = t.replaceAll('-', '').split('.');
    final whole = parts.first, frac = parts.skip(1).join();
    if (whole.isEmpty && frac.isEmpty) return null;
    final n = num.parse('${whole.isEmpty ? '0' : whole}${frac.isEmpty ? '' : '.$frac'}');
    return neg ? -n : n;
  }

  num _clamp(num n) => math.min(widget.max ?? double.infinity, math.max(widget.min ?? -double.infinity, n));

  void _set(num? n, {bool text = true}) {
    setState(() => _v = n);
    if (text) _c.text = _show(n);
    widget.onChanged?.call(n);
  }

  void _bump(int k) => _set(_clamp(_exact((_v ?? widget.min ?? 0) + k * widget.step, _v ?? widget.min ?? 0, widget.step)));

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final body = m.text(KashiText.body, color: widget.enabled ? k.textPrimary : k.textQuaternary).copyWith(leadingDistribution: TextLeadingDistribution.even);
    final bad = widget.error != null;
    Widget stepButton(bool up) {
      final off = !widget.enabled || (up ? widget.max != null && (_v ?? 0) >= widget.max! : widget.min != null && (_v ?? 0) <= widget.min!);
      return _StepButton(
        label: up ? s.increment : s.decrement,
        glyph: up ? GlyphShape.plus : GlyphShape.minus,
        height: m.controlHeightMd - KashiSpace.s2,
        onTap: off ? null : () => _bump(up ? 1 : -1),
      );
    }

    return KashiField(
      label: widget.label ?? s.quantity,
      hint: widget.hint,
      error: widget.error,
      builder: (context, _) => CallbackShortcuts(
        bindings: {
          const SingleActivator(LogicalKeyboardKey.arrowUp): () => _bump(1),
          const SingleActivator(LogicalKeyboardKey.arrowDown): () => _bump(-1),
          const SingleActivator(LogicalKeyboardKey.pageUp): () => _bump(10),
          const SingleActivator(LogicalKeyboardKey.pageDown): () => _bump(-10),
          if (widget.min != null) const SingleActivator(LogicalKeyboardKey.home): () => _set(widget.min),
          if (widget.max != null) const SingleActivator(LogicalKeyboardKey.end): () => _set(widget.max),
        },
        child: Semantics(
          slider: true,
          value: _show(_v),
          // an empty field has no value to compare with; Flutter asserts on one without the other
          increasedValue: _v == null ? '' : _show(_clamp(_exact(_v! + widget.step, _v!, widget.step))),
          decreasedValue: _v == null ? '' : _show(_clamp(_exact(_v! - widget.step, _v!, widget.step))),
          onIncrease: widget.enabled ? () => _bump(1) : null,
          onDecrease: widget.enabled ? () => _bump(-1) : null,
          child: MouseRegion(
            onEnter: (_) => setState(() => _hover = true),
            onExit: (_) => setState(() => _hover = false),
            child: AnimatedContainer(
              duration: KashiMotion.fast,
              height: m.controlHeightMd,
              // .k-number .k-input { padding-inline: var(--k-space-1) }, gap 8
              padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s1),
              decoration: BoxDecoration(
                color: widget.enabled ? k.bgPrimary : k.bgSecondary,
                borderRadius: BorderRadius.circular(m.radiusControl),
                border: Border.all(color: !widget.enabled ? k.borderSecondary : bad ? k.borderError : _node.hasFocus ? k.borderBrand : _hover ? k.textQuaternary : k.borderControl),
                boxShadow: [if (widget.enabled) ...KashiShadows.of(context).xs, if (_node.hasFocus) ...kashiRing(bad ? k.ringError : k.ringBrand, m)],
              ),
              child: Row(children: [
                stepButton(false),
                const SizedBox(width: KashiSpace.s2),
                Expanded(
                  child: TextField(
                    controller: _c,
                    focusNode: _node,
                    enabled: widget.enabled,
                    textAlign: TextAlign.center,
                    textDirection: TextDirection.ltr,
                    keyboardType: const TextInputType.numberWithOptions(signed: true, decimal: true),
                    style: body,
                    decoration: _bare,
                    onChanged: (raw) {
                      _set(_parse(raw), text: false);
                    },
                  ),
                ),
                if (widget.unit != null) ...[const SizedBox(width: KashiSpace.s2), Text(widget.unit!, style: body.copyWith(color: k.textTertiary))],
                const SizedBox(width: KashiSpace.s2),
                stepButton(true),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}

class _StepButton extends StatefulWidget {
  const _StepButton({required this.label, required this.glyph, required this.height, required this.onTap});
  final String label;
  final GlyphShape glyph;
  final double height;
  final VoidCallback? onTap;
  @override
  State<_StepButton> createState() => _StepButtonState();
}

class _StepButtonState extends State<_StepButton> {
  bool _hover = false;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final on = widget.onTap != null;
    return Semantics(
      button: true,
      label: widget.label,
      enabled: on,
      child: MouseRegion(
        cursor: on ? SystemMouseCursors.click : SystemMouseCursors.forbidden,
        onEnter: (_) => setState(() => _hover = true),
        onExit: (_) => setState(() => _hover = false),
        child: GestureDetector(
          onTap: widget.onTap,
          child: Container(
            width: KashiNumberInput.stepWidth,
            // calc(100% - 0.5rem), at least 2rem
            height: math.max(widget.height, KashiSpace.s8),
            alignment: Alignment.center,
            decoration: BoxDecoration(color: _hover && on ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusSm)),
            child: KashiGlyph(widget.glyph, size: KashiSpace.s4, color: !on ? k.textQuaternary : _hover ? k.textPrimary : k.textSecondary),
          ),
        ),
      ),
    );
  }
}

/// A two-thumb range slider, the same as `.k-slider` with `data-range`: a 6px `bg-tertiary` track, a brand fill,
/// and 20px white thumbs with a 2px brand border and shadow sm; arrows move the focused thumb by [step].
class KashiRangeSlider extends StatefulWidget {
  const KashiRangeSlider({super.key, required this.values, required this.onChanged, required this.min, required this.max, this.step = 1, this.semanticFormat, this.labels});
  final (num, num) values;
  final ValueChanged<(num, num)>? onChanged;
  final num min, max, step;
  final String Function(num)? semanticFormat;
  /// names of the two thumbs for screen readers (default «حداقل» / «حداکثر»)
  final (String, String)? labels;
  // slider.css: --_h 0.375rem, --_thumb 1.25rem
  static const double track = KashiSpace.s1_5, thumb = KashiSpace.s5;
  @override
  State<KashiRangeSlider> createState() => _KashiRangeSliderState();
}

class _KashiRangeSliderState extends State<KashiRangeSlider> {
  int? _drag;
  final _focus = [false, false];

  num get _max => math.max(widget.min, widget.max);

  /// a broken value sits on the nearest end instead of throwing
  num _in(num v, num fallback) => (v.isNaN ? fallback : v).clamp(widget.min, _max);
  (num, num) get _values => (_in(widget.values.$1, widget.min), _in(widget.values.$2, _max));

  num _snap(num v) {
    // max is reachable even when it is not on a step
    if (widget.step <= 0 || v.isNaN || v >= _max) return _in(v, widget.min);
    return _exact(((v - widget.min) / widget.step).round() * widget.step + widget.min, widget.min, widget.step).clamp(widget.min, _max);
  }

  void _move(int which, num v) {
    var (lo, hi) = _values;
    v = _snap(v);
    if (which == 0) {
      lo = math.min(v, hi);
    } else {
      hi = math.max(v, lo);
    }
    widget.onChanged?.call((lo, hi));
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final (lo, hi) = _values;
    final span = _max - widget.min == 0 ? 1 : _max - widget.min;
    final enabled = widget.onChanged != null;
    final names = widget.labels ?? (s.sliderFrom, s.sliderTo);
    String fmt(num v) => widget.semanticFormat?.call(v) ?? '$v';
    return LayoutBuilder(builder: (context, c) {
      final w = c.maxWidth;
      const t = KashiRangeSlider.thumb;
      double x(num v) => (v - widget.min) / span * (w - t);
      num at(double dx) => widget.min + ((rtl ? w - dx : dx) - t / 2) / (w - t) * span;
      final a = x(lo), b = x(hi);
      Widget thumb(int which, double pos) => PositionedDirectional(
            start: pos,
            top: 0,
            child: Semantics(
              slider: true,
              label: which == 0 ? names.$1 : names.$2,
              value: fmt(which == 0 ? lo : hi),
              increasedValue: fmt(_snap((which == 0 ? lo : hi) + widget.step)),
              decreasedValue: fmt(_snap((which == 0 ? lo : hi) - widget.step)),
              onIncrease: enabled ? () => _move(which, (which == 0 ? lo : hi) + widget.step) : null,
              onDecrease: enabled ? () => _move(which, (which == 0 ? lo : hi) - widget.step) : null,
              child: FocusableActionDetector(
                enabled: enabled,
                onShowFocusHighlight: (v) => setState(() => _focus[which] = v),
                mouseCursor: enabled ? SystemMouseCursors.grab : SystemMouseCursors.forbidden,
                shortcuts: {
                  SingleActivator(rtl ? LogicalKeyboardKey.arrowLeft : LogicalKeyboardKey.arrowRight): const _Nudge(1),
                  SingleActivator(rtl ? LogicalKeyboardKey.arrowRight : LogicalKeyboardKey.arrowLeft): const _Nudge(-1),
                  const SingleActivator(LogicalKeyboardKey.arrowUp): const _Nudge(1),
                  const SingleActivator(LogicalKeyboardKey.arrowDown): const _Nudge(-1),
                  const SingleActivator(LogicalKeyboardKey.pageUp): const _Nudge(10),
                  const SingleActivator(LogicalKeyboardKey.pageDown): const _Nudge(-10),
                },
                actions: {_Nudge: CallbackAction<_Nudge>(onInvoke: (n) => _move(which, (which == 0 ? lo : hi) + n.by * widget.step))},
                child: Container(
                  width: t,
                  height: t,
                  decoration: BoxDecoration(
                    color: KashiPalette.shab0, // background: #fff
                    shape: BoxShape.circle,
                    border: Border.all(color: enabled ? k.bgBrand : k.borderInput, width: KashiSpace.s0_5),
                    boxShadow: _focus[which] ? kashiRing(k.ringBrand, m) : KashiShadows.of(context).sm,
                  ),
                ),
              ),
            ),
          );
      return GestureDetector(
        behavior: HitTestBehavior.opaque,
        onHorizontalDragStart: !enabled
            ? null
            : (d) {
                final v = at(d.localPosition.dx);
                _drag = (v - lo).abs() <= (v - hi).abs() && !(v > hi) ? 0 : 1;
                _move(_drag!, v);
              },
        onHorizontalDragUpdate: !enabled || _drag == null ? null : (d) => _move(_drag!, at(d.localPosition.dx)),
        onHorizontalDragEnd: (_) => _drag = null,
        onTapUp: !enabled
            ? null
            : (d) {
                final v = at(d.localPosition.dx);
                _move((v - lo).abs() <= (v - hi).abs() ? 0 : 1, v);
              },
        child: SizedBox(
          height: t,
          child: Stack(children: [
            Positioned.fill(
              top: (t - KashiRangeSlider.track) / 2,
              bottom: (t - KashiRangeSlider.track) / 2,
              child: DecoratedBox(decoration: BoxDecoration(color: k.bgTertiary, borderRadius: BorderRadius.circular(m.radiusFull))),
            ),
            PositionedDirectional(
              start: a + t / 2,
              width: math.max(0, b - a),
              top: (t - KashiRangeSlider.track) / 2,
              height: KashiRangeSlider.track,
              child: DecoratedBox(decoration: BoxDecoration(color: k.bgBrand, borderRadius: BorderRadius.circular(m.radiusFull))),
            ),
            thumb(0, a),
            thumb(1, b),
          ]),
        ),
      );
    });
  }
}

class _Nudge extends Intent {
  const _Nudge(this.by);
  final int by;
}

/// Kashi's price filter, the same as `.k-price-range`: «از» and «تا» fields (44px, 12px padding, a 15/600
/// end-aligned amount with thousands separators, the unit in tertiary) side by side — stacked under 384px, like the
/// web's container query — then a two-thumb slider and the «ارزان‌ترین / گران‌ترین» ends. Typing applies on blur or Enter.
class KashiPriceRange extends StatefulWidget {
  const KashiPriceRange({super.key, required this.min, required this.max, required this.values, required this.onChanged, this.step = 1000, this.label, this.unit, this.persianDigits = true, this.enabled = true});
  final int min, max, step;
  final (int, int) values;
  final ValueChanged<(int, int)>? onChanged;
  final String? label, unit;
  final bool persianDigits, enabled;
  /// `@container (max-width: 24rem)` stacks the two fields
  static const double stackBelow = KashiSpace.s24 * 4;
  @override
  State<KashiPriceRange> createState() => _KashiPriceRangeState();
}

class _KashiPriceRangeState extends State<KashiPriceRange> {
  late final _c = [TextEditingController(), TextEditingController()];
  final _nodes = [FocusNode(), FocusNode()];
  final _focus = [false, false];

  String _fmt(int n) => formatNumber(n, persianDigits: widget.persianDigits);

  @override
  void initState() {
    super.initState();
    _sync();
    for (var i = 0; i < 2; i++) {
      _nodes[i].addListener(() {
        setState(() => _focus[i] = _nodes[i].hasFocus);
        if (!_nodes[i].hasFocus) _commit(i);
      });
    }
  }

  void _sync() {
    _c[0].text = _fmt(widget.values.$1);
    _c[1].text = _fmt(widget.values.$2);
  }

  @override
  void didUpdateWidget(KashiPriceRange old) {
    super.didUpdateWidget(old);
    if (old.values != widget.values) _sync();
  }

  @override
  void dispose() {
    for (final c in _c) {
      c.dispose();
    }
    for (final n in _nodes) {
      n.dispose();
    }
    super.dispose();
  }

  void _commit(int which) {
    final (lo, hi) = widget.values;
    // leaving the field without typing neither rounds the value nor calls onChanged
    if (_c[which].text == _fmt(which == 0 ? lo : hi)) return;
    final d = onlyDigits(_c[which].text);
    final top = math.max(widget.min, widget.max);
    // more than 18 digits does not fit an int: take the top of the range
    var n = d.isEmpty ? 0 : int.tryParse(d) ?? top;
    // steps count from min, like the slider; max itself is always reachable
    if (widget.step > 0 && n < top) n = widget.min + ((n - widget.min) / widget.step).round() * widget.step;
    n = n.clamp(widget.min, top);
    final next = which == 0 ? (math.min(n, hi), hi) : (lo, math.max(n, lo));
    widget.onChanged?.call(next);
    _c[0].text = _fmt(next.$1);
    _c[1].text = _fmt(next.$2);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final unit = widget.unit ?? s.toman;
    final small = kashiLine(m, KashiText.hint, KashiFontSize.sm * KashiLeading.normal, color: k.textTertiary);
    Widget field(int which) => GestureDetector(
          onTap: () => _nodes[which].requestFocus(),
          child: AnimatedContainer(
            duration: KashiMotion.fast,
            height: m.controlHeightLg,
            padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s3),
            decoration: BoxDecoration(
              color: k.bgPrimary,
              borderRadius: BorderRadius.circular(m.radiusControl),
              border: Border.all(color: _focus[which] ? k.borderBrand : k.borderControl),
              boxShadow: _focus[which] ? kashiRing(k.ringBrand, m) : null,
            ),
            child: Row(children: [
              Text(which == 0 ? s.from : s.to, style: small),
              const SizedBox(width: KashiSpace.s2),
              Expanded(
                child: Semantics(
                  label: '${which == 0 ? s.from : s.to}${widget.label != null ? ' ${widget.label}' : ''}',
                  child: TextField(
                    controller: _c[which],
                    focusNode: _nodes[which],
                    enabled: widget.enabled,
                    textAlign: TextAlign.end,
                    textDirection: TextDirection.ltr,
                    keyboardType: TextInputType.number,
                    style: m.text(KashiText.body, color: widget.enabled ? k.textPrimary : k.textQuaternary).copyWith(fontWeight: KashiWeight.semibold),
                    decoration: _bare,
                    onSubmitted: (_) => _commit(which),
                    onChanged: (raw) {
                      final d = onlyDigits(raw);
                      final shown = d.isEmpty ? '' : _fmt(int.tryParse(d) ?? math.max(widget.min, widget.max));
                      _c[which].value = TextEditingValue(text: shown, selection: TextSelection.collapsed(offset: shown.length));
                    },
                  ),
                ),
              ),
              const SizedBox(width: KashiSpace.s2),
              Text(unit, style: small),
            ]),
          ),
        );
    return Semantics(
      container: true,
      label: widget.label ?? s.priceRange,
      child: LayoutBuilder(builder: (context, c) {
        final stacked = c.maxWidth <= KashiPriceRange.stackBelow;
        return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
          if (widget.label != null) ...[
            ExcludeSemantics(child: Text(widget.label!, style: m.text(KashiText.label, color: k.textSecondary))),
            const SizedBox(height: KashiSpace.s4),
          ],
          if (stacked) ...[field(0), const SizedBox(height: KashiSpace.s3), field(1)] else Row(children: [Expanded(child: field(0)), const SizedBox(width: KashiSpace.s3), Expanded(child: field(1))]),
          const SizedBox(height: KashiSpace.s4),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s1),
            child: KashiRangeSlider(
              values: (widget.values.$1, widget.values.$2),
              min: widget.min,
              max: widget.max,
              step: widget.step,
              labels: (s.from, s.to),
              semanticFormat: (n) => '${_fmt(n.toInt())} $unit',
              onChanged: !widget.enabled || widget.onChanged == null ? null : (v) => widget.onChanged!((v.$1.toInt(), v.$2.toInt())),
            ),
          ),
          // .k-price-range__ends: margin-top -8px under the 16px gap, 12px tertiary
          const SizedBox(height: KashiSpace.s4 - KashiSpace.s2),
          ExcludeSemantics(
            child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
              Text(s.priceMin, style: m.text(KashiText.caption, color: k.textTertiary).copyWith(fontWeight: KashiWeight.regular, height: KashiLeading.normal)),
              Text(s.priceMax, style: m.text(KashiText.caption, color: k.textTertiary).copyWith(fontWeight: KashiWeight.regular, height: KashiLeading.normal)),
            ]),
          ),
        ]);
      }),
    );
  }
}
