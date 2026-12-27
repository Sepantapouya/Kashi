// The parts a phone app is built from: navigation bar, list with swipe actions, floating action button and
// split button. The same sizes, colors and motion as navigation-bar.css, list.css, fab.css and split-button.css.
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';

import '../theme.dart';
import '../tokens.g.dart';
import 'display.dart' show kashiDigits;
import 'fields.dart';
import 'overlays.dart';
import 'shared.dart';
import 'surfaces.dart';

Duration _calm(BuildContext context, Duration d) => (MediaQuery.maybeDisableAnimationsOf(context) ?? false) ? Duration.zero : d;

TextStyle _type(KashiMetrics m, double size, FontWeight weight, double height, Color color) =>
    TextStyle(fontFamily: m.fontFamily, fontSize: size, fontWeight: weight, height: height, color: color, leadingDistribution: TextLeadingDistribution.even);

// ─── navigation bar ─────────────────────────────────────────────────────────────────────────────────────────

/// Which labels a [KashiNavigationBar] shows; a screen reader always reads all of them.
enum KashiNavigationLabels { always, selected, never }

/// One destination of [KashiNavigationBar].
class KashiDestination {
  const KashiDestination(this.label, {required this.icon, this.activeIcon, this.badge, this.dot = false, this.disabled = false});

  /// one short word
  final String label;
  final IconData icon;

  /// the selected look, such as the filled version of [icon]
  final IconData? activeIcon;

  /// a counter on the icon; hidden at 0, "99+" above 99
  final int? badge;

  /// a dot without a number
  final bool dot;
  final bool disabled;
}

/// Kashi's navigation bar, the same as `.k-navigation`: three to five destinations at the bottom of a phone,
/// 64px tall. Put it in `Scaffold.bottomNavigationBar`; it adds the safe area itself.
class KashiNavigationBar extends StatelessWidget {
  const KashiNavigationBar({super.key, required this.items, required this.index, required this.onChanged, this.labels = KashiNavigationLabels.always, this.safeArea = true, this.label});
  final List<KashiDestination> items;
  final int index;
  final ValueChanged<int> onChanged;
  final KashiNavigationLabels labels;
  final bool safeArea;

  /// name of the bar for screen readers
  final String? label;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, s = KashiStrings.of(context);
    final bottom = safeArea ? MediaQuery.paddingOf(context).bottom : 0.0;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: label ?? s.navigation,
      child: Container(
        padding: EdgeInsets.only(bottom: bottom),
        decoration: BoxDecoration(color: k.bgElevated, border: Border(top: BorderSide(color: k.borderSecondary))),
        child: Center(
          heightFactor: 1,
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: KashiComponent.navigationMaxWidth),
            child: Row(children: [for (var i = 0; i < items.length; i++) Expanded(child: _item(context, i))]),
          ),
        ),
      ),
    );
  }

  Widget _item(BuildContext context, int i) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final it = items[i], on = i == index;
    final count = it.badge ?? 0;
    final shown = count > 99 ? '${kashiDigits(context, '99')}+' : kashiDigits(context, '$count');
    final note = count > 0 ? s.navigationBadge(kashiDigits(context, '$count')) : it.dot ? s.navigationDot : null;
    final slow = _calm(context, KashiMotion.slow), fast = _calm(context, KashiMotion.fast);
    return KashiPressable(
      onTap: it.disabled ? null : () => onChanged(i),
      semantics: (c) => Semantics(
        button: true,
        selected: on,
        enabled: !it.disabled,
        inMutuallyExclusiveGroup: true,
        label: note == null ? it.label : '${it.label}${s.listSeparator}$note',
        onTap: it.disabled ? null : () => onChanged(i),
        child: ExcludeSemantics(child: c),
      ),
      builder: (context, hover, focus, down) {
        final color = it.disabled ? k.textQuaternary : on ? k.textBrand : hover ? k.textPrimary : k.textTertiary;
        final style = _type(m, m.fontSizeXs, on ? KashiWeight.semibold : KashiWeight.medium, KashiLeading.tight, color);
        final icon = AnimatedScale(
          scale: down ? 0.94 : 1,
          duration: fast,
          child: Container(
            width: 56,
            height: 30,
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusFull), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
            child: Stack(clipBehavior: Clip.none, alignment: Alignment.center, children: [
              // the pill behind the icon opens from its middle
              Positioned.fill(
                child: AnimatedOpacity(
                  opacity: on ? 1 : 0,
                  duration: fast,
                  child: TweenAnimationBuilder<double>(
                    tween: Tween(end: on ? 1 : 0.5),
                    duration: slow,
                    curve: KashiMotion.spring,
                    builder: (_, x, c) => Transform(transform: Matrix4.diagonal3Values(x, 1, 1), alignment: Alignment.center, child: c),
                    child: DecoratedBox(decoration: BoxDecoration(color: k.bgBrandSubtle, borderRadius: BorderRadius.circular(m.radiusFull))),
                  ),
                ),
              ),
              Icon(on ? it.activeIcon ?? it.icon : it.icon, size: 22, color: color),
              if (count > 0)
                PositionedDirectional(
                  start: 28 + KashiSpace.s1,
                  top: -KashiSpace.s0_5,
                  child: Container(
                    constraints: const BoxConstraints(minWidth: 18),
                    height: 18,
                    padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s1),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: k.bgError, borderRadius: BorderRadius.circular(m.radiusFull), boxShadow: [BoxShadow(color: k.bgElevated, spreadRadius: KashiSpace.s0_5)]),
                    child: Text(shown, textScaler: TextScaler.noScaling, style: _type(m, 11, KashiWeight.semibold, 1, k.textOnError)),
                  ),
                )
              else if (it.dot)
                PositionedDirectional(
                  start: 28 + KashiSpace.s2,
                  top: KashiSpace.s0_5,
                  child: Container(width: KashiSpace.s2, height: KashiSpace.s2, decoration: BoxDecoration(color: k.bgError, shape: BoxShape.circle, boxShadow: [BoxShadow(color: k.bgElevated, spreadRadius: KashiSpace.s0_5)])),
                ),
            ]),
          ),
        );
        final text = Text(it.label, maxLines: 1, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: style);
        final one = labels == KashiNavigationLabels.selected;
        // half of the label's line and the gap: with no label the icon sits in the middle, and rises when selected
        final lift = (MediaQuery.textScalerOf(context).scale(m.fontSizeXs) * KashiLeading.tight + KashiSpace.s1) / 2;
        return Container(
          constraints: const BoxConstraints(minHeight: KashiComponent.navigationHeight),
          padding: const EdgeInsets.symmetric(vertical: KashiSpace.s1_5, horizontal: KashiSpace.s1),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, mainAxisSize: MainAxisSize.min, children: [
            if (!one)
              icon
            else
              TweenAnimationBuilder<double>(
                tween: Tween(end: on ? 0 : lift),
                duration: slow,
                curve: KashiMotion.spring,
                builder: (_, y, c) => Transform.translate(offset: Offset(0, y), child: c),
                child: icon,
              ),
            if (labels != KashiNavigationLabels.never) const SizedBox(height: KashiSpace.s1),
            if (labels == KashiNavigationLabels.always) text,
            if (one)
              TweenAnimationBuilder<double>(
                tween: Tween(end: on ? 1 : 0),
                duration: on ? slow : fast,
                curve: on ? KashiMotion.spring : KashiMotion.standard,
                builder: (_, t, c) => Opacity(
                  opacity: t.clamp(0.0, 1.0),
                  child: Transform.translate(offset: Offset(0, -6 * (1 - t)), child: Transform.scale(scale: 0.8 + 0.2 * t, alignment: Alignment.topCenter, child: c)),
                ),
                child: text,
              ),
          ]),
        );
      },
    );
  }
}

// ─── list ───────────────────────────────────────────────────────────────────────────────────────────────────

/// `.k-list` (plain) or `.k-list--card` (framed, rounded).
enum KashiListVariant { plain, card }

class _ListScope extends InheritedWidget {
  const _ListScope({required this.background, required this.small, required super.child});
  final Color background;
  final bool small;
  @override
  bool updateShouldNotify(_ListScope o) => o.background != background || o.small != small;
}

/// Kashi's list, the same as `.k-list`: rows of one to three lines, such as a settings page or a list of chats.
/// The children are usually [KashiListItem]s.
class KashiList extends StatelessWidget {
  const KashiList({super.key, required this.children, this.header, this.variant = KashiListVariant.plain, this.divided = true, this.small = false});
  final List<Widget> children;

  /// a title over the list
  final String? header;
  final KashiListVariant variant;

  /// a line between rows, from the start padding to the end
  final bool divided;
  final bool small;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final card = variant == KashiListVariant.card;
    Widget list = Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      for (final (i, c) in children.indexed)
        divided && i < children.length - 1
            ? Stack(children: [c, PositionedDirectional(bottom: 0, start: KashiSpace.s4, end: 0, child: IgnorePointer(child: Container(height: 1, color: k.borderSecondary)))])
            : c,
    ]);
    if (card) {
      list = Container(
        decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusLg)),
        foregroundDecoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusLg), border: Border.all(color: k.borderSecondary)),
        clipBehavior: Clip.antiAlias,
        child: Padding(padding: const EdgeInsets.all(1), child: list),
      );
    }
    list = _ListScope(background: card ? k.bgElevated : k.bgPrimary, small: small, child: list);
    if (header == null) return Semantics(container: true, explicitChildNodes: true, child: list);
    return Semantics(
      container: true,
      explicitChildNodes: true,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        Semantics(
          header: true,
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: KashiSpace.s2, horizontal: KashiSpace.s4),
            child: Text(header!, style: _type(m, m.fontSizeSm, KashiWeight.medium, KashiLeading.normal, k.textTertiary)),
          ),
        ),
        list,
      ]),
    );
  }
}

enum KashiListActionTone { neutral, brand, danger }

/// A button behind a [KashiListItem], shown when the row is swiped.
class KashiListAction {
  const KashiListAction(this.label, {required this.onSelected, this.icon, this.tone = KashiListActionTone.neutral});
  final String label;
  final IconData? icon;
  final KashiListActionTone tone;
  final VoidCallback onSelected;
}

/// One row of a [KashiList]. With [actions] or [onDelete] the row swipes towards its start and shows the
/// buttons; the "⋯" button opens the same buttons without a drag, and a screen reader gets them as actions.
class KashiListItem extends StatefulWidget {
  const KashiListItem({super.key, required this.title, this.description, this.leading, this.trailing, this.onTap, this.chevron = false, this.selected = false, this.disabled = false, this.actions = const [], this.onDelete});
  final String title;
  final String? description;

  /// an icon, avatar or image at the start
  final Widget? leading;

  /// a text, badge or control at the end, such as [KashiSwitch]
  final Widget? trailing;
  final VoidCallback? onTap;

  /// an arrow at the end, for a row that opens a page
  final bool chevron;
  final bool selected, disabled;
  final List<KashiListAction> actions;

  /// adds a red "delete" button after [actions]; remove the row yourself in the callback
  final VoidCallback? onDelete;
  @override
  State<KashiListItem> createState() => _KashiListItemState();
}

class _KashiListItemState extends State<KashiListItem> with SingleTickerProviderStateMixin {
  // how far the row is moved, in pixels
  late final _x = AnimationController.unbounded(vsync: this, value: 0);
  final _more = FocusNode();
  bool _open = false;
  double _raw = 0;

  @override
  void dispose() {
    _x.dispose();
    _more.dispose();
    super.dispose();
  }

  List<KashiListAction> _all(BuildContext context) => [
        ...widget.actions,
        if (widget.onDelete != null) KashiListAction(KashiStrings.of(context).removeShort, icon: Icons.delete_outline, tone: KashiListActionTone.danger, onSelected: widget.onDelete!),
      ];

  void _set(bool open, double width) {
    setState(() => _open = open);
    final to = open ? width : 0.0;
    final d = _calm(context, KashiMotion.slow);
    if (d == Duration.zero) {
      _x.value = to;
    } else {
      _x.animateTo(to, duration: d, curve: KashiMotion.standard);
    }
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final scope = context.dependOnInheritedWidgetOfExactType<_ListScope>();
    final bg = scope?.background ?? k.bgPrimary, small = scope?.small ?? false;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final all = _all(context);
    final swipe = all.isNotEmpty && !widget.disabled;
    final width = all.length * KashiComponent.listActionWidth;
    final off = widget.disabled;
    final tap = off ? null : widget.onTap;
    final titleColor = off ? k.textQuaternary : widget.selected ? k.textBrand : k.textPrimary;

    final text = Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      Text(widget.title, style: _type(m, m.fontSizeMd, KashiWeight.medium, KashiLeading.snug, titleColor)),
      if (widget.description != null) ...[
        const SizedBox(height: KashiSpace.s0_5),
        Text(widget.description!, style: _type(m, m.fontSizeSm, KashiWeight.regular, KashiLeading.cozy, off ? k.textQuaternary : k.textTertiary)),
      ],
    ]);
    final after = widget.trailing != null || widget.chevron || swipe;
    Widget main(bool focus) => Container(
          constraints: BoxConstraints(minHeight: small ? KashiSpace.s10 * m.density : m.componentListRowHeight),
          padding: EdgeInsetsDirectional.fromSTEB(KashiSpace.s4, small ? KashiSpace.s1_5 : KashiSpace.s2_5, after ? 0 : KashiSpace.s4, small ? KashiSpace.s1_5 : KashiSpace.s2_5),
          foregroundDecoration: focus ? BoxDecoration(border: Border.all(color: k.ringBrand, width: m.controlRingWidth), borderRadius: BorderRadius.circular(m.radiusMd)) : null,
          child: Row(children: [
            if (widget.leading != null) ...[
              ConstrainedBox(
                constraints: const BoxConstraints(minWidth: KashiSpace.s6),
                child: Center(widthFactor: 1, heightFactor: 1, child: IconTheme.merge(data: IconThemeData(size: 22, color: off ? k.textQuaternary : widget.selected ? k.textBrand : k.textTertiary), child: widget.leading!)),
              ),
              const SizedBox(width: KashiSpace.s3),
            ],
            Expanded(child: text),
          ]),
        );
    Widget sem(Widget c) => Semantics(
          container: true,
          button: widget.onTap != null,
          enabled: widget.onTap != null ? !off : null,
          selected: widget.selected ? true : null,
          customSemanticsActions: swipe ? {for (final a in all) CustomSemanticsAction(label: a.label): () => _run(a, width)} : null,
          child: c,
        );
    Widget row(bool hover, bool focus) => Container(
          color: widget.selected
              ? Color.alphaBlend(k.bgBrandSubtle, bg)
              : hover
                  ? Color.alphaBlend(k.bgHover, bg)
                  : bg,
          child: main(focus),
        );
    final body = widget.onTap == null ? sem(row(false, false)) : KashiPressable(onTap: tap, semantics: (c) => sem(c), builder: (_, hover, focus, __) => row(hover, focus));
    final tail = !after
        ? null
        : Padding(
            padding: const EdgeInsetsDirectional.only(start: KashiSpace.s3, end: KashiSpace.s4),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              if (widget.trailing != null) DefaultTextStyle.merge(style: _type(m, m.fontSizeSm, KashiWeight.regular, KashiLeading.normal, k.textTertiary), child: IconTheme.merge(data: IconThemeData(size: 18, color: k.textTertiary), child: widget.trailing!)),
              if (widget.trailing != null && widget.chevron) const SizedBox(width: KashiSpace.s2),
              if (widget.chevron) KashiGlyph(rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, size: 18, color: k.textQuaternary),
              if (swipe) ...[
                if (widget.trailing != null || widget.chevron) const SizedBox(width: KashiSpace.s2),
                KashiPressable(
                  focusNode: _more,
                  onTap: () => _set(!_open, width),
                  semantics: (c) => Semantics(button: true, expanded: _open, label: s.listActionsFor(widget.title), onTap: () => _set(!_open, width), child: ExcludeSemantics(child: c)),
                  builder: (_, hover, focus, __) => Container(
                    width: KashiSpace.s8,
                    height: KashiSpace.s8,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(color: hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
                    child: Icon(Icons.more_horiz, size: 18, color: hover ? k.textPrimary : k.textTertiary),
                  ),
                ),
              ],
            ]),
          );
    // the trailing part keeps its own taps; its background follows the row
    Widget front = ColoredBox(color: widget.selected ? Color.alphaBlend(k.bgBrandSubtle, bg) : bg, child: Row(children: [Expanded(child: body), if (tail != null) tail]));
    if (!swipe) return front;

    front = GestureDetector(
      behavior: HitTestBehavior.opaque,
      excludeFromSemantics: true,
      onHorizontalDragStart: (_) {
        _x.stop();
        _raw = _x.value;
      },
      onHorizontalDragUpdate: (d) {
        _raw += rtl ? d.delta.dx : -d.delta.dx;
        // past the buttons the row resists
        _x.value = math.max(0, _raw > width ? width + (_raw - width) * 0.2 : _raw);
      },
      onHorizontalDragEnd: (d) {
        final v = (rtl ? 1 : -1) * (d.primaryVelocity ?? 0);
        _set(v.abs() > 700 ? v > 0 : _x.value > width / 2, width);
      },
      onHorizontalDragCancel: () => _set(_open, width),
      child: front,
    );
    return TapRegion(
      onTapOutside: (_) => _open ? _set(false, width) : null,
      child: CallbackShortcuts(
        bindings: {
          if (_open)
            const SingleActivator(LogicalKeyboardKey.escape): () {
              _set(false, width);
              _more.requestFocus();
            },
        },
        child: ClipRect(
          child: AnimatedBuilder(
            animation: _x,
            child: front,
            builder: (context, child) => Stack(children: [
              if (_x.value > 0)
                PositionedDirectional(
                  top: 0,
                  bottom: 0,
                  end: 0,
                  child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [for (final a in all) _action(context, a, width)]),
                ),
              Transform.translate(offset: Offset(rtl ? _x.value : -_x.value, 0), child: child),
            ]),
          ),
        ),
      ),
    );
  }

  void _run(KashiListAction a, double width) {
    _set(false, width);
    a.onSelected();
  }

  Widget _action(BuildContext context, KashiListAction a, double width) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final (bg, fg) = switch (a.tone) {
      KashiListActionTone.neutral => (k.bgTertiary, k.textPrimary),
      KashiListActionTone.brand => (k.bgBrand, k.textOnBrand),
      KashiListActionTone.danger => (k.bgError, k.textOnError),
    };
    return KashiPressable(
      onTap: () => _run(a, width),
      semantics: (c) => Semantics(button: true, label: a.label, onTap: () => _run(a, width), child: ExcludeSemantics(child: c)),
      builder: (_, __, focus, ___) => Container(
        width: KashiComponent.listActionWidth,
        padding: const EdgeInsets.all(KashiSpace.s1),
        color: bg,
        foregroundDecoration: focus ? BoxDecoration(border: Border.all(color: fg, width: KashiSpace.s0_5), borderRadius: BorderRadius.circular(m.radiusMd)) : null,
        child: FittedBox(
          fit: BoxFit.scaleDown,
          child: Column(mainAxisAlignment: MainAxisAlignment.center, mainAxisSize: MainAxisSize.min, children: [
            if (a.icon != null) ...[Icon(a.icon, size: 20, color: fg), const SizedBox(height: KashiSpace.s0_5)],
            Text(a.label, maxLines: 1, style: _type(m, m.fontSizeXs, KashiWeight.semibold, KashiLeading.tight, fg)),
          ]),
        ),
      ),
    );
  }
}

// ─── floating action button ─────────────────────────────────────────────────────────────────────────────────

enum KashiFabVariant { primary, secondary, surface }

/// 40, 56 and 72px.
enum KashiFabSize { sm, md, lg }

/// Kashi's floating action button, the same as `.k-fab`: the main action of a phone screen. Put it in
/// `Scaffold.floatingActionButton`. [label] is read by screen readers and, with [extended], shown.
class KashiFab extends StatelessWidget {
  const KashiFab({super.key, required this.icon, required this.label, required this.onPressed, this.extended = false, this.variant = KashiFabVariant.primary, this.size = KashiFabSize.md, this.iconTurns = 0, this.expanded});
  final IconData icon;
  final String label;
  final VoidCallback? onPressed;
  final bool extended;
  final KashiFabVariant variant;
  final KashiFabSize size;

  /// rotation of the icon in turns, animated; [KashiFabMenu] turns "+" into "×" with 1/8
  final double iconTurns;

  /// open or closed state of the menu it opens, for screen readers
  final bool? expanded;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), sh = KashiShadows.of(context);
    final (px, icon, radius, font) = switch (size) {
      KashiFabSize.sm => (KashiComponent.fabSizeSm, 20.0, m.radiusMd, m.fontSizeSm),
      KashiFabSize.md => (KashiComponent.fabSizeMd, 24.0, m.radiusLg, m.fontSizeMd),
      KashiFabSize.lg => (KashiComponent.fabSizeLg, 30.0, m.radiusXxl, m.fontSizeLg),
    };
    final off = onPressed == null;
    return KashiPressable(
      onTap: onPressed,
      semantics: (c) => Semantics(button: true, enabled: !off, expanded: expanded, label: label, onTap: onPressed, child: ExcludeSemantics(child: c)),
      builder: (context, hover, focus, down) {
        final (Color bg, Color over, Color fg) = switch (variant) {
          KashiFabVariant.primary => (k.bgBrand, k.bgBrandHover, k.textOnBrand),
          KashiFabVariant.secondary => (Color.alphaBlend(k.bgBrandSubtle, k.bgElevated), Color.alphaBlend(k.bgHover, Color.alphaBlend(k.bgBrandSubtle, k.bgElevated)), k.textBrand),
          KashiFabVariant.surface => (k.bgElevated, Color.alphaBlend(k.bgHover, k.bgElevated), k.textPrimary),
        };
        final color = off ? k.textQuaternary : fg;
        return AnimatedScale(
          scale: down ? 0.95 : 1,
          duration: _calm(context, KashiMotion.fast),
          curve: KashiMotion.spring,
          child: AnimatedContainer(
            duration: _calm(context, KashiMotion.fast),
            height: px,
            constraints: BoxConstraints(minWidth: px),
            padding: extended ? const EdgeInsets.symmetric(horizontal: KashiSpace.s5) : EdgeInsets.zero,
            decoration: BoxDecoration(
              color: off ? k.bgSecondary : hover ? over : bg,
              borderRadius: BorderRadius.circular(radius),
              border: variant == KashiFabVariant.surface ? Border.all(color: k.borderPrimary) : null,
              boxShadow: off ? null : [...(hover ? sh.xl : sh.lg), if (focus) ...kashiRing(k.ringBrand, m)],
            ),
            child: Row(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
              AnimatedRotation(turns: iconTurns, duration: _calm(context, KashiMotion.slow), curve: KashiMotion.spring, child: Icon(this.icon, size: icon, color: color)),
              if (extended) ...[const SizedBox(width: KashiSpace.s2), Text(label, maxLines: 1, style: _type(m, font, KashiWeight.semibold, KashiLeading.tight, color))],
            ]),
          ),
        );
      },
    );
  }
}

/// A [KashiFab] that opens two to six related actions over itself, the same as `.k-fab-menu`: separate pills
/// that rise from the button. ↑ ↓ Home End move, Enter picks, Esc or a tap outside closes.
class KashiFabMenu extends StatefulWidget {
  const KashiFabMenu({super.key, required this.items, required this.label, this.icon = Icons.add, this.extended = false, this.variant = KashiFabVariant.primary, this.size = KashiFabSize.md, this.rotateIcon = true, this.alignEnd = true});
  final List<KashiMenuItem> items;
  final String label;
  final IconData icon;
  final bool extended;
  final KashiFabVariant variant;
  final KashiFabSize size;

  /// "+" turns into "×" while open
  final bool rotateIcon;

  /// the pills line up with the button's end edge; false for a button at the start of the screen
  final bool alignEnd;
  @override
  State<KashiFabMenu> createState() => _KashiFabMenuState();
}

class _KashiFabMenuState extends State<KashiFabMenu> {
  bool _open = false;
  late List<FocusNode> _nodes = [for (final _ in widget.items) FocusNode()];

  @override
  void didUpdateWidget(KashiFabMenu old) {
    super.didUpdateWidget(old);
    if (old.items.length == widget.items.length) return;
    for (final n in _nodes) {
      n.dispose();
    }
    _nodes = [for (final _ in widget.items) FocusNode()];
  }

  @override
  void dispose() {
    for (final n in _nodes) {
      n.dispose();
    }
    super.dispose();
  }

  List<int> get _on => [for (var i = 0; i < widget.items.length; i++) if (widget.items[i].onSelected != null) i];

  void _toggle() {
    setState(() => _open = !_open);
    if (_open && _on.isNotEmpty) WidgetsBinding.instance.addPostFrameCallback((_) => WidgetsBinding.instance.addPostFrameCallback((_) => mounted && _open ? _nodes[_on.first].requestFocus() : null));
  }

  KeyEventResult _key(KeyEvent e, int i) {
    if (e is KeyUpEvent || _on.isEmpty) return KeyEventResult.ignored;
    final at = _on.indexOf(i), n = _on.length;
    final to = switch (e.logicalKey) {
      LogicalKeyboardKey.arrowDown => (at + 1) % n,
      LogicalKeyboardKey.arrowUp => (at - 1 + n) % n,
      LogicalKeyboardKey.home => 0,
      LogicalKeyboardKey.end => n - 1,
      _ => -1,
    };
    if (to < 0) return KeyEventResult.ignored;
    _nodes[_on[to]].requestFocus();
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    Widget pill(int i) {
      final e = widget.items[i], off = e.onSelected == null;
      void pick() {
        setState(() => _open = false);
        e.onSelected!();
      }

      final color = off ? k.textQuaternary : e.danger ? k.textError : k.textPrimary;
      // the one next to the button comes first
      final delay = math.min(widget.items.length - 1 - i, 3) * 30;
      final total = KashiMotion.slow.inMilliseconds + delay;
      return TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: 1),
        duration: _calm(context, Duration(milliseconds: total)),
        curve: Interval(delay / total, 1, curve: KashiMotion.spring),
        builder: (_, t, c) => Opacity(
          opacity: t.clamp(0.0, 1.0),
          child: Transform.translate(offset: Offset(0, 12 * (1 - t)), child: Transform.scale(scale: 0.9 + 0.1 * t, child: c)),
        ),
        child: KashiPressable(
          focusNode: _nodes[i],
          onTap: off ? null : pick,
          onKey: (ev) => _key(ev, i),
          semantics: (c) => Semantics(button: true, enabled: !off, label: e.label, onTap: off ? null : pick, child: ExcludeSemantics(child: c)),
          builder: (_, hover, focus, __) => Container(
            constraints: BoxConstraints(minHeight: m.controlHeightXl),
            padding: const EdgeInsetsDirectional.only(start: KashiSpace.s4, end: KashiSpace.s5),
            decoration: BoxDecoration(
              color: hover || focus ? Color.alphaBlend(k.bgHover, k.bgElevated) : k.bgElevated,
              borderRadius: BorderRadius.circular(m.radiusFull),
              border: Border.all(color: k.borderPrimary),
              boxShadow: [...KashiShadows.of(context).md, if (focus) ...kashiRing(k.ringBrand, m)],
            ),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              if (e.icon != null) ...[Icon(e.icon, size: m.controlActionIconSize, color: off || e.danger ? color : k.textBrand), const SizedBox(width: KashiSpace.s2)],
              Flexible(child: Text(e.label, style: _type(m, m.fontSizeSm, KashiWeight.medium, KashiLeading.normal, color))),
            ]),
          ),
        ),
      );
    }

    return KashiAnchoredPanel(
      open: _open,
      onClose: () => setState(() => _open = false),
      matchWidth: false,
      alignEnd: widget.alignEnd,
      preferUp: true,
      gap: KashiSpace.s2,
      maxHeight: widget.items.length * (m.controlHeightXl + KashiSpace.s2),
      target: KashiFab(icon: widget.icon, label: widget.label, extended: widget.extended, variant: widget.variant, size: widget.size, expanded: _open, iconTurns: _open && widget.rotateIcon ? 0.125 : 0, onPressed: _toggle),
      panel: (ctx, _) => Semantics(
        container: true,
        explicitChildNodes: true,
        label: widget.label,
        child: Material(
          type: MaterialType.transparency,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: widget.alignEnd ? CrossAxisAlignment.end : CrossAxisAlignment.start,
            children: [for (var i = 0; i < widget.items.length; i++) ...[if (i > 0) const SizedBox(height: KashiSpace.s2), pill(i)]],
          ),
        ),
      ),
    );
  }
}

// ─── split button ───────────────────────────────────────────────────────────────────────────────────────────

/// Kashi's split button, the same as `.k-split`: the main action, and a menu of its variations next to it.
/// They are two buttons with two names, so both work with a keyboard and a screen reader.
class KashiSplitButton extends StatelessWidget {
  const KashiSplitButton({super.key, required this.label, required this.onPressed, required this.items, this.icon, this.variant = KashiButtonVariant.primary, this.size = KashiButtonSize.md, this.menuLabel, this.expand = false});
  final String label;

  /// null disables both halves
  final VoidCallback? onPressed;
  final List<KashiMenuEntry> items;
  final IconData? icon;
  final KashiButtonVariant variant;
  final KashiButtonSize size;

  /// name of the menu button for screen readers
  final String? menuLabel;

  /// full width; the main half grows
  final bool expand;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final r = Radius.circular(m.radiusControl);
    final solid = variant == KashiButtonVariant.primary || variant == KashiButtonVariant.danger;
    final fg = switch (variant) {
      KashiButtonVariant.primary => k.textOnBrand,
      KashiButtonVariant.danger => k.textOnError,
      KashiButtonVariant.dangerSecondary => k.textError,
      KashiButtonVariant.ghost => k.textBrand,
      _ => k.textSecondary,
    };
    final main = KashiButton(label: label, icon: icon, onPressed: onPressed, variant: variant, size: size, expand: expand, borderRadius: BorderRadiusDirectional.horizontal(start: r));
    final menu = KashiMenu(
      items: items,
      alignEnd: true,
      label: menuLabel ?? KashiStrings.of(context).splitMore,
      builder: (context, toggle, open) => Semantics(
        label: menuLabel ?? KashiStrings.of(context).splitMore,
        expanded: open,
        child: KashiButton(
          square: true,
          variant: variant,
          size: size,
          onPressed: onPressed == null ? null : toggle,
          borderRadius: BorderRadiusDirectional.horizontal(end: r),
          child: AnimatedRotation(turns: open ? 0.5 : 0, duration: _calm(context, KashiMotion.normal), curve: KashiMotion.standard, child: KashiGlyph(GlyphShape.chevronDown, size: 18, color: fg)),
        ),
      ),
    );
    return Row(mainAxisSize: expand ? MainAxisSize.max : MainAxisSize.min, children: [
      expand ? Expanded(child: main) : Flexible(child: main),
      // a light line between two solid halves; a bordered pair shares one border
      if (solid) SizedBox(width: 1, height: KashiButton.heightOf(size, m), child: ColoredBox(color: Color.alphaBlend(fg.withValues(alpha: fg.a * 0.35), variant == KashiButtonVariant.danger ? k.bgError : k.bgBrand).withValues(alpha: onPressed == null ? 0.5 : 1))),
      solid ? menu : Transform.translate(offset: Offset(Directionality.of(context) == TextDirection.rtl ? 1 : -1, 0), child: menu),
    ]);
  }
}
