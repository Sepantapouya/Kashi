"use client";

import { useEffect, useState, type HTMLAttributes } from "react";
import { validDate } from "./utils.js";
import { formatJalali, formatRelative } from "@kashi-ui/persian";
import { useKashiLocale } from "./KashiProvider.js";

export interface RelativeTimeProps extends Omit<HTMLAttributes<HTMLTimeElement>, "children"> {
  date: Date;
  /** @default "fa" */
  digits?: "fa" | "latin";
  /** فاصلهٔ به‌روزرسانی بر حسب میلی‌ثانیه؛ ۰ یعنی به‌روز نشود @default 60000 */
  refresh?: number;
}

/** «۵ دقیقه پیش» در یک <time> معنایی؛ تاریخ کامل شمسی در title و برای صفحه‌خوان در دسترس است */
export function RelativeTime({ date, digits, refresh = 60_000, ...rest }: RelativeTimeProps) {
  const { digits: D, locale } = useKashiLocale();
  digits ??= D;
  const [now, setNow] = useState(() => new Date());
  // ساعت و منطقهٔ زمانی سرور (معمولاً UTC) با مرورگر فرق دارد: «۵ دقیقه پیش» در سرور ممکن است در مرورگر «۶ دقیقه پیش» یا «دیروز» باشد.
  // متن سرور بی‌خطا پذیرفته می‌شود و بعد از hydrate عنصر با ساعت مرورگر دوباره ساخته می‌شود.
  const [client, setClient] = useState(false);
  // ۰، منفی، Infinity یا بیش از سقف setInterval (~۲۴٫۸ روز) حلقهٔ بی‌وقفه می‌سازد
  const every = Number.isFinite(refresh) && refresh > 0 ? Math.min(refresh, 2 ** 31 - 1) : 0;
  useEffect(() => {
    setClient(true);
    setNow(new Date());
    if (!every) return;
    const t = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(t);
  }, [every]);
  if (!validDate(date)) return <time {...rest} />;
  return (
    <time key={client ? "client" : "server"} suppressHydrationWarning dateTime={date.toISOString()} title={formatJalali(date, { style: "full", digits, locale })} {...rest}>
      {formatRelative(date, { now, digits, locale })}
    </time>
  );
}
