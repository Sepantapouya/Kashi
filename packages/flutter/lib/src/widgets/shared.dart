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

Path _personPath() => Path()
  ..moveTo(4.2, 15.3)
  ..cubicTo(4.2, 13.1, 6.8, 12, 10, 12)
  ..cubicTo(13.2, 12, 15.8, 13.1, 15.8, 15.3)
  ..cubicTo(15.8, 17.5, 13.2, 17.7, 10, 17.7)
  ..cubicTo(6.8, 17.7, 4.2, 17.5, 4.2, 15.3)
  ..close();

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
  // Avatar.tsx: the person shown when there is neither a name nor an image, stroke 1.5
  static const person = GlyphShape(20, 1.5, [], circles: [(Offset(10, 6.5), 3.4)], path: _personPath);
  // NumberInput.tsx: M10 5v10M5 10h10 and M5 10h10, stroke 1.8
  static const plus = GlyphShape(20, 1.8, [[Offset(10, 5), Offset(10, 15)], [Offset(5, 10), Offset(15, 10)]]);
  static const minus = GlyphShape(20, 1.8, [[Offset(5, 10), Offset(15, 10)]]);
  // icons.tsx (stroke 1.7): close, info, success, warning, error
  static const close = GlyphShape(20, 1.7, [[Offset(5, 5), Offset(15, 15)], [Offset(15, 5), Offset(5, 15)]]);
  static const info = GlyphShape(20, 1.7, [[Offset(10, 13.5), Offset(10, 9.5)]], circles: [(Offset(10, 10), 7.5)], dots: [Offset(10, 6.5)]);
  static const success = GlyphShape(20, 1.7, [[Offset(6.75, 10), Offset(9, 12.25), Offset(13.25, 7.75)]], circles: [(Offset(10, 10), 7.5)]);
  static const error = GlyphShape(20, 1.7, [[Offset(10, 6.5), Offset(10, 10.5)]], circles: [(Offset(10, 10), 7.5)], dots: [Offset(10, 13.5)]);
  // the copy, thumbs and composer icons of icons.tsx, Chat.tsx and ChatComposer.tsx
  static const copy = GlyphShape(20, 1.7, [[Offset(7.5, 7.5), Offset(16, 7.5), Offset(16, 16), Offset(7.5, 16), Offset(7.5, 7.5)], [Offset(12.5, 4), Offset(4, 4), Offset(4, 12.5)]]);
  static const thumbUp = GlyphShape(20, 1.7, [[Offset(6.5, 9), Offset(9.5, 3.5), Offset(11.2, 3.2), Offset(12.4, 4.7), Offset(11.5, 8), Offset(15.3, 8), Offset(16.8, 9.8), Offset(15.6, 15.3), Offset(14.1, 16.5), Offset(4, 16.5), Offset(4, 9), Offset(6.5, 9), Offset(6.5, 16.5)]]);
  static const thumbDown = GlyphShape(20, 1.7, [[Offset(13.5, 11), Offset(10.5, 16.5), Offset(8.8, 16.8), Offset(7.6, 15.3), Offset(8.5, 12), Offset(4.7, 12), Offset(3.2, 10.2), Offset(4.4, 4.7), Offset(5.9, 3.5), Offset(16, 3.5), Offset(16, 11), Offset(13.5, 11), Offset(13.5, 3.5)]]);
  static const send = GlyphShape(20, 1.8, [[Offset(10, 16), Offset(10, 4)], [Offset(5, 9), Offset(10, 4), Offset(15, 9)]]);
  static const arrowUp = GlyphShape(20, 1.8, [[Offset(10, 15), Offset(10, 5)], [Offset(6, 9), Offset(10, 5), Offset(14, 9)]]);
  static const arrowDown = GlyphShape(20, 1.8, [[Offset(10, 5), Offset(10, 15)], [Offset(6, 11), Offset(10, 15), Offset(14, 11)]]);
  static const retry = GlyphShape(20, 1.7, [[Offset(4, 4), Offset(4, 8), Offset(8, 8)], [Offset(4.4, 8), Offset(6.5, 5.2), Offset(10, 4), Offset(13.6, 5.2), Offset(15.8, 8.4), Offset(15.6, 12), Offset(13.4, 14.8), Offset(10, 16), Offset(6.6, 14.9), Offset(4.6, 12.4)]]);
  static const check = GlyphShape(20, 2, [[Offset(5, 10.5), Offset(8.2, 13.5), Offset(15, 7)]]);
  static const shield = GlyphShape(20, 1.7, [[Offset(10, 2.8), Offset(4, 5), Offset(4, 9.6), Offset(5.6, 13.8), Offset(10, 17.2), Offset(14.4, 13.8), Offset(16, 9.6), Offset(16, 5), Offset(10, 2.8)], [Offset(7.5, 10), Offset(9.3, 11.8), Offset(12.7, 8.4)]]);
  static const menu = GlyphShape(20, 1.7, [[Offset(4, 6), Offset(16, 6)], [Offset(4, 10), Offset(16, 10)], [Offset(4, 14), Offset(16, 14)]]);
  static const pencil = GlyphShape(20, 1.7, [[Offset(4, 16), Offset(4.6, 12.8), Offset(13, 4.4), Offset(15.6, 7), Offset(7.2, 15.4), Offset(4, 16)]]);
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
        var endAligned = widget.alignEnd ^ rtl;
        final w = widget.width ?? (widget.matchWidth ? size.width : null);
        // a menu near the edge of the screen opens towards the side that has room
        final need = w ?? KashiComponent.menuMinWidth, left = pos.dx + size.width >= need, right = screen.width - pos.dx >= need;
        if (left != right) endAligned = left;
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

/// True when the system asks for less motion; then loops stand still.
bool kashiStill(BuildContext context) => MediaQuery.maybeDisableAnimationsOf(context) ?? false;

/// A loop that stops with reduced motion: [builder] gets 0 to 1.
class KashiLoop extends StatefulWidget {
  const KashiLoop({super.key, required this.duration, required this.builder, this.running = true, this.child});
  final Duration duration;
  final bool running;
  final Widget? child;
  final Widget Function(BuildContext context, double t, Widget? child) builder;
  @override
  State<KashiLoop> createState() => _KashiLoopState();
}

class _KashiLoopState extends State<KashiLoop> with SingleTickerProviderStateMixin {
  late final _c = AnimationController(vsync: this, duration: widget.duration);
  void _sync() {
    final go = widget.running && !kashiStill(context);
    if (go && !_c.isAnimating) _c.repeat();
    if (!go && _c.isAnimating) _c.stop();
    if (!go) _c.value = 0;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(KashiLoop old) {
    super.didUpdateWidget(old);
    _sync();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(animation: _c, child: widget.child, builder: (c, child) => widget.builder(c, _c.value, child));
}

/// A small icon button with a name for screen readers (`.k-msg__action`, `.k-feedback__vote`).
class KashiIconAction extends StatelessWidget {
  const KashiIconAction({super.key, required this.glyph, required this.label, required this.onTap, this.pressed, this.outlined = false, this.text, this.fill, this.color, this.size = 32});
  final GlyphShape glyph;
  final String label;
  final VoidCallback? onTap;
  final bool? pressed;
  final bool outlined;
  final String? text;
  final Color? fill, color;
  final double size;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), on = pressed ?? false, off = onTap == null;
    final fg = off ? k.textQuaternary : color ?? (on ? k.textBrand : k.textTertiary);
    return KashiPressable(
      onTap: onTap,
      semantics: (c) => Semantics(button: true, enabled: !off, toggled: pressed, label: label, onTap: onTap, child: ExcludeSemantics(child: c)),
      builder: (_, hover, focus, down) => AnimatedScale(
        scale: down ? 0.92 : 1,
        duration: KashiMotion.fast,
        child: Container(
          constraints: BoxConstraints(minWidth: size, minHeight: size),
          padding: EdgeInsets.symmetric(horizontal: text == null ? 0 : KashiSpace.s3),
          decoration: BoxDecoration(
            color: fill ?? (on ? k.bgBrandSubtle : hover ? k.bgHover : outlined ? k.bgElevated : Colors.transparent),
            borderRadius: BorderRadius.circular(outlined ? m.radiusFull : m.radiusMd),
            border: outlined ? Border.all(color: on ? k.borderBrand : k.borderSecondary) : null,
            boxShadow: focus ? kashiRing(k.ringBrand, m) : null,
          ),
          child: Row(mainAxisSize: MainAxisSize.min, mainAxisAlignment: MainAxisAlignment.center, children: [
            KashiGlyph(glyph, size: 18, color: hover && !on && color == null ? k.textPrimary : fg),
            if (text != null) ...[const SizedBox(width: KashiSpace.s1_5), Text(text!, style: m.text(KashiText.caption, color: fg))],
          ]),
        ),
      ),
    );
  }
}

/// Kashi's eight-point star as a clip, for icon tiles.
class KashiStarClipper extends CustomClipper<Path> {
  const KashiStarClipper();
  static const _p = [Offset(.5, 0), Offset(.646, .146), Offset(.854, .146), Offset(.854, .354), Offset(1, .5), Offset(.854, .646), Offset(.854, .854), Offset(.646, .854), Offset(.5, 1), Offset(.354, .854), Offset(.146, .854), Offset(.146, .646), Offset(0, .5), Offset(.146, .354), Offset(.146, .146), Offset(.354, .146)];
  @override
  Path getClip(Size size) => Path()..addPolygon([for (final o in _p) Offset(o.dx * size.width, o.dy * size.height)], true);
  @override
  bool shouldReclip(KashiStarClipper old) => false;
}

/// A speech bubble's corners: the one near its writer is small.
BorderRadiusDirectional kashiBubble(double r, double small, {required bool end}) => BorderRadiusDirectional.only(
      topStart: Radius.circular(r),
      topEnd: Radius.circular(r),
      bottomStart: Radius.circular(end ? r : small),
      bottomEnd: Radius.circular(end ? small : r),
    );
