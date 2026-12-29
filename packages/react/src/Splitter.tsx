"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { toFaDigits } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faSplitter } from "@kashi-ui/persian";
import { MoveMenu } from "./MoveMenu.js";

export interface SplitterProps {
  /** دقیقاً دو فرزند: پنل ابتدا و پنل انتها */
  children: [ReactNode, ReactNode];
  /** «horizontal» کنار هم، «vertical» زیر هم @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** اندازهٔ پنل اول به درصد */
  size?: number;
  defaultSize?: number;
  onSizeChange?: (percent: number) => void;
  /** @default 15 */
  min?: number;
  /** @default 85 */
  max?: number;
  /**
   * پنل با Enter، دوبار کلیک، کشیدن تا لبه یا منوی دستگیره کاملاً بسته و باز می‌شود. true یا "start" پنل اول، "end" پنل دوم.
   * اندازه در حالت بسته ۰ (یا برای "end" ۱۰۰) است.
   */
  collapsible?: boolean | "start" | "end";
  /** نام دستگیره، مثل «اندازهٔ فهرست فایل‌ها» @default «تغییر اندازهٔ پنل‌ها» */
  label?: string;
  /** ارتفاع ظرف در حالت افقی */
  height?: string;
  className?: string;
}

/**
 * دو پنل با مرز قابل‌کشیدن؛ با کیبورد: ←→ (یا ↑↓) پنج درصد، Home/End کمینه و بیشینه.
 * با collapsible، Enter یا دوبار کلیک پنل را می‌بندد و باز می‌کند.
 * کلیک یا لمس مرز (بدون کشیدن) منوی «کوچک‌تر، بزرگ‌تر، اندازهٔ پیش‌فرض» را باز می‌کند (WCAG 2.5.7).
 */
export function Splitter({ children, orientation = "horizontal", size, defaultSize = 40, onSizeChange, min = 15, max = 85, collapsible = false, label, height, className }: SplitterProps) {
  const M = useMessages({ common: faCommon, splitter: faSplitter });
  const { n } = useKashiLocale();
  label ??= M.splitter.label;
  // {open && <Panel />} یا یک فرزند تنها: بخش دیگر خالی می‌ماند
  const pane = (i: number) => (Array.isArray(children) ? children[i] : i ? null : children) as ReactNode;
  const [inner, setInner] = useState(defaultSize);
  const ask = size ?? inner;
  const current = Number.isFinite(ask) ? ask : 40;
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const vertical = orientation === "vertical";
  const edge = collapsible === "end" ? 100 : 0;
  const collapsed = !!collapsible && current === edge;
  // آخرین اندازهٔ باز، برای برگشتن پس از بستن
  const last = useRef(defaultSize);
  useEffect(() => {
    if (!collapsed) last.current = current;
  }, [collapsed, current]);
  const set = (p: number) => {
    const v = Math.round(Math.min(max, Math.max(min, p)) * 10) / 10;
    commit(v);
  };
  const commit = (v: number) => {
    if (size === undefined) setInner(v);
    onSizeChange?.(v);
  };
  const toggle = () => {
    if (!collapsed) return commit(edge);
    set(last.current === edge ? 40 : last.current);
  };
  // کشیدن تا نیمهٔ کمینه پنل را می‌بندد
  const drag = (p: number) => {
    if (collapsible && (edge ? p > (100 + max) / 2 : p < min / 2)) collapsed || commit(edge);
    else set(p);
  };
  const fromPointer = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    if (vertical) return drag(((e.clientY - r.top) / r.height) * 100);
    // در RTL پنل اول سمت راست است
    const rtl = getComputedStyle(box.current!).direction === "rtl";
    drag(((rtl ? r.right - e.clientX : e.clientX - r.left) / r.width) * 100);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const keys: Record<string, number> = vertical
      ? { ArrowUp: -5, ArrowDown: 5 }
      : { ArrowLeft: rtl ? 5 : -5, ArrowRight: rtl ? -5 : 5 };
    if (e.key in keys) set(current + keys[e.key]);
    else if (e.key === "Home") set(min);
    else if (e.key === "End") set(max);
    else if (e.key === "Enter" && collapsible) toggle();
    else return;
    e.preventDefault();
  };
  return (
    <div
      ref={box}
      className={cx("k-splitter", vertical && "k-splitter--vertical", className)}
      data-dragging={dragging ? "" : undefined}
      style={{ blockSize: height } as CSSProperties}
    >
      <div className="k-splitter__pane" data-collapsed={(collapsed && !edge) || undefined} style={vertical ? { blockSize: `${current}%` } : { inlineSize: `${current}%` }}>{pane(0)}</div>
      <div
        className="k-splitter__handle"
        role="separator"
        tabIndex={0}
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-valuenow={current}
        aria-valuemin={collapsible && !edge ? 0 : min}
        aria-valuemax={edge ? 100 : max}
        aria-valuetext={M.common.percent(n(Math.round(current)))}
        aria-label={label}
        data-dragging={dragging ? "" : undefined}
        data-collapsed={collapsed ? (edge ? "end" : "start") : undefined}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX, y: e.clientY, moved: false };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          const s = start.current;
          if (!dragging || !s) return;
          if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 4) return;
          s.moved = true;
          fromPointer(e);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => { setDragging(false); start.current = null; }}
        onClick={(e) => {
          if (start.current?.moved) return;
          const anchor = e.currentTarget;
          setMenu((m) => (m ? null : anchor));
        }}
        onDoubleClick={() => {
          if (!collapsible) return set(defaultSize);
          setMenu(null);
          toggle();
        }}
      />
      <div className="k-splitter__pane" data-collapsed={(collapsed && !!edge) || undefined}>{pane(1)}</div>
      {menu && (
        <MoveMenu
          anchor={menu}
          label={M.splitter.menu}
          onClose={(focus) => {
            setMenu(null);
            if (focus) menu.focus();
          }}
          actions={[
            ...(collapsible ? [{ label: collapsed ? M.splitter.expand : M.splitter.collapse, onSelect: toggle }] : []),
            { label: M.splitter.smaller, keepOpen: true, disabled: current <= min, onSelect: () => set(current - 5) },
            { label: M.splitter.larger, keepOpen: true, disabled: current >= max, onSelect: () => set(current + 5) },
            { label: M.splitter.reset, onSelect: () => set(defaultSize) },
          ]}
        />
      )}
    </div>
  );
}
