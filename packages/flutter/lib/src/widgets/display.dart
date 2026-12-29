// Structure and display: tabs, segmented control, badge, alert, banner, avatar, divider, skeleton, progress,
// empty state and accordion — the same sizes, colors and motion as packages/css/src/components/*.css.
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../theme.dart';
import '../tokens.g.dart';
import 'controls.dart' show kashiLine;
import 'fields.dart';
import 'overlays.dart';
import 'shared.dart';

// ─── sliding indicator ──────────────────────────────────────────────────────────────────────────────────────

/// The web's `.k-tabs__indicator` / `.k-segmented__indicator`: a box that follows the selected item, its
/// position on the spring curve and its size on the standard curve, over --k-duration-slow.
class _Indicator extends StatefulWidget {
  const _Indicator({required this.stackKey, required this.targetKey, required this.builder, this.line = false});
  final GlobalKey stackKey, targetKey;
  final Widget Function(Rect r) builder;
  /// a 2px bar under the item (`.k-tabs--line`), not a box behind it
  final bool line;
  @override
  State<_Indicator> createState() => _IndicatorState();
}

class _IndicatorState extends State<_Indicator> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: KashiMotion.slow, value: 1);
  Rect? _from, _to;

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  Rect get _now {
    final f = _from!, to = _to!;
    if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) return to;
    final p = KashiMotion.spring.transform(_c.value), s = KashiMotion.standard.transform(_c.value);
    double l(double a, double b, double t) => a + (b - a) * t;
    return Rect.fromLTWH(l(f.left, to.left, p), l(f.top, to.top, p), l(f.width, to.width, s), l(f.height, to.height, s));
  }

  void _measure(Duration _) {
    if (!mounted) return;
    final stack = widget.stackKey.currentContext?.findRenderObject() as RenderBox?;
    final t = widget.targetKey.currentContext?.findRenderObject() as RenderBox?;
    if (stack == null || t == null || !t.hasSize || !stack.hasSize) return;
    final r = t.localToGlobal(Offset.zero, ancestor: stack) & t.size;
    if (r == _to) return;
    setState(() {
      if (_to == null) {
        _from = _to = r;
      } else {
        _from = _now;
        _to = r;
        _c.forward(from: 0);
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    WidgetsBinding.instance.addPostFrameCallback(_measure);
    if (_to == null) return const Positioned(left: 0, top: 0, child: SizedBox.shrink());
    return AnimatedBuilder(
      animation: _c,
      builder: (context, _) {
        final r = _now;
        return Positioned.fromRect(rect: r, child: IgnorePointer(child: widget.builder(r)));
      },
    );
  }
}

/// Arrow keys between items in a row (in RTL ← is the next one), Home and End.
int? _rowKey(KeyEvent e, {required bool rtl, required int at, required int count, required bool Function(int) enabled}) {
  if (e is KeyUpEvent) return null;
  final k = e.logicalKey;
  int step;
  if (k == LogicalKeyboardKey.arrowLeft) {
    step = rtl ? 1 : -1;
  } else if (k == LogicalKeyboardKey.arrowRight) {
    step = rtl ? -1 : 1;
  } else if (k == LogicalKeyboardKey.home) {
    for (var i = 0; i < count; i++) {
      if (enabled(i)) return i;
    }
    return null;
  } else if (k == LogicalKeyboardKey.end) {
    for (var i = count - 1; i >= 0; i--) {
      if (enabled(i)) return i;
    }
    return null;
  } else {
    return null;
  }
  for (var j = 1; j <= count; j++) {
    final i = (at + step * j + count * j) % count;
    if (enabled(i)) return i;
  }
  return null;
}

// ─── tabs ───────────────────────────────────────────────────────────────────────────────────────────────────

/// `.k-tabs--line | --pill | --segmented`.
enum KashiTabsVariant { line, pill, segmented }

/// `.k-tabs` (40px tabs) or `.k-tabs--sm` (32px, 12px text).
enum KashiTabsSize { md, sm }

/// One tab of [KashiTabs].
class KashiTab {
  const KashiTab(this.label, {this.icon, this.badge, this.disabled = false});
  final String label;
  final IconData? icon;
  /// a count beside the label (`.k-tabs__tab .k-badge`)
  final String? badge;
  final bool disabled;
}

/// Kashi's tabs, the same as `.k-tabs`: 14/600 tabs, 40px tall with 12px inline padding, tertiary until selected;
/// `line` has a hairline under the list and a 2px brand bar under the selected tab (tabs 16px apart, 4px padding),
/// `pill` a brand-subtle pill, `segmented` a raised box on a muted rail with 3px padding. The selection marker
/// slides like the web's indicator. ← → (mirrored in RTL), Home and End move the selection; the panel
/// ([children]) sits 16px under the list.
class KashiTabs extends StatefulWidget {
  const KashiTabs({super.key, required this.tabs, required this.index, required this.onChanged, this.children, this.variant = KashiTabsVariant.line, this.size = KashiTabsSize.md, this.block = false, this.overflow = false});
  final List<KashiTab> tabs;
  final int index;
  final ValueChanged<int> onChanged;
  /// one panel per tab; the selected one is shown under the list
  final List<Widget>? children;
  final KashiTabsVariant variant;
  final KashiTabsSize size;
  /// tabs share the full width (`.k-tabs--block`)
  final bool block;
  /// tabs that do not fit go to a "more" menu instead of a sideways scroll; the selected one always stays
  final bool overflow;
  @override
  State<KashiTabs> createState() => _KashiTabsState();
}

class _KashiTabsState extends State<KashiTabs> {
  final _stack = GlobalKey();
  late List<GlobalKey> _keys = [for (final _ in widget.tabs) GlobalKey()];
  late List<FocusNode> _nodes = [for (final _ in widget.tabs) FocusNode()];
  List<int> _visible = const [];

  @override
  void didUpdateWidget(KashiTabs old) {
    super.didUpdateWidget(old);
    if (old.tabs.length != widget.tabs.length) {
      for (final n in _nodes) {
        n.dispose();
      }
      _keys = [for (final _ in widget.tabs) GlobalKey()];
      _nodes = [for (final _ in widget.tabs) FocusNode()];
    }
  }

  @override
  void dispose() {
    for (final n in _nodes) {
      n.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // no tabs yet, or an index left over from a longer list, must not throw
    if (widget.tabs.isEmpty) return const SizedBox.shrink();
    final index = widget.index.clamp(0, widget.tabs.length - 1);
    final k = context.kashi, m = KashiMetrics.of(context);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final v = widget.variant, sm = widget.size == KashiTabsSize.sm;
    final seg = v == KashiTabsVariant.segmented, line = v == KashiTabsVariant.line;
    const inset = KashiComponent.segmentedInset;
    final h = seg ? m.controlHeightSm : sm ? KashiSpace.s8 * m.density : m.controlHeightMd;
    final px = line ? KashiSpace.s1 : sm ? KashiSpace.s2 : KashiSpace.s3;
    final gap = line ? KashiSpace.s4 : KashiSpace.s1;
    final tabRadius = seg ? m.radiusControl - inset : m.radiusMd;
    final fontRole = sm ? KashiText.caption : KashiText.label;

    final over = widget.overflow && !widget.block;

    Widget tab(int i) {
      final t = widget.tabs[i], selected = i == index;
      return KashiPressable(
        key: _keys[i],
        focusNode: _nodes[i],
        onTap: t.disabled
            ? null
            : () {
                _nodes[i].requestFocus();
                widget.onChanged(i);
              },
        onKey: (e) {
          final to = _rowKey(e, rtl: rtl, at: i, count: widget.tabs.length, enabled: (j) => !widget.tabs[j].disabled && (!over || _visible.contains(j)));
          if (to == null) return KeyEventResult.ignored;
          widget.onChanged(to);
          _nodes[to].requestFocus();
          return KeyEventResult.handled;
        },
        semantics: (c) => Semantics(selected: selected, button: true, enabled: !t.disabled, inMutuallyExclusiveGroup: true, label: t.label, child: ExcludeSemantics(child: c)),
        builder: (context, hover, focus, down) {
          final color = t.disabled
              ? k.textQuaternary
              : selected
                  ? (v == KashiTabsVariant.pill ? k.textBrand : k.textPrimary)
                  : hover
                      ? k.textPrimary
                      : k.textTertiary;
          final style = m.text(fontRole, color: color).copyWith(fontWeight: KashiWeight.semibold, height: KashiLeading.normal);
          return AnimatedContainer(
            duration: KashiMotion.fast,
            constraints: BoxConstraints(minHeight: h),
            padding: EdgeInsets.symmetric(horizontal: px),
            decoration: BoxDecoration(
              color: v == KashiTabsVariant.pill && hover && !selected ? k.bgHover : null,
              borderRadius: BorderRadius.circular(line ? 0 : tabRadius),
            ),
            // :focus-visible { box-shadow: inset var(--k-ring-brand) }
            foregroundDecoration: focus ? BoxDecoration(border: Border.all(color: k.ringBrand, width: m.controlRingWidth), borderRadius: BorderRadius.circular(line ? m.radiusSm : tabRadius)) : null,
            child: Row(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
              if (t.icon != null) ...[Icon(t.icon, size: m.controlActionIconSize, color: color), const SizedBox(width: KashiSpace.s2)],
              Text(t.label, style: style, maxLines: 1, softWrap: false),
              if (t.badge != null) ...[const SizedBox(width: KashiSpace.s2), KashiBadge(t.badge!, size: KashiBadgeSize.sm, tone: selected ? KashiTone.brand : KashiTone.neutral, dense: true)],
            ]),
          );
        },
      );
    }

    Widget more(List<int> hidden) {
      final s = KashiStrings.of(context);
      final name = hidden.isEmpty ? s.more : s.moreTabs(kashiDigits(context, '${hidden.length}'));
      return KashiMenu(
        alignEnd: true,
        label: name,
        items: [for (final i in hidden) KashiMenuItem(widget.tabs[i].label, icon: widget.tabs[i].icon, onSelected: widget.tabs[i].disabled ? null : () => widget.onChanged(i))],
        builder: (_, toggle, open) => KashiPressable(
          onTap: toggle,
          semantics: (c) => Semantics(button: true, expanded: open, label: name, onTap: toggle, child: ExcludeSemantics(child: c)),
          builder: (_, hover, focus, __) => Container(
            constraints: BoxConstraints(minHeight: h),
            padding: EdgeInsets.symmetric(horizontal: px),
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(tabRadius), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              Text(s.more, maxLines: 1, style: m.text(fontRole, color: hover || open ? k.textPrimary : k.textTertiary).copyWith(fontWeight: KashiWeight.semibold, height: KashiLeading.normal)),
              const SizedBox(width: KashiSpace.s1),
              KashiGlyph(GlyphShape.chevronDown, size: KashiSpace.s4, color: hover || open ? k.textPrimary : k.textTertiary),
            ]),
          ),
        ),
      );
    }

    final Widget row = over ? KashiOverflowRow(
      count: widget.tabs.length,
      gap: gap,
      keep: index,
      signature: Object.hashAll([MediaQuery.textScalerOf(context), widget.size, widget.variant, m.density, for (final t in widget.tabs) ...[t.label, t.badge, t.icon]]),
      onVisible: (v) => _visible = v,
      item: tab,
      more: more,
    ) : Row(
      mainAxisSize: widget.block ? MainAxisSize.max : MainAxisSize.min,
      children: [
        for (var i = 0; i < widget.tabs.length; i++) ...[
          if (i > 0) SizedBox(width: gap),
          widget.block ? Expanded(child: tab(i)) : tab(i),
        ],
      ],
    );
    final indicator = _Indicator(
      stackKey: _stack,
      targetKey: _keys[index],
      line: line,
      builder: (r) => line
          ? Align(alignment: Alignment.bottomCenter, child: Container(height: KashiSpace.s0_5, decoration: BoxDecoration(color: k.borderBrand, borderRadius: BorderRadius.circular(KashiSpace.s0_5))))
          : Container(decoration: BoxDecoration(color: seg ? k.bgRaised : k.bgBrandSubtle, borderRadius: BorderRadius.circular(tabRadius))),
    );
    Widget list = Stack(key: _stack, clipBehavior: Clip.none, children: [
      if (!line) indicator,
      row,
      if (line) indicator,
    ]);
    if (seg) {
      list = Container(
        padding: const EdgeInsets.all(inset),
        decoration: BoxDecoration(color: k.bgMuted, borderRadius: BorderRadius.circular(m.radiusControl)),
        child: list,
      );
    }
    if (!widget.block && !over) list = SingleChildScrollView(scrollDirection: Axis.horizontal, child: list);
    if (line) {
      // the bar sits on the list's 1px bottom border (inset-block-end: -1px)
      list = Container(
        decoration: BoxDecoration(border: Border(bottom: BorderSide(color: k.borderSecondary))),
        child: list,
      );
    }
    list = Align(alignment: AlignmentDirectional.centerStart, widthFactor: 1, heightFactor: 1, child: list);
    final panels = widget.children;
    if (panels == null) return Semantics(container: true, explicitChildNodes: true, child: list);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Semantics(container: true, explicitChildNodes: true, child: list),
      const SizedBox(height: KashiSpace.s4),
      KeyedSubtree(key: ValueKey(index), child: panels[index]),
    ]);
  }
}

// ─── segmented control ──────────────────────────────────────────────────────────────────────────────────────

/// One option of [KashiSegmentedControl].
class KashiSegment<T> {
  const KashiSegment(this.value, this.label, {this.icon, this.disabled = false});
  final T value;
  final String label;
  final IconData? icon;
  final bool disabled;
}

/// Kashi's segmented control, the same as `.k-segmented`: a muted rail (3px padding, radius control) of 14/600
/// items 6px shorter than the control (34px; sm 30px), 2px apart, 12px inline padding; the selected one gets a
/// raised box that slides between items. It is a radio group: ← → (mirrored in RTL), Home and End pick.
class KashiSegmentedControl<T> extends StatefulWidget {
  const KashiSegmentedControl({super.key, required this.options, required this.value, required this.onChanged, this.small = false, this.block = false, this.label});
  final List<KashiSegment<T>> options;
  final T value;
  final ValueChanged<T> onChanged;
  /// `.k-segmented--sm`: on a 36px control
  final bool small;
  /// `.k-segmented--block`: items share the width
  final bool block;
  final String? label;
  @override
  State<KashiSegmentedControl<T>> createState() => _KashiSegmentedControlState<T>();
}

class _KashiSegmentedControlState<T> extends State<KashiSegmentedControl<T>> {
  final _stack = GlobalKey();
  late List<GlobalKey> _keys = [for (final _ in widget.options) GlobalKey()];
  late List<FocusNode> _nodes = [for (final _ in widget.options) FocusNode()];

  @override
  void didUpdateWidget(KashiSegmentedControl<T> old) {
    super.didUpdateWidget(old);
    if (old.options.length != widget.options.length) {
      for (final n in _nodes) {
        n.dispose();
      }
      _keys = [for (final _ in widget.options) GlobalKey()];
      _nodes = [for (final _ in widget.options) FocusNode()];
    }
  }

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
    final rtl = Directionality.of(context) == TextDirection.rtl;
    const inset = KashiComponent.segmentedInset;
    final h = (widget.small ? m.controlHeightSm : m.controlHeightMd) - 2 * inset;
    final radius = m.radiusControl - KashiSpace.s1;
    final sel = widget.options.indexWhere((o) => o.value == widget.value);

    Widget item(int i) {
      final o = widget.options[i], selected = i == sel;
      return KashiPressable(
        key: _keys[i],
        focusNode: _nodes[i],
        onTap: o.disabled
            ? null
            : () {
                _nodes[i].requestFocus();
                widget.onChanged(o.value);
              },
        onKey: (e) {
          final to = _rowKey(e, rtl: rtl, at: math.max(0, sel), count: widget.options.length, enabled: (j) => !widget.options[j].disabled);
          if (to == null) return KeyEventResult.ignored;
          widget.onChanged(widget.options[to].value);
          _nodes[to].requestFocus();
          return KeyEventResult.handled;
        },
        semantics: (c) => Semantics(checked: selected, inMutuallyExclusiveGroup: true, enabled: !o.disabled, label: o.label, child: ExcludeSemantics(child: c)),
        builder: (context, hover, focus, down) => _segmentFace(context, o, height: h, radius: radius, selected: selected, hover: hover, focus: focus),
      );
    }

    Widget rail = Stack(key: _stack, children: [
      if (sel >= 0) _Indicator(stackKey: _stack, targetKey: _keys[sel], builder: (_) => Container(decoration: BoxDecoration(color: k.bgRaised, borderRadius: BorderRadius.circular(radius)))),
      Row(mainAxisSize: widget.block ? MainAxisSize.max : MainAxisSize.min, children: [
        for (var i = 0; i < widget.options.length; i++) ...[
          if (i > 0) const SizedBox(width: KashiSpace.s0_5),
          widget.block ? Expanded(child: item(i)) : item(i),
        ],
      ]),
    ]);
    return _segmentRail(context, rail, block: widget.block, label: widget.label);
  }
}

Widget _segmentFace(BuildContext context, KashiSegment<Object?> o, {required double height, required double radius, required bool selected, required bool hover, required bool focus, Color? fill}) {
  final k = context.kashi, m = KashiMetrics.of(context);
  final color = o.disabled ? k.textQuaternary : selected || hover ? k.textPrimary : k.textTertiary;
  return AnimatedContainer(
    duration: KashiMotion.fast,
    height: height,
    padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s3),
    decoration: BoxDecoration(color: fill, borderRadius: BorderRadius.circular(radius), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
    child: Row(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
      if (o.icon != null) ...[Icon(o.icon, size: m.controlActionIconSize, color: color), const SizedBox(width: KashiSpace.s1_5)],
      Text(o.label, maxLines: 1, softWrap: false, style: m.text(KashiText.label, color: color).copyWith(fontWeight: KashiWeight.semibold, height: KashiLeading.normal)),
    ]),
  );
}

Widget _segmentRail(BuildContext context, Widget items, {required bool block, String? label}) {
  final k = context.kashi, m = KashiMetrics.of(context);
  Widget rail = Container(
    padding: const EdgeInsets.all(KashiComponent.segmentedInset),
    decoration: BoxDecoration(color: k.bgMuted, borderRadius: BorderRadius.circular(m.radiusControl)),
    child: items,
  );
  if (!block) rail = Align(alignment: AlignmentDirectional.centerStart, widthFactor: 1, heightFactor: 1, child: SingleChildScrollView(scrollDirection: Axis.horizontal, child: rail));
  return Semantics(container: true, explicitChildNodes: true, label: label, child: rail);
}

/// [KashiSegmentedControl] with any number of segments on, like `<SegmentedControl multiple>`: every segment is a
/// check box of its own (Tab moves, Space or Enter turns it on and off) and none has to be on.
class KashiMultiSegmentedControl<T> extends StatelessWidget {
  const KashiMultiSegmentedControl({super.key, required this.options, required this.values, required this.onChanged, this.small = false, this.block = false, this.label});
  final List<KashiSegment<T>> options;
  final Set<T> values;

  /// the new set, in the order of [options]
  final ValueChanged<Set<T>> onChanged;
  final bool small, block;
  final String? label;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final h = (small ? m.controlHeightSm : m.controlHeightMd) - 2 * KashiComponent.segmentedInset;
    Widget item(KashiSegment<T> o) {
      final on = values.contains(o.value);
      return KashiPressable(
        onTap: o.disabled ? null : () => onChanged({for (final x in options) if (values.contains(x.value) != (x.value == o.value)) x.value}),
        semantics: (c) => Semantics(checked: on, enabled: !o.disabled, label: o.label, child: ExcludeSemantics(child: c)),
        builder: (context, hover, focus, down) => _segmentFace(context, o, height: h, radius: m.radiusControl - KashiSpace.s1, selected: on, hover: hover, focus: focus, fill: on ? k.bgRaised : null),
      );
    }

    return _segmentRail(
      context,
      Row(mainAxisSize: block ? MainAxisSize.max : MainAxisSize.min, children: [
        for (final (i, o) in options.indexed) ...[
          if (i > 0) const SizedBox(width: KashiSpace.s0_5),
          block ? Expanded(child: item(o)) : item(o),
        ],
      ]),
      block: block,
      label: label,
    );
  }
}

// ─── badge ──────────────────────────────────────────────────────────────────────────────────────────────────

/// `.k-badge--sm` (12px text, 8px padding), default, `--lg` (12px padding, 4px block padding).
enum KashiBadgeSize { sm, md, lg }

/// Soft (default), `--solid` or `--outline`.
enum KashiBadgeVariant { soft, solid, outline }

(Color, Color) _tonePair(BuildContext context, KashiTone t) {
  final k = context.kashi;
  return switch (t) {
    KashiTone.neutral => (k.bgTertiary, k.textSecondary),
    KashiTone.brand => (k.bgBrandSubtle, k.textBrand),
    KashiTone.info => (k.bgInfoSubtle, k.textInfo),
    KashiTone.success => (k.bgSuccessSubtle, k.textSuccess),
    KashiTone.warning => (k.bgWarningSubtle, k.textWarning),
    KashiTone.error => (k.bgErrorSubtle, k.textError),
  };
}

/// Kashi's badge, the same as `.k-badge`: a pill with 2 × 10 padding, 14/500 text at line-height 1.5 (27px tall),
/// the tone's subtle background and text, and a border of the text color at 20% (outline: 45%). Optional
/// leading [icon] or [dot], and a remove button ([onRemove]).
class KashiBadge extends StatelessWidget {
  const KashiBadge(this.label, {super.key, this.tone = KashiTone.neutral, this.size = KashiBadgeSize.md, this.variant = KashiBadgeVariant.soft, this.square = false, this.icon, this.dot = false, this.onRemove, this.removeLabel, this.dense = false, this.count, this.max = 99});
  final String label;

  /// a counter after the label (`.k-badge__count`), in the digits of the page; above [max] it reads «۹۹+». Pass an
  /// empty label for a bare counter.
  final int? count;
  final int max;
  final KashiTone tone;
  final KashiBadgeSize size;
  final KashiBadgeVariant variant;
  /// radius sm instead of a pill
  final bool square;
  final IconData? icon;
  /// a 6px dot in the text color before the label
  final bool dot;
  final VoidCallback? onRemove;
  final String? removeLabel;
  /// no block padding, as inside a tab (`.k-tabs__tab .k-badge`)
  final bool dense;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final (bg0, fg) = _tonePair(context, tone);
    final px = switch (size) { KashiBadgeSize.sm => KashiSpace.s2, KashiBadgeSize.md => KashiComponent.badgePadding, KashiBadgeSize.lg => KashiSpace.s3 };
    final py = dense ? 0.0 : size == KashiBadgeSize.lg ? KashiSpace.s1 : KashiSpace.s0_5;
    final role = size == KashiBadgeSize.sm ? KashiText.caption : KashiText.label;
    final fs = role.size * m.textScale;
    final (Color bg, Color text, Color border) = switch (variant) {
      KashiBadgeVariant.soft => (bg0, fg, fg.withValues(alpha: fg.a * 0.2)),
      KashiBadgeVariant.solid => (fg, k.bgPrimary, Colors.transparent),
      KashiBadgeVariant.outline => (Colors.transparent, fg, fg.withValues(alpha: fg.a * 0.45)),
    };
    final style = kashiLine(m, role, fs * KashiLeading.snug, color: text);
    return Semantics(
      container: true,
      child: Container(
        padding: EdgeInsetsDirectional.fromSTEB(px, py, onRemove != null ? px * 0.4 : px, py),
        decoration: BoxDecoration(color: bg, border: Border.all(color: border), borderRadius: BorderRadius.circular(square ? m.radiusSm : m.radiusFull)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          if (dot) ...[Container(width: KashiSpace.s1_5, height: KashiSpace.s1_5, decoration: BoxDecoration(color: text, shape: BoxShape.circle)), const SizedBox(width: KashiSpace.s1)],
          // .k-badge svg: 0.875em
          if (icon != null) ...[Icon(icon, size: fs * 0.875, color: text), const SizedBox(width: KashiSpace.s1)],
          if (label.isNotEmpty || count == null) Flexible(child: Text(label, style: style, maxLines: 1, softWrap: false, overflow: TextOverflow.ellipsis)),
          if (count != null) ...[
            if (label.isNotEmpty) const SizedBox(width: KashiSpace.s1),
            Text(count! > max ? '${kashiDigits(context, max)}+' : kashiDigits(context, count!), style: style, maxLines: 1, softWrap: false),
          ],
          if (onRemove != null) ...[
            const SizedBox(width: KashiSpace.s1 + KashiSpace.s0_5),
            _BadgeRemove(onTap: onRemove!, color: text, label: removeLabel ?? KashiStrings.of(context).remove(label)),
          ],
        ]),
      ),
    );
  }
}

class _BadgeRemove extends StatelessWidget {
  const _BadgeRemove({required this.onTap, required this.color, required this.label});
  final VoidCallback onTap;
  final Color color;
  final String label;
  @override
  Widget build(BuildContext context) {
    final m = KashiMetrics.of(context), k = context.kashi;
    return KashiPressable(
      onTap: onTap,
      semantics: (c) => Semantics(container: true, button: true, label: label, child: ExcludeSemantics(child: c)),
      builder: (context, hover, focus, down) => Container(
        width: m.controlActionIconSize,
        height: m.controlActionIconSize,
        decoration: BoxDecoration(shape: BoxShape.circle, color: hover ? color.withValues(alpha: color.a * 0.15) : null, boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
        alignment: Alignment.center,
        child: Opacity(opacity: hover || focus ? 1 : 0.7, child: KashiGlyph(GlyphShape.close, size: KashiSpace.s3, color: color)),
      ),
    );
  }
}

// ─── alert and banner ───────────────────────────────────────────────────────────────────────────────────────

GlyphShape _glyphOf(KashiTone t) => switch (t) {
      KashiTone.success => GlyphShape.success,
      KashiTone.warning => GlyphShape.warning,
      KashiTone.error => GlyphShape.error,
      _ => GlyphShape.info,
    };

Color _accentOf(BuildContext context, KashiTone t) {
  final k = context.kashi;
  return switch (t) {
    KashiTone.neutral => k.textTertiary,
    KashiTone.brand => k.textBrand,
    KashiTone.info => k.textInfo,
    KashiTone.success => k.textSuccess,
    KashiTone.warning => k.textWarning,
    KashiTone.error => k.textError,
  };
}

/// Kashi's alert, the same as `.k-alert`: 16px padding, radius xl, a `border-primary` hairline on `bg-secondary`,
/// shadow xs; a 20px tone icon in two soft rings, then a semibold title over tertiary 14px text, 4px apart,
/// optional [actions] 8px under it and a close button. [tinted] mixes 8% of the tone into the background,
/// [small] is `.k-alert--sm` (12px padding, a 16px icon without rings).
class KashiAlert extends StatelessWidget {
  const KashiAlert({super.key, this.title, this.description, this.tone = KashiTone.neutral, this.tinted = false, this.small = false, this.actions, this.onClose, this.icon});
  final String? title, description;
  final KashiTone tone;
  final bool tinted, small;
  final List<Widget>? actions;
  final VoidCallback? onClose;
  /// replaces the tone's icon
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final accent = _accentOf(context, tone);
    final line = KashiFontSize.sm * m.textScale * KashiLeading.normal;
    final iconSize = small ? KashiSpace.s4 : KashiSpace.s5, iconMargin = small ? KashiSpace.s1 : KashiSpace.s1_5;
    final bg = tinted ? Color.alphaBlend(accent.withValues(alpha: accent.a * 0.08), k.bgPrimary) : k.bgSecondary;
    final border = tinted ? accent.withValues(alpha: accent.a * 0.32) : k.borderPrimary;
    Widget ring(double out, double opacity) => Positioned(
          left: -out,
          top: -out,
          right: -out,
          bottom: -out,
          child: DecoratedBox(decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: accent.withValues(alpha: accent.a * opacity), width: KashiSpace.s0_5))),
        );
    final glyph = SizedBox.square(
      dimension: iconSize,
      child: Stack(clipBehavior: Clip.none, children: [
        if (!small) ...[ring(KashiSpace.s1 + 1, 0.3), ring(KashiSpace.s2_5, 0.1)],
        Positioned.fill(child: icon != null ? Icon(icon, size: iconSize, color: accent) : KashiGlyph(_glyphOf(tone), size: iconSize, color: accent)),
      ]),
    );
    return Semantics(
      container: true,
      liveRegion: tone == KashiTone.error || tone == KashiTone.warning,
      child: Container(
        padding: EdgeInsets.all(small ? m.componentAlertPaddingSm : m.controlSurfacePaddingSm),
        decoration: BoxDecoration(color: bg, border: Border.all(color: border), borderRadius: BorderRadius.circular(small ? m.radiusLg : m.radiusXl), boxShadow: KashiShadows.of(context).xs),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Padding(padding: EdgeInsets.all(iconMargin), child: glyph),
          SizedBox(width: small ? KashiSpace.s3 : KashiSpace.s4),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(top: KashiSpace.s0_5),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                if (title != null) Text(title!, style: kashiLine(m, KashiText.bodySm, line, color: k.textSecondary, weight: KashiWeight.semibold)),
                if (title != null && description != null) const SizedBox(height: KashiSpace.s1),
                if (description != null) Text(description!, style: kashiLine(m, KashiText.bodySm, line, color: k.textTertiary)),
                if (actions != null) ...[
                  const SizedBox(height: KashiSpace.s1 + KashiSpace.s2),
                  Wrap(spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: actions!),
                ],
              ]),
            ),
          ),
          if (onClose != null) ...[
            SizedBox(width: small ? KashiSpace.s3 : KashiSpace.s4),
            KashiBleed(block: KashiSpace.s1_5, inlineEnd: KashiSpace.s1_5, child: KashiCloseButton(onPressed: onClose!)),
          ],
        ]),
      ),
    );
  }
}

/// Kashi's banner, the same as `.k-banner`: a one-line announcement with 12 × 16 padding, radius xl, a hairline
/// `border-secondary`; a 32px icon tile (radius md, `bg-elevated`, the tone's color), secondary 14px text with an
/// optional bold [title], [actions] and a close button at the end. [flush] drops the frame for the top of a page.
class KashiBanner extends StatelessWidget {
  const KashiBanner({super.key, required this.text, this.title, this.tone = KashiTone.neutral, this.icon, this.actions, this.onClose, this.flush = false});
  final String text;
  final String? title;
  /// neutral, brand, warning or error
  final KashiTone tone;
  final IconData? icon;
  final List<Widget>? actions;
  final VoidCallback? onClose;
  final bool flush;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final accent = _accentOf(context, tone);
    final bg = switch (tone) { KashiTone.brand => k.bgBrandSubtle, KashiTone.warning => k.bgWarningSubtle, KashiTone.error => k.bgErrorSubtle, KashiTone.info => k.bgInfoSubtle, KashiTone.success => k.bgSuccessSubtle, KashiTone.neutral => k.bgSecondary };
    final base = kashiLine(m, KashiText.bodySm, KashiFontSize.sm * m.textScale * KashiLeading.normal, color: k.textSecondary);
    final tile = Container(
      width: KashiSpace.s8,
      height: KashiSpace.s8,
      decoration: BoxDecoration(color: k.bgElevated, border: Border.all(color: k.borderPrimary), borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: KashiShadows.of(context).xs),
      alignment: Alignment.center,
      child: icon != null ? Icon(icon, size: m.controlActionIconSize, color: accent) : KashiGlyph(_glyphOf(tone), size: m.controlActionIconSize, color: accent),
    );
    final body = Text.rich(TextSpan(children: [
      if (title != null) TextSpan(text: '$title ', style: base.copyWith(color: k.textPrimary, fontWeight: KashiWeight.semibold)),
      TextSpan(text: text),
    ]), style: base);
    return Semantics(
      container: true,
      label: s.bannerLabel,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: KashiSpace.s3, horizontal: KashiSpace.s4),
        decoration: BoxDecoration(
          color: bg,
          border: flush ? Border(bottom: BorderSide(color: k.borderSecondary)) : Border.all(color: k.borderSecondary),
          borderRadius: flush ? null : BorderRadius.circular(m.radiusXl),
          boxShadow: flush ? null : KashiShadows.of(context).xs,
        ),
        child: LayoutBuilder(builder: (context, c) {
          // .k-banner__text { flex: 1 1 16rem }: under that the actions wrap to a second row (8px row gap)
          final room = c.maxWidth - KashiSpace.s8 - KashiSpace.s4 - (onClose != null ? m.controlHeightSm + KashiSpace.s4 : 0);
          final wrap = actions != null && room < KashiSpace.s16 * 4 + KashiSpace.s4 + actions!.length * KashiSpace.s24;
          final acts = actions == null ? null : Row(mainAxisSize: MainAxisSize.min, children: [for (final (i, a) in actions!.indexed) ...[if (i > 0) const SizedBox(width: KashiSpace.s2), a]]);
          return Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
            Row(children: [
              tile,
              const SizedBox(width: KashiSpace.s4),
              Expanded(child: body),
              if (acts != null && !wrap) ...[const SizedBox(width: KashiSpace.s4), acts],
              if (onClose != null) ...[const SizedBox(width: KashiSpace.s4), KashiCloseButton(label: s.closeBanner, onPressed: onClose!)],
            ]),
            if (acts != null && wrap) ...[const SizedBox(height: KashiSpace.s2), acts],
          ]);
        }),
      ),
    );
  }
}

// ─── avatar ─────────────────────────────────────────────────────────────────────────────────────────────────

/// `.k-avatar--xs` … `--2xl`: 24, 32, 40, 48, 56 and 64px.
enum KashiAvatarSize { xs, sm, md, lg, xl, xxl }

/// `.k-avatar__status--*`
enum KashiAvatarStatus { online, offline, busy, away }

double _avatarSize(KashiAvatarSize s) => switch (s) {
      KashiAvatarSize.xs => KashiComponent.avatarSizeXs,
      KashiAvatarSize.sm => KashiComponent.avatarSizeSm,
      KashiAvatarSize.md => KashiComponent.avatarSizeMd,
      KashiAvatarSize.lg => KashiComponent.avatarSizeLg,
      KashiAvatarSize.xl => KashiComponent.avatarSizeXl,
      KashiAvatarSize.xxl => KashiComponent.avatarSize2xl,
    };

/// The first letters of the first two words, joined with a zero-width non-joiner so Persian letters stay apart.
String kashiInitials(String name) => name.trim().split(RegExp(r'\s+')).where((w) => w.isNotEmpty).take(2).map((w) => String.fromCharCode(w.runes.first)).join('‌').toUpperCase();

/// Kashi's avatar, the same as `.k-avatar`: a circle (or [square], radius md) with the [image] or the initials of
/// [name] at 0.34 of the size (semibold, `text-secondary` on `bg-tertiary`, or the [tone]'s pair), a 1px inner ring
/// and an optional [status] dot (0.28 of the size, at least 8px, in a 2px ring of the page color).
class KashiAvatar extends StatelessWidget {
  const KashiAvatar({super.key, this.name = '', this.icon, this.image, this.size = KashiAvatarSize.md, this.square = false, this.tone = KashiTone.neutral, this.status, this.inGroup = false});
  /// empty with no [image]: a person icon, read as «کاربر»
  final String name;

  /// replaces the person icon
  final IconData? icon;
  final ImageProvider? image;
  final KashiAvatarSize size;
  final bool square;
  final KashiTone tone;
  final KashiAvatarStatus? status;
  /// drawn by [KashiAvatarGroup]: a 2px ring of the page color instead of the inner ring
  final bool inGroup;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final px = _avatarSize(size);
    var (bg, fg) = _tonePair(context, tone);
    if (inGroup) bg = Color.alphaBlend(bg, k.bgPrimary);
    final radius = BorderRadius.circular(square ? m.radiusMd : m.radiusFull);
    final dot = math.max(KashiSpace.s2, px * 0.28);
    final statusColor = switch (status) {
      KashiAvatarStatus.online => k.textSuccess,
      KashiAvatarStatus.busy => k.textError,
      KashiAvatarStatus.away => k.textWarning,
      _ => k.borderInput,
    };
    final statusLabel = switch (status) {
      KashiAvatarStatus.online => s.online,
      KashiAvatarStatus.offline => s.offline,
      KashiAvatarStatus.busy => s.busy,
      KashiAvatarStatus.away => s.away,
      null => null,
    };
    final who = name.trim().isEmpty ? s.avatarUnknown : name;
    // without an image: the initials, or a person (or [icon]) when there is no name either
    Widget fallback() => name.trim().isEmpty
        ? (icon != null ? Icon(icon, size: px * 0.5, color: fg) : KashiGlyph(GlyphShape.person, size: px * 0.5, color: fg))
        : Text(kashiInitials(name), maxLines: 1, style: TextStyle(fontFamily: m.fontFamily, fontSize: px * 0.34, fontWeight: KashiWeight.semibold, height: 1, color: fg));
    return Semantics(
      image: true,
      label: statusLabel == null ? who : '$who، $statusLabel',
      child: ExcludeSemantics(
        child: SizedBox.square(
          dimension: px,
          child: Stack(clipBehavior: Clip.none, children: [
            Positioned.fill(
              child: Container(
                decoration: BoxDecoration(
                  color: bg,
                  borderRadius: radius,
                  boxShadow: inGroup ? [BoxShadow(color: k.bgPrimary, spreadRadius: KashiSpace.s0_5)] : null,
                ),
                // box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--k-text-primary) 8%, transparent)
                foregroundDecoration: inGroup ? null : BoxDecoration(borderRadius: radius, border: Border.all(color: k.textPrimary.withValues(alpha: k.textPrimary.a * 0.08))),
                alignment: Alignment.center,
                child: image == null
                    ? fallback()
                    // a photo that does not load shows the fallback, like the web
                    : ClipRRect(borderRadius: radius, child: Image(image: image!, width: px, height: px, fit: BoxFit.cover, gaplessPlayback: true, excludeFromSemantics: true, errorBuilder: (_, __, ___) => Center(child: fallback()))),
              ),
            ),
            if (status != null)
              PositionedDirectional(
                end: 0,
                bottom: 0,
                child: Container(width: dot, height: dot, decoration: BoxDecoration(color: statusColor, shape: BoxShape.circle, border: Border.all(color: k.bgPrimary, width: KashiSpace.s0_5))),
              ),
          ]),
        ),
      ),
    );
  }
}

/// `.k-avatar-group`: avatars overlapping by 0.28 of their size, each in a 2px ring of the page color; past [max]
/// a "+N" avatar.
class KashiAvatarGroup extends StatelessWidget {
  const KashiAvatarGroup({super.key, required this.names, this.images, this.size = KashiAvatarSize.md, this.max = 4});
  final List<String> names;
  final List<ImageProvider?>? images;
  final KashiAvatarSize size;
  final int max;

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    final px = _avatarSize(size), step = px * (1 - 0.28);
    final shown = names.length > max ? max - 1 : names.length;
    final rest = names.length - shown;
    final items = <Widget>[
      for (var i = 0; i < shown; i++) KashiAvatar(name: names[i], image: images != null && i < images!.length ? images![i] : null, size: size, inGroup: true),
      if (rest > 0)
        Semantics(
          label: s.avatarMore(kashiDigits(context, '$rest')),
          child: ExcludeSemantics(child: KashiAvatar(name: '', size: size, inGroup: true, tone: KashiTone.neutral)),
        ),
    ];
    final n = items.length;
    return SizedBox(
      width: px + (n - 1) * step,
      height: px,
      child: Stack(clipBehavior: Clip.none, children: [
        for (var i = 0; i < n; i++)
          PositionedDirectional(
            start: i * step,
            top: 0,
            child: i == n - 1 && rest > 0 ? _More(text: '+${kashiDigits(context, '$rest')}', size: size) : items[i],
          ),
      ]),
    );
  }
}

class _More extends StatelessWidget {
  const _More({required this.text, required this.size});
  final String text;
  final KashiAvatarSize size;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), px = _avatarSize(size);
    return Container(
      width: px,
      height: px,
      decoration: BoxDecoration(color: Color.alphaBlend(k.bgTertiary, k.bgPrimary), shape: BoxShape.circle, boxShadow: [BoxShadow(color: k.bgPrimary, spreadRadius: KashiSpace.s0_5)]),
      alignment: Alignment.center,
      child: Text(text, textDirection: TextDirection.ltr, style: TextStyle(fontFamily: m.fontFamily, fontSize: px * 0.34, fontWeight: KashiWeight.semibold, height: 1, color: k.textSecondary)),
    );
  }
}

/// Persian digits in Persian, Latin digits otherwise. A number loses a trailing `.0` and gets the Persian
/// decimal separator; a text keeps everything but its digits.
String kashiDigits(BuildContext context, Object value) {
  var s = '$value';
  if (value is num) s = s.replaceFirst(RegExp(r'\.0$'), '');
  if (KashiStrings.of(context).en) return s;
  if (value is num) s = s.replaceFirst('.', '٫');
  return s.replaceAllMapped(RegExp('[0-9]'), (x) => String.fromCharCode(0x06F0 + int.parse(x[0]!)));
}

// ─── divider ────────────────────────────────────────────────────────────────────────────────────────────────

/// Kashi's divider, the same as `.k-divider`: a 1px `border-secondary` line 16px above and below, or two lines
/// around a tertiary 14px [label] (12px gap). [vertical] stands between items in a row, 12px on each side.
class KashiDivider extends StatelessWidget {
  const KashiDivider({super.key, this.label, this.vertical = false, this.space});
  final String? label;
  final bool vertical;
  /// `--k-divider-space`
  final double? space;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final rule = ColoredBox(color: k.borderSecondary);
    if (vertical) {
      return Padding(
        padding: EdgeInsets.symmetric(horizontal: space ?? KashiSpace.s3),
        child: Semantics(container: true, child: SizedBox(width: 1, child: rule)),
      );
    }
    final line = SizedBox(height: 1, child: rule);
    return Padding(
      padding: EdgeInsets.symmetric(vertical: space ?? KashiSpace.s4),
      child: Semantics(
        container: true,
        label: label,
        child: label == null
            ? line
            : Row(children: [
                Expanded(child: line),
                const SizedBox(width: KashiSpace.s3),
                ExcludeSemantics(child: Text(label!, style: kashiLine(m, KashiText.bodySm, KashiFontSize.sm * m.textScale * KashiLeading.normal, color: k.textTertiary))),
                const SizedBox(width: KashiSpace.s3),
                Expanded(child: line),
              ]),
      ),
    );
  }
}

// ─── skeleton ───────────────────────────────────────────────────────────────────────────────────────────────

/// Kashi's loading placeholder, the same as `.k-skeleton`: `bg-tertiary` with radius sm and a soft band of
/// `text-primary` at 6% that sweeps across every 1.6s (still when animations are off). [KashiSkeleton.text]
/// stacks lines like `.k-skeleton--text` (0.8em tall, 0.35em margins, the last one 70% wide).
class KashiSkeleton extends StatefulWidget {
  const KashiSkeleton({super.key, this.width, this.height, this.circle = false, this.radius}) : lines = 0, fontSize = null;
  const KashiSkeleton.text({super.key, this.lines = 3, this.fontSize})
      : width = null,
        height = null,
        circle = false,
        radius = null;
  final double? width, height, radius, fontSize;
  final bool circle;
  final int lines;
  /// `@keyframes k-shimmer` over 1.6s
  static const period = Duration(milliseconds: 1600);
  @override
  State<KashiSkeleton> createState() => _KashiSkeletonState();
}

class _KashiSkeletonState extends State<KashiSkeleton> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: KashiSkeleton.period);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (still) {
      _c.stop();
    } else if (!_c.isAnimating) {
      _c.repeat();
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  Widget _block(double? w, double h, {double? radius}) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return SizedBox(
      width: w,
      height: h,
      child: CustomPaint(painter: _Shimmer(_c, k.bgTertiary, k.textPrimary.withValues(alpha: k.textPrimary.a * 0.06), widget.circle ? null : radius ?? m.radiusSm, rtl)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context);
    Widget child;
    if (widget.lines > 0) {
      final em = widget.fontSize ?? KashiMetrics.of(context).fontSizeMd;
      child = Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        for (var i = 0; i < widget.lines; i++) ...[
          if (i > 0) const SizedBox(height: KashiSpace.s1),
          Padding(
            padding: EdgeInsets.symmetric(vertical: em * 0.35),
            child: FractionallySizedBox(alignment: AlignmentDirectional.centerStart, widthFactor: i == widget.lines - 1 && widget.lines > 1 ? 0.7 : 1, child: _block(null, em * 0.8)),
          ),
        ],
      ]);
    } else {
      final em = KashiMetrics.of(context).fontSizeMd;
      child = _block(widget.width, widget.height ?? em, radius: widget.radius);
    }
    return Semantics(label: s.loading, child: ExcludeSemantics(child: child));
  }
}

class _Shimmer extends CustomPainter {
  _Shimmer(this.t, this.base, this.band, this.radius, this.rtl) : super(repaint: t);
  final Animation<double> t;
  final Color base, band;
  final double? radius;
  final bool rtl;
  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final shape = radius == null ? (Path()..addOval(rect)) : (Path()..addRRect(RRect.fromRectAndRadius(rect, Radius.circular(radius!))));
    canvas.save();
    canvas.clipPath(shape);
    canvas.drawRect(rect, Paint()..color = base);
    // background-size 200%, position 150% → -50%: the band's middle runs from -0.5w to 1.5w (reversed in LTR)
    final w = size.width, p = rtl ? t.value : 1 - t.value;
    final mid = -0.5 * w + 2 * w * p;
    final g = Rect.fromLTWH(mid - w, 0, 2 * w, size.height);
    canvas.drawRect(rect, Paint()..shader = LinearGradient(colors: [band.withValues(alpha: 0), band, band.withValues(alpha: 0)]).createShader(g));
    canvas.restore();
  }

  @override
  bool shouldRepaint(_Shimmer o) => o.base != base || o.band != band || o.radius != radius || o.rtl != rtl;
}

// ─── progress ───────────────────────────────────────────────────────────────────────────────────────────────

/// `.k-progress--sm` (4px), default (8px), `--lg` (12px).
enum KashiProgressSize { sm, md, lg }

/// 0 to 1; 0 / 0 of an empty list is nothing done, not a crash
double? _part(double? v) => v == null ? null : v.isNaN ? 0 : v.clamp(0.0, 1.0);

Color _progressColor(BuildContext context, KashiTone t) {
  final k = context.kashi;
  return switch (t) { KashiTone.success => k.textSuccess, KashiTone.warning => k.textWarning, KashiTone.error => k.textError, _ => k.bgBrand };
}

String _pct(BuildContext context, double v) => KashiStrings.of(context).percent(kashiDigits(context, '${(v * 100).round()}'));

/// Kashi's progress bar, the same as `.k-progress`: a rounded `bg-tertiary` track (8px; sm 4, lg 12) with a
/// `bg-brand` bar (or the [tone]'s color) that grows over --k-duration-slow. A null [value] is indeterminate:
/// a 40% bar that sweeps across every 1.4s. With a [label] it is `.k-progress-field`: the label and the
/// percentage 8px above the bar.
class KashiProgress extends StatefulWidget {
  const KashiProgress({super.key, this.value, this.size = KashiProgressSize.md, this.tone = KashiTone.brand, this.label, this.showValue = true});
  /// 0 to 1, or null while unknown
  final double? value;
  final KashiProgressSize size;
  final KashiTone tone;
  final String? label;
  final bool showValue;
  @override
  State<KashiProgress> createState() => _KashiProgressState();
}

class _KashiProgressState extends State<KashiProgress> with SingleTickerProviderStateMixin {
  // @keyframes k-progress-indeterminate over 1.4s
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 1400));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(KashiProgress old) {
    super.didUpdateWidget(old);
    _sync();
  }

  void _sync() {
    final run = widget.value == null && !(MediaQuery.maybeDisableAnimationsOf(context) ?? false);
    if (run && !_c.isAnimating) _c.repeat();
    if (!run) _c.stop();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final h = switch (widget.size) { KashiProgressSize.sm => KashiSpace.s1, KashiProgressSize.md => KashiComponent.progressHeight, KashiProgressSize.lg => KashiSpace.s3 };
    final color = _progressColor(context, widget.tone);
    final v = _part(widget.value);
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final bar = ClipRRect(
      borderRadius: BorderRadius.circular(m.radiusFull),
      child: Container(
        height: h,
        color: k.bgTertiary,
        child: v != null
            ? TweenAnimationBuilder<double>(
                tween: Tween(end: v),
                duration: KashiMotion.slow,
                curve: KashiMotion.standard,
                builder: (_, x, __) => FractionallySizedBox(alignment: AlignmentDirectional.centerStart, widthFactor: x, child: DecoratedBox(decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(m.radiusFull)))),
              )
            : still
                ? Opacity(opacity: 0.5, child: ColoredBox(color: color))
                : LayoutBuilder(
                    builder: (_, c) => AnimatedBuilder(
                      animation: _c,
                      builder: (_, __) {
                        // translate 120% → -260% of a 40% bar, from the start side (RTL: right to left)
                        final w = c.maxWidth * 0.4, t = KashiMotion.standard.transform(_c.value);
                        final shift = (1.2 + (-2.6 - 1.2) * t) * w;
                        final left = rtl ? c.maxWidth - w + shift : -shift;
                        return Stack(children: [Positioned(left: left, top: 0, bottom: 0, width: w, child: DecoratedBox(decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(m.radiusFull))))]);
                      },
                    ),
                  ),
      ),
    );
    final semantics = Semantics(container: true, label: widget.label ?? s.loading, value: v == null ? null : _pct(context, v), child: ExcludeSemantics(child: bar));
    if (widget.label == null) return semantics;
    final line = KashiFontSize.sm * m.textScale * KashiLeading.normal;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      ExcludeSemantics(
        child: Row(children: [
          Expanded(child: Text(widget.label!, style: kashiLine(m, KashiText.label, line, color: k.textSecondary))),
          if (widget.showValue && v != null) ...[const SizedBox(width: KashiSpace.s3), Text(_pct(context, v), style: kashiLine(m, KashiText.bodySm, line, color: k.textTertiary))],
        ]),
      ),
      const SizedBox(height: KashiSpace.s2),
      semantics,
    ]);
  }
}

/// `.k-progress-ring--sm | md | lg`: 40, 56 and 80px.
enum KashiRingSize { sm, md, lg }

/// Kashi's progress ring, the same as `.k-progress-ring`: a 4px `bg-tertiary` circle with a round-capped bar
/// from the top (clockwise in LTR, counter-clockwise in RTL) and the percentage in the middle at 0.24 of the
/// size. A null [value] spins a quarter arc every 0.9s.
class KashiProgressRing extends StatefulWidget {
  const KashiProgressRing({super.key, this.value, this.size = KashiRingSize.md, this.tone = KashiTone.brand, this.showValue = true, this.label});
  final double? value;
  final KashiRingSize size;
  final KashiTone tone;
  final bool showValue;
  final String? label;
  @override
  State<KashiProgressRing> createState() => _KashiProgressRingState();
}

class _KashiProgressRingState extends State<KashiProgressRing> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 900));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(KashiProgressRing old) {
    super.didUpdateWidget(old);
    _sync();
  }

  void _sync() {
    if (widget.value == null) {
      // reduced motion: 2s a turn
      _c.duration = (MediaQuery.maybeDisableAnimationsOf(context) ?? false) ? const Duration(seconds: 2) : const Duration(milliseconds: 900);
      if (!_c.isAnimating) _c.repeat();
    } else {
      _c.stop();
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final px = switch (widget.size) { KashiRingSize.sm => KashiComponent.progressRingSizeSm, KashiRingSize.md => KashiComponent.progressRingSizeMd, KashiRingSize.lg => KashiComponent.progressRingSizeLg };
    final v = _part(widget.value);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final color = _progressColor(context, widget.tone);
    Widget ring(double value, double turn) => CustomPaint(size: Size.square(px), painter: _Ring(value, turn, k.bgTertiary, color, rtl));
    return Semantics(
      label: widget.label ?? s.loading,
      value: v == null ? null : _pct(context, v),
      child: ExcludeSemantics(
        child: SizedBox.square(
          dimension: px,
          child: Stack(alignment: Alignment.center, children: [
            if (v != null)
              TweenAnimationBuilder<double>(tween: Tween(end: v), duration: KashiMotion.slow, curve: KashiMotion.standard, builder: (_, x, __) => ring(x, 0))
            else
              AnimatedBuilder(animation: _c, builder: (_, __) => ring(0.25, _c.value)),
            if (v != null && widget.showValue) Text(_pct(context, v), style: TextStyle(fontFamily: m.fontFamily, fontSize: px * 0.24, fontWeight: KashiWeight.semibold, color: k.textPrimary)),
          ]),
        ),
      ),
    );
  }
}

class _Ring extends CustomPainter {
  _Ring(this.value, this.turn, this.track, this.color, this.rtl);
  final double value, turn;
  final Color track, color;
  final bool rtl;
  // .k-progress-ring circle { stroke-width: 4 } in a viewBox as large as the ring
  static const stroke = KashiSpace.s1;
  @override
  void paint(Canvas canvas, Size size) {
    final r = (size.width - stroke) / 2, c = size.center(Offset.zero);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;
    canvas.drawCircle(c, r, p..color = track);
    if (value <= 0) return;
    final dir = rtl ? -1.0 : 1.0;
    final start = -math.pi / 2 + dir * turn * 2 * math.pi;
    canvas.drawArc(Rect.fromCircle(center: c, radius: r), start, dir * value * 2 * math.pi, false, p
      ..color = color
      ..strokeCap = StrokeCap.round);
  }

  @override
  bool shouldRepaint(_Ring o) => o.value != value || o.turn != turn || o.track != track || o.color != color || o.rtl != rtl;
}

/// `.k-spinner--sm` (16px), default (20px), `--lg` (32px, 3px ring).
enum KashiSpinnerSize { sm, md, lg }

/// Kashi's spinner, the same as `.k-spinner`: a 2px ring of the color at 20% with a full-color top quarter,
/// turning every 0.7s (2s with reduced motion), `text-brand` by default.
class KashiSpinner extends StatefulWidget {
  const KashiSpinner({super.key, this.size = KashiSpinnerSize.md, this.color, this.label});
  final KashiSpinnerSize size;
  final Color? color;
  final String? label;
  @override
  State<KashiSpinner> createState() => _KashiSpinnerState();
}

class _KashiSpinnerState extends State<KashiSpinner> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: const Duration(milliseconds: 700));

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _c.duration = (MediaQuery.maybeDisableAnimationsOf(context) ?? false) ? const Duration(seconds: 2) : const Duration(milliseconds: 700);
    _c.repeat();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final px = switch (widget.size) { KashiSpinnerSize.sm => KashiSpace.s4, KashiSpinnerSize.md => KashiSpace.s5, KashiSpinnerSize.lg => KashiSpace.s8 };
    final w = widget.size == KashiSpinnerSize.lg ? KashiSpace.s0_5 + 1 : KashiSpace.s0_5;
    final color = widget.color ?? context.kashi.textBrand;
    return Semantics(
      label: widget.label ?? KashiStrings.of(context).loading,
      child: RotationTransition(turns: _c, child: CustomPaint(size: Size.square(px), painter: _Spin(color, w))),
    );
  }
}

class _Spin extends CustomPainter {
  _Spin(this.color, this.width);
  final Color color;
  final double width;
  @override
  void paint(Canvas canvas, Size size) {
    final rect = (Offset.zero & size).deflate(width / 2);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = width;
    canvas.drawOval(rect, p..color = color.withValues(alpha: color.a * 0.2));
    // border-block-start-color: the top quarter of a round border, from -135° to -45°
    canvas.drawArc(rect, -math.pi * 3 / 4, math.pi / 2, false, p..color = color);
  }

  @override
  bool shouldRepaint(_Spin o) => o.color != color || o.width != width;
}

// ─── empty state ────────────────────────────────────────────────────────────────────────────────────────────

/// Ready-made empty states with the texts of @kashi-ui/persian.
enum KashiEmptyPreset { noData, noResults, error, offline }

/// `.k-empty--sm` (inside tables and menus), default, `--lg` (a whole page).
enum KashiEmptySize { sm, md, lg }

/// Kashi's empty state, the same as `.k-empty`: centred, 48 × 24 padding; a 48px icon tile (radius lg, hairline
/// border, `bg-elevated`, shadow xs) over faint concentric rings, 12px above a semibold title, a tertiary
/// description (at most 352px wide) and [actions] 16px lower. Enters like the web: the icon rises, the rings
/// open and the text follows. [bordered] puts it in a dashed frame.
class KashiEmptyState extends StatelessWidget {
  const KashiEmptyState({super.key, this.title, this.description, this.icon, this.actions, this.size = KashiEmptySize.md, this.bordered = false, this.preset});
  final String? title, description;
  final IconData? icon;
  final List<Widget>? actions;
  final KashiEmptySize size;
  final bool bordered;
  final KashiEmptyPreset? preset;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final texts = switch (preset) {
      KashiEmptyPreset.noData => s.emptyNoData,
      KashiEmptyPreset.noResults => s.emptyNoResults,
      KashiEmptyPreset.error => s.emptyError,
      KashiEmptyPreset.offline => s.emptyOffline,
      null => const <String>[],
    };
    final ic = icon ??
        switch (preset) {
          KashiEmptyPreset.noResults => Icons.search_rounded,
          KashiEmptyPreset.error => Icons.error_outline_rounded,
          KashiEmptyPreset.offline => Icons.wifi_off_rounded,
          _ => Icons.inbox_outlined,
        };
    final iconColor = switch (preset) { KashiEmptyPreset.error => k.textError, KashiEmptyPreset.offline => k.textWarning, _ => k.textSecondary };
    final sm = size == KashiEmptySize.sm, lg = size == KashiEmptySize.lg;
    final tile = switch (size) { KashiEmptySize.sm => KashiComponent.emptyIconSm, KashiEmptySize.md => KashiComponent.emptyIconMd, KashiEmptySize.lg => KashiComponent.emptyIconLg };
    final tileRadius = sm ? m.radiusMd : lg ? m.radiusXl : m.radiusLg;
    final gap = sm ? KashiSpace.s1 : KashiSpace.s2;
    final titleSize = (sm ? KashiFontSize.sm : lg ? KashiFontSize.lg : KashiFontSize.md) * m.textScale;
    final descSize = (sm ? KashiFontSize.xs : lg ? KashiFontSize.md : KashiFontSize.sm) * m.textScale;
    final t = title ?? (texts.isNotEmpty ? texts[0] : null), d = description ?? (texts.length > 1 ? texts[1] : null);

    Widget enter(Widget child, {int delayMs = 0, double rise = KashiSpace.s1, double scale = 1}) {
      if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) return child;
      final total = KashiMotion.slow + Duration(milliseconds: delayMs);
      final start = delayMs / total.inMilliseconds;
      return TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: 1),
        duration: total,
        builder: (_, x, c) {
          final p = KashiMotion.emphasized.transform(Interval(start, 1).transform(x));
          return Opacity(opacity: p.clamp(0.0, 1.0), child: Transform.translate(offset: Offset(0, (1 - p) * rise), child: Transform.scale(scale: scale + (1 - scale) * p, child: c)));
        },
        child: child,
      );
    }

    final iconTile = Container(
      width: tile,
      height: tile,
      decoration: BoxDecoration(color: k.bgElevated, border: Border.all(color: k.borderPrimary), borderRadius: BorderRadius.circular(tileRadius), boxShadow: KashiShadows.of(context).xs),
      alignment: Alignment.center,
      child: Icon(ic, size: tile * 0.5, color: iconColor),
    );
    final body = Padding(
      padding: sm ? const EdgeInsets.symmetric(vertical: KashiSpace.s6, horizontal: KashiSpace.s4) : EdgeInsets.symmetric(vertical: lg ? KashiSpace.s16 : KashiSpace.s12, horizontal: KashiSpace.s6),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        Stack(clipBehavior: Clip.none, alignment: Alignment.center, children: [
          if (!sm)
            Positioned(
              left: tile / 2 - KashiComponent.emptyRings / 2,
              top: tile / 2 - KashiComponent.emptyRings / 2,
              child: IgnorePointer(child: enter(CustomPaint(size: const Size.square(KashiComponent.emptyRings), painter: _Rings(k.borderSecondary)), rise: 0, scale: 0.7)),
            ),
          enter(iconTile, rise: KashiSpace.s1_5, scale: 0.92),
        ]),
        SizedBox(height: (sm ? KashiSpace.s2 : KashiSpace.s3) + gap),
        if (t != null) enter(Semantics(header: true, child: Text(t, textAlign: TextAlign.center, style: TextStyle(fontFamily: m.fontFamily, fontSize: titleSize, fontWeight: KashiWeight.semibold, height: KashiLeading.tight, leadingDistribution: TextLeadingDistribution.even, color: k.textPrimary)))),
        if (t != null && d != null) SizedBox(height: gap),
        if (d != null)
          enter(
            ConstrainedBox(
              constraints: BoxConstraints(maxWidth: lg ? KashiComponent.emptyMaxWidthLg : KashiComponent.emptyMaxWidthMd),
              child: Text(d, textAlign: TextAlign.center, style: TextStyle(fontFamily: m.fontFamily, fontSize: descSize, height: KashiLeading.normal, leadingDistribution: TextLeadingDistribution.even, color: k.textTertiary)),
            ),
            delayMs: 40,
          ),
        if (actions != null) ...[
          SizedBox(height: gap + (sm ? KashiSpace.s2 : KashiSpace.s4)),
          enter(Wrap(alignment: WrapAlignment.center, spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: actions!), delayMs: 80),
        ],
      ]),
    );
    final framed = bordered
        ? CustomPaint(
            painter: _Dashed(k.borderPrimary, m.radiusXl),
            child: ClipRRect(borderRadius: BorderRadius.circular(m.radiusXl), child: ColoredBox(color: k.bgSecondary, child: Center(widthFactor: 1, heightFactor: 1, child: body))),
          )
        : ClipRect(child: Center(widthFactor: 1, heightFactor: 1, child: body));
    return Semantics(container: true, child: framed);
  }
}

/// The concentric circles behind the empty-state icon: a 1px ring every 2.4rem, fading out from 15% to 65%.
class _Rings extends CustomPainter {
  _Rings(this.color);
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero), max = size.width / 2;
    canvas.saveLayer(Offset.zero & size, Paint());
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = color;
    for (var r = KashiComponent.emptyRingGap + 0.5; r < max; r += KashiComponent.emptyRingGap) {
      canvas.drawCircle(c, r, p);
    }
    // mask-image: radial-gradient(circle, #000 15%, transparent 65%) — percentages of the farthest corner
    final far = max * math.sqrt2;
    canvas.drawRect(
      Offset.zero & size,
      Paint()
        ..blendMode = BlendMode.dstIn
        ..shader = RadialGradient(colors: const [Color(0xFF000000), Color(0x00000000)], stops: const [0.15, 0.65], radius: far / max * 0.5).createShader(Offset.zero & size),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_Rings o) => o.color != color;
}

/// `border: 1px dashed` around a rounded box.
class _Dashed extends CustomPainter {
  _Dashed(this.color, this.radius);
  final Color color;
  final double radius;
  @override
  void paint(Canvas canvas, Size size) {
    final path = Path()..addRRect(RRect.fromRectAndRadius((Offset.zero & size).deflate(0.5), Radius.circular(radius)));
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = color;
    // Chrome draws 1px dashes 3px long with 3px gaps
    const dash = KashiSpace.s1 - 1;
    for (final metric in path.computeMetrics()) {
      for (var d = 0.0; d < metric.length; d += 2 * dash) {
        canvas.drawPath(metric.extractPath(d, d + dash), p);
      }
    }
  }

  @override
  bool shouldRepaint(_Dashed o) => o.color != color || o.radius != radius;
}

// ─── accordion ──────────────────────────────────────────────────────────────────────────────────────────────

/// One section of a [KashiAccordion].
class KashiAccordionItem {
  const KashiAccordionItem({required this.title, required this.child, this.description, this.icon, this.disabled = false, this.initiallyExpanded = false});
  final String title;
  /// one line of hint text under the title (`.k-accordion__description`)
  final String? description;
  final IconData? icon;
  final Widget child;
  final bool disabled, initiallyExpanded;
}

/// Kashi's accordion, the same as `.k-accordion`: separate soft cards (`bg-secondary`, radius surface, 12px apart);
/// a semibold trigger with 20 × 24 padding and a 20px chevron that turns over with a spring; the content in
/// secondary text at line-height 2, 20px from the bottom. It opens smoothly and the content fades down 4px.
/// [single] keeps one section open; [small] is `.k-accordion--sm`; [flush] is a plain list with hairlines.
class KashiAccordion extends StatefulWidget {
  const KashiAccordion({super.key, required this.items, this.single = false, this.small = false, this.flush = false});
  final List<KashiAccordionItem> items;
  final bool single, small, flush;
  @override
  State<KashiAccordion> createState() => _KashiAccordionState();
}

class _KashiAccordionState extends State<KashiAccordion> {
  late final Set<int> _open = {for (final (i, it) in widget.items.indexed) if (it.initiallyExpanded) i};

  void _toggle(int i) => setState(() {
        if (_open.contains(i)) {
          _open.remove(i);
        } else {
          if (widget.single) _open.clear();
          _open.add(i);
        }
      });

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final sm = widget.small, flush = widget.flush;
    final gap = flush ? 0.0 : sm ? KashiSpace.s2 : KashiSpace.s3;
    final px = flush ? 0.0 : sm ? KashiSpace.s4 : KashiSpace.s6;
    final py = sm ? KashiSpace.s3 : KashiSpace.s5;
    final fs = (sm ? KashiFontSize.sm : KashiFontSize.md) * m.textScale;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      for (final (i, it) in widget.items.indexed) ...[
        if (i > 0) flush ? Container(height: 1, color: k.borderSecondary) : SizedBox(height: gap),
        _AccordionSection(
          item: it,
          open: _open.contains(i),
          onToggle: it.disabled ? null : () => _toggle(i),
          px: px,
          py: py,
          fontSize: fs,
          card: !flush,
        ),
      ],
    ]);
  }
}

class _AccordionSection extends StatelessWidget {
  const _AccordionSection({required this.item, required this.open, required this.onToggle, required this.px, required this.py, required this.fontSize, required this.card});
  final KashiAccordionItem item;
  final bool open, card;
  final VoidCallback? onToggle;
  final double px, py, fontSize;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final radius = BorderRadius.circular(card ? m.radiusSurface : 0);
    final trigger = KashiPressable(
      onTap: onToggle,
      semantics: (c) => Semantics(button: true, expanded: open, enabled: onToggle != null, label: item.title, child: ExcludeSemantics(child: c)),
      builder: (context, hover, focus, down) {
        final color = onToggle == null ? k.textQuaternary : hover ? k.textBrand : k.textPrimary;
        return Container(
          padding: EdgeInsets.symmetric(horizontal: px, vertical: py),
          // :focus-visible { box-shadow: inset var(--k-ring-brand) }
          foregroundDecoration: focus ? BoxDecoration(border: Border.all(color: k.ringBrand, width: m.controlRingWidth), borderRadius: radius) : null,
          child: Row(children: [
            if (item.icon != null) ...[Icon(item.icon, size: KashiSpace.s5, color: k.textTertiary), const SizedBox(width: KashiSpace.s3)],
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                AnimatedDefaultTextStyle(
                  duration: KashiMotion.fast,
                  style: TextStyle(fontFamily: m.fontFamily, fontSize: fontSize, fontWeight: KashiWeight.semibold, height: KashiLeading.normal, leadingDistribution: TextLeadingDistribution.even, color: color),
                  child: Text(item.title),
                ),
                if (item.description != null) ...[
                  const SizedBox(height: KashiSpace.s0_5),
                  Text(item.description!, style: m.text(KashiText.hint, color: k.textTertiary).copyWith(leadingDistribution: TextLeadingDistribution.even)),
                ],
              ]),
            ),
            const SizedBox(width: KashiSpace.s4),
            AnimatedRotation(turns: open ? 0.5 : 0, duration: KashiMotion.normal, curve: KashiMotion.spring, child: KashiGlyph(GlyphShape.chevronDown, size: KashiSpace.s5, color: color)),
          ]),
        );
      },
    );
    final content = Padding(
      padding: EdgeInsets.fromLTRB(px, 0, px, py),
      child: DefaultTextStyle.merge(
        style: TextStyle(fontFamily: m.fontFamily, fontSize: fontSize, height: KashiLeading.relaxed, leadingDistribution: TextLeadingDistribution.even, color: k.textSecondary),
        child: item.child,
      ),
    );
    return AnimatedContainer(
      duration: KashiMotion.fast,
      decoration: BoxDecoration(color: card ? k.bgSecondary : null, borderRadius: radius),
      clipBehavior: card ? Clip.antiAlias : Clip.none,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        trigger,
        AnimatedSize(
          duration: KashiMotion.normal,
          curve: KashiMotion.standard,
          alignment: Alignment.topCenter,
          child: open
              ? TweenAnimationBuilder<double>(
                  tween: Tween(begin: 0, end: 1),
                  duration: KashiMotion.normal,
                  curve: KashiMotion.standard,
                  builder: (_, t, c) => Opacity(opacity: t, child: Transform.translate(offset: Offset(0, (t - 1) * KashiSpace.s1), child: c)),
                  child: content,
                )
              : const SizedBox(width: double.infinity),
        ),
      ]),
    );
  }
}
