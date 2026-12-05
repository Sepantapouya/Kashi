package persian

import "regexp"

var plateTypes = map[string]string{
	"الف": "government", "پ": "police", "ث": "police", "ت": "taxi", "ع": "public", "ک": "agricultural",
	"ش": "army", "ز": "defense", "ف": "defense", "ژ": "disabled",
}

// PlateType نوع پلاک از روی حرف: private، taxi، public، agricultural، government، police، army، defense، disabled
func PlateType(letter string) string {
	if t, ok := plateTypes[letter]; ok {
		return t
	}
	return "private"
}

var plate2 = regexp.MustCompile(`^[1-9][0-9]$`)
var plate3 = regexp.MustCompile(`^[1-9][0-9]{2}$`)

// IsValidPlate پلاک «۱۲ ب ۳۴۵ ایران ۶۷»: first=۱۲، letter=ب، middle=۳۴۵، region=۶۷
func IsValidPlate(first, letter, middle, region string) bool {
	if !plate2.MatchString(OnlyDigits(first)) || !plate3.MatchString(OnlyDigits(middle)) || !plate2.MatchString(OnlyDigits(region)) {
		return false
	}
	for _, l := range PlateLetters {
		if l == letter {
			return true
		}
	}
	return false
}
