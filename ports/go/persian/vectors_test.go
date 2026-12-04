package persian

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"reflect"
	"sort"
	"testing"
	"time"
)

// همهٔ موردهای packages/persian/test/vectors.json (خروجی خود کد TypeScript کاشی).

type vectorFile struct {
	Data        map[string]json.RawMessage `json:"data"`
	JalaliYears [][3]json.RawMessage       `json:"jalaliYears"`
	Cases       map[string][][2]json.RawMessage
}

func loadVectors(t *testing.T) vectorFile {
	t.Helper()
	path := os.Getenv("KASHI_VECTORS")
	if path == "" {
		path = filepath.Join("..", "..", "..", "packages", "persian", "test", "vectors.json")
	}
	raw, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("read vectors: %v", err)
	}
	var v vectorFile
	if err := json.Unmarshal(raw, &v); err != nil {
		t.Fatal(err)
	}
	return v
}

var rangeErr = map[string]string{"error": "range"}

func date(s string) time.Time {
	t, err := time.Parse("2006-01-02", s)
	if err != nil {
		panic(err)
	}
	return t
}

func iso(t time.Time) string { return fmt.Sprintf("%04d-%02d-%02d", t.Year(), t.Month(), t.Day()) }

func orNil[T any](v T, ok bool) any {
	if !ok {
		return nil
	}
	return v
}

func orRange[T any](v T, err error) any {
	if errors.Is(err, ErrOutOfRange) {
		return rangeErr
	}
	if err != nil {
		panic(err)
	}
	return v
}

func s(a []any, i int) string { return a[i].(string) }
func n(a []any, i int) int    { return int(a[i].(float64)) }
func d(a []any, i int) Digits {
	if a[i] == nil {
		return ""
	}
	return Digits(a[i].(string))
}

// adapters: نام تابع در TS → اجرای تابع Go با آرگومان‌های JSON
var adapters = map[string]func(a []any) any{
	"toFaDigits":          func(a []any) any { return ToFaDigits(s(a, 0)) },
	"toEnDigits":          func(a []any) any { return ToEnDigits(s(a, 0)) },
	"onlyDigits":          func(a []any) any { return OnlyDigits(s(a, 0)) },
	"formatNumber":        func(a []any) any { return FormatNumber(int64(a[0].(float64)), d(a, 1)) },
	"isValidNationalId":   func(a []any) any { return IsValidNationalID(s(a, 0)) },
	"isValidLegalId":      func(a []any) any { return IsValidLegalID(s(a, 0)) },
	"economicCodeType":    func(a []any) any { k := EconomicCodeType(s(a, 0)); return orNil(string(k), k != "") },
	"isValidEconomicCode": func(a []any) any { return IsValidEconomicCode(s(a, 0)) },
	"normalizeTaxId":      func(a []any) any { return NormalizeTaxID(s(a, 0)) },
	"isValidTaxId":        func(a []any) any { return IsValidTaxID(s(a, 0)) },
	"isValidCardNumber":   func(a []any) any { return IsValidCardNumber(s(a, 0)) },
	"getBankByCard":       func(a []any) any { return orNil(BankByCard(s(a, 0))) },
	"formatCardNumber":    func(a []any) any { return FormatCardNumber(s(a, 0)) },
	"isValidIban":         func(a []any) any { return IsValidIBAN(s(a, 0)) },
	"getBankByIban":       func(a []any) any { return orNil(BankByIBAN(s(a, 0))) },
	"formatIban":          func(a []any) any { return FormatIBAN(s(a, 0)) },
	"ibanDigits":          func(a []any) any { return IBANDigits(s(a, 0)) },
	"normalizeMobile":     func(a []any) any { return NormalizeMobile(s(a, 0)) },
	"isValidMobile":       func(a []any) any { return IsValidMobile(s(a, 0)) },
	"getMobileOperator":   func(a []any) any { return orNil(MobileOperator(s(a, 0))) },
	"formatMobile":        func(a []any) any { return FormatMobile(s(a, 0)) },
	"isValidPostalCode":   func(a []any) any { return IsValidPostalCode(s(a, 0)) },
	"formatPostalCode":    func(a []any) any { return FormatPostalCode(s(a, 0)) },
	"normalizeLandline":   func(a []any) any { return NormalizeLandline(s(a, 0)) },
	"getLandlineProvince": func(a []any) any { return orNil(LandlineProvince(s(a, 0))) },
	"isValidLandline":     func(a []any) any { return IsValidLandline(s(a, 0)) },
	"formatLandline":      func(a []any) any { return FormatLandline(s(a, 0)) },
	"isValidBillId":       func(a []any) any { return IsValidBillID(s(a, 0)) },
	"billService":         func(a []any) any { return orNil(BillService(s(a, 0))) },
	"isValidPaymentId":    func(a []any) any { return IsValidPaymentID(s(a, 0), s(a, 1)) },
	"parseBill":           func(a []any) any { return orNil(ParseBill(s(a, 0), s(a, 1))) },
	"isValidSayad":        func(a []any) any { return IsValidSayad(s(a, 0)) },
	"formatSayad":         func(a []any) any { return FormatSayad(s(a, 0)) },
	"isValidPlate":        func(a []any) any { return IsValidPlate(s(a, 0), s(a, 1), s(a, 2), s(a, 3)) },
	"plateType":           func(a []any) any { return PlateType(s(a, 0)) },
	"numberToWords":       func(a []any) any { return orRange(NumberToWords(int64(a[0].(float64)), s(a, 1))) },
	"normalizePersian":    func(a []any) any { return NormalizePersian(s(a, 0), d(a, 1)) },
	"isLeapJalaliYear": func(a []any) any {
		if y := n(a, 0); y < MinJalaliYear || y > MaxJalaliYear {
			return rangeErr // Go به‌جای خطا false برمی‌گرداند؛ پایین جدا چک می‌شود
		}
		return IsLeapJalaliYear(n(a, 0))
	},
	"jalaliMonthLength": func(a []any) any { return JalaliMonthLength(n(a, 0), n(a, 1)) },
	"isValidJalaliDate": func(a []any) any { return IsValidJalaliDate(n(a, 0), n(a, 1), n(a, 2)) },
	"jalaliWeekday":     func(a []any) any { return JalaliWeekday(date(s(a, 0))) },
	"toJalali": func(a []any) any {
		j, err := ToJalali(date(s(a, 0)))
		return orRange([]int{j.Year, j.Month, j.Day}, err)
	},
	"toGregorian": func(a []any) any {
		t, err := ToGregorian(n(a, 0), n(a, 1), n(a, 2))
		return orRange(iso(t), err)
	},
	"formatJalali": func(a []any) any {
		return orRange(FormatJalali(date(s(a, 0)), FormatOptions{Style: s(a, 1), Locale: s(a, 2), Digits: d(a, 3)}))
	},
	"parseJalali": func(a []any) any { t, ok := ParseJalali(s(a, 0)); return orNil(iso(t), ok) },
}

// normalize خروجی Go را به همان شکل JSON درمی‌آورد تا با خروجی TS مقایسه شود.
func normalize(v any) any {
	b, err := json.Marshal(v)
	if err != nil {
		panic(err)
	}
	var out any
	_ = json.Unmarshal(b, &out)
	return out
}

func TestVectorsCoverEveryFunction(t *testing.T) {
	v := loadVectors(t)
	var missing, extra []string
	for fn := range v.Cases {
		if adapters[fn] == nil {
			missing = append(missing, fn)
		}
	}
	for fn := range adapters {
		if v.Cases[fn] == nil {
			extra = append(extra, fn)
		}
	}
	sort.Strings(missing)
	if len(missing)+len(extra) > 0 {
		t.Fatalf("missing adapters %v, unknown %v", missing, extra)
	}
}

func TestVectors(t *testing.T) {
	v := loadVectors(t)
	total := 0
	for fn, cases := range v.Cases {
		fn, cases := fn, cases
		t.Run(fn, func(t *testing.T) {
			fails := 0
			for _, c := range cases {
				var args []any
				var want any
				_ = json.Unmarshal(c[0], &args)
				_ = json.Unmarshal(c[1], &want)
				got := normalize(adapters[fn](args))
				if !reflect.DeepEqual(got, want) {
					if fails++; fails <= 15 {
						t.Errorf("%s(%q) = %#v, want %#v", fn, args, got, want)
					}
				}
			}
		})
		total += len(cases)
	}
	if total < 20000 {
		t.Fatalf("only %d cases", total)
	}
}

func TestLeapOutOfRangeIsFalse(t *testing.T) {
	if IsLeapJalaliYear(-62) || IsLeapJalaliYear(3178) {
		t.Fatal("out-of-range years must not be leap")
	}
}

func TestEveryDay1300To1500(t *testing.T) {
	v := loadVectors(t)
	start := map[int]string{}
	for _, row := range v.JalaliYears {
		var jy int
		var g string
		_ = json.Unmarshal(row[0], &jy)
		_ = json.Unmarshal(row[2], &g)
		start[jy] = g
	}
	day := date(start[1300])
	checked := 0
	for jy := 1300; jy <= 1500; jy++ {
		if iso(day) != start[jy] {
			t.Fatalf("1 Farvardin %d: %s, want %s", jy, iso(day), start[jy])
		}
		for jm := 1; jm <= 12; jm++ {
			for jd := 1; jd <= JalaliMonthLength(jy, jm); jd++ {
				j, _ := ToJalali(day)
				g, _ := ToGregorian(jy, jm, jd)
				if j != (JalaliDate{jy, jm, jd}) || !g.Equal(day) {
					t.Fatalf("%s ↔ %d/%d/%d: got %v and %s", iso(day), jy, jm, jd, j, iso(g))
				}
				day = day.AddDate(0, 0, 1)
				checked++
			}
		}
	}
	if checked < 73000 {
		t.Fatalf("only %d days", checked)
	}
}

func TestYearTableWholeRange(t *testing.T) {
	v := loadVectors(t)
	for _, row := range v.JalaliYears {
		var jy int
		var leap bool
		var g string
		_ = json.Unmarshal(row[0], &jy)
		_ = json.Unmarshal(row[1], &leap)
		_ = json.Unmarshal(row[2], &g)
		if IsLeapJalaliYear(jy) != leap {
			t.Fatalf("leap %d", jy)
		}
		if got, _ := ToGregorian(jy, 1, 1); iso(got) != g {
			t.Fatalf("nowruz %d: %s want %s", jy, iso(got), g)
		}
		if jy > MinJalaliYear {
			prev, _ := ToJalali(date(g).AddDate(0, 0, -1))
			if prev != (JalaliDate{jy - 1, 12, JalaliMonthLength(jy-1, 12)}) {
				t.Fatalf("eve of %d: %v", jy, prev)
			}
		}
	}
}

func TestTables(t *testing.T) {
	v := loadVectors(t)
	check := func(name string, got any) {
		var want any
		_ = json.Unmarshal(v.Data[name], &want)
		if g := normalize(got); !reflect.DeepEqual(g, want) {
			t.Errorf("data.%s differs:\n got %v\nwant %v", name, g, want)
		}
	}
	check("cardBins", cardBins)
	check("ibanBankCodes", ibanBankCodes)
	check("mobilePrefixes", mobilePrefixes)
	check("landlineAreas", landlineAreas)
	check("bankNamesEn", BankNamesEn)
	check("operatorNamesEn", OperatorNamesEn)
	check("messages", Messages)
	check("provinces", Provinces)
	check("jalaliMonths", JalaliMonths)
	check("plateLetters", PlateLetters)
	up := map[string]string{}
	for r, s := range upperSpecial {
		up[string(r)] = s
	}
	check("upperSpecial", up)
	if b, _ := BankByCard("603799"); b.NameEn() != "Bank Melli" {
		t.Error(b.NameEn())
	}
}
