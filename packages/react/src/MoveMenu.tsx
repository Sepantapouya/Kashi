"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { menuKeyDown, items } from "./DropdownMenu.js";
import { useIsomorphicLayoutEffect } from "./utils.js";

export interface MoveAction {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  /** منو پس از انتخاب باز می‌ماند (برای قدم‌های پشت‌سرهم، مثل «یک روز دیرتر») */
  keepOpen?: boolean;
}

/**
 * منوی جایگزین کشیدن (WCAG 2.5.7): با یک کلیک یا لمس روی دستگیره باز می‌شود و همان کاری را که کشیدن می‌کند
 * با دکمه انجام می‌دهد. در لایهٔ بالایی مرورگر (popover) و با position: fixed کنار دستگیره می‌نشیند تا overflow
 * یا transform هیچ والدی آن را نبرد و با اسکرول همراه دستگیره می‌ماند. Escape، Tab یا کلیک بیرون می‌بندد و فوکوس به دستگیره برمی‌گردد.
 */
/** منو زیر دستگیره (یا اگر جا نیست، بالای آن)، داخل صفحه */
function place(menu: HTMLElement, anchor: HTMLElement) {
  const r = anchor.getBoundingClientRect();
  const W = document.documentElement.clientWidth || innerWidth, H = document.documentElement.clientHeight || innerHeight, m = 8;
  const w = menu.offsetWidth, h = menu.offsetHeight;
  const x = Math.max(m, Math.min(getComputedStyle(anchor).direction === "rtl" ? r.right - w : r.left, W - w - m));
  let y = r.bottom + 4;
  if (y + h > H - m && r.top - h - 4 > m) y = r.top - h - 4;
  menu.style.setProperty("--_x", `${Math.round(x)}px`);
  menu.style.setProperty("--_y", `${Math.round(y)}px`);
}

export function MoveMenu({ anchor, actions, label, onClose }: { anchor: HTMLElement | null; actions: MoveAction[]; label: string; onClose: (focusAnchor: boolean) => void }) {
  const ref = useRef<HTMLUListElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useIsomorphicLayoutEffect(() => {
    const menu = ref.current as (HTMLUListElement & { showPopover?: () => void }) | null;
    if (!menu || !anchor) return;
    try { menu.showPopover?.(); } catch { /* بدون Popover API همان fixed */ }
    place(menu, anchor);
    items(menu)[0]?.focus({ preventScroll: true });
  }, [anchor]);

  useEffect(() => {
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !anchor?.contains(t)) closeRef.current(false);
    };
    // با اسکرول صفحه یا ظرف، منو همراه دستگیره جابه‌جا می‌شود
    const scroll = () => { if (ref.current && anchor) place(ref.current, anchor); };
    document.addEventListener("pointerdown", down, true);
    window.addEventListener("scroll", scroll, true);
    window.addEventListener("resize", scroll);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      window.removeEventListener("scroll", scroll, true);
      window.removeEventListener("resize", scroll);
    };
  }, [anchor]);

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    e.stopPropagation();
    menuKeyDown(e, ref.current, () => closeRef.current(true), () => closeRef.current(false));
  };

  return (
    <ul ref={ref} role="menu" aria-label={label} className="k-menu k-menu--context k-move-menu" {...({ popover: "manual" } as Record<string, string>)} onKeyDown={onKey}>
      {actions.map((a) => (
        <li role="none" key={a.label}>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            className="k-menu__item"
            aria-disabled={a.disabled || undefined}
            onClick={() => {
              if (a.disabled) return;
              a.onSelect();
              if (!a.keepOpen) closeRef.current(true);
            }}
          >
            <span>{a.label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
