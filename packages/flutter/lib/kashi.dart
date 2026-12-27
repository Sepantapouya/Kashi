/// Kashi for Flutter: Persian, RTL-first.
///
/// ```dart
/// MaterialApp(
///   theme: KashiTheme.light(),
///   darkTheme: KashiTheme.dark(),
///   locale: const Locale('fa'),
///   supportedLocales: const [Locale('fa'), Locale('en')],
///   localizationsDelegates: GlobalMaterialLocalizations.delegates,
/// )
/// ```
library;

export 'src/persian/barcode.dart';
export 'src/persian/persian.dart';
export 'src/persian/provinces.g.dart';
export 'src/theme.dart';
export 'src/tokens.g.dart';
export 'src/widgets/fields.dart' show KashiStrings, KashiField, KashiInputBorder, NationalIdField, CardNumberField, IbanField, MobileField, PostalCodeField, PriceField, BillIdField, PaymentIdField;
export 'src/widgets/controls.dart' hide kashiLine;
export 'src/widgets/inputs.dart';
export 'src/widgets/jalali.dart';
export 'src/widgets/time.dart';
export 'src/widgets/overlays.dart';
export 'src/widgets/display.dart';
export 'src/widgets/data.dart';
export 'src/widgets/gauges.dart';
export 'src/widgets/mobile.dart';
export 'src/widgets/records.dart';
export 'src/widgets/text.dart';
export 'src/widgets/wheels.dart';
export 'src/widgets/surfaces.dart';
export 'src/widgets/assistant.dart';
export 'src/widgets/bank_card.dart';
export 'src/widgets/commerce.dart';
export 'src/widgets/flow.dart';
export 'src/widgets/workspace.dart';
