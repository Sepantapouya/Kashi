// Choosing, moving and reading: chips, toggles, breadcrumb, steps, timeline, meter, tags, tree, code, carousel and
// results — the same parts as the matching files in packages/css/src/components.
import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../persian/persian.dart';
import '../theme.dart';
import '../tokens.g.dart';
import 'display.dart' show KashiSpinner, KashiSpinnerSize, kashiDigits;
import 'fields.dart';
import 'shared.dart';
import 'surfaces.dart';

// ─── chips ──────────────────────────────────────────────────────────────────────────────────────────────────

/// One chip (`.k-chip`): a 36px pill (small 28), brand colors and a check when selected.
class KashiChip extends StatelessWidget {
  const KashiChip({super.key, required this.label, required this.selected, required this.onTap, this.icon, this.count, this.small = false, this.solid = false, this.toggle = true});
  final String label;
  final bool selected;

  /// null disables it
  final VoidCallback? onTap;
  final IconData? icon;
  final int? count;
  final bool small;

  /// filled with the brand color when selected
  final bool solid;

  /// false: a plain button, such as a suggestion
  final bool toggle;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), off = onTap == null;
    final fg = off ? k.textQuaternary : selected ? (solid ? k.textOnBrand : k.textBrand) : k.textSecondary;
    final style = m.text(KashiText.label, color: fg).copyWith(fontSize: small ? m.fontSizeXs : null);
    return KashiPressable(
      onTap: onTap,
      semantics: (c) => Semantics(button: true, enabled: !off, selected: toggle ? selected : null, label: count == null ? label : '$label${KashiStrings.of(context).listSeparator}${kashiDigits(context, count!)}', onTap: onTap, child: ExcludeSemantics(child: c)),
      builder: (_, hover, focus, down) => AnimatedScale(
        scale: down ? 0.97 : 1,
        duration: KashiMotion.fast,
        child: AnimatedContainer(
          duration: KashiMotion.fast,
          constraints: BoxConstraints(minHeight: small ? 28 : 36),
          padding: EdgeInsets.symmetric(horizontal: small ? KashiSpace.s2_5 : KashiSpace.s4, vertical: KashiSpace.s1),
          decoration: BoxDecoration(
            color: selected ? (solid ? (hover ? k.bgBrandHover : k.bgBrand) : k.bgBrandSubtle) : hover ? k.bgHover : k.bgElevated,
            borderRadius: BorderRadius.circular(m.radiusFull),
            border: Border.all(color: selected ? (solid ? Colors.transparent : k.borderBrand) : k.borderControl),
            boxShadow: focus ? kashiRing(k.ringBrand, m) : null,
          ),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            if (toggle && selected && !solid) ...[KashiGlyph(GlyphShape.check, size: 14, color: fg), const SizedBox(width: KashiSpace.s1_5)] else if (icon != null) ...[Icon(icon, size: 16, color: fg), const SizedBox(width: KashiSpace.s1_5)],
            Flexible(child: Text(label, style: style)),
            if (count != null) ...[const SizedBox(width: KashiSpace.s1_5), Text(kashiDigits(context, count!), style: style.copyWith(color: fg.withValues(alpha: fg.a * 0.7), fontSize: m.fontSizeXs))],
          ]),
        ),
      ),
    );
  }
}

/// Chips to choose from: several, or one with [single].
class KashiChipGroup<T> extends StatelessWidget {
  const KashiChipGroup({super.key, required this.options, required this.values, required this.onChanged, this.label, this.single = false, this.small = false, this.solid = false});

  /// (value, label)
  final List<(T, String)> options;
  final List<T> values;
  final ValueChanged<List<T>>? onChanged;
  final String? label;
  final bool single, small, solid;
  @override
  Widget build(BuildContext context) => Semantics(
        container: true,
        label: label,
        child: Wrap(spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, children: [
          for (final (v, text) in options)
            KashiChip(
              label: text,
              selected: values.contains(v),
              small: small,
              solid: solid,
              onTap: onChanged == null ? null : () => onChanged!(single ? [v] : values.contains(v) ? [for (final x in values) if (x != v) x] : [...values, v]),
            ),
        ]),
      );
}

/// A button that stays pressed, alone or in a row, such as bold and italic (`.k-toggle-group`).
class KashiToggleGroup<T> extends StatelessWidget {
  const KashiToggleGroup({super.key, required this.options, required this.values, required this.onChanged, this.label, this.single = false});

  /// (value, name for screen readers, icon)
  final List<(T, String, IconData)> options;
  final List<T> values;
  final ValueChanged<List<T>>? onChanged;
  final String? label;
  final bool single;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    return Semantics(
      container: true,
      label: label,
      child: Container(
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusControl), border: Border.all(color: k.borderControl)),
        child: Wrap(spacing: KashiSpace.s0_5, children: [
          for (final (v, name, icon) in options)
            Builder(builder: (context) {
              final on = values.contains(v);
              final tap = onChanged == null ? null : () => onChanged!(on ? [for (final x in values) if (x != v) x] : single ? [v] : [...values, v]);
              return KashiPressable(
                onTap: tap,
                semantics: (c) => Semantics(button: true, toggled: on, enabled: tap != null, label: name, onTap: tap, child: ExcludeSemantics(child: c)),
                builder: (_, hover, focus, __) => AnimatedContainer(
                  duration: KashiMotion.fast,
                  width: 32,
                  height: 32,
                  decoration: BoxDecoration(color: on ? k.bgBrandSubtle : hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd - 3 < 0 ? 0 : m.radiusMd - 3), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
                  child: Icon(icon, size: 18, color: tap == null ? k.textQuaternary : on ? k.textBrand : k.textSecondary),
                ),
              );
            }),
        ]),
      ),
    );
  }
}

/// Buttons joined into one (`.k-btn-group`). Give it [KashiButton]s of one size.
class KashiButtonGroup extends StatelessWidget {
  const KashiButtonGroup({super.key, required this.children, this.label});
  final List<Widget> children;
  final String? label;
  @override
  Widget build(BuildContext context) {
    final r = Radius.circular(KashiMetrics.of(context).radiusControl), n = children.length;
    return Semantics(
      container: true,
      label: label,
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        for (final (i, c) in children.indexed)
          // the borders of two neighbours share one pixel
          Transform.translate(
            offset: Offset((Directionality.of(context) == TextDirection.rtl ? 1.0 : -1.0) * i, 0),
            child: c is KashiButton
                ? KashiButton(key: c.key, onPressed: c.onPressed, label: c.label, icon: c.icon, trailingIcon: c.trailingIcon, variant: c.variant, size: c.size, square: c.square, borderRadius: BorderRadiusDirectional.horizontal(start: i == 0 ? r : Radius.zero, end: i == n - 1 ? r : Radius.zero), child: c.child)
                : c,
          ),
      ]),
    );
  }
}

// ─── breadcrumb ─────────────────────────────────────────────────────────────────────────────────────────────

class KashiCrumb {
  const KashiCrumb(this.label, {this.onTap, this.icon});
  final String label;
  final VoidCallback? onTap;
  final IconData? icon;
}

/// The way to this page; with more than [max] items the middle ones fold into «…».
class KashiBreadcrumb extends StatefulWidget {
  const KashiBreadcrumb({super.key, required this.items, this.max = 4, this.contained = false, this.label});
  final List<KashiCrumb> items;
  final int max;

  /// on a soft background
  final bool contained;
  final String? label;
  @override
  State<KashiBreadcrumb> createState() => _KashiBreadcrumbState();
}

class _KashiBreadcrumbState extends State<KashiBreadcrumb> {
  bool _all = false;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), items = widget.items;
    if (items.isEmpty) return const SizedBox.shrink();
    final cut = !_all && items.length > math.max(2, widget.max);
    final shown = cut ? [items.first, null, ...items.sublist(items.length - math.max(1, widget.max - 2))] : [...items];
    final row = Wrap(crossAxisAlignment: WrapCrossAlignment.center, spacing: KashiSpace.s1_5, runSpacing: KashiSpace.s1, children: [
      for (final (i, c) in shown.indexed)
        Row(mainAxisSize: MainAxisSize.min, children: [
          if (i > 0) ...[ExcludeSemantics(child: KashiGlyph(Directionality.of(context) == TextDirection.rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, size: 14, color: k.textQuaternary)), const SizedBox(width: KashiSpace.s1_5)],
          Flexible(child: c == null ? _item(k, m, '…', () => setState(() => _all = true), null, false, s.showFullPath) : _item(k, m, c.label, i == shown.length - 1 ? null : c.onTap, c.icon, i == shown.length - 1, null)),
        ]),
    ]);
    return Semantics(
      container: true,
      label: widget.label ?? s.breadcrumb,
      child: !widget.contained ? row : Container(padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s3, vertical: KashiSpace.s2), decoration: BoxDecoration(color: k.bgSecondary, borderRadius: BorderRadius.circular(m.radiusControl)), child: row),
    );
  }

  Widget _item(KashiColors k, KashiMetrics m, String label, VoidCallback? tap, IconData? icon, bool last, String? name) => KashiPressable(
        onTap: tap,
        semantics: (c) => Semantics(link: tap != null, selected: last ? true : null, label: name ?? label, onTap: tap, child: ExcludeSemantics(child: c)),
        builder: (_, hover, focus, __) {
          final color = last || hover ? k.textPrimary : k.textTertiary;
          return Container(
            decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusSm), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
            child: Row(mainAxisSize: MainAxisSize.min, children: [
              if (icon != null) ...[Icon(icon, size: 16, color: color), const SizedBox(width: KashiSpace.s1)],
              Flexible(child: Text(label, style: m.text(KashiText.hint, color: color).copyWith(fontWeight: last ? KashiWeight.medium : null))),
            ]),
          );
        },
      );
}

// ─── stepper ────────────────────────────────────────────────────────────────────────────────────────────────

class KashiStep {
  const KashiStep(this.title, {this.description, this.error = false, this.optional = false});
  final String title;
  final String? description;
  final bool error, optional;
}

enum KashiStepperVariant { numbers, bar }

/// The steps of a flow. A finished step can be tapped to go back when [onStepTap] is given.
class KashiStepper extends StatelessWidget {
  const KashiStepper({super.key, required this.steps, required this.current, this.vertical = false, this.variant = KashiStepperVariant.numbers, this.onStepTap, this.label});
  final List<KashiStep> steps;

  /// from 0; the number of steps when all are done
  final int current;
  final bool vertical;
  final KashiStepperVariant variant;
  final ValueChanged<int>? onStepTap;
  final String? label;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), n = steps.length;
    if (n == 0) return const SizedBox.shrink();
    Widget marker(int i) {
      final st = steps[i], done = i < current, now = i == current;
      final (Color bg, Color fg, Color line) = st.error ? (k.bgErrorSubtle, k.textError, k.borderError) : done ? (k.bgBrand, k.textOnBrand, k.bgBrand) : now ? (k.bgBrandSubtle, k.textBrand, k.borderBrand) : (k.bgElevated, k.textTertiary, k.borderPrimary);
      return AnimatedContainer(
        duration: KashiMotion.normal,
        width: 32,
        height: 32,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: bg, shape: BoxShape.circle, border: Border.all(color: line, width: 1.5), boxShadow: now ? kashiRing(st.error ? k.ringError : k.ringBrand, m) : null),
        child: st.error ? KashiGlyph(GlyphShape.close, size: 16, color: fg) : done ? KashiGlyph(GlyphShape.check, size: 16, color: fg) : Text(kashiDigits(context, i + 1), style: m.text(KashiText.label, color: fg)),
      );
    }

    Widget text(int i, {bool center = false}) {
      final st = steps[i], now = i == current;
      final align = center ? TextAlign.center : TextAlign.start;
      return Column(crossAxisAlignment: center ? CrossAxisAlignment.center : CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        Text(st.title, textAlign: align, style: m.text(KashiText.label, color: st.error ? k.textError : now ? k.textPrimary : i < current ? k.textSecondary : k.textTertiary).copyWith(fontWeight: now ? KashiWeight.semibold : null)),
        if (st.description != null || st.optional) Text(st.description ?? '(${s.optional})', textAlign: align, style: m.text(KashiText.caption, color: k.textTertiary)),
      ]);
    }

    Widget tappable(int i, Widget child) {
      final st = steps[i], can = onStepTap != null && i < current, tap = can ? () => onStepTap!(i) : null;
      final name = [st.title, if (st.description != null) st.description!, if (st.optional) s.optional, if (st.error) s.hasError else if (i < current) s.completed else if (i == current) s.currentStep].join(s.listSeparator);
      if (!can) return Semantics(label: name, child: ExcludeSemantics(child: child));
      return KashiPressable(
        onTap: tap,
        semantics: (c) => Semantics(button: true, label: name, onTap: tap, child: ExcludeSemantics(child: c)),
        builder: (_, __, focus, ___) => Container(decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null), child: child),
      );
    }

    final Widget body;
    if (variant == KashiStepperVariant.bar) {
      body = Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        for (var i = 0; i < n; i++) ...[
          if (i > 0) const SizedBox(width: KashiSpace.s2),
          Expanded(
            child: tappable(i, Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              AnimatedContainer(duration: KashiMotion.normal, height: 4, decoration: BoxDecoration(color: steps[i].error ? k.bgError : i <= current ? k.bgBrand : k.bgTertiary, borderRadius: BorderRadius.circular(m.radiusFull))),
              const SizedBox(height: KashiSpace.s2),
              text(i),
            ])),
          ),
        ],
      ]);
    } else if (vertical) {
      body = Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        for (var i = 0; i < n; i++)
          tappable(
            i,
            IntrinsicHeight(
              child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Column(children: [marker(i), if (i < n - 1) Expanded(child: Container(width: 2, margin: const EdgeInsets.symmetric(vertical: KashiSpace.s1), color: i < current ? k.bgBrand : k.borderSecondary))]),
                const SizedBox(width: KashiSpace.s3),
                Expanded(child: Padding(padding: EdgeInsets.only(top: KashiSpace.s1, bottom: i < n - 1 ? KashiSpace.s6 : 0), child: text(i))),
              ]),
            ),
          ),
      ]);
    } else {
      Widget line(bool show, bool done) => Expanded(child: Container(height: 2, color: !show ? Colors.transparent : done ? k.bgBrand : k.borderSecondary));
      body = Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        for (var i = 0; i < n; i++)
          Expanded(
            child: tappable(i, Column(children: [
              Row(children: [line(i > 0, i <= current), Padding(padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s1_5), child: marker(i)), line(i < n - 1, i < current)]),
              const SizedBox(height: KashiSpace.s2),
              Padding(padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s1), child: text(i, center: true)),
            ])),
          ),
      ]);
    }
    return Semantics(container: true, explicitChildNodes: true, label: label ?? s.steps, child: body);
  }
}

// ─── timeline ───────────────────────────────────────────────────────────────────────────────────────────────

enum KashiTimelineTone { neutral, brand, success, warning, error }

class KashiTimelineItem {
  const KashiTimelineItem(this.title, {this.time, this.description, this.tone = KashiTimelineTone.neutral, this.icon, this.pending = false});
  final String title;
  final String? time, description;
  final KashiTimelineTone tone;
  final IconData? icon;

  /// has not happened yet: a hollow dot
  final bool pending;
}

/// Events in order, on one line (`.k-timeline`).
class KashiTimeline extends StatelessWidget {
  const KashiTimeline({super.key, required this.items, this.compact = false});
  final List<KashiTimelineItem> items;
  final bool compact;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    Color tone(KashiTimelineTone t) => switch (t) {
          KashiTimelineTone.neutral => k.textTertiary,
          KashiTimelineTone.brand => k.textBrand,
          KashiTimelineTone.success => k.textSuccess,
          KashiTimelineTone.warning => k.textWarning,
          KashiTimelineTone.error => k.textError,
        };
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      for (final (i, x) in items.indexed)
        MergeSemantics(
          child: IntrinsicHeight(
            child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              SizedBox(
                width: compact ? 12 : 28,
                child: Column(children: [
                  if (x.icon != null && !compact)
                    Container(width: 28, height: 28, decoration: BoxDecoration(color: tone(x.tone).withValues(alpha: 0.13), shape: BoxShape.circle), child: Icon(x.icon, size: 16, color: tone(x.tone)))
                  else
                    Container(margin: const EdgeInsets.symmetric(vertical: 6), width: 10, height: 10, decoration: BoxDecoration(color: x.pending ? null : tone(x.tone), shape: BoxShape.circle, border: x.pending ? Border.all(color: k.borderPrimary, width: 2) : null)),
                  if (i < items.length - 1) Expanded(child: Container(width: 1.5, color: items[i + 1].pending ? k.borderSecondary : k.borderPrimary)),
                ]),
              ),
              const SizedBox(width: KashiSpace.s3),
              Expanded(
                child: Padding(
                  padding: EdgeInsets.only(bottom: i < items.length - 1 ? (compact ? KashiSpace.s3 : KashiSpace.s6) : 0),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(x.title, style: m.text(KashiText.label, color: x.pending ? k.textTertiary : k.textPrimary).copyWith(fontWeight: KashiWeight.semibold)),
                    if (x.time != null) Text(x.time!, style: m.text(KashiText.caption, color: k.textTertiary)),
                    if (x.description != null) Padding(padding: const EdgeInsets.only(top: KashiSpace.s1), child: Text(x.description!, style: m.text(KashiText.bodySm, color: k.textSecondary))),
                  ]),
                ),
              ),
            ]),
          ),
        ),
    ]);
  }
}

// ─── meter, password strength ───────────────────────────────────────────────────────────────────────────────

/// How full something is, such as storage: green, amber from [warning], red from [critical] (`.k-meter`).
class KashiMeter extends StatelessWidget {
  const KashiMeter({super.key, required this.label, required this.value, this.max = 100, double? warning, double? critical, this.format})
      : warning = warning ?? max * 0.8,
        critical = critical ?? max * 0.95;
  final String label;
  final double value, max, warning, critical;
  final String Function(double n)? format;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final v = value.isFinite ? math.max(0.0, value) : 0.0, part = max.isFinite && max > 0 ? (v / max).clamp(0.0, 1.0) : 0.0;
    final (Color bar, Color fg, String state) = v >= critical && part > 0 ? (k.bgError, k.textError, s.gaugeCritical) : v >= warning && part > 0 ? (KashiPalette.zafaran500, k.textWarning, s.gaugeWarning) : (k.bgBrand, k.textTertiary, s.gaugeOk);
    String f(double n) => format?.call(n) ?? formatNumber(n, persianDigits: !s.en);
    final amount = s.ofTotal(f(v), f(max.isFinite ? max : 0));
    return Semantics(
      label: label,
      value: '$amount${s.listSeparator}$state',
      child: ExcludeSemantics(
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
          Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [Flexible(child: Text(label, style: m.text(KashiText.label, color: k.textPrimary))), const SizedBox(width: KashiSpace.s2), Flexible(child: Text(amount, textAlign: TextAlign.end, style: m.text(KashiText.caption, color: fg)))]),
          const SizedBox(height: KashiSpace.s2),
          ClipRRect(
            borderRadius: BorderRadius.circular(m.radiusFull),
            child: Container(height: 8, color: k.bgTertiary, alignment: AlignmentDirectional.centerStart, child: AnimatedFractionallySizedBox(duration: KashiMotion.slow, alignment: AlignmentDirectional.centerStart, widthFactor: part, heightFactor: 1, child: Container(decoration: BoxDecoration(color: bar, borderRadius: BorderRadius.circular(m.radiusFull))))),
          ),
        ]),
      ),
    );
  }
}

/// 0 (nothing) to 4 for a password: length, both cases, a digit, a symbol, and less for repeats and well-known ones.
int kashiPasswordScore(String password) {
  if (password.isEmpty) return 0;
  final p = toEnDigits(password), low = p.toLowerCase();
  if (RegExp(r'^(.)\1+$').hasMatch(p) || const ['123456', '12345678', '123456789', 'password', 'qwerty', '111111', 'iloveyou', 'admin'].any((x) => low == x || low == '${x}1')) return 1;
  final kinds = [RegExp('[a-z]'), RegExp('[A-Z]'), RegExp('[0-9]'), RegExp(r'[^A-Za-z0-9\s]')].where((r) => r.hasMatch(p)).length;
  if (p.length < 8) return 1;
  return (1 + (kinds > 1 ? 1 : 0) + (kinds > 2 ? 1 : 0) + (p.length >= 12 ? 1 : 0)).clamp(1, 4);
}

/// Four bars and a word for how strong a password is, with what it still needs (`.k-password-strength`).
class KashiPasswordStrength extends StatelessWidget {
  const KashiPasswordStrength(this.password, {super.key, this.showRules = true});
  final String password;
  final bool showRules;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), score = kashiPasswordScore(password), p = toEnDigits(password);
    final color = [k.bgTertiary, k.bgError, KashiPalette.zafaran500, k.textInfo, k.textSuccess][score];
    final met = [p.length >= 8, RegExp('[a-z]').hasMatch(p) && RegExp('[A-Z]').hasMatch(p), RegExp('[0-9]').hasMatch(p), RegExp(r'[^A-Za-z0-9\s]').hasMatch(p)];
    final word = score == 0 ? '' : s.passwordLevels[score - 1];
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Semantics(
        liveRegion: true,
        label: s.passwordStrength,
        value: word,
        child: ExcludeSemantics(
          child: Row(children: [
            for (var i = 0; i < 4; i++) ...[if (i > 0) const SizedBox(width: KashiSpace.s1), Expanded(child: AnimatedContainer(duration: KashiMotion.normal, height: 4, decoration: BoxDecoration(color: i < score ? color : k.bgTertiary, borderRadius: BorderRadius.circular(m.radiusFull))))],
            const SizedBox(width: KashiSpace.s3),
            Text(word, style: m.text(KashiText.caption, color: k.textSecondary)),
          ]),
        ),
      ),
      if (showRules)
        for (final (i, rule) in s.passwordRules.indexed)
          Padding(
            padding: const EdgeInsets.only(top: KashiSpace.s1_5),
            child: Semantics(
              checked: met[i],
              label: rule,
              child: ExcludeSemantics(
                child: Row(children: [
                  SizedBox.square(dimension: 16, child: met[i] ? KashiGlyph(GlyphShape.check, size: 16, color: k.textSuccess) : Center(child: Container(width: 5, height: 5, decoration: BoxDecoration(color: k.textQuaternary, shape: BoxShape.circle)))),
                  const SizedBox(width: KashiSpace.s2),
                  Expanded(child: Text(rule, style: m.text(KashiText.hint, color: met[i] ? k.textSecondary : k.textTertiary))),
                ]),
              ),
            ),
          ),
    ]);
  }
}

// ─── copy, code ─────────────────────────────────────────────────────────────────────────────────────────────

/// Copies [value] and says so for two seconds (`.k-copy`).
class KashiCopyButton extends StatefulWidget {
  const KashiCopyButton({super.key, required this.value, this.label, this.iconOnly = false, this.onCopied});
  final String value;
  final String? label;
  final bool iconOnly;
  final VoidCallback? onCopied;
  @override
  State<KashiCopyButton> createState() => _KashiCopyButtonState();
}

class _KashiCopyButtonState extends State<KashiCopyButton> {
  Timer? _t;
  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  void _copy() {
    Clipboard.setData(ClipboardData(text: widget.value));
    _t?.cancel();
    setState(() => _t = Timer(const Duration(seconds: 2), () => mounted ? setState(() => _t = null) : null));
    widget.onCopied?.call();
  }

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context), done = _t != null, k = context.kashi;
    final glyph = done ? GlyphShape.check : GlyphShape.copy;
    if (widget.iconOnly) return KashiIconAction(glyph: glyph, label: done ? s.copied : widget.label ?? s.copy, color: done ? k.textSuccess : null, onTap: _copy);
    return KashiButton(
      size: KashiButtonSize.sm,
      onPressed: _copy,
      child: Row(mainAxisSize: MainAxisSize.min, children: [KashiGlyph(glyph, size: 16, color: done ? k.textSuccess : k.textSecondary), const SizedBox(width: KashiSpace.s1_5), Text(done ? s.copied : widget.label ?? s.copy)]),
    );
  }
}

/// Code, always left to right, with a copy button and line numbers (`.k-code-block`).
class KashiCodeBlock extends StatelessWidget {
  const KashiCodeBlock(this.code, {super.key, this.title, this.lineNumbers = false});
  final String code;
  final String? title;
  final bool lineNumbers;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), style = m.text(KashiText.mono, color: k.textPrimary).copyWith(fontSize: 13 * m.textScale);
    final lines = code.replaceAll('\r\n', '\n').split('\n').length;
    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(color: k.bgSecondary, borderRadius: BorderRadius.circular(m.radiusLg), border: Border.all(color: k.borderSecondary)),
      child: Directionality(
        textDirection: TextDirection.ltr,
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(KashiSpace.s4, KashiSpace.s1, KashiSpace.s1, 0),
            child: Row(children: [Expanded(child: Text(title ?? '', style: m.text(KashiText.caption, color: k.textTertiary))), KashiCopyButton(value: code, iconOnly: true, label: KashiStrings.of(context).copyCode)]),
          ),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.fromLTRB(KashiSpace.s4, KashiSpace.s1, KashiSpace.s4, KashiSpace.s4),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              if (lineNumbers) ...[ExcludeSemantics(child: Text([for (var i = 1; i <= lines; i++) '$i'].join('\n'), textAlign: TextAlign.right, style: style.copyWith(color: k.textQuaternary))), const SizedBox(width: KashiSpace.s4)],
              SelectableText(code, style: style),
            ]),
          ),
        ]),
      ),
    );
  }
}

// ─── tag input ──────────────────────────────────────────────────────────────────────────────────────────────

/// Tags typed one after another; Enter, a comma or «،» adds, Backspace in an empty field removes the last.
class KashiTagInput extends StatefulWidget {
  const KashiTagInput({super.key, required this.values, required this.onChanged, this.label, this.hint, this.placeholder, this.max, this.validate});
  final List<String> values;
  final ValueChanged<List<String>> onChanged;
  final String? label, hint, placeholder;
  final int? max;

  /// the reason a tag is not accepted, or null
  final String? Function(String tag)? validate;
  @override
  State<KashiTagInput> createState() => _KashiTagInputState();
}

class _KashiTagInputState extends State<KashiTagInput> {
  final _c = TextEditingController(), _focus = FocusNode();
  String? _error;
  bool _focused = false;

  @override
  void initState() {
    super.initState();
    _focus.addListener(() {
      setState(() => _focused = _focus.hasFocus);
      if (!_focus.hasFocus) _add(_c.text);
    });
  }

  @override
  void dispose() {
    _c.dispose();
    _focus.dispose();
    super.dispose();
  }

  void _add(String text) {
    final next = [...widget.values];
    String? error;
    for (final raw in text.split(RegExp('[,،\n]'))) {
      final t = raw.trim();
      if (t.isEmpty || (widget.max != null && next.length >= widget.max!)) continue;
      final why = next.any((x) => normalizeForSearch(x) == normalizeForSearch(t)) ? KashiStrings.of(context).duplicateTag : widget.validate?.call(t);
      why == null ? next.add(t) : error = why;
    }
    if (error == null) _c.clear();
    setState(() => _error = error);
    if (next.length != widget.values.length) widget.onChanged(next);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), full = widget.max != null && widget.values.length >= widget.max!;
    final note = _error ?? widget.hint;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      if (widget.label != null) Padding(padding: EdgeInsets.only(bottom: m.controlFieldGap), child: Text(widget.label!, style: m.text(KashiText.label, color: k.textSecondary))),
      GestureDetector(
        onTap: _focus.requestFocus,
        child: AnimatedContainer(
          duration: KashiMotion.fast,
          width: double.infinity,
          constraints: BoxConstraints(minHeight: m.controlHeightMd),
          padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s1_5, vertical: KashiSpace.s1),
          decoration: BoxDecoration(
            color: k.bgPrimary,
            borderRadius: BorderRadius.circular(m.radiusControl),
            border: Border.all(color: _error != null ? k.borderError : _focused ? k.borderBrand : k.borderControl),
            boxShadow: _focused ? kashiRing(_error != null ? k.ringError : k.ringBrand, m) : null,
          ),
          child: Wrap(spacing: KashiSpace.s1, runSpacing: KashiSpace.s1, crossAxisAlignment: WrapCrossAlignment.center, children: [
            for (final (i, t) in widget.values.indexed)
              Container(
                padding: const EdgeInsetsDirectional.only(start: KashiSpace.s2),
                decoration: BoxDecoration(color: k.bgTertiary, borderRadius: BorderRadius.circular(m.radiusSm)),
                child: Row(mainAxisSize: MainAxisSize.min, children: [
                  Flexible(child: Text(t, style: m.text(KashiText.hint, color: k.textPrimary))),
                  KashiIconAction(glyph: GlyphShape.close, size: 26, label: s.remove(t), onTap: () => widget.onChanged([for (final (j, x) in widget.values.indexed) if (j != i) x])),
                ]),
              ),
            if (!full)
              SizedBox(
                width: 140,
                child: Focus(
                  canRequestFocus: false,
                  skipTraversal: true,
                  onKeyEvent: (_, e) {
                    if (e is! KeyDownEvent || e.logicalKey != LogicalKeyboardKey.backspace || _c.text.isNotEmpty || widget.values.isEmpty) return KeyEventResult.ignored;
                    widget.onChanged(widget.values.sublist(0, widget.values.length - 1));
                    return KeyEventResult.handled;
                  },
                  child: Semantics(
                    label: widget.label ?? s.tags,
                    child: TextField(
                      controller: _c,
                      focusNode: _focus,
                      style: m.text(KashiText.hint, color: k.textPrimary),
                      textInputAction: TextInputAction.done,
                      onEditingComplete: () => _add(_c.text),
                      onChanged: (v) => v.contains(RegExp('[,،\n]')) ? _add(v) : _error == null ? null : setState(() => _error = null),
                      decoration: InputDecoration(isDense: true, filled: false, hintText: widget.placeholder ?? s.addTag, hintStyle: m.text(KashiText.hint, color: k.textQuaternary), contentPadding: const EdgeInsets.all(KashiSpace.s1_5), border: InputBorder.none, enabledBorder: InputBorder.none, focusedBorder: InputBorder.none),
                    ),
                  ),
                ),
              ),
          ]),
        ),
      ),
      if (note != null) Padding(padding: EdgeInsets.only(top: m.controlFieldGap), child: Semantics(liveRegion: _error != null, child: Text(note, style: m.text(KashiText.hint, color: _error != null ? k.textError : k.textTertiary)))),
    ]);
  }
}

// ─── tree ───────────────────────────────────────────────────────────────────────────────────────────────────

class KashiTreeNode {
  const KashiTreeNode(this.id, this.label, {this.icon, this.children = const [], this.disabled = false, this.isLeaf = false});
  final String id, label;
  final IconData? icon;
  final List<KashiTreeNode> children;
  final bool disabled;

  /// has no children, even with [KashiTreeView.loadChildren]
  final bool isLeaf;
}

/// Folders and items inside each other. In RTL ← opens a branch and → closes it, like the web.
///
/// With [onCheckedChanged] every row has a check box: ticking a branch ticks the leaves under it, and a branch with
/// some of them ticked shows a dash. A tap on the row ticks it and only the arrow opens it.
class KashiTreeView extends StatefulWidget {
  const KashiTreeView({super.key, required this.nodes, this.selected, this.onSelected, this.initiallyExpanded = const {}, this.label, this.checked = const {}, this.onCheckedChanged, this.loadChildren});
  final List<KashiTreeNode> nodes;
  final String? selected;
  final ValueChanged<KashiTreeNode>? onSelected;
  final Set<String> initiallyExpanded;
  final String? label;

  /// ids of the ticked leaves; the id of a branch stands for every leaf under it
  final Set<String> checked;

  /// the ids of the ticked leaves
  final ValueChanged<Set<String>>? onCheckedChanged;

  /// asked once, when a branch with no children opens; a failure closes it again
  final Future<List<KashiTreeNode>> Function(KashiTreeNode node)? loadChildren;
  @override
  State<KashiTreeView> createState() => _KashiTreeViewState();
}

class _KashiTreeViewState extends State<KashiTreeView> {
  late final _open = {...widget.initiallyExpanded};
  final _loaded = <String, List<KashiTreeNode>>{};
  final _busy = <String>{};

  List<KashiTreeNode> _kids(KashiTreeNode n) => n.children.isNotEmpty ? n.children : _loaded[n.id] ?? const [];
  bool _branch(KashiTreeNode n) => !n.isLeaf && (_kids(n).isNotEmpty || (widget.loadChildren != null && !_loaded.containsKey(n.id)));

  Iterable<(KashiTreeNode, int)> _rows(List<KashiTreeNode> l, int depth) sync* {
    for (final n in l) {
      yield (n, depth);
      if (_open.contains(n.id)) yield* _rows(_kids(n), depth + 1);
    }
  }

  Iterable<KashiTreeNode> _leaves(KashiTreeNode n) sync* {
    final c = _kids(n);
    if (c.isEmpty) yield n;
    for (final x in c) {
      yield* _leaves(x);
    }
  }

  Set<String> _ticked() {
    final out = <String>{};
    void walk(List<KashiTreeNode> l, bool all) {
      for (final n in l) {
        final on = all || widget.checked.contains(n.id), c = _kids(n);
        if (c.isNotEmpty) {
          walk(c, on);
        } else if (on) {
          out.add(n.id);
        }
      }
    }

    walk(widget.nodes, false);
    return out;
  }

  void _tick(KashiTreeNode n) {
    // a disabled leaf keeps its tick
    final next = _ticked(), leaves = _leaves(n).where((l) => !l.disabled).map((l) => l.id).toSet();
    leaves.isNotEmpty && next.containsAll(leaves) ? next.removeAll(leaves) : next.addAll(leaves);
    widget.onCheckedChanged!(next);
  }

  void _set(KashiTreeNode n, bool open) {
    setState(() => open ? _open.add(n.id) : _open.remove(n.id));
    if (open && _kids(n).isEmpty && widget.loadChildren != null && !_loaded.containsKey(n.id) && !_busy.contains(n.id)) unawaited(_load(n));
  }

  Future<void> _load(KashiTreeNode n) async {
    setState(() => _busy.add(n.id));
    List<KashiTreeNode>? list;
    try {
      list = await widget.loadChildren!(n);
    } catch (_) {
      // closed below, so the next open asks again
    }
    if (!mounted) return;
    setState(() {
      _busy.remove(n.id);
      list == null ? _open.remove(n.id) : _loaded[n.id] = list;
    });
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), rtl = Directionality.of(context) == TextDirection.rtl;
    final checks = widget.onCheckedChanged != null, ticked = checks ? _ticked() : const <String>{};
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.label ?? s.tree,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        for (final (n, depth) in _rows(widget.nodes, 0))
          Builder(key: ValueKey(n.id), builder: (context) {
            final branch = _branch(n), open = _open.contains(n.id), on = !checks && widget.selected == n.id, busy = _busy.contains(n.id);
            final under = checks ? _leaves(n).toList() : const <KashiTreeNode>[], count = under.where((l) => ticked.contains(l.id)).length;
            final bool? state = count == 0 ? false : count == under.length ? true : null;
            void tap() {
              if (checks) return _tick(n);
              if (branch) _set(n, !open);
              widget.onSelected?.call(n);
            }

            final text = n.disabled ? k.textQuaternary : on ? k.textBrand : k.textPrimary;
            return KashiPressable(
              onTap: n.disabled && !(branch && !checks) ? null : n.disabled ? () => _set(n, !open) : tap,
              onKey: (e) {
                if (e is KeyUpEvent || !branch) return KeyEventResult.ignored;
                final opens = e.logicalKey == (rtl ? LogicalKeyboardKey.arrowLeft : LogicalKeyboardKey.arrowRight), closes = e.logicalKey == (rtl ? LogicalKeyboardKey.arrowRight : LogicalKeyboardKey.arrowLeft);
                if (!(opens && !open) && !(closes && open)) return KeyEventResult.ignored;
                _set(n, opens);
                return KeyEventResult.handled;
              },
              semantics: (c) => Semantics(
                button: checks ? null : true,
                selected: checks ? null : on,
                checked: checks ? state == true : null,
                mixed: checks ? state == null : null,
                enabled: !n.disabled,
                expanded: branch ? open : null,
                onExpand: branch && !open ? () => _set(n, true) : null,
                onCollapse: branch && open ? () => _set(n, false) : null,
                label: n.label,
                onTap: n.disabled ? null : tap,
                child: ExcludeSemantics(child: c),
              ),
              builder: (_, hover, focus, __) => Container(
                constraints: const BoxConstraints(minHeight: 36),
                padding: EdgeInsetsDirectional.only(start: KashiSpace.s2 + math.min(depth, 8) * KashiSpace.s5, end: KashiSpace.s2),
                decoration: BoxDecoration(color: on ? k.bgBrandSubtle : hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
                child: Row(children: [
                  if (checks && branch)
                    GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () => _set(n, !open),
                      child: SizedBox(width: 28, height: 36, child: Center(child: KashiGlyph(open ? GlyphShape.chevronDown : rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, size: 16))),
                    )
                  else
                    SizedBox(width: checks ? 28 : 20, child: branch ? KashiGlyph(open ? GlyphShape.chevronDown : rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, size: 16) : null),
                  if (busy) ...[KashiSpinner(size: KashiSpinnerSize.sm, label: s.loading), const SizedBox(width: KashiSpace.s2)],
                  if (checks) ...[
                    // .k-tree__box
                    Container(
                      width: 18,
                      height: 18,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: state == false ? k.bgElevated : k.bgBrand,
                        border: Border.all(color: state == false ? k.borderInput : k.bgBrand),
                        borderRadius: BorderRadius.circular(m.componentCheckboxRadius),
                      ),
                      child: state == false ? null : KashiGlyph(state == null ? GlyphShape.checkboxDash : GlyphShape.checkboxCheck, size: KashiSpace.s3, color: k.textOnBrand),
                    ),
                    const SizedBox(width: KashiSpace.s2),
                  ],
                  if (n.icon != null) ...[Icon(n.icon, size: 18, color: on ? k.textBrand : k.textTertiary), const SizedBox(width: KashiSpace.s2)],
                  Expanded(child: Text(n.label, style: m.text(KashiText.label, color: text))),
                ]),
              ),
            );
          }),
      ]),
    );
  }
}

// ─── carousel, announcement, result, inline edit ────────────────────────────────────────────────────────────

/// Slides to swipe, with dots and arrows (`.k-carousel`). It never moves by itself.
class KashiCarousel extends StatefulWidget {
  const KashiCarousel({super.key, required this.children, required this.height, this.onChanged, this.label});
  final List<Widget> children;
  final double height;
  final ValueChanged<int>? onChanged;
  final String? label;
  @override
  State<KashiCarousel> createState() => _KashiCarouselState();
}

class _KashiCarouselState extends State<KashiCarousel> {
  final _c = PageController();
  int _at = 0;

  @override
  void didUpdateWidget(KashiCarousel old) {
    super.didUpdateWidget(old);
    // a slide was removed while the last one was on screen
    _at = _at.clamp(0, math.max(0, widget.children.length - 1));
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  void _go(int i) => kashiStill(context) ? _c.jumpToPage(i) : _c.animateToPage(i, duration: KashiMotion.slow, curve: KashiMotion.standard);

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), n = widget.children.length, rtl = Directionality.of(context) == TextDirection.rtl;
    if (n == 0) return const SizedBox.shrink();
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.label,
      value: s.slide(kashiDigits(context, _at + 1), kashiDigits(context, n)),
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(m.radiusXl),
          child: SizedBox(
            height: widget.height,
            child: PageView(
              controller: _c,
              onPageChanged: (i) {
                setState(() => _at = i);
                widget.onChanged?.call(i);
              },
              children: widget.children,
            ),
          ),
        ),
        if (n > 1)
          Padding(
            padding: const EdgeInsets.only(top: KashiSpace.s2),
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              KashiIconAction(glyph: rtl ? GlyphShape.chevronRight : GlyphShape.chevronLeft, label: s.prev, onTap: _at > 0 ? () => _go(_at - 1) : null),
              Flexible(
                child: ExcludeSemantics(
                  child: Wrap(alignment: WrapAlignment.center, spacing: KashiSpace.s1_5, runSpacing: KashiSpace.s1_5, children: [
                    for (var i = 0; i < n; i++) AnimatedContainer(duration: KashiMotion.normal, width: i == _at ? 20 : 8, height: 8, decoration: BoxDecoration(color: i == _at ? k.bgBrand : k.borderPrimary, borderRadius: BorderRadius.circular(m.radiusFull))),
                  ]),
                ),
              ),
              KashiIconAction(glyph: rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, label: s.next, onTap: _at < n - 1 ? () => _go(_at + 1) : null),
            ]),
          ),
      ]),
    );
  }
}

enum KashiAnnouncementTone { brand, dark, subtle }

/// A thin line over the whole app (`.k-announce`).
class KashiAnnouncementBar extends StatefulWidget {
  const KashiAnnouncementBar(this.text, {super.key, this.tone = KashiAnnouncementTone.brand, this.actionLabel, this.onAction, this.dismissible = true, this.onClose});
  final String text;
  final KashiAnnouncementTone tone;
  final String? actionLabel;
  final VoidCallback? onAction, onClose;
  final bool dismissible;
  @override
  State<KashiAnnouncementBar> createState() => _KashiAnnouncementBarState();
}

class _KashiAnnouncementBarState extends State<KashiAnnouncementBar> {
  bool _closed = false;
  @override
  Widget build(BuildContext context) {
    if (_closed) return const SizedBox.shrink();
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final (Color bg, Color fg) = switch (widget.tone) {
      KashiAnnouncementTone.brand => (k.bgBrand, k.textOnBrand),
      KashiAnnouncementTone.dark => (k.textPrimary, k.bgPrimary),
      KashiAnnouncementTone.subtle => (k.bgBrandSubtle, k.textPrimary),
    };
    return Semantics(
      container: true,
      label: s.bannerLabel,
      child: Container(
        color: bg,
        padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s3, vertical: KashiSpace.s1_5),
        child: Row(children: [
          Expanded(
            child: Wrap(alignment: WrapAlignment.center, crossAxisAlignment: WrapCrossAlignment.center, spacing: KashiSpace.s3, children: [
              Text(widget.text, textAlign: TextAlign.center, style: m.text(KashiText.label, color: fg)),
              if (widget.actionLabel != null)
                KashiPressable(
                  onTap: widget.onAction,
                  semantics: (c) => Semantics(button: true, label: widget.actionLabel, onTap: widget.onAction, child: ExcludeSemantics(child: c)),
                  builder: (_, hover, focus, __) => Container(
                    padding: const EdgeInsets.symmetric(vertical: KashiSpace.s1),
                    decoration: BoxDecoration(borderRadius: BorderRadius.circular(m.radiusSm), boxShadow: focus ? [BoxShadow(color: fg.withValues(alpha: 0.4), spreadRadius: 2)] : null),
                    child: Text(widget.actionLabel!, style: m.text(KashiText.label, color: fg).copyWith(fontWeight: KashiWeight.semibold, decoration: TextDecoration.underline, decorationColor: fg, decorationThickness: hover ? 2 : 1)),
                  ),
                ),
            ]),
          ),
          if (widget.dismissible)
            KashiIconAction(
              glyph: GlyphShape.close,
              label: s.closeBanner,
              color: fg,
              fill: Colors.transparent,
              onTap: () {
                setState(() => _closed = true);
                widget.onClose?.call();
              },
            ),
        ]),
      ),
    );
  }
}

enum KashiResultStatus { success, error, info, warning }

/// The end of a task: what happened and what to do next (`.k-result`).
class KashiResult extends StatelessWidget {
  const KashiResult({super.key, required this.status, required this.title, this.description, this.details, this.actions = const [], this.small = false});
  final KashiResultStatus status;
  final String title;
  final String? description;
  final Widget? details;
  final List<Widget> actions;
  final bool small;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final (Color bg, Color fg, GlyphShape g) = switch (status) {
      KashiResultStatus.success => (k.bgSuccessSubtle, k.textSuccess, GlyphShape.check),
      KashiResultStatus.error => (k.bgErrorSubtle, k.textError, GlyphShape.close),
      KashiResultStatus.info => (k.bgInfoSubtle, k.textInfo, GlyphShape.info),
      KashiResultStatus.warning => (k.bgWarningSubtle, k.textWarning, GlyphShape.warning),
    };
    final d = small ? 48.0 : 72.0;
    return Center(
      child: Padding(
        padding: EdgeInsets.all(small ? KashiSpace.s4 : KashiSpace.s8),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          ExcludeSemantics(child: Container(width: d, height: d, alignment: Alignment.center, decoration: BoxDecoration(color: bg, shape: BoxShape.circle), child: KashiGlyph(g, size: d * 0.45, color: fg))),
          const SizedBox(height: KashiSpace.s4),
          Semantics(header: true, liveRegion: true, child: Text(title, textAlign: TextAlign.center, style: m.text(small ? KashiText.title : KashiText.heading, color: k.textPrimary))),
          if (description != null) Padding(padding: const EdgeInsets.only(top: KashiSpace.s2), child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 420), child: Text(description!, textAlign: TextAlign.center, style: m.text(KashiText.bodySm, color: k.textTertiary)))),
          if (details != null) Padding(padding: const EdgeInsets.only(top: KashiSpace.s5), child: details!),
          if (actions.isNotEmpty) Padding(padding: const EdgeInsets.only(top: KashiSpace.s6), child: Wrap(alignment: WrapAlignment.center, spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: actions)),
        ]),
      ),
    );
  }
}

/// Text that turns into a field when tapped: Enter saves, Esc puts the old text back (`.k-inline-edit`).
class KashiInlineEdit extends StatefulWidget {
  const KashiInlineEdit({super.key, required this.value, required this.onSave, this.label, this.placeholder});
  final String value;

  /// when it throws, the field stays open with the typed text
  final FutureOr<void> Function(String value) onSave;
  final String? label, placeholder;
  @override
  State<KashiInlineEdit> createState() => _KashiInlineEditState();
}

class _KashiInlineEditState extends State<KashiInlineEdit> {
  final _c = TextEditingController();
  bool _editing = false, _busy = false, _failed = false;
  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  void _start() => setState(() {
        _c.text = widget.value;
        _editing = true;
        _failed = false;
      });

  Future<void> _save() async {
    if (_busy) return;
    final v = _c.text.trim();
    if (v == widget.value) return setState(() => _editing = false);
    setState(() => _busy = true);
    try {
      await widget.onSave(v);
      _editing = false;
      _failed = false;
    } catch (_) {
      _failed = true;
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), style = m.text(KashiText.body, color: k.textPrimary);
    if (!_editing) {
      final empty = widget.value.isEmpty, shown = empty ? widget.placeholder ?? s.notRecorded : widget.value;
      return KashiPressable(
        onTap: _start,
        semantics: (c) => Semantics(button: true, label: '${widget.label ?? s.edit}${s.listSeparator}$shown', onTap: _start, child: ExcludeSemantics(child: c)),
        builder: (_, hover, focus, __) => Container(
          padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2, vertical: KashiSpace.s1_5),
          decoration: BoxDecoration(color: hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
          child: Row(mainAxisSize: MainAxisSize.min, children: [Flexible(child: Text(shown, style: empty ? style.copyWith(color: k.textQuaternary) : style)), const SizedBox(width: KashiSpace.s2), KashiGlyph(GlyphShape.pencil, size: 16, color: hover ? k.textSecondary : k.textQuaternary)]),
        ),
      );
    }
    return CallbackShortcuts(
      bindings: {const SingleActivator(LogicalKeyboardKey.escape): () => setState(() => _editing = false)},
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        Row(children: [
          Expanded(child: Semantics(label: widget.label, child: TextField(controller: _c, autofocus: true, enabled: !_busy, style: style, onSubmitted: (_) => _save()))),
          KashiIconAction(glyph: GlyphShape.check, label: s.save, color: k.textBrand, onTap: _busy ? null : _save),
          KashiIconAction(glyph: GlyphShape.close, label: s.cancel, onTap: _busy ? null : () => setState(() => _editing = false)),
        ]),
        if (_failed) Semantics(liveRegion: true, child: Text(s.actionFailed, style: m.text(KashiText.hint, color: k.textError))),
      ]),
    );
  }
}
