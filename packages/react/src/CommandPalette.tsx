"use client";

import { arr, openerOf } from "./utils.js";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { toFaDigits } from "@kashi-ui/persian";
import { defaultFilter, highlight, type ComboboxOption } from "./Combobox.js";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommand, faCommon } from "@kashi-ui/persian";

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  icon?: ReactNode;
  /** میان‌بر نمایشی، مثل "Ctrl+N" */
  shortcut?: string;
  /** کلمه‌های اضافه برای جستجو */
  keywords?: string[];
  description?: string;
  onSelect?: () => void;
  /** به‌جای onSelect، رفتن به یک آدرس */
  href?: string;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
  /** باز کردن با Ctrl+K یا ⌘K @default true */
  shortcut?: boolean;
  placeholder?: string;
  emptyMessage?: ReactNode;
  labels?: { title?: string; navigate?: string; select?: string; close?: string; results?: (n: number) => string };
  className?: string;
}

/**
 * پالت فرمان: جستجوی سریع در عمل‌ها و صفحه‌ها با Ctrl+K.
 * پنجره روی <dialog> بومی است (تلهٔ فوکوس و Esc) و فهرست با الگوی combobox/listbox پیمایش می‌شود.
 */
export function CommandPalette({
  open, onOpenChange, items: itemsProp, shortcut = true, placeholder, emptyMessage,
  labels = {}, className,
}: CommandPaletteProps) {
  const items = arr(itemsProp);
  const M = useMessages({ command: faCommand, common: faCommon });
  const { n: N } = useKashiLocale();
  placeholder ??= M.command.placeholder;
  emptyMessage ??= M.command.empty;
  const id = useId();
  const listId = `${id}-list`;
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const opener = useRef<Element | null>(null);
  const [query, setQuery] = useState("");
  const [activeAt, setActive] = useState(0);
  const { title = M.command.title, navigate = M.command.navigate, select = M.command.select, close = M.common.close, results = (x: number) => M.common.results(N(x)) } = labels;

  // میان‌بر سراسری
  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K" || e.code === "KeyK")) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut, open, onOpenChange]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = openerOf();
      setQuery("");
      setActive(0);
      d.showModal();
      inputRef.current?.focus();
    } else if (!open && d.open) d.close();
  }, [open]);

  const filtered = useMemo(
    () => items.filter((it) => defaultFilter({ value: it.id, label: it.label, description: it.description, keywords: it.keywords } as ComboboxOption, query)),
    [items, query],
  );
  const active = Math.max(0, Math.min(activeAt, filtered.length - 1)); // فهرست تازه شاید کوتاه‌تر باشد

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  const run = (it: CommandItem | undefined) => {
    if (!it) return;
    onOpenChange(false);
    if (it.href) window.location.href = it.href;
    else it.onSelect?.();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const n = filtered.length;
    if (!n) return;
    if (e.key === "ArrowDown") setActive((active + 1) % n);
    else if (e.key === "ArrowUp") setActive((active - 1 + n) % n);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(n - 1);
    else if (e.key === "Enter") run(filtered[active]);
    else return;
    e.preventDefault();
  };

  let lastGroup: string | undefined;

  return (
    <dialog
      ref={ref}
      className={cx("k-dialog", "k-command", className)}
      aria-label={title}
      onClose={(e) => {
        // close و cancel فرزندها (پنجرهٔ تودرتو، لغو انتخاب فایل) هم در React بالا می‌آیند
        if (e.target !== e.currentTarget) return;
        onOpenChange(false);
        (opener.current as HTMLElement | null)?.focus?.();
      }}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onOpenChange(false);
      }}
      onClick={(e) => e.target === ref.current && onOpenChange(false)}
    >
      <div className="k-input">
        <span className="k-input__addon">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13.5 13.5 3 3" /></svg>
        </span>
        <input
          ref={inputRef}
          className="k-input__control"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={filtered.length ? `${listId}-${active}` : undefined}
          aria-label={title}
          placeholder={placeholder}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      <ul id={listId} role="listbox" aria-label={title} className="k-listbox k-listbox--inline k-command__list">
        {filtered.length === 0 && <li role="option" aria-disabled="true" aria-selected={false} className="k-listbox__empty">{emptyMessage}</li>}
        {filtered.map((it, i) => {
          const header = it.group && it.group !== lastGroup ? it.group : null;
          lastGroup = it.group;
          return [
            header && <li key={`g-${header}`} role="presentation" className="k-listbox__group">{header}</li>,
            <li
              key={it.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              data-active={i === active ? "" : undefined}
              className="k-option"
              onPointerDown={(e) => e.preventDefault()}
              onPointerMove={() => active !== i && setActive(i)}
              onClick={() => run(it)}
            >
              {it.icon}
              <span className="k-option__body">
                <span>{highlight(it.label, query)}</span>
                {it.description && <span className="k-option__desc">{it.description}</span>}
              </span>
              {it.shortcut && <span className="k-menu__shortcut" aria-hidden="true">{it.shortcut}</span>}
            </li>,
          ];
        })}
      </ul>
      <div className="k-command__footer" aria-hidden="true">
        <span><kbd className="k-kbd">↑</kbd><kbd className="k-kbd">↓</kbd>{navigate}</span>
        <span><kbd className="k-kbd">Enter</kbd>{select}</span>
        <span><kbd className="k-kbd">Esc</kbd>{close}</span>
      </div>
      <span className="k-sr-only" aria-live="polite">{query ? results(filtered.length) : ""}</span>
    </dialog>
  );
}
