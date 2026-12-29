// A conversation with a person or an assistant: messages, composer, streaming text, reasoning steps, tool calls,
// approvals, sources and feedback — the same parts as packages/css/src/components/{chat,ai}.css.
import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../theme.dart';
import '../tokens.g.dart';
import 'controls.dart' show KashiCheckbox;
import 'display.dart' show kashiDigits;
import 'fields.dart';
import 'flow.dart' show KashiChipGroup, KashiChip;
import 'shared.dart';
import 'surfaces.dart';

/// Kashi's eight-point star, the assistant's mark (`.k-shamse`). While [spinning], its two squares turn against
/// each other.
class KashiShamse extends StatelessWidget {
  const KashiShamse({super.key, this.size = 20, this.color, this.spinning = false});
  final double size;
  final Color? color;
  final bool spinning;
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
        child: KashiLoop(
          duration: const Duration(seconds: 7),
          running: spinning,
          builder: (c, t, _) => CustomPaint(size: Size.square(size), painter: _ShamsePainter(t, color ?? c.kashi.textBrand)),
        ),
      );
}

class _ShamsePainter extends CustomPainter {
  _ShamsePainter(this.t, this.color);
  final double t;
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    final r = RRect.fromRectAndRadius(Rect.fromCenter(center: Offset.zero, width: 10.5 * s, height: 10.5 * s), Radius.circular(1.25 * s));
    final fill = Paint()..color = color.withValues(alpha: color.a * 0.14);
    final line = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5 * s;
    for (final a in [t * 2 * math.pi, math.pi / 4 - t * 2 * math.pi]) {
      canvas
        ..save()
        ..translate(size.width / 2, size.height / 2)
        ..rotate(a)
        ..drawRRect(r, fill)
        ..drawRRect(r, line)
        ..restore();
    }
  }

  @override
  bool shouldRepaint(_ShamsePainter old) => old.t != t || old.color != color;
}

/// Where a step or a tool call stands.
enum KashiStepStatus { pending, running, done, error }

String _statusText(KashiStrings s, KashiStepStatus v) => switch (v) {
      KashiStepStatus.pending => s.stepPending,
      KashiStepStatus.running => s.stepRunning,
      KashiStepStatus.done => s.stepDone,
      KashiStepStatus.error => s.stepError,
    };

/// `.k-step-mark`: an empty ring, a turning arc, a check or a cross.
class KashiStepMark extends StatelessWidget {
  const KashiStepMark(this.status, {super.key, this.brand = false});
  final KashiStepStatus status;

  /// brand colors for a finished step, as in [KashiReasoning]
  final bool brand;
  static const double _size = 18;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi;
    final child = switch (status) {
      KashiStepStatus.pending => DecoratedBox(decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: k.borderPrimary, width: 1.5))),
      KashiStepStatus.running => KashiLoop(
          duration: const Duration(milliseconds: 900),
          builder: (_, t, __) => Transform.rotate(angle: t * 2 * math.pi, child: CustomPaint(painter: _ArcPainter(k.borderBrand))),
        ),
      KashiStepStatus.done => _disc(brand ? k.bgBrandSubtle : k.bgSuccessSubtle, brand ? k.textBrand : k.textSuccess, GlyphShape.check),
      KashiStepStatus.error => _disc(k.bgErrorSubtle, k.textError, GlyphShape.close),
    };
    return ExcludeSemantics(child: SizedBox.square(dimension: _size, child: child));
  }

  Widget _disc(Color bg, Color fg, GlyphShape g) => DecoratedBox(decoration: BoxDecoration(color: bg, shape: BoxShape.circle), child: Center(child: KashiGlyph(g, size: 12, color: fg)));
}

class _ArcPainter extends CustomPainter {
  _ArcPainter(this.color);
  final Color color;
  @override
  void paint(Canvas canvas, Size size) {
    final r = (Offset.zero & size).deflate(1.25);
    canvas.drawArc(r, 0, 2 * math.pi * 0.85, false, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.5
      ..shader = SweepGradient(colors: [color.withValues(alpha: 0), color]).createShader(r));
  }

  @override
  bool shouldRepaint(_ArcPainter old) => old.color != color;
}

/// A soft light that passes over [child] while the assistant works.
class _Shine extends StatelessWidget {
  const _Shine({required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi;
    if (kashiStill(context)) return child;
    return KashiLoop(
      duration: const Duration(milliseconds: 2400),
      child: child,
      builder: (_, t, c) => ShaderMask(
        blendMode: BlendMode.srcIn,
        shaderCallback: (r) => LinearGradient(
          colors: [k.textTertiary, k.textPrimary, k.textTertiary],
          stops: const [0.4, 0.5, 0.6],
          transform: _Slide(1.5 - 3 * t),
        ).createShader(r),
        child: c,
      ),
    );
  }
}

class _Slide extends GradientTransform {
  const _Slide(this.x);
  final double x;
  @override
  Matrix4 transform(Rect bounds, {TextDirection? textDirection}) => Matrix4.translationValues(bounds.width * x, 0, 0);
}

// ─── typing ─────────────────────────────────────────────────────────────────────────────────────────────────

/// `star`: the turning star and a light over the words. `glitch`: short color slips every few seconds, for
/// products with that character. `dots`: three waving dots.
enum KashiTypingVariant { star, glitch, dots }

/// Someone, or the assistant, is writing. A screen reader hears it once.
class KashiTypingIndicator extends StatelessWidget {
  const KashiTypingIndicator({super.key, this.name, this.variant = KashiTypingVariant.star, this.showLabel = false});
  final String? name;
  final KashiTypingVariant variant;

  /// the full text with the name; the short one without it
  final bool showLabel;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final full = name == null ? s.typing : s.typingBy(name!), shown = showLabel ? full : s.typing;
    final text = Text(shown, style: m.text(KashiText.label, color: k.textTertiary));
    final body = switch (variant) {
      KashiTypingVariant.dots => _Dots(color: k.textTertiary),
      _ => Row(mainAxisSize: MainAxisSize.min, children: [
          const KashiShamse(spinning: true),
          const SizedBox(width: KashiSpace.s2),
          Flexible(child: variant == KashiTypingVariant.glitch ? _Glitch(text: shown, child: text) : _Shine(child: text)),
        ]),
    };
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: Semantics(
        liveRegion: true,
        label: full,
        child: ExcludeSemantics(
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s4, vertical: KashiSpace.s2_5),
            decoration: BoxDecoration(
              color: k.bgSecondary,
              borderRadius: kashiBubble(m.radiusXl, m.radiusSm, end: false),
            ),
            child: body,
          ),
        ),
      ),
    );
  }
}

class _Dots extends StatelessWidget {
  const _Dots({required this.color});
  final Color color;
  @override
  Widget build(BuildContext context) => KashiLoop(
        duration: const Duration(milliseconds: 1200),
        builder: (_, t, __) => Row(mainAxisSize: MainAxisSize.min, children: [
          for (var i = 0; i < 3; i++) ...[
            if (i > 0) const SizedBox(width: KashiSpace.s1),
            Transform.translate(
              offset: Offset(0, -4 * math.max(0, math.sin((t - i * 0.15) * 2 * math.pi))),
              child: Container(width: 6, height: 6, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
            ),
          ],
        ]),
      );
}

/// Two colored slices of the same words that slip for a moment; the words themselves never break apart, so
/// Persian letters stay joined.
class _Glitch extends StatelessWidget {
  const _Glitch({required this.text, required this.child});
  final String text;
  final Widget child;
  static const _slices = [(0.12, 0.42, -3.0), (0.62, 0.86, 3.0), (0.34, 0.56, -2.0)];
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context);
    return KashiLoop(
      duration: const Duration(milliseconds: 3600),
      child: child,
      builder: (_, t, c) {
        final at = t < 0.85 || t >= 0.94 ? -1 : ((t - 0.85) / 0.03).floor().clamp(0, 2);
        return Stack(clipBehavior: Clip.none, children: [
          c!,
          if (at >= 0)
            for (final (n, color) in [k.textBrand, k.textError].indexed)
              Positioned.fill(
                child: Transform.translate(
                  offset: Offset(_slices[(at + n) % 3].$3 * (n == 0 ? 1 : -1), 0),
                  child: ClipRect(clipper: _Slice(_slices[(at + n) % 3].$1, _slices[(at + n) % 3].$2), child: Text(text, style: m.text(KashiText.label, color: color))),
                ),
              ),
        ]);
      },
    );
  }
}

class _Slice extends CustomClipper<Rect> {
  const _Slice(this.from, this.to);
  final double from, to;
  @override
  Rect getClip(Size size) => Rect.fromLTRB(0, size.height * from, size.width, size.height * to);
  @override
  bool shouldReclip(_Slice old) => old.from != from || old.to != to;
}

// ─── message ────────────────────────────────────────────────────────────────────────────────────────────────

enum KashiMessageFrom { user, assistant, system }

enum KashiMessageStatus { sending, sent, read, failed }

/// `bubble`, or `plain`: a long answer over the full width, with room for tables and cards.
enum KashiMessageVariant { bubble, plain }

/// The direction of a text from its first strong letter, like `dir="auto"`.
TextDirection kashiAutoDirection(String text, TextDirection fallback) {
  final i = text.indexOf(RegExp('[A-Za-zÀ-ɏ\u0590-\u08FF]'));
  return i < 0 ? fallback : text.codeUnitAt(i) >= 0x0590 && text.codeUnitAt(i) <= 0x08FF ? TextDirection.rtl : TextDirection.ltr;
}

/// One message of a chat. The user's sits at the end of the line in the brand color, the other side's at the
/// start; an English message reads left to right by itself.
class KashiChatMessage extends StatelessWidget {
  const KashiChatMessage({super.key, this.text, this.child, this.from = KashiMessageFrom.assistant, this.variant = KashiMessageVariant.bubble, this.name, this.avatar, this.time, this.status, this.copyable = false, this.onRetry, this.actions});
  final String? text;

  /// instead of [text]: anything, such as a [KashiReasoning] and a [KashiSources]
  final Widget? child;
  final KashiMessageFrom from;
  final KashiMessageVariant variant;
  final String? name, time;
  final Widget? avatar;
  final KashiMessageStatus? status;

  /// a copy button for [text]
  final bool copyable;
  final VoidCallback? onRetry;
  final List<Widget>? actions;

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    if (from == KashiMessageFrom.system) {
      return Center(child: Padding(padding: const EdgeInsets.symmetric(vertical: KashiSpace.s2), child: Text(text ?? '', textAlign: TextAlign.center, style: m.text(KashiText.caption, color: k.textTertiary))));
    }
    final user = from == KashiMessageFrom.user, plain = variant == KashiMessageVariant.plain && !user, failed = status == KashiMessageStatus.failed;
    final fg = user ? k.textOnBrand : k.textPrimary;
    final body = child ?? Text(text ?? '', textDirection: kashiAutoDirection(text ?? '', Directionality.of(context)));
    final bubble = plain
        ? DefaultTextStyle.merge(style: m.text(KashiText.body, color: fg), child: body)
        : Container(
            padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s4, vertical: KashiSpace.s2_5),
            decoration: BoxDecoration(
              color: user ? k.bgBrand : k.bgSecondary,
              borderRadius: kashiBubble(m.radiusXl, m.radiusSm, end: user),
              border: failed ? Border.all(color: k.borderError, width: 1.5) : null,
            ),
            child: DefaultTextStyle.merge(style: m.text(KashiText.body, color: fg), child: body),
          );
    final state = switch (status) {
      KashiMessageStatus.sending => s.sending,
      KashiMessageStatus.sent => s.sent,
      KashiMessageStatus.read => s.read,
      KashiMessageStatus.failed => s.notSent,
      null => null,
    };
    final meta = [if (time != null) time!, if (state != null) state].join(' · ');
    final tools = [
      if (copyable && text != null) _Copy(text!),
      if (onRetry != null) KashiIconAction(glyph: GlyphShape.retry, label: s.retry, onTap: onRetry),
      ...?actions,
    ];
    final column = Column(
      crossAxisAlignment: user ? CrossAxisAlignment.end : CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (name != null) Padding(padding: const EdgeInsets.only(bottom: KashiSpace.s1), child: Text(name!, style: m.text(KashiText.caption, color: k.textTertiary))),
        Semantics(container: true, label: name == null ? (user ? s.you : s.assistant) : null, child: bubble),
        if (meta.isNotEmpty) Padding(padding: const EdgeInsets.only(top: KashiSpace.s1), child: Text(meta, style: m.text(KashiText.caption, color: failed ? k.textError : k.textTertiary))),
        if (tools.isNotEmpty) Padding(padding: const EdgeInsets.only(top: KashiSpace.s1), child: Wrap(spacing: KashiSpace.s0_5, children: tools)),
      ],
    );
    return LayoutBuilder(
      builder: (context, c) => Align(
        alignment: user ? AlignmentDirectional.centerEnd : AlignmentDirectional.centerStart,
        child: ConstrainedBox(
          constraints: BoxConstraints(maxWidth: c.maxWidth.isFinite ? c.maxWidth * (plain ? 1 : 0.85) : double.infinity),
          child: avatar == null
              ? column
              : Row(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [avatar!, const SizedBox(width: KashiSpace.s2), Flexible(child: column)]),
        ),
      ),
    );
  }
}

class _Copy extends StatefulWidget {
  const _Copy(this.text);
  final String text;
  @override
  State<_Copy> createState() => _CopyState();
}

class _CopyState extends State<_Copy> {
  Timer? _t;
  @override
  void dispose() {
    _t?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = KashiStrings.of(context), done = _t != null;
    return KashiIconAction(
      glyph: done ? GlyphShape.check : GlyphShape.copy,
      label: done ? s.copied : s.copy,
      color: done ? context.kashi.textSuccess : null,
      onTap: () {
        Clipboard.setData(ClipboardData(text: widget.text));
        _t?.cancel();
        setState(() => _t = Timer(const Duration(seconds: 2), () => mounted ? setState(() => _t = null) : null));
      },
    );
  }
}

// ─── composer ───────────────────────────────────────────────────────────────────────────────────────────────

/// Where a message is written: grows with the text, sends with Enter on a keyboard (Shift+Enter for a new line)
/// and has a stop button while the answer is coming. [suggestions] show while it is empty.
class KashiChatComposer extends StatefulWidget {
  const KashiChatComposer({super.key, required this.onSend, this.onStop, this.streaming = false, this.placeholder, this.suggestions = const [], this.tools = const [], this.maxLength, this.maxLines = 6, this.enabled = true, this.controller});
  final ValueChanged<String> onSend;
  final VoidCallback? onStop;
  final bool streaming, enabled;
  final String? placeholder;
  final List<String> suggestions;

  /// buttons at the start, such as attach
  final List<Widget> tools;
  final int? maxLength;
  final int maxLines;
  final TextEditingController? controller;
  @override
  State<KashiChatComposer> createState() => _KashiChatComposerState();
}

class _KashiChatComposerState extends State<KashiChatComposer> {
  TextEditingController? _own;
  TextEditingController get _c => widget.controller ?? (_own ??= TextEditingController());
  final _focus = FocusNode();
  bool _focused = false;

  @override
  void initState() {
    super.initState();
    _focus.addListener(() => setState(() => _focused = _focus.hasFocus));
    _c.addListener(_changed);
  }

  // the send button also follows text set from outside, e.g. a restored draft
  void _changed() => setState(() {});

  @override
  void didUpdateWidget(KashiChatComposer old) {
    super.didUpdateWidget(old);
    if (old.controller == widget.controller) return;
    (old.controller ?? _own)?.removeListener(_changed);
    _c.addListener(_changed);
  }

  @override
  void dispose() {
    _c.removeListener(_changed);
    _own?.dispose();
    _focus.dispose();
    super.dispose();
  }

  bool get _can => widget.enabled && !widget.streaming && _c.text.trim().isNotEmpty && (widget.maxLength == null || _c.text.length <= widget.maxLength!);
  void _send() {
    if (!_can) return;
    final text = _c.text.trim();
    _c.clear();
    setState(() {});
    widget.onSend(text);
    _focus.requestFocus();
  }

  KeyEventResult _key(FocusNode _, KeyEvent e) {
    if (e is! KeyDownEvent || e.logicalKey != LogicalKeyboardKey.enter || HardwareKeyboard.instance.isShiftPressed || _c.value.composing.isValid) return KeyEventResult.ignored;
    _send();
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final len = _c.text.length, max = widget.maxLength, near = max != null && len > max * 0.8;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      if (widget.suggestions.isNotEmpty && _c.text.isEmpty && !widget.streaming)
        Padding(
          padding: const EdgeInsets.only(bottom: KashiSpace.s3),
          child: Semantics(
            container: true,
            label: s.suggestions,
            child: Wrap(spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, children: [
              for (final t in widget.suggestions) KashiChip(label: t, selected: false, onTap: widget.enabled ? () => widget.onSend(t) : null, toggle: false),
            ]),
          ),
        ),
      AnimatedContainer(
        duration: KashiMotion.fast,
        padding: const EdgeInsets.all(KashiSpace.s2),
        decoration: BoxDecoration(
          color: widget.enabled ? k.bgElevated : k.bgSecondary,
          borderRadius: BorderRadius.circular(m.radiusXl),
          border: Border.all(color: _focused ? k.borderBrand : k.borderPrimary),
          boxShadow: _focused ? kashiRing(k.ringBrand, m) : null,
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
          Focus(
            canRequestFocus: false,
            skipTraversal: true,
            onKeyEvent: _key,
            child: Semantics(
              label: s.message,
              child: TextField(
                controller: _c,
                focusNode: _focus,
                enabled: widget.enabled,
                minLines: 1,
                maxLines: math.max(1, widget.maxLines),
                keyboardType: TextInputType.multiline,
                textDirection: kashiAutoDirection(_c.text, Directionality.of(context)),
                style: m.text(KashiText.body, color: k.textPrimary),
                onChanged: (_) => setState(() {}),
                decoration: InputDecoration(
                  isDense: true,
                  filled: false,
                  hintText: widget.placeholder ?? s.messagePlaceholder,
                  hintStyle: m.text(KashiText.body, color: k.textQuaternary),
                  contentPadding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2, vertical: KashiSpace.s2),
                  border: InputBorder.none,
                  enabledBorder: InputBorder.none,
                  focusedBorder: InputBorder.none,
                  disabledBorder: InputBorder.none,
                ),
              ),
            ),
          ),
          Row(children: [
            ...widget.tools,
            const Spacer(),
            if (near) Padding(padding: const EdgeInsetsDirectional.only(end: KashiSpace.s2), child: Text('${kashiDigits(context, len)}/${kashiDigits(context, max)}', style: m.text(KashiText.caption, color: len > max ? k.textError : k.textTertiary))),
            if (widget.streaming)
              KashiPressable(
                onTap: widget.onStop,
                semantics: (c) => Semantics(button: true, label: s.stopResponse, onTap: widget.onStop, child: ExcludeSemantics(child: c)),
                builder: (_, hover, focus, __) => _round(k, m, hover ? k.textPrimary : k.textSecondary, focus, Container(width: 10, height: 10, decoration: BoxDecoration(color: k.bgPrimary, borderRadius: BorderRadius.circular(2)))),
              )
            else
              KashiPressable(
                onTap: _can ? _send : null,
                semantics: (c) => Semantics(button: true, enabled: _can, label: s.send, onTap: _can ? _send : null, child: ExcludeSemantics(child: c)),
                builder: (_, hover, focus, __) => _round(k, m, !_can ? k.bgTertiary : hover ? k.bgBrandHover : k.bgBrand, focus, KashiGlyph(GlyphShape.send, size: 18, color: _can ? k.textOnBrand : k.textQuaternary)),
              ),
          ]),
        ]),
      ),
    ]);
  }

  Widget _round(KashiColors k, KashiMetrics m, Color bg, bool focus, Widget child) => AnimatedContainer(
        duration: KashiMotion.fast,
        width: 36,
        height: 36,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: bg, shape: BoxShape.circle, boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
        child: child,
      );
}

// ─── streaming text ─────────────────────────────────────────────────────────────────────────────────────────

/// Text that arrives word by word. It always breaks at a space, so Persian letters never change shape halfway.
class KashiStreamingText extends StatefulWidget {
  const KashiStreamingText(this.text, {super.key, this.streaming = false, this.wordDelay = const Duration(milliseconds: 45), this.style, this.onDone});
  final String text;

  /// more is coming: keeps the cursor
  final bool streaming;
  final Duration wordDelay;
  final TextStyle? style;
  final VoidCallback? onDone;
  @override
  State<KashiStreamingText> createState() => _KashiStreamingTextState();
}

class _KashiStreamingTextState extends State<KashiStreamingText> {
  int _shown = 0;
  Timer? _timer;
  bool _still = false, _told = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _still = kashiStill(context);
    _run();
  }

  @override
  void didUpdateWidget(KashiStreamingText old) {
    super.didUpdateWidget(old);
    if (!widget.text.startsWith(old.text)) _shown = 0;
    if (widget.text != old.text) _told = false;
    _run();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _run() {
    if (_still) {
      _shown = widget.text.length;
      _finish();
      return;
    }
    if (_shown < widget.text.length) _timer ??= Timer.periodic(widget.wordDelay, (_) => _step());
  }

  void _step() {
    if (_shown >= widget.text.length) {
      _timer?.cancel();
      _timer = null;
      return _finish();
    }
    final next = widget.text.indexOf(RegExp(r'\s'), _shown + 1);
    setState(() => _shown = next < 0 ? widget.text.length : next);
  }

  // after this frame: the last word is on screen, and a parent may rebuild in onDone
  void _finish() {
    if (_told || widget.streaming) return;
    _told = true;
    WidgetsBinding.instance
      ..addPostFrameCallback((_) => mounted ? widget.onDone?.call() : null)
      ..ensureVisualUpdate();
  }

  @override
  Widget build(BuildContext context) {
    final style = DefaultTextStyle.of(context).style.merge(widget.style), writing = widget.streaming || _shown < widget.text.length;
    return Text.rich(
      TextSpan(children: [
        TextSpan(text: widget.text.substring(0, _shown.clamp(0, widget.text.length))),
        if (writing) WidgetSpan(alignment: PlaceholderAlignment.middle, child: Padding(padding: const EdgeInsetsDirectional.only(start: 3), child: Container(width: 2, height: (style.fontSize ?? 15) * 1.1, decoration: BoxDecoration(color: context.kashi.textBrand, borderRadius: BorderRadius.circular(1))))),
      ]),
      style: style,
      textDirection: kashiAutoDirection(widget.text, Directionality.of(context)),
      // the whole text at once, not word by word
      semanticsLabel: widget.text,
    );
  }
}

// ─── reasoning ──────────────────────────────────────────────────────────────────────────────────────────────

class KashiReasoningStep {
  const KashiReasoningStep(this.title, {this.detail, this.status = KashiStepStatus.done});
  final String title;
  final String? detail;
  final KashiStepStatus status;
}

/// The steps an assistant took: open while [thinking], folds itself when done, unless the user opened it.
class KashiReasoning extends StatefulWidget {
  const KashiReasoning({super.key, this.steps = const [], this.thinking = false, this.seconds, this.title, this.initiallyOpen, this.card = false, this.child});
  final List<KashiReasoningStep> steps;
  final bool thinking;

  /// how long it took; Kashi does not guess it
  final int? seconds;
  final String? title;
  final bool? initiallyOpen;

  /// in a frame (`variant="card"`) instead of a plain line
  final bool card;

  /// free text before the steps
  final Widget? child;
  @override
  State<KashiReasoning> createState() => _KashiReasoningState();
}

class _KashiReasoningState extends State<KashiReasoning> {
  late bool? _user = widget.initiallyOpen;
  bool get _open => _user ?? widget.thinking;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context);
    final title = widget.title ?? (widget.thinking ? s.thinking : widget.seconds != null ? s.thoughtFor(kashiDigits(context, widget.seconds!)) : s.reasoningSteps);
    final text = Text(title, style: m.text(KashiText.label, color: k.textTertiary));
    final has = widget.steps.isNotEmpty || widget.child != null;
    final head = KashiPressable(
      onTap: has ? () => setState(() => _user = !_open) : null,
      semantics: (c) => Semantics(button: has, expanded: has ? _open : null, liveRegion: true, label: title, onTap: has ? () => setState(() => _user = !_open) : null, child: ExcludeSemantics(child: c)),
      builder: (_, hover, focus, __) => Container(
        padding: EdgeInsets.symmetric(horizontal: widget.card ? KashiSpace.s3 : KashiSpace.s1, vertical: widget.card ? KashiSpace.s2_5 : KashiSpace.s1),
        decoration: BoxDecoration(color: hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
        child: Row(mainAxisSize: widget.card ? MainAxisSize.max : MainAxisSize.min, children: [
          KashiShamse(spinning: widget.thinking),
          const SizedBox(width: KashiSpace.s2),
          Flexible(fit: widget.card ? FlexFit.tight : FlexFit.loose, child: widget.thinking ? _Shine(child: text) : text),
          if (has) ...[const SizedBox(width: KashiSpace.s1), KashiGlyph(_open ? GlyphShape.chevronUp : GlyphShape.chevronDown, size: 16)],
        ]),
      ),
    );
    final body = Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      if (widget.child != null) DefaultTextStyle.merge(style: m.text(KashiText.bodySm, color: k.textSecondary), child: widget.child!),
      if (widget.child != null && widget.steps.isNotEmpty) const SizedBox(height: KashiSpace.s2),
      for (final (i, st) in widget.steps.indexed)
        Semantics(
          container: true,
          label: st.status == KashiStepStatus.done ? null : _statusText(s, st.status),
          child: IntrinsicHeight(
            child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Column(children: [
                Padding(padding: const EdgeInsets.symmetric(vertical: 3), child: KashiStepMark(st.status, brand: true)),
                if (i < widget.steps.length - 1) Expanded(child: Container(width: 1, color: st.status == KashiStepStatus.done ? k.borderBrand.withValues(alpha: 0.55) : k.borderPrimary)),
              ]),
              const SizedBox(width: KashiSpace.s3),
              Expanded(
                child: Padding(
                  padding: EdgeInsets.only(bottom: i < widget.steps.length - 1 ? KashiSpace.s3 : 0),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Text(st.title, style: m.text(KashiText.label, color: st.status == KashiStepStatus.pending ? k.textTertiary : k.textPrimary)),
                    if (st.detail != null) Text(st.detail!, style: m.text(KashiText.caption, color: k.textTertiary)),
                  ]),
                ),
              ),
            ]),
          ),
        ),
    ]);
    final content = Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      head,
      _Fold(
        child: _open && has ? Padding(padding: widget.card ? const EdgeInsets.fromLTRB(KashiSpace.s4, KashiSpace.s1, KashiSpace.s4, KashiSpace.s4) : const EdgeInsets.fromLTRB(KashiSpace.s1, KashiSpace.s2, KashiSpace.s1, 0), child: body) : const SizedBox(width: double.infinity),
      ),
    ]);
    return !widget.card ? content : Container(clipBehavior: Clip.antiAlias, decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusXl), border: Border.all(color: k.borderSecondary)), child: content);
  }
}

/// Grows and shrinks with its child; at once with reduced motion.
class _Fold extends StatelessWidget {
  const _Fold({required this.child});
  final Widget child;
  @override
  Widget build(BuildContext context) => kashiStill(context) ? child : AnimatedSize(duration: KashiMotion.normal, curve: KashiMotion.standard, alignment: AlignmentDirectional.topStart, child: child);
}

// ─── tool call ──────────────────────────────────────────────────────────────────────────────────────────────

/// One tool the assistant ran: name, state and time in a line, input and result when opened. [error] shows
/// even while it is closed.
class KashiToolCall extends StatefulWidget {
  const KashiToolCall({super.key, required this.name, this.tool, this.status = KashiStepStatus.done, this.input, this.output, this.error, this.seconds, this.initiallyOpen = false, this.onRetry, this.onCancel, this.plain = false});
  final String name;

  /// the technical name, such as `find_order`
  final String? tool;
  final KashiStepStatus status;

  /// a text, or an object shown as JSON
  final Object? input, output;
  final String? error;
  final double? seconds;
  final bool initiallyOpen;
  final VoidCallback? onRetry, onCancel;

  /// without a frame, for several tools in a row
  final bool plain;
  @override
  State<KashiToolCall> createState() => _KashiToolCallState();
}

class _KashiToolCallState extends State<KashiToolCall> {
  late bool _open = widget.initiallyOpen;

  static String _show(Object v) {
    if (v is String) return v;
    try {
      return const JsonEncoder.withIndent('  ').convert(v);
    } catch (_) {
      return '$v';
    }
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), w = widget;
    final has = w.input != null || w.output != null, failed = w.status == KashiStepStatus.error;
    final secs = w.seconds != null && w.seconds!.isFinite && w.seconds! >= 0 && (failed || w.status == KashiStepStatus.done) ? s.seconds(kashiDigits(context, (w.seconds! * 10).round() / 10)) : null;
    final state = [_statusText(s, w.status), if (secs != null) secs].join(' · ');
    void toggle() => setState(() => _open = !_open);
    final head = KashiPressable(
      onTap: has ? toggle : null,
      semantics: (c) => Semantics(button: has, expanded: has ? _open : null, label: '${w.name}${s.listSeparator}$state', onTap: has ? toggle : null, child: ExcludeSemantics(child: c)),
      builder: (_, hover, focus, __) => Container(
        padding: const EdgeInsets.symmetric(horizontal: KashiSpace.s2, vertical: KashiSpace.s2),
        decoration: BoxDecoration(color: hover ? k.bgHover : null, borderRadius: BorderRadius.circular(m.radiusMd), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
        child: Row(children: [
          KashiStepMark(w.status),
          const SizedBox(width: KashiSpace.s2),
          Expanded(
            child: Wrap(spacing: KashiSpace.s2, crossAxisAlignment: WrapCrossAlignment.center, children: [
              Text(w.name, style: m.text(KashiText.label, color: k.textPrimary).copyWith(fontWeight: KashiWeight.semibold)),
              if (w.tool != null) Text(w.tool!, textDirection: TextDirection.ltr, style: m.text(KashiText.mono, color: k.textTertiary)),
              Text(state, style: m.text(KashiText.caption, color: failed ? k.textError : k.textTertiary)),
            ]),
          ),
          if (has) KashiGlyph(_open ? GlyphShape.chevronUp : GlyphShape.chevronDown, size: 16),
        ]),
      ),
    );
    Widget part(String label, Object v) {
      final t = _show(v), json = v is! String || RegExp(r'^\s*[\[{]').hasMatch(v);
      return Padding(
        padding: const EdgeInsets.only(top: KashiSpace.s2),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text(label, style: m.text(KashiText.caption, color: k.textTertiary)),
          const SizedBox(height: KashiSpace.s1),
          Container(
            padding: const EdgeInsets.all(KashiSpace.s3),
            decoration: BoxDecoration(color: k.bgSecondary, borderRadius: BorderRadius.circular(m.radiusMd)),
            child: json
                ? Directionality(textDirection: TextDirection.ltr, child: SingleChildScrollView(scrollDirection: Axis.horizontal, child: Text(t, style: m.text(KashiText.mono, color: k.textSecondary))))
                : Text(t, textDirection: kashiAutoDirection(t, Directionality.of(context)), style: m.text(KashiText.bodySm, color: k.textSecondary)),
          ),
        ]),
      );
    }

    final content = Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Row(children: [
        Expanded(child: head),
        if (w.status == KashiStepStatus.running && w.onCancel != null) KashiButton(onPressed: w.onCancel, label: s.stop, size: KashiButtonSize.sm, variant: KashiButtonVariant.tertiary),
        if (failed && w.onRetry != null) KashiButton(onPressed: w.onRetry, label: s.retry, size: KashiButtonSize.sm),
      ]),
      if (failed && w.error != null) Padding(padding: const EdgeInsets.fromLTRB(KashiSpace.s2, 0, KashiSpace.s2, KashiSpace.s2), child: Semantics(liveRegion: true, child: Text(w.error!, style: m.text(KashiText.bodySm, color: k.textError)))),
      if (has && _open) Padding(padding: const EdgeInsets.fromLTRB(KashiSpace.s2, 0, KashiSpace.s2, KashiSpace.s2), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [if (w.input != null) part(s.toolInput, w.input!), if (w.output != null) part(s.toolOutput, w.output!)])),
    ]);
    if (w.plain) return content;
    return Container(
      padding: const EdgeInsets.all(KashiSpace.s1),
      decoration: BoxDecoration(
        color: failed ? Color.alphaBlend(k.bgErrorSubtle.withValues(alpha: k.bgErrorSubtle.a * 0.5), k.bgElevated) : k.bgElevated,
        borderRadius: BorderRadius.circular(m.radiusLg),
        border: Border.all(color: failed ? k.borderError.withValues(alpha: 0.45) : k.borderSecondary),
      ),
      child: content,
    );
  }
}

// ─── approval ───────────────────────────────────────────────────────────────────────────────────────────────

enum KashiApprovalStatus { pending, approved, rejected, expired }

/// Asks before the assistant acts for the user. The buttons wait for [onApprove] and [onReject]; when one
/// throws, the card asks again and says it did not work.
class KashiApprovalCard extends StatefulWidget {
  const KashiApprovalCard({super.key, required this.title, this.description, this.details = const [], this.danger = false, this.compact = false, this.rememberable = false, this.status, this.approveLabel, this.rejectLabel, this.onApprove, this.onReject, this.child});
  final String title;
  final String? description, approveLabel, rejectLabel;

  /// (label, value) rows the user should see first
  final List<(String, String)> details;

  /// for what cannot be undone: a payment, a deletion
  final bool danger;

  /// title and buttons in one row
  final bool compact;

  /// "don't ask again"; never shown with [danger]
  final bool rememberable;
  final KashiApprovalStatus? status;
  final FutureOr<void> Function(bool remember)? onApprove;
  final FutureOr<void> Function()? onReject;
  final Widget? child;
  @override
  State<KashiApprovalCard> createState() => _KashiApprovalCardState();
}

class _KashiApprovalCardState extends State<KashiApprovalCard> {
  KashiApprovalStatus _inner = KashiApprovalStatus.pending;
  bool _busy = false, _failed = false, _remember = false;

  Future<void> _answer(bool ok) async {
    if (_busy) return;
    setState(() {
      _busy = true;
      _failed = false;
    });
    try {
      await (ok ? widget.onApprove?.call(widget.rememberable && !widget.danger && _remember) : widget.onReject?.call());
      if (mounted) _inner = ok ? KashiApprovalStatus.approved : KashiApprovalStatus.rejected;
    } catch (_) {
      _failed = true;
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), w = widget;
    final now = w.status ?? _inner, asking = now == KashiApprovalStatus.pending, tone = w.danger ? k.textError : k.textBrand;
    final tile = w.compact ? 36.0 : 48.0;
    final head = Row(children: [
      ExcludeSemantics(child: ClipPath(clipper: const KashiStarClipper(), child: Container(width: tile, height: tile, color: tone.withValues(alpha: 0.16), alignment: Alignment.center, child: KashiGlyph(w.danger ? GlyphShape.warning : GlyphShape.shield, size: w.compact ? 16 : 20, color: tone)))),
      const SizedBox(width: KashiSpace.s3),
      Expanded(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Semantics(header: true, child: Text(w.title, style: m.text(w.compact ? KashiText.label : KashiText.body, color: k.textPrimary).copyWith(fontWeight: KashiWeight.semibold))),
          if (w.description != null) Text(w.description!, style: m.text(w.compact ? KashiText.caption : KashiText.bodySm, color: k.textSecondary)),
        ]),
      ),
    ]);
    final buttons = Wrap(spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, alignment: WrapAlignment.end, children: [
      KashiButton(onPressed: _busy ? null : () => _answer(false), label: w.rejectLabel ?? s.reject, size: KashiButtonSize.sm),
      KashiButton(onPressed: _busy ? null : () => _answer(true), label: w.approveLabel ?? s.approve, size: KashiButtonSize.sm, variant: w.danger ? KashiButtonVariant.danger : KashiButtonVariant.primary),
    ]);
    final result = Semantics(
      liveRegion: true,
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        KashiStepMark(switch (now) { KashiApprovalStatus.approved => KashiStepStatus.done, KashiApprovalStatus.rejected => KashiStepStatus.error, _ => KashiStepStatus.pending }),
        const SizedBox(width: KashiSpace.s2),
        Flexible(child: Text(switch (now) { KashiApprovalStatus.approved => s.approved, KashiApprovalStatus.rejected => s.rejected, _ => s.expired }, style: m.text(KashiText.label, color: k.textSecondary))),
      ]),
    );
    const gap = SizedBox(height: KashiSpace.s4);
    return AnimatedContainer(
      duration: KashiMotion.normal,
      padding: EdgeInsets.all(w.compact ? KashiSpace.s3 : m.componentApprovalPadding),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(w.compact ? m.radiusLg : m.radiusXl),
        border: Border.all(color: asking ? k.borderPrimary : k.borderSecondary),
        gradient: LinearGradient(begin: Alignment.topCenter, end: Alignment.bottomCenter, stops: const [0, 0.5], colors: [asking ? Color.alphaBlend(tone.withValues(alpha: 0.07), k.bgElevated) : k.bgElevated, k.bgElevated]),
        boxShadow: asking ? KashiShadows.of(context).md : null,
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
        head,
        if (w.details.isNotEmpty) ...[
          gap,
          for (final (label, value) in w.details)
            Container(
              padding: const EdgeInsets.symmetric(vertical: KashiSpace.s2_5),
              decoration: BoxDecoration(border: Border(top: BorderSide(color: k.borderSecondary))),
              child: MergeSemantics(
                child: Row(crossAxisAlignment: CrossAxisAlignment.baseline, textBaseline: TextBaseline.alphabetic, children: [
                  Text(label, style: m.text(KashiText.bodySm, color: k.textTertiary)),
                  const SizedBox(width: KashiSpace.s4),
                  Expanded(child: Text(value, textAlign: TextAlign.end, style: m.text(KashiText.label, color: k.textPrimary))),
                ]),
              ),
            ),
        ],
        if (w.child != null) ...[
          gap,
          Container(padding: const EdgeInsets.all(KashiSpace.s3), decoration: BoxDecoration(color: k.bgSecondary, borderRadius: BorderRadius.circular(m.radiusLg)), child: DefaultTextStyle.merge(style: m.text(KashiText.bodySm, color: k.textSecondary), child: w.child!)),
        ],
        SizedBox(height: w.compact ? KashiSpace.s3 : KashiSpace.s4),
        if (asking) ...[
          if (w.rememberable && !w.danger) Padding(padding: const EdgeInsets.only(bottom: KashiSpace.s3), child: KashiCheckbox(value: _remember, onChanged: _busy ? null : (v) => setState(() => _remember = v), label: s.dontAskAgain)),
          Align(alignment: AlignmentDirectional.centerEnd, child: buttons),
          if (_failed) Padding(padding: const EdgeInsets.only(top: KashiSpace.s2), child: Semantics(liveRegion: true, child: Text(s.actionFailed, style: m.text(KashiText.hint, color: k.textError)))),
        ] else
          Align(alignment: AlignmentDirectional.centerStart, child: result),
      ]),
    );
  }
}

// ─── sources ────────────────────────────────────────────────────────────────────────────────────────────────

class KashiSource {
  const KashiSource(this.title, {this.url, this.site, this.snippet, this.meta});
  final String title;
  final String? url, site, snippet, meta;

  /// the site's name, from [url] without one
  String? get host {
    if (site != null) return site;
    final h = Uri.tryParse(url ?? '')?.host ?? '';
    return h.isEmpty ? null : h.replaceFirst(RegExp(r'^www\.'), '');
  }

  /// only http and https addresses open; a model can write `javascript:` too
  bool get safe => RegExp(r'^https?$').hasMatch(Uri.tryParse(url ?? '')?.scheme ?? '');
}

enum KashiSourcesLayout { cards, list, chips }

/// The sources of an answer, numbered like the [KashiCitation]s in its text.
class KashiSources extends StatefulWidget {
  const KashiSources({super.key, required this.items, this.onOpen, this.max = 4, this.layout = KashiSourcesLayout.cards, this.label});
  final List<KashiSource> items;

  /// called only for a source with a safe http address
  final ValueChanged<KashiSource>? onOpen;
  final int max;
  final KashiSourcesLayout layout;
  final String? label;
  @override
  State<KashiSources> createState() => _KashiSourcesState();
}

class _KashiSourcesState extends State<KashiSources> {
  bool _all = false;
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), items = widget.items, max = math.max(1, widget.max);
    if (items.isEmpty) return const SizedBox.shrink();
    // a button that hides one source would take that source's place
    final cut = items.length > max + 1, shown = cut && !_all ? items.take(max).toList() : items;
    final chips = widget.layout == KashiSourcesLayout.chips, list = widget.layout == KashiSourcesLayout.list;
    Widget tile(int i, KashiSource x) {
      final open = widget.onOpen != null && x.safe ? () => widget.onOpen!(x) : null;
      final n = kashiDigits(context, i + 1);
      final num = Container(width: 20, height: 20, alignment: Alignment.center, decoration: BoxDecoration(color: k.bgBrandSubtle, borderRadius: BorderRadius.circular(chips ? m.radiusFull : m.radiusSm)), child: Text(n, style: m.text(KashiText.caption, color: k.textBrand).copyWith(fontSize: 11 * m.textScale)));
      final small = m.text(KashiText.caption, color: k.textTertiary).copyWith(fontWeight: KashiWeight.regular);
      return KashiPressable(
        onTap: open,
        semantics: (c) => Semantics(link: open != null, label: s.source(n, x.title), onTap: open, child: ExcludeSemantics(child: c)),
        builder: (_, hover, focus, __) => AnimatedContainer(
          duration: KashiMotion.fast,
          padding: chips ? const EdgeInsetsDirectional.fromSTEB(6, 6, 12, 6) : list ? const EdgeInsets.symmetric(vertical: KashiSpace.s1) : const EdgeInsets.all(KashiSpace.s3),
          decoration: list
              ? BoxDecoration(borderRadius: BorderRadius.circular(m.radiusSm), boxShadow: focus ? kashiRing(k.ringBrand, m) : null)
              : BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(chips ? m.radiusFull : m.radiusLg), border: Border.all(color: hover ? k.borderBrand.withValues(alpha: 0.6) : k.borderSecondary), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
          child: chips
              ? Row(mainAxisSize: MainAxisSize.min, children: [num, const SizedBox(width: KashiSpace.s1_5), Flexible(child: Text(x.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: m.text(KashiText.caption, color: k.textPrimary)))])
              : Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                  Row(children: [num, const SizedBox(width: KashiSpace.s2), if (x.host != null) Expanded(child: Text(x.host!, maxLines: 1, overflow: TextOverflow.ellipsis, style: small))]),
                  const SizedBox(height: KashiSpace.s1_5),
                  Text(x.title, maxLines: list ? null : 2, overflow: list ? null : TextOverflow.ellipsis, style: m.text(KashiText.label, color: hover ? k.textBrand : k.textPrimary)),
                  if (list && x.snippet != null) Text(x.snippet!, style: m.text(KashiText.bodySm, color: k.textTertiary)),
                  if (x.meta != null) Text(x.meta!, style: small),
                ]),
        ),
      );
    }

    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
      Text('${widget.label ?? s.sources} ${kashiDigits(context, items.length)}', style: m.text(KashiText.caption, color: k.textTertiary)),
      const SizedBox(height: KashiSpace.s2),
      LayoutBuilder(builder: (_, c) {
        final cols = list || !c.maxWidth.isFinite ? 1 : math.max(1, ((c.maxWidth + KashiSpace.s2) / (180 + KashiSpace.s2)).floor()).clamp(1, shown.length);
        final wide = (c.maxWidth - KashiSpace.s2 * (cols - 1)) / cols;
        return Wrap(spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, children: [for (final (i, x) in shown.indexed) chips ? tile(i, x) : SizedBox(width: wide.isFinite ? wide : null, child: tile(i, x))]);
      }),
      if (cut) Align(alignment: AlignmentDirectional.centerStart, child: KashiButton(onPressed: () => setState(() => _all = !_all), label: _all ? s.less : s.moreSources(kashiDigits(context, items.length - max)), size: KashiButtonSize.sm, variant: KashiButtonVariant.tertiary)),
    ]);
  }
}

/// The number of a source inside a text. In a [Text.rich] use [KashiCitation.span].
class KashiCitation extends StatelessWidget {
  const KashiCitation(this.index, {super.key, this.source, this.onTap});

  /// from 1
  final int index;
  final KashiSource? source;
  final VoidCallback? onTap;
  static InlineSpan span(int index, {KashiSource? source, VoidCallback? onTap}) => WidgetSpan(alignment: PlaceholderAlignment.middle, child: KashiCitation(index, source: source, onTap: onTap));
  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), n = kashiDigits(context, index);
    return KashiPressable(
      onTap: onTap,
      semantics: (c) => Semantics(link: onTap != null, label: KashiStrings.of(context).source(n, source?.title ?? n), onTap: onTap, child: ExcludeSemantics(child: c)),
      builder: (_, hover, focus, __) => Container(
        margin: const EdgeInsets.symmetric(horizontal: 2),
        padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
        decoration: BoxDecoration(color: hover ? k.bgBrand : k.bgBrandSubtle, borderRadius: BorderRadius.circular(m.radiusSm), boxShadow: focus ? kashiRing(k.ringBrand, m) : null),
        child: Text(n, style: m.text(KashiText.caption, color: hover ? k.textOnBrand : k.textBrand).copyWith(fontSize: 11 * m.textScale)),
      ),
    );
  }
}

// ─── feedback ───────────────────────────────────────────────────────────────────────────────────────────────

/// Thumbs under an answer. After a thumbs-down it asks what was wrong, when [onSubmit] is given.
class KashiMessageFeedback extends StatefulWidget {
  const KashiMessageFeedback({super.key, this.label, this.onChanged, this.onSubmit, this.reasons, this.labels = false});
  final String? label;

  /// true, false, or null when the user took the vote back
  final ValueChanged<bool?>? onChanged;
  final FutureOr<void> Function(List<String> reasons)? onSubmit;
  final List<String>? reasons;

  /// words beside the icons
  final bool labels;
  @override
  State<KashiMessageFeedback> createState() => _KashiMessageFeedbackState();
}

class _KashiMessageFeedbackState extends State<KashiMessageFeedback> {
  bool? _vote;
  bool _form = false, _thanks = false, _busy = false, _failed = false;
  List<String> _picked = [];

  void _set(bool up) => setState(() {
        _vote = _vote == up ? null : up;
        _form = _vote == false && widget.onSubmit != null;
        _thanks = _vote != null && !_form;
        _failed = false;
        widget.onChanged?.call(_vote);
      });

  Future<void> _submit() async {
    setState(() {
      _busy = true;
      _failed = false;
    });
    try {
      await widget.onSubmit?.call(_picked);
      _form = false;
      _thanks = true;
      _picked = [];
    } catch (_) {
      _failed = true;
    }
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final k = context.kashi, m = KashiMetrics.of(context), s = KashiStrings.of(context), small = m.text(KashiText.bodySm, color: k.textTertiary);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
      Wrap(spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, crossAxisAlignment: WrapCrossAlignment.center, children: [
        Text(widget.label ?? s.wasUseful, style: small),
        KashiIconAction(glyph: GlyphShape.thumbUp, label: s.goodAnswer, text: widget.labels ? s.goodAnswer : null, outlined: true, pressed: _vote == true, onTap: () => _set(true)),
        KashiIconAction(glyph: GlyphShape.thumbDown, label: s.badAnswer, text: widget.labels ? s.badAnswer : null, outlined: true, pressed: _vote == false, onTap: () => _set(false)),
        if (_thanks) Semantics(liveRegion: true, child: Text(s.feedbackThanks, style: small)),
      ]),
      if (_form)
        Container(
          margin: const EdgeInsets.only(top: KashiSpace.s3),
          padding: const EdgeInsets.all(KashiSpace.s4),
          decoration: BoxDecoration(color: k.bgElevated, borderRadius: BorderRadius.circular(m.radiusLg), border: Border.all(color: k.borderSecondary)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(s.whatWrong, style: m.text(KashiText.label, color: k.textPrimary)),
            const SizedBox(height: KashiSpace.s3),
            KashiChipGroup<String>(label: s.whatWrong, options: [for (final r in widget.reasons ?? s.feedbackReasons) (r, r)], values: _picked, onChanged: (v) => setState(() => _picked = v)),
            const SizedBox(height: KashiSpace.s3),
            Wrap(spacing: KashiSpace.s2, runSpacing: KashiSpace.s2, children: [
              KashiButton(onPressed: _busy || _picked.isEmpty ? null : _submit, label: s.send, size: KashiButtonSize.sm, variant: KashiButtonVariant.primary),
              KashiButton(onPressed: () => setState(() => _form = false), label: s.skip, size: KashiButtonSize.sm, variant: KashiButtonVariant.tertiary),
            ]),
            if (_failed) Semantics(liveRegion: true, child: Text(s.actionFailed, style: m.text(KashiText.hint, color: k.textError))),
          ]),
        ),
    ]);
  }
}
