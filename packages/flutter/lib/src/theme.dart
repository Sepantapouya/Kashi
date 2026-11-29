import 'package:flutter/material.dart';

import 'tokens.g.dart';
import 'widgets/fields.dart' show KashiInputBorder;

/// The Kashi typeface bundled with this package (SIL OFL 1.1).
const kashiFontFamily = 'packages/kashi/Kashi';

/// Material themes built from Kashi's tokens: the same colors, radii and type as the web.
///
/// ```dart
/// MaterialApp(theme: KashiTheme.light(), darkTheme: KashiTheme.dark(), locale: const Locale('fa'), ...)
/// ```
abstract final class KashiTheme {
  static ThemeData light({Color? brand}) => _build(Brightness.light, KashiColors.light, brand);
  static ThemeData dark({Color? brand}) => _build(Brightness.dark, KashiColors.dark, brand);

  static ThemeData _build(Brightness b, KashiColors c0, Color? brand) {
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
    TextStyle s(double size, FontWeight w, double h) => TextStyle(fontFamily: kashiFontFamily, fontSize: size, fontWeight: w, height: h, color: c.textPrimary);
    final text = TextTheme(
      displayLarge: s(KashiFontSize.xl6, KashiWeight.bold, KashiLeading.tight),
      displayMedium: s(KashiFontSize.xl5, KashiWeight.bold, KashiLeading.tight),
      displaySmall: s(KashiFontSize.xl4, KashiWeight.bold, KashiLeading.tight),
      headlineLarge: s(KashiFontSize.xl3, KashiWeight.bold, KashiLeading.tight),
      headlineMedium: s(KashiFontSize.xl2, KashiWeight.bold, KashiLeading.tight),
      headlineSmall: s(KashiFontSize.xl, KashiWeight.bold, KashiLeading.tight),
      titleLarge: s(KashiFontSize.lg, KashiWeight.bold, KashiLeading.normal),
      titleMedium: s(KashiFontSize.md, KashiWeight.semibold, KashiLeading.normal),
      titleSmall: s(KashiFontSize.sm, KashiWeight.semibold, KashiLeading.normal),
      bodyLarge: s(KashiFontSize.lg, KashiWeight.regular, KashiLeading.normal),
      bodyMedium: s(KashiFontSize.md, KashiWeight.regular, KashiLeading.normal),
      bodySmall: s(KashiFontSize.sm, KashiWeight.regular, KashiLeading.normal).copyWith(color: c.textTertiary),
      labelLarge: s(KashiFontSize.md, KashiWeight.semibold, KashiLeading.tight),
      labelMedium: s(KashiFontSize.sm, KashiWeight.semibold, KashiLeading.tight),
      labelSmall: s(KashiFontSize.xs, KashiWeight.medium, KashiLeading.tight),
    );
    KashiInputBorder border(Color col, [Color ring = const Color(0x00000000)]) => KashiInputBorder(borderSide: BorderSide(color: col), ring: ring);
    ButtonStyle btn(Color bg, Color bgHover, Color fg, Color fgHover, Color border) => ButtonStyle(
          minimumSize: const WidgetStatePropertyAll(Size(KashiControl.heightMd, KashiControl.heightMd)),
          fixedSize: const WidgetStatePropertyAll(Size.fromHeight(KashiControl.heightMd)),
          padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: KashiControl.paddingXMd)),
          elevation: const WidgetStatePropertyAll(0),
          shape: WidgetStatePropertyAll(RoundedRectangleBorder(borderRadius: BorderRadius.circular(KashiRadius.control))),
          side: WidgetStatePropertyAll(BorderSide(color: border)),
          textStyle: WidgetStatePropertyAll(TextStyle(fontFamily: kashiFontFamily, fontSize: KashiFontSize.sm, fontWeight: KashiWeight.semibold, height: 1)),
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
      extensions: [c],
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        isDense: true,
        fillColor: c.bgPrimary,
        floatingLabelBehavior: FloatingLabelBehavior.never,
        contentPadding: const EdgeInsets.symmetric(horizontal: KashiControl.paddingXMd, vertical: KashiSpace.s2),
        border: border(c.borderControl),
        enabledBorder: border(c.borderControl),
        focusedBorder: border(c.borderBrand, c.ringBrand),
        errorBorder: border(c.borderError),
        focusedErrorBorder: border(c.borderError, c.ringError),
        labelStyle: text.labelLarge!.copyWith(color: c.textSecondary),
        floatingLabelStyle: text.labelLarge!.copyWith(color: c.textBrand),
        hintStyle: text.bodyMedium!.copyWith(color: c.textQuaternary),
        helperStyle: text.bodySmall,
        errorStyle: text.bodySmall!.copyWith(color: c.textError),
        suffixStyle: text.bodySmall,
      ),
      // .k-btn: 40px, padding-x 14, 14/600 with line-height 1, radius control, no elevation
      filledButtonTheme: FilledButtonThemeData(style: btn(c.bgBrand, c.bgBrandHover, c.textOnBrand, c.textOnBrand, Colors.transparent)),
      outlinedButtonTheme: OutlinedButtonThemeData(style: btn(c.bgElevated, Color.lerp(c.bgElevated, c.textPrimary, 0.05)!, c.textSecondary, c.textPrimary, c.borderControl)),
      textButtonTheme: TextButtonThemeData(style: btn(Colors.transparent, c.bgHover, c.textSecondary, c.textPrimary, Colors.transparent)),
      cardTheme: CardThemeData(color: c.bgElevated, elevation: 0, margin: EdgeInsets.zero, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(KashiRadius.surface), side: BorderSide(color: c.borderSecondary))),
      dialogTheme: DialogThemeData(backgroundColor: c.bgElevated, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(KashiRadius.surface))),
      snackBarTheme: SnackBarThemeData(behavior: SnackBarBehavior.floating, backgroundColor: c.bgElevated, contentTextStyle: text.bodyMedium, shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(KashiRadius.control), side: BorderSide(color: c.borderSecondary))),
    );
  }
}

/// `context.kashi.textBrand` — Kashi's semantic colors for the current theme.
extension KashiContext on BuildContext {
  KashiColors get kashi => Theme.of(this).extension<KashiColors>() ?? (Theme.of(this).brightness == Brightness.dark ? KashiColors.dark : KashiColors.light);
}
