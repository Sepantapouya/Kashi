"""عدد به حروف."""

_ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"]
_TEENS = ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"]
_TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"]
_HUNDREDS = ["", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"]
_SCALES = ["", "هزار", "میلیون", "میلیارد", "تریلیون"]
_EN_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
            "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"]
_EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
_EN_SCALES = ["", "thousand", "million", "billion", "trillion"]


def _under1000(n: int) -> str:
    parts = []
    h, rest = divmod(n, 100)
    if h:
        parts.append(_HUNDREDS[h])
    if 10 <= rest < 20:
        parts.append(_TEENS[rest - 10])
    else:
        if rest >= 20:
            parts.append(_TENS[rest // 10])
        if rest % 10:
            parts.append(_ONES[rest % 10])
    return " و ".join(parts)


def _under1000_en(n: int) -> str:
    h, rest = divmod(n, 100)
    tail = _EN_ONES[rest] if rest < 20 else _EN_TENS[rest // 10] + (f"-{_EN_ONES[rest % 10]}" if rest % 10 else "")
    return " ".join(p for p in (f"{_EN_ONES[h]} hundred" if h else "", tail) if p)


def number_to_words(value: int, locale: str = "fa") -> str:
    """1250000 → «یک میلیون و دویست و پنجاه هزار»؛ locale="en" → «one million two hundred fifty thousand».

    برای اعداد صحیح با قدر مطلق کمتر از ۱۰ به توان ۱۵؛ بیشتر از آن ValueError.
    """
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError("number_to_words accepts int")
    en = locale == "en"
    if value == 0:
        return "zero" if en else "صفر"
    negative = value < 0
    n = -value if negative else value
    if n >= 10 ** 15:
        raise ValueError("عدد بزرگ‌تر از حد پشتیبانی‌شده است")
    groups = []
    i = 0
    while n > 0:
        n, g = divmod(n, 1000)
        if g:
            if en:
                groups.insert(0, " ".join(p for p in (_under1000_en(g), _EN_SCALES[i]) if p))
            else:
                words = "" if i == 1 and g == 1 else _under1000(g)
                groups.insert(0, " ".join(p for p in (words, _SCALES[i]) if p))
        i += 1
    if en:
        return ("minus " if negative else "") + " ".join(groups)
    return ("منفی " if negative else "") + " و ".join(groups)
