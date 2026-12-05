<?php

declare(strict_types=1);

namespace Kashi\Persian;

/** سال شمسی بیرون از -61 تا 3177 یا عدد بزرگ‌تر از حد (RangeError در نسخهٔ TS) */
final class OutOfRangeException extends \RangeException
{
}
