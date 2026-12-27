// Shops and payments: price, rating, product and plan cards, quotes, statistics, swatches, countdown, bank card,
// receipt and the date tile — the same parts as shop.css, stat-card.css and persian-extra.css.
import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'display.dart' show KashiAvatar, kashiDigits;
import 'fields.dart';
import 'flow.dart' show KashiCopyButton;
import 'shared.dart';
import 'surfaces.dart';

/// An amount with its unit small beside it, and the old price struck through (`.k-money`). Reads as one text.
class KashiPrice extends StatelessWidget {
  const KashiPrice(this.amount, {super.key, this.oldAmount, this.rial = false, this.size, this.color, this.showOff = false});
  final num amount;

  /// shown only when it is higher than [amount]
  final num? oldAmount;
  final bool rial, showOff;
  final double? size;
  final Color? color;

  /// The discount in whole percent, rounded down so it never promises more than it is; null without one.
  static int? percentOff(num amount, num? old) {
    if (old == null || !old.isFinite || !amount.isFinite || old <= amount || old <= 0) return null;
    final p = ((old - amount) / old * 100).floor();
    return p < 1 ? null : math.min(100, p);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), fa = !s.en, off = percentOff(amount, oldAmount);
    String n(num v) => formatNumber(v, persianDigits: fa);
    if (!amount.isFinite) return const SizedBox.shrink();
    final unit = rial ? s.rial : s.toman;
    return Semantics(
      label: [if (off != null) s.wasPrice('${n(oldAmount!)} $unit'), '${n(amount)} $unit'].join(s.listSeparator),
      child: ExcludeSemantics(
        child: Wrap(spacing: KashiSpace.s2, crossAxisAlignment: WrapCrossAlignment.center, children: [
          if (off != null) Text(n(oldAmount!), style: m.text(KashiText.caption, color: k.textTertiary).copyWith(decoration: TextDecoration.lineThrough, decorationColor: k.textTertiary)),
          Text.rich(TextSpan(children: [
            TextSpan(text: n(amount), style: m.text(KashiText.title, color: color ?? k.textPrimary).copyWith(fontWeight: KashiWeight.bold, fontSize: size)),
            TextSpan(text: ' $unit', style: m.text(KashiText.caption, color: k.textTertiary)),
          ])),
          if (off != null && showOff) _Off(off),
        ]),
      ),
    );
  }
}

class _Off extends StatelessWidget {
  const _Off(this.percent);
  final int percent;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2, vertical: 3),
      decoration: BoxDecoration(color: k.bgError, borderRadius: BorderRadius.circular(m.radiusFull)),
      child: Text(s.percent(kashiDigits(context, percent)), semanticsLabel: s.off(s.percent(kashiDigits(context, percent))), style: m.text(KashiText.caption, color: k.textOnError).copyWith(fontWeight: KashiWeight.bold)),
    );
  }
}

// ─── rating ─────────────────────────────────────────────────────────────────────────────────────────────────

/// Stars or hearts. With [onChanged] it can be set by touch and by the arrow keys; without it it only shows,
/// halves too.
class KashiRating extends StatelessWidget {
  const KashiRating({super.key, required this.value, this.onChanged, this.max = 5, this.size = 24, this.heart = false, this.clearable = false, this.showValue = false, this.label});
  final double value;
  final ValueChanged<int>? onChanged;
  final int max;
  final double size;
  final bool heart;

  /// a second tap on the same star takes it back
  final bool clearable;
  final bool showValue;
  final String? label;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), n = max < 1 ? 1 : max;
    final v = value.isFinite ? value.clamp(0, n).toDouble() : 0.0, on = heart ? k.textError : KashiPalette.zafaran400, rtl = Directionality.of(context) == TextDirection.rtl;
    void set(int i) {
      final next = i.clamp(clearable ? 0 : 1, n);
      if (next != v) onChanged?.call(next);
    }

    final shown = kashiDigits(context, (v * 10).round() / 10);
    Widget row = Row(mainAxisSize: MainAxisSize.min, children: [
      for (var i = 1; i <= n; i++)
        Padding(
          padding: EdgeInsetsDirectional.only(end: i < n ? 2 : 0),
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: onChanged == null ? null : () => set(clearable && v == i ? 0 : i),
            child: CustomPaint(size: Size.square(size), painter: _RatePainter((v - i + 1).clamp(0.0, 1.0), on, k.borderPrimary, heart, rtl)),
          ),
        ),
      if (showValue) ...[const SizedBox(width: KashiSpace.s2), Text(shown, style: m.text(KashiText.label, color: k.textSecondary).copyWith(fontWeight: KashiWeight.semibold))],
    ]);
    final text = s.ofTotal(shown, kashiDigits(context, n));
    if (onChanged == null) return Semantics(label: label ?? s.rating, value: text, child: ExcludeSemantics(child: row));
    final at = v.round();
    return Semantics(
      slider: true,
      label: label ?? s.rating,
      value: text,
      increasedValue: s.ofTotal(kashiDigits(context, math.min(n, at + 1)), kashiDigits(context, n)),
      decreasedValue: s.ofTotal(kashiDigits(context, math.max(clearable ? 0 : 1, at - 1)), kashiDigits(context, n)),
      onIncrease: () => set(at + 1),
      onDecrease: () => set(at - 1),
      child: ExcludeSemantics(
        child: _KeyRing(
          onKey: (key) {
            final step = key == LogicalKeyboardKey.arrowUp || key == (rtl ? LogicalKeyboardKey.arrowLeft : LogicalKeyboardKey.arrowRight) ? 1 : key == LogicalKeyboardKey.arrowDown || key == (rtl ? LogicalKeyboardKey.arrowRight : LogicalKeyboardKey.arrowLeft) ? -1 : 0;
            if (step == 0) return false;
            set(at + step);
            return true;
          },
          child: row,
        ),
      ),
    );
  }
}

class _KeyRing extends StatefulWidget {
  const _KeyRing({required this.child, required this.onKey});
  final Widget child;
  final bool Function(LogicalKeyboardKey key) onKey;
  @override
  State<_KeyRing> createState() => _KeyRingState();
}

class _KeyRingState extends State<_KeyRing> {
  bool _on = false;
  @override
  Widget build(BuildContext context) {
    final m = KashiMetrics.of(context);
    return Focus(
      onFocusChange: (f) => setState(() => _on = f),
      onKeyEvent: (_, e) => e is! KeyUpEvent && widget.onKey(e.logicalKey) ? KeyEventResult.handled : KeyEventResult.ignored,
      child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusSm), boxShadow: _on ? kashiRing(context.kashi.ringBrand, m) : null), child: widget.child),
    );
  }
}

class _RatePainter extends CustomPainter {
  _RatePainter(this.part, this.on, this.off, this.heart, this.rtl);
  final double part;
  final Color on, off;
  final bool heart, rtl;
  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20, path = Path();
    if (heart) {
      path
        ..moveTo(10 * s, 17 * s)
        ..cubicTo(4 * s, 12.8 * s, 2 * s, 10 * s, 2 * s, 7.2 * s)
        ..cubicTo(2 * s, 2.8 * s, 7.6 * s, 1.6 * s, 10 * s, 5.4 * s)
        ..cubicTo(12.4 * s, 1.6 * s, 18 * s, 2.8 * s, 18 * s, 7.2 * s)
        ..cubicTo(18 * s, 10 * s, 16 * s, 12.8 * s, 10 * s, 17 * s)
        ..close();
    } else {
      path.addPolygon([
        for (var i = 0; i < 10; i++)
          Offset(10 * s + math.sin(i * math.pi / 5) * (i.isEven ? 8.4 : 3.7) * s, 10.6 * s - math.cos(i * math.pi / 5) * (i.isEven ? 8.4 : 3.7) * s),
      ], true);
    }
    Paint p(Color c) => Paint()..color = c;
    Paint edge(Color c) => p(c)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2 * s
      ..strokeJoin = StrokeJoin.round;
    void draw(Color c) => canvas
      ..drawPath(path, p(c))
      ..drawPath(path, edge(c));
    draw(off);
    if (part <= 0) return;
    canvas.save();
    // a half star fills from the start of the line
    canvas.clipRect(Rect.fromLTWH(rtl ? size.width * (1 - part) : 0, 0, size.width * part, size.height));
    draw(on);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_RatePainter old) => old.part != part || old.on != on || old.off != off || old.heart != heart || old.rtl != rtl;
}

// ─── product, plan, quote ───────────────────────────────────────────────────────────────────────────────────

/// One product (`.k-product`). The whole card opens it; the heart and the cart button work on their own.
class KashiProductCard extends StatefulWidget {
  const KashiProductCard({super.key, required this.title, this.subtitle, this.image, required this.price, this.oldPrice, this.rial = false, this.badge, this.rating, this.reviews, this.stock, this.horizontal = false, this.onTap, this.onAdd, this.favorite, this.onFavorite, this.imageRatio = 4 / 3});
  final String title;
  final String? subtitle, badge;
  final Widget? image;

  /// null: "contact us"
  final num? price;
  final num? oldPrice;
  final bool rial, horizontal;
  final double? rating;
  final int? reviews;

  /// 0 is sold out; up to 5 shows "only N left"
  final int? stock;
  final VoidCallback? onTap;

  /// waits for a Future; when it throws, says it did not work
  final FutureOr<void> Function()? onAdd;
  final bool? favorite;
  final ValueChanged<bool>? onFavorite;
  final double imageRatio;
  @override
  State<KashiProductCard> createState() => _KashiProductCardState();
}

class _KashiProductCardState extends State<KashiProductCard> {
  bool _busy = false, _failed = false;
  Future<void> _add() async {
    setState(() {
      _busy = true;
      _failed = false;
    });
    try {
      await widget.onAdd!();
    } catch (_) {
      _failed = true;
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), w = widget;
    final out = w.stock != null && w.stock! <= 0, off = w.price == null || out ? null : KashiPrice.percentOff(w.price!, w.oldPrice);
    final small = m.text(KashiText.caption, color: k.textTertiary).copyWith(fontWeight: KashiWeight.regular);
    final media = Stack(fit: StackFit.expand, children: [
      ColoredBox(color: k.bgSecondary, child: Opacity(opacity: out ? 0.5 : 1, child: w.image ?? Center(child: Icon(Icons.image_outlined, size: 32, color: k.textQuaternary)))),
      PositionedDirectional(
        top: KashiSpace.s2,
        start: KashiSpace.s2,
        child: Row(children: [
          if (off != null) _Off(off),
          if (w.badge != null) Container(margin: EdgeInsetsDirectional.only(start: off == null ? 0 : KashiSpace.s1), padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2, vertical: 3), decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusFull)), child: Text(w.badge!, style: m.text(KashiText.caption, color: k.textPrimary))),
        ]),
      ),
    ]);
    final heart = w.onFavorite == null
        ? null
        : KashiPressable(
            onTap: () => w.onFavorite!(!(w.favorite ?? false)),
            semantics: (c) => Semantics(button: true, toggled: w.favorite ?? false, label: '${s.favorite}${s.listSeparator}${w.title}', onTap: () => w.onFavorite!(!(w.favorite ?? false)), child: ExcludeSemantics(child: c)),
            builder: (_, hover, focus, down) => AnimatedScale(
              scale: down ? 0.88 : 1,
              duration: KashiMotion.fast,
              child: Container(width: 36, height: 36, padding: const EdgeInsets.all(9), decoration: BoxDecoration(color: k.bgElevated.withValues(alpha: 0.9), shape: BoxShape.circle, boxShadow: focus ? kashiRing(k.ringBrand, m) : null), child: CustomPaint(painter: _RatePainter((w.favorite ?? false) ? 1 : 0, k.textError, hover ? k.textError.withValues(alpha: 0.5) : k.textQuaternary, true, false))),
            ),
          );
    final body = Padding(
      padding: EdgeInsets.all(w.horizontal ? KashiSpace.s3 : KashiSpace.s4),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        Text(w.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: m.text(KashiText.label, color: k.textPrimary).copyWith(fontWeight: KashiWeight.semibold, height: 1.8)),
        if (w.subtitle != null) Text(w.subtitle!, style: small),
        if (w.rating != null)
          Padding(
            padding: const EdgeInsets.only(top: KashiSpace.s1),
            child: MergeSemantics(child: Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: KashiSpace.s1, children: [KashiRating(value: 1, max: 1, size: 14, label: s.rating), Text(kashiDigits(context, w.rating!.isFinite ? (w.rating! * 10).round() / 10 : 0), style: m.text(KashiText.caption, color: k.textPrimary)), if (w.reviews != null) Text('(${kashiDigits(context, w.reviews!)})', style: small)])),
          ),
        const SizedBox(height: KashiSpace.s2),
        if (out) Text(s.soldOut, style: m.text(KashiText.label, color: k.textTertiary)) else if (w.price == null) Text(s.contactUs, style: m.text(KashiText.label, color: k.textPrimary).copyWith(fontWeight: KashiWeight.bold)) else KashiPrice(w.price!, oldAmount: w.oldPrice, rial: w.rial),
        if (!out && w.stock != null && w.stock! <= 5) Text(s.onlyLeft(kashiDigits(context, w.stock!)), style: m.text(KashiText.caption, color: k.textWarning)),
        if (w.onAdd != null && !out && w.price != null) Padding(padding: const EdgeInsets.only(top: KashiSpace.s3), child: KashiButton(onPressed: _busy ? null : _add, label: _busy ? s.loading : s.addToCart, expand: true, size: KashiButtonSize.sm)),
        if (_failed) Semantics(liveRegion: true, child: Text(s.actionFailed, style: m.text(KashiText.hint, color: k.textError))),
      ]),
    );
    Widget card(bool hover, bool focus) => AnimatedContainer(
          duration: KashiMotion.normal,
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusXl), border: Border.all(color: hover ? k.borderPrimary : k.borderSecondary), boxShadow: focus ? kashiRing(k.ringBrand, m) : hover ? KashiShadows.of(context).md : null),
          child: w.horizontal
              ? Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Padding(padding: const EdgeInsetsDirectional.only(start: KashiSpace.s3, top: KashiSpace.s3, bottom: KashiSpace.s3), child: ClipRRect(borderRadius: BorderRadius.circular(m.radiusLg), child: SizedBox.square(dimension: 104, child: media))),
                  Expanded(child: body),
                ])
              : Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [AspectRatio(aspectRatio: w.imageRatio.isFinite && w.imageRatio > 0 ? w.imageRatio : 1, child: media), body]),
        );
    return Stack(children: [
      w.onTap == null ? card(false, false) : KashiPressable(onTap: w.onTap, semantics: (c) => Semantics(container: true, button: true, onTap: w.onTap, child: c), builder: (_, hover, focus, __) => card(hover, focus)),
      if (heart != null) PositionedDirectional(top: KashiSpace.s2, end: KashiSpace.s2, child: heart),
    ]);
  }
}

class KashiPlanFeature {
  const KashiPlanFeature(this.label, {this.included = true});
  final String label;
  final bool included;
}

/// A plan to buy (`.k-pricing`): 0 is "free", null "contact us".
class KashiPricingCard extends StatelessWidget {
  const KashiPricingCard({super.key, required this.name, this.description, required this.price, this.oldPrice, this.period, this.note, this.rial = false, this.features = const [], this.featured = false, this.badge, this.current = false, this.onSelect, this.actionLabel});
  final String name;
  final String? description, period, note, badge, actionLabel;
  final num? price, oldPrice;
  final bool rial, featured, current;
  final List<KashiPlanFeature> features;
  final VoidCallback? onSelect;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), tag = badge ?? (featured ? s.recommended : null);
    final big = m.text(KashiText.heading, color: k.textPrimary).copyWith(fontSize: m.fontSizeXl2);
    const gap = SizedBox(height: KashiSpace.s5);
    return Container(
      padding: EdgeInsets.all(m.componentPricingPadding),
      decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusXl), border: Border.all(color: featured ? k.borderBrand : k.borderSecondary, width: featured ? 2 : 1), boxShadow: featured ? KashiShadows.of(context).md : null),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        Row(children: [
          Expanded(child: Semantics(header: true, child: Text(name, style: m.text(KashiText.title, color: k.textPrimary).copyWith(fontWeight: KashiWeight.bold)))),
          if (tag != null) Container(padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2_5, vertical: 2), decoration: BoxDecoration(color: k.bgBrandSubtle, borderRadius: BorderRadius.circular(m.radiusFull)), child: Text(tag, style: m.text(KashiText.caption, color: k.textBrand))),
        ]),
        if (description != null) Text(description!, style: m.text(KashiText.bodySm, color: k.textTertiary)),
        gap,
        Wrap(spacing: KashiSpace.s2, crossAxisAlignment: WrapCrossAlignment.center, children: [
          if (price == null) Text(s.contactUs, style: big) else if (price == 0) Text(s.free, style: big) else KashiPrice(price!, oldAmount: oldPrice, rial: rial, size: m.fontSizeXl2, showOff: true),
          if (period != null && price != null) Text(period!, style: m.text(KashiText.caption, color: k.textTertiary)),
        ]),
        if (note != null) Text(note!, style: m.text(KashiText.caption, color: k.textTertiary)),
        gap,
        KashiButton(onPressed: current ? null : onSelect, label: current ? s.currentPlan : actionLabel ?? s.choosePlan, expand: true, variant: featured ? KashiButtonVariant.primary : KashiButtonVariant.secondary),
        if (features.isNotEmpty) gap,
        for (final (i, f) in features.indexed)
          Padding(
            padding: EdgeInsets.only(top: i == 0 ? 0 : KashiSpace.s2_5),
            child: Semantics(
              label: f.included ? f.label : '${f.label}${s.listSeparator}${s.notIncluded}',
              child: ExcludeSemantics(
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Padding(padding: const EdgeInsets.only(top: 2), child: KashiGlyph(f.included ? GlyphShape.check : GlyphShape.minus, size: 18, color: f.included ? k.textBrand : k.textTertiary)),
                  const SizedBox(width: KashiSpace.s2),
                  Expanded(child: Text(f.label, style: m.text(KashiText.bodySm, color: f.included ? k.textSecondary : k.textTertiary))),
                ]),
              ),
            ),
          ),
      ]),
    );
  }
}

/// What a customer said (`.k-testimonial`).
class KashiTestimonial extends StatelessWidget {
  const KashiTestimonial(this.text, {super.key, required this.name, this.role, this.rating, this.image, this.plain = false});
  final String text, name;
  final String? role;
  final double? rating;
  final ImageProvider? image;
  final bool plain;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final body = Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      if (rating != null) Padding(padding: const EdgeInsets.only(bottom: KashiSpace.s3), child: KashiRating(value: rating!, size: 18)),
      Text(text, style: m.text(KashiText.body, color: k.textPrimary).copyWith(height: 2)),
      const SizedBox(height: KashiSpace.s4),
      Row(children: [
        KashiAvatar(name: name, image: image),
        const SizedBox(width: KashiSpace.s3),
        Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(name, style: m.text(KashiText.label, color: k.textPrimary).copyWith(fontWeight: KashiWeight.semibold)), if (role != null) Text(role!, style: m.text(KashiText.caption, color: k.textTertiary))])),
      ]),
    ]);
    return plain ? body : Container(padding: EdgeInsets.all(m.componentTestimonialPadding), decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusXl), border: Border.all(color: k.borderSecondary)), child: body);
  }
}

// ─── numbers ────────────────────────────────────────────────────────────────────────────────────────────────

enum KashiStatVariant { card, tinted, plain }

/// One number that matters (`.k-stat`), with its change against the period before.
class KashiStatCard extends StatelessWidget {
  const KashiStatCard({super.key, required this.label, required this.value, this.unit, this.change, this.lowerIsBetter = false, this.note, this.icon, this.variant = KashiStatVariant.card, this.small = false, this.onTap});
  final String label;

  /// a number (grouped, in Persian digits) or a ready text
  final Object value;
  final String? unit, note;

  /// in percent
  final double? change;

  /// a drop is good news, such as fewer returns
  final bool lowerIsBetter;
  final IconData? icon;
  final KashiStatVariant variant;
  final bool small;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), tinted = variant == KashiStatVariant.tinted, plain = variant == KashiStatVariant.plain;
    final v = value is num ? ((value as num).isFinite ? formatNumber(value as num, persianDigits: !s.en) : '—') : '$value';
    final c = change != null && change!.isFinite ? change! : null, up = c != null && c > 0, flat = c == 0;
    final pct = c == null ? '' : s.percent(kashiDigits(context, (c.abs() * 10).round() / 10));
    final tone = flat || c == null ? k.textTertiary : up != lowerIsBetter ? k.textSuccess : k.textError;
    final box = small ? 28.0 : 40.0;
    Widget card(bool hover, bool focus) => Container(
          padding: plain ? EdgeInsets.zero : small ? const EdgeInsets.symmetric(horizontal: KashiSpace.s4, vertical: KashiSpace.s3) : const EdgeInsets.symmetric(horizontal: KashiSpace.s6, vertical: KashiSpace.s5),
          decoration: plain
              ? null
              : BoxDecoration(
                  color: k.bgElevated,
                  gradient: tinted ? LinearGradient(begin: AlignmentDirectional.topStart, end: AlignmentDirectional.bottomEnd, colors: [Color.alphaBlend(k.bgBrandSubtle, k.bgElevated), k.bgElevated], stops: const [0, 0.75]) : null,
                  borderRadius: BorderRadius.circular(small ? m.radiusLg : m.radiusXl),
                  border: Border.all(color: tinted ? k.borderBrand.withValues(alpha: 0.3) : hover ? k.borderPrimary : k.borderSecondary),
                  boxShadow: focus ? kashiRing(k.ringBrand, m) : null,
                ),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
            Row(children: [
              if (icon != null) ...[
                Container(width: box, height: box, decoration: BoxDecoration(color: tinted ? k.bgBrand : null, borderRadius: BorderRadius.circular(small ? m.radiusSm : m.radiusMd), border: tinted ? null : Border.all(color: k.borderSecondary)), child: Icon(icon, size: small ? 16 : 20, color: tinted ? k.textOnBrand : k.textTertiary)),
                const SizedBox(width: KashiSpace.s3),
              ],
              Expanded(child: Text(label, style: m.text(KashiText.label, color: k.textSecondary))),
            ]),
            SizedBox(height: small ? KashiSpace.s1 : KashiSpace.s3),
            Text.rich(TextSpan(children: [
              TextSpan(text: v, style: m.text(KashiText.heading, color: k.textPrimary).copyWith(fontSize: small ? m.fontSizeXl : m.fontSizeXl3)),
              if (unit != null) TextSpan(text: ' $unit', style: m.text(KashiText.label, color: k.textTertiary)),
            ])),
            if (c != null || note != null)
              Padding(
                padding: const EdgeInsets.only(top: KashiSpace.s2),
                child: Wrap(spacing: KashiSpace.s2, crossAxisAlignment: WrapCrossAlignment.center, children: [
                  if (c != null)
                    Semantics(
                      label: flat ? s.unchanged : '${up ? s.increase : s.decrease} $pct',
                      child: ExcludeSemantics(child: Row(mainAxisSize: MainAxisSize.min, children: [if (!flat) KashiGlyph(up ? GlyphShape.arrowUp : GlyphShape.arrowDown, size: 14, color: tone), Text(flat ? s.unchanged : pct, style: m.text(KashiText.caption, color: tone).copyWith(fontWeight: KashiWeight.semibold))])),
                    ),
                  if (note != null) Text(note!, style: m.text(KashiText.caption, color: k.textTertiary)),
                ]),
              ),
          ]),
        );
    return onTap == null ? MergeSemantics(child: card(false, false)) : KashiPressable(onTap: onTap, semantics: (c) => MergeSemantics(child: Semantics(button: true, onTap: onTap, child: c)), builder: (_, hover, focus, __) => card(hover, focus));
  }
}

/// The time left until [until], every second (`.k-countdown`). Screen readers hear it on demand, not every second.
class KashiCountdown extends StatefulWidget {
  const KashiCountdown({super.key, required this.until, this.onDone, this.compact = false, this.warnAt, this.now});
  final DateTime until;
  final VoidCallback? onDone;

  /// `۰۲:۱۵:۰۹` in a line instead of boxes
  final bool compact;

  /// turns red from this much time left
  final Duration? warnAt;

  /// the clock; for tests, or a server's time
  final DateTime Function()? now;
  @override
  State<KashiCountdown> createState() => _KashiCountdownState();
}

class _KashiCountdownState extends State<KashiCountdown> {
  Timer? _t;
  bool _told = false;
  Duration get _left {
    final d = widget.until.difference((widget.now ?? DateTime.now)());
    return d.isNegative ? Duration.zero : d;
  }

  @override
  void initState() {
    super.initState();
    _t = Timer.periodic(const Duration(seconds: 1), (_) => _tick());
  }

  void _tick() {
    setState(() {});
    if (_left > Duration.zero) {
      _told = false;
    } else if (!_told) {
      _told = true;
      widget.onDone?.call();
    }
  }

  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), left = _left;
    // 0.4 seconds left still counts as one, so it never shows zero early
    final total = (left.inMilliseconds / 1000).ceil();
    final parts = [(total ~/ 86400, s.daysUnit), (total ~/ 3600 % 24, s.hoursUnit), (total ~/ 60 % 60, s.minutesUnit), (total % 60, s.secondsUnit)];
    final shown = parts.first.$1 > 0 ? parts : parts.sublist(1);
    final warn = widget.warnAt != null && left <= widget.warnAt!, fg = warn ? k.textError : k.textPrimary;
    String two(int n) => kashiDigits(context, '$n'.padLeft(2, '0'));
    return Semantics(
      label: [for (final (n, u) in shown) '${kashiDigits(context, n)} $u'].join(s.listSeparator),
      child: ExcludeSemantics(
        child: widget.compact
            ? Text([for (final (n, _) in shown) two(n)].join(':'), textDirection: TextDirection.ltr, style: m.text(KashiText.label, color: fg).copyWith(fontWeight: KashiWeight.semibold, fontFeatures: const [FontFeature.tabularFigures()]))
            : Row(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
                for (final (i, (n, u)) in shown.indexed) ...[
                  if (i > 0) const SizedBox(width: KashiSpace.s2),
                  Flexible(
                    child: Column(mainAxisSize: MainAxisSize.min, children: [
                      Container(
                        constraints: const BoxConstraints(minWidth: 52),
                        padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2, vertical: KashiSpace.s2_5),
                        alignment: Alignment.center,
                        decoration: BoxDecoration(color: warn ? k.bgErrorSubtle : k.bgSecondary, borderRadius: BorderRadius.circular(m.radiusMd)),
                        child: FittedBox(child: Text(two(n), style: m.text(KashiText.heading, color: fg).copyWith(fontFeatures: const [FontFeature.tabularFigures()]))),
                      ),
                      const SizedBox(height: KashiSpace.s1),
                      Text(u, style: m.text(KashiText.caption, color: k.textTertiary)),
                    ]),
                  ),
                ],
              ]),
      ),
    );
  }
}

class KashiSwatch<T> {
  const KashiSwatch(this.value, this.label, this.color, {this.enabled = true});
  final T value;
  final String label;
  final Color color;
  final bool enabled;
}

/// Colors to choose from, each with a name for screen readers and a tooltip (`.k-swatches`).
class KashiSwatchGroup<T> extends StatelessWidget {
  const KashiSwatchGroup({super.key, required this.options, required this.values, required this.onChanged, this.single = false, this.size = 32, this.label});
  final List<KashiSwatch<T>> options;
  final List<T> values;
  final ValueChanged<List<T>>? onChanged;
  final bool single;
  final double size;
  final String? label;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    return Semantics(
      container: true,
      label: label,
      child: Wrap(spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, children: [
        for (final o in options)
          Builder(builder: (context) {
            final on = values.contains(o.value), tap = onChanged == null || !o.enabled ? null : () => onChanged!(single ? [o.value] : on ? [for (final x in values) if (x != o.value) x] : [...values, o.value]);
            return Tooltip(
              message: o.label,
              excludeFromSemantics: true,
              child: KashiPressable(
                onTap: tap,
                semantics: (c) => Semantics(button: true, selected: on, enabled: tap != null, label: o.label, onTap: tap, child: ExcludeSemantics(child: c)),
                builder: (_, hover, focus, __) => Opacity(
                  opacity: o.enabled ? 1 : 0.35,
                  child: AnimatedContainer(
                    duration: KashiMotion.fast,
                    width: size,
                    height: size,
                    padding: const EdgeInsets.all(3),
                    decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: on ? k.borderBrand : hover ? k.borderPrimary : Colors.transparent, width: 2), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
                    child: DecoratedBox(
                      decoration: BoxDecoration(color: o.color, shape: BoxShape.circle, border: Border.all(color: k.textPrimary.withValues(alpha: 0.15))),
                      child: on ? Center(child: KashiGlyph(GlyphShape.check, size: size * 0.5, color: o.color.computeLuminance() > 0.45 ? KashiPalette.shab950 : KashiPalette.shab0)) : null,
                    ),
                  ),
                ),
              ),
            );
          }),
      ]),
    );
  }
}

// ─── Persian money and dates ────────────────────────────────────────────────────────────────────────────────

/// A bank card (`.k-bank-card`): the bank is read from the number; the middle digits stay hidden unless
/// [reveal]ed. An [iban] (شبا, with or without `IR`) sits under the number, always in full.
class KashiBankCard extends StatelessWidget {
  const KashiBankCard({super.key, required this.number, this.iban, this.holder, this.expiry, this.reveal = false, this.onTap, this.color});
  final String number;
  final String? iban, holder, expiry;
  final bool reveal;
  final VoidCallback? onTap;
  final Color? color;

  /// `6037991234567890` → `6037 99•• •••• 7890`
  static String mask(String number) {
    final d = onlyDigits(number);
    if (d.length < 16) return d;
    return '${d.substring(0, 4)} ${d.substring(4, 6)}•• •••• ${d.substring(12, 16)}';
  }

  @override
  Widget build(BuildContext context) {
    final m = KashiMetrics.of(context), s = KashiStrings.of(context), d = onlyDigits(number), bank = bankByCard(d);
    final base = color ?? KashiPalette.firoozeh700, deep = Color.lerp(base, Colors.black, 0.45)!;
    // white text needs a dark enough card, whatever color it is given
    final from = base.computeLuminance() > 0.18 ? Color.lerp(base, Colors.black, 0.5)! : base;
    final shown = kashiDigits(context, reveal ? formatCardNumber(d) : mask(d)), soft = m.text(KashiText.caption, color: Colors.white.withValues(alpha: 0.8));
    final sheba = kashiDigits(context, formatIban(iban ?? ''));
    final last = d.length >= 4 ? kashiDigits(context, d.substring(d.length - 4)) : '';
    final card = AspectRatio(
      aspectRatio: 1.586,
      child: FittedBox(
        child: DecoratedBox(
          decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusXl), gradient: LinearGradient(begin: AlignmentDirectional.topStart, end: AlignmentDirectional.bottomEnd, colors: [from, deep])),
          child: MediaQuery.withNoTextScaling(
            child: SizedBox(width: 340, height: 340 / 1.586, child: Padding(padding: const EdgeInsets.all(KashiSpace.s5), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Text(bank?.name ?? s.bankCard, style: m.text(KashiText.title, color: Colors.white)),
              const Spacer(),
              FittedBox(fit: BoxFit.scaleDown, child: Text(shown, textDirection: TextDirection.ltr, style: m.text(KashiText.heading, color: Colors.white).copyWith(fontSize: 22, letterSpacing: 1.5))),
              if (sheba.isNotEmpty) FittedBox(fit: BoxFit.scaleDown, child: Text(sheba, textDirection: TextDirection.ltr, style: m.text(KashiText.label, color: Colors.white.withValues(alpha: 0.9)))),
              const Spacer(),
              Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
                Expanded(child: Text(holder ?? '', maxLines: 1, overflow: TextOverflow.ellipsis, style: m.text(KashiText.label, color: Colors.white))),
                if (expiry != null) Column(mainAxisSize: MainAxisSize.min, children: [Text(s.expiry, style: soft), Text(kashiDigits(context, expiry!), textDirection: TextDirection.ltr, style: m.text(KashiText.label, color: Colors.white))]),
              ]),
            ]))),
          ),
        ),
      ),
    );
    final name = [bank?.name ?? s.bankCard, if (last.isNotEmpty) last, if (sheba.isNotEmpty) '${s.iban} $sheba', if (holder != null) holder!].join(s.listSeparator);
    if (onTap == null) return Semantics(image: true, label: name, child: ExcludeSemantics(child: card));
    return KashiPressable(
      onTap: onTap,
      semantics: (c) => Semantics(button: true, label: name, onTap: onTap, child: ExcludeSemantics(child: c)),
      builder: (context, _, focus, down) => AnimatedScale(scale: down ? 0.98 : 1, duration: KashiMotion.fast, child: DecoratedBox(decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusXl), boxShadow: focus ? kashiRing(context.kashi.ringBrand, m) : null), child: card)),
    );
  }
}

enum KashiReceiptStatus { success, failed, pending }

/// The receipt after an online payment (`.k-receipt`): amount in digits and words, tracking code with a copy
/// button, the card hidden.
class KashiPaymentReceipt extends StatelessWidget {
  const KashiPaymentReceipt({super.key, required this.status, required this.amount, this.rial = false, this.title, this.description, this.merchant, this.trackingCode, this.referenceId, this.cardNumber, this.date, this.rows = const [], this.actions = const []});
  final KashiReceiptStatus status;
  final num amount;
  final bool rial;
  final String? title, description, merchant, trackingCode, referenceId, cardNumber;
  final DateTime? date;
  final List<(String, String)> rows;
  final List<Widget> actions;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), en = s.en;
    final (Color bg, Color fg, GlyphShape g, String head) = switch (status) {
      KashiReceiptStatus.success => (k.bgSuccessSubtle, k.textSuccess, GlyphShape.check, en ? 'Payment successful' : 'پرداخت موفق'),
      KashiReceiptStatus.failed => (k.bgErrorSubtle, k.textError, GlyphShape.close, en ? 'Payment failed' : 'پرداخت ناموفق'),
      KashiReceiptStatus.pending => (k.bgWarningSubtle, k.textWarning, GlyphShape.info, en ? 'Awaiting bank confirmation' : 'در انتظار تأیید بانک'),
    };
    final small = m.text(KashiText.bodySm, color: k.textTertiary);
    Widget row(String label, String value, {bool ltr = false, Widget? tail}) => ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 32),
          child: Row(children: [
            Expanded(
              child: MergeSemantics(
                child: Row(children: [
              Text(label, style: small),
              const SizedBox(width: KashiSpace.s3),
              // the far side of the row, whichever way the value itself reads
              Expanded(child: Text(value, textAlign: Directionality.of(context) == TextDirection.rtl ? TextAlign.left : TextAlign.right, textDirection: ltr ? TextDirection.ltr : null, style: m.text(KashiText.label, color: k.textPrimary))),
                ]),
              ),
            ),
            if (tail != null) tail,
          ]),
        );
    final d = date, time = d == null ? '' : kashiDigits(context, [d.hour, d.minute].map((n) => '$n'.padLeft(2, '0')).join(':'));
    final bank = cardNumber == null ? null : bankByCard(cardNumber!);
    return Container(
      decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusXl), border: Border.all(color: k.borderSecondary)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        Padding(
          padding: const EdgeInsets.all(KashiSpace.s5),
          child: Column(children: [
            ExcludeSemantics(child: Container(width: 56, height: 56, alignment: Alignment.center, decoration: BoxDecoration(color: bg, shape: BoxShape.circle), child: KashiGlyph(g, size: 28, color: fg))),
            const SizedBox(height: KashiSpace.s3),
            Semantics(header: true, liveRegion: true, child: Text(title ?? head, textAlign: TextAlign.center, style: m.text(KashiText.title, color: fg))),
            if (description != null) Text(description!, textAlign: TextAlign.center, style: small),
            const SizedBox(height: KashiSpace.s3),
            KashiPrice(amount, rial: rial, size: m.fontSizeXl2),
            if (!en && amount.isFinite && amount.abs() < 1e15) Text('${numberToWords(amount.round())} ${rial ? s.rial : s.toman}', textAlign: TextAlign.center, style: m.text(KashiText.caption, color: k.textTertiary)),
          ]),
        ),
        Container(height: 1, margin: const EdgeInsets.symmetric(horizontal: KashiSpace.s5), color: k.borderSecondary),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s5, vertical: KashiSpace.s4),
          child: Column(children: [
            if (merchant != null) row(en ? 'Merchant' : 'پذیرنده', merchant!),
            if (trackingCode != null) row(en ? 'Tracking code' : 'کد پیگیری', kashiDigits(context, trackingCode!), ltr: true, tail: KashiCopyButton(value: trackingCode!, iconOnly: true, label: en ? 'Copy tracking code' : 'کپی کد پیگیری')),
            if (referenceId != null) row(en ? 'Reference number' : 'شمارهٔ مرجع', kashiDigits(context, referenceId!), ltr: true),
            if (cardNumber != null) row(bank?.name ?? (en ? 'Card' : 'کارت'), kashiDigits(context, KashiBankCard.mask(cardNumber!)), ltr: true),
            if (d != null) row(s.date, '${formatJalali(d, style: JalaliStyle.long, english: en)}${s.listSeparator}$time'),
            for (final (l, v) in rows) row(l, v),
          ]),
        ),
        if (actions.isNotEmpty) Padding(padding: const EdgeInsets.fromLTRB(KashiSpace.s5, 0, KashiSpace.s5, KashiSpace.s5), child: Wrap(alignment: WrapAlignment.center, spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: actions)),
      ]),
    );
  }
}

/// A day as a calendar leaf (`.k-date-tile`): weekday, day, month and the Gregorian date; red on a holiday.
class KashiDateTile extends StatelessWidget {
  const KashiDateTile(this.date, {super.key, this.holidays = true, this.gregorian = true, this.small = false});
  final DateTime date;
  final bool holidays, gregorian, small;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), en = KashiStrings.of(context).en;
    final full = formatJalali(date, style: JalaliStyle.full, english: en);
    if (full.isEmpty) return const SizedBox.shrink();
    final j = toJalali(date), off = holidays ? iranHoliday(date) : null, tone = off != null ? k.textError : k.textBrand;
    final small0 = m.text(KashiText.caption, color: k.textTertiary);
    return Semantics(
      label: [full, if (off != null && off != 'جمعه') off].join(en ? ', ' : '، '),
      child: ExcludeSemantics(
        child: Container(
          constraints: BoxConstraints(minWidth: small ? 72 : 104, maxWidth: small ? 120 : 176),
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusLg), border: Border.all(color: k.borderSecondary)),
          child: IntrinsicWidth(
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Container(color: tone.withValues(alpha: 0.12), padding: const EdgeInsets.symmetric(vertical: KashiSpace.s1, horizontal: KashiSpace.s2), child: Text((en ? weekdaysEn : weekdays)[jalaliWeekday(date)], textAlign: TextAlign.center, style: m.text(KashiText.caption, color: tone))),
              Padding(
                padding: EdgeInsets.symmetric(horizontal: KashiSpace.s2, vertical: small ? KashiSpace.s1 : KashiSpace.s2),
                child: Column(children: [
                  Text(kashiDigits(context, j.day), style: m.text(KashiText.heading, color: off != null ? k.textError : k.textPrimary).copyWith(fontSize: small ? m.fontSizeXl2 : m.fontSizeXl4)),
                  Text('${(en ? jalaliMonthsEn : jalaliMonths)[j.month - 1]} ${kashiDigits(context, j.year)}', textAlign: TextAlign.center, style: m.text(KashiText.caption, color: k.textSecondary)),
                  if (off != null && off != 'جمعه' && !small) Text(off, textAlign: TextAlign.center, style: small0.copyWith(color: k.textError)),
                  if (gregorian) Text('${date.year}-${'${date.month}'.padLeft(2, '0')}-${'${date.day}'.padLeft(2, '0')}', textDirection: TextDirection.ltr, style: small0),
                ]),
              ),
            ]),
          ),
        ),
      ),
    );
  }
}
