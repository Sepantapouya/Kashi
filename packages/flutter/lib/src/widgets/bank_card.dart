// The bank card in twelve designs, the same as persian-extra.css and bank-card.css. Drawings: card_art.g.dart.
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'card_art.g.dart';
import 'display.dart' show kashiDigits;
import 'fields.dart';
import 'shared.dart';

/// The designs of a [KashiBankCard], all tinted with the bank's own color. [vertical] stands, the others lie.
enum KashiBankCardVariant { tile, aurora, holo, metal, minimal, damavand, shamsa, geometric, banknote, poster, night, vertical }

/// A saved bank card (`.k-bankcard`), drawn like the plastic one. The bank and its color come from the number; the
/// middle digits stay hidden unless [reveal]ed. An [iban] (شبا, with or without `IR`) sits under the number, always in
/// full. The package has no bank logos: pass your own as [logo], which [KashiBankCardVariant.minimal] shows very large.
class KashiBankCard extends StatelessWidget {
  const KashiBankCard({super.key, required this.number, this.iban, this.holder, this.expiry, this.reveal = false, this.onTap, this.color, this.logo, this.variant = KashiBankCardVariant.tile});
  final String number;
  final String? iban, holder, expiry;
  final bool reveal;
  final VoidCallback? onTap;

  /// instead of the bank's color
  final Color? color;
  final Widget? logo;
  final KashiBankCardVariant variant;

  /// `6037991234567890` → `6037 99•• •••• 7890`
  static String mask(String number) {
    final d = onlyDigits(number);
    if (d.length < 16) return d;
    return '${d.substring(0, 4)} ${d.substring(4, 6)}•• •••• ${d.substring(12, 16)}';
  }

  @override
  Widget build(BuildContext context) {
    final m = KashiMetrics.of(context), s = KashiStrings.of(context), d = onlyDigits(number), bank = bankByCard(d), v = variant;
    final known = bankCardColors[bank?.slug], base = color ?? (known == null ? KashiPalette.firoozeh700 : Color(known));
    final rtl = Directionality.of(context) == TextDirection.rtl, stands = v == KashiBankCardVariant.vertical;
    final shown = kashiDigits(context, reveal ? formatCardNumber(d) : mask(d)), sheba = kashiDigits(context, formatIban(iban ?? ''));
    final last = d.length >= 4 ? kashiDigits(context, d.substring(d.length - 4)) : '', title = bank?.name ?? s.bankCard;
    final size = stands ? _standing : _lying, ink = _ink(v, base);

    // 1cqi: a hundredth of the width inside the padding
    final pad = stands ? const EdgeInsets.all(20) : const EdgeInsets.symmetric(horizontal: 22.4, vertical: 20), q = (size.width - pad.horizontal) / 100;
    final engraved = v == KashiBankCardVariant.metal ? const [Shadow(offset: Offset(0, 1), color: Color(0xD9FFFFFF))] : null;
    final flat = switch (v) {
      KashiBankCardVariant.holo || KashiBankCardVariant.minimal || KashiBankCardVariant.banknote || KashiBankCardVariant.night || KashiBankCardVariant.geometric || KashiBankCardVariant.poster => true,
      _ => false,
    };
    final small = math.max(12.0, (stands ? 6.6 : 4.2) * q);
    TextStyle text(double size, FontWeight w, {double height = 1.6, double opacity = 1, double spacing = 0}) =>
        m.text(KashiText.label, color: ink.withValues(alpha: opacity)).copyWith(fontSize: size, fontWeight: w, height: height, letterSpacing: spacing);

    final poster = v == KashiBankCardVariant.poster, minimal = v == KashiBankCardVariant.minimal, note = v == KashiBankCardVariant.banknote;
    final atStart = poster || minimal, hasIban = sheba.isNotEmpty;
    final numberSize = (stands ? 13.5 : poster ? 5.6 : 6.9) * q;
    Widget line(String t, TextStyle style) => FittedBox(fit: BoxFit.scaleDown, child: Text(t, textDirection: TextDirection.ltr, textAlign: TextAlign.center, style: style));
    Widget numbers = Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: atStart ? CrossAxisAlignment.start : CrossAxisAlignment.center, children: [
      line(stands ? shown.replaceAll(' ', '\n') : shown, text(numberSize, FontWeight.w600, height: stands || hasIban ? 1.35 : 1.6, spacing: numberSize * 0.06).copyWith(wordSpacing: numberSize * 0.15, shadows: engraved ?? (flat ? null : const [Shadow(offset: Offset(0, 1), blurRadius: 2, color: Color(0x4D000000))]))),
      if (hasIban) ...[
        if (stands) SizedBox(height: 3 * q),
        line(sheba, text((stands ? 6.7 : 5) * q, FontWeight.w400, height: 1.4, opacity: note ? 1 : 0.9)),
      ],
    ]);
    if (note) numbers = DecoratedBox(decoration: BoxDecoration(color: const Color(0xDBFDF8EA), borderRadius: BorderRadius.circular(1.6 * q)), child: Padding(padding: EdgeInsets.symmetric(horizontal: 2.6 * q, vertical: 0.6 * q), child: numbers));
    final gap = hasIban
        ? (stands ? 4 : 2.4)
        : switch (v) {
            KashiBankCardVariant.aurora || KashiBankCardVariant.holo || KashiBankCardVariant.shamsa || KashiBankCardVariant.night => 3,
            KashiBankCardVariant.minimal => 2,
            KashiBankCardVariant.geometric || KashiBankCardVariant.poster => 1,
            _ => 0,
          };
    final middle = !hasIban && (v == KashiBankCardVariant.tile || v == KashiBankCardVariant.metal || note || stands);

    final chip = switch (v) {
      KashiBankCardVariant.shamsa || KashiBankCardVariant.geometric || KashiBankCardVariant.poster => null,
      _ => CustomPaint(size: Size(12.5 * q * (stands ? 1.36 : 1), 12.5 * q * (stands ? 1.36 : 1) * 0.75), painter: _ChipPainter(silver: v == KashiBankCardVariant.metal)),
    };
    final plate = logo == null || atStart
        ? null
        : Container(width: 28, height: 28, margin: const EdgeInsetsDirectional.only(end: KashiSpace.s2), padding: const EdgeInsets.all(2), decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(m.radiusMd)), child: FittedBox(child: logo));
    Widget name = Text(title, maxLines: 1, overflow: TextOverflow.ellipsis, style: text(poster ? 12.5 * q : small, poster ? FontWeight.w700 : FontWeight.w600, height: poster ? 1.25 : 1.6).copyWith(shadows: engraved));
    if (plate != null) name = Row(mainAxisSize: MainAxisSize.min, children: [plate, Flexible(child: name)]);
    if (v == KashiBankCardVariant.geometric) {
      name = DecoratedBox(
        decoration: const ShapeDecoration(color: Colors.white, shape: StadiumBorder()),
        child: Padding(padding: EdgeInsets.symmetric(horizontal: 3 * q, vertical: 1.2 * q), child: DefaultTextStyle.merge(child: Row(mainAxisSize: MainAxisSize.min, children: [if (plate != null) plate, Flexible(child: Text(title, maxLines: 1, overflow: TextOverflow.ellipsis, style: text(small, FontWeight.w600).copyWith(color: const Color(0xFF1B1B1F))))]))),
      );
    }
    final top = minimal
        ? Column(crossAxisAlignment: CrossAxisAlignment.start, children: [SizedBox(width: 58 * q, child: name), const SizedBox(height: KashiSpace.s2), if (chip != null) chip])
        : Row(children: [Expanded(child: Align(alignment: AlignmentDirectional.centerStart, child: poster ? SizedBox(width: 72 * q, child: name) : name)), if (chip != null) ...[const SizedBox(width: KashiSpace.s2), chip]]);

    final card = AspectRatio(
      aspectRatio: size.aspectRatio,
      child: FittedBox(
        child: MediaQuery.withNoTextScaling(
          child: SizedBox.fromSize(
            size: size,
            child: DecoratedBox(
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(_radius(m)), boxShadow: [BoxShadow(offset: const Offset(0, 18), blurRadius: 36, spreadRadius: -14, color: Color.lerp(base, Colors.black, 0.3)!)]),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(_radius(m)),
                child: CustomPaint(
                  painter: _CardPainter(v, base, rtl, _radius(m), raised: hasIban),
                  child: Stack(children: [
                    if (logo != null && minimal) PositionedDirectional(top: -9 * q, end: -9 * q, width: (hasIban ? 44 : 50) * q, height: (hasIban ? 44 : 50) * q, child: FittedBox(child: logo)),
                    if (logo != null && poster)
                      PositionedDirectional(
                          top: 6.5 * q, end: 6.5 * q, width: 13 * q, height: 13 * q, child: DecoratedBox(decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(m.radiusMd)), child: Padding(padding: EdgeInsets.all(1.2 * q), child: FittedBox(child: logo)))),
                    Positioned.fill(
                      child: Padding(
                        padding: pad,
                        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                          top,
                          Expanded(
                            child: Padding(
                              padding: EdgeInsets.only(bottom: gap * q),
                              child: Align(alignment: middle ? Alignment.center : (atStart ? AlignmentDirectional.bottomStart : AlignmentDirectional.bottomCenter), child: FittedBox(fit: BoxFit.scaleDown, child: numbers)),
                            ),
                          ),
                          ConstrainedBox(
                            constraints: const BoxConstraints(minHeight: 24),
                            child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                              Expanded(child: Text(holder ?? '', maxLines: 1, overflow: TextOverflow.ellipsis, style: text(small, FontWeight.w500).copyWith(shadows: engraved))),
                              if (expiry != null)
                                ConstrainedBox(
                                  constraints: BoxConstraints(maxWidth: 50 * q),
                                  child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.end, children: [
                                    Text(s.expiry, style: text(11.2, FontWeight.w400, height: 1.3, opacity: 0.92)),
                                    Text(kashiDigits(context, expiry!), textDirection: TextDirection.ltr, maxLines: 1, overflow: TextOverflow.ellipsis, style: text(small, FontWeight.w400, height: 1.3)),
                                  ]),
                                ),
                            ]),
                          ),
                        ]),
                      ),
                    ),
                  ]),
                ),
              ),
            ),
          ),
        ),
      ),
    );
    // as on the web, a standing card is as high as the lying one is wide, not as wide as its parent
    final sized = stands ? Center(heightFactor: 1, child: ConstrainedBox(constraints: BoxConstraints(maxWidth: size.width), child: card)) : card;
    final spoken = [title, if (last.isNotEmpty) last, if (hasIban) '${s.iban} $sheba', if (holder != null) holder!].join(s.listSeparator);
    if (onTap == null) return Semantics(image: true, label: spoken, child: ExcludeSemantics(child: sized));
    return KashiPressable(
      onTap: onTap,
      semantics: (c) => Semantics(button: true, label: spoken, onTap: onTap, child: ExcludeSemantics(child: c)),
      builder: (context, _, focus, down) => AnimatedScale(scale: down ? 0.98 : 1, duration: KashiMotion.fast, child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusXl), boxShadow: focus ? kashiRing(context.kashi.ringBrand, m) : null), child: sized)),
    );
  }
}

const _lying = Size(336, 336 * 54 / 85.6), _standing = Size(336 * 0.631, 336 * 0.631 * 85.6 / 54);
double _radius(KashiMetrics m) => m.radiusXl * 1.1;

// ---- color: color-mix(in oklab, …) and the lightness cap of `--_v`, as the browser computes them

double _lin(double c) => c <= 0.04045 ? c / 12.92 : math.pow((c + 0.055) / 1.055, 2.4).toDouble();
double _gam(double c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * math.pow(c, 1 / 2.4) - 0.055).clamp(0, 1).toDouble();
double _cbrt(double v) => math.pow(v, 1 / 3).toDouble();
(double, double, double) _lab(Color c) {
  final r = _lin(c.r), g = _lin(c.g), b = _lin(c.b);
  final l = _cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = _cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = _cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return (0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s);
}

Color _fromLab(double L, double a, double b) {
  double cube(double v) => v * v * v;
  final l = cube(L + 0.3963377774 * a + 0.2158037573 * b), m = cube(L - 0.1055613458 * a - 0.0638541728 * b), s = cube(L - 0.0894841775 * a - 1.291485548 * b);
  return Color.from(alpha: 1, red: _gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), green: _gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), blue: _gam(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s));
}

Color _mix(Color x, double p, Color y) {
  final (l1, a1, b1) = _lab(x);
  final (l2, a2, b2) = _lab(y);
  return _fromLab(l1 * p + l2 * (1 - p), a1 * p + a2 * (1 - p), b1 * p + b2 * (1 - p));
}

/// `--_v`: the bank's color, dark enough for white text
Color _deep(Color c) {
  final (l, a, b) = _lab(c);
  return _fromLab(math.min(l, 0.435), a, b);
}

const _black = Color(0xFF000000), _white = Color(0xFFFFFFFF);

Color _ink(KashiBankCardVariant v, Color c) => switch (v) {
      KashiBankCardVariant.holo => const Color(0xFF1D1B2E),
      KashiBankCardVariant.metal => const Color(0xFF24272C),
      KashiBankCardVariant.minimal => _mix(c, 0.6, _black),
      KashiBankCardVariant.shamsa => const Color(0xFFF6E2AE),
      KashiBankCardVariant.banknote => _mix(c, 0.52, _black),
      KashiBankCardVariant.poster => const Color(0xFFFFF8EA),
      _ => _white,
    };

// ---- drawing

final _paths = <String, Path>{};

/// `M`, `L`, `C` and `Z` with absolute numbers, which is all that card_art.g.dart has
Path _path(String d) => _paths[d] ??= () {
      final p = Path();
      for (final m in RegExp(r'([MLCZ])([^MLCZ]*)').allMatches(d)) {
        final n = [for (final v in m[2]!.split(' ')) if (v.isNotEmpty) double.parse(v)];
        switch (m[1]) {
          case 'M':
            p.moveTo(n[0], n[1]);
          case 'L':
            p.lineTo(n[0], n[1]);
          case 'C':
            p.cubicTo(n[0], n[1], n[2], n[3], n[4], n[5]);
          default:
            p.close();
        }
      }
      return p;
    }();

/// CSS `linear-gradient(<deg>, …)` over [box]
Shader _linear(Rect box, double deg, List<(double, Color)> stops) {
  final r = deg * math.pi / 180, half = (box.width * math.sin(r).abs() + box.height * math.cos(r).abs()) / 2, o = Offset(math.sin(r), -math.cos(r)) * half;
  return ui.Gradient.linear(box.center - o, box.center + o, [for (final s in stops) s.$2], [for (final s in stops) s.$1]);
}

/// CSS `radial-gradient(<rx> <ry> at <x> <y>, …)`, all in parts of [size]
Shader _radial(Size size, double rx, double ry, double x, double y, Color from, Color to) => ui.Gradient.radial(Offset.zero, 1, [from, to], const [0, 1], TileMode.clamp,
    Float64List.fromList([rx * size.width, 0, 0, 0, 0, ry * size.height, 0, 0, 0, 0, 1, 0, x * size.width, y * size.height, 0, 1]));

class _CardPainter extends CustomPainter {
  const _CardPainter(this.variant, this.color, this.rtl, this.radius, {this.raised = false});
  final KashiBankCardVariant variant;
  final Color color;
  final bool rtl;
  final double radius;

  /// the number is higher, above an IBAN: the mountain makes room for it
  final bool raised;

  @override
  void paint(Canvas canvas, Size size) {
    final box = Offset.zero & size, c = color, q = (size.width - 44.8) / 100, layers = cardArt[variant.name] ?? const <CardLayer>[];
    void wash(Shader shader) => canvas.drawRect(box, Paint()..shader = shader);
    void fill(Color color) => canvas.drawRect(box, Paint()..color = color);
    void frame(double inset, double r, Color color, {double? bottom, double dy = 0}) => canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTRB(inset + 0.5, inset + 0.5 + dy, size.width - inset - 0.5, size.height - (bottom ?? inset) - 0.5 + dy), Radius.circular(r)),
        Paint()
          ..style = PaintingStyle.stroke
          ..color = color);

    void draw(CardLayer l, {Color? only}) {
      final (dx, dy) = l.repeat ?? (double.infinity, double.infinity);
      for (final s in l.shapes) {
        final path = _path(s.d);
        for (var y = 0.0; y < size.height; y += dy) {
          for (var x = 0.0; x < size.width; x += dx) {
            canvas.save();
            canvas.translate(x, y);
            if (s.fill != null) canvas.drawPath(path, Paint()..color = only?.withValues(alpha: only.a * Color(s.fill!).a) ?? Color(s.fill!));
            if (s.stroke != null) {
              canvas.drawPath(
                  path,
                  Paint()
                    ..style = PaintingStyle.stroke
                    ..strokeWidth = s.width
                    ..color = only?.withValues(alpha: only.a * Color(s.stroke!).a) ?? Color(s.stroke!));
            }
            canvas.restore();
          }
        }
      }
    }

    // the drawing as a mask over [shader] (srcIn), or a mask over the drawing (dstIn)
    void masked(CardLayer l, Shader shader, BlendMode mode, {double opacity = 1}) {
      canvas.saveLayer(box, Paint()..color = _black.withValues(alpha: opacity));
      draw(l);
      canvas.drawRect(
          box,
          Paint()
            ..shader = shader
            ..blendMode = mode);
      canvas.restore();
    }

    switch (variant) {
      case KashiBankCardVariant.tile:
        final v = _deep(c);
        wash(_linear(box, 150, [(0.42, v), (1, _mix(v, 0.58, _black))]));
        for (final l in layers) {
          masked(l, _linear(box, 180, [for (final (at, a) in l.fade!) (at, _black.withValues(alpha: a))]), BlendMode.dstIn);
        }
      case KashiBankCardVariant.aurora:
        fill(_mix(c, 0.7, _black));
        void glow(double rx, double ry, double x, double y, double p, int hue) {
          final g = _mix(c, p, Color(hue));
          wash(_radial(size, rx, ry, x, y, g, g.withValues(alpha: 0)));
        }
        glow(0.7, 0.9, 1, 1, 0.35, 0xFF06B6D4);
        glow(0.6, 0.8, 0.55, 0.48, 0.3, 0xFFD946EF);
        glow(0.6, 0.75, 0.12, 0.08, 0.4, 0xFFF4694A);
        wash(_linear(box, 0, const [(0, Color(0x8C000000)), (0.6, Color(0x1A000000)), (1, Color(0x4D000000))]));
      case KashiBankCardVariant.holo:
        // conic-gradient(from 210deg at 70% 20%, …); a sweep starts at the right, CSS at the top
        final m = Matrix4.translationValues(size.width * 0.7, size.height * 0.2, 0)..rotateZ((210 - 90) * math.pi / 180);
        wash(ui.Gradient.sweep(Offset.zero, const [Color(0xFFFFD6E8), Color(0xFFD9D4FF), Color(0xFFBFE9FF), Color(0xFFC9FFE9), Color(0xFFFFF6C9), Color(0xFFFFD9C4), Color(0xFFFFD6E8)], [for (var i = 0; i < 7; i++) i / 6], TileMode.clamp, 0, math.pi * 2, m.storage));
        const none = Color(0x00FFFFFF);
        wash(_linear(box, 115, const [(0.3, none), (0.42, Color(0xBFFFFFFF)), (0.52, none), (0.62, none), (0.7, Color(0x8CFFFFFF)), (0.8, none)]));
        wash(_linear(box, 120, [(0, c.withValues(alpha: 0.34)), (0.45, c.withValues(alpha: 0))]));
      case KashiBankCardVariant.metal:
        wash(_linear(box, 105, const [(0, Color(0xFFC3C7CD)), (0.22, Color(0xFFEEF0F2)), (0.4, Color(0xFFC9CDD3)), (0.58, Color(0xFFF6F7F8)), (0.78, Color(0xFFBFC4CB)), (1, Color(0xFFDFE2E6))]));
        for (var x = 0.0; x < size.width; x += 5) {
          canvas.drawRect(Rect.fromLTWH(x, 0, 1, size.height), Paint()..color = const Color(0x21FFFFFF));
          canvas.drawRect(Rect.fromLTWH(x + 2, 0, 1, size.height), Paint()..color = const Color(0x0B000000));
        }
        canvas.drawRect(Rect.fromLTRB(0, size.height - 2.4 * q, size.width, size.height), Paint()..color = c);
        frame(2.2 * q, 3 * q, const Color(0xCCFFFFFF), bottom: 4.4 * q, dy: 1);
        frame(2.2 * q, 3 * q, const Color(0x29000000), bottom: 4.4 * q);
      case KashiBankCardVariant.minimal:
        wash(_linear(box, 160, [(0.4, _white), (1, Color.lerp(_white, c, 0.09)!)]));
      case KashiBankCardVariant.damavand:
        wash(_linear(box, 180, [(0, _mix(c, 0.72, _black)), (0.38, c), (0.72, _mix(c, 0.45, const Color(0xFFF2A566)))]));
        canvas.save();
        if (!rtl) {
          canvas.translate(size.width, 0);
          canvas.scale(-1, 1);
        }
        if (raised) {
          canvas.translate(-0.05 * size.width, -0.1 * size.height);
          canvas.scale(1.1);
        }
        draw(layers.first);
        canvas.restore();
      case KashiBankCardVariant.shamsa:
        wash(_radial(size, 0.9, 1.2, 1, 0, _mix(c, 0.6, const Color(0xFF0A1024)), _mix(c, 0.22, const Color(0xFF070B18))));
        canvas.save();
        if (!rtl) {
          canvas.translate(size.width, 0);
          canvas.scale(-1, 1);
        }
        masked(layers.first, _linear(Rect.fromLTWH(-30 * q, -36 * q, 78 * q, 78 * q), 135, const [(0, Color(0xFFFFF0BD)), (0.45, Color(0xFFD9A441)), (0.7, Color(0xFFF8DD92)), (1, Color(0xFFB67F26))]), BlendMode.srcIn);
        canvas.restore();
        frame(2.4 * q, 3.4 * q, const Color(0x8CE9BE62));
      case KashiBankCardVariant.geometric:
        fill(_deep(c));
        draw(layers.first);
      case KashiBankCardVariant.banknote:
        wash(_linear(box, 120, [(0, Color.lerp(const Color(0xFFFDF8EA), c, 0.16)!), (0.5, const Color(0xFFFDF8EA)), (1, Color.lerp(const Color(0xFFF7ECD0), c, 0.22)!)]));
        for (final l in layers) {
          draw(l, only: c.withValues(alpha: 0.5));
        }
        frame(2.4 * q, 2.6 * q, c.withValues(alpha: 0.6));
        frame(2.4 * q + 2, 2.6 * q - 2, c.withValues(alpha: 0.6));
      case KashiBankCardVariant.poster:
        final v = _deep(c), dark = _mix(v, 0.74, _black);
        wash(_linear(box, 118, [(0, v), (0.62, v), (0.622, dark), (1, dark)]));
      case KashiBankCardVariant.night:
        final glow = _mix(c, 0.55, _white);
        wash(_radial(size, 0.8, 0.9, 0.2, 0.3, _mix(c, 0.38, const Color(0xFF08090C)), const Color(0xFF08090C)));
        masked(layers.first, _linear(box, 100, [(0, glow), (0.5, _mix(c, 0.8, _white)), (1, c.withValues(alpha: 0.3))]), BlendMode.srcIn, opacity: 0.75);
        frame(0, radius, glow.withValues(alpha: 0.45));
      case KashiBankCardVariant.vertical:
        final v = _deep(c);
        wash(_linear(box, 200, [(0.35, v), (1, _mix(v, 0.5, _black))]));
        draw(layers.first);
    }
  }

  @override
  bool shouldRepaint(_CardPainter old) => old.variant != variant || old.color != color || old.rtl != rtl || old.radius != radius || old.raised != raised;
}

/// `.k-bankcard__chip`: 40 × 30, scaled to its size
class _ChipPainter extends CustomPainter {
  const _ChipPainter({required this.silver});
  final bool silver;
  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 40);
    const box = Rect.fromLTWH(0, 0, 40, 30);
    canvas.clipRRect(RRect.fromRectAndRadius(box, const Radius.circular(6.4)));
    canvas.drawRect(
        box,
        Paint()
          ..shader = _linear(box, 135, silver ? const [(0, Color(0xFFFAFAFA)), (0.55, Color(0xFFA9AFB7)), (1, Color(0xFFE4E7EA))] : const [(0, Color(0xFFFBE7AE)), (0.5, Color(0xFFD9A545)), (1, Color(0xFFF5D88B))]));
    canvas.drawPath(
        _path(cardChip),
        Paint()
          ..style = PaintingStyle.stroke
          ..color = const Color(0x80462D05));
  }

  @override
  bool shouldRepaint(_ChipPainter old) => old.silver != silver;
}
