import 'package:flutter/material.dart';

import 'tokens.g.dart';
import 'widgets/fields.dart' show KashiInputBorder;

/// The Kashi typeface bundled with this package (SIL OFL 1.1).
const kashiFontFamily = 'packages/kashi/Kashi';

/// Material themes built from Kashi's tokens: the same colors, radii, shadows and text roles as the web.
///
/// The three knobs are the web's `--k-density`, `--k-radius-factor` and `--k-text-scale`:
///
/// ```dart
/// MaterialApp(theme: KashiTheme.light(), darkTheme: KashiTheme.dark(density: 0.875), locale: const Locale('fa'), ...)
/// ```
abstract final class KashiTheme {
  static ThemeData light({Color? brand, double density = 1, double radiusFactor = 1, double textScale = 1}) =>
      _build(Brightness.light, KashiColors.light, KashiShadows.light, brand, KashiMetrics(density: density, radiusFactor: radiusFactor, textScale: textScale, fontFamily: kashiFontFamily));
  static ThemeData dark({Color? brand, double density = 1, double radiusFactor = 1, double textScale = 1}) =>
      _build(Brightness.dark, KashiColors.dark, KashiShadows.dark, brand, KashiMetrics(density: density, radiusFactor: radiusFactor, textScale: textScale, fontFamily: kashiFontFamily));

  static ThemeData _build(Brightness b, KashiColors c0, KashiShadows shadows, Color? brand, KashiMetrics m) {
    final c = brand == null ? c0 : c0.copyWith(bgBrand: brand, borderBrand: brand, textBrand: brand, ringBrand: brand.withValues(alpha: c0.ringBrand.a));
    final scheme = ColorScheme(
      brightness: b,
      primary: c.bgBrand,
      onPrimary: c.textOnBrand,
      primaryContainer: c.bgBrandSubtle,
      onPrimaryContainer: c.textBrand,
      secondary: c.textInfo,
      onSecondary: c.textOnBrand,
      error: c.bgError,
      onError: c.textOnError,
      errorContainer: c.bgErrorSubtle,
      onErrorContainer: c.textError,
      surface: c.bgPrimary,
      onSurface: c.textPrimary,
      onSurfaceVariant: c.textTertiary,
      surfaceContainerLowest: c.bgPrimary,
      surfaceContainerLow: c.bgSecondary,
      surfaceContainer: c.bgSecondary,
      surfaceContainerHigh: c.bgTertiary,
      surfaceContainerHighest: c.bgElevated,
      outline: c.borderControl,
      outlineVariant: c.borderSecondary,
    );
    // every slot is a Kashi text role (KashiText, from `text` in @kashi-ui/tokens); larger slots only change the size
    TextStyle s(KashiTextRole role, [double? size]) => m.text(role, color: c.textPrimary).copyWith(fontSize: size == null ? null : size * m.textScale);
    final text = TextTheme(
      displayLarge: s(KashiText.heading, KashiFontSize.xl6),
      displayMedium: s(KashiText.heading, KashiFontSize.xl5),
      displaySmall: s(KashiText.heading, KashiFontSize.xl4),
      headlineLarge: s(KashiText.heading, KashiFontSize.xl3),
      headlineMedium: s(KashiText.heading, KashiFontSize.xl2),
      headlineSmall: s(KashiText.heading),
      titleLarge: s(KashiText.title),
      titleMedium: s(KashiText.title, KashiFontSize.md),
      titleSmall: s(KashiText.title, KashiFontSize.sm),
      bodyLarge: s(KashiText.body, KashiFontSize.lg),
      bodyMedium: s(KashiText.body),
      bodySmall: s(KashiText.bodySm).copyWith(color: c.textTertiary),
      labelLarge: s(KashiText.label),
      labelMedium: s(KashiText.button),
      labelSmall: s(KashiText.caption),
    );
    final control = BorderRadius.circular(m.radiusControl), surface = BorderRadius.circular(m.radiusSurface);
    KashiInputBorder border(Color col, [Color ring = const Color(0x00000000)]) => KashiInputBorder(borderSide: BorderSide(color: col), borderRadius: control, ring: ring);
    ButtonStyle btn(Color bg, Color bgHover, Color fg, Color fgHover, Color border) => ButtonStyle(
          minimumSize: WidgetStatePropertyAll(Size(m.controlHeightMd, m.controlHeightMd)),
          fixedSize: WidgetStatePropertyAll(Size.fromHeight(m.controlHeightMd)),
          padding: WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: m.controlPaddingXMd)),
          elevation: const WidgetStatePropertyAll(0),
          shape: WidgetStatePropertyAll(RoundedRectangleBorder(borderRadius: control)),
          side: WidgetStatePropertyAll(BorderSide(color: border)),
          textStyle: WidgetStatePropertyAll(m.text(KashiText.button)),
          backgroundColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.hovered) || s.contains(WidgetState.pressed) ? bgHover : bg),
          foregroundColor: WidgetStateProperty.resolveWith((s) => s.contains(WidgetState.hovered) ? fgHover : fg),
          overlayColor: const WidgetStatePropertyAll(Colors.transparent),
          iconSize: const WidgetStatePropertyAll(18),
        );
    return ThemeData(
      useMaterial3: true,
      // the web's 40px controls; no invisible 48px tap padding (40 ≥ WCAG 2.5.8's 24px)
      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
      brightness: b,
      colorScheme: scheme,
      fontFamily: kashiFontFamily,
      textTheme: text,
      scaffoldBackgroundColor: c.bgPrimary,
      canvasColor: c.bgPrimary,
      dividerColor: c.borderSecondary,
      extensions: [c, shadows, m],
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        isDense: true,
        fillColor: c.bgPrimary,
        floatingLabelBehavior: FloatingLabelBehavior.never,
        contentPadding: EdgeInsets.symmetric(horizontal: m.controlPaddingXMd, vertical: KashiSpace.s2),
        border: border(c.borderControl),
        enabledBorder: border(c.borderControl),
        focusedBorder: border(c.borderBrand, c.ringBrand),
        errorBorder: border(c.borderError),
        focusedErrorBorder: border(c.borderError, c.ringError),
        labelStyle: text.labelLarge!.copyWith(color: c.textSecondary),
        floatingLabelStyle: text.labelLarge!.copyWith(color: c.textBrand),
        hintStyle: text.bodyMedium!.copyWith(color: c.textQuaternary),
        helperStyle: m.text(KashiText.hint, color: c.textTertiary),
        errorStyle: m.text(KashiText.hint, color: c.textError),
        suffixStyle: text.bodySmall,
      ),
      // .k-btn: 40px, padding-x 14, 14/600 with line-height 1, radius control, no elevation
      filledButtonTheme: FilledButtonThemeData(style: btn(c.bgBrand, c.bgBrandHover, c.textOnBrand, c.textOnBrand, Colors.transparent)),
      outlinedButtonTheme: OutlinedButtonThemeData(style: btn(c.bgElevated, Color.lerp(c.bgElevated, c.textPrimary, 0.05)!, c.textSecondary, c.textPrimary, c.borderControl)),
      textButtonTheme: TextButtonThemeData(style: btn(Colors.transparent, c.bgHover, c.textSecondary, c.textPrimary, Colors.transparent)),
      cardTheme: CardThemeData(color: c.bgElevated, elevation: 0, margin: EdgeInsets.zero, shape: RoundedRectangleBorder(borderRadius: surface, side: BorderSide(color: c.borderSecondary))),
      dialogTheme: DialogThemeData(backgroundColor: c.bgElevated, shape: RoundedRectangleBorder(borderRadius: surface)),
      snackBarTheme: SnackBarThemeData(behavior: SnackBarBehavior.floating, backgroundColor: c.bgElevated, contentTextStyle: text.bodyMedium, shape: RoundedRectangleBorder(borderRadius: control, side: BorderSide(color: c.borderSecondary))),
    );
  }
}

/// `context.kashi.textBrand` — Kashi's semantic colors for the current theme.
extension KashiContext on BuildContext {
  KashiColors get kashi => Theme.of(this).extension<KashiColors>() ?? (Theme.of(this).brightness == Brightness.dark ? KashiColors.dark : KashiColors.light);
}
