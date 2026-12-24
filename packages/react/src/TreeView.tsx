"use client";

import { arr, quoted } from "./utils.js";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "./cx.js";

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  /** متن کوچک انتهای ردیف، مثل تعداد یا حجم */
  meta?: ReactNode;
  disabled?: boolean;
  children?: TreeNode[];
}

export interface TreeViewProps {
  items: TreeNode[];
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string, node: TreeNode) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  "aria-label"?: string;
  className?: string;
}

const Chevron = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>;

/** ردیف قابل‌مشاهدهٔ درخت: گره، سطح (از ۱) و شناسهٔ والد */
export interface TreeFlatRow<N extends TreeNode = TreeNode> { node: N; level: number; parent: string | null }
type Flat = TreeFlatRow;

/**
 * ردیف‌های قابل‌مشاهدهٔ درخت به ترتیب (فقط زیرشاخه‌های گره‌های باز)، برای پیمایش با کیبورد.
 * TreeView و TreeSelect هر دو از همین استفاده می‌کنند؛ children می‌تواند زیرشاخه‌های بارگذاری‌شده را هم برگرداند.
 */
export function flattenTree<N extends TreeNode>(items: N[], expanded: readonly string[], children: (node: N) => N[] | undefined = (n) => n.children && (arr(n.children) as N[])): TreeFlatRow<N>[] {
  const out: TreeFlatRow<N>[] = [];
  const open = new Set(expanded);
  const walk = (nodes: N[], level: number, parent: string | null) => {
    for (const n of nodes) {
      out.push({ node: n, level, parent });
      const c = children(n);
      if (c?.length && open.has(n.id)) walk(c, level + 1, n.id);
    }
  };
  walk(items, 1, null);
  return out;
}

/** گرهٔ یک شناسه در کل درخت */
export function findTreeNode<N extends TreeNode>(items: N[], id: string, children: (node: N) => N[] | undefined = (n) => n.children && (arr(n.children) as N[])): N | null {
  for (const n of items) {
    if (n.id === id) return n;
    const c = children(n);
    const hit = c?.length ? findTreeNode(c, id, children) : null;
    if (hit) return hit;
  }
  return null;
}

/** کلیدهای حرکت داخل درخت بر اساس جهت: در RTL «←» به زیرشاخه می‌رود */
export const treeArrowKeys = (el: Element) => {
  const rtl = getComputedStyle(el).direction === "rtl";
  return { inKey: rtl ? "ArrowLeft" : "ArrowRight", outKey: rtl ? "ArrowRight" : "ArrowLeft" };
};

/**
 * درخت پوشه‌ها یا دسته‌بندی‌ها با الگوی Tree در WAI-ARIA:
 * ↑↓ حرکت، → و ← (در RTL برعکس) باز و بسته کردن، Home/End، Enter یا Space انتخاب.
 */
export function TreeView({ items: itemsProp, selected, defaultSelected = null, onSelect, expanded, defaultExpanded = [], onExpandedChange, "aria-label": ariaLabel, className }: TreeViewProps) {
  const items = arr(itemsProp);
  const [innerSel, setInnerSel] = useState(defaultSelected);
  const [innerExp, setInnerExp] = useState(() => arr(defaultExpanded));
  const sel = selected !== undefined ? selected : innerSel;
  const exp = expanded ?? innerExp;
  const [focusId, setFocusId] = useState<string | null>(null);
  const root = useRef<HTMLUListElement>(null);

  // ردیف‌های قابل‌مشاهده به ترتیب، برای پیمایش با کیبورد
  const visible: Flat[] = flattenTree(items, exp);
  const current = focusId && visible.some((v) => v.node.id === focusId) ? focusId : sel && visible.some((v) => v.node.id === sel) ? sel : visible[0]?.node.id;

  const setExp = (ids: string[]) => {
    if (expanded === undefined) setInnerExp(ids);
    onExpandedChange?.(ids);
  };
  const toggle = (id: string, open = !exp.includes(id)) => setExp(open ? [...new Set([...exp, id])] : exp.filter((x) => x !== id));
  const choose = (n: TreeNode) => {
    if (n.disabled) return;
    if (selected === undefined) setInnerSel(n.id);
    onSelect?.(n.id, n);
  };
  const focus = (id: string) => {
    setFocusId(id);
    root.current?.querySelector<HTMLElement>(`[data-id="${quoted(id)}"]`)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const i = visible.findIndex((v) => v.node.id === current);
    const v = visible[i];
    if (!v) return;
    const { inKey, outKey } = treeArrowKeys(e.currentTarget);
    const hasKids = !!arr(v.node.children).length;
    const open = exp.includes(v.node.id);
    let handled = true;
    if (e.key === "ArrowDown") visible[i + 1] && focus(visible[i + 1].node.id);
    else if (e.key === "ArrowUp") visible[i - 1] && focus(visible[i - 1].node.id);
    else if (e.key === "Home") focus(visible[0].node.id);
    else if (e.key === "End") focus(visible[visible.length - 1].node.id);
    else if (e.key === inKey) {
      if (hasKids && !open) toggle(v.node.id, true);
      else if (hasKids) focus(arr(v.node.children)[0].id);
    } else if (e.key === outKey) {
      if (hasKids && open) toggle(v.node.id, false);
      else if (v.parent) focus(v.parent);
    } else if (e.key === "Enter" || e.key === " ") choose(v.node);
    else handled = false;
    if (handled) e.preventDefault();
  };

  const render = (nodes: TreeNode[], level: number): ReactNode =>
    nodes.map((n) => {
      const hasKids = !!arr(n.children).length;
      const open = exp.includes(n.id);
      return (
        <li
          key={n.id}
          role="treeitem"
          data-id={n.id}
          className="k-tree__item"
          aria-level={level}
          aria-expanded={hasKids ? open : undefined}
          aria-selected={sel === n.id}
          aria-disabled={n.disabled || undefined}
          tabIndex={current === n.id ? 0 : -1}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocusId(n.id);
          }}
        >
          <div
            className="k-tree__row"
            onClick={() => {
              if (hasKids) toggle(n.id);
              choose(n);
              focus(n.id);
            }}
          >
            {hasKids ? <span className="k-tree__toggle" aria-hidden="true"><Chevron /></span> : <span className="k-tree__spacer" />}
            {n.icon && <span className="k-tree__icon" aria-hidden="true">{n.icon}</span>}
            <span className="k-tree__label">{n.label}</span>
            {n.meta && <span className="k-tree__meta">{n.meta}</span>}
          </div>
          {hasKids && open && <ul role="group">{render(arr(n.children), level + 1)}</ul>}
        </li>
      );
    });

  return (
    <ul ref={root} role="tree" aria-label={ariaLabel} className={cx("k-tree", className)} onKeyDown={onKeyDown}>
      {render(items, 1)}
    </ul>
  );
}
