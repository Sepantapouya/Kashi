package persian

import (
	"regexp"
	"strings"
)

// IsValidNationalID کد ملی ۱۰ رقمی با رقم کنترل؛ ارقام فارسی و عربی و فاصله/خط تیره پذیرفته می‌شوند.
func IsValidNationalID(value string) bool {
	id := OnlyDigits(value)
	if len(id) != 10 || allSame(id) {
		return false
	}
	sum := 0
	for i := 0; i < 9; i++ {
		sum += int(id[i]-'0') * (10 - i)
	}
	check, r := int(id[9]-'0'), sum%11
	if r < 2 {
		return check == r
	}
	return check == 11-r
}

var legalCoef = [10]int{29, 27, 23, 19, 17, 29, 27, 23, 19, 17}

// IsValidLegalID شناسهٔ ملی اشخاص حقوقی (۱۱ رقم با رقم کنترل).
func IsValidLegalID(value string) bool {
	n := OnlyDigits(value)
	if len(n) != 11 || strings.Trim(n[3:9], "0") == "" {
		return false
	}
	dec := int(n[9]-'0') + 2
	sum := 0
	for i := 0; i < 10; i++ {
		sum += (int(n[i]-'0') + dec) * legalCoef[i]
	}
	r := sum % 11
	if r == 10 {
		r = 0
	}
	return r == int(n[10]-'0')
}

// EconomicCodeKind نوع کد اقتصادی.
type EconomicCodeKind string

const (
	// EconomicCodePerson کد ملی (۱۰ رقم)
	EconomicCodePerson EconomicCodeKind = "person"
	// EconomicCodeCompany شناسهٔ ملی (۱۱ رقم)
	EconomicCodeCompany EconomicCodeKind = "company"
	// EconomicCodeLegacy کد ۱۲ رقمی قدیمی
	EconomicCodeLegacy EconomicCodeKind = "legacy"
)

// EconomicCodeType نوع کد اقتصادی از روی طول؛ اگر هیچ‌کدام نباشد "" برمی‌گردد.
func EconomicCodeType(value string) EconomicCodeKind {
	switch len(OnlyDigits(value)) {
	case 10:
		return EconomicCodePerson
	case 11:
		return EconomicCodeCompany
	case 12:
		return EconomicCodeLegacy
	}
	return ""
}

// IsValidEconomicCode کد ملی، شناسهٔ ملی یا کد ۱۲ رقمی قدیمی (فقط طول).
func IsValidEconomicCode(value string) bool {
	d := OnlyDigits(value)
	switch EconomicCodeType(d) {
	case EconomicCodePerson:
		return IsValidNationalID(d)
	case EconomicCodeCompany:
		return IsValidLegalID(d)
	case EconomicCodeLegacy:
		return strings.Trim(d, "0") != ""
	}
	return false
}

var notTax = regexp.MustCompile(`[^0-9A-Z]`)
var taxID = regexp.MustCompile(`^[0-9A-Z]{22}$`)

// NormalizeTaxID شمارهٔ مالیاتی فاکتور: ارقام لاتین، حروف بزرگ، بدون فاصله و خط تیره.
func NormalizeTaxID(value string) string {
	return notTax.ReplaceAllString(jsUpper(ToEnDigits(value)), "")
}

// IsValidTaxID شمارهٔ منحصربه‌فرد مالیاتی سامانهٔ مودیان: ۲۲ نویسه از ارقام و حروف لاتین (فقط شکل).
func IsValidTaxID(value string) bool { return taxID.MatchString(NormalizeTaxID(value)) }

var postal = regexp.MustCompile(`^[13-9]{4}[1346-9][013-9]{5}$`)

// IsValidPostalCode کد پستی ۱۰ رقمی ایران.
func IsValidPostalCode(value string) bool {
	code := OnlyDigits(value)
	return postal.MatchString(code) && !allSame(code[:4])
}

// FormatPostalCode ‏1193653471 → 11936-53471
func FormatPostalCode(value string) string {
	d := OnlyDigits(value)
	if len(d) > 10 {
		d = d[:10]
	}
	if len(d) > 5 {
		return d[:5] + "-" + d[5:]
	}
	return d
}

// IsValidSayad شناسهٔ صیادی چک: ۱۶ رقم (الگوریتم کنترل آن عمومی نیست).
func IsValidSayad(value string) bool {
	d := OnlyDigits(value)
	return len(d) == 16 && strings.Trim(d, "0") != ""
}

// FormatSayad گروه‌های چهارتایی.
func FormatSayad(value string) string { return group4(first(OnlyDigits(value), 16)) }

func first(s string, n int) string {
	if len(s) > n {
		return s[:n]
	}
	return s
}
