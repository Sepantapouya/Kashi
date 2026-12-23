package persian

import (
	"regexp"
	"strings"
)

// Bank بانک یا مؤسسهٔ اعتباری.
type Bank struct {
	// Name نام فارسی
	Name string `json:"name"`
	// Slug شناسهٔ لاتین، مثل "melli" (همان نام لوگو در @kashi-ui/bank-logos)
	Slug string `json:"slug"`
}

// NameEn نام انگلیسی بانک؛ اگر نباشد نام فارسی.
func (b Bank) NameEn() string {
	if n, ok := BankNamesEn[b.Slug]; ok {
		return n
	}
	return b.Name
}

func luhn(d string) bool {
	sum := 0
	for i := 0; i < len(d); i++ {
		n := int(d[len(d)-1-i] - '0')
		if i%2 == 1 {
			n *= 2
			if n > 9 {
				n -= 9
			}
		}
		sum += n
	}
	return sum%10 == 0
}

// IsValidCardNumber شماره کارت ۱۶ رقمی با الگوریتم Luhn.
func IsValidCardNumber(value string) bool {
	n := OnlyDigits(value)
	// ۱۶ رقم تکراری (۰۰۰۰ ۰۰۰۰ ...) از Luhn رد می‌شود ولی کارت واقعی نیست
	return len(n) == 16 && strings.Count(n, n[:1]) != 16 && luhn(n)
}

// BankByCard بانک از روی شش رقم اول کارت.
func BankByCard(value string) (Bank, bool) {
	n := OnlyDigits(value)
	if len(n) < 6 {
		return Bank{}, false
	}
	b, ok := cardBins[n[:6]]
	return b, ok
}

// FormatCardNumber ‏6037991234567890 → 6037 9912 3456 7890
func FormatCardNumber(value string) string { return group4(first(OnlyDigits(value), 16)) }

// IBANDigits ۲۴ رقم شبا بدون IR.
func IBANDigits(value string) string { return first(OnlyDigits(value), 24) }

// نویسه‌های نامرئی همراه شبای کپی‌شده از صفحهٔ فارسی یا پیام‌رسان می‌آیند
var ibanStrip = regexp.MustCompile(`[` + wsClass + `\x{061c}\x{200b}-\x{200f}\x{202a}-\x{202e}\x{2066}-\x{2069}-]`)
var ibanBody = regexp.MustCompile(`^[0-9]{24}$`)

// IsValidIBAN شبا (IBAN ایران): IR + ۲۴ رقم با رقم‌های کنترل ISO 13616. «IR» اختیاری است.
func IsValidIBAN(value string) bool {
	raw := ibanStrip.ReplaceAllString(jsUpper(ToEnDigits(value)), "")
	d := strings.TrimPrefix(raw, "IR")
	if !ibanBody.MatchString(d) {
		return false
	}
	r := 0
	for _, c := range d[2:] + "1827" + d[:2] {
		r = (r*10 + int(c-'0')) % 97
	}
	return r == 1
}

// BankByIBAN بانک از روی کد سه‌رقمی شبا.
func BankByIBAN(value string) (Bank, bool) {
	d := IBANDigits(value)
	if len(d) < 5 {
		return Bank{}, false
	}
	b, ok := ibanBankCodes[d[2:5]]
	return b, ok
}

// FormatIBAN ‏IR06 0170 0000 …
func FormatIBAN(value string) string {
	d := IBANDigits(value)
	if d == "" {
		return ""
	}
	return group4("IR" + d)
}
