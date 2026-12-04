import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../theme.dart';
import '../tokens.g.dart';
import 'shared.dart';

/// A text role with a line box of exactly [line] pixels, centred like CSS (half-leading on both sides).
TextStyle kashiLine(KashiMetrics m, KashiTextRole role, double line, {Color? color, FontWeight? weight}) {
  final st = m.text(role, color: color);
  return st.copyWith(height: line / st.fontSize!, fontWeight: weight, leadingDistribution: TextLeadingDistribution.even);
}

/// `.k-check`: the control, 8px, then a label (14/500) and an optional description (14, tertiary), 2px apart,
/// each on a `--k-check-line-height` (20px) line; the control is centred on the first line.
class _CheckRow extends StatelessWidget {
  const _CheckRow({required this.control, required this.controlHeight, this.label, this.description, this.disabled = false, this.atStart = false, this.labelStyle, this.trailing, this.head});
  final Widget control;
  final double controlHeight;
  final String? label, description;
  final bool disabled, atStart;
  final TextStyle? labelStyle;
  final Widget? trailing, head;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    const line = KashiComponent.checkLineHeight;
    final text = label == null && description == null
        ? null
        : Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
            if (label != null)
              Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, children: [
                Text(label!, style: kashiLine(m, KashiText.label, line, color: disabled ? k.textQuaternary : k.textSecondary).merge(labelStyle)),
                if (head != null) head!,
              ]),
            if (label != null && description != null) const SizedBox(height: KashiSpace.s0_5),
            if (description != null) Text(description!, style: kashiLine(m, KashiText.hint, line, color: k.textTertiary)),
          ]);
    final ctl = Padding(padding: EdgeInsets.only(top: (line - controlHeight) / 2), child: control);
    if (text == null) return control;
    if (atStart) {
      // .k-check--start: label first, the control at the far end, 16px apart
      return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Expanded(child: text), const SizedBox(width: KashiSpace.s4), ctl]);
    }
    return Row(mainAxisSize: trailing == null ? MainAxisSize.min : MainAxisSize.max, crossAxisAlignment: CrossAxisAlignment.start, children: [
      ctl,
      const SizedBox(width: KashiSpace.s2),
      if (trailing == null) Flexible(child: text) else Expanded(child: text),
      if (trailing != null) ...[const SizedBox(width: KashiSpace.s3), Align(alignment: Alignment.center, widthFactor: 1, child: trailing)],
    ]);
  }
}

/// The interaction shell shared by checkbox, radio and switch: hover, keyboard focus, press, Space/Enter,
/// and a click anywhere on the row (the `<label>` on the web).

enum KashiCheckboxSize { md, lg }

/// Kashi's checkbox, the same as `.k-checkbox` in a `.k-check` row: 18px (lg 20), radius 5, a 1px `border-input`,
/// a check drawn from the web's SVG that springs in, a 4px `bg-hover` halo on hover, the brand ring on keyboard
/// focus, a 0.9 press scale. `value: null` is the indeterminate dash.
class KashiCheckbox extends StatelessWidget {
  const KashiCheckbox({super.key, required this.value, required this.onChanged, this.label, this.description, this.size = KashiCheckboxSize.md, this.error = false, this.labelAtStart = false, this.semanticLabel, this.focusNode, this.autofocus = false});
  final bool? value;
  /// null disables it
  final ValueChanged<bool>? onChanged;
  final String? label, description, semanticLabel;
  final KashiCheckboxSize size;
  final bool error, labelAtStart, autofocus;
  final FocusNode? focusNode;

  static double sizeOf(KashiCheckboxSize s) => s == KashiCheckboxSize.lg ? KashiComponent.checkboxSizeLg : KashiComponent.checkboxSizeMd;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final s = sizeOf(size);
    final on = value != false;
    final disabled = onChanged == null;
    return KashiPressable(
      onTap: disabled ? null : () => onChanged!(value != true),
      focusNode: focusNode,
      autofocus: autofocus,
      semantics: (c) => Semantics(checked: value == true, mixed: value == null, enabled: !disabled, label: semanticLabel ?? label, hint: description, child: ExcludeSemantics(child: c)),
      builder: (context, hover, focus, down) {
        final border = disabled ? k.borderSecondary : on ? (hover ? k.bgBrandHover : k.bgBrand) : error ? k.borderError : hover ? k.borderBrand : k.borderInput;
        final fill = disabled ? k.bgTertiary : on ? (hover ? k.bgBrandHover : k.bgBrand) : k.bgElevated;
        final box = AnimatedScale(
          scale: down ? 0.9 : 1,
          duration: KashiMotion.fast,
          curve: KashiMotion.spring,
          child: AnimatedContainer(
            duration: KashiMotion.fast,
            curve: KashiMotion.standard,
            width: s,
            height: s,
            decoration: BoxDecoration(
              color: fill,
              border: Border.all(color: border),
              borderRadius: BorderRadius.circular(m.componentCheckboxRadius),
              boxShadow: [
                ...KashiShadows.of(context).xs,
                if (focus) ...kashiRing(error ? k.ringError : k.ringBrand, m) else if (hover) BoxShadow(color: k.bgHover, spreadRadius: KashiSpace.s1),
              ],
            ),
            alignment: Alignment.center,
            child: AnimatedScale(
              scale: on ? 1 : 0,
              duration: KashiMotion.normal,
              curve: KashiMotion.spring,
              child: KashiGlyph(value == null ? GlyphShape.checkboxDash : GlyphShape.checkboxCheck, size: s * 0.7, color: disabled ? k.textQuaternary : k.textOnBrand),
            ),
          ),
        );
        return _CheckRow(control: box, controlHeight: s, label: label, description: description, disabled: disabled, atStart: labelAtStart);
      },
    );
  }
}

/// Kashi's switch, the same as `.k-switch`: a `border-input` track (brand when on) with 2px padding, a white thumb
/// that slides to the inline end with the spring curve and stretches 4px while pressed, an inset shadow, the brand
/// ring on keyboard focus. In RTL "on" moves the thumb to the left, like the web.
class KashiSwitch extends StatelessWidget {
  const KashiSwitch({super.key, required this.value, required this.onChanged, this.label, this.description, this.size = KashiSwitchSize.md, this.labelAtStart = false, this.semanticLabel, this.focusNode, this.autofocus = false});
  final bool value;
  final ValueChanged<bool>? onChanged;
  final String? label, description, semanticLabel;
  final KashiSwitchSize size;
  final bool labelAtStart, autofocus;
  final FocusNode? focusNode;

  static Size sizeOf(KashiSwitchSize s) => switch (s) {
        KashiSwitchSize.sm => const Size(KashiComponent.switchWidthSm, KashiComponent.switchHeightSm),
        KashiSwitchSize.md => const Size(KashiComponent.switchWidthMd, KashiComponent.switchHeightMd),
        KashiSwitchSize.lg => const Size(KashiComponent.switchWidthLg, KashiComponent.switchHeightLg),
      };
  // switch.css: --_pad: 2px; the press stretch is 4px
  static const double _pad = KashiSpace.s0_5, _stretch = KashiSpace.s1;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final sz = sizeOf(size);
    final disabled = onChanged == null;
    return KashiPressable(
      onTap: disabled ? null : () => onChanged!(!value),
      focusNode: focusNode,
      autofocus: autofocus,
      semantics: (c) => Semantics(toggled: value, enabled: !disabled, label: semanticLabel ?? label, hint: description, child: ExcludeSemantics(child: c)),
      builder: (context, hover, focus, down) {
        final track = disabled
            ? k.bgTertiary
            : value
                ? (hover ? k.bgBrandHover : k.bgBrand)
                // color-mix(in srgb, border-input, text-primary 12%)
                : hover
                    ? Color.lerp(k.borderInput, k.textPrimary, 0.12)!
                    : k.borderInput;
        final thumb = sz.height - _pad * 2;
        final thumbW = thumb + (down ? _stretch : 0);
        final travel = sz.width - sz.height - (down && value ? _stretch : 0);
        final control = AnimatedContainer(
          duration: KashiMotion.normal,
          curve: KashiMotion.standard,
          width: sz.width,
          height: sz.height,
          padding: const EdgeInsets.all(_pad),
          decoration: BoxDecoration(color: track, borderRadius: BorderRadius.circular(m.radiusFull), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
          foregroundDecoration: const _InsetShadow(),
          child: Stack(children: [
            AnimatedPositionedDirectional(
              duration: KashiMotion.normal,
              curve: KashiMotion.spring,
              start: value ? travel : 0,
              top: 0,
              width: thumbW,
              height: thumb,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: disabled ? k.bgSecondary : KashiPalette.shab0, // --k-switch-thumb, #fff
                  borderRadius: BorderRadius.circular(m.radiusFull),
                  boxShadow: disabled ? null : _thumbShadow,
                ),
              ),
            ),
          ]),
        );
        return _CheckRow(control: control, controlHeight: sz.height, label: label, description: description, disabled: disabled, atStart: labelAtStart);
      },
    );
  }

  // switch.css ::before: 0 1px 3px rgb(10 13 18 / 0.2), 0 1px 2px rgb(10 13 18 / 0.12) — shab-985 at 20% and 12%
  static final _thumbShadow = [
    BoxShadow(color: KashiPalette.shab985.withValues(alpha: 0.2), offset: const Offset(0, 1), blurRadius: 3),
    BoxShadow(color: KashiPalette.shab985.withValues(alpha: 0.12), offset: const Offset(0, 1), blurRadius: 2),
  ];
}

enum KashiSwitchSize { sm, md, lg }

/// `box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.12)` on a pill.
class _InsetShadow extends Decoration {
  const _InsetShadow();
  @override
  BoxPainter createBoxPainter([VoidCallback? onChanged]) => _InsetPainter();
}

class _InsetPainter extends BoxPainter {
  @override
  void paint(Canvas canvas, Offset offset, ImageConfiguration cfg) {
    final rect = offset & cfg.size!;
    final rr = RRect.fromRectAndRadius(rect, Radius.circular(rect.height / 2));
    canvas.save();
    canvas.clipRRect(rr);
    final ring = Path()
      ..fillType = PathFillType.evenOdd
      ..addRect(rect.inflate(KashiSpace.s2))
      ..addRRect(rr.shift(const Offset(0, 1)));
    canvas.drawPath(ring, Paint()
      ..color = KashiPalette.shab1100.withValues(alpha: 0.12)
      ..maskFilter = MaskFilter.blur(BlurStyle.normal, Shadow.convertRadiusToSigma(2)));
    canvas.restore();
  }
}

/// One choice in a [KashiRadioGroup].
class KashiRadioOption<T> {
  const KashiRadioOption(this.value, this.label, {this.description, this.meta, this.badge, this.disabled = false});
  final T value;
  final String label;
  final String? description;
  /// the price or note at the end of a card (`.k-check__meta`)
  final String? meta;
  /// a small widget next to the label (`.k-check__head`), e.g. a [KashiBadge]
  final Widget? badge;
  final bool disabled;
}

/// `.k-radio-group` (stacked, 12px apart), `--inline` (12 × 24) or `--cards` (selectable cards).
enum KashiRadioLayout { stacked, inline, cards }

/// Kashi's radio button, the same as `.k-radio`: an 18px circle with a 1px `border-input`, brand-filled when chosen
/// with a white dot of 40%, the same hover halo, press scale and focus ring as the checkbox.
class KashiRadio<T> extends StatelessWidget {
  const KashiRadio({super.key, required this.value, required this.groupValue, required this.onChanged, this.label, this.description, this.error = false, this.focusNode, this.autofocus = false, this.onKey});
  final T value;
  final T? groupValue;
  final ValueChanged<T>? onChanged;
  final String? label, description;
  final bool error, autofocus;
  final FocusNode? focusNode;
  final KeyEventResult Function(KeyEvent e)? onKey;

  @override
  Widget build(BuildContext context) => _radio(context, null, null);

  Widget _radio(BuildContext context, Widget? head, Widget? trailing, {TextStyle? labelStyle, Widget Function(Widget control, bool hover, bool focus)? frame}) {
    final k = context.kashi, m = KashiMetrics.of(context);
    const s = KashiComponent.radioSize;
    final on = value == groupValue;
    final disabled = onChanged == null;
    return KashiPressable(
      onTap: disabled ? null : () => onChanged!(value),
      focusNode: focusNode,
      autofocus: autofocus,
      onKey: onKey,
      semantics: (c) => Semantics(inMutuallyExclusiveGroup: true, checked: on, enabled: !disabled, label: label, hint: description, child: ExcludeSemantics(child: c)),
      builder: (context, hover, focus, down) {
        final border = disabled ? k.borderSecondary : on ? (hover ? k.bgBrandHover : k.bgBrand) : error ? k.borderError : hover ? k.borderBrand : k.borderInput;
        final fill = disabled ? k.bgTertiary : on ? (hover ? k.bgBrandHover : k.bgBrand) : k.bgElevated;
        final inCard = frame != null;
        final dot = AnimatedScale(
          scale: down ? 0.9 : 1,
          duration: KashiMotion.fast,
          curve: KashiMotion.spring,
          child: AnimatedContainer(
            duration: KashiMotion.fast,
            width: s,
            height: s,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: fill,
              shape: BoxShape.circle,
              border: Border.all(color: border),
              boxShadow: [
                ...KashiShadows.of(context).xs,
                if (focus && !inCard) ...kashiRing(error ? k.ringError : k.ringBrand, m) else if (hover && !focus) BoxShadow(color: k.bgHover, spreadRadius: KashiSpace.s1),
              ],
            ),
            child: AnimatedScale(
              scale: on ? 1 : 0,
              duration: KashiMotion.normal,
              curve: KashiMotion.spring,
              child: Container(width: s * 0.4, height: s * 0.4, decoration: BoxDecoration(shape: BoxShape.circle, color: disabled ? k.textQuaternary : k.textOnBrand)),
            ),
          ),
        );
        final row = _CheckRow(control: dot, controlHeight: s, label: label, description: description, disabled: disabled, labelStyle: labelStyle, head: head, trailing: trailing);
        return frame == null ? row : frame(row, hover, focus);
      },
    );
  }
}

/// A group of [KashiRadio]s with a legend, the same as `<fieldset class="k-radio-group">`: the arrow keys move
/// the choice (as native radios do; ← is "next" in RTL), and only the chosen radio is a tab stop.
class KashiRadioGroup<T> extends StatefulWidget {
  const KashiRadioGroup({super.key, required this.options, required this.value, required this.onChanged, this.legend, this.layout = KashiRadioLayout.stacked, this.error});
  final List<KashiRadioOption<T>> options;
  final T? value;
  final ValueChanged<T>? onChanged;
  final String? legend, error;
  final KashiRadioLayout layout;
  @override
  State<KashiRadioGroup<T>> createState() => _KashiRadioGroupState<T>();
}

class _KashiRadioGroupState<T> extends State<KashiRadioGroup<T>> {
  final _nodes = <FocusNode>[];

  @override
  void dispose() {
    for (final n in _nodes) {
      n.dispose();
    }
    super.dispose();
  }

  KeyEventResult _key(int i, KeyEvent e) {
    if (e is! KeyDownEvent || widget.onChanged == null) return KeyEventResult.ignored;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final k = e.logicalKey;
    int dir;
    if (k == LogicalKeyboardKey.arrowDown || k == (rtl ? LogicalKeyboardKey.arrowLeft : LogicalKeyboardKey.arrowRight)) {
      dir = 1;
    } else if (k == LogicalKeyboardKey.arrowUp || k == (rtl ? LogicalKeyboardKey.arrowRight : LogicalKeyboardKey.arrowLeft)) {
      dir = -1;
    } else {
      return KeyEventResult.ignored;
    }
    final n = widget.options.length;
    for (var j = 1; j <= n; j++) {
      final t = (i + dir * j + n) % n;
      if (!widget.options[t].disabled) {
        widget.onChanged!(widget.options[t].value);
        _nodes[t].requestFocus();
        break;
      }
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    while (_nodes.length < widget.options.length) {
      _nodes.add(FocusNode());
    }
    final chosen = widget.options.indexWhere((o) => o.value == widget.value);
    final tabStop = chosen >= 0 ? chosen : widget.options.indexWhere((o) => !o.disabled);
    final cards = widget.layout == KashiRadioLayout.cards;
    final items = <Widget>[
      for (var i = 0; i < widget.options.length; i++)
        Builder(builder: (context) {
          final o = widget.options[i];
          _nodes[i].skipTraversal = i != tabStop;
          final radio = KashiRadio<T>(
            value: o.value,
            groupValue: widget.value,
            onChanged: o.disabled || widget.onChanged == null ? null : widget.onChanged,
            label: o.label,
            description: o.description,
            error: widget.error != null,
            focusNode: _nodes[i],
            onKey: (e) => _key(i, e),
          );
          final on = o.value == widget.value;
          final meta = o.meta == null
              ? null
              : Text(o.meta!, style: kashiLine(m, KashiText.label, KashiComponent.checkLineHeight, color: o.disabled ? k.textQuaternary : k.textPrimary, weight: KashiWeight.semibold), textAlign: TextAlign.end);
          if (!cards) return radio._radio(context, o.badge, meta);
          return radio._radio(context, o.badge, meta,
              labelStyle: on ? TextStyle(color: k.textPrimary, fontWeight: KashiWeight.semibold) : null,
              frame: (row, hover, focus) => AnimatedContainer(
                    duration: KashiMotion.fast,
                    padding: const EdgeInsets.all(KashiSpace.s4),
                    decoration: BoxDecoration(
                      // color-mix(in srgb, bg-brand-subtle 55%, bg-elevated)
                      color: o.disabled ? k.bgSecondary : on ? Color.lerp(k.bgElevated, k.bgBrandSubtle, 0.55) : k.bgElevated,
                      borderRadius: BorderRadius.circular(m.radiusLg),
                      border: Border.all(color: on ? k.borderBrand : hover ? k.borderPrimary : k.borderSecondary),
                      boxShadow: [
                        if (on) BoxShadow(color: k.borderBrand, spreadRadius: 1),
                        if (focus) ...kashiRing(k.ringBrand, m),
                        if (!o.disabled) ...KashiShadows.of(context).xs,
                      ],
                    ),
                    child: row,
                  ));
        }),
    ];
    final body = switch (widget.layout) {
      KashiRadioLayout.inline => Wrap(spacing: KashiSpace.s6, runSpacing: KashiSpace.s3, children: items),
      _ => Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
          for (var i = 0; i < items.length; i++) ...[if (i > 0) const SizedBox(height: KashiSpace.s3), cards ? items[i] : Align(alignment: AlignmentDirectional.centerStart, child: items[i])],
        ]),
    };
    return Semantics(
      container: true,
      label: widget.legend,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        if (widget.legend != null) ...[
          // <legend class="k-label">, margin-block-end 12px
          ExcludeSemantics(child: Text(widget.legend!, style: m.text(KashiText.label, color: k.textSecondary).copyWith(leadingDistribution: TextLeadingDistribution.even))),
          const SizedBox(height: KashiSpace.s3),
        ],
        body,
        if (widget.error != null) ...[
          SizedBox(height: m.controlFieldGap),
          Text(widget.error!, style: m.text(KashiText.hint, color: k.textError)),
        ],
      ]),
    );
  }
}
