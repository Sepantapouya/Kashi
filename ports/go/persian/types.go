package persian

// Province استان با مرکز و پیش‌شمارهٔ تلفن ثابت.
type Province struct {
	Name     string `json:"name"`
	Capital  string `json:"capital"`
	AreaCode string `json:"areaCode"`
}
