## Unreleased

- `BillIdField` and `PaymentIdField`: Iranian bill and payment IDs with both check digits, the bill type and the amount, like the web.
- Utilities: `isValidBillId`, `billService`, `parseBill`, `isValidPaymentId`; `jalaliSeason`, `seasonRange`, `fiscalYearRange`, `fiscalYearOf`; Persian search with finglish and Arabic letters (`normalizeForSearch`, `persianMatch`, `persianFilter`).

## 0.1.0

- First release: `KashiTheme.light()` / `.dark()` and `KashiColors` built from Kashi's tokens, the Kashi typeface (9 weights), the Persian utilities (Jalali dates, digits, national ID, card, IBAN, mobile, postal code, number to words), Persian fields and the Jalali date picker.
