"use client";

import { useEffect, useRef, useState } from "react";
import { toFaDigits } from "@kashi-ui/persian";
import { finite } from "./utils.js";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faCountdown } from "@kashi-ui/persian";

export interface CountdownProps {
  /** زمان پایان */
  to?: Date;
  /** یا مدت به ثانیه از لحظهٔ نمایش (مثلاً ۱۲۰ برای ارسال دوبارهٔ کد) */
  seconds?: number;
  onComplete?: () => void;
  /** «clock» مثل ۰۲:۳۴، «blocks» کادرهای روز/ساعت/دقیقه/ثانیه @default "clock" */
  variant?: "clock" | "blocks";
  /** از این تعداد ثانیه به پایان، رنگ هشدار می‌گیرد */
  warnAt?: number;
  /** @default "fa" */
  digits?: "fa" | "latin";
  /** نام برای صفحه‌خوان، مثل «زمان باقی‌مانده تا ارسال دوباره» */
  "aria-label"?: string;
  className?: string;
  labels?: { days?: string; hours?: string; minutes?: string; seconds?: string };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** شمارش معکوس با ارقام فارسی؛ هر ثانیه به‌روز می‌شود و در پایان onComplete را صدا می‌زند */
export function Countdown({ to, seconds, onComplete, variant = "clock", warnAt, digits, "aria-label": ariaLabel, className, labels = {} }: CountdownProps) {
  const M = useMessages({ common: faCommon, countdown: faCountdown });
  const { digits: D } = useKashiLocale();
  digits ??= D;
  const { days = M.countdown.days, hours = M.countdown.hours, minutes = M.countdown.minutes, seconds: secLabel = M.countdown.seconds } = labels;
  // سرور با ساعت خودش می‌شمارد؛ اختلاف چند ثانیه‌ای با مرورگر خطای hydrate نیست و تیک بعدی درستش می‌کند
  const end = useRef(to?.getTime() ?? Date.now() + finite(seconds ?? 0) * 1000);
  // تاریخ نامعتبر (NaN) صفر حساب می‌شود، نه «NaN» روی صفحه
  const secondsLeft = () => Math.max(0, Math.ceil((end.current - Date.now()) / 1000)) || 0;
  const [left, setLeft] = useState(secondsLeft);
  const done = useRef(false);
  // onComplete همان تابع آخرین رندر است، نه تابع لحظهٔ شروع
  const complete = useRef(onComplete);
  useEffect(() => { complete.current = onComplete; });

  useEffect(() => {
    end.current = to?.getTime() ?? Date.now() + finite(seconds ?? 0) * 1000;
    done.current = false;
    const tick = () => {
      const s = secondsLeft();
      setLeft(s);
      if (s === 0 && !done.current) {
        done.current = true;
        complete.current?.();
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [to?.getTime(), seconds]);

  const d = Math.floor(left / 86400), h = Math.floor((left % 86400) / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
  const f = (x: string | number) => (digits === "fa" ? toFaDigits(String(x)) : String(x));
  // متن کامل برای صفحه‌خوان؛ role="timer" به‌طور پیش‌فرض هر ثانیه خوانده نمی‌شود
  const spoken = [d && `${f(d)} ${days}`, h && `${f(h)} ${hours}`, m && `${f(m)} ${minutes}`, `${f(s)} ${secLabel}`].filter(Boolean).join(M.common.and);

  const urgent = warnAt !== undefined && left > 0 && left <= warnAt ? "" : undefined;
  if (variant === "blocks") {
    const units: [number, string][] = [...(d ? [[d, days] as [number, string]] : []), [h, hours], [m, minutes], [s, secLabel]];
    return (
      <div suppressHydrationWarning role="timer" aria-label={ariaLabel ? `${ariaLabel}: ${spoken}` : spoken} className={cx("k-countdown k-countdown--blocks", className)} data-done={left === 0 ? "" : undefined} data-urgent={urgent}>
        {units.map(([v, name]) => (
          <span key={name} className="k-countdown__unit" aria-hidden="true">
            <span className="k-countdown__num" suppressHydrationWarning>{f(pad(v))}</span>
            <span className="k-countdown__name">{name}</span>
          </span>
        ))}
      </div>
    );
  }
  const clock = (d ? `${d}:` : "") + (h || d ? `${pad(h)}:` : "") + `${pad(m)}:${pad(s)}`;
  return (
    <span suppressHydrationWarning role="timer" aria-label={ariaLabel ? `${ariaLabel}: ${spoken}` : spoken} className={cx("k-countdown", className)} data-done={left === 0 ? "" : undefined} data-urgent={urgent} dir="ltr">
      <span aria-hidden="true" suppressHydrationWarning>{f(clock)}</span>
    </span>
  );
}
