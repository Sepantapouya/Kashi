"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { faJson } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";

export interface JsonViewerProps {
  /** داده؛ یا متن JSON که خوانده می‌شود */
  data?: unknown;
  /** متن JSON (به‌جای data) */
  json?: string;
  /** عنوان، مثل «پاسخ GET /users/12» */
  title?: ReactNode;
  /** تا چند سطح از اول باز باشد */
  defaultExpandDepth?: number;
  /** نام ریشه در مسیرها */
  rootName?: string;
  /** دکمهٔ کپی مسیر کنار هر گره */
  copyPath?: boolean;
  /** دکمه‌های «باز کردن همه» و «بستن همه» */
  showControls?: boolean;
  /** رشته‌های بلندتر کوتاه نمایش داده می‌شوند */
  maxStringLength?: number;
  onCopy?: (path: string) => void;
  className?: string;
}

const IDENT = /^[A-Za-z_$][\w$]*$/;
const childPath = (parent: string, k: string | number) => (typeof k === "number" ? `${parent}[${k}]` : IDENT.test(k) ? `${parent}.${k}` : `${parent}[${JSON.stringify(k)}]`);
const isBranch = (v: unknown): v is object => typeof v === "object" && v !== null;
const entries = (v: object): [string | number, unknown][] => (Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v));

function allPaths(v: unknown, path: string, depth: number, max: number, out: Set<string>) {
  if (!isBranch(v) || depth >= max) return out;
  out.add(path);
  for (const [k, c] of entries(v)) allPaths(c, childPath(path, k), depth + 1, max, out);
  return out;
}

/**
 * نمایش درختی JSON برای پاسخ API، لاگ و تنظیمات: باز و بسته شدن هر شاخه، رنگ نوع مقدار و کپی مسیر (مثل user.roles[0]).
 * الگوی tree در APG: فقط یک گره در Tab است؛ ↑↓ بین گره‌ها، → باز می‌کند یا به فرزند می‌رود، ← می‌بندد یا به والد برمی‌گردد،
 * Home/End و * (باز کردن هم‌سطح‌ها). محتوا همیشه LTR است.
 */
export function JsonViewer({
  data, json, title, defaultExpandDepth = 1, rootName = "$", copyPath = true, showControls = true, maxStringLength = 200, onCopy, className,
}: JsonViewerProps) {
  const M = useMessages({ json: faJson });
  const J = M.json;
  const { n } = useKashiLocale();
  const parsed = useMemo((): { ok: true; value: unknown } | { ok: false } => {
    if (json === undefined) return { ok: true, value: data };
    try {
      return { ok: true, value: JSON.parse(json) };
    } catch {
      return { ok: false };
    }
  }, [data, json]);
  const value = parsed.ok ? parsed.value : undefined;
  const [open, setOpen] = useState<Set<string>>(() => allPaths(value, rootName, 0, defaultExpandDepth, new Set()));
  // داده‌ای که دیرتر می‌رسد هم تا defaultExpandDepth باز می‌شود
  const [was, setWas] = useState(value);
  if (was !== value) {
    setWas(value);
    if (!isBranch(was)) setOpen(allPaths(value, rootName, 0, defaultExpandDepth, new Set()));
  }
  const [picked, setActive] = useState(rootName);
  // با عوض شدن داده یا بسته شدن شاخه، گرهٔ فعال شاید دیگر نباشد؛ آن وقت Tab باید به ریشه برسد
  const shown = (v: unknown, path: string): boolean =>
    path === picked || (isBranch(v) && open.has(path) && picked.startsWith(path) && entries(v).some(([k, c]) => shown(c, childPath(path, k))));
  const active = shown(value, rootName) ? picked : rootName;
  const [copied, setCopied] = useState("");
  const tree = useRef<HTMLUListElement>(null);

  const toggle = (p: string, to?: boolean) => {
    const next = new Set(open);
    if (to ?? !next.has(p)) next.add(p);
    else next.delete(p);
    setOpen(next);
  };
  const copy = async (p: string) => {
    try {
      await navigator.clipboard.writeText(p);
      setCopied(J.copied);
      setTimeout(() => setCopied(""), 1500);
    } catch { /* بدون دسترسی به کلیپ‌بورد */ }
    onCopy?.(p);
  };

  const items = () => [...(tree.current?.querySelectorAll<HTMLElement>("[role=treeitem]") ?? [])];
  const focusItem = (el: HTMLElement | undefined) => {
    if (!el) return;
    setActive(el.dataset.path!);
    el.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const item = (e.target as HTMLElement).closest<HTMLElement>("[role=treeitem]");
    if (!item || e.target !== item) return;
    const list = items();
    const i = list.indexOf(item);
    const p = item.dataset.path!;
    const expanded = item.getAttribute("aria-expanded");
    const parent = item.parentElement?.closest<HTMLElement>("[role=treeitem]") ?? undefined;
    if (e.key === "ArrowDown") focusItem(list[i + 1]);
    else if (e.key === "ArrowUp") focusItem(list[i - 1]);
    else if (e.key === "Home") focusItem(list[0]);
    else if (e.key === "End") focusItem(list[list.length - 1]);
    // درخت LTR است: → باز، ← بسته
    else if (e.key === "ArrowRight") {
      if (expanded === "false") toggle(p, true);
      else if (expanded === "true") focusItem(list[i + 1]);
    } else if (e.key === "ArrowLeft") {
      if (expanded === "true") toggle(p, false);
      else focusItem(parent);
    } else if (e.key === "Enter" || e.key === " ") {
      if (expanded !== null) toggle(p);
    } else if (e.key === "*") {
      const sibs = [...(item.parentElement?.children ?? [])].map((c) => (c as HTMLElement).dataset.path).filter((x): x is string => !!x && open.has(x) === false);
      const next = new Set(open);
      for (const s of sibs) next.add(s);
      setOpen(next);
    } else return;
    e.preventDefault();
  };

  const scalar = (v: unknown) => {
    if (typeof v === "string") {
      const s = v.length > maxStringLength ? `${v.slice(0, maxStringLength)}…` : v;
      return <span className="k-json__string" title={v.length > maxStringLength ? v : undefined}>{JSON.stringify(s)}</span>;
    }
    if (typeof v === "number") return <span className="k-json__number">{String(v)}</span>;
    if (typeof v === "boolean") return <span className="k-json__boolean">{String(v)}</span>;
    return <span className="k-json__null">null</span>;
  };

  const node = (k: string | number | null, v: unknown, path: string, depth: number): ReactNode => {
    const branch = isBranch(v);
    const isOpen = branch && open.has(path);
    const kids = branch ? entries(v) : [];
    const arr = Array.isArray(v);
    const summary = arr ? J.items(n(kids.length)) : J.keys(n(kids.length));
    return (
      <li
        key={path}
        role="treeitem"
        data-path={path}
        aria-level={depth + 1}
        aria-expanded={branch ? isOpen : undefined}
        tabIndex={path === active ? 0 : -1}
        onFocus={(e) => e.target === e.currentTarget && setActive(path)}
      >
        <div
          className="k-json__row"
          style={{ "--_depth": depth } as Record<string, number>}
          onClick={() => {
            setActive(path);
            if (branch) toggle(path);
          }}
        >
          {branch ? (
            <span className="k-json__twisty" aria-hidden="true">
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"><path d="m4.5 2.5 3.5 3.5-3.5 3.5" /></svg>
            </span>
          ) : (
            <span className="k-json__twisty" aria-hidden="true" />
          )}
          {k !== null && (
            <>
              <span className="k-json__key">{typeof k === "number" ? k : JSON.stringify(k)}</span>
              <span className="k-json__punct">:</span>
            </>
          )}
          {branch ? (
            <>
              <span className="k-json__punct">{arr ? "[" : "{"}</span>
              {!isOpen && (
                <>
                  <span className="k-json__summary">{summary}</span>
                  <span className="k-json__punct">{arr ? "]" : "}"}</span>
                </>
              )}
            </>
          ) : (
            scalar(v)
          )}
          {copyPath && (
            <button
              type="button"
              className="k-json__copy"
              tabIndex={-1}
              aria-label={J.copyPath(path)}
              onClick={(e) => {
                e.stopPropagation();
                copy(path);
              }}
            >
              {J.copy}
            </button>
          )}
        </div>
        {isOpen && (
          <>
            <ul role="group">{kids.map(([ck, cv]) => node(ck, cv, childPath(path, ck), depth + 1))}</ul>
            <div className="k-json__row" style={{ "--_depth": depth } as Record<string, number>} aria-hidden="true">
              <span className="k-json__twisty" />
              <span className="k-json__punct">{arr ? "]" : "}"}</span>
            </div>
          </>
        )}
      </li>
    );
  };

  return (
    <section className={cx("k-json", className)} aria-label={typeof title === "string" ? title : J.label}>
      {(title || showControls) && (
        <div className="k-json__toolbar">
          {title ? <p className="k-json__title">{title}</p> : <span style={{ marginInlineEnd: "auto" }} />}
          {showControls && parsed.ok && isBranch(value) && (
            <>
              <button type="button" className="k-btn k-btn--tertiary k-btn--xs" onClick={() => setOpen(allPaths(value, rootName, 0, Infinity, new Set()))}>{J.expandAll}</button>
              <button type="button" className="k-btn k-btn--tertiary k-btn--xs" onClick={() => setOpen(new Set())}>{J.collapseAll}</button>
            </>
          )}
        </div>
      )}
      {parsed.ok ? (
        <ul ref={tree} role="tree" aria-label={typeof title === "string" ? title : J.label} className="k-json__tree" onKeyDown={onKey} dir="ltr">
          {node(null, value, rootName, 0)}
        </ul>
      ) : (
        <p className="k-json__error" role="alert">{J.invalid}</p>
      )}
      <span className="k-sr-only" aria-live="polite">{copied}</span>
    </section>
  );
}
