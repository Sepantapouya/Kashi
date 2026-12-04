package persian_test

import (
	"fmt"
	"time"

	"github.com/Sepantapouya/Kashi/ports/go/persian"
)

func Example() {
	fmt.Println(persian.IsValidNationalID("۰۰۱-۳۵۴۲۴۱-۹"))
	fmt.Println(persian.NormalizeMobile("+98 912 345 6789"))
	op, _ := persian.MobileOperator("0935")
	fmt.Println(op.Slug)
	bank, ok := persian.BankByCard("6037 9912 3456 7890")
	fmt.Println(bank.Name, ok)
	fmt.Println(persian.IsValidIBAN("IR06 2960 0000 0010 0324 2000 01"))
	ib, ok := persian.BankByIBAN("IR11 0170 0000 0012 3456 7890 01")
	fmt.Println(ib.Slug, ok)
	words, _ := persian.NumberToWords(1250000, "fa")
	fmt.Println(words)
	// Output:
	// true
	// 09123456789
	// irancell
	// بانک ملی true
	// true
	// melli true
	// یک میلیون و دویست و پنجاه هزار
}

func ExampleParseJalali() {
	t, ok := persian.ParseJalali("۱۴۰۳/۵/۱۲")
	fmt.Println(t.Format("2006-01-02"), ok)
	s, _ := persian.FormatJalali(time.Date(2024, 8, 2, 0, 0, 0, 0, time.UTC), persian.FormatOptions{Style: "full"})
	fmt.Println(s)
	// Output:
	// 2024-08-02 true
	// جمعه ۱۲ مرداد ۱۴۰۳
}
