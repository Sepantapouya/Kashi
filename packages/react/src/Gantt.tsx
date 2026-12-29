"use client";

import { useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { formatJalali, getIranHoliday, toJalali } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faGantt } from "@kashi-ui/persian";
import { validDate, finite, arr } from "./utils.js";
import { ClockBoundary } from "./ClockBoundary.js";
import { MoveMenu } from "./MoveMenu.js";

export interface GanttTask {
  id: string;
  name: string;
  start: Date;
  /** روز پایان (شامل) */
  end: Date;
  /** درصد انجام‌شده (۰ تا ۱۰۰) */
  progress?: number;
  /** رنگ نوار؛ هر رنگ CSS یا توکن، مثل "var(--k-nemoodar-2)" */
  color?: string;
  /** شناسهٔ کارهایی که این کار بعد از آن‌ها شروع می‌شود */
  dependsOn?: string[];
  /** نقطهٔ عطف: یک روز، به شکل لوزی */
  milestone?: boolean;
}

export interface GanttProps {
  tasks: GanttTask[];
  /** عنوان برای صفحه‌خوان */
  label?: string;
  /** روز اول و آخر نمودار؛ پیش‌فرض کمی پیش و پس از کارها */
  from?: Date;
  to?: Date;
  /** امروز (برای خط امروز)؛ پیش‌فرض تاریخ دستگاه */
  today?: Date;
  /** جابه‌جا یا کشیدن نوار؛ بدون آن نمودار فقط‌خواندنی است */
  onTaskChange?: (task: GanttTask, change: { start: Date; end: Date }) => void;
  onTaskClick?: (task: GanttTask) => void;
  /**
   * در حالت ویرایش، کلیک یا لمس نوار منوی «یک روز زودتر/دیرتر، کوتاه‌تر/بلندتر» را باز می‌کند تا بدون کشیدن هم
   * بشود زمان را عوض کرد (WCAG 2.5.7). اگر با onTaskClick ویرایشگر خودتان را باز می‌کنید، false بدهید. @default true
   */
  rescheduleMenu?: boolean;
  /** تعطیلات رسمی ایران را هم مثل جمعه رنگ بزن @default true */
  holidays?: boolean;
  /** عنوان ستون کارها */
  taskHeader?: ReactNode;
  className?: string;
}

const DAY = 86400000;
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diffDays = (a: Date, b: Date) => Math.round((midnight(b).getTime() - midnight(a).getTime()) / DAY);

/**
 * نمودار گانت با تقویم شمسی: سرستون ماه و روز شمسی، جمعه و تعطیلات رسمی، خط امروز، وابستگی کارها و پیشرفت هر کار.
 * نوارها با ماوس و لمس جابه‌جا و کشیده می‌شوند و با کیبورد هم (جهت‌ها جابه‌جا، Shift + جهت طول).
 */
export function Gantt(props: GanttProps) {
  return <ClockBoundary fixed={props.today !== undefined}><GanttView {...props} /></ClockBoundary>;
}

function GanttView({ tasks: allTasksProp, label, from, to, today: todayProp, onTaskChange, onTaskClick, rescheduleMenu = true, holidays = true, taskHeader, className }: GanttProps) {
  const allTasks = arr(allTasksProp).map((t) => (t.name == null ? { ...t, name: "" } : t));
  // کاری با تاریخ شروع یا پایان نامعتبر کنار گذاشته می‌شود؛ وگرنه نوار و بازهٔ نمودار NaN می‌شد
  const tasks = allTasks.filter((t) => validDate(t.start) && validDate(t.end));
  const M = useMessages({ common: faCommon, gantt: faGantt });
  const { months, n, locale, digits } = useKashiLocale();
  const G = M.gantt;
  const id = useId();
  const today = midnight(validDate(todayProp) ?? new Date());
  const [live, setLive] = useState("");
  const [preview, setPreview] = useState<{ id: string; start: Date; end: Date } | null>(null);
  const dragRef = useRef<{ id: string; x: number; kind: "move" | "end"; start: Date; end: Date; dayPx: number; dir: number; moved: boolean; at?: { start: Date; end: Date } } | null>(null);

  const range = useMemo(() => {
    const starts = tasks.map((t) => midnight(t.start).getTime());
    const ends = tasks.map((t) => midnight(t.end).getTime());
    const a = validDate(from) ? midnight(from!) : addDays(new Date(Math.min(...starts, today.getTime())), -3);
    const b = validDate(to) ? midnight(to!) : addDays(new Date(Math.max(...ends, today.getTime())), 5);
    return { a, b, days: diffDays(a, b) + 1 };
  }, [tasks, from, to, today.getTime()]);

  const days = useMemo(() => Array.from({ length: range.days }, (_, i) => {
    const d = addDays(range.a, i);
    const j = toJalali(d);
    const off = d.getDay() === 5 || (holidays && !!getIranHoliday(d));
    return { d, j, off };
  }), [range.a.getTime(), range.days, holidays]);

  const monthsRow = useMemo(() => {
    const out: { key: string; label: string; span: number }[] = [];
    for (const { j } of days) {
      const key = `${j.jy}-${j.jm}`;
      const last = out[out.length - 1];
      if (last?.key === key) last.span++;
      else out.push({ key, label: `${months[j.jm - 1]} ${n(j.jy)}`, span: 1 });
    }
    return out;
  }, [days, months, n]);

  const byId = new Map(tasks.map((t) => [t.id, t]));
  const fmt = (d: Date) => formatJalali(d, { locale, digits });
  const shown = (t: GanttTask) => (preview && preview.id === t.id ? preview : { start: t.start, end: t.end });
  const editable = !!onTaskChange;

  const commit = (t: GanttTask, start: Date, end: Date) => {
    if (end < start) end = start;
    onTaskChange?.(t, { start, end });
    setLive(G.moved(t.name, fmt(start), fmt(end)));
  };

  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const todayIdx = diffDays(range.a, today);
  const rowIndex = new Map(tasks.map((t, i) => [t.id, i]));

  return (
    <div className={cx("k-gantt", className)} style={{ "--k-gantt-days": range.days } as CSSProperties}>
      <div className="k-gantt__scroll" role="region" aria-labelledby={`${id}-title`} tabIndex={0}>
        <span className="k-sr-only" id={`${id}-title`}>{label ?? G.label}</span>
        <div className="k-gantt__grid" role="table" aria-label={label ?? G.label} aria-rowcount={tasks.length + 1}>
          <div className="k-gantt__head" role="row">
            <div className="k-gantt__corner" role="columnheader">{taskHeader ?? G.task}</div>
            <div className="k-gantt__timehead" role="columnheader" aria-label={`${fmt(range.a)} – ${fmt(range.b)}`}>
              <div className="k-gantt__months" aria-hidden="true">
                {monthsRow.map((m) => <span key={m.key} className="k-gantt__month" style={{ gridColumn: `span ${m.span}` }}>{m.label}</span>)}
              </div>
              <div className="k-gantt__days" aria-hidden="true">
                {days.map(({ d, j, off }, i) => (
                  <span key={i} className="k-gantt__day" data-off={off || undefined} data-today={i === todayIdx || undefined} data-first={j.jd === 1 || undefined}>{n(j.jd)}</span>
                ))}
              </div>
            </div>
          </div>
          {tasks.map((t, row) => {
            const s = shown(t);
            const startIdx = diffDays(range.a, s.start);
            const len = t.milestone ? 1 : diffDays(s.start, s.end) + 1;
            const p = Math.max(0, Math.min(100, finite(t.progress)));
            const deps = (t.dependsOn ?? []).map((x) => byId.get(x)).filter(Boolean) as GanttTask[];
            const desc = [G.bar(t.name, fmt(s.start), fmt(s.end), n(p)), ...deps.map((d) => G.dependsOn(d.name))].join(M.common.comma);
            return (
              <div key={t.id} className="k-gantt__row" role="row" aria-rowindex={row + 2}>
                <div className="k-gantt__name" role="rowheader">
                  <span className="k-gantt__dot" style={t.color ? { background: t.color } : undefined} aria-hidden="true" />
                  <span className="k-gantt__label">{t.name}</span>
                  <span className="k-gantt__len">{G.days(n(len))}</span>
                </div>
                <div className="k-gantt__track" role="cell">
                  {days.map(({ off }, i) => off && <span key={i} className="k-gantt__off" style={{ gridColumn: `${i + 1}` }} aria-hidden="true" />)}
                  {deps.map((d) => {
                    const ds = shown(d);
                    const fromIdx = diffDays(range.a, ds.end) + 1;
                    const up = (rowIndex.get(d.id) ?? 0) - row;
                    return (
                      <span
                        key={d.id}
                        className="k-gantt__dep"
                        aria-hidden="true"
                        data-backward={fromIdx > startIdx || undefined}
                        data-below={up > 0 || undefined}
                        style={{ "--from": fromIdx, "--to": startIdx, "--rows": Math.abs(up) } as CSSProperties}
                      />
                    );
                  })}
                  <button
                    type="button"
                    className="k-gantt__bar"
                    data-milestone={t.milestone || undefined}
                    data-dragging={preview?.id === t.id || undefined}
                    data-done={p >= 100 || undefined}
                    style={{ "--start": startIdx, "--len": len, "--progress": `${p}%`, ...(t.color ? { "--k-gantt-color": t.color } : {}) } as CSSProperties}
                    aria-label={desc}
                    aria-describedby={editable ? `${id}-hint` : undefined}
                    aria-haspopup={editable && rescheduleMenu ? "menu" : undefined}
                    aria-expanded={editable && rescheduleMenu ? menu?.id === t.id : undefined}
                    onClick={(e) => {
                      if (dragRef.current?.moved) return;
                      onTaskClick?.(t);
                      if (editable && rescheduleMenu) {
                        const anchor = e.currentTarget;
                        setMenu((m) => (m?.id === t.id ? null : { id: t.id, anchor }));
                      }
                    }}
                    onKeyDown={(e) => {
                      if (!editable || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
                      e.preventDefault();
                      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
                      // در RTL زمان به چپ جلو می‌رود
                      const step = (e.key === "ArrowLeft" ? 1 : -1) * (rtl ? 1 : -1);
                      if (e.shiftKey && !t.milestone) commit(t, t.start, addDays(t.end, step));
                      else commit(t, addDays(t.start, step), addDays(t.end, step));
                    }}
                    onPointerDown={(e) => {
                      if (!editable || e.button !== 0) return;
                      const el = e.currentTarget;
                      el.setPointerCapture(e.pointerId);
                      const r = el.getBoundingClientRect();
                      const rtl = getComputedStyle(el).direction === "rtl";
                      const edge = rtl ? e.clientX - r.left : r.right - e.clientX;
                      dragRef.current = {
                        id: t.id, x: e.clientX, kind: !t.milestone && edge < 10 ? "end" : "move", start: t.start, end: t.end,
                        // نقطهٔ عطف لوزی چرخیده است و پهنایش یک روز نیست
                        dayPx: t.milestone ? (el.parentElement!.scrollWidth || r.width) / range.days : r.width / len, dir: rtl ? -1 : 1, moved: false,
                      };
                    }}
                    onPointerMove={(e) => {
                      const d = dragRef.current;
                      if (!d || d.id !== t.id) return;
                      const delta = Math.round(((e.clientX - d.x) * d.dir) / d.dayPx);
                      if (delta !== 0) d.moved = true;
                      if (!d.moved) return;
                      d.at = d.kind === "move"
                        ? { start: addDays(d.start, delta), end: addDays(d.end, delta) }
                        : { start: d.start, end: addDays(d.end, Math.max(delta, -diffDays(d.start, d.end))) };
                      setPreview({ id: t.id, ...d.at });
                    }}
                    onPointerUp={() => {
                      const d = dragRef.current;
                      // نه preview: رندر آخرین حرکت شاید هنوز نرسیده باشد
                      if (d?.moved && d.at) commit(t, d.at.start, d.at.end);
                      setPreview(null);
                      setTimeout(() => { dragRef.current = null; });
                    }}
                    onPointerCancel={() => { setPreview(null); dragRef.current = null; }}
                  >
                    {!t.milestone && <span className="k-gantt__fill" aria-hidden="true" />}
                    {!t.milestone && <span className="k-gantt__text" aria-hidden="true">{t.name}</span>}
                    {editable && !t.milestone && <span className="k-gantt__grip" aria-hidden="true" />}
                  </button>
                </div>
              </div>
            );
          })}
          {todayIdx >= 0 && todayIdx < range.days && (
            <span className="k-gantt__now" style={{ "--today": todayIdx } as CSSProperties} aria-hidden="true"><span>{G.today}</span></span>
          )}
        </div>
      </div>
      {editable && <span className="k-sr-only" id={`${id}-hint`}>{G.hint}</span>}
      <span className="k-sr-only" aria-live="polite">{live}</span>
      {menu && (() => {
        const t = byId.get(menu.id);
        if (!t) return null;
        const len = diffDays(t.start, t.end);
        return (
          <MoveMenu
            anchor={menu.anchor}
            label={G.menu(t.name)}
            onClose={(focus) => {
              setMenu(null);
              if (focus) menu.anchor.focus();
            }}
            actions={[
              { label: G.earlier, onSelect: () => commit(t, addDays(t.start, -1), addDays(t.end, -1)) },
              { label: G.later, onSelect: () => commit(t, addDays(t.start, 1), addDays(t.end, 1)) },
              ...(t.milestone ? [] : [
                { label: G.shorter, disabled: len <= 0, onSelect: () => commit(t, t.start, addDays(t.end, -1)) },
                { label: G.longer, onSelect: () => commit(t, t.start, addDays(t.end, 1)) },
              ]),
            ]}
          />
        );
      })()}
    </div>
  );
}
