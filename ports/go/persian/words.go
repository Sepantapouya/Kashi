package persian

import (
	"errors"
	"strings"
)

// ErrOutOfRange عدد یا سال بیرون از محدودهٔ پشتیبانی‌شده (RangeError در نسخهٔ TS).
var ErrOutOfRange = errors.New("persian: value out of supported range")

var (
	faOnes     = []string{"", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"}
	faTeens    = []string{"ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"}
	faTens     = []string{"", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"}
	faHundreds = []string{"", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"}
	faScales   = []string{"", "هزار", "میلیون", "میلیارد", "تریلیون"}
	enOnes     = []string{"", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"}
	enTens     = []string{"", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"}
	enScales   = []string{"", "thousand", "million", "billion", "trillion"}
)

func joinNonEmpty(sep string, parts ...string) string {
	out := parts[:0:0]
	for _, p := range parts {
		if p != "" {
			out = append(out, p)
		}
	}
	return strings.Join(out, sep)
}

func under1000(n int) string {
	var parts []string
	h, rest := n/100, n%100
	if h > 0 {
		parts = append(parts, faHundreds[h])
	}
	if rest >= 10 && rest < 20 {
		parts = append(parts, faTeens[rest-10])
	} else {
		if rest >= 20 {
			parts = append(parts, faTens[rest/10])
		}
		if rest%10 > 0 {
			parts = append(parts, faOnes[rest%10])
		}
	}
	return strings.Join(parts, " و ")
}

func under1000En(n int) string {
	h, rest := n/100, n%100
	tail := ""
	if rest < 20 {
		tail = enOnes[rest]
	} else {
		tail = enTens[rest/10]
		if rest%10 > 0 {
			tail += "-" + enOnes[rest%10]
		}
	}
	head := ""
	if h > 0 {
		head = enOnes[h] + " hundred"
	}
	return joinNonEmpty(" ", head, tail)
}

// NumberToWords عدد به حروف: 1250000 → «یک میلیون و دویست و پنجاه هزار»؛
// با locale "en" → «one million two hundred fifty thousand». قدر مطلق باید کمتر از ۱۰ به توان ۱۵ باشد.
func NumberToWords(n int64, locale string) (string, error) {
	en := locale == "en"
	if n == 0 {
		if en {
			return "zero", nil
		}
		return "صفر", nil
	}
	negative := n < 0
	if negative {
		n = -n
	}
	if n >= 1e15 || n < 0 {
		return "", ErrOutOfRange
	}
	var groups []string
	for i := 0; n > 0; i, n = i+1, n/1000 {
		g := int(n % 1000)
		if g == 0 {
			continue
		}
		if en {
			groups = append([]string{joinNonEmpty(" ", under1000En(g), enScales[i])}, groups...)
			continue
		}
		words := under1000(g)
		if i == 1 && g == 1 {
			words = ""
		}
		groups = append([]string{joinNonEmpty(" ", words, faScales[i])}, groups...)
	}
	if en {
		out := strings.Join(groups, " ")
		if negative {
			out = "minus " + out
		}
		return out, nil
	}
	out := strings.Join(groups, " و ")
	if negative {
		out = "منفی " + out
	}
	return out, nil
}
