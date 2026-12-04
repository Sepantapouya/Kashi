package persian

import (
	"regexp"
	"strconv"
	"strings"
)

var billServices = map[byte]string{
	'1': "water", '2': "electricity", '3': "gas", '4': "landline", '5': "mobile", '6': "municipality", '8': "tax", '9': "fine",
}

// BillInfo اطلاعات قبض از روی شناسهٔ قبض و پرداخت.
type BillInfo struct {
	Service string `json:"service"`
	// Amount مبلغ به ریال
	Amount int64 `json:"amount"`
	// Year رقم آخر سال صدور
	Year   int `json:"year"`
	Period int `json:"period"`
}

func billCheckDigit(d string) int {
	sum, w := 0, 2
	for i := len(d) - 1; i >= 0; i-- {
		sum += int(d[i]-'0') * w
		if w == 7 {
			w = 2
		} else {
			w++
		}
	}
	if r := sum % 11; r >= 2 {
		return 11 - r
	}
	return 0
}

func cleanBill(v string) string { return strings.TrimLeft(OnlyDigits(v), "0") }

var billRe = regexp.MustCompile(`^[0-9]{6,13}$`)

// BillService نوع قبض: water، electricity، gas، landline، mobile، municipality، tax، fine.
func BillService(billID string) (string, bool) {
	d := cleanBill(billID)
	if len(d) < 6 || len(d) > 13 {
		return "", false
	}
	s, ok := billServices[d[len(d)-2]]
	return s, ok
}

// IsValidBillID شناسهٔ قبض: ۶ تا ۱۳ رقم، رقم آخر کنترل و رقم یکی‌مانده‌به‌آخر نوع خدمت.
func IsValidBillID(billID string) bool {
	d := cleanBill(billID)
	if _, ok := BillService(d); !billRe.MatchString(d) || !ok {
		return false
	}
	return billCheckDigit(d[:len(d)-1]) == int(d[len(d)-1]-'0')
}

// ParseBill اطلاعات قبض؛ اگر شناسهٔ قبض یا پرداخت نامعتبر یا ناجور باشد ok=false.
func ParseBill(billID, paymentID string) (BillInfo, bool) {
	b, p := cleanBill(billID), cleanBill(paymentID)
	if !IsValidBillID(b) || !billRe.MatchString(p) {
		return BillInfo{}, false
	}
	n := len(p)
	if billCheckDigit(p[:n-2]) != int(p[n-2]-'0') || billCheckDigit(b+p[:n-1]) != int(p[n-1]-'0') {
		return BillInfo{}, false
	}
	amount, _ := strconv.ParseInt("0"+p[:n-5], 10, 64)
	period, _ := strconv.Atoi(p[n-4 : n-2])
	service, _ := BillService(b)
	return BillInfo{Service: service, Amount: amount * 1000, Year: int(p[n-5] - '0'), Period: period}, true
}

// IsValidPaymentID شناسهٔ پرداخت فقط کنار شناسهٔ قبض خودش معتبر است.
func IsValidPaymentID(billID, paymentID string) bool {
	_, ok := ParseBill(billID, paymentID)
	return ok
}
