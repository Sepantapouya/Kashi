package persian

import (
	"regexp"
	"strings"
)

// Operator اپراتور موبایل.
type Operator struct {
	Name string `json:"name"`
	// Slug ‏"mci"، "irancell" یا "rightel"
	Slug string `json:"slug"`
}

// NameEn نام انگلیسی اپراتور.
func (o Operator) NameEn() string { return OperatorNamesEn[o.Slug] }

// NormalizeMobile ‏+98912…، 0098912…، 98912… و 912… → 0912…؛ اگر ساختار درست نباشد همان ارقام برمی‌گردد.
func NormalizeMobile(value string) string {
	d := OnlyDigits(value)
	switch {
	case strings.HasPrefix(d, "00980"):
		d = d[4:]
	case strings.HasPrefix(d, "0098"):
		d = "0" + d[4:]
	case strings.HasPrefix(d, "980") && len(d) >= 12: // +98 0912…
		d = d[2:]
	case strings.HasPrefix(d, "98") && len(d) == 12:
		d = "0" + d[2:]
	case strings.HasPrefix(d, "9") && len(d) == 10:
		d = "0" + d
	}
	return d
}

var mobile = regexp.MustCompile(`^09[0-9]{9}$`)

// IsValidMobile موبایل ایران: ۱۱ رقم که با ۰۹ شروع می‌شود.
func IsValidMobile(value string) bool { return mobile.MatchString(NormalizeMobile(value)) }

// MobileOperator اپراتور از روی پیش‌شماره.
func MobileOperator(value string) (Operator, bool) {
	d := NormalizeMobile(value)
	if len(d) < 4 || !strings.HasPrefix(d, "09") {
		return Operator{}, false
	}
	o, ok := mobilePrefixes[d[2:4]]
	return o, ok
}

// FormatMobile ‏0912 345 6789
func FormatMobile(value string) string { return cut(first(NormalizeMobile(value), 11), 4, 7, 11) }

// NormalizeLandline ‏+98 21…، 0098… و 21… → 021…
func NormalizeLandline(value string) string {
	d := OnlyDigits(value)
	switch {
	case strings.HasPrefix(d, "00980"):
		d = d[4:]
	case strings.HasPrefix(d, "0098"):
		d = "0" + d[4:]
	case strings.HasPrefix(d, "980") && len(d) >= 12: // +98 0912…
		d = d[2:]
	case strings.HasPrefix(d, "98") && len(d) == 12:
		d = "0" + d[2:]
	case len(d) == 10 && d[0] >= '1' && d[0] <= '8':
		d = "0" + d
	}
	return d
}

// LandlineProvince نام استان از روی پیش‌شمارهٔ تلفن ثابت.
func LandlineProvince(value string) (string, bool) {
	d := NormalizeLandline(value)
	if len(d) < 3 || d[0] != '0' {
		return "", false
	}
	p, ok := landlineAreas[d[1:3]]
	return p, ok
}

var landline = regexp.MustCompile(`^0[0-9]{2}[2-9][0-9]{7}$`)

// IsValidLandline تلفن ثابت: ۱۱ رقم، پیش‌شمارهٔ معتبر استان و شمارهٔ ۸ رقمی که با ۰ یا ۱ شروع نمی‌شود.
func IsValidLandline(value string) bool {
	d := NormalizeLandline(value)
	_, ok := LandlineProvince(d)
	return landline.MatchString(d) && ok
}

// FormatLandline ‏021 8877 6655
func FormatLandline(value string) string { return cut(first(NormalizeLandline(value), 11), 3, 7, 11) }
