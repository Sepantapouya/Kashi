package persian

import "regexp"

var normalizeSteps = []struct {
	re   *regexp.Regexp
	repl string
}{
	{regexp.MustCompile(`[\x{064a}\x{0649}]`), "\U000006cc"}, // ي ى ← ی
	{regexp.MustCompile(`\x{0643}`), "\U000006a9"},           // ك ← ک
	{regexp.MustCompile(`\x{0629}`), "\U00000647"},           // ة ← ه
	{regexp.MustCompile(`[\x{064b}-\x{065f}\x{0670}]`), ""},  // اعراب
	{regexp.MustCompile(`\x{0640}`), ""},                     // کشیده
	{regexp.MustCompile(`\x{200c}{2,}`), "\U0000200c"},
	{regexp.MustCompile(` *\x{200c} *`), "\U0000200c"},
	{regexp.MustCompile(`[ \t]{2,}`), " "},
}

// NormalizePersian «ي/ى» و «ك» عربی، «ة»، اعراب، کشیده و فاصله‌های تکراری را یکدست می‌کند.
// digits: "" (بدون تغییر ارقام)، DigitsFa یا DigitsLatin.
func NormalizePersian(text string, digits Digits) string {
	out := text
	for _, s := range normalizeSteps {
		out = s.re.ReplaceAllLiteralString(out, s.repl)
	}
	out = jsTrim(out)
	switch digits {
	case DigitsFa:
		out = ToFaDigits(ToEnDigits(out))
	case DigitsLatin:
		out = ToEnDigits(out)
	}
	return out
}
