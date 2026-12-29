import 'package:flutter/material.dart';

import '../theme.dart';
import '../tokens.g.dart';

/// `.k-btn--*`
enum KashiButtonVariant { primary, secondary, tertiary, link, danger, dangerSecondary, ghost }

/// `.k-btn--xs … --xl`
enum KashiButtonSize { xs, sm, md, lg, xl }

/// Kashi's button, the same as `.k-btn` on the web: 40px (md) tall, 14/600 text, `--k-control-padding-x-*`,
/// a 1px border, radius control, a 6px gap between icon and label, hover colors from the tokens,
/// a 0.97 press scale and the focus ring.
class KashiButton extends StatefulWidget {
  const KashiButton({super.key, required this.onPressed, this.child, this.label, this.icon, this.trailingIcon,
      this.variant = KashiButtonVariant.secondary, this.size = KashiButtonSize.md, this.expand = false, this.square = false, this.borderRadius});
  final VoidCallback? onPressed;
  final Widget? child;
  final String? label;
  final IconData? icon, trailingIcon;
  final KashiButtonVariant variant;
  final KashiButtonSize size;
  /// full width (`inline-size: 100%`)
  final bool expand;
  /// a square icon button (`.k-btn--icon`) around a custom [child], such as a stroke glyph
  final bool square;
  /// corners for a button joined to another one, as in [KashiSplitButton]; the control radius without it
  final BorderRadiusGeometry? borderRadius;

  /// Height of size [s]; pass the theme's [KashiMetrics] to follow its density (`KashiMetrics.of(context)`).
  static double heightOf(KashiButtonSize s, [KashiMetrics m = KashiMetrics.standard]) => switch (s) {
        KashiButtonSize.xs => m.controlHeightXs,
        KashiButtonSize.sm => m.controlHeightSm,
        KashiButtonSize.md => m.controlHeightMd,
        KashiButtonSize.lg => m.controlHeightLg,
        KashiButtonSize.xl => m.controlHeightXl,
      };
  static double paddingOf(KashiButtonSize s, [KashiMetrics m = KashiMetrics.standard]) => switch (s) {
        KashiButtonSize.xs => m.controlPaddingXXs,
        KashiButtonSize.sm => m.controlPaddingXSm,
        KashiButtonSize.md => m.controlPaddingXMd,
        KashiButtonSize.lg => m.controlPaddingXLg,
        KashiButtonSize.xl => m.controlPaddingXXl,
      };

  @override
  State<KashiButton> createState() => _KashiButtonState();
}

class _KashiButtonState extends State<KashiButton> {
  bool _hover = false, _down = false, _focus = false;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, t = Theme.of(context).textTheme, m = KashiMetrics.of(context);
    final enabled = widget.onPressed != null;
    // the --_bg / --_bg-hover / --_fg / --_border of each variant in button.css
    final (Color bg, Color bgHover, Color fg, Color fgHover, Color border, Color ring) = switch (widget.variant) {
      KashiButtonVariant.primary => (k.bgBrand, k.bgBrandHover, k.textOnBrand, k.textOnBrand, Colors.transparent, k.ringBrand),
      KashiButtonVariant.secondary => (k.bgElevated, Color.lerp(k.bgElevated, k.textPrimary, 0.05)!, k.textSecondary, k.textPrimary, k.borderControl, k.ringBrand),
      KashiButtonVariant.tertiary => (Colors.transparent, k.bgHover, k.textSecondary, k.textPrimary, Colors.transparent, k.ringBrand),
      KashiButtonVariant.ghost => (k.bgBrandSubtle.withValues(alpha: 0), k.bgBrandSubtle, k.textBrand, k.textBrand, Colors.transparent, k.ringBrand),
      KashiButtonVariant.link => (Colors.transparent, Colors.transparent, k.textBrand, k.textBrand, Colors.transparent, k.ringBrand),
      KashiButtonVariant.danger => (k.bgError, k.bgErrorHover, k.textOnError, k.textOnError, Colors.transparent, k.ringError),
      KashiButtonVariant.dangerSecondary => (k.bgErrorSubtle, Color.lerp(k.bgErrorSubtle, k.textError, 0.1)!, k.textError, k.textError, Colors.transparent, k.ringError),
    };
    final link = widget.variant == KashiButtonVariant.link;
    var fill = _hover && enabled ? bgHover : bg;
    // :active → color-mix(… , #000 8%)
    if (_down && enabled && !link) fill = widget.variant == KashiButtonVariant.tertiary ? bgHover : Color.lerp(bgHover, Colors.black, 0.08)!;
    final color = _hover && enabled ? fgHover : fg;
    final h = link ? null : KashiButton.heightOf(widget.size, m);
    // the button text role (--k-type-button-*); xs and xl change only the size, like --_fs in button.css
    final style = t.labelMedium!.merge(m.text(KashiText.button)).copyWith(
      fontSize: widget.size == KashiButtonSize.xs ? m.fontSizeXs : widget.size == KashiButtonSize.xl ? m.fontSizeMd : null,
      color: color,
      decoration: link && _hover ? TextDecoration.underline : null,
      decorationColor: color,
    );
    final iconSize = widget.size == KashiButtonSize.xs ? 16.0 : 18.0;
    final content = Row(mainAxisSize: widget.expand ? MainAxisSize.max : MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
      if (widget.icon != null) Icon(widget.icon, size: iconSize, color: color),
      if (widget.icon != null && (widget.label != null || widget.child != null)) const SizedBox(width: KashiSpace.s1_5),
      if (widget.child != null) DefaultTextStyle.merge(style: style, child: widget.child!) else if (widget.label != null) Text(widget.label!, style: style),
      if (widget.trailingIcon != null) ...[const SizedBox(width: KashiSpace.s1_5), Icon(widget.trailingIcon, size: iconSize, color: color)],
    ]);
    final iconOnly = widget.square || (widget.label == null && widget.child == null);
    return Opacity(
      opacity: enabled ? 1 : 0.5,
      child: FocusableActionDetector(
        enabled: enabled,
        mouseCursor: enabled ? SystemMouseCursors.click : SystemMouseCursors.forbidden,
        onShowHoverHighlight: (v) => setState(() => _hover = v),
        onShowFocusHighlight: (v) => setState(() => _focus = v),
        actions: {ActivateIntent: CallbackAction<ActivateIntent>(onInvoke: (_) => widget.onPressed?.call())},
        child: Semantics(
          button: true,
          enabled: enabled,
          child: GestureDetector(
            onTapDown: (_) => setState(() => _down = true),
            onTapCancel: () => setState(() => _down = false),
            onTapUp: (_) => setState(() => _down = false),
            onTap: widget.onPressed,
            child: AnimatedScale(
              scale: _down && enabled && !link ? 0.97 : 1,
              duration: KashiMotion.fast,
              curve: KashiMotion.standard,
              child: AnimatedContainer(
                duration: KashiMotion.fast,
                curve: KashiMotion.standard,
                height: h,
                width: iconOnly && h != null ? h : null,
                padding: EdgeInsets.symmetric(horizontal: link || iconOnly ? 0 : KashiButton.paddingOf(widget.size, m)),
                decoration: BoxDecoration(
                  color: fill,
                  borderRadius: widget.borderRadius ?? BorderRadius.circular(m.radiusControl),
                  border: link ? null : Border.all(color: border),
                  boxShadow: _focus ? [BoxShadow(color: ring, spreadRadius: m.controlRingWidth)] : null,
                ),
                child: content,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

enum KashiCardVariant { outlined, elevated, filled }

enum KashiCardPadding { none, sm, md, lg }

/// Kashi's card, the same as `.k-card`: radius surface (20), a hairline `border-secondary`, `bg-elevated`,
/// a header (17/600 title, 14px tertiary description, 4px apart), a body and a footer with a top border.
/// Padding is `--k-control-surface-padding-*` (24 by default); the footer uses 0.66 of it vertically.
class KashiCard extends StatelessWidget {
  const KashiCard({super.key, this.title, this.description, this.actions, this.child, this.footer, this.variant = KashiCardVariant.outlined, this.padding = KashiCardPadding.md, this.onTap, this.disabled = false});
  final String? title, description;
  final List<Widget>? actions, footer;
  final Widget? child;
  final KashiCardVariant variant;
  final KashiCardPadding padding;
  final VoidCallback? onTap;

  /// faded, and neither [onTap] nor anything inside reacts; the text can still be read, so say why in it
  final bool disabled;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, t = Theme.of(context).textTheme, m = KashiMetrics.of(context);
    final p = switch (padding) {
      KashiCardPadding.none => 0.0,
      KashiCardPadding.sm => m.controlSurfacePaddingSm,
      KashiCardPadding.md => m.controlSurfacePaddingMd,
      KashiCardPadding.lg => m.controlSurfacePaddingLg,
    };
    final hasHeader = title != null || description != null || actions != null;
    final heading = Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      if (title != null) Text(title!, style: t.titleLarge!.merge(m.text(KashiText.title, color: disabled ? k.textSecondary : k.textPrimary))),
      if (title != null && description != null) const SizedBox(height: KashiSpace.s1),
      if (description != null) Text(description!, style: t.bodyMedium!.merge(m.text(KashiText.bodySm, color: disabled ? k.textSecondary : k.textTertiary))),
    ]);
    final card = Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: disabled || variant == KashiCardVariant.filled ? k.bgSecondary : k.bgElevated,
        borderRadius: BorderRadius.circular(m.radiusSurface),
        border: Border.all(color: variant == KashiCardVariant.outlined ? k.borderSecondary : Colors.transparent),
        // .k-card--elevated: --k-shadow-lg plus a 1px ring of border-secondary
        boxShadow: variant == KashiCardVariant.elevated && !disabled
            ? [
                BoxShadow(color: k.borderSecondary, spreadRadius: 1),
                ...KashiShadows.of(context).lg,
              ]
            : null,
      ),
      child: Opacity(opacity: disabled ? 0.75 : 1, child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        if (hasHeader)
          Padding(
            padding: EdgeInsets.all(p),
            child: actions == null
                ? heading
                : Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Expanded(child: heading),
                    const SizedBox(width: KashiSpace.s4),
                    Transform.translate(offset: const Offset(0, -KashiSpace.s1), child: Row(mainAxisSize: MainAxisSize.min, children: [for (var i = 0; i < actions!.length; i++) ...[if (i > 0) const SizedBox(width: KashiSpace.s2), actions![i]]])),
                  ]),
          ),
        if (child != null) Padding(padding: hasHeader ? EdgeInsets.fromLTRB(p, 0, p, p) : EdgeInsets.all(p), child: DefaultTextStyle.merge(style: t.bodyMedium, child: child!)),
        if (footer != null)
          Container(
            padding: EdgeInsets.symmetric(horizontal: p, vertical: p * 0.66),
            decoration: BoxDecoration(border: Border(top: BorderSide(color: k.borderSecondary))),
            child: Wrap(alignment: WrapAlignment.end, spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: footer!),
          ),
      ])),
    );
    if (disabled) return Semantics(container: true, enabled: false, child: ExcludeFocus(child: IgnorePointer(child: card)));
    return onTap == null ? card : Material(type: MaterialType.transparency, child: InkWell(borderRadius: BorderRadius.circular(m.radiusSurface), onTap: onTap, child: card));
  }
}
