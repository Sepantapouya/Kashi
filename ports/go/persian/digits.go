package persian

import (
	"strconv"
	"strings"
)

// Digits خط ارقام خروجی.
type Digits string

const (
	// DigitsFa ارقام فارسی: ۱۴۰۳
	DigitsFa Digits = "fa"
	// DigitsLatin ارقام لاتین: 1403
	DigitsLatin Digits = "latin"
)

// jsWhitespace همان نویسه‌هایی است که \s و trim() در جاوااسکریپت می‌شناسند.
var jsWhitespace = string([]rune{
	'\t', '\n', '\v', '\f', '\r', ' ', 0x00a0, 0x1680, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005,
	0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000, 0xfeff,
})

// wsClass بدنهٔ کلاس regexp برای همان فاصله‌ها.
const wsClass = `\t\n\v\f\r \x{00a0}\x{1680}\x{2000}-\x{200a}\x{2028}\x{2029}\x{202f}\x{205f}\x{3000}\x{feff}`

func jsTrim(s string) string { return strings.Trim(s, jsWhitespace) }

// jsUpper مثل toUpperCase در JS برای نویسه‌هایی که به حرف یا رقم لاتین می‌رسند (ß → SS، ı → I).
func jsUpper(s string) string {
	var b strings.Builder
	for _, r := range s {
		switch {
		case r >= 'a' && r <= 'z':
			b.WriteRune(r - 32)
		case upperSpecial[r] != "":
			b.WriteString(upperSpecial[r])
		default:
			b.WriteRune(r)
		}
	}
	return b.String()
}

// ToFaDigits ارقام لاتین را فارسی می‌کند: 1403 → ۱۴۰۳
func ToFaDigits(s string) string {
	var b strings.Builder
	for _, r := range s {
		if r >= '0' && r <= '9' {
			b.WriteRune('۰' + r - '0')
		} else {
			b.WriteRune(r)
		}
	}
	return b.String()
}

// ToEnDigits ارقام فارسی و عربی را لاتین می‌کند: ۱۴۰۳ → 1403
func ToEnDigits(s string) string {
	var b strings.Builder
	for _, r := range s {
		switch {
		case r >= '۰' && r <= '۹':
			b.WriteRune('0' + r - '۰')
		case r >= '٠' && r <= '٩':
			b.WriteRune('0' + r - '٠')
		default:
			b.WriteRune(r)
		}
	}
	return b.String()
}

// OnlyDigits فقط ارقام (فارسی، عربی یا لاتین) را نگه می‌دارد و لاتین برمی‌گرداند.
func OnlyDigits(s string) string {
	var b strings.Builder
	for _, r := range ToEnDigits(s) {
		if r >= '0' && r <= '9' {
			b.WriteRune(r)
		}
	}
	return b.String()
}

// FormatNumber عدد صحیح با جداکنندهٔ هزارگان: 1250000 → ۱٬۲۵۰٬۰۰۰ یا 1,250,000
func FormatNumber(n int64, digits Digits) string {
	s := strconv.FormatInt(n, 10)
	sign := ""
	if s[0] == '-' {
		sign, s = "-", s[1:]
	}
	sep := ","
	if digits == DigitsFa {
		sep = "٬"
	}
	var parts []string
	for len(s) > 3 {
		parts = append([]string{s[len(s)-3:]}, parts...)
		s = s[:len(s)-3]
	}
	out := sign + strings.Join(append([]string{s}, parts...), sep)
	if digits == DigitsFa {
		return ToFaDigits(out)
	}
	return out
}

func group4(d string) string {
	var parts []string
	for len(d) > 4 {
		parts = append(parts, d[:4])
		d = d[4:]
	}
	return strings.Join(append(parts, d), " ")
}

// cut بخش‌های غیرخالی [0:a]، [a:b]… را با فاصله جدا می‌کند.
func cut(d string, bounds ...int) string {
	var parts []string
	prev := 0
	for _, b := range bounds {
		if b > len(d) {
			b = len(d)
		}
		if prev < b {
			parts = append(parts, d[prev:b])
		}
		prev = b
	}
	return strings.Join(parts, " ")
}

func allSame(s string) bool {
	return len(s) > 0 && strings.Count(s, s[:1]) == len(s)
}
