// Small pieces shared by the widgets: the web's stroke icons, the focus ring, the floating panel and its
// k-pop-in animation. Not exported.
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../theme.dart';
import '../tokens.g.dart';

/// A stroke icon drawn from the same SVG polylines as the web (`viewBox`, `stroke-width`, round caps and joins),
/// so a chevron or check is the same shape and weight as in the CSS, not a Material glyph.
class KashiGlyph extends StatelessWidget {
  const KashiGlyph(this.shape, {super.key, this.size = KashiControl.actionIconSize, this.color});
  final GlyphShape shape;
  final double size;
  final Color? color;
  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: size,
        child: CustomPaint(painter: _GlyphPainter(shape, color ?? IconTheme.of(context).color ?? context.kashi.textTertiary)),
      );
}

/// Polylines in a square view box, as in the web's inline SVGs.
class GlyphShape {
  const GlyphShape(this.box, this.stroke, this.lines, {this.circles = const [], this.dots = const [], this.path});
  final double box, stroke;
  final List<List<Offset>> lines;
  /// (center, radius) circles; [dots] are the `h.01` points (a round cap of zero length).
  final List<(Offset, double)> circles;
  final List<Offset> dots;
  /// extra path in view-box units, for the warning triangle
  final Path Function()? path;
  // select.css / Select.tsx: <path d="m6 8 4 4 4-4"/> in 0 0 20 20, stroke 1.7
  static const chevronDown = GlyphShape(20, 1.7, [[Offset(6, 8), Offset(10, 12), Offset(14, 8)]]);
  static const chevronUp = GlyphShape(20, 1.7, [[Offset(6, 12), Offset(10, 8), Offset(14, 12)]]);
  static const chevronLeft = GlyphShape(20, 1.7, [[Offset(12, 6), Offset(8, 10), Offset(12, 14)]]);
  static const chevronRight = GlyphShape(20, 1.7, [[Offset(8, 6), Offset(12, 10), Offset(8, 14)]]);
  // Select.tsx option check: m4.5 10.5 3.5 3.5 7.5-8, stroke 1.8
  static const optionCheck = GlyphShape(20, 1.8, [[Offset(4.5, 10.5), Offset(8, 14), Offset(15.5, 6)]]);
  // checkbox.css: M11.5 3.5 5.5 10 2.5 7 in 0 0 14 14, stroke 2; indeterminate M3 7h8
  static const checkboxCheck = GlyphShape(14, 2, [[Offset(11.5, 3.5), Offset(5.5, 10), Offset(2.5, 7)]]);
  static const checkboxDash = GlyphShape(14, 2, [[Offset(3, 7), Offset(11, 7)]]);
  // NumberInput.tsx: M10 5v10M5 10h10 and M5 10h10, stroke 1.8
  static const plus = GlyphShape(20, 1.8, [[Offset(10, 5), Offset(10, 15)], [Offset(5, 10), Offset(15, 10)]]);
  static const minus = GlyphShape(20, 1.8, [[Offset(5, 10), Offset(15, 10)]]);
  // icons.tsx (stroke 1.7): close, info, success, warning, error
  static const close = GlyphShape(20, 1.7, [[Offset(5, 5), Offset(15, 15)], [Offset(15, 5), Offset(5, 15)]]);
  static const info = GlyphShape(20, 1.7, [[Offset(10, 13.5), Offset(10, 9.5)]], circles: [(Offset(10, 10), 7.5)], dots: [Offset(10, 6.5)]);
  static const success = GlyphShape(20, 1.7, [[Offset(6.75, 10), Offset(9, 12.25), Offset(13.25, 7.75)]], circles: [(Offset(10, 10), 7.5)]);
  static const error = GlyphShape(20, 1.7, [[Offset(10, 6.5), Offset(10, 10.5)]], circles: [(Offset(10, 10), 7.5)], dots: [Offset(10, 13.5)]);
  static final warning = GlyphShape(20, 1.7, const [[Offset(10, 7.5), Offset(10, 10.75)]], dots: const [Offset(10, 13.5)], path: _warningPath);
  // M8.6 3.4 2.4 14a1.6 1.6 0 0 0 1.4 2.4h12.4a1.6 1.6 0 0 0 1.4-2.4L11.4 3.4a1.6 1.6 0 0 0-2.8 0Z
  static Path _warningPath() => Path()
    ..moveTo(8.6, 3.4)
    ..lineTo(2.4, 14)
    ..arcToPoint(const Offset(3.8, 16.4), radius: const Radius.circular(1.6), clockwise: false)
    ..lineTo(16.2, 16.4)
    ..arcToPoint(const Offset(17.6, 14), radius: const Radius.circular(1.6), clockwise: false)
    ..lineTo(11.4, 3.4)
    ..arcToPoint(const Offset(8.6, 3.4), radius: const Radius.circular(1.6), clockwise: false)
    ..close();
}

class _GlyphPainter extends CustomPainter {
  _GlyphPainter(this.shape, this.color);
  final GlyphShape shape;
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / shape.box;
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = shape.stroke * s
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    for (final line in shape.lines) {
      final path = Path()..moveTo(line.first.dx * s, line.first.dy * s);
      for (final o in line.skip(1)) {
        path.lineTo(o.dx * s, o.dy * s);
      }
      canvas.drawPath(path, p);
    }
    for (final (c, r) in shape.circles) {
      canvas.drawCircle(c * s, r * s, p);
    }
    for (final d in shape.dots) {
      canvas.drawCircle(d * s, shape.stroke * s / 2, Paint()..color = color);
    }
    if (shape.path != null) canvas.drawPath(shape.path!().transform(Matrix4.diagonal3Values(s, s, 1).storage), p);
  }

  @override
  bool shouldRepaint(_GlyphPainter old) => old.shape != shape || old.color != color;
}

/// `box-shadow: var(--k-ring-brand)` — a 4px ring outside the box.
List<BoxShadow> kashiRing(Color color, [KashiMetrics m = KashiMetrics.standard]) => [BoxShadow(color: color, spreadRadius: m.controlRingWidth)];

/// The floating panel of menus, listboxes and popovers: `bg-elevated`, a hairline `border-secondary`, shadow lg.
BoxDecoration kashiPanel(BuildContext context, {required double radius, List<BoxShadow>? shadow}) {
  final k = context.kashi;
  return BoxDecoration(
    color: k.bgElevated,
    borderRadius: BorderRadius.circular(radius),
    border: Border.all(color: k.borderSecondary),
    boxShadow: shadow ?? KashiShadows.of(context).lg,
  );
}

/// `k-pop-in` (calendar.css): from opacity 0, 6px up and 0.98 scale, over --k-duration-fast.
class KashiPopIn extends StatelessWidget {
  const KashiPopIn({super.key, required this.child, this.up = false, this.alignment = Alignment.topCenter});
  final Widget child;
  final bool up;
  final Alignment alignment;
  static const double _shift = KashiSpace.s1_5, _scale = 0.98;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: 1),
        duration: KashiMotion.fast,
        curve: KashiMotion.standard,
        child: child,
        builder: (_, t, c) => Opacity(
          opacity: t,
          child: Transform.translate(
            offset: Offset(0, (1 - t) * _shift * (up ? 1 : -1)),
            child: Transform.scale(scale: _scale + (1 - _scale) * t, alignment: alignment, child: c),
          ),
        ),
      );
}

/// Places [panel] under (or, without room, over) the [target] at the web's 6px offset, closes on a tap outside
/// or Esc. The panel is as wide as the target unless [width] is given.
class KashiAnchoredPanel extends StatefulWidget {
  const KashiAnchoredPanel({super.key, required this.open, required this.onClose, required this.target, required this.panel, this.width, this.matchWidth = true, this.alignEnd = false, this.maxHeight, this.gap = KashiSpace.s1_5, this.preferUp = false, this.modal = true, this.center = false});
  /// centred on the target (tooltips)
  final bool center;
  final bool open;
  /// the web's offset from the target: 6px for menus and listboxes, 8px for popovers and tooltips
  final double gap;
  /// open above the target when it fits (`k-popover--top`, tooltips)
  final bool preferUp;
  /// a tap outside closes the panel (and is swallowed); false lets it through, for tooltips
  final bool modal;
  final VoidCallback onClose;
  final Widget target;
  final Widget Function(BuildContext context, bool up) panel;
  final double? width, maxHeight;
  final bool matchWidth, alignEnd;
  @override
  State<KashiAnchoredPanel> createState() => _KashiAnchoredPanelState();
}

class _KashiAnchoredPanelState extends State<KashiAnchoredPanel> {
  final _link = LayerLink();
  final _ctl = OverlayPortalController();
  final _key = GlobalKey();

  @override
  void initState() {
    super.initState();
    if (widget.open) WidgetsBinding.instance.addPostFrameCallback((_) => mounted ? _ctl.show() : null);
  }

  @override
  void didUpdateWidget(KashiAnchoredPanel old) {
    super.didUpdateWidget(old);
    if (widget.open != old.open) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        widget.open ? _ctl.show() : _ctl.hide();
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return OverlayPortal(
      controller: _ctl,
      overlayChildBuilder: (ctx) {
        final box = _key.currentContext?.findRenderObject() as RenderBox?;
        if (box == null || !box.attached) return const SizedBox();
        final size = box.size;
        final pos = box.localToGlobal(Offset.zero);
        final screen = MediaQuery.sizeOf(ctx);
        final gap = widget.gap;
        final below = screen.height - pos.dy - size.height - gap;
        final want = widget.maxHeight ?? KashiComponent.listboxMaxHeight;
        final up = widget.preferUp ? pos.dy - gap >= want || pos.dy > below : below < want && pos.dy > below;
        final rtl = Directionality.of(context) == TextDirection.rtl;
        final endAligned = widget.alignEnd ^ rtl;
        final w = widget.width ?? (widget.matchWidth ? size.width : null);
        final double hx = widget.center ? 0 : endAligned ? 1 : -1;
        return Stack(children: [
          if (widget.modal)
            Positioned.fill(
              child: GestureDetector(behavior: HitTestBehavior.translucent, onTapDown: (_) => widget.onClose(), excludeFromSemantics: true),
            ),
          CompositedTransformFollower(
            link: _link,
            showWhenUnlinked: false,
            targetAnchor: Alignment(hx, up ? -1 : 1),
            followerAnchor: Alignment(hx, up ? 1 : -1),
            offset: Offset(0, up ? -gap : gap),
            child: Align(
              alignment: Alignment(hx, up ? 1 : -1),
              child: SizedBox(
                width: w,
                child: Directionality(
                  textDirection: Directionality.of(context),
                  child: CallbackShortcuts(
                    bindings: {const SingleActivator(LogicalKeyboardKey.escape): widget.onClose},
                    child: KashiPopIn(up: up, alignment: up ? Alignment.bottomCenter : Alignment.topCenter, child: widget.panel(ctx, up)),
                  ),
                ),
              ),
            ),
          ),
        ]);
      },
      child: CompositedTransformTarget(link: _link, child: KeyedSubtree(key: _key, child: widget.target)),
    );
  }
}

/// A tap target with hover, keyboard focus and press states, activated by Enter and Space (the web's `<button>`).
class KashiPressable extends StatefulWidget {
  const KashiPressable({super.key, required this.onTap, required this.builder, this.semantics, this.focusNode, this.autofocus = false, this.onKey});
  final VoidCallback? onTap;
  final Widget Function(BuildContext context, bool hover, bool focus, bool down) builder;
  final Widget Function(Widget child)? semantics;
  final FocusNode? focusNode;
  final bool autofocus;
  final KeyEventResult Function(KeyEvent e)? onKey;
  @override
  State<KashiPressable> createState() => KashiPressableState();
}

class KashiPressableState extends State<KashiPressable> {
  bool _hover = false, _focus = false, _down = false;
  @override
  Widget build(BuildContext context) {
    final enabled = widget.onTap != null;
    Widget child = FocusableActionDetector(
      enabled: enabled,
      focusNode: widget.focusNode,
      autofocus: widget.autofocus,
      mouseCursor: enabled ? SystemMouseCursors.click : SystemMouseCursors.forbidden,
      onShowHoverHighlight: (v) => setState(() => _hover = v),
      onShowFocusHighlight: (v) => setState(() => _focus = v),
      actions: {ActivateIntent: CallbackAction<ActivateIntent>(onInvoke: (_) => widget.onTap?.call())},
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        excludeFromSemantics: true,
        onTapDown: enabled ? (_) => setState(() => _down = true) : null,
        onTapUp: enabled ? (_) => setState(() => _down = false) : null,
        onTapCancel: () => setState(() => _down = false),
        onTap: widget.onTap,
        child: widget.builder(context, _hover && enabled, _focus && enabled, _down && enabled),
      ),
    );
    if (widget.onKey != null) child = Focus(canRequestFocus: false, skipTraversal: true, onKeyEvent: (_, e) => widget.onKey!(e), child: child);
    return widget.semantics?.call(child) ?? child;
  }
}

/// A row that shows what fits and gives the rest to [more], for tabs and toolbars. Every item is laid out once
/// to know its width; [keep] is the one that always stays, such as the selected tab.
class KashiOverflowRow extends StatefulWidget {
  const KashiOverflowRow({super.key, required this.count, required this.gap, required this.signature, required this.item, required this.more, this.keep, this.onVisible});
  final int count;
  final double gap;

  /// changes when the widths may have changed: labels, text scale
  final Object signature;
  final Widget Function(int i) item;
  final Widget Function(List<int> hidden) more;
  final int? keep;

  /// told which items are shown, before they are built
  final void Function(List<int> visible)? onVisible;

  /// The indices of [widths] that fit in [room]; when some do not, room is left for the [more] button.
  static List<int> fit(List<double> widths, double room, double gap, double more, int? keep) {
    final all = [for (var i = 0; i < widths.length; i++) i];
    double total(Iterable<int> l) => l.fold(0.0, (a, i) => a + widths[i]) + gap * (l.length - 1);
    if (widths.isEmpty || total(all) <= room + 0.5) return all;
    final out = [...all];
    while (out.isNotEmpty && total(out) + gap + more > room + 0.5) {
      final drop = out.lastIndexWhere((i) => i != keep);
      if (drop < 0) break;
      out.removeAt(drop);
    }
    return out;
  }

  @override
  State<KashiOverflowRow> createState() => _KashiOverflowRowState();
}

class _KashiOverflowRowState extends State<KashiOverflowRow> {
  late List<GlobalKey> _keys = [for (var i = 0; i < widget.count; i++) GlobalKey()];
  final _moreKey = GlobalKey();
  List<double>? _w;
  double _more = 0;

  @override
  void didUpdateWidget(KashiOverflowRow old) {
    super.didUpdateWidget(old);
    if (old.count != widget.count) _keys = [for (var i = 0; i < widget.count; i++) GlobalKey()];
    if (old.count != widget.count || old.signature != widget.signature) _w = null;
  }

  void _measure() {
    if (!mounted || _w != null) return;
    double w(GlobalKey k) => (k.currentContext?.findRenderObject() as RenderBox?)?.size.width ?? 0;
    setState(() {
      _w = [for (final k in _keys) w(k)];
      _more = w(_moreKey);
    });
  }

  @override
  Widget build(BuildContext context) => LayoutBuilder(builder: (context, c) {
        final all = [for (var i = 0; i < widget.count; i++) i];
        final shown = _w == null ? all : KashiOverflowRow.fit(_w!, c.maxWidth, widget.gap, _more, widget.keep);
        if (_w == null) WidgetsBinding.instance.addPostFrameCallback((_) => _measure());
        widget.onVisible?.call(shown);
        final hidden = [for (final i in all) if (!shown.contains(i)) i];
        return SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          physics: const NeverScrollableScrollPhysics(),
          clipBehavior: _w == null ? Clip.hardEdge : Clip.none,
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            for (final (n, i) in shown.indexed) ...[
              if (n > 0) SizedBox(width: widget.gap),
              KeyedSubtree(key: _keys[i], child: widget.item(i)),
            ],
            if (_w == null || hidden.isNotEmpty) ...[SizedBox(width: widget.gap), KeyedSubtree(key: _moreKey, child: widget.more(hidden))],
          ]),
        );
      });
}
