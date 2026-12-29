"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { formatTime, jalaliMonthLength, parseTime, toGregorian, toISODate, toJalali, faWheel } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { validDate, arr, reducedMotion, useFormReset } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { ClockBoundary } from "./ClockBoundary.js";

export interface WheelOption {
  value: string;
  label: string;
}

export interface WheelColumn {
  /** شناسهٔ ستون در value */
  key: string;
  /** نام ستون برای صفحه‌خوان، مثل «ماه» */
  label: string;
  options: WheelOption[];
}

export interface WheelPickerProps {
  columns: WheelColumn[];
  /** مقدار هر ستون: { month: "10", year: "1405" } */
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
  /** نام کل انتخاب‌گر برای صفحه‌خوان */
  "aria-label": string;
  /** تعداد گزینه‌های دیده‌شده (فرد) @default 5 */
  visible?: 3 | 5 | 7;
  /** متن بین ستون‌ها، مثل «:» */
  separator?: string;
  disabled?: boolean;
  /** جهت ستون‌ها؛ ساعت همیشه چپ‌به‌راست است */
  dir?: "rtl" | "ltr";
  className?: string;
}

/**
 * چرخ انتخاب برای گوشی: هر ستون با انگشت می‌چرخد و روی نزدیک‌ترین گزینه می‌ایستد.
 * هر ستون یک spinbutton است: ↑↓ یکی، PageUp/PageDown پنج‌تا، Home/End اول و آخر، و ← → بین ستون‌ها.
 */
export function WheelPicker({ columns: columnsProp, value, onChange, "aria-label": label, visible = 5, separator, disabled, dir, className }: WheelPickerProps) {
  const columns = arr(columnsProp);
  return (
    <div className={cx("k-wheels", className)} role="group" aria-label={label} aria-disabled={disabled || undefined} dir={dir} style={visible !== 5 ? ({ "--k-wheel-visible": visible } as CSSProperties) : undefined}>
      {columns.map((c, i) => [
        i > 0 && separator ? <span key={`${c.key}-s`} className="k-wheels__separator" aria-hidden="true">{separator}</span> : null,
        <Wheel key={c.key} column={c} value={value?.[c.key]} disabled={disabled} onPick={(v) => onChange({ ...value, [c.key]: v })} />,
      ])}
    </div>
  );
}

function Wheel({ column, value, disabled, onPick }: { column: WheelColumn; value: string; disabled?: boolean; onPick: (v: string) => void }) {
  const { label } = column, options = arr(column.options);
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // پس از هر انتخاب، حتی اگر مقدار پذیرفته نشود (min و max)، چرخ به مقدار واقعی برمی‌گردد
  const [tick, setTick] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const rowHeight = () => (scroller.current?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;

  // مقصد حرکت نرمِ خود چرخ؛ اگر دستگاه وسطش مکث کند، گزینهٔ میانی انتخاب کاربر حساب نمی‌شود
  const aim = useRef<number | null>(null);
  const free = () => { aim.current = null; };
  const place = () => {
    const s = scroller.current, h = rowHeight();
    if (!s || !h) return;
    const top = index * h;
    const calm = first.current || reducedMotion();
    first.current = false;
    if (Math.abs(s.scrollTop - top) <= 1) return;
    aim.current = calm ? null : top;
    s.scrollTo({ top, behavior: calm ? "auto" : "smooth" });
  };
  const latest = useRef(place);
  latest.current = place;
  useEffect(() => latest.current(), [index, options.length, tick]);
  // چرخ داخل زبانه یا پنجرهٔ بسته ارتفاع ندارد و مرورگر جای اسکرولش را نگه نمی‌دارد؛ با دیده شدن دوباره سر جایش می‌رود
  useEffect(() => {
    if (!scroller.current || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => { first.current = true; latest.current(); });
    ro.observe(scroller.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pick = (i: number) => {
    const next = options[Math.min(options.length - 1, Math.max(0, i))];
    if (disabled || !next) return;
    if (next.value !== options[index]?.value) onPick(next.value);
    setTick((t) => t + 1);
  };
  const held = useRef(false);
  /** چرخ که ایستاد، گزینهٔ وسط انتخاب می‌شود */
  const rest = () => {
    clearTimeout(timer.current);
    if (held.current) return;
    timer.current = setTimeout(() => {
      const h = rowHeight(), to = aim.current;
      aim.current = null;
      if (to !== null && scroller.current) {
        if (Math.abs(scroller.current.scrollTop - to) > 1) scroller.current.scrollTo({ top: to });
        return;
      }
      if (h && scroller.current) latestPick.current(Math.round(scroller.current.scrollTop / h));
    }, 110);
  };
  const latestPick = useRef(pick);
  latestPick.current = pick;
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowDown: index + 1, ArrowUp: index - 1, PageDown: index + 5, PageUp: index - 5, Home: 0, End: options.length - 1 };
    if (e.key in moves) pick(moves[e.key]);
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const all = [...(root.current?.parentElement?.querySelectorAll<HTMLElement>('[role="spinbutton"]') ?? [])];
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      all[all.indexOf(e.currentTarget) + ((e.key === "ArrowLeft") === rtl ? 1 : -1)]?.focus();
    } else return;
    e.preventDefault();
  };
  return (
    <div
      ref={root}
      className="k-wheel"
      role="spinbutton"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-valuemin={1}
      aria-valuemax={options.length}
      aria-valuenow={index + 1}
      aria-valuetext={options[index]?.label}
      onKeyDown={onKeyDown}
    >
      <div
        ref={scroller}
        className="k-wheel__scroll"
        // Chrome ظرف اسکرول‌شونده را خودش در Tab می‌گذارد؛ خود ستون فوکوس می‌گیرد
        tabIndex={-1}
        aria-hidden="true"
        onScroll={rest}
        // انگشتی که وسط چرخاندن مکث کرده هنوز انتخاب نکرده است
        onWheel={free}
        onPointerDown={free}
        onTouchStart={() => { held.current = true; free(); clearTimeout(timer.current); }}
        onTouchEnd={() => { held.current = false; rest(); }}
        onTouchCancel={() => { held.current = false; rest(); }}
      >
        {options.map((o, i) => (
          <div key={o.value} className="k-wheel__option" data-selected={i === index ? "" : undefined} onClick={() => { pick(i); root.current?.focus({ preventScroll: true }); }}>{o.label}</div>
        ))}
      </div>
    </div>
  );
}

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

export interface DateWheelPickerProps {
  value?: Date | null;
  /** بدون value، چرخ از امروز شروع می‌شود؛ تا کاربر نچرخانده onChange صدا زده نمی‌شود */
  defaultValue?: Date | null;
  onChange?: (value: Date) => void;
  /** @default صد سال پیش */
  min?: Date;
  /** @default ده سال بعد */
  max?: Date;
  /** نام فیلد فرم؛ تاریخ میلادی YYYY-MM-DD فرستاده می‌شود */
  name?: string;
  visible?: WheelPickerProps["visible"];
  disabled?: boolean;
  digits?: "fa" | "latin";
  /** @default "تاریخ" */
  "aria-label"?: string;
  className?: string;
}

/** تاریخ شمسی با سه چرخ روز، ماه و سال؛ طول ماه و سال کبیسه خودکار حساب می‌شود */
export function DateWheelPicker(props: DateWheelPickerProps) {
  return <ClockBoundary><DateWheels {...props} /></ClockBoundary>;
}

function DateWheels({ value, defaultValue, onChange, min, max, name, visible, disabled, digits, "aria-label": label, className }: DateWheelPickerProps) {
  const M = useMessages({ wheel: faWheel }).wheel;
  const { n, months, digits: D } = useKashiLocale();
  const f = (x: number) => n(x, digits ?? D);
  const [inner, setInner] = useState<Date | null>(() => validDate(defaultValue));
  const hidden = useRef<HTMLInputElement>(null);
  useFormReset(hidden, () => setInner(inner));
  const picked = value !== undefined ? validDate(value) : inner;
  const today = toJalali(new Date());
  const lo = validDate(min) ?? toGregorian(today.jy - 100, 1, 1), hi = validDate(max) ?? toGregorian(today.jy + 10, 12, 29);
  const clamp = (d: Date) => (toISODate(d) < toISODate(lo) ? lo : toISODate(d) > toISODate(hi) ? hi : d);
  const cur = toJalali(clamp(picked ?? new Date()));
  const change = (v: Record<string, string>) => {
    const jy = Number(v.year), jm = Number(v.month);
    // «۳۱» در ماه ۳۰ روزه به آخرین روز همان ماه می‌رود
    const g = clamp(toGregorian(jy, jm, Math.min(Number(v.day), jalaliMonthLength(jy, jm))));
    // ساعت مقدار قبلی حفظ می‌شود تا با TimeWheelPicker کنار هم کار کند
    const next = picked ? new Date(g.getFullYear(), g.getMonth(), g.getDate(), picked.getHours(), picked.getMinutes()) : g;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return (
    <>
      <WheelPicker
        aria-label={label ?? M.date}
        visible={visible}
        disabled={disabled}
        className={className}
        value={{ day: String(cur.jd), month: String(cur.jm), year: String(cur.jy) }}
        onChange={change}
        columns={[
          { key: "day", label: M.day, options: range(1, jalaliMonthLength(cur.jy, cur.jm)).map((d) => ({ value: String(d), label: f(d) })) },
          { key: "month", label: M.month, options: months.map((m, i) => ({ value: String(i + 1), label: m })) },
          { key: "year", label: M.year, options: range(toJalali(lo).jy, toJalali(hi).jy).map((y) => ({ value: String(y), label: f(y) })) },
        ]}
      />
      {name && <input ref={hidden} type="hidden" name={name} value={picked ? toISODate(picked) : ""} />}
    </>
  );
}

export interface TimeWheelPickerProps {
  /** "HH:MM" با ارقام لاتین */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  /** گام دقیقه‌ها @default 1 */
  step?: number;
  name?: string;
  visible?: WheelPickerProps["visible"];
  disabled?: boolean;
  digits?: "fa" | "latin";
  /** @default "ساعت" */
  "aria-label"?: string;
  className?: string;
}

const two = (x: number) => String(x).padStart(2, "0");

/** ساعت ۲۴ساعته با دو چرخ؛ مثل نوشتن «۱۴:۳۰»، ساعت چپ و دقیقه راست است */
export function TimeWheelPicker({ value, defaultValue, onChange, step = 1, name, visible, disabled, digits, "aria-label": label, className }: TimeWheelPickerProps) {
  const M = useMessages({ wheel: faWheel }).wheel;
  const { n, digits: D } = useKashiLocale();
  const [inner, setInner] = useState<string | null>(defaultValue ?? null);
  const hidden = useRef<HTMLInputElement>(null);
  useFormReset(hidden, () => setInner(inner));
  const picked = value !== undefined ? value : inner;
  const t = (picked && parseTime(picked)) || { hours: 0, minutes: 0 };
  const gap = Math.min(30, Math.max(1, Math.floor(step) || 1));
  const minutes = range(0, 59).filter((m) => m % gap === 0 || m === t.minutes);
  const opt = (x: number) => ({ value: String(x), label: n(two(x), digits ?? D) });
  return (
    <>
      <WheelPicker
        aria-label={label ?? M.time}
        dir="ltr"
        separator=":"
        visible={visible}
        disabled={disabled}
        className={className}
        value={{ hour: String(t.hours), minute: String(t.minutes) }}
        onChange={(v) => {
          const next = formatTime({ hours: Number(v.hour), minutes: Number(v.minute) });
          if (value === undefined) setInner(next);
          onChange?.(next);
        }}
        columns={[
          { key: "hour", label: M.hour, options: range(0, 23).map(opt) },
          { key: "minute", label: M.minute, options: minutes.map(opt) },
        ]}
      />
      {name && <input ref={hidden} type="hidden" name={name} value={picked ?? ""} />}
    </>
  );
}
