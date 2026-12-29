// Data: a table with sorting, row selection and pages, and the pagination bar — the same as table.css,
// pagination.css and @kashi-ui/react's DataTable and Pagination.
import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'controls.dart';
import 'display.dart' show kashiDigits, KashiSkeleton;
import 'fields.dart';
import 'overlays.dart' show KashiBleed;
import 'shared.dart';
import 'surfaces.dart';

// ─── pagination ─────────────────────────────────────────────────────────────────────────────────────────────

/// The pages shown around [page] of [total]; null is an ellipsis. The same as `pageRange` in @kashi-ui/react:
/// the first and last page, [siblings] on each side of the current one, and a gap of one page is filled in.
List<int?> kashiPageRange(int page, int total, {int siblings = 1}) {
  final out = <int?>[1];
  final from = math.max(2, page - siblings), to = math.min(total - 1, page + siblings);
  if (from > 2) out.add(from == 3 ? 2 : null);
  for (var p = from; p <= to; p++) {
    out.add(p);
  }
  if (to < total - 1) out.add(to == total - 2 ? total - 1 : null);
  if (total > 1) out.add(total);
  return out;
}

/// Kashi's pagination, the same as `.k-pagination`: a secondary sm "previous" button, 40px page buttons 2px
/// apart (tertiary 14/500; the current page on `bg-active`, semibold), an ellipsis for skipped pages, a "next"
/// button and an optional [summary]. Numbers are in Persian digits in Persian. On narrow screens (≤ 576px) only
/// the first, current and last pages stay.
class KashiPagination extends StatelessWidget {
  const KashiPagination({super.key, required this.page, required this.total, required this.onChanged, this.siblings = 1, this.summary});
  /// 1-based
  final int page;
  final int total;
  final ValueChanged<int> onChanged;
  final int siblings;
  /// e.g. «نمایش ۱ تا ۱۰ از ۹۷»
  final String? summary;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final narrow = MediaQuery.sizeOf(context).width <= KashiBreakpoint.sm - KashiSpace.s16;
    final pages = kashiPageRange(page, total, siblings: siblings);
    Widget nav(bool prev) {
      final enabled = prev ? page > 1 : page < total;
      return KashiButton(
        size: KashiButtonSize.sm,
        onPressed: enabled ? () => onChanged(prev ? page - 1 : page + 1) : null,
        child: Builder(builder: (ctx) {
          final color = DefaultTextStyle.of(ctx).style.color;
          final rtl = Directionality.of(ctx) == TextDirection.rtl;
          // the chevron points back for "previous" and is mirrored in RTL (data-k-mirror)
          final glyph = KashiGlyph(prev != rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, size: KashiFontSize.sm * m.textScale * 1.25, color: color);
          return Row(mainAxisSize: MainAxisSize.min, children: prev ? [glyph, const SizedBox(width: KashiSpace.s1_5), Text(s.prev)] : [Text(s.next), const SizedBox(width: KashiSpace.s1_5), glyph]);
        }),
      );
    }

    final items = <Widget>[];
    for (final (i, p) in pages.indexed) {
      if (narrow && p != page && i != 0 && i != pages.length - 1) continue;
      if (items.isNotEmpty) items.add(const SizedBox(width: KashiSpace.s0_5));
      if (p == null) {
        items.add(ExcludeSemantics(child: Text('…', style: kashiLine(m, KashiText.bodySm, KashiFontSize.sm * m.textScale * KashiLeading.normal, color: k.textQuaternary))));
        continue;
      }
      final current = p == page;
      final n = kashiDigits(context, '$p');
      items.add(KashiPressable(
        onTap: () => onChanged(p),
        semantics: (c) => Semantics(button: true, selected: current, label: s.page(n), child: ExcludeSemantics(child: c)),
        builder: (context, hover, focus, down) => AnimatedContainer(
          duration: KashiMotion.fast,
          constraints: const BoxConstraints(minWidth: KashiComponent.paginationSize),
          height: KashiComponent.paginationSize,
          padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: current ? k.bgActive : hover ? k.bgHover : null,
            borderRadius: BorderRadius.circular(m.radiusMd),
            boxShadow: focus ? kashiRing(k.ringBrand, m) : null,
          ),
          child: Text(n, style: m.text(KashiText.label, color: current || hover ? k.textPrimary : k.textTertiary).copyWith(fontWeight: current ? KashiWeight.semibold : KashiWeight.medium, height: KashiLeading.normal)),
        ),
      ));
    }
    return Semantics(
      container: true,
      label: s.pagination,
      explicitChildNodes: true,
      child: Wrap(
        alignment: WrapAlignment.spaceBetween,
        crossAxisAlignment: WrapCrossAlignment.center,
        spacing: KashiSpace.s3,
        runSpacing: KashiSpace.s3,
        children: [
          nav(true),
          if (summary != null) Text(summary!, style: kashiLine(m, KashiText.bodySm, KashiFontSize.sm * m.textScale * KashiLeading.normal, color: k.textTertiary)),
          Row(mainAxisSize: MainAxisSize.min, children: items),
          nav(false),
        ],
      ),
    );
  }
}

// ─── data table ─────────────────────────────────────────────────────────────────────────────────────────────

/// `aria-sort` of a column.
enum KashiSortDirection { ascending, descending }

/// Which column a [KashiDataTable] is sorted by.
typedef KashiSort = ({String key, KashiSortDirection direction});

/// One column of a [KashiDataTable].
class KashiColumn<T> {
  const KashiColumn({required this.key, required this.header, this.value, this.cell, this.sortValue, this.sortable = false, this.numeric = false, this.align, this.width, this.primary});
  final String key;
  final String header;
  /// the cell's text (numbers get Persian digits and thousands separators in Persian)
  final Object? Function(T row)? value;
  /// a custom cell instead of [value]
  final Widget Function(BuildContext context, T row)? cell;
  /// what sorting compares; [value] by default
  final Comparable<Object?>? Function(T row)? sortValue;
  final bool sortable;
  /// numbers: aligned to the end (`.k-table__num`)
  final bool numeric;
  final AlignmentDirectional? align;
  /// a fixed width; otherwise columns share the room in proportion to their content, like an HTML table
  final double? width;
  /// primary text color and weight (`.k-table__primary`); the first column is primary by default
  final bool? primary;
}

/// Kashi's data table, the same as `.k-table-wrap` + `.k-table` and `<DataTable>`: a hairline frame with radius
/// surface on `bg-elevated`, an optional caption (17px title, tertiary description), a `bg-muted` header row of
/// tertiary 14/500 labels, 12 × 24 cell padding and hairline rows (8px with [compact]), the first column in primary
/// text. Sortable headers cycle ascending → descending → none with an arrow; [selectable] adds a checkbox column
/// (header: all / some / none) and tints selected rows; [pageSize] adds a [KashiPagination] under it. Numbers are
/// shown in Persian digits in Persian.
class KashiDataTable<T> extends StatefulWidget {
  const KashiDataTable({super.key, required this.columns, required this.rows, required this.rowId, this.caption, this.description, this.selectable = false, this.selected, this.onSelectedChanged, this.sort, this.onSortChanged, this.pageSize, this.compact = false, this.striped = false, this.empty, this.onRowTap, this.loading = false});
  final List<KashiColumn<T>> columns;
  final List<T> rows;
  final String Function(T row) rowId;
  final String? caption, description;
  final bool selectable;
  final Set<String>? selected;
  final ValueChanged<Set<String>>? onSelectedChanged;
  /// controlled sorting; leave null with [onSortChanged] null to let the table sort itself
  final KashiSort? sort;
  final ValueChanged<KashiSort?>? onSortChanged;
  final int? pageSize;
  final bool compact, striped, loading;
  final Widget? empty;
  final ValueChanged<T>? onRowTap;
  @override
  State<KashiDataTable<T>> createState() => _KashiDataTableState<T>();
}

class _KashiDataTableState<T> extends State<KashiDataTable<T>> {
  KashiSort? _sort;
  Set<String> _selected = {};
  int _page = 1;
  int? _hover;

  KashiSort? get _effectiveSort => widget.onSortChanged != null ? widget.sort : _sort;
  Set<String> get _sel => widget.selected ?? _selected;

  void _setSort(KashiColumn<T> c) {
    final cur = _effectiveSort;
    final KashiSort? next = cur == null || cur.key != c.key
        ? (key: c.key, direction: KashiSortDirection.ascending)
        : cur.direction == KashiSortDirection.ascending
            ? (key: c.key, direction: KashiSortDirection.descending)
            : null;
    if (widget.onSortChanged != null) {
      widget.onSortChanged!(next);
    } else {
      setState(() => _sort = next);
    }
  }

  void _setSelected(Set<String> s) {
    if (widget.selected == null) setState(() => _selected = s);
    widget.onSelectedChanged?.call(s);
  }

  String _text(BuildContext context, Object? v, bool numeric) {
    if (v == null) return '';
    if (v is! num) return '$v';
    var s = kashiDigits(context, _group(v));
    // Persian thousands separator (٬) and decimal point (٫)
    if (!KashiStrings.of(context).en) s = s.replaceAll(',', '٬').replaceAll('.', '٫');
    return s;
  }

  static String _group(num v) {
    final neg = v < 0;
    // 3.0 reads «۳»
    final parts = (v is double && v == v.truncateToDouble() && v.abs() < 1e15 ? v.toInt() : v).abs().toString().split('.');
    final int = parts[0].replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');
    return '${neg ? '-' : ''}$int${parts.length > 1 ? '.${parts[1]}' : ''}';
  }

  /// 0 or a negative page size means no paging
  int? get _size => (widget.pageSize ?? 0) > 0 ? widget.pageSize : null;

  static int _compare(Object? x, Object? y) {
    if (x == null || y == null) return x == y ? 0 : x == null ? -1 : 1;
    if (x is num && y is num) return x.compareTo(y);
    if (x is bool && y is bool) return x == y ? 0 : (x ? 1 : -1);
    if (x is String || y is String || x is! Comparable) return comparePersian('$x', '$y');
    try {
      return x.compareTo(y);
    } catch (_) {
      return comparePersian('$x', '$y'); // a column of mixed types
    }
  }

  List<T> _sorted() {
    final s = _effectiveSort;
    if (s == null) return widget.rows;
    if (widget.columns.isEmpty) return widget.rows;
    final c = widget.columns.firstWhere((c) => c.key == s.key, orElse: () => widget.columns.first);
    Object? key(T r) => c.sortValue?.call(r) ?? c.value?.call(r);
    final list = [for (final (i, r) in widget.rows.indexed) (i, key(r), r)];
    // Dart's sort is not stable: equal rows keep their order by index
    list.sort((a, b) {
      final r = _compare(a.$2, b.$2);
      if (r == 0) return a.$1.compareTo(b.$1);
      return s.direction == KashiSortDirection.ascending ? r : -r;
    });
    return [for (final x in list) x.$3];
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), str = KashiStrings.of(context);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    if (widget.columns.isEmpty) return const SizedBox.shrink();
    final all = _sorted();
    final pages = _size == null ? 1 : math.max(1, (all.length / _size!).ceil());
    final page = _page.clamp(1, pages);
    final rows = _size == null ? all : all.skip((page - 1) * _size!).take(_size!).toList();
    final py = widget.compact ? KashiSpace.s2 : KashiSpace.s3;
    const px = KashiSpace.s6;
    final line = KashiFontSize.sm * m.textScale * KashiLeading.normal;
    final rule = BorderSide(color: k.borderSecondary);
    final sort = _effectiveSort;
    final ids = rows.map(widget.rowId).toList();
    final selOnPage = ids.where(_sel.contains).length;

    // thead th keeps 12px even in compact tables (.k-table thead th wins over .k-table--compact th)
    Widget cellBox(Widget child, {required AlignmentDirectional align, bool check = false, bool head = false}) => Padding(
          padding: EdgeInsetsDirectional.fromSTEB(px, head ? KashiSpace.s3 : py, check ? 0 : px, head ? KashiSpace.s3 : py),
          child: Align(alignment: align, widthFactor: 1, child: child),
        );
    AlignmentDirectional alignOf(KashiColumn<T> c) => c.align ?? (c.numeric ? AlignmentDirectional.centerEnd : AlignmentDirectional.centerStart);

    // header
    final head = <Widget>[
      if (widget.selectable)
        cellBox(
          _CheckCell(
            child: KashiCheckbox(
              value: ids.isEmpty || selOnPage == 0 ? false : selOnPage == ids.length ? true : null,
              semanticLabel: str.selectAll,
              onChanged: ids.isEmpty ? null : (_) => _setSelected(selOnPage == ids.length ? (_sel.difference(ids.toSet())) : {..._sel, ...ids}),
            ),
          ),
          align: AlignmentDirectional.centerStart,
          check: true,
          head: true,
        ),
      for (final c in widget.columns)
        cellBox(
          c.sortable ? _SortButton(label: c.header, direction: sort?.key == c.key ? sort!.direction : null, onTap: () => _setSort(c), semanticLabel: str.sortBy(c.header)) : Text(c.header, maxLines: 1, softWrap: false, style: kashiLine(m, KashiText.label, line, color: k.textTertiary)),
          align: alignOf(c),
          head: true,
        ),
    ];

    Widget bodyCell(KashiColumn<T> c, T r, int i) {
      final primary = c.primary ?? (i == 0);
      final child = c.cell != null
          ? c.cell!(context, r)
          : Text(_text(context, c.value?.call(r), c.numeric), style: kashiLine(m, KashiText.bodySm, line, color: primary ? k.textPrimary : k.textTertiary, weight: primary ? KashiWeight.medium : KashiWeight.regular));
      return cellBox(child, align: alignOf(c));
    }

    final tableRows = <TableRow>[
      TableRow(decoration: BoxDecoration(color: k.bgMuted, border: Border(bottom: rule)), children: head),
    ];
    if (widget.loading) {
      for (var i = 0; i < (_size ?? 3); i++) {
        tableRows.add(TableRow(
          decoration: BoxDecoration(border: Border(bottom: rule)),
          children: [
            if (widget.selectable) cellBox(const SizedBox(), align: AlignmentDirectional.centerStart, check: true),
            for (final _ in widget.columns) cellBox(SizedBox(height: line, child: const Center(child: KashiSkeleton(height: KashiSpace.s3))), align: AlignmentDirectional.centerStart),
          ],
        ));
      }
    } else {
      for (final (ri, r) in rows.indexed) {
        final id = ids[ri], on = _sel.contains(id), last = ri == rows.length - 1;
        final bg = on ? k.bgBrandSubtle : _hover == ri ? k.bgHover : widget.striped && ri.isOdd ? k.bgSecondary : null;
        tableRows.add(TableRow(
          decoration: BoxDecoration(color: bg, border: last ? null : Border(bottom: rule)),
          children: [
            if (widget.selectable)
              cellBox(_CheckCell(child: KashiCheckbox(value: on, semanticLabel: str.selectRow, onChanged: (v) => _setSelected(v ? {..._sel, id} : (_sel.difference({id}))))), align: AlignmentDirectional.centerStart, check: true),
            for (final (ci, c) in widget.columns.indexed) bodyCell(c, r, ci),
          ].map((cell) => _RowHover(onHover: (h) => setState(() => _hover = h ? ri : (_hover == ri ? null : _hover)), onTap: widget.onRowTap == null ? null : () => widget.onRowTap!(r), child: cell)).toList(),
        ));
      }
    }

    final widths = <int, TableColumnWidth>{
      if (widget.selectable) 0: const IntrinsicColumnWidth(),
      for (final (i, c) in widget.columns.indexed) i + (widget.selectable ? 1 : 0): c.width != null ? FixedColumnWidth(c.width!) : const _ContentShare(),
    };

    Widget table = Table(columnWidths: widths, defaultVerticalAlignment: TableCellVerticalAlignment.middle, textDirection: rtl ? TextDirection.rtl : TextDirection.ltr, children: tableRows);
    final isEmpty = !widget.loading && rows.isEmpty;

    final frame = Container(
      decoration: BoxDecoration(color: k.bgElevated, border: Border.all(color: k.borderSecondary), borderRadius: BorderRadius.circular(m.radiusSurface), boxShadow: KashiShadows.of(context).xs),
      clipBehavior: Clip.antiAlias,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        if (widget.caption != null)
          Padding(
            padding: const EdgeInsets.fromLTRB(px, KashiSpace.s5, px, KashiSpace.s4),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
              Semantics(header: true, child: Text(widget.caption!, style: kashiLine(m, KashiText.title, KashiFontSize.lg * m.textScale * KashiLeading.normal, color: k.textPrimary))),
              if (widget.description != null) ...[const SizedBox(height: KashiSpace.s1), Text(widget.description!, style: kashiLine(m, KashiText.bodySm, line, color: k.textTertiary))],
            ]),
          ),
        LayoutBuilder(builder: (context, c) => SingleChildScrollView(scrollDirection: Axis.horizontal, child: ConstrainedBox(constraints: BoxConstraints(minWidth: c.maxWidth), child: IntrinsicWidth(child: table)))),
        if (isEmpty) widget.empty ?? Padding(padding: const EdgeInsets.all(KashiSpace.s6), child: Center(child: Text(str.tableEmpty, style: kashiLine(m, KashiText.bodySm, line, color: k.textTertiary)))),
      ]),
    );
    if (_size == null || pages <= 1) return Semantics(container: true, label: widget.caption, child: frame);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Semantics(container: true, label: widget.caption, child: frame),
      const SizedBox(height: KashiSpace.s4),
      KashiPagination(page: page, total: pages, onChanged: (p) => setState(() => _page = p)),
    ]);
  }
}

/// The checkbox column (`.k-table__check`): the 18px box sits on the text baseline of the row, as an
/// inline-grid does in a table cell, so the row grows a little around it exactly like the web's.
class _CheckCell extends StatelessWidget {
  const _CheckCell({required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) {
    final m = KashiMetrics.of(context);
    final style = kashiLine(m, KashiText.bodySm, KashiFontSize.sm * m.textScale * KashiLeading.normal);
    // a zero-width strut of the cell's text gives the line box; the checkbox's bottom is on its baseline
    return Row(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
      SizedBox(width: 0, child: ExcludeSemantics(child: Text('\u200b', style: style, softWrap: false, maxLines: 1))),
      _BottomBaseline(child: child),
    ]);
  }
}

/// Reports its bottom edge as its baseline, like an inline-block without text.
class _BottomBaseline extends SingleChildRenderObjectWidget {
  const _BottomBaseline({required super.child});
  @override
  RenderObject createRenderObject(BuildContext context) => _RenderBottomBaseline();
}

class _RenderBottomBaseline extends RenderProxyBox {
  @override
  double? computeDistanceToActualBaseline(TextBaseline baseline) => size.height;
}

/// `.k-table__sort`: the header label and a 14px arrow (both arrows at 35% when unsorted, a brand arrow up or
/// down when sorted), 4px padding with a -4px margin, radius sm.
class _SortButton extends StatelessWidget {
  const _SortButton({required this.label, required this.direction, required this.onTap, required this.semanticLabel});
  final String label, semanticLabel;
  final KashiSortDirection? direction;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final line = KashiFontSize.sm * m.textScale * KashiLeading.normal;
    return KashiPressable(
      onTap: onTap,
      semantics: (c) => Semantics(button: true, label: label, hint: semanticLabel, value: direction?.name, child: ExcludeSemantics(child: c)),
      builder: (context, hover, focus, down) {
        final color = direction != null || hover ? k.textPrimary : k.textTertiary;
        return KashiBleed(
          block: KashiSpace.s1,
          inlineEnd: 0,
          child: Transform.translate(
            offset: Offset((Directionality.of(context) == TextDirection.rtl ? 1 : -1) * KashiSpace.s1, 0),
            child: Container(
              padding: const EdgeInsets.all(KashiSpace.s1),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusSm), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                Text(label, maxLines: 1, softWrap: false, style: kashiLine(m, KashiText.label, line, color: color)),
                const SizedBox(width: KashiSpace.s1),
                direction == null
                    ? Opacity(opacity: 0.35, child: CustomPaint(size: const Size.square(KashiSpace.s3 + KashiSpace.s0_5), painter: _Arrows(color, null)))
                    : AnimatedRotation(turns: direction == KashiSortDirection.descending ? 0.5 : 0, duration: KashiMotion.fast, child: CustomPaint(size: const Size.square(KashiSpace.s3 + KashiSpace.s0_5), painter: _Arrows(k.textBrand, direction))),
              ]),
            ),
          ),
        );
      },
    );
  }
}

/// The sort icons of table.css: `m6 8 4-4 4 4M6 12l4 4 4-4` (unsorted) and `M10 15V5m-4 4 4-4 4 4` (sorted), stroke 1.8.
class _Arrows extends CustomPainter {
  _Arrows(this.color, this.direction);
  final Color color;
  final KashiSortDirection? direction;
  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8 * s
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    Path poly(List<Offset> pts) {
      final path = Path()..moveTo(pts.first.dx * s, pts.first.dy * s);
      for (final o in pts.skip(1)) {
        path.lineTo(o.dx * s, o.dy * s);
      }
      return path;
    }

    if (direction == null) {
      canvas.drawPath(poly(const [Offset(6, 8), Offset(10, 4), Offset(14, 8)]), p);
      canvas.drawPath(poly(const [Offset(6, 12), Offset(10, 16), Offset(14, 12)]), p);
    } else {
      canvas.drawPath(poly(const [Offset(10, 15), Offset(10, 5)]), p);
      canvas.drawPath(poly(const [Offset(6, 9), Offset(10, 5), Offset(14, 9)]), p);
    }
  }

  @override
  bool shouldRepaint(_Arrows o) => o.color != color || o.direction != direction;
}

class _RowHover extends StatelessWidget {
  const _RowHover({required this.onHover, required this.child, this.onTap});
  final ValueChanged<bool> onHover;
  final VoidCallback? onTap;
  final Widget child;
  @override
  Widget build(BuildContext context) => MouseRegion(
        cursor: onTap != null ? SystemMouseCursors.click : MouseCursor.defer,
        onEnter: (_) => onHover(true),
        onExit: (_) => onHover(false),
        child: onTap == null ? child : GestureDetector(behavior: HitTestBehavior.opaque, onTap: onTap, child: child),
      );
}

/// HTML's automatic table layout: a column is at least as wide as its widest cell, and room left over is shared
/// in proportion to those widths.
class _ContentShare extends TableColumnWidth {
  const _ContentShare();
  @override
  double minIntrinsicWidth(Iterable<RenderBox> cells, double containerWidth) => cells.fold(0, (a, c) => math.max(a, c.getMaxIntrinsicWidth(double.infinity)));
  @override
  double maxIntrinsicWidth(Iterable<RenderBox> cells, double containerWidth) => minIntrinsicWidth(cells, containerWidth);
  @override
  double? flex(Iterable<RenderBox> cells) => math.max(1, minIntrinsicWidth(cells, 0));
}

// ─── description list ───────────────────────────────────────────────────────────────────────────────────────

/// One row of [KashiDescriptionList]: a [label] and a [value] (text) or [child] (any widget, like a badge).
class KashiDescriptionItem {
  const KashiDescriptionItem({required this.label, this.value, this.child, this.span = 1, this.copy, this.hint});
  final String label;
  final String? value;
  final Widget? child;
  /// columns this row takes; 0 or more than the columns means the full width
  final int span;
  /// text the copy button puts on the clipboard (the raw value, like an IBAN without spaces); null means no button
  final String? copy;
  final String? hint;
  bool get isEmpty => child == null && (value == null || value!.trim().isEmpty);
}

enum KashiDescriptionLayout { horizontal, vertical }

enum KashiDescriptionSize { sm, md, lg }

/// Kashi's description list, the same as `.k-dl` and @kashi-ui/react's DescriptionList: label and value pairs
/// in [columns], [bordered] (a table-like frame with a subtle label column) or plain with a line under each row.
/// The label column is `--k-dl-label-width` (144) wide; under [collapseBelow] logical pixels of width the list
/// becomes one column with the label above the value. An empty value shows [empty] («—») and reads «ثبت نشده».
/// Rows with [KashiDescriptionItem.copy] get a copy button whose result is announced.
class KashiDescriptionList extends StatelessWidget {
  const KashiDescriptionList({super.key, required this.items, this.title, this.extra, this.columns = 2, this.layout = KashiDescriptionLayout.horizontal, this.bordered = false, this.size = KashiDescriptionSize.md, this.labelWidth, this.collapseBelow = 768, this.empty = '—', this.onCopy});
  final List<KashiDescriptionItem> items;
  final String? title;
  final Widget? extra;
  final int columns;
  final KashiDescriptionLayout layout;
  final bool bordered;
  final KashiDescriptionSize size;
  final double? labelWidth;
  /// container width under which the list is one column (md = 48rem); 0 never collapses
  final double collapseBelow;
  final String empty;
  final ValueChanged<KashiDescriptionItem>? onCopy;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final (px, py, gap, fs) = switch (size) {
      KashiDescriptionSize.sm => (KashiSpace.s3, KashiSpace.s2, KashiSpace.s4, KashiFontSize.xs),
      KashiDescriptionSize.md => (KashiSpace.s4, KashiSpace.s3, KashiSpace.s6, KashiFontSize.sm),
      KashiDescriptionSize.lg => (KashiSpace.s5, KashiSpace.s4, KashiSpace.s8, KashiFontSize.md),
    };
    final text = fs * m.textScale;
    final valueStyle = kashiLine(m, KashiText.bodySm, text * KashiLeading.normal, color: k.textPrimary);
    final labelStyle = kashiLine(m, KashiText.label, text * KashiLeading.normal, color: k.textTertiary, weight: FontWeight.w500);
    final strings = KashiStrings.of(context);
    return LayoutBuilder(builder: (context, box) {
      final narrow = collapseBelow > 0 && box.maxWidth < collapseBelow;
      final cols = narrow ? 1 : math.max(1, columns);
      final stacked = layout == KashiDescriptionLayout.vertical || (narrow && box.maxWidth < 480);
      final lw = labelWidth ?? KashiComponent.dlLabelWidth;

      Widget cell(KashiDescriptionItem it) {
        final Widget value = it.isEmpty
            ? Semantics(container: true, label: strings.notRecorded, excludeSemantics: true, child: Text(empty, style: valueStyle.copyWith(color: k.textQuaternary)))
            : Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
                  Flexible(child: it.child ?? Text(it.value!, style: valueStyle)),
                  if (it.copy != null) ...[const SizedBox(width: KashiSpace.s1_5), _CopyValue(item: it, onCopy: onCopy)],
                ]),
                if (it.hint != null) Padding(padding: const EdgeInsets.only(top: KashiSpace.s0_5), child: Text(it.hint!, style: kashiLine(m, KashiText.hint, KashiFontSize.xs * m.textScale * KashiLeading.normal, color: k.textTertiary))),
              ]);
        final label = Text(it.label, style: labelStyle);
        if (stacked) {
          return Padding(
            padding: EdgeInsets.symmetric(vertical: py, horizontal: bordered ? px : 0),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [label, const SizedBox(height: KashiSpace.s1), value]),
          );
        }
        return IntrinsicHeight(
          child: Row(crossAxisAlignment: bordered ? CrossAxisAlignment.stretch : CrossAxisAlignment.start, children: [
            Container(
              width: lw,
              padding: bordered ? EdgeInsets.symmetric(vertical: py, horizontal: px) : EdgeInsets.symmetric(vertical: py),
              decoration: bordered ? BoxDecoration(color: k.bgSecondary, border: BorderDirectional(end: BorderSide(color: k.borderSecondary))) : null,
              child: label,
            ),
            if (!bordered) const SizedBox(width: KashiSpace.s3),
            Expanded(child: Padding(padding: bordered ? EdgeInsets.symmetric(vertical: py, horizontal: px) : EdgeInsets.symmetric(vertical: py), child: value)),
          ]),
        );
      }

      // rows of the grid: each item takes span columns, a new row starts when the next one does not fit
      final rows = <List<(KashiDescriptionItem, int)>>[];
      var used = cols;
      for (final it in items) {
        final span = it.span <= 0 ? cols : math.min(it.span, cols);
        if (used + span > cols) {
          rows.add([]);
          used = 0;
        }
        rows.last.add((it, span));
        used += span;
      }
      final line = BorderSide(color: k.borderSecondary);
      final grid = Column(mainAxisSize: MainAxisSize.min, children: [
        for (var r = 0; r < rows.length; r++)
          IntrinsicHeight(
            child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              for (var i = 0; i < rows[r].length; i++) ...[
                if (i > 0 && !bordered) SizedBox(width: gap),
                Expanded(
                  flex: rows[r][i].$2,
                  child: DecoratedBox(
                    decoration: BoxDecoration(border: BorderDirectional(
                      bottom: bordered && r == rows.length - 1 ? BorderSide.none : line,
                      start: bordered && i > 0 ? line : BorderSide.none,
                    )),
                    child: cell(rows[r][i].$1),
                  ),
                ),
              ],
              // a short last row keeps the columns aligned
              if (rows[r].fold<int>(0, (a, b) => a + b.$2) < cols) ...[
                if (!bordered) SizedBox(width: gap),
                Spacer(flex: cols - rows[r].fold<int>(0, (a, b) => a + b.$2)),
              ],
            ]),
          ),
      ]);
      final body = bordered
          ? Container(decoration: BoxDecoration(border: Border.fromBorderSide(line), borderRadius: BorderRadius.circular(m.radiusLg)), clipBehavior: Clip.antiAlias, child: grid)
          : grid;
      return Semantics(
        container: true,
        label: title,
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
          if (title != null || extra != null)
            Padding(
              padding: const EdgeInsets.only(bottom: KashiSpace.s3),
              child: Row(children: [
                if (title != null) Expanded(child: Semantics(header: true, child: Text(title!, style: kashiLine(m, KashiText.title, KashiFontSize.md * m.textScale * KashiLeading.tight, color: k.textPrimary)))),
                if (extra != null) extra!,
              ]),
            ),
          body,
        ]),
      );
    });
  }
}

class _CopyValue extends StatefulWidget {
  const _CopyValue({required this.item, this.onCopy});
  final KashiDescriptionItem item;
  final ValueChanged<KashiDescriptionItem>? onCopy;
  @override
  State<_CopyValue> createState() => _CopyValueState();
}

class _CopyValueState extends State<_CopyValue> {
  bool copied = false;
  Timer? timer;

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  Future<void> copy() async {
    final strings = KashiStrings.of(context);
    final view = View.of(context);
    final dir = Directionality.of(context);
    await Clipboard.setData(ClipboardData(text: widget.item.copy!));
    if (!mounted) return;
    setState(() => copied = true);
    widget.onCopy?.call(widget.item);
    SemanticsService.sendAnnouncement(view, strings.copiedValue(widget.item.label), dir);
    timer?.cancel();
    timer = Timer(const Duration(seconds: 2), () => mounted ? setState(() => copied = false) : null);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    // .k-dl__copy: ۲۸ پیکسل با آیکون ۱۶، کم‌رنگ تا hover
    return Semantics(
      container: true,
      button: true,
      label: KashiStrings.of(context).copyValue(widget.item.label),
      excludeSemantics: true,
      child: InkWell(
        onTap: copy,
        borderRadius: BorderRadius.circular(m.radiusSm),
        child: SizedBox.square(dimension: 28, child: Icon(copied ? Icons.check_rounded : Icons.copy_rounded, size: 16, color: copied ? k.textSuccess : k.textQuaternary)),
      ),
    );
  }
}
