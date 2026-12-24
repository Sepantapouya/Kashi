"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { faGroup, faOrgChart } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { Avatar } from "./Avatar.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { arr, quoted } from "./utils.js";

export interface OrgNode {
  id: string;
  name: string;
  /** سمت، مثل «مدیر فنی» */
  title?: string;
  /** نشانی عکس؛ بدون آن حروف اول نام. با null آواتار نمایش داده نمی‌شود (برای واحدها) */
  avatar?: string | null;
  /** متن یا نشان کوچک زیر سمت، مثل نام شهر یا «استخدام می‌کنیم» */
  meta?: ReactNode;
  children?: OrgNode[];
}

export interface OrgChartProps {
  /** معمولاً یک ریشه؛ چند ریشه کنار هم می‌آیند */
  items: OrgNode[];
  /** شاخه‌ها باز و بسته شوند @default true */
  collapsible?: boolean;
  /** شناسهٔ شاخه‌های بسته، کنترل‌شده */
  collapsed?: string[];
  defaultCollapsed?: string[];
  onCollapsedChange?: (ids: string[]) => void;
  /** کارت‌ها انتخاب‌شدنی می‌شوند */
  onSelect?: (id: string, node: OrgNode) => void;
  selected?: string | null;
  defaultSelected?: string | null;
  /** «auto»: در جای باریک فهرست تودرتو می‌شود؛ «list» همیشه فهرست @default "auto" */
  layout?: "auto" | "list";
  /** محتوای دلخواه کارت به‌جای آواتار، نام و سمت */
  renderNode?: (node: OrgNode) => ReactNode;
  /** @default "چارت سازمانی" */
  "aria-label"?: string;
  className?: string;
}

const total = (n: OrgNode): number => arr(n.children).reduce((s, c) => s + 1 + total(c), 0);

/**
 * چارت سازمانی: کارت افراد با خط‌های اتصال، شاخه‌های بازشدنی و پیمایش با صفحه‌کلید مثل درخت.
 * زیرمجموعه‌های پایانیِ زیاد، ستونی چیده می‌شوند تا چارت پهن نشود و در گوشی همه‌چیز فهرست تودرتو است.
 */
export function OrgChart({
  items: itemsProp, collapsible = true, collapsed, defaultCollapsed, onCollapsedChange, onSelect, selected, defaultSelected = null, layout = "auto", renderNode, "aria-label": label, className,
}: OrgChartProps) {
  const items = arr(itemsProp);
  const M = useMessages({ orgChart: faOrgChart, group: faGroup });
  const { n } = useKashiLocale();
  const [innerClosed, setInnerClosed] = useState(() => arr(defaultCollapsed));
  const [innerSel, setInnerSel] = useState(defaultSelected);
  const [focusId, setFocusId] = useState<string | null>(null);
  const closed = collapsible ? collapsed ?? innerClosed : [];
  const sel = selected !== undefined ? selected : innerSel;
  const root = useRef<HTMLDivElement>(null);

  // نمودار پهن‌تر از جایش، از وسط (زیر ریشه) دیده شود
  useEffect(() => {
    const el = root.current, top = el?.querySelector<HTMLElement>(".k-org__card");
    if (!el || !top || el.scrollWidth <= el.clientWidth) return;
    const a = el.getBoundingClientRect(), b = top.getBoundingClientRect();
    el.scrollLeft += b.left + b.width / 2 - (a.left + a.width / 2);
  }, []);

  const setClosed = (ids: string[]) => {
    if (collapsed === undefined) setInnerClosed(ids);
    onCollapsedChange?.(ids);
  };
  const toggle = (id: string) => setClosed(closed.includes(id) ? closed.filter((x) => x !== id) : [...closed, id]);
  const choose = (node: OrgNode) => {
    if (!onSelect) return;
    if (selected === undefined) setInnerSel(node.id);
    onSelect(node.id, node);
  };
  const focus = (id: string) => {
    setFocusId(id);
    root.current?.querySelector<HTMLElement>(`[role="treeitem"][data-id="${quoted(id)}"]`)?.focus();
  };

  // ردیف‌های دیدنی به ترتیب خواندن
  const flat: { node: OrgNode; parent: string | null }[] = [];
  (function walk(list: OrgNode[], parent: string | null) { for (const x of list) { flat.push({ node: x, parent }); if (!closed.includes(x.id)) walk(arr(x.children), x.id); } })(items, null);
  const has = (id: string | null) => !!id && flat.some((f) => f.node.id === id);
  const current = has(focusId) ? focusId : has(sel) ? sel : flat[0]?.node.id;

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).getAttribute("role") !== "treeitem") return;
    const i = flat.findIndex((f) => f.node.id === current), f = flat[i];
    if (!f) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl", kids = arr(f.node.children), open = !closed.includes(f.node.id);
    const to = (x?: { node: OrgNode }) => x && focus(x.node.id);
    if (e.key === "ArrowDown") to(flat[i + 1]);
    else if (e.key === "ArrowUp") to(flat[i - 1]);
    else if (e.key === "Home") to(flat[0]);
    else if (e.key === "End") to(flat[flat.length - 1]);
    else if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) { if (kids.length) { if (open) focus(kids[0].id); else toggle(f.node.id); } }
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) { if (kids.length && open && collapsible) toggle(f.node.id); else if (f.parent) focus(f.parent); }
    else if (e.key === "Enter" || e.key === " ") { if (onSelect) choose(f.node); else if (kids.length && collapsible) toggle(f.node.id); }
    else return;
    e.preventDefault();
  };

  const render = (list: OrgNode[], level: number): ReactNode => list.map((node) => {
    const kids = arr(node.children), open = !closed.includes(node.id);
    // سه زیرمجموعهٔ پایانی به بالا، ستونی
    const stack = kids.length > 2 && kids.every((k) => !arr(k.children).length);
    return (
      <li key={node.id} role="treeitem" data-id={node.id} className="k-org__item" aria-level={level} aria-expanded={kids.length ? open : undefined} aria-selected={onSelect ? sel === node.id : undefined} tabIndex={current === node.id ? 0 : -1} onFocus={(e) => { if (e.target === e.currentTarget) setFocusId(node.id); }}>
        <div className="k-org__card" data-clickable={onSelect ? "" : undefined} onClick={() => { choose(node); focus(node.id); }}>
          {renderNode ? renderNode(node) : (
            <>
              {node.avatar !== null && <Avatar name={node.name} src={node.avatar || undefined} color="auto" size="md" aria-hidden="true" />}
              <span className="k-org__text"><span className="k-org__name">{node.name}</span>{node.title && <span className="k-org__title">{node.title}</span>}{node.meta && <span className="k-org__meta">{node.meta}</span>}</span>
            </>
          )}
          {kids.length > 0 && <span className="k-sr-only">{M.orgChart.reports(n(total(node)))}</span>}
          {collapsible && kids.length > 0 && (
            <button type="button" className="k-org__toggle" tabIndex={-1} aria-hidden="true" title={(open ? M.group.collapse : M.group.expand)(node.name)} onClick={(e) => { e.stopPropagation(); toggle(node.id); focus(node.id); }}>
              {open ? <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 6h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg> : n(total(node))}
            </button>
          )}
        </div>
        {kids.length > 0 && open && <ul role="group" className="k-org__group" data-stack={stack ? "" : undefined}>{render(kids, level + 1)}</ul>}
      </li>
    );
  });

  return (
    <div ref={root} className={cx("k-org", className)} data-layout={layout}>
      <ul role="tree" className="k-org__tree" aria-label={label ?? M.orgChart.label} onKeyDown={onKeyDown}>{render(items, 1)}</ul>
    </div>
  );
}
