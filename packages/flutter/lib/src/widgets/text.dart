// Small text parts: a person, a label with an explanation, a link and a toolbar.
// persona.css, info-label.css, link.css and toolbar.css.
import 'package:flutter/material.dart';

import '../theme.dart';
import '../tokens.g.dart';
import 'display.dart';
import 'fields.dart';
import 'overlays.dart';
import 'shared.dart';
import 'surfaces.dart';

TextStyle _type(KashiMetrics m, double size, FontWeight weight, double height, Color color) =>
    TextStyle(fontFamily: m.fontFamily, fontSize: size, fontWeight: weight, height: height, color: color, leadingDistribution: TextLeadingDistribution.even);

enum KashiPersonaSize { sm, md, lg }

/// Kashi's persona, the same as `.k-persona`: an avatar next to a name, a role and a status. The avatar is not
/// read again by a screen reader; the status is.
class KashiPersona extends StatelessWidget {
  const KashiPersona({super.key, required this.name, this.secondary, this.tertiary, this.image, this.status, this.tone = KashiTone.brand, this.size = KashiPersonaSize.md, this.vertical = false, this.onTap});
  final String name;

  /// second line, such as a role or user name
  final String? secondary;

  /// third line; readable in [KashiPersonaSize.lg] or [vertical]
  final String? tertiary;
  final ImageProvider? image;
  final KashiAvatarStatus? status;

  /// the avatar's color without an [image]
  final KashiTone tone;
  final KashiPersonaSize size;

  /// text under the avatar, centred
  final bool vertical;

  /// makes the whole persona a link
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final (avatar, gap, nameSize, nameWeight, secondSize) = switch (size) {
      KashiPersonaSize.sm => (KashiAvatarSize.sm, KashiSpace.s2, m.fontSizeSm, KashiWeight.semibold, m.fontSizeXs),
      KashiPersonaSize.md => (KashiAvatarSize.md, KashiSpace.s3, m.fontSizeMd, KashiWeight.semibold, m.fontSizeSm),
      KashiPersonaSize.lg => (KashiAvatarSize.xl, KashiSpace.s4, m.fontSizeXl, KashiWeight.bold, m.fontSizeSm),
    };
    final st = switch (status) { KashiAvatarStatus.online => s.online, KashiAvatarStatus.offline => s.offline, KashiAvatarStatus.busy => s.busy, KashiAvatarStatus.away => s.away, null => null };
    Widget body(bool hover, bool focus) {
      Widget line(String t, TextStyle style) => Text(t, maxLines: 1, overflow: TextOverflow.ellipsis, style: style);
      final text = Column(crossAxisAlignment: vertical ? CrossAxisAlignment.center : CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        line(name, _type(m, nameSize, nameWeight, KashiLeading.snug, hover ? k.textBrand : k.textPrimary).copyWith(decoration: hover ? TextDecoration.underline : null, decorationColor: k.textBrand)),
        if (secondary != null) line(secondary!, _type(m, secondSize, KashiWeight.regular, KashiLeading.cozy, k.textSecondary)),
        if (tertiary != null) line(tertiary!, _type(m, m.fontSizeXs, KashiWeight.regular, KashiLeading.cozy, k.textTertiary)),
      ]);
      final children = [
        KashiAvatar(name: name, image: image, status: status, tone: tone, size: avatar),
        SizedBox(width: vertical ? null : gap, height: vertical ? gap : null),
        Flexible(child: text),
      ];
      final flex = vertical ? Column(mainAxisSize: MainAxisSize.min, children: children) : Row(mainAxisSize: MainAxisSize.min, children: children);
      return focus ? DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: kashiRing(k.ringBrand, m)), child: flex) : flex;
    }

    final label = [name, if (secondary != null) secondary!, if (tertiary != null) tertiary!, if (st != null) st].join(s.listSeparator);
    Widget sem(Widget c) => Semantics(container: true, link: onTap != null, label: label, onTap: onTap, child: ExcludeSemantics(child: c));
    return onTap == null ? sem(body(false, false)) : KashiPressable(onTap: onTap, semantics: sem, builder: (_, hover, focus, __) => body(hover, focus));
  }
}

/// Kashi's info label, the same as `.k-info-label`: a label with an "i" button that opens an explanation. It
/// opens with a tap, so it also works on a phone, unlike a tooltip.
class KashiInfoLabel extends StatelessWidget {
  const KashiInfoLabel(this.label, {super.key, this.info, this.child, this.required = false, this.infoLabel, this.above = false}) : assert(info != null || child != null);
  final String label;

  /// the explanation …
  final String? info;

  /// … or any widget, such as a text with a link
  final Widget? child;
  final bool required;

  /// name of the button for screen readers; "About {label}" by default
  final String? infoLabel;
  final bool above;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final name = infoLabel ?? KashiStrings.of(context).about(label);
    return Row(mainAxisSize: MainAxisSize.min, children: [
      Flexible(
        child: Text.rich(
          TextSpan(text: label, children: [if (required) TextSpan(text: ' *', style: TextStyle(color: k.textError))]),
          style: m.text(KashiText.label, color: k.textSecondary),
        ),
      ),
      const SizedBox(width: KashiSpace.s1),
      KashiPopover(
        content: info,
        above: above,
        builder: (context, toggle, open) => KashiPressable(
          onTap: toggle,
          semantics: (c) => Semantics(button: true, expanded: open, label: name, onTap: toggle, child: ExcludeSemantics(child: c)),
          builder: (_, hover, focus, __) => Container(
            width: KashiSpace.s6,
            height: KashiSpace.s6,
            alignment: Alignment.center,
            decoration: BoxDecoration(shape: BoxShape.circle, color: hover || open ? k.bgHover : null, boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
            child: KashiGlyph(GlyphShape.info, size: KashiSpace.s4, color: hover || open ? k.textPrimary : k.textTertiary),
          ),
        ),
        child: child,
      ),
    ]);
  }
}

/// `inline` inside a text, `subtle` in the text's own color, `standalone` alone, underlined on hover.
enum KashiLinkVariant { inline, subtle, standalone }

/// Kashi's link, the same as `.k-link`. Inside a text it is always underlined, so it is not known by its color
/// alone. In a [Text.rich] use [KashiLink.span].
class KashiLink extends StatelessWidget {
  const KashiLink(this.label, {super.key, required this.onTap, this.variant = KashiLinkVariant.inline, this.external = false, this.style});
  final String label;

  /// null disables it
  final VoidCallback? onTap;
  final KashiLinkVariant variant;

  /// opens outside the app: gets an icon, and a screen reader says so
  final bool external;

  /// the size and family around it; the default text style without one
  final TextStyle? style;

  /// The link on the baseline of the text around it: `Text.rich(TextSpan(children: [..., KashiLink.span(...)]))`.
  static InlineSpan span(String label, {required VoidCallback? onTap, KashiLinkVariant variant = KashiLinkVariant.inline, bool external = false, TextStyle? style}) =>
      WidgetSpan(alignment: PlaceholderAlignment.baseline, baseline: TextBaseline.alphabetic, child: KashiLink(label, onTap: onTap, variant: variant, external: external, style: style));

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final base = DefaultTextStyle.of(context).style.merge(style);
    final off = onTap == null, alone = variant == KashiLinkVariant.standalone, subtle = variant == KashiLinkVariant.subtle;
    return KashiPressable(
      onTap: onTap,
      semantics: (c) => Semantics(link: true, enabled: !off, label: external ? '$label${s.listSeparator}${s.newTab}' : label, onTap: onTap, child: ExcludeSemantics(child: c)),
      builder: (_, hover, focus, __) {
        final color = off ? k.textQuaternary : subtle && !hover ? base.color ?? k.textPrimary : k.textBrand;
        final under = !off && (!alone || hover);
        final text = Text(
          label,
          style: base.copyWith(
            color: color,
            fontWeight: subtle ? null : KashiWeight.medium,
            decoration: under ? TextDecoration.underline : TextDecoration.none,
            decorationColor: hover || alone ? color : color.withValues(alpha: color.a * 0.45),
            decorationThickness: hover && !alone ? 2 : 1,
          ),
        );
        final row = !external
            ? text
            : Row(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
                Flexible(child: text),
                SizedBox(width: alone ? KashiSpace.s1 : (base.fontSize ?? m.fontSizeMd) * 0.2),
                Text(String.fromCharCode(Icons.open_in_new.codePoint), style: TextStyle(fontFamily: Icons.open_in_new.fontFamily, fontSize: (base.fontSize ?? m.fontSizeMd) * 0.9, color: color, height: 1)),
              ]);
        return Container(
          constraints: alone ? const BoxConstraints(minHeight: KashiSpace.s6) : null,
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusSm), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
          child: alone ? Align(widthFactor: 1, heightFactor: 1, child: row) : row,
        );
      },
    );
  }
}

/// One tool of a [KashiToolbar]; a null [onPressed] disables it.
class KashiToolbarItem {
  const KashiToolbarItem(this.label, {required this.icon, required this.onPressed, this.selected, this.showLabel = false, this.divider = false});

  /// the tool's name: tooltip, screen reader and the row in the "more" menu
  final String label;
  final IconData icon;
  final VoidCallback? onPressed;

  /// on or off for a toggle; null for a plain button
  final bool? selected;
  final bool showLabel;

  /// a line before this tool
  final bool divider;
}

/// Kashi's toolbar, the same as `.k-toolbar`: small tertiary buttons in one framed row. With [overflow] the
/// tools that do not fit go to a "more" menu at the end.
class KashiToolbar extends StatelessWidget {
  const KashiToolbar({super.key, required this.items, required this.label, this.overflow = true, this.plain = false});
  final List<KashiToolbarItem> items;
  final String label;
  final bool overflow;

  /// without the frame
  final bool plain;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    Widget tool(int i) {
      final t = items[i], on = t.selected == true;
      final fg = t.onPressed == null ? k.textQuaternary : on ? k.textBrand : k.textSecondary;
      final button = KashiPressable(
        onTap: t.onPressed,
        semantics: (c) => Semantics(button: true, enabled: t.onPressed != null, toggled: t.selected, label: t.label, onTap: t.onPressed, child: ExcludeSemantics(child: c)),
        builder: (_, hover, focus, __) => Container(
          height: m.controlHeightSm,
          constraints: BoxConstraints(minWidth: m.controlHeightSm),
          padding: t.showLabel ? EdgeInsets.symmetric(horizontal: m.controlPaddingXSm) : null,
          decoration: BoxDecoration(color: on ? k.bgBrandSubtle : hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
          child: Row(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
            Icon(t.icon, size: 18, color: fg),
            if (t.showLabel) ...[const SizedBox(width: KashiSpace.s1_5), Text(t.label, maxLines: 1, style: m.text(KashiText.button, color: fg))],
          ]),
        ),
      );
      final child = t.showLabel ? button : KashiTooltip(message: t.label, child: button);
      if (!t.divider) return child;
      return Row(mainAxisSize: MainAxisSize.min, children: [
        Container(width: 1, height: m.controlHeightSm - KashiSpace.s2, margin: const EdgeInsets.symmetric(horizontal: KashiSpace.s1), color: k.borderSecondary),
        const SizedBox(width: KashiSpace.s1),
        child,
      ]);
    }

    Widget more(List<int> hidden) => KashiMenu(
          alignEnd: true,
          label: s.moreTools,
          items: [
            for (final (n, i) in hidden.indexed) ...[
              if (n > 0 && items[i].divider) const KashiMenuDivider(),
              KashiMenuItem(items[i].label, icon: items[i].icon, checked: items[i].selected, onSelected: items[i].onPressed),
            ],
          ],
          builder: (_, toggle, open) => Semantics(
            label: s.moreTools,
            expanded: open,
            child: KashiButton(square: true, size: KashiButtonSize.sm, variant: KashiButtonVariant.tertiary, onPressed: toggle, child: Icon(Icons.more_horiz, size: 18, color: k.textSecondary)),
          ),
        );
    final row = overflow
        ? KashiOverflowRow(
            count: items.length,
            gap: KashiSpace.s1,
            signature: Object.hashAll([MediaQuery.textScalerOf(context), m.density, for (final t in items) ...[t.label, t.showLabel, t.divider]]),
            item: tool,
            more: more,
          )
        : Wrap(spacing: KashiSpace.s1, runSpacing: KashiSpace.s1, crossAxisAlignment: WrapCrossAlignment.center, children: [for (var i = 0; i < items.length; i++) tool(i)]);
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: label,
      child: plain
          ? row
          : Container(
              padding: const EdgeInsets.all(KashiSpace.s1),
              decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusLg), border: Border.all(color: k.borderSecondary)),
              child: row,
            ),
    );
  }
}
