// A linear barcode and an organization chart: barcode.css and org-chart.css.
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../persian/barcode.dart';
import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'display.dart';
import 'fields.dart';
import 'shared.dart';

/// Kashi's barcode, the same as `.k-barcode`: dark on white in both themes, with the quiet zone scanners need.
/// A value that does not fit [format] shows a message instead of a barcode nobody can read.
class KashiBarcode extends StatelessWidget {
  const KashiBarcode({super.key, required this.value, this.format = KashiBarcodeFormat.code128, this.moduleWidth = 2, this.height = 64, this.showText = true, this.semanticLabel});
  final String value;
  final KashiBarcodeFormat format;

  /// width of the narrowest bar
  final double moduleWidth;

  /// height of the bars
  final double height;
  final bool showText;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final m = KashiMetrics.of(context), s = KashiStrings.of(context), code = encodeBarcode(value, format);
    if (code == null) return Text(s.barcodeInvalid, style: TextStyle(fontFamily: m.fontFamily, fontSize: m.fontSizeSm, color: context.kashi.textError));
    final (left, right) = _quiet(format);
    return Semantics(
      image: true,
      label: semanticLabel ?? s.barcode(code.text),
      child: FittedBox(
        fit: BoxFit.scaleDown,
        child: CustomPaint(size: Size((left + code.modules + right) * moduleWidth, height + (showText ? 10 * moduleWidth : 0)), painter: _BarcodePainter(code, moduleWidth, height, showText)),
      ),
    );
  }
}

(int, int) _quiet(KashiBarcodeFormat f) => switch (f) { KashiBarcodeFormat.ean13 => (11, 7), KashiBarcodeFormat.ean8 => (7, 7), KashiBarcodeFormat.code128 => (10, 10) };

class _BarcodePainter extends CustomPainter {
  const _BarcodePainter(this.code, this.unit, this.height, this.text);
  final KashiBarcodeData code;
  final double unit, height;
  final bool text;
  static const _ink = Color(0xFF0D0E11);

  @override
  void paint(Canvas canvas, Size size) {
    final ink = Paint()
      ..color = _ink
      ..isAntiAlias = false;
    final left = _quiet(code.format).$1, is128 = code.format == KashiBarcodeFormat.code128, half = code.format == KashiBarcodeFormat.ean13 ? 42 : 28;
    canvas.drawRect(Offset.zero & size, Paint()..color = const Color(0xFFFFFFFF));
    var x = 0;
    for (var i = 0; i < code.widths.length; i++) {
      final w = code.widths[i];
      if (i.isEven) {
        // the guard bars of an EAN reach down between the digits
        final guard = !is128 && text && (x < 3 || (x >= 3 + half && x < 8 + half) || x >= code.modules - 3);
        canvas.drawRect(Rect.fromLTWH((left + x) * unit, 0, w * unit, height + (guard ? 5 * unit : 0)), ink);
      }
      x += w;
    }
    if (!text) return;
    void write(String s, double centre, double width) {
      final p = TextPainter(text: TextSpan(text: s, style: TextStyle(fontFamily: 'monospace', fontSize: 8.5 * unit, height: 1, color: _ink)), textDirection: TextDirection.ltr)..layout();
      final scale = p.width > width * unit ? width * unit / p.width : 1.0;
      canvas
        ..save()
        ..translate(centre * unit - p.width * scale / 2, height + 1.5 * unit)
        ..scale(scale, 1);
      p.paint(canvas, Offset.zero);
      canvas.restore();
    }
    final t = code.text;
    if (is128) return write(t, left + code.modules / 2, code.modules.toDouble());
    final ean13 = code.format == KashiBarcodeFormat.ean13;
    if (ean13) write(t[0], 5, 8);
    write(ean13 ? t.substring(1, 7) : t.substring(0, 4), left + 3 + half / 2, half - 2);
    write(ean13 ? t.substring(7) : t.substring(4), left + 8 + half * 1.5, half - 2);
  }

  @override
  bool shouldRepaint(_BarcodePainter old) => old.code.text != code.text || old.code.format != code.format || old.unit != unit || old.height != height || old.text != text;
}

/// One person or unit of a [KashiOrgChart].
class KashiOrgNode {
  const KashiOrgNode({required this.id, required this.name, this.title, this.image, this.showAvatar = true, this.meta, this.children = const []});
  final String id, name;
  final String? title, meta;
  final ImageProvider? image;
  final bool showAvatar;
  final List<KashiOrgNode> children;

  /// everyone below this one
  int get reports => children.fold(0, (sum, c) => sum + 1 + c.reports);
}

/// Kashi's organization chart, the same as `.k-org`: branches side by side from 640px, a nested list below that
/// (or always, with [list]). Three or more people with nobody under them stand in one column.
class KashiOrgChart extends StatefulWidget {
  const KashiOrgChart({super.key, required this.items, this.selected, this.onSelect, this.collapsible = true, this.initiallyCollapsed = const {}, this.list = false, this.semanticLabel});
  final List<KashiOrgNode> items;
  final String? selected;
  final ValueChanged<KashiOrgNode>? onSelect;
  final bool collapsible, list;

  /// ids that start closed
  final Set<String> initiallyCollapsed;
  final String? semanticLabel;

  @override
  State<KashiOrgChart> createState() => _KashiOrgChartState();
}

class _KashiOrgChartState extends State<KashiOrgChart> {
  late final Set<String> _closed = {...widget.initiallyCollapsed};
  bool _open(KashiOrgNode n) => !widget.collapsible || !_closed.contains(n.id);
  void _toggle(KashiOrgNode n) => setState(() => _closed.remove(n.id) || _closed.add(n.id));

  Widget _card(BuildContext context, KashiOrgNode n, {required bool chart}) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final kids = n.children.isNotEmpty, picked = widget.selected == n.id, open = _open(n);
    final count = s.en ? '${n.reports}' : toFaDigits(n.reports);
    TextStyle type(double size, FontWeight w, Color c) => TextStyle(fontFamily: m.fontFamily, fontSize: size, fontWeight: w, height: KashiLeading.normal, color: c, leadingDistribution: TextLeadingDistribution.even);
    Widget body(bool hover, bool focus) => Container(
          width: chart ? KashiComponent.orgCardWidth : null,
          padding: const EdgeInsets.all(KashiSpace.s3),
          decoration: BoxDecoration(
            color: picked ? Color.alphaBlend(k.borderBrand.withValues(alpha: 0.08), k.bgElevated) : hover ? Color.alphaBlend(k.textPrimary.withValues(alpha: 0.03), k.bgElevated) : k.bgElevated,
            borderRadius: BorderRadius.circular(m.radiusLg),
            border: Border.all(color: picked ? k.borderBrand : hover ? k.borderPrimary : k.borderSecondary),
            boxShadow: focus ? kashiRing(k.ringBrand, m) : KashiShadows.of(context).xs,
          ),
          child: Row(children: [
            if (n.showAvatar) ...[KashiAvatar(name: n.name, image: n.image), const SizedBox(width: KashiSpace.s3)],
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                Text(n.name, maxLines: 1, overflow: TextOverflow.ellipsis, style: type(m.fontSizeSm, KashiWeight.semibold, k.textPrimary)),
                if (n.title != null) Text(n.title!, maxLines: 1, overflow: TextOverflow.ellipsis, style: type(m.fontSizeXs, KashiWeight.regular, k.textTertiary)),
                if (n.meta != null) Text(n.meta!, style: type(m.fontSizeXs, KashiWeight.regular, k.textTertiary)),
              ]),
            ),
          ]),
        );
    final label = [n.name, if (n.title != null) n.title!, if (kids) s.orgReports(count)].join(s.listSeparator);
    KeyEventResult keys(KeyEvent e) {
      if (e is! KeyDownEvent || !kids || !widget.collapsible) return KeyEventResult.ignored;
      final rtl = Directionality.of(context) == TextDirection.rtl;
      final want = e.logicalKey == (rtl ? LogicalKeyboardKey.arrowLeft : LogicalKeyboardKey.arrowRight) ? true : e.logicalKey == (rtl ? LogicalKeyboardKey.arrowRight : LogicalKeyboardKey.arrowLeft) ? false : null;
      if (want == null || want == open) return KeyEventResult.ignored;
      _toggle(n);
      return KeyEventResult.handled;
    }

    final tap = widget.onSelect != null ? () => widget.onSelect!(n) : null;
    Widget sem(Widget child) => Semantics(container: true, button: tap != null, selected: tap != null ? picked : null, label: label, excludeSemantics: true, onTap: tap, child: child);
    final card = tap == null ? sem(body(false, false)) : KashiPressable(onTap: tap, semantics: sem, onKey: keys, builder: (_, hover, focus, __) => body(hover, focus));
    if (!kids || !widget.collapsible) return card;
    final toggle = KashiPressable(
      onTap: () => _toggle(n),
      semantics: (c) => Semantics(container: true, button: true, expanded: open, label: open ? s.collapse(n.name) : s.expand(n.name), excludeSemantics: true, onTap: () => _toggle(n), child: c),
      builder: (_, hover, focus, __) => Container(
        height: 24,
        constraints: const BoxConstraints(minWidth: 24),
        padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s1),
        decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusFull), border: Border.all(color: hover ? k.borderBrand : k.borderPrimary), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
        child: Center(widthFactor: 1, heightFactor: 1, child: open ? KashiGlyph(GlyphShape.minus, size: 14, color: hover ? k.textBrand : k.textSecondary) : Text(count, style: type(m.fontSizeXs, KashiWeight.semibold, hover ? k.textBrand : k.textSecondary).copyWith(height: 1))),
      ),
    );
    return chart
        // the button hangs over the card's lower edge; the padding keeps it inside the hit area
        ? Stack(alignment: Alignment.bottomCenter, children: [Padding(padding: const EdgeInsets.only(bottom: 12), child: card), toggle])
        : Stack(alignment: AlignmentDirectional.centerEnd, children: [card, Padding(padding: const EdgeInsetsDirectional.only(end: KashiSpace.s3), child: toggle)]);
  }

  bool _stack(KashiOrgNode n) => n.children.length > 2 && n.children.every((c) => c.children.isEmpty);

  /// one under another, each with a short line from the branch
  Widget _list(BuildContext context, List<KashiOrgNode> nodes, {bool root = false}) {
    final k = context.kashi, rtl = Directionality.of(context) == TextDirection.rtl;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      for (final (i, n) in nodes.indexed)
        CustomPaint(
          painter: root ? null : _BranchPainter(k.borderPrimary, rtl, i == nodes.length - 1),
          child: Padding(
            padding: root ? EdgeInsets.only(top: i == 0 ? 0 : KashiComponent.orgGap) : const EdgeInsetsDirectional.only(start: KashiSpace.s6, top: KashiSpace.s2),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [_card(context, n, chart: false), if (n.children.isNotEmpty && _open(n)) _list(context, n.children)]),
          ),
        ),
    ]);
  }

  Widget _chart(BuildContext context, KashiOrgNode n) {
    final k = context.kashi, open = n.children.isNotEmpty && _open(n);
    const half = KashiComponent.orgLevelGap / 2;
    // with the button, 12px of the gap is already under the card
    final stem = widget.collapsible ? half - 12 : half;
    return Column(mainAxisSize: MainAxisSize.min, children: [
      _card(context, n, chart: true),
      if (open) Container(width: 1, height: stem, color: k.borderPrimary),
      if (open && _stack(n))
        SizedBox(width: KashiComponent.orgCardWidth, child: CustomPaint(painter: _ElbowPainter(k.borderPrimary, Directionality.of(context) == TextDirection.rtl), child: Padding(padding: const EdgeInsets.only(top: half - KashiSpace.s2), child: _list(context, n.children))))
      else if (open)
        Row(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          for (final (i, c) in n.children.indexed)
            CustomPaint(
              painter: _TeePainter(k.borderPrimary, first: i == 0, last: i == n.children.length - 1, rtl: Directionality.of(context) == TextDirection.rtl),
              child: Padding(padding: const EdgeInsets.only(left: KashiComponent.orgGap / 2, right: KashiComponent.orgGap / 2, top: half), child: _chart(context, c)),
            ),
        ]),
    ]);
  }

  @override
  Widget build(BuildContext context) => Semantics(
        container: true,
        explicitChildNodes: true,
        label: widget.semanticLabel ?? KashiStrings.of(context).orgChart,
        child: LayoutBuilder(builder: (context, box) {
          if (widget.list || box.maxWidth < 640) return Padding(padding: const EdgeInsets.all(KashiSpace.s2), child: _list(context, widget.items, root: true));
          return SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.all(KashiSpace.s2),
            child: ConstrainedBox(
              constraints: BoxConstraints(minWidth: box.maxWidth - KashiSpace.s2 * 2),
              child: Row(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [for (final (i, n) in widget.items.indexed) Padding(padding: EdgeInsetsDirectional.only(start: i == 0 ? 0 : KashiComponent.orgGap), child: _chart(context, n))]),
            ),
          );
        }),
      );
}

Paint _line(Color c) => Paint()
  ..color = c
  ..style = PaintingStyle.stroke
  ..strokeWidth = 1;

/// the vertical line beside a list item and the rounded turn to its card
class _BranchPainter extends CustomPainter {
  const _BranchPainter(this.color, this.rtl, this.last);
  final Color color;
  final bool rtl, last;
  @override
  void paint(Canvas canvas, Size size) {
    double x(double v) => rtl ? size.width - v : v;
    const at = KashiSpace.s6 / 2, y = KashiSpace.s2 + 34;
    canvas.drawPath(Path()..moveTo(x(at), 0)..lineTo(x(at), y - 8)..quadraticBezierTo(x(at), y, x(at + 8), y)..lineTo(x(KashiSpace.s6), y), _line(color));
    if (!last) canvas.drawLine(Offset(x(at), 0), Offset(x(at), size.height), _line(color));
  }

  @override
  bool shouldRepaint(_BranchPainter old) => old.color != color || old.rtl != rtl || old.last != last;
}

/// from the middle of the parent to the side of a column
class _ElbowPainter extends CustomPainter {
  const _ElbowPainter(this.color, this.rtl);
  final Color color;
  final bool rtl;
  @override
  void paint(Canvas canvas, Size size) {
    final x = rtl ? size.width - KashiSpace.s6 / 2 : KashiSpace.s6 / 2;
    canvas.drawPath(Path()..moveTo(size.width / 2, 0)..lineTo(x, 0)..lineTo(x, KashiComponent.orgLevelGap / 2 - KashiSpace.s2), _line(color));
  }

  @override
  bool shouldRepaint(_ElbowPainter old) => old.color != color || old.rtl != rtl;
}

/// the line over a branch: half before and half after its middle, and the drop to its card
class _TeePainter extends CustomPainter {
  const _TeePainter(this.color, {required this.first, required this.last, required this.rtl});
  final Color color;
  final bool first, last, rtl;
  @override
  void paint(Canvas canvas, Size size) {
    final mid = size.width / 2, before = rtl ? size.width : 0.0, after = rtl ? 0.0 : size.width, p = _line(color);
    if (!first) canvas.drawLine(Offset(before, 0), Offset(mid, 0), p);
    if (!last) canvas.drawLine(Offset(mid, 0), Offset(after, 0), p);
    canvas.drawLine(Offset(mid, 0), Offset(mid, KashiComponent.orgLevelGap / 2), p);
  }

  @override
  bool shouldRepaint(_TeePainter old) => old.color != color || old.first != first || old.last != last || old.rtl != rtl;
}
