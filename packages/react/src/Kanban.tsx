"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "./cx.js";
import { isRtl, useFlip } from "./dnd.js";
import { headingTag, useIsomorphicLayoutEffect, type HeadingLevel, arr, quoted } from "./utils.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { MoveMenu } from "./MoveMenu.js";
import { faCommon, faKanban } from "@kashi-ui/persian";

export interface KanbanColumn<T> {
  id: string;
  title: ReactNode;
  /** نام ستون برای صفحه‌خوان، اگر title متن ساده نیست */
  label?: string;
  items: T[];
  /** سقف کارت (WIP)؛ بیشتر از آن ستون هشدار می‌گیرد */
  limit?: number;
  /** رنگ نشانگر ستون، مثل "var(--k-chart-3)" */
  color?: string;
}

export interface KanbanCardState {
  handle: ReactNode;
  dragging: boolean;
}

export interface KanbanProps<T> {
  columns: KanbanColumn<T>[];
  getId: (item: T) => string;
  getLabel: (item: T) => string;
  /** با رها کردن کارت؛ ستون‌ها با ترتیب تازه */
  onChange: (columns: KanbanColumn<T>[]) => void;
  /** محتوای کارت */
  renderCard?: (item: T, state: KanbanCardState) => ReactNode;
  /** دکمهٔ «افزودن» پایین هر ستون */
  onAdd?: (columnId: string) => void;
  /** متن دکمهٔ افزودن */
  addLabel?: string;
  /** سطح عنوان ستون‌ها (۱ تا ۶)؛ با جای کامپوننت در ساختار عنوان‌های صفحه جور کنید @default 3 */
  headingLevel?: HeadingLevel;
  "aria-label"?: string;
  className?: string;
}

type Pos = { col: number; index: number };
const Grip = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    {[6, 10, 14].flatMap((y) => [<circle key={`a${y}`} cx="7.5" cy={y} r="1.3" />, <circle key={`b${y}`} cx="12.5" cy={y} r="1.3" />])}
  </svg>
);
const Plus = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="M10 5v10M5 10h10" /></svg>;
const tr = (el: HTMLElement) => {
  const [x = "0", y = "0"] = el.style.translate.split(" ");
  return [parseFloat(x) || 0, parseFloat(y) || 0];
};

/**
 * تابلوی کانبان: کارت‌ها را بین ستون‌ها بکشید، یا با کیبورد: فاصله برای برداشتن، بالا و پایین در ستون،
 * چپ و راست بین ستون‌ها (در راست‌به‌چپ، چپ یعنی ستون بعد)، فاصله برای رها کردن و Escape برای لغو.
 * کلیک یا لمس دستگیره (بدون کشیدن) منوی «یکی بالاتر، یکی پایین‌تر، انتقال به ستون…» را باز می‌کند (WCAG 2.5.7).
 */
export function Kanban<T>({ columns: columnsProp, getId, getLabel, onChange, renderCard, onAdd, addLabel, headingLevel, "aria-label": ariaLabel, className }: KanbanProps<T>) {
  // ستونی که items آن هنوز نرسیده، خالی است
  const columns = arr(columnsProp).map((c) => (arr(c.items) === c.items ? c : { ...c, items: arr(c.items) }));
  const H = headingTag(headingLevel, 3);
  const M = useMessages({ common: faCommon, kanban: faKanban });
  const { n } = useKashiLocale();
  const K = M.kanban;
  const root = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<KanbanColumn<T>[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [mode, setMode] = useState<"pointer" | "keyboard" | null>(null);
  const [live, setLive] = useState("");
  const drag = useRef<{ id: string; gx: number; gy: number; pointer: number; sx: number; sy: number; started: boolean } | null>(null);
  const [menu, setMenu] = useState<{ id: string; anchor: HTMLElement } | null>(null);
  const dragged = useRef(false);
  const cols = preview ?? columns;
  useFlip(root, cols.map((c) => c.items.map(getId).join(",")).join("|"));

  const colName = (c: KanbanColumn<T>) => c.label ?? (typeof c.title === "string" ? c.title : c.id);
  const find = (list: KanbanColumn<T>[], id: string): Pos => {
    for (let col = 0; col < list.length; col++) {
      const index = list[col].items.findIndex((x) => getId(x) === id);
      if (index >= 0) return { col, index };
    }
    return { col: -1, index: -1 };
  };
  const relocate = (list: KanbanColumn<T>[], from: Pos, to: Pos) => {
    const next = list.map((c) => ({ ...c, items: c.items.slice() }));
    const [it] = next[from.col].items.splice(from.index, 1);
    next[to.col].items.splice(to.index, 0, it);
    return next;
  };
  const cardEl = (id: string) => root.current?.querySelector<HTMLElement>(`[data-flip="${quoted(id)}"]`) ?? null;

  const finish = (commit: boolean) => {
    const id = active;
    if (id && preview) {
      const p = find(preview, id);
      const item = preview[p.col]?.items[p.index];
      if (item !== undefined) {
        // تابلو شاید هنگام کشیدن از سرور عوض شده باشد؛ جابه‌جایی روی دادهٔ تازه می‌نشیند، نه روی عکسِ لحظهٔ برداشتن
        const from = find(columns, id), col = columns.findIndex((c) => c.id === preview[p.col].id);
        if (commit && from.col >= 0 && col >= 0) {
          onChange(relocate(columns, from, { col, index: Math.min(p.index, columns[col].items.length) }));
          setLive(K.dropped(getLabel(item), colName(preview[p.col]), n(p.index + 1)));
        } else setLive(K.cancelled(getLabel(item)));
      }
    }
    if (id) {
      const el = cardEl(id);
      if (el) el.style.translate = "";
    }
    drag.current = null;
    setPreview(null);
    setActive(null);
    setMode(null);
  };
  // جابه‌جایی از منو: یک‌باره، مثل رها کردن
  const moveTo = (id: string, to: Pos) => {
    const from = find(columns, id);
    if (from.col < 0) return;
    const item = columns[from.col].items[from.index];
    const next = relocate(columns, from, to);
    onChange(next);
    setLive(K.dropped(getLabel(item), colName(next[to.col]), n(to.index + 1)));
  };
  const finishRef = useRef(finish);
  finishRef.current = finish;
  // کارتی که به ستون دیگر می‌رود دوباره ساخته می‌شود و فوکوس لحظه‌ای از دست می‌رود؛ در این فاصله blur لغو نکند
  const refocusing = useRef(false);
  // پس از هر جابه‌جایی کیبوردی، فوکوس همان لحظه (پیش از کلید بعدی) به دستگیرهٔ کارت برمی‌گردد
  useIsomorphicLayoutEffect(() => {
    if (mode !== "keyboard" || !active) return;
    const el = cardEl(active)?.querySelector<HTMLElement>(".k-kanban__handle");
    if (el && document.activeElement !== el) el.focus();
    refocusing.current = false;
  }, [preview, mode, active]);

  const follow = (x: number, y: number) => {
    const d = drag.current;
    if (!d) return;
    if (!d.started) {
      if (Math.hypot(x - d.sx, y - d.sy) < 5) return;
      d.started = true;
      setPreview(columns);
      setActive(d.id);
      setMode("pointer");
      return;
    }
    const el = cardEl(d.id);
    const list = preview;
    if (!el || !list) return;
    const [tx, ty] = tr(el);
    const r = el.getBoundingClientRect();
    el.style.translate = `${x - d.gx - (r.left - tx)}px ${y - d.gy - (r.top - ty)}px`;
    // ستون زیر اشاره‌گر
    const colEls = Array.from(root.current!.querySelectorAll<HTMLElement>(".k-kanban__col"));
    let col = colEls.findIndex((c) => {
      const b = c.getBoundingClientRect();
      return x >= b.left && x <= b.right;
    });
    if (col < 0) return;
    const center = y - d.gy + el.offsetHeight / 2;
    let index = 0;
    for (const o of Array.from(colEls[col].querySelectorAll<HTMLElement>("[data-flip]"))) {
      if (o === el) continue;
      const b = o.getBoundingClientRect();
      if (center > b.top - tr(o)[1] + b.height / 2) index++;
    }
    const from = find(list, d.id);
    if (from.col !== col || from.index !== index) setPreview(relocate(list, from, { col, index }));
  };

  const followRef = useRef(follow);
  followRef.current = follow;

  // اگر وسط کشیدن صفحه عوض شود، شنونده‌های window برداشته می‌شوند و onChange پس از بسته شدن صدا نمی‌خورد
  const detach = useRef<(() => void) | null>(null);
  useEffect(() => () => detach.current?.(), []);

  // رویدادها روی window گوش داده می‌شوند، نه روی کارت: کارتی که به ستون دیگر می‌رود دوباره ساخته می‌شود و pointer capture از دست می‌رود
  const onPointerDown = (e: PointerEvent<HTMLElement>, item: T) => {
    if (e.button !== 0 || drag.current) return;
    const t = e.target as HTMLElement;
    if (t.closest("a, input, textarea, select, button:not(.k-kanban__handle), [contenteditable]")) return;
    const r = e.currentTarget.getBoundingClientRect();
    const pid = e.pointerId;
    dragged.current = false;
    drag.current = { id: getId(item), gx: e.clientX - r.left, gy: e.clientY - r.top, pointer: pid, sx: e.clientX, sy: e.clientY, started: false };
    const move = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== pid) return;
      if (drag.current?.started) ev.preventDefault();
      followRef.current(ev.clientX, ev.clientY);
    };
    const stop = (ev: globalThis.PointerEvent, cancel = false) => {
      if (ev.pointerId !== pid) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", onCancel);
      if (drag.current?.started) {
        dragged.current = true;
        finishRef.current(!cancel);
      }
      else drag.current = null;
    };
    const up = (ev: globalThis.PointerEvent) => stop(ev);
    const onCancel = (ev: globalThis.PointerEvent) => stop(ev, true);
    window.addEventListener("pointermove", move, { passive: false });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", onCancel);
    detach.current = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", onCancel);
      drag.current = null;
    };
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, item: T) => {
    const id = getId(item);
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (active === id && mode === "keyboard") finish(true);
      else {
        const p = find(columns, id);
        // کارت در نمای پیش از رها کردن دیده می‌شود ولی از داده رفته است
        if (p.col < 0) return finish(false);
        setPreview(columns);
        setActive(id);
        setMode("keyboard");
        setLive(K.grabbed(getLabel(item), colName(columns[p.col])));
      }
      return;
    }
    if (active !== id || mode !== "keyboard" || !preview) return;
    if (e.key === "Escape") {
      e.preventDefault();
      finish(false);
      return;
    }
    const from = find(preview, id);
    const rtl = isRtl(root.current);
    const nextCol = rtl ? "ArrowLeft" : "ArrowRight";
    const prevCol = rtl ? "ArrowRight" : "ArrowLeft";
    let to: Pos | null = null;
    if (e.key === "ArrowUp" && from.index > 0) to = { col: from.col, index: from.index - 1 };
    else if (e.key === "ArrowDown" && from.index < preview[from.col].items.length - 1) to = { col: from.col, index: from.index + 1 };
    else if (e.key === nextCol && from.col < preview.length - 1) to = { col: from.col + 1, index: Math.min(from.index, preview[from.col + 1].items.length) };
    else if (e.key === prevCol && from.col > 0) to = { col: from.col - 1, index: Math.min(from.index, preview[from.col - 1].items.length) };
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    if (!to) return;
    const next = relocate(preview, from, to);
    refocusing.current = true;
    setPreview(next);
    setLive(K.moved(getLabel(item), colName(next[to.col]), n(to.index + 1)));
  };

  return (
    <div ref={root} className={cx("k-kanban", className)} role="group" aria-label={ariaLabel ?? K.label} data-dragging={active ? "" : undefined}>
      {cols.map((c, ci) => {
        const over = c.limit !== undefined && c.items.length > c.limit;
        const headId = `k-kanban-${c.id}`;
        return (
          <section key={c.id} className="k-kanban__col" aria-labelledby={headId} data-over={over ? "" : undefined} data-target={active && find(cols, active).col === ci ? "" : undefined}>
            <header className="k-kanban__head">
              {c.color && <span className="k-kanban__dot" style={{ background: c.color }} aria-hidden="true" />}
              <H className="k-kanban__title" id={headId}>{c.title}</H>
              <span className="k-kanban__count" aria-label={K.count(n(c.items.length))}>
                {n(c.items.length)}{c.limit !== undefined ? `/${n(c.limit)}` : ""}
              </span>
            </header>
            <ul className="k-kanban__list">
              {c.items.map((item) => {
                const id = getId(item);
                const dragging = active === id;
                const handle = (
                  <button
                    type="button"
                    className="k-kanban__handle"
                    aria-label={`${getLabel(item)}${M.common.list}${colName(c)}`}
                    aria-pressed={dragging && mode === "keyboard"}
                    aria-describedby={`${headId}-hint`}
                    onKeyDown={(e) => onKeyDown(e, item)}
                    aria-haspopup="menu"
                    aria-expanded={menu?.id === id}
                    onClick={(e) => {
                      if (dragged.current) {
                        dragged.current = false;
                        return;
                      }
                      if (mode === "keyboard") return;
                      const anchor = e.currentTarget;
                      setMenu((m) => (m?.id === id ? null : { id, anchor }));
                    }}
                    onBlur={() =>
                      mode === "keyboard" && dragging &&
                      setTimeout(() => {
                        if (!refocusing.current && !root.current?.contains(document.activeElement)) finishRef.current(false);
                      }, 0)
                    }
                  >
                    <Grip />
                  </button>
                );
                return (
                  <li
                    key={id}
                    className="k-kanban__card"
                    data-flip={id}
                    data-dragging={dragging ? "" : undefined}
                    data-mode={dragging ? mode ?? undefined : undefined}
                    onPointerDown={(e) => onPointerDown(e, item)}
                  >
                    {renderCard ? renderCard(item, { handle, dragging }) : (<>{handle}<span className="k-kanban__label">{getLabel(item)}</span></>)}
                  </li>
                );
              })}
              {c.items.length === 0 && <li className="k-kanban__empty">{K.empty}</li>}
            </ul>
            {onAdd && (
              <button type="button" className="k-kanban__add" onClick={() => onAdd(c.id)}>
                <Plus />
                {addLabel ?? K.add}
              </button>
            )}
            <span id={`${headId}-hint`} hidden>{K.instructions}</span>
          </section>
        );
      })}
      <span className="k-sr-only" aria-live="assertive">{live}</span>
      {menu && (() => {
        const p = find(columns, menu.id);
        if (p.col < 0) return null;
        const item = columns[p.col].items[p.index];
        const size = columns[p.col].items.length;
        return (
          <MoveMenu
            anchor={menu.anchor}
            label={K.menu(getLabel(item))}
            onClose={(focus) => {
              setMenu(null);
              // کارتی که به ستون دیگر رفته دوباره ساخته می‌شود؛ فوکوس پس از رندر به دستگیرهٔ تازه‌اش می‌رود
              if (focus) setTimeout(() => cardEl(menu.id)?.querySelector<HTMLElement>(".k-kanban__handle")?.focus());
            }}
            actions={[
              { label: K.up, disabled: p.index === 0, onSelect: () => moveTo(menu.id, { col: p.col, index: p.index - 1 }) },
              { label: K.down, disabled: p.index === size - 1, onSelect: () => moveTo(menu.id, { col: p.col, index: p.index + 1 }) },
              ...columns.flatMap((c, ci) => (ci === p.col ? [] : [{ label: K.toColumn(colName(c)), onSelect: () => moveTo(menu.id, { col: ci, index: c.items.length }) }])),
            ]}
          />
        );
      })()}
    </div>
  );
}
