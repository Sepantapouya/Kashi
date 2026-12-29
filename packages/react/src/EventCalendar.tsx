"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { faCommon, faEventCalendar, formatJalali, getIranHoliday, jalaliMonthLength, jalaliWeekday, toGregorian, toJalali, toISODate } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { SegmentedControl } from "./SegmentedControl.js";
import { validDate, arr } from "./utils.js";
import { ClockBoundary } from "./ClockBoundary.js";

export type EventTone = "brand" | "success" | "warning" | "error" | "info" | "neutral";

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  /** پایان؛ پیش‌فرض یک ساعت پس از شروع (یا همان روز برای allDay) */
  end?: Date;
  /** تمام روز (یا چندروزه) */
  allDay?: boolean;
  tone?: EventTone;
}

export interface EventCalendarProps {
  events: CalendarEvent[];
  /** نما */
  view?: "month" | "week";
  defaultView?: "month" | "week";
  onViewChange?: (view: "month" | "week") => void;
  /** روزی که نما دور آن است (ماه یا هفتهٔ آن) */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  /** روز انتخاب‌شده (با کلیک یا Enter) */
  selected?: Date | null;
  onDateClick?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  /** بیشترین رویداد پیداشده در هر روز نمای ماه؛ بقیه «n رویداد دیگر» */
  maxPerDay?: number;
  /** نشان دادن تعطیلات رسمی ایران */
  holidays?: boolean;
  /** بازهٔ ساعت‌های نمای هفته */
  hours?: [number, number];
  /** «امروز»؛ برای آزمون و پیش‌نمایش ثابت */
  now?: Date;
  /** سطح heading عنوان ماه */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const key = (d: Date) => toISODate(d);
const endOf = (e: CalendarEvent) => e.end ?? (e.allDay ? e.start : new Date(e.start.getTime() + 3_600_000));
/** رویداد در این روز هست؟ */
const onDay = (e: CalendarEvent, d: Date) => {
  // پایان درست سر نیمه‌شب (۲۲:۰۰ تا ۰۰:۰۰) روز بعد را نمی‌گیرد
  const end = endOf(e), last = !e.allDay && end > e.start ? new Date(end.getTime() - 1) : end;
  const s = startOfDay(e.start).getTime(), en = startOfDay(last).getTime(), t = d.getTime();
  return t >= s && t <= en;
};
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const svg = (d: string) => <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

/**
 * تقویم رویدادهای شمسی با نمای ماه و هفته، شروع هفته از شنبه و تعطیلات رسمی ایران.
 * فرقش با Scheduler: آنجا برنامه‌ریزی ساعت‌به‌ساعت است؛ اینجا دید کلی ماه، مثل تقویم تیم یا رویدادهای فروشگاه.
 * نمای ماه role="grid" است: کلیدهای جهت (با رعایت RTL) بین روزها، PageUp/PageDown ماه قبل و بعد،
 * Home/End اول و آخر هفته، Enter روز را انتخاب می‌کند و Tab به رویدادهای همان روز می‌رود.
 */
export function EventCalendar(props: EventCalendarProps) {
  return <ClockBoundary fixed={props.now !== undefined}><EventCalendarView {...props} /></ClockBoundary>;
}

function EventCalendarView({
  events: eventsProp, view: viewProp, defaultView = "month", onViewChange, date: dateProp, defaultDate, onDateChange, selected, onDateClick, onEventClick,
  maxPerDay = 3, holidays = true, hours = [8, 20], now: nowProp, headingLevel = 2, className,
}: EventCalendarProps) {
  // رویداد بی‌تاریخ یا با تاریخ نامعتبر جایی در تقویم ندارد
  const events = useMemo(() => arr(eventsProp).filter((e) => validDate(e.start)), [eventsProp]);
  const M = useMessages({ common: faCommon, eventCalendar: faEventCalendar });
  const E = M.eventCalendar;
  const { locale, digits, n, weekdays, weekdaysShort, months } = useKashiLocale();
  const id = useId();
  const now = useMemo(() => validDate(nowProp) ?? new Date(), [nowProp?.getTime()]);
  const [innerView, setInnerView] = useState(defaultView);
  const view = viewProp ?? innerView;
  const [innerDate, setInnerDate] = useState(() => startOfDay(validDate(defaultDate) ?? now));
  const date = dateProp ? startOfDay(dateProp) : innerDate;
  const [focus, setFocus] = useState<Date>(date);
  const [expanded, setExpanded] = useState<string | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => setFocus(date), [date.getTime()]);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>(`[data-day="${key(focus)}"]`)?.focus();
  });

  const setDate = (d: Date) => {
    if (!dateProp) setInnerDate(startOfDay(d));
    onDateChange?.(startOfDay(d));
  };
  const setView = (v: "month" | "week") => {
    if (!viewProp) setInnerView(v);
    onViewChange?.(v);
  };

  const j = toJalali(date);
  const monthStart = toGregorian(j.jy, j.jm, 1);
  const days = useMemo(() => {
    if (view === "week") {
      const s = addDays(date, -jalaliWeekday(date));
      return Array.from({ length: 7 }, (_, i) => addDays(s, i));
    }
    const first = addDays(monthStart, -jalaliWeekday(monthStart));
    const len = jalaliMonthLength(j.jy, j.jm);
    const weeks = Math.ceil((jalaliWeekday(monthStart) + len) / 7);
    return Array.from({ length: weeks * 7 }, (_, i) => addDays(first, i));
  }, [view, date.getTime()]);

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    const sorted = [...events].sort((a, b) => Number(!!b.allDay) - Number(!!a.allDay) || a.start.getTime() - b.start.getTime());
    for (const d of days) map.set(key(d), sorted.filter((e) => onDay(e, d)));
    return map;
  }, [events, days]);

  const shift = (dir: 1 | -1) => {
    if (view === "week") setDate(addDays(date, dir * 7));
    else {
      const m = j.jm + dir;
      const y = j.jy + (m < 1 ? -1 : m > 12 ? 1 : 0);
      const mm = ((m - 1 + 12) % 12) + 1;
      setDate(toGregorian(y, mm, Math.min(j.jd, jalaliMonthLength(y, mm))));
    }
  };

  const fmt = (d: Date, style: "long" | "full" = "full") => formatJalali(d, { style, locale, digits });
  const timeText = (d: Date) => (digits === "fa" ? n(hhmm(d)) : hhmm(d));
  const when = (e: CalendarEvent) => {
    if (e.allDay) return same(e.start, endOf(e)) ? E.allDay : E.range(fmt(e.start, "long"), fmt(endOf(e), "long"));
    return E.range(timeText(e.start), timeText(endOf(e)));
  };
  const holidayOf = (d: Date) => (holidays ? getIranHoliday(d, { locale }) : null);

  const title = view === "month"
    ? `${months[j.jm - 1]} ${n(j.jy)}`
    : E.range(fmt(days[0], "long"), fmt(days[6], "long"));

  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!(e.target as HTMLElement).matches("[data-day]")) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let next: Date | null = null;
    if (e.key === "ArrowRight") next = addDays(focus, rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") next = addDays(focus, rtl ? 1 : -1);
    else if (e.key === "ArrowDown") next = addDays(focus, 7);
    else if (e.key === "ArrowUp") next = addDays(focus, -7);
    else if (e.key === "Home") next = addDays(focus, -jalaliWeekday(focus));
    else if (e.key === "End") next = addDays(focus, 6 - jalaliWeekday(focus));
    else if (e.key === "PageDown" || e.key === "PageUp") {
      const fj = toJalali(focus);
      const m = fj.jm + (e.key === "PageDown" ? 1 : -1);
      const y = fj.jy + (m < 1 ? -1 : m > 12 ? 1 : 0);
      const mm = ((m - 1 + 12) % 12) + 1;
      next = toGregorian(y, mm, Math.min(fj.jd, jalaliMonthLength(y, mm)));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onDateClick?.(focus);
      return;
    } else return;
    e.preventDefault();
    setFocus(next);
    moveFocus.current = true;
    if (!days.some((d) => same(d, next))) setDate(next);
  };

  const eventButton = (ev: CalendarEvent, d: Date, style?: CSSProperties) => (
    <button
      key={ev.id}
      type="button"
      className="k-evcal__event"
      data-tone={ev.tone && ev.tone !== "brand" ? ev.tone : undefined}
      style={style}
      tabIndex={same(d, focus) ? 0 : -1}
      aria-label={E.event(ev.title ?? "", when(ev))}
      onClick={(e) => {
        e.stopPropagation();
        onEventClick?.(ev);
      }}
    >
      {!ev.allDay && view === "month" && <span className="k-evcal__event-time" aria-hidden="true">{timeText(ev.start)}</span>}
      <span className="k-evcal__event-label" aria-hidden="true">{ev.title}</span>
    </button>
  );

  const H = `h${headingLevel}` as "h2";
  const header = (
    <div className="k-evcal__header">
      <H className="k-evcal__title" id={`${id}-title`} aria-live="polite">{title}</H>
      <div className="k-evcal__nav">
        <button type="button" className="k-btn k-btn--tertiary k-btn--sm k-btn--icon" aria-label={view === "week" ? E.prevWeek : E.prevMonth} onClick={() => shift(-1)}>{svg("m12 5-5 5 5 5")}</button>
        <button type="button" className="k-btn k-btn--secondary k-btn--sm" aria-pressed={days.some((d) => same(d, now)) && (view === "week" || toJalali(now).jm === j.jm)} onClick={() => setDate(now)}>{E.today}</button>
        <button type="button" className="k-btn k-btn--tertiary k-btn--sm k-btn--icon" aria-label={view === "week" ? E.nextWeek : E.nextMonth} onClick={() => shift(1)}>{svg("m8 5 5 5-5 5")}</button>
      </div>
      <SegmentedControl size="sm" aria-label={E.view} value={view} onChange={(v) => setView(v as "month" | "week")} options={[{ value: "month", label: E.month }, { value: "week", label: E.week }]} />
    </div>
  );

  if (view === "week") {
    const [h0, h1] = hours;
    const span = Math.max(1, h1 - h0);
    return (
      <div className={cx("k-evcal", className)} data-view="week">
        {header}
        <div className="k-evcal__grid" role="group" aria-labelledby={`${id}-title`}>
          <div className="k-evcal__wk">
            <div className="k-evcal__wk-head" aria-hidden="true" />
            {days.map((d) => (
              <div key={key(d)} className="k-evcal__wk-head" data-today={same(d, now) ? "" : undefined}>
                <div>{weekdaysShort[jalaliWeekday(d)]}</div>
                <div>{n(toJalali(d).jd)}</div>
              </div>
            ))}
            <div className="k-evcal__wk-label">{E.allDay}</div>
            {days.map((d) => (
              <div key={key(d)} className="k-evcal__wk-allday">
                {(byDay.get(key(d)) ?? []).filter((e) => e.allDay).map((ev) => eventButton(ev, focus))}
              </div>
            ))}
            <div className="k-evcal__hours" aria-hidden="true">
              {Array.from({ length: span }, (_, i) => <div key={i} className="k-evcal__hour">{n(String(h0 + i).padStart(2, "0"))}:{n("00")}</div>)}
            </div>
            {days.map((d) => {
              const timed = (byDay.get(key(d)) ?? []).filter((e) => !e.allDay);
              return (
                <div key={key(d)} className="k-evcal__col" role="group" aria-label={`${fmt(d)}${holidayOf(d) ? `${M.common.list}${E.holiday}` : ""}${timed.length ? "" : `${M.common.list}${E.noEvents}`}`} style={{ blockSize: `calc(var(--k-evcal-hour, var(--k-evcal-hour-default)) * ${span})` }}>
                  {timed.map((ev) => {
                    const s = Math.max(h0, ev.start.getHours() + ev.start.getMinutes() / 60 + (startOfDay(ev.start) < d ? -24 : 0));
                    const en = Math.min(h1, endOf(ev).getHours() + endOf(ev).getMinutes() / 60 + (startOfDay(endOf(ev)) > d ? 24 : 0));
                    const height = Math.max(((en - Math.max(s, h0)) / span) * 100, 100 / span / 2);
                    // رویداد بیرون از ساعت‌های دیدنی به لبهٔ ستون می‌چسبد، نه بیرون از تقویم
                    const top = Math.min(((Math.max(s, h0) - h0) / span) * 100, 100 - height);
                    return eventButton(ev, focus, { insetBlockStart: `${top}%`, blockSize: `${height}%` });
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const weeks = Array.from({ length: days.length / 7 }, (_, w) => days.slice(w * 7, w * 7 + 7));
  return (
    <div className={cx("k-evcal", className)} data-view="month">
      {header}
      <div ref={grid} className="k-evcal__grid" role="grid" aria-labelledby={`${id}-title`} onKeyDown={onGridKey}>
        <div className="k-evcal__weekdays" role="row">
          {weekdays.map((w, i) => (
            <div key={w} role="columnheader" className="k-evcal__weekday" aria-label={w}>
              <span aria-hidden="true">{weekdaysShort[i]}</span>
            </div>
          ))}
        </div>
        {weeks.map((week, w) => (
          <div key={w} className="k-evcal__week" role="row">
            {week.map((d) => {
              const list = byDay.get(key(d)) ?? [];
              const open = expanded === key(d);
              const shown = open ? list : list.slice(0, maxPerDay);
              const hidden = list.length - shown.length;
              const holiday = holidayOf(d);
              const isSel = !!selected && same(d, selected);
              const label = [fmt(d), holiday ? `${E.holiday}${holiday !== weekdays[6] ? `: ${holiday}` : ""}` : null, list.length ? E.events(n(list.length)) : E.noEvents].filter(Boolean).join(M.common.list);
              return (
                <div
                  key={key(d)}
                  role="gridcell"
                  className="k-evcal__day"
                  data-day={key(d)}
                  data-outside={toJalali(d).jm !== j.jm ? "" : undefined}
                  data-today={same(d, now) ? "" : undefined}
                  data-holiday={holiday ? "" : undefined}
                  aria-selected={onDateClick ? isSel : undefined}
                  aria-current={same(d, now) ? "date" : undefined}
                  tabIndex={same(d, focus) ? 0 : -1}
                  onFocus={(e) => e.target === e.currentTarget && setFocus(d)}
                  onClick={() => {
                    setFocus(d);
                    onDateClick?.(d);
                  }}
                >
                  {/* نام خانه از محتوایش: عدد دیدنی برای چشم، تاریخ کامل برای صفحه‌خوان؛ aria-label روی خانه متن دیدنی رویدادها را جا می‌انداخت */}
                  <span className="k-evcal__date"><span aria-hidden="true">{n(toJalali(d).jd)}</span><span className="k-sr-only">{label}</span></span>
                  {shown.map((ev) => eventButton(ev, d))}
                  {hidden > 0 && (
                    <button
                      type="button"
                      className="k-evcal__more"
                      tabIndex={same(d, focus) ? 0 : -1}
                      aria-expanded={false}
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpanded(key(d));
                      }}
                    >
                      {E.more(n(hidden))}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

