// One number on an arc, and two to four goals as rings: gauge.css and activity-rings.css.
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'fields.dart';
import 'shared.dart';

/// Three quarters of a circle, or half of one.
enum KashiGaugeShape { arc, half }

/// 112, 176 and 240px wide.
enum KashiGaugeSize { sm, md, lg }

enum KashiGaugeStatus { ok, warning, critical }

String _number(BuildContext context, num v) => formatNumber((v * 100).round() / 100, persianDigits: !KashiStrings.of(context).en);
double _finite(num v) => v.isFinite ? v.toDouble() : 0;
Duration _slow(BuildContext context, [int times = 1]) => (MediaQuery.maybeDisableAnimationsOf(context) ?? false) ? Duration.zero : KashiMotion.slow * times;

/// Kashi's gauge, the same as `.k-gauge`: one value on an arc, such as a credit score or processor load. With
/// [warning] and [critical] the state is also written and drawn as an icon, not only a color. When a low value
/// is the bad one (battery), give a [critical] smaller than [warning].
class KashiGauge extends StatelessWidget {
  const KashiGauge({super.key, required this.label, required this.value, this.min = 0, this.max = 100, this.warning, this.critical, this.shape = KashiGaugeShape.arc, this.size = KashiGaugeSize.md, this.format, this.unit, this.color, this.statusLabels});
  final String label;
  final num value, min, max;
  final num? warning, critical;
  final KashiGaugeShape shape;
  final KashiGaugeSize size;

  /// how the number in the middle is written
  final String Function(num value)? format;

  /// under the number
  final String? unit;

  /// the arc's color while the state is normal
  final Color? color;

  /// your own words for the states
  final Map<KashiGaugeStatus, String>? statusLabels;

  KashiGaugeStatus get status {
    final v = _finite(value).clamp(min, math.max(min, max));
    final low = warning != null && critical != null && critical! < warning!;
    bool past(num? t) => t != null && (low ? v <= t : v >= t);
    return past(critical) ? KashiGaugeStatus.critical : past(warning) ? KashiGaugeStatus.warning : KashiGaugeStatus.ok;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final (width, font) = switch (size) {
      KashiGaugeSize.sm => (KashiComponent.gaugeWidthSm, m.fontSizeXl),
      KashiGaugeSize.md => (KashiComponent.gaugeWidthMd, m.fontSizeXl3),
      KashiGaugeSize.lg => (KashiComponent.gaugeWidthLg, m.fontSizeXl4),
    };
    final half = shape == KashiGaugeShape.half;
    final span = max - min == 0 ? 1 : max - min;
    final v = _finite(value).clamp(min, math.max(min, max));
    double at(num x) => ((x.clamp(min, math.max(min, max)) - min) / span).toDouble();
    final known = warning != null || critical != null;
    final st = status;
    final word = statusLabels?[st] ?? switch (st) { KashiGaugeStatus.ok => s.gaugeOk, KashiGaugeStatus.warning => s.gaugeWarning, KashiGaugeStatus.critical => s.gaugeCritical };
    final tone = switch (st) { KashiGaugeStatus.warning when known => k.textWarning, KashiGaugeStatus.critical when known => k.textError, _ => color ?? k.bgBrand };
    final wordColor = st == KashiGaugeStatus.ok ? k.textTertiary : tone;
    final shown = (format ?? (x) => _number(context, x))(v);
    TextStyle type(double size, FontWeight w, double h, Color c) => TextStyle(fontFamily: m.fontFamily, fontSize: size, fontWeight: w, height: h, color: c, leadingDistribution: TextLeadingDistribution.even);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return Semantics(
      container: true,
      label: label,
      value: '$shown${unit == null ? '' : ' $unit'}${known ? '${s.listSeparator}$word' : ''}',
      child: ExcludeSemantics(
        child: SizedBox(
          width: width,
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Stack(alignment: half ? Alignment.bottomCenter : Alignment.center, children: [
              TweenAnimationBuilder<double>(
                tween: Tween(end: at(v)),
                duration: _slow(context),
                curve: KashiMotion.standard,
                builder: (_, x, __) => CustomPaint(
                  size: Size(width, width * (half ? 0.55 : 0.86)),
                  painter: _GaugePainter(value: x, half: half, marks: [if (warning != null) at(warning!), if (critical != null) at(critical!)], track: k.bgTertiary, fill: tone, mark: k.bgPrimary, rtl: rtl),
                ),
              ),
              Column(mainAxisSize: MainAxisSize.min, children: [
                Text(shown, style: type(font, KashiWeight.bold, KashiLeading.tight, k.textPrimary).copyWith(fontFeatures: const [FontFeature.tabularFigures()])),
                if (unit != null) Text(unit!, style: type(m.fontSizeXs, KashiWeight.regular, KashiLeading.normal, k.textTertiary)),
              ]),
            ]),
            const SizedBox(height: KashiSpace.s1),
            Text(label, textAlign: TextAlign.center, style: type(m.fontSizeSm, KashiWeight.medium, KashiLeading.normal, k.textSecondary)),
            if (known) ...[
              const SizedBox(height: KashiSpace.s1),
              Row(mainAxisSize: MainAxisSize.min, children: [
                KashiGlyph(st == KashiGaugeStatus.ok ? GlyphShape.optionCheck : GlyphShape.warning, size: 14, color: wordColor),
                const SizedBox(width: KashiSpace.s1),
                Text(word, style: type(m.fontSizeXs, KashiWeight.regular, KashiLeading.normal, wordColor)),
              ]),
            ],
          ]),
        ),
      ),
    );
  }
}

/// The web's `viewBox="0 0 100 86"` (or 55 for a half): center 50,50, radius 44, a 9-unit stroke.
class _GaugePainter extends CustomPainter {
  _GaugePainter({required this.value, required this.half, required this.marks, required this.track, required this.fill, required this.mark, required this.rtl});
  final double value;
  final bool half, rtl;
  final List<double> marks;
  final Color track, fill, mark;
  @override
  void paint(Canvas canvas, Size size) {
    final u = size.width / 100, c = Offset(50 * u, 50 * u);
    canvas.save();
    // in RTL the arc fills from the right
    if (rtl) {
      canvas.translate(size.width, 0);
      canvas.scale(-1, 1);
    }
    // clockwise from the bottom, as in Gauge.tsx: 45°→315°, or 90°→270°
    final from = ((half ? 90 : 45) + 90) * math.pi / 180, sweep = (half ? 180 : 270) * math.pi / 180;
    final rect = Rect.fromCircle(center: c, radius: 44 * u);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 9 * u
      ..strokeCap = StrokeCap.round;
    canvas.drawArc(rect, from, sweep, false, p..color = track);
    if (value > 0) canvas.drawArc(rect, from, sweep * value, false, p..color = fill);
    final line = Paint()
      ..color = mark
      ..strokeWidth = 1.5 * u;
    for (final t in marks) {
      final a = from + sweep * t, d = Offset(math.cos(a), math.sin(a));
      canvas.drawLine(c + d * (39 * u), c + d * (49 * u), line);
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_GaugePainter o) => o.value != value || o.half != half || o.track != track || o.fill != fill || o.mark != mark || o.rtl != rtl || o.marks.length != marks.length || [for (var i = 0; i < marks.length; i++) o.marks[i] != marks[i]].contains(true);
}

/// Where the names and numbers of [KashiActivityRings] stand; `hidden` keeps them for screen readers.
enum KashiRingsLegend { side, bottom, hidden }

/// One goal of [KashiActivityRings].
class KashiActivityRing {
  const KashiActivityRing(this.label, {required this.value, this.max = 100, this.color, this.format});
  final String label;
  final num value, max;
  final Color? color;
  final String Function(num value)? format;
}

/// Kashi's activity rings, the same as `.k-rings`: progress of two to four goals at once. The numbers are also
/// text in the legend.
class KashiActivityRings extends StatelessWidget {
  const KashiActivityRings({super.key, required this.rings, this.center, this.legend = KashiRingsLegend.side, this.size, this.label});
  final List<KashiActivityRing> rings;

  /// inside the rings: an icon or a short number
  final Widget? center;
  final KashiRingsLegend legend;

  /// diameter; 160 by default
  final double? size;

  /// name for screen readers
  final String? label;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final palette = [k.chart1, k.chart2, k.chart3, k.chart4];
    final colors = [for (final (i, r) in rings.indexed) r.color ?? palette[i % 4]];
    final px = size ?? KashiComponent.activitySize;
    String text(KashiActivityRing r) {
      final f = r.format ?? (num x) => _number(context, x);
      return s.ofTotal(f(_finite(r.value)), f(_finite(r.max)));
    }

    TextStyle type(FontWeight w, Color c) => TextStyle(fontFamily: m.fontFamily, fontSize: m.fontSizeSm, fontWeight: w, height: KashiLeading.normal, color: c, leadingDistribution: TextLeadingDistribution.even);
    final chart = SizedBox.square(
      dimension: px,
      child: Stack(alignment: Alignment.center, children: [
        for (final (i, r) in rings.indexed)
          Positioned.fill(
            child: TweenAnimationBuilder<double>(
              tween: Tween(end: (_finite(r.value) / (_finite(r.max) == 0 ? 1 : _finite(r.max))).clamp(0.0, 1.0)),
              duration: _slow(context, 2),
              curve: KashiMotion.standard,
              builder: (_, x, __) => CustomPaint(painter: _RingsPainter(x, i, rings.length > 3 ? 8 : 10, colors[i])),
            ),
          ),
        if (center != null)
          IconTheme.merge(
            data: IconThemeData(size: 24, color: k.textPrimary),
            child: DefaultTextStyle.merge(style: TextStyle(fontFamily: m.fontFamily, fontSize: m.fontSizeLg, fontWeight: KashiWeight.bold, height: KashiLeading.tight, color: k.textPrimary), child: center!),
          ),
      ]),
    );
    Widget item(int i) => MergeSemantics(
          child: Row(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            Padding(
              padding: EdgeInsets.only(top: (m.fontSizeSm * KashiLeading.normal - KashiSpace.s2_5) / 2),
              child: Container(width: KashiSpace.s2_5, height: KashiSpace.s2_5, decoration: BoxDecoration(color: colors[i], shape: BoxShape.circle)),
            ),
            const SizedBox(width: KashiSpace.s2),
            Flexible(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                Text(rings[i].label, style: type(KashiWeight.medium, k.textSecondary)),
                Text(text(rings[i]), style: type(KashiWeight.semibold, k.textPrimary)),
              ]),
            ),
          ]),
        );
    final name = label ?? s.progress;
    if (legend == KashiRingsLegend.hidden) {
      return Semantics(container: true, label: name, value: [for (final r in rings) '${r.label}: ${text(r)}'].join(s.listSeparator), child: ExcludeSemantics(child: chart));
    }
    final side = legend == KashiRingsLegend.side;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: name,
      child: side
          ? Row(mainAxisSize: MainAxisSize.min, children: [
              ExcludeSemantics(child: chart),
              const SizedBox(width: KashiSpace.s5),
              Flexible(child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [for (var i = 0; i < rings.length; i++) ...[if (i > 0) const SizedBox(height: KashiSpace.s3), item(i)]])),
            ])
          : Column(mainAxisSize: MainAxisSize.min, children: [
              ExcludeSemantics(child: chart),
              const SizedBox(height: KashiSpace.s4),
              Wrap(spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, alignment: WrapAlignment.center, children: [for (var i = 0; i < rings.length; i++) item(i)]),
            ]),
    );
  }
}

class _RingsPainter extends CustomPainter {
  _RingsPainter(this.value, this.index, this.width, this.color);
  final double value;
  final int index;
  final double width;
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    final u = size.width / 100, c = size.center(Offset.zero), r = (50 - width / 2 - index * (width + 2)) * u;
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = width * u
      ..strokeCap = StrokeCap.round;
    canvas.drawCircle(c, r, p..color = color.withValues(alpha: color.a * 0.18));
    if (value > 0) canvas.drawArc(Rect.fromCircle(center: c, radius: r), -math.pi / 2, value * 2 * math.pi, false, p..color = color);
  }

  @override
  bool shouldRepaint(_RingsPainter o) => o.value != value || o.index != index || o.width != width || o.color != color;
}
