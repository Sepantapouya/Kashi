package persian

import (
	"fmt"
	"regexp"
	"strconv"
	"time"
)

// تبدیل شمسی ↔ میلادی با الگوریتم Borkowski (همان کد کاشی و jalaali-js).

// MinJalaliYear و MaxJalaliYear محدودهٔ سال‌های پشتیبانی‌شده‌اند.
const (
	MinJalaliYear = -61
	MaxJalaliYear = 3177
)

// JalaliDate تاریخ شمسی.
type JalaliDate struct {
	Year  int `json:"jy"`
	Month int `json:"jm"`
	Day   int `json:"jd"`
}

func (d JalaliDate) String() string { return fmt.Sprintf("%d/%02d/%02d", d.Year, d.Month, d.Day) }

var breaks = []int{-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178}

func jalCal(jy int) (leap, gy, march int, err error) {
	gy = jy + 621
	leapJ, jp, jump := -14, breaks[0], 0
	if jy < jp || jy >= breaks[len(breaks)-1] {
		return 0, 0, 0, ErrOutOfRange
	}
	for _, jm := range breaks[1:] {
		jump = jm - jp
		if jy < jm {
			break
		}
		leapJ += jump/33*8 + jump%33/4
		jp = jm
	}
	n := jy - jp
	leapJ += n/33*8 + (n%33+3)/4
	if jump%33 == 4 && jump-n == 4 {
		leapJ++
	}
	leapG := gy/4 - (gy/100+1)*3/4 - 150
	march = 20 + leapJ - leapG
	if jump-n < 6 {
		n = n - jump + (jump+4)/33*33
	}
	leap = ((n+1)%33 - 1) % 4
	if leap == -1 {
		leap = 4
	}
	return leap, gy, march, nil
}

func g2d(gy, gm, gd int) int {
	d := (gy+(gm-8)/6+100100)*1461/4 + (153*((gm+9)%12)+2)/5 + gd - 34840408
	return d - (gy+100100+(gm-8)/6)/100*3/4 + 752
}

func d2g(jdn int) (gy, gm, gd int) {
	j := 4*jdn + 139361631
	j = j + (4*jdn+183187720)/146097*3/4*4 - 3908
	i := j%1461/4*5 + 308
	gd = i%153/5 + 1
	gm = i/153%12 + 1
	gy = j/1461 - 100100 + (8-gm)/6
	return
}

func j2d(jy, jm, jd int) (int, error) {
	_, gy, march, err := jalCal(jy)
	if err != nil {
		return 0, err
	}
	return g2d(gy, 3, march) + (jm-1)*31 - jm/7*(jm-7) + jd - 1, nil
}

func d2j(jdn int) (JalaliDate, error) {
	gy, _, _ := d2g(jdn)
	jy := gy - 621
	leap, _, march, err := jalCal(jy)
	if err != nil {
		return JalaliDate{}, err
	}
	k := jdn - g2d(gy, 3, march)
	if k >= 0 {
		if k <= 185 {
			return JalaliDate{jy, 1 + k/31, k%31 + 1}, nil
		}
		k -= 186
	} else {
		jy--
		k += 179
		if leap == 1 {
			k++
		}
	}
	return JalaliDate{jy, 7 + k/30, k%30 + 1}, nil
}

// IsLeapJalaliYear آیا سال شمسی کبیسه است؟ بیرون از محدودهٔ -61 تا 3177 false برمی‌گرداند
// (نسخهٔ TS در این حالت RangeError می‌دهد).
func IsLeapJalaliYear(jy int) bool {
	leap, _, _, err := jalCal(jy)
	return err == nil && leap == 0
}

// JalaliMonthLength تعداد روزهای یک ماه شمسی.
func JalaliMonthLength(jy, jm int) int {
	switch {
	case jm <= 6:
		return 31
	case jm <= 11:
		return 30
	case IsLeapJalaliYear(jy):
		return 30
	}
	return 29
}

// IsValidJalaliDate آیا این تاریخ شمسی وجود دارد؟
func IsValidJalaliDate(jy, jm, jd int) bool {
	return jy >= MinJalaliYear && jy <= MaxJalaliYear && jm >= 1 && jm <= 12 && jd >= 1 && jd <= JalaliMonthLength(jy, jm)
}

// ToJalali تاریخ میلادی → شمسی. سال و ماه و روزِ t در منطقهٔ زمانی خود t خوانده می‌شود.
func ToJalali(t time.Time) (JalaliDate, error) {
	y, m, d := t.Date()
	return d2j(g2d(y, int(m), d))
}

// ToGregorian شمسی → time.Time نیمه‌شب UTC.
func ToGregorian(jy, jm, jd int) (time.Time, error) {
	jdn, err := j2d(jy, jm, jd)
	if err != nil {
		return time.Time{}, err
	}
	gy, gm, gd := d2g(jdn)
	return time.Date(gy, time.Month(gm), gd, 0, 0, 0, 0, time.UTC), nil
}

// JalaliWeekday روز هفته با شروع از شنبه: ۰ = شنبه … ۶ = جمعه
func JalaliWeekday(t time.Time) int { return (int(t.Weekday()) + 1) % 7 }

// FormatOptions گزینه‌های FormatJalali.
type FormatOptions struct {
	// Style ‏"numeric" (۱۴۰۳/۰۵/۱۲، پیش‌فرض)، "long" (۱۲ مرداد ۱۴۰۳) یا "full" (جمعه ۱۲ مرداد ۱۴۰۳)
	Style string
	// Locale ‏"fa" (پیش‌فرض) یا "en"
	Locale string
	// Digits پیش‌فرض: فارسی برای fa و لاتین برای en
	Digits Digits
}

// FormatJalali تاریخ شمسی قالب‌بندی‌شده.
func FormatJalali(t time.Time, o FormatOptions) (string, error) {
	j, err := ToJalali(t)
	if err != nil {
		return "", err
	}
	en := o.Locale == "en"
	digits := o.Digits
	if digits == "" {
		digits = DigitsFa
		if en {
			digits = DigitsLatin
		}
	}
	var out string
	if o.Style == "" || o.Style == "numeric" {
		out = j.String()
	} else {
		months := JalaliMonths
		if en {
			months = JalaliMonthsEn
		}
		out = fmt.Sprintf("%d %s %d", j.Day, months[j.Month-1], j.Year)
		if o.Style == "full" {
			if w := JalaliWeekday(t); en {
				out = WeekdaysEn[w] + ", " + out
			} else {
				out = Weekdays[w] + " " + out
			}
		}
	}
	if digits == DigitsFa {
		return ToFaDigits(out), nil
	}
	return out, nil
}

var jalaliSep = `[` + wsClass + `]*[/\-.` + wsClass + `][` + wsClass + `]*`
var jalaliRe = regexp.MustCompile(`^([0-9]{4})` + jalaliSep + `([0-9]{1,2})` + jalaliSep + `([0-9]{1,2})$`)

// ParseJalali «۱۴۰۳/۵/۱۲»، «1403-05-12» یا «۱۴۰۳ ۰۵ ۱۲» را به تاریخ میلادی (نیمه‌شب UTC) تبدیل می‌کند.
func ParseJalali(text string) (time.Time, bool) {
	m := jalaliRe.FindStringSubmatch(ToEnDigits(jsTrim(text)))
	if m == nil {
		return time.Time{}, false
	}
	jy, _ := strconv.Atoi(m[1])
	jm, _ := strconv.Atoi(m[2])
	jd, _ := strconv.Atoi(m[3])
	if !IsValidJalaliDate(jy, jm, jd) {
		return time.Time{}, false
	}
	t, err := ToGregorian(jy, jm, jd)
	return t, err == nil
}
