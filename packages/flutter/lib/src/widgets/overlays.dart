import 'dart:async';
import 'dart:math' as math;
import 'dart:ui' show ImageFilter;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';

import '../theme.dart';
import '../tokens.g.dart';
import 'controls.dart' show kashiLine;
import 'fields.dart';
import 'shared.dart';
import 'surfaces.dart';

/// `.k-dialog--sm | --md | --lg`: 24, 30 and 42rem.
enum KashiDialogSize { sm, md, lg }

/// `.k-dialog` sizes on the web.
double kashiDialogWidth(KashiDialogSize s) => switch (s) {
      KashiDialogSize.sm => KashiComponent.dialogSizeSm,
      KashiDialogSize.md => KashiComponent.dialogWidthMd,
      KashiDialogSize.lg => KashiComponent.dialogSizeLg,
    };

/// The small icon button in the corner of dialogs, toasts and banners (`.k-btn--tertiary.k-btn--icon.k-btn--sm`).
class KashiCloseButton extends StatelessWidget {
  const KashiCloseButton({super.key, required this.onPressed, this.label, this.size = KashiButtonSize.sm});
  final VoidCallback onPressed;
  final String? label;
  final KashiButtonSize size;
  @override
  Widget build(BuildContext context) {
    final button = Semantics(
      label: label ?? KashiStrings.of(context).close,
      child: KashiButton(
          variant: KashiButtonVariant.tertiary,
          size: size,
          square: true,
          onPressed: onPressed,
          child: KashiGlyph(GlyphShape.close, size: KashiControl.actionIconSize, color: context.kashi.textSecondary)),
    );
    // a toaster put in MaterialApp.builder sits above the Navigator, where there is no Overlay for a tooltip
    return Overlay.maybeOf(context) == null ? button : Tooltip(message: label ?? KashiStrings.of(context).close, excludeFromSemantics: true, child: button);
  }
}

/// The contents of Kashi's dialog, the same as `.k-dialog`: radius 2xl, a hairline border, shadow 2xl; a header
/// (an optional 48px icon in a soft halo, the title role and a tertiary description, a close button), a body
/// 20px under it and a footer of actions at the end, 24px padding throughout. Under 480px the actions stack
/// full-width, the primary one on top. Show it with [showKashiDialog].
class KashiDialog extends StatelessWidget {
  const KashiDialog({super.key, this.title, this.description, this.icon, this.danger = false, this.child, this.actions, this.showClose = true, this.size = KashiDialogSize.md, this.width});
  final String? title, description;
  final IconData? icon;
  final bool danger, showClose;
  final Widget? child;
  final List<Widget>? actions;
  final KashiDialogSize size;
  final double? width;

  @override
  Widget build(BuildContext context) {
    // the part of the screen the keyboard leaves free (showKashiDialog moves the dialog into it)
    final k = context.kashi, m = KashiMetrics.of(context), full = MediaQuery.sizeOf(context);
    final screen = Size(full.width, math.max(KashiSpace.s24, full.height - MediaQuery.viewInsetsOf(context).bottom - MediaQuery.paddingOf(context).vertical));
    const p = KashiSpace.s6;
    final narrow = screen.width <= KashiBreakpoint.xs;
    final subtle = danger ? k.bgErrorSubtle : k.bgBrandSubtle;
    final hasHeader = title != null || description != null || icon != null || showClose;
    return Semantics(
      scopesRoute: true,
      namesRoute: true,
      explicitChildNodes: true,
      label: title,
      child: Container(
        width: math.min(width ?? kashiDialogWidth(size), screen.width - KashiSpace.s8),
        constraints: BoxConstraints(maxHeight: screen.height - KashiSpace.s8),
        decoration: BoxDecoration(
          color: k.bgElevated,
          borderRadius: BorderRadius.circular(m.radiusXxl),
          border: Border.all(color: k.borderSecondary),
          boxShadow: KashiShadows.of(context).xxl,
        ),
        clipBehavior: Clip.antiAlias,
        child: Material(
          type: MaterialType.transparency,
          child: SingleChildScrollView(
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
              if (hasHeader)
                Padding(
                  padding: const EdgeInsets.fromLTRB(p, p, p, 0),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    if (icon != null) ...[
                      Container(
                        width: KashiComponent.dialogIcon,
                        height: KashiComponent.dialogIcon,
                        decoration: BoxDecoration(
                          color: subtle,
                          shape: BoxShape.circle,
                          // 0 0 0 8px color-mix(in srgb, <subtle> 50%, transparent)
                          boxShadow: [BoxShadow(color: subtle.withValues(alpha: subtle.a * 0.5), spreadRadius: KashiSpace.s2)],
                        ),
                        child: Icon(icon, size: KashiSpace.s6, color: danger ? k.textError : k.textBrand),
                      ),
                      const SizedBox(width: KashiSpace.s4),
                    ],
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.only(top: KashiSpace.s1),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                          if (title != null) Semantics(header: true, child: Text(title!, style: m.text(KashiText.title, color: k.textPrimary))),
                          if (title != null && description != null) const SizedBox(height: KashiSpace.s1),
                          if (description != null) Text(description!, style: m.text(KashiText.bodySm, color: k.textTertiary)),
                        ]),
                      ),
                    ),
                    if (showClose) ...[
                      const SizedBox(width: KashiSpace.s4),
                      // .k-dialog__close: margin-block -0.25rem, margin-inline-end -0.5rem
                      KashiBleed(block: KashiSpace.s1, inlineEnd: KashiSpace.s2, child: KashiCloseButton(onPressed: () => Navigator.maybePop(context))),
                    ],
                  ]),
                ),
              if (child != null)
                Padding(
                  padding: EdgeInsets.fromLTRB(p, hasHeader ? KashiSpace.s5 : p, p, actions == null ? p : 0),
                  child: DefaultTextStyle.merge(style: m.text(KashiText.body, color: k.textPrimary), child: child!),
                ),
              if (actions != null)
                Padding(
                  padding: const EdgeInsets.fromLTRB(p, KashiSpace.s6, p, p),
                  child: narrow
                      ? Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                          for (final (i, a) in actions!.reversed.indexed) ...[if (i > 0) const SizedBox(height: KashiSpace.s3), a],
                        ])
                      : Wrap(alignment: WrapAlignment.end, spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: actions!),
                ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// A negative margin, like the web's `margin-block: -b; margin-inline-end: -e` on the close buttons: the child
/// keeps its size but takes [block] less room above and below and [inlineEnd] less at its end.
class KashiBleed extends StatelessWidget {
  const KashiBleed({super.key, required this.child, this.block = 0, this.inlineEnd = 0});
  final Widget child;
  final double block, inlineEnd;
  @override
  Widget build(BuildContext context) => _Bleed(block: block, inlineEnd: inlineEnd, rtl: Directionality.of(context) == TextDirection.rtl, child: child);
}

class _Bleed extends SingleChildRenderObjectWidget {
  const _Bleed({required super.child, required this.block, required this.inlineEnd, required this.rtl});
  final double block, inlineEnd;
  final bool rtl;
  @override
  _RenderBleed createRenderObject(BuildContext context) => _RenderBleed(block, inlineEnd, rtl);
  @override
  void updateRenderObject(BuildContext context, _RenderBleed r) => r
    ..block = block
    ..inlineEnd = inlineEnd
    ..rtl = rtl;
}

class _RenderBleed extends RenderShiftedBox {
  _RenderBleed(this._block, this._inlineEnd, this._rtl) : super(null);
  double _block, _inlineEnd;
  bool _rtl;
  set block(double v) {
    if (v == _block) return;
    _block = v;
    markNeedsLayout();
  }

  set inlineEnd(double v) {
    if (v == _inlineEnd) return;
    _inlineEnd = v;
    markNeedsLayout();
  }

  set rtl(bool v) {
    if (v == _rtl) return;
    _rtl = v;
    markNeedsLayout();
  }

  @override
  void performLayout() {
    final c = child!..layout(constraints.loosen(), parentUsesSize: true);
    size = constraints.constrain(Size(math.max(0, c.size.width - _inlineEnd), math.max(0, c.size.height - 2 * _block)));
    (c.parentData! as BoxParentData).offset = Offset(_rtl ? -_inlineEnd : 0, -_block);
  }

  @override
  bool hitTest(BoxHitTestResult result, {required Offset position}) {
    final c = child!;
    final o = (c.parentData! as BoxParentData).offset;
    return result.addWithPaintOffset(offset: o, position: position, hitTest: (r, p) => c.hitTest(r, position: p));
  }
}

Color _backdrop(BuildContext context) => context.kashi.backdrop;

/// Lifts a dialog or sheet over the on-screen keyboard, so the field being typed in stays visible.
class _AboveKeyboard extends StatelessWidget {
  const _AboveKeyboard({required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => AnimatedPadding(
        padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
        duration: kashiStill(context) ? Duration.zero : KashiMotion.fast,
        curve: KashiMotion.standard,
        child: child,
      );
}

/// SafeArea hides the padding it used from its child; the dialog still needs it for its own height limit.
class _KeepPadding extends StatelessWidget {
  const _KeepPadding(this.from, {required this.child});
  final BuildContext from;
  final Widget child;
  @override
  Widget build(BuildContext context) => MediaQuery(data: MediaQuery.of(from), child: child);
}

/// A modal route with its own exit duration (the web's exits are quicker than its entrances).
Future<T?> _overlayRoute<T>(BuildContext context,
    {required bool barrierDismissible,
    required String barrierLabel,
    required Color barrierColor,
    required Duration transitionDuration,
    required Duration reverseTransitionDuration,
    required RoutePageBuilder pageBuilder,
    required RouteTransitionsBuilder transitionBuilder}) {
  return Navigator.of(context, rootNavigator: true).push<T>(PageRouteBuilder<T>(
    opaque: false,
    barrierDismissible: barrierDismissible,
    barrierLabel: barrierLabel,
    barrierColor: barrierColor,
    transitionDuration: transitionDuration,
    reverseTransitionDuration: reverseTransitionDuration,
    pageBuilder: pageBuilder,
    transitionsBuilder: transitionBuilder,
  ));
}

/// Opens a [KashiDialog] (or any widget) the way the web opens `.k-dialog`: a blurred `--k-backdrop`, the
/// `k-dialog-in` entrance (opacity, 0.96 scale and 8px rise over --k-duration-normal with the emphasized curve),
/// a quicker exit, Esc and a tap outside to close, and focus trapped inside.
Future<T?> showKashiDialog<T>(BuildContext context, {required WidgetBuilder builder, bool barrierDismissible = true}) {
  return _overlayRoute<T>(
    context,
    barrierDismissible: barrierDismissible,
    barrierLabel: KashiStrings.of(context).close,
    barrierColor: Colors.transparent,
    transitionDuration: KashiMotion.normal,
    reverseTransitionDuration: KashiMotion.fast,
    pageBuilder: (ctx, _, __) => _AboveKeyboard(child: SafeArea(child: Center(child: _KeepPadding(ctx, child: Builder(builder: builder))))),
    transitionBuilder: (ctx, a, _, child) {
      final closing = a.status == AnimationStatus.reverse;
      // k-dialog-in: from opacity 0, scale 0.96, 8px down; k-dialog-out: to opacity 0, scale 0.97, 6px down
      final t = closing ? KashiMotion.exit.transform(a.value) : KashiMotion.emphasized.transform(a.value);
      final scale = closing ? 0.97 : 0.96, drop = closing ? KashiSpace.s1_5 : KashiSpace.s2;
      return Stack(children: [
        Positioned.fill(
          child: IgnorePointer(
            child: Opacity(
              opacity: KashiMotion.standard.transform(a.value),
              child: BackdropFilter(filter: ImageFilter.blur(sigmaX: KashiSpace.s1 / 2, sigmaY: KashiSpace.s1 / 2), child: ColoredBox(color: _backdrop(ctx))),
            ),
          ),
        ),
        Opacity(
          opacity: a.value.clamp(0, 1),
          child: Transform.translate(offset: Offset(0, (1 - t) * drop), child: Transform.scale(scale: scale + (1 - scale) * t, child: child)),
        ),
      ]);
    },
  );
}

/// Asks a yes/no question in a [KashiDialog] (danger variant for destructive actions); true when confirmed.
Future<bool> showKashiConfirm(BuildContext context, {required String title, String? description, required String confirmLabel, String? cancelLabel, bool danger = false, IconData? icon}) async {
  final s = KashiStrings.of(context);
  final ok = await showKashiDialog<bool>(
    context,
    builder: (ctx) => KashiDialog(
      title: title,
      description: description,
      danger: danger,
      icon: icon,
      size: KashiDialogSize.sm,
      actions: [
        KashiButton(label: cancelLabel ?? s.cancel, onPressed: () => Navigator.pop(ctx, false)),
        KashiButton(label: confirmLabel, variant: danger ? KashiButtonVariant.danger : KashiButtonVariant.primary, onPressed: () => Navigator.pop(ctx, true)),
      ],
    ),
  );
  return ok ?? false;
}

/// `.k-dialog--start` / `--end`: which inline side a drawer comes from (the end is on the left in RTL).
enum KashiDrawerSide { start, end }

/// `.k-drawer--sm` (20rem), default (26rem), `--lg` (36rem), `--full`.
enum KashiDrawerSize { sm, md, lg, full }

/// Opens a side drawer, the same as `.k-dialog--end.k-drawer`: full height, flush with the screen edge, a header
/// with a bottom border, a scrolling body and a footer with a top border; slides in over --k-duration-slow.
Future<T?> showKashiDrawer<T>(BuildContext context,
    {String? title, String? description, required WidgetBuilder builder, List<Widget>? actions, KashiDrawerSide side = KashiDrawerSide.end, KashiDrawerSize size = KashiDrawerSize.md}) {
  final rtl = Directionality.of(context) == TextDirection.rtl;
  // the end is on the left in RTL
  final fromLeft = (side == KashiDrawerSide.end) == rtl;
  return _overlayRoute<T>(
    context,
    barrierDismissible: true,
    barrierLabel: KashiStrings.of(context).close,
    barrierColor: Colors.transparent,
    transitionDuration: KashiMotion.slow,
    reverseTransitionDuration: KashiMotion.normal,
    pageBuilder: (ctx, _, __) {
      final k = ctx.kashi, m = KashiMetrics.of(ctx), screen = MediaQuery.sizeOf(ctx);
      final w = switch (size) {
        KashiDrawerSize.sm => KashiComponent.drawerSizeSm,
        KashiDrawerSize.md => KashiComponent.drawerWidth,
        KashiDrawerSize.lg => KashiComponent.drawerSizeLg,
        KashiDrawerSize.full => screen.width,
      };
      const p = KashiSpace.s6;
      final edge = BorderSide(color: k.borderSecondary);
      return Align(
        alignment: fromLeft ? Alignment.centerLeft : Alignment.centerRight,
        child: Semantics(
          scopesRoute: true,
          namesRoute: true,
          explicitChildNodes: true,
          label: title,
          child: Container(
            width: math.min(w, screen.width),
            height: screen.height,
            padding: EdgeInsets.only(top: MediaQuery.paddingOf(ctx).top, bottom: math.max(MediaQuery.paddingOf(ctx).bottom, MediaQuery.viewInsetsOf(ctx).bottom)),
            decoration: BoxDecoration(
              color: k.bgElevated,
              border: fromLeft ? Border(right: edge) : Border(left: edge),
              boxShadow: KashiShadows.of(ctx).xxl,
            ),
            child: Material(
              type: MaterialType.transparency,
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Container(
                  padding: const EdgeInsets.fromLTRB(p, p, p, KashiSpace.s4),
                  decoration: BoxDecoration(border: Border(bottom: edge)),
                  child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.only(top: KashiSpace.s1),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                          if (title != null) Semantics(header: true, child: Text(title, style: m.text(KashiText.title, color: k.textPrimary))),
                          if (title != null && description != null) const SizedBox(height: KashiSpace.s1),
                          if (description != null) Text(description, style: m.text(KashiText.bodySm, color: k.textTertiary)),
                        ]),
                      ),
                    ),
                    const SizedBox(width: KashiSpace.s4),
                    KashiBleed(block: KashiSpace.s1, inlineEnd: KashiSpace.s2, child: KashiCloseButton(onPressed: () => Navigator.maybePop(ctx))),
                  ]),
                ),
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(p, KashiSpace.s5, p, p),
                    child: DefaultTextStyle.merge(style: m.text(KashiText.body, color: k.textPrimary), child: Builder(builder: builder)),
                  ),
                ),
                if (actions != null)
                  Container(
                    padding: const EdgeInsets.fromLTRB(p, KashiSpace.s4, p, p),
                    decoration: BoxDecoration(border: Border(top: edge)),
                    child: Wrap(alignment: WrapAlignment.end, spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: actions),
                  ),
              ]),
            ),
          ),
        ),
      );
    },
    transitionBuilder: (ctx, a, _, child) {
      final t = KashiMotion.standard.transform(a.value);
      return Stack(children: [
        Positioned.fill(
          child: IgnorePointer(
            child: Opacity(
              opacity: t,
              child: BackdropFilter(filter: ImageFilter.blur(sigmaX: KashiSpace.s1 / 2, sigmaY: KashiSpace.s1 / 2), child: ColoredBox(color: _backdrop(ctx))),
            ),
          ),
        ),
        FractionalTranslation(translation: Offset((1 - t) * (fromLeft ? -1 : 1), 0), child: child),
      ]);
    },
  );
}

/// Opens a bottom sheet, the same as `.k-dialog--bottom.k-sheet`: up to 40rem wide, round top corners (2xl),
/// a real 44 × 24 grab handle (a 4px bar that widens on hover), drag down to close, up to 90% of the screen.
Future<T?> showKashiBottomSheet<T>(BuildContext context, {String? title, String? description, required WidgetBuilder builder, List<Widget>? actions}) {
  return _overlayRoute<T>(
    context,
    barrierDismissible: true,
    barrierLabel: KashiStrings.of(context).close,
    barrierColor: Colors.transparent,
    transitionDuration: KashiMotion.slow,
    reverseTransitionDuration: KashiMotion.normal,
    pageBuilder: (ctx, _, __) => _AboveKeyboard(child: Align(alignment: Alignment.bottomCenter, child: _Sheet(title: title, description: description, builder: builder, actions: actions))),
    transitionBuilder: (ctx, a, _, child) {
      final t = KashiMotion.standard.transform(a.value);
      return Stack(children: [
        Positioned.fill(
          child: IgnorePointer(
            child: Opacity(
              opacity: t,
              child: BackdropFilter(filter: ImageFilter.blur(sigmaX: KashiSpace.s1 / 2, sigmaY: KashiSpace.s1 / 2), child: ColoredBox(color: _backdrop(ctx))),
            ),
          ),
        ),
        FractionalTranslation(translation: Offset(0, 1 - t), child: child),
      ]);
    },
  );
}

class _Sheet extends StatefulWidget {
  const _Sheet({this.title, this.description, required this.builder, this.actions});
  final String? title, description;
  final WidgetBuilder builder;
  final List<Widget>? actions;
  @override
  State<_Sheet> createState() => _SheetState();
}

class _SheetState extends State<_Sheet> {
  double _drag = 0;
  bool _hover = false, _dragging = false;
  // sheet.css .k-sheet__handle: 2.75rem × 1.5rem, a 4px bar inset 0.25rem (0 on hover or while dragging)
  static const double _handleW = KashiSpace.s10 + KashiSpace.s1, _handleH = KashiSpace.s6, _bar = KashiSpace.s1;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), screen = MediaQuery.sizeOf(context), s = KashiStrings.of(context);
    const p = KashiSpace.s6;
    final r = Radius.circular(m.radiusXxl);
    final edge = BorderSide(color: k.borderSecondary);
    return Transform.translate(
      offset: Offset(0, _drag),
      child: Container(
        width: math.min(KashiComponent.dialogWidthLg, screen.width),
        constraints: BoxConstraints(maxHeight: math.min(screen.height * 0.9, screen.height - MediaQuery.viewInsetsOf(context).bottom - MediaQuery.paddingOf(context).top)),
        decoration: BoxDecoration(
          color: k.bgElevated,
          borderRadius: BorderRadius.only(topLeft: r, topRight: r),
          border: Border(top: edge, left: edge, right: edge),
          boxShadow: KashiShadows.of(context).xxl,
        ),
        clipBehavior: Clip.antiAlias,
        child: Material(
          type: MaterialType.transparency,
          child: Semantics(
            scopesRoute: true,
            namesRoute: true,
            explicitChildNodes: true,
            label: widget.title,
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              MouseRegion(
                cursor: _dragging ? SystemMouseCursors.grabbing : SystemMouseCursors.grab,
                onEnter: (_) => setState(() => _hover = true),
                onExit: (_) => setState(() => _hover = false),
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onVerticalDragStart: (_) => setState(() => _dragging = true),
                  onVerticalDragUpdate: (d) => setState(() => _drag = math.max(0, _drag + d.delta.dy)),
                  onVerticalDragEnd: (d) async {
                    setState(() => _dragging = false);
                    if (_drag > KashiSpace.s24 || (d.primaryVelocity ?? 0) > 700) {
                      final route = ModalRoute.of(context);
                      await Navigator.maybePop(context);
                      // a PopScope kept it open («unsaved changes»): back to its place
                      if (mounted && (route?.isCurrent ?? false)) setState(() => _drag = 0);
                    } else {
                      setState(() => _drag = 0);
                    }
                  },
                  child: Semantics(
                    button: true,
                    label: s.collapseSheet,
                    onTap: () => Navigator.maybePop(context),
                    child: Padding(
                      padding: const EdgeInsets.only(top: KashiSpace.s3),
                      child: Center(
                        child: SizedBox(
                          width: _handleW,
                          height: _handleH,
                          child: Center(
                            child: AnimatedContainer(
                              duration: KashiMotion.fast,
                              curve: KashiMotion.standard,
                              width: _hover || _dragging ? _handleW : _handleW - 2 * KashiSpace.s1,
                              height: _bar,
                              decoration: BoxDecoration(color: _hover || _dragging ? k.textQuaternary : k.borderPrimary, borderRadius: BorderRadius.circular(_bar / 2)),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              if (widget.title != null || widget.description != null)
                Padding(
                  padding: const EdgeInsets.fromLTRB(p, KashiSpace.s1, p, 0),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    if (widget.title != null) Semantics(header: true, child: Text(widget.title!, style: m.text(KashiText.title, color: k.textPrimary))),
                    if (widget.title != null && widget.description != null) const SizedBox(height: KashiSpace.s1),
                    if (widget.description != null) Text(widget.description!, style: m.text(KashiText.bodySm, color: k.textTertiary)),
                  ]),
                ),
              Flexible(
                child: SingleChildScrollView(
                  // without actions the body itself clears the home indicator
                  padding: EdgeInsets.fromLTRB(p, KashiSpace.s5, p, widget.actions == null ? math.max(p, MediaQuery.paddingOf(context).bottom) : p),
                  child: DefaultTextStyle.merge(style: m.text(KashiText.body, color: k.textPrimary), child: Builder(builder: widget.builder)),
                ),
              ),
              if (widget.actions != null)
                Container(
                  padding: EdgeInsets.fromLTRB(p, KashiSpace.s4, p, math.max(p, MediaQuery.paddingOf(context).bottom)),
                  decoration: BoxDecoration(border: Border(top: edge)),
                  child: Wrap(alignment: WrapAlignment.end, spacing: KashiSpace.s3, runSpacing: KashiSpace.s3, children: widget.actions!),
                ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// The tones of toasts, alerts, banners and badges (`--k-text-<tone>` with `--k-bg-<tone>-subtle`).
enum KashiTone { neutral, brand, info, success, warning, error }

/// One toast for [KashiToaster.show].
class KashiToastData {
  KashiToastData({required this.title, this.description, this.tone = KashiTone.neutral, this.actionLabel, this.onAction, this.duration});
  final String title;
  final String? description;
  final KashiTone tone;
  final String? actionLabel;
  final VoidCallback? onAction;

  /// 5 seconds by default, forever when there is an action (like the web)
  final Duration? duration;
  final Key key = UniqueKey();
}

/// `.k-toaster` placement.
enum KashiToastPlacement { topStart, topCenter, topEnd, bottomStart, bottomCenter, bottomEnd }

/// The toast stack, the same as `<Toaster>`: put one above your app (e.g. in `MaterialApp.builder`) and call
/// `KashiToaster.of(context).show(...)` or [showKashiToast]. Toasts are 384px wide, 24px from the corner, 12px apart,
/// at most [max] at once; each closes after 5s with a shrinking 2px bar that pauses on hover, and is announced
/// to screen readers.
class KashiToaster extends StatefulWidget {
  const KashiToaster({super.key, required this.child, this.placement = KashiToastPlacement.bottomEnd, this.max = 5});
  final Widget child;
  final KashiToastPlacement placement;
  final int max;
  static KashiToasterState of(BuildContext context) => context.findAncestorStateOfType<KashiToasterState>()!;
  static KashiToasterState? maybeOf(BuildContext context) => context.findAncestorStateOfType<KashiToasterState>();
  @override
  State<KashiToaster> createState() => KashiToasterState();
}

class KashiToasterState extends State<KashiToaster> {
  final _toasts = <KashiToastData>[];
  final _closing = <Key>{};

  /// Shows a toast and returns its key (for [dismiss]).
  Key show(KashiToastData t) {
    setState(() => _toasts.add(t));
    SemanticsService.sendAnnouncement(View.of(context), [t.title, if (t.description != null) t.description!].join('، '), Directionality.of(context));
    return t.key;
  }

  void dismiss(Key key) {
    if (!_toasts.any((t) => t.key == key) || _closing.contains(key)) return;
    setState(() => _closing.add(key));
    Future.delayed(KashiMotion.normal, () {
      if (!mounted) return;
      setState(() {
        _toasts.removeWhere((t) => t.key == key);
        _closing.remove(key);
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    final screen = MediaQuery.sizeOf(context);
    final top = switch (widget.placement) { KashiToastPlacement.topStart || KashiToastPlacement.topCenter || KashiToastPlacement.topEnd => true, _ => false };
    // @media (max-width: 30rem): 16px from the edges, full width
    final small = screen.width <= KashiBreakpoint.xs;
    final inset = small ? KashiSpace.s4 : KashiSpace.s6;
    final width = small ? screen.width - 2 * inset : math.min(KashiComponent.toastWidth, screen.width - KashiSpace.s8);
    final shown = _toasts.length > widget.max ? _toasts.sublist(_toasts.length - widget.max) : _toasts;
    final h = switch (widget.placement) {
      KashiToastPlacement.topStart || KashiToastPlacement.bottomStart => AlignmentDirectional.centerStart,
      KashiToastPlacement.topCenter || KashiToastPlacement.bottomCenter => AlignmentDirectional.center,
      _ => AlignmentDirectional.centerEnd,
    };
    return Stack(children: [
      widget.child,
      if (shown.isNotEmpty)
        Positioned(
          left: inset,
          right: inset,
          top: top ? inset + MediaQuery.paddingOf(context).top : null,
          bottom: top ? null : inset + math.max(MediaQuery.paddingOf(context).bottom, MediaQuery.viewInsetsOf(context).bottom),
          child: Align(
            alignment: AlignmentDirectional(h.start, 0),
            child: SizedBox(
              width: width,
              child: Semantics(
                container: true,
                label: KashiStrings.of(context).toasts,
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  for (final (i, t) in shown.indexed) ...[
                    if (i > 0) const SizedBox(height: KashiSpace.s3),
                    KashiToast(key: t.key, data: t, fromTop: top, closing: _closing.contains(t.key), onClose: () => dismiss(t.key)),
                  ],
                ]),
              ),
            ),
          ),
        ),
    ]);
  }
}

/// Shows a toast in the nearest [KashiToaster].
Key showKashiToast(BuildContext context, String title, {String? description, KashiTone tone = KashiTone.neutral, String? actionLabel, VoidCallback? onAction, Duration? duration}) =>
    KashiToaster.of(context).show(KashiToastData(title: title, description: description, tone: tone, actionLabel: actionLabel, onAction: onAction, duration: duration));

GlyphShape _toneGlyph(KashiTone t) => switch (t) {
      KashiTone.success => GlyphShape.success,
      KashiTone.warning => GlyphShape.warning,
      KashiTone.error => GlyphShape.error,
      _ => GlyphShape.info,
    };

Color _toneColor(BuildContext context, KashiTone t) {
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

/// One toast, the same as `.k-toast`: 16px padding, radius xl, shadow lg, a 20px tone icon, 14px text
/// (a semibold title over a tertiary description), a close button and the remaining-time bar.
class KashiToast extends StatefulWidget {
  const KashiToast({super.key, required this.data, required this.onClose, this.closing = false, this.fromTop = false});
  final KashiToastData data;
  final VoidCallback onClose;
  final bool closing, fromTop;
  @override
  State<KashiToast> createState() => _KashiToastState();
}

class _KashiToastState extends State<KashiToast> with TickerProviderStateMixin {
  late final Duration? _life = widget.data.duration ?? (widget.data.actionLabel != null ? null : const Duration(seconds: 5));
  late final AnimationController _timer = AnimationController(vsync: this, duration: _life ?? const Duration(seconds: 1));
  late final AnimationController _in = AnimationController(vsync: this, duration: KashiMotion.slow)..forward();
  late final AnimationController _out = AnimationController(vsync: this, duration: KashiMotion.normal);

  @override
  void initState() {
    super.initState();
    if (_life != null) {
      _timer.forward();
      _timer.addStatusListener((s) {
        if (s == AnimationStatus.completed) widget.onClose();
      });
    }
  }

  @override
  void didUpdateWidget(KashiToast old) {
    super.didUpdateWidget(old);
    if (widget.closing && !old.closing) _out.forward();
  }

  @override
  void dispose() {
    _timer.dispose();
    _in.dispose();
    _out.dispose();
    super.dispose();
  }

  void _pause(bool p) {
    if (_life == null) return;
    p ? _timer.stop() : _timer.forward();
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final d = widget.data;
    final accent = _toneColor(context, d.tone);
    final text = kashiLine(m, KashiText.bodySm, KashiFontSize.sm * KashiLeading.normal, color: k.textPrimary);
    final card = Container(
      padding: const EdgeInsets.all(KashiSpace.s4),
      decoration: BoxDecoration(
        color: k.bgElevated,
        borderRadius: BorderRadius.circular(m.radiusXl),
        border: Border.all(color: k.borderSecondary),
        boxShadow: KashiShadows.of(context).lg,
      ),
      foregroundDecoration: null,
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Padding(padding: const EdgeInsets.only(top: KashiSpace.s0_5), child: KashiGlyph(_toneGlyph(d.tone), size: m.controlIconSize, color: accent)),
        const SizedBox(width: KashiSpace.s3),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
            Text(d.title, style: text.copyWith(fontWeight: KashiWeight.semibold)),
            if (d.description != null) ...[const SizedBox(height: KashiSpace.s0_5), Text(d.description!, style: text.copyWith(color: k.textTertiary))],
            if (d.actionLabel != null) ...[
              const SizedBox(height: KashiSpace.s2),
              KashiButton(
                size: KashiButtonSize.sm,
                label: d.actionLabel,
                onPressed: () {
                  d.onAction?.call();
                  widget.onClose();
                },
              ),
            ],
          ]),
        ),
        const SizedBox(width: KashiSpace.s3),
        // .k-toast__close: margin -0.375rem (block and inline end)
        KashiBleed(block: KashiSpace.s1_5, inlineEnd: KashiSpace.s1_5, child: KashiCloseButton(label: KashiStrings.of(context).closeToast, onPressed: widget.onClose)),
      ]),
    );
    return MouseRegion(
      onEnter: (_) => _pause(true),
      onExit: (_) => _pause(false),
      child: Focus(
        canRequestFocus: false,
        skipTraversal: true,
        onFocusChange: _pause,
        child: AnimatedBuilder(
          animation: Listenable.merge([_in, _out]),
          builder: (context, child) {
            // k-toast-in: opacity 0, 12px (from the top: -12px), 0.97 → k-toast-out: opacity 0, 8px, 0.97
            final i = KashiMotion.emphasized.transform(_in.value), o = KashiMotion.standard.transform(_out.value);
            final dy = (1 - i) * KashiSpace.s3 * (widget.fromTop ? -1 : 1) + o * KashiSpace.s2;
            final sc = 1 - (1 - i) * 0.03 - o * 0.03;
            return Opacity(opacity: (_in.value * (1 - _out.value)).clamp(0, 1), child: Transform.translate(offset: Offset(0, dy), child: Transform.scale(scale: sc, child: child)));
          },
          child: ClipRRect(
            borderRadius: BorderRadius.circular(m.radiusXl),
            child: Stack(children: [
              card,
              if (_life != null)
                Positioned(
                  left: 0,
                  right: 0,
                  bottom: 0,
                  child: AnimatedBuilder(
                    animation: _timer,
                    builder: (_, __) => Align(
                      // transform-origin: right in RTL (the start), left in LTR
                      alignment: AlignmentDirectional.centerStart,
                      child: FractionallySizedBox(widthFactor: 1 - _timer.value, child: Container(height: KashiSpace.s0_5, color: accent.withValues(alpha: 0.6))),
                    ),
                  ),
                ),
            ]),
          ),
        ),
      ),
    );
  }
}

/// `.k-tooltip` placement.
enum KashiTooltipPlacement { top, bottom, start, end }

/// Kashi's tooltip, the same as `.k-tooltip`: `text-primary` background with `bg-primary` text, 12/500 at
/// line-height 1.6, 6 × 12 padding, radius md, a 5px arrow, 8px from the target, at most 256px wide. Opens on hover
/// after 300ms or on keyboard focus at once, closes 100ms after leaving, and Esc closes it (WCAG 1.4.13).
class KashiTooltip extends StatefulWidget {
  const KashiTooltip(
      {super.key,
      required this.message,
      required this.child,
      this.title,
      this.placement = KashiTooltipPlacement.top,
      this.delay = const Duration(milliseconds: 300),
      this.closeDelay = const Duration(milliseconds: 100),
      this.shortcut});
  final String message;

  /// a bold first line: `.k-tooltip--rich`
  final String? title;

  /// a key hint beside the text: `.k-tooltip__kbd`
  final String? shortcut;
  final Widget child;
  final KashiTooltipPlacement placement;
  final Duration delay, closeDelay;

  /// tooltip.css: padding 6 × 12 (rich: 8 × 12), line-height 1.6, arrow 5px, 8px from the target
  static const double gap = KashiSpace.s2, arrow = KashiSpace.s1 + 1;
  @override
  State<KashiTooltip> createState() => _KashiTooltipState();
}

class _KashiTooltipState extends State<KashiTooltip> {
  final _ctl = OverlayPortalController();
  final _link = LayerLink();
  Timer? _timer;

  void _show(Duration wait) {
    _timer?.cancel();
    _timer = Timer(wait, () => mounted ? setState(_ctl.show) : null);
  }

  void _hide([Duration? wait]) {
    _timer?.cancel();
    _timer = Timer(wait ?? Duration.zero, () => mounted ? setState(_ctl.hide) : null);
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final p = widget.placement;
    final side = switch (p) {
      KashiTooltipPlacement.top => AxisDirection.up,
      KashiTooltipPlacement.bottom => AxisDirection.down,
      KashiTooltipPlacement.start => rtl ? AxisDirection.right : AxisDirection.left,
      KashiTooltipPlacement.end => rtl ? AxisDirection.left : AxisDirection.right,
    };
    final (Alignment target, Alignment follower, Offset off) = switch (side) {
      AxisDirection.up => (Alignment.topCenter, Alignment.bottomCenter, const Offset(0, -KashiTooltip.gap + KashiTooltip.arrow)),
      AxisDirection.down => (Alignment.bottomCenter, Alignment.topCenter, const Offset(0, KashiTooltip.gap - KashiTooltip.arrow)),
      AxisDirection.left => (Alignment.centerLeft, Alignment.centerRight, const Offset(-KashiTooltip.gap + KashiTooltip.arrow, 0)),
      AxisDirection.right => (Alignment.centerRight, Alignment.centerLeft, const Offset(KashiTooltip.gap - KashiTooltip.arrow, 0)),
    };
    return Semantics(
      tooltip: widget.title == null ? widget.message : '${widget.title}، ${widget.message}',
      child: CallbackShortcuts(
        bindings: {const SingleActivator(LogicalKeyboardKey.escape): () => _hide()},
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onFocusChange: (f) => f ? _show(Duration.zero) : _hide(),
          child: MouseRegion(
            onEnter: (_) => _show(widget.delay),
            onExit: (_) => _hide(widget.closeDelay),
            child: GestureDetector(
              behavior: HitTestBehavior.translucent,
              onLongPress: () => _show(Duration.zero),
              onLongPressUp: () => _hide(const Duration(seconds: 1)),
              child: OverlayPortal(
                controller: _ctl,
                overlayChildBuilder: (ctx) => CompositedTransformFollower(
                  link: _link,
                  targetAnchor: target,
                  followerAnchor: follower,
                  offset: off,
                  child:
                      Align(alignment: follower, child: IgnorePointer(child: ExcludeSemantics(child: _TipBubble(side: side, message: widget.message, title: widget.title, shortcut: widget.shortcut)))),
                ),
                child: CompositedTransformTarget(link: _link, child: widget.child),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _TipBubble extends StatelessWidget {
  const _TipBubble({required this.side, required this.message, this.title, this.shortcut});
  final AxisDirection side;
  final String message;
  final String? title, shortcut;
  // tooltip.css: line-height 1.6
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final bg = k.textPrimary, fg = k.bgPrimary;
    final base = m.text(KashiText.caption, color: fg).copyWith(height: KashiLeading.cozy, leadingDistribution: TextLeadingDistribution.even);
    final rich = title != null;
    Widget body = rich
        ? Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
            Text(title!, style: base.copyWith(fontWeight: KashiWeight.semibold)),
            const SizedBox(height: KashiSpace.s0_5),
            Opacity(opacity: 0.85, child: Text(message, style: base.copyWith(fontWeight: KashiWeight.regular))),
            if (shortcut != null) ...[const SizedBox(height: KashiSpace.s0_5), _Kbd(shortcut!, color: fg, style: base)],
          ])
        : shortcut == null
            ? Text(message, textAlign: TextAlign.center, style: base)
            : Row(mainAxisSize: MainAxisSize.min, children: [Flexible(child: Text(message, style: base)), const SizedBox(width: KashiSpace.s2), _Kbd(shortcut!, color: fg, style: base)]);
    final bubble = Container(
      constraints: const BoxConstraints(maxWidth: KashiComponent.tooltipMaxWidth),
      padding: EdgeInsets.symmetric(vertical: rich ? KashiSpace.s2 : KashiSpace.s1_5, horizontal: KashiSpace.s3),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: KashiShadows.of(context).lg),
      child: body,
    );
    final arrow = CustomPaint(
        size: side == AxisDirection.up || side == AxisDirection.down ? const Size(2 * KashiTooltip.arrow, KashiTooltip.arrow) : const Size(KashiTooltip.arrow, 2 * KashiTooltip.arrow),
        painter: _Arrow(side, bg));
    final children = switch (side) {
      AxisDirection.up => [bubble, arrow],
      AxisDirection.down => [arrow, bubble],
      AxisDirection.left => [bubble, arrow],
      AxisDirection.right => [arrow, bubble],
    };
    // the arrow sits inside the 8px gap (::after at 100% of the bubble), so the follower offset is gap − arrow
    // k-tip-in: from opacity 0 and 3px lower, over --k-duration-fast
    final vertical = side == AxisDirection.up || side == AxisDirection.down;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: KashiMotion.fast,
      curve: KashiMotion.standard,
      builder: (_, t, c) => Opacity(opacity: t, child: Transform.translate(offset: Offset(0, vertical ? (1 - t) * 3 : 0), child: c)),
      child: vertical ? Column(mainAxisSize: MainAxisSize.min, children: children) : Row(mainAxisSize: MainAxisSize.min, textDirection: TextDirection.ltr, children: children),
    );
  }
}

class _Kbd extends StatelessWidget {
  const _Kbd(this.text, {required this.color, required this.style});
  final String text;
  final Color color;
  final TextStyle style;
  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s1),
        decoration: BoxDecoration(color: color.withValues(alpha: 0.16), borderRadius: BorderRadius.circular(KashiMetrics.of(context).radiusSm)),
        child: Text(text, textDirection: TextDirection.ltr, style: style.copyWith(fontFamily: 'monospace')),
      );
}

class _Arrow extends CustomPainter {
  _Arrow(this.side, this.color);
  final AxisDirection side;
  final Color color;
  @override
  void paint(Canvas canvas, Size s) {
    final p = switch (side) {
      AxisDirection.up => (Path()
        ..moveTo(0, 0)
        ..lineTo(s.width, 0)
        ..lineTo(s.width / 2, s.height)),
      AxisDirection.down => (Path()
        ..moveTo(0, s.height)
        ..lineTo(s.width, s.height)
        ..lineTo(s.width / 2, 0)),
      AxisDirection.left => (Path()
        ..moveTo(0, 0)
        ..lineTo(0, s.height)
        ..lineTo(s.width, s.height / 2)),
      AxisDirection.right => (Path()
        ..moveTo(s.width, 0)
        ..lineTo(s.width, s.height)
        ..lineTo(0, s.height / 2)),
    };
    canvas.drawPath(p..close(), Paint()..color = color);
  }

  @override
  bool shouldRepaint(_Arrow o) => o.side != side || o.color != color;
}

/// Kashi's popover, the same as `.k-popover`: 8px ([offset]) under its button (or over it with [above]),
/// 320px wide, 16px padding, radius xl, shadow xl, an optional 14/600 title and tertiary body text. Esc or a tap
/// outside closes it. [builder] gets a `toggle` callback for the button.
class KashiPopover extends StatefulWidget {
  const KashiPopover({super.key, required this.builder, this.title, this.content, this.child, this.width, this.alignEnd = false, this.above = false, this.initiallyOpen = false, this.offset = KashiSpace.s2, this.modal = false});
  final Widget Function(BuildContext context, VoidCallback toggle, bool open) builder;

  /// open from the start, like `defaultOpen` on the web
  final bool initiallyOpen;

  /// the distance from the button
  final double offset;

  /// hides the rest of the page from screen readers while it is open
  final bool modal;
  final String? title;

  /// body text (`.k-popover__body`) …
  final String? content;

  /// … or any widget
  final Widget? child;
  final double? width;
  final bool alignEnd, above;
  @override
  State<KashiPopover> createState() => _KashiPopoverState();
}

class _KashiPopoverState extends State<KashiPopover> {
  late bool _open = widget.initiallyOpen;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    return KashiAnchoredPanel(
      open: _open,
      onClose: () => setState(() => _open = false),
      gap: widget.offset,
      matchWidth: false,
      alignEnd: widget.alignEnd,
      preferUp: widget.above,
      maxHeight: 0,
      width: math.min(widget.width ?? KashiComponent.popoverWidth, MediaQuery.sizeOf(context).width - KashiSpace.s8),
      target: widget.builder(context, () => setState(() => _open = !_open), _open),
      panel: (ctx, _) => BlockSemantics(
        blocking: widget.modal,
        child: FocusScope(
        autofocus: true,
        child: Semantics(
          container: true,
          label: widget.title,
          child: Container(
            padding: const EdgeInsets.all(KashiSpace.s4),
            decoration: kashiPanel(ctx, radius: m.radiusXl, shadow: KashiShadows.of(ctx).xl),
            child: Material(
              type: MaterialType.transparency,
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
                if (widget.title != null) ...[
                  Text(widget.title!, style: kashiLine(m, KashiText.label, KashiFontSize.sm * KashiLeading.normal, color: k.textPrimary, weight: KashiWeight.semibold)),
                  const SizedBox(height: KashiSpace.s1),
                ],
                if (widget.content != null) Text(widget.content!, style: m.text(KashiText.bodySm, color: k.textTertiary)),
                if (widget.child != null) widget.child!,
              ]),
            ),
          ),
        ),
        ),
      ),
    );
  }
}

/// One row of a [KashiMenu].
sealed class KashiMenuEntry {
  const KashiMenuEntry();
}

class KashiMenuItem extends KashiMenuEntry {
  const KashiMenuItem(this.label, {this.onSelected, this.icon, this.shortcut, this.danger = false, this.checked, this.children});
  final String label;

  /// null disables it
  final VoidCallback? onSelected;
  final IconData? icon;
  final String? shortcut;
  final bool danger;

  /// a check column (`.k-menu__check`) for toggles: true / false; null for a plain item
  final bool? checked;

  /// a submenu: a tap, Enter or the arrow key towards the end opens these rows under this one, and the other
  /// arrow closes them. [onSelected] is not used.
  final List<KashiMenuItem>? children;

  bool get _enabled => children?.isNotEmpty ?? onSelected != null;
}

class KashiMenuDivider extends KashiMenuEntry {
  const KashiMenuDivider();
}

class KashiMenuLabel extends KashiMenuEntry {
  const KashiMenuLabel(this.label);
  final String label;
}

/// Kashi's dropdown menu, the same as `.k-menu`: 6px under its button, at least 192px wide, up to 352px tall,
/// 6px padding, radius xl, shadow lg; 36px items (14/500, an 18px tertiary icon, an LTR shortcut at the end),
/// danger items in red, separators and group labels. ↑↓ Home End move, Enter picks, Esc closes, letters jump.
class KashiMenu extends StatefulWidget {
  const KashiMenu({super.key, required this.items, required this.builder, this.alignEnd = false, this.label});
  final List<KashiMenuEntry> items;
  final Widget Function(BuildContext context, VoidCallback toggle, bool open) builder;
  final bool alignEnd;
  final String? label;
  @override
  State<KashiMenu> createState() => _KashiMenuState();
}

class _KashiMenuState extends State<KashiMenu> {
  bool _open = false;
  int _active = -1;
  final _node = FocusNode();

  // rows by path, to scroll the active one into view with the keyboard
  final _rowKeys = <String, GlobalKey>{};
  void _reveal() => WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted || !_open || _active < 0 || _active >= _rows.length) return;
        final row = _rowKeys[_rows[_active].path]?.currentContext;
        if (row == null) return;
        for (final to in ScrollPositionAlignmentPolicy.values.skip(1)) {
          Scrollable.ensureVisible(row, alignmentPolicy: to);
        }
      });

  // open submenus, by the path of labels
  final _expanded = <String>{};

  // the rows on screen: an open submenu's items come right after it
  List<({KashiMenuEntry e, int depth, String path})> get _rows {
    final out = <({KashiMenuEntry e, int depth, String path})>[];
    void add(List<KashiMenuEntry> list, int depth, String at) {
      for (final (i, e) in list.indexed) {
        final path = '$at/$i';
        out.add((e: e, depth: depth, path: path));
        if (e is KashiMenuItem && e.children != null && _expanded.contains(path)) add(e.children!, depth + 1, path);
      }
    }

    add(widget.items, 0, '');
    return out;
  }

  @override
  void dispose() {
    _node.dispose();
    super.dispose();
  }

  List<int> get _items => [
        for (final (i, r) in _rows.indexed)
          if (r.e case final KashiMenuItem e when e._enabled) i
      ];

  void _toggle() {
    setState(() {
      _open = !_open;
      _expanded.clear();
      _active = _open && _items.isNotEmpty ? _items.first : -1;
    });
    if (_open) WidgetsBinding.instance.addPostFrameCallback((_) => _node.requestFocus());
  }

  void _close() => setState(() => _open = false);

  void _pick(int i) {
    final r = _rows[i], e = r.e;
    if (e is! KashiMenuItem || !e._enabled) return;
    if (e.children != null) return _expand(i, !_expanded.contains(r.path));
    _close();
    e.onSelected!();
  }

  void _expand(int i, bool open) => setState(() {
        final path = _rows[i].path;
        open ? _expanded.add(path) : _expanded.removeWhere((p) => p == path || p.startsWith('$path/'));
        _active = i;
      });

  KeyEventResult _key(FocusNode _, KeyEvent e) {
    if (e is KeyUpEvent) return KeyEventResult.ignored;
    final list = _items;
    if (list.isEmpty) return KeyEventResult.ignored;
    final at = list.indexOf(_active);
    final k = e.logicalKey;
    final rows = _rows;
    if (k == LogicalKeyboardKey.arrowLeft || k == LogicalKeyboardKey.arrowRight) {
      if (at < 0) return KeyEventResult.ignored;
      final into = (k == LogicalKeyboardKey.arrowLeft) == (Directionality.of(context) == TextDirection.rtl);
      final r = rows[_active], item = r.e as KashiMenuItem;
      final open = _expanded.contains(r.path);
      if (into && item.children != null) {
        // opens it, and from an open one goes to its first row
        open ? setState(() => _active = list.firstWhere((i) => i > _active, orElse: () => _active)) : _expand(_active, true);
      } else if (!into && item.children != null && open) {
        _expand(_active, false);
      } else if (!into && r.depth > 0) {
        _expand(rows.lastIndexWhere((x) => x.path == r.path.substring(0, r.path.lastIndexOf('/'))), false);
      } else {
        return KeyEventResult.ignored;
      }
    } else if (k == LogicalKeyboardKey.arrowDown) {
      setState(() => _active = list[(at + 1) % list.length]);
    } else if (k == LogicalKeyboardKey.arrowUp) {
      setState(() => _active = list[(at - 1 + list.length) % list.length]);
    } else if (k == LogicalKeyboardKey.home) {
      setState(() => _active = list.first);
    } else if (k == LogicalKeyboardKey.end) {
      setState(() => _active = list.last);
    } else if (k == LogicalKeyboardKey.enter || k == LogicalKeyboardKey.space) {
      if (_active >= 0) _pick(_active);
    } else if (k == LogicalKeyboardKey.escape || k == LogicalKeyboardKey.tab) {
      _close();
    } else if (e.character != null && e.character!.trim().length == 1) {
      final ch = e.character!.toLowerCase();
      for (var j = 1; j <= list.length; j++) {
        final i = list[(at + j) % list.length];
        if ((rows[i].e as KashiMenuItem).label.toLowerCase().startsWith(ch)) {
          setState(() => _active = i);
          break;
        }
      }
    } else {
      return KeyEventResult.ignored;
    }
    _reveal();
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    final itemH = m.controlHeightSm;
    final rows = _rows;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final anyCheck = rows.any((r) => r.e is KashiMenuItem && (r.e as KashiMenuItem).checked != null);
    Widget entry(int i) {
      final e = rows[i].e;
      switch (e) {
        case KashiMenuDivider():
          // .k-menu__separator: 1px, margin 6px -6px
          return Padding(padding: const EdgeInsets.symmetric(vertical: KashiSpace.s1_5), child: CustomPaint(size: const Size.fromHeight(1), painter: _Rule(k.borderSecondary)));
        case KashiMenuLabel(:final label):
          return Padding(
            padding: const EdgeInsetsDirectional.fromSTEB(KashiSpace.s2_5, KashiSpace.s2, KashiSpace.s2_5, KashiSpace.s1),
            child: Semantics(header: true, child: Text(label, style: m.text(KashiText.label, color: k.textTertiary).copyWith(height: KashiLeading.normal))),
          );
        case KashiMenuItem():
          final off = !e._enabled, sub = e.children != null, open = sub && _expanded.contains(rows[i].path), act = i == _active && !off;
          final color = off
              ? k.textQuaternary
              : e.danger
                  ? k.textError
                  : k.textPrimary;
          return Semantics(
            button: true,
            enabled: !off,
            checked: e.checked,
            expanded: sub ? open : null,
            label: e.label,
            child: MouseRegion(
              cursor: off ? SystemMouseCursors.forbidden : SystemMouseCursors.click,
              onEnter: (_) => off ? null : setState(() => _active = i),
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () => _pick(i),
                child: Container(
                  constraints: BoxConstraints(minHeight: itemH),
                  padding: EdgeInsetsDirectional.only(start: KashiSpace.s2_5 + rows[i].depth * KashiSpace.s4, end: KashiSpace.s2_5),
                  decoration: BoxDecoration(color: act ? (e.danger ? k.bgErrorSubtle : k.bgHover) : null, borderRadius: BorderRadius.circular(m.radiusMd)),
                  child: Row(children: [
                    if (anyCheck) ...[
                      SizedBox(width: m.controlActionIconSize, child: e.checked == true ? KashiGlyph(GlyphShape.optionCheck, size: KashiSpace.s4, color: k.textSecondary) : null),
                      const SizedBox(width: KashiSpace.s2),
                    ],
                    if (e.icon != null) ...[Icon(e.icon, size: m.controlActionIconSize, color: e.danger && !off ? color : k.textTertiary), const SizedBox(width: KashiSpace.s2)],
                    Expanded(child: ExcludeSemantics(child: Text(e.label, style: m.text(KashiText.label, color: color).copyWith(height: KashiLeading.normal)))),
                    if (e.shortcut != null) ...[
                      const SizedBox(width: KashiSpace.s2),
                      Text(e.shortcut!, textDirection: TextDirection.ltr, style: m.text(KashiText.caption, color: k.textQuaternary).copyWith(fontWeight: KashiWeight.regular)),
                    ],
                    if (sub) ...[const SizedBox(width: KashiSpace.s2), KashiGlyph(open ? GlyphShape.chevronDown : rtl ? GlyphShape.chevronLeft : GlyphShape.chevronRight, size: KashiSpace.s4, color: k.textQuaternary)],
                  ]),
                ),
              ),
            ),
          );
      }
    }

    return KashiAnchoredPanel(
      open: _open,
      onClose: _close,
      matchWidth: false,
      alignEnd: widget.alignEnd,
      maxHeight: math.min(KashiComponent.menuMaxHeight, rows.length * itemH + 2 * KashiSpace.s1_5 + 2),
      target: widget.builder(context, _toggle, _open),
      panel: (ctx, _) => Focus(
        focusNode: _node,
        onKeyEvent: _key,
        child: Semantics(
          container: true,
          label: widget.label,
          child: Container(
            constraints: const BoxConstraints(minWidth: KashiComponent.menuMinWidth, maxHeight: KashiComponent.menuMaxHeight),
            decoration: kashiPanel(ctx, radius: m.radiusXl),
            child: Material(
              type: MaterialType.transparency,
              child: IntrinsicWidth(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(KashiSpace.s1_5),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [for (var i = 0; i < rows.length; i++) KeyedSubtree(key: _rowKeys[rows[i].path] ??= GlobalKey(), child: entry(i))]),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// `.k-menu__separator`: a 1px line that runs through the menu's 6px padding.
class _Rule extends CustomPainter {
  _Rule(this.color);
  final Color color;
  @override
  void paint(Canvas canvas, Size size) => canvas.drawRect(Rect.fromLTWH(-KashiSpace.s1_5, 0, size.width + 2 * KashiSpace.s1_5, 1), Paint()..color = color);
  @override
  bool shouldRepaint(_Rule o) => o.color != color;
}
