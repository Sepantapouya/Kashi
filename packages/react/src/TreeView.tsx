"use client";

import { arr, quoted } from "./utils.js";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { faTreeSelect } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  /** متن کوچک انتهای ردیف، مثل تعداد یا حجم */
  meta?: ReactNode;
  disabled?: boolean;
  /** گره آخر است و زیرشاخه ندارد، حتی با loadChildren */
  isLeaf?: boolean;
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
  /** کنار هر گره چک‌باکس؛ تیک والد همهٔ زیرشاخه‌ها را می‌گیرد و والد نیمه‌تیک هم دارد. در این حالت selected و onSelect به کار نمی‌روند */
  checkable?: boolean;
  /** شناسهٔ گره‌های تیک‌خورده */
  checked?: string[];
  defaultChecked?: string[];
  onCheckedChange?: (ids: string[], nodes: TreeNode[]) => void;
  /**
   * child: فقط برگ‌های تیک‌خورده؛ parent: اگر همهٔ زیرشاخه‌ها تیک خوردند فقط خود والد؛ all: والد و همهٔ زیرشاخه‌ها
   * @default "child"
   */
  checkStrategy?: TreeCheckStrategy;
  /** بارگذاری زیرشاخه‌ها هنگام باز شدن گره؛ گرهٔ بدون زیرشاخه را با isLeaf مشخص کنید */
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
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

/** در حالت تیک‌زدنی، مقدار شامل کدام گره‌های تیک‌خورده باشد */
export type TreeCheckStrategy = "child" | "parent" | "all";

type Kids<N> = (n: N) => N[] | undefined;

/** برگ‌های قابل‌مشاهدهٔ یک گره (گرهٔ بدون زیرشاخهٔ شناخته‌شده خودش برگ است) */
export function leavesOf<N extends TreeNode>(n: N, kids: Kids<N>): N[] {
  const c = kids(n);
  return c?.length ? c.flatMap((x) => leavesOf(x, kids)) : [n];
}

/**
 * وضعیت تیک‌ها از روی مقدار: مجموعهٔ برگ‌های تیک‌خورده. گره‌ای که در مقدار است (هر strategyای) همهٔ برگ‌هایش را تیک می‌زند.
 */
export function treeCheckedLeaves<N extends TreeNode>(items: N[], value: readonly string[], kids: Kids<N> = (n) => n.children && (arr(n.children) as N[])): Set<string> {
  const out = new Set<string>();
  const want = new Set(value);
  const walk = (nodes: N[], inherited: boolean) => {
    for (const n of nodes) {
      const on = inherited || want.has(n.id);
      const c = kids(n);
      if (c?.length) walk(c, on);
      else if (on) out.add(n.id);
    }
  };
  walk(items, false);
  return out;
}

/** وضعیت یک گره: true، false یا "mixed" */
export function treeCheckState<N extends TreeNode>(n: N, leaves: ReadonlySet<string>, kids: Kids<N> = (x) => x.children && (arr(x.children) as N[])): boolean | "mixed" {
  const all = leavesOf(n, kids);
  const on = all.filter((l) => leaves.has(l.id)).length;
  return on === 0 ? false : on === all.length ? true : "mixed";
}

/** مقدار از روی برگ‌های تیک‌خورده، بر اساس strategy */
export function treeCheckedValue<N extends TreeNode>(items: N[], leaves: ReadonlySet<string>, strategy: TreeCheckStrategy, kids: Kids<N> = (n) => n.children && (arr(n.children) as N[])): string[] {
  const out: string[] = [];
  const walk = (nodes: N[]) => {
    for (const n of nodes) {
      const c = kids(n);
      if (!c?.length) {
        if (leaves.has(n.id)) out.push(n.id);
        continue;
      }
      const state = treeCheckState(n, leaves, kids);
      if (state === true && strategy === "parent") out.push(n.id);
      else {
        if (state === true && strategy === "all") out.push(n.id);
        if (state !== false) walk(c);
      }
    }
  };
  walk(items);
  return out;
}

/** تیک گره را عوض می‌کند. فقط برگ‌های فعال: اگر همه تیک دارند برداشته می‌شوند، وگرنه همه تیک می‌خورند (برگ غیرفعال دست نمی‌خورد) */
export function toggleLeaves<N extends TreeNode>(n: N, leaves: ReadonlySet<string>, kids: Kids<N>): { next: Set<string>; off: boolean } {
  const enabled = leavesOf(n, kids).filter((l) => !l.disabled);
  const off = enabled.length > 0 && enabled.every((l) => leaves.has(l.id));
  const next = new Set(leaves);
  for (const l of enabled) off ? next.delete(l.id) : next.add(l.id);
  return { next, off };
}

/** تیک یا خط داخل جعبهٔ گره */
export const TreeCheck = ({ state }: { state?: boolean | "mixed" }) =>
  state ? <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={state === true ? "m5 10.5 3.2 3L15 7" : "M5.5 10h9"} /></svg> : null;

/** کلیدهای حرکت داخل درخت بر اساس جهت: در RTL «←» به زیرشاخه می‌رود */
export const treeArrowKeys = (el: Element) => {
  const rtl = getComputedStyle(el).direction === "rtl";
  return { inKey: rtl ? "ArrowLeft" : "ArrowRight", outKey: rtl ? "ArrowRight" : "ArrowLeft" };
};

/**
 * درخت پوشه‌ها یا دسته‌بندی‌ها با الگوی Tree در WAI-ARIA:
 * ↑↓ حرکت، → و ← (در RTL برعکس) باز و بسته کردن، Home/End، Enter یا Space انتخاب (با checkable: تیک).
 */
export function TreeView({ items: itemsProp, selected, defaultSelected = null, onSelect, expanded, defaultExpanded = [], onExpandedChange, checkable = false, checked, defaultChecked = [], onCheckedChange, checkStrategy = "child", loadChildren, "aria-label": ariaLabel, className }: TreeViewProps) {
  const items = arr(itemsProp);
  const M = useMessages({ treeSelect: faTreeSelect });
  const [innerSel, setInnerSel] = useState(defaultSelected);
  const [innerExp, setInnerExp] = useState(() => arr(defaultExpanded));
  const sel = selected !== undefined ? selected : innerSel;
  const exp = expanded ?? innerExp;
  const [innerChecked, setInnerChecked] = useState(() => arr(defaultChecked));
  const [loaded, setLoaded] = useState<Record<string, TreeNode[]>>({});
  const [busy, setBusy] = useState<string[]>([]);
  const [announce, setAnnounce] = useState("");
  const kids = (n: TreeNode): TreeNode[] | undefined => (n.children?.length ? arr(n.children) : loaded[n.id]);
  const hasKids = (n: TreeNode) => !n.isLeaf && (!!kids(n)?.length || (!!loadChildren && !n.children && !(n.id in loaded)));
  const leaves = checkable ? treeCheckedLeaves(items, arr(checked ?? innerChecked), kids) : null;
  const [focusId, setFocusId] = useState<string | null>(null);
  const root = useRef<HTMLUListElement>(null);

  // ردیف‌های قابل‌مشاهده به ترتیب، برای پیمایش با کیبورد
  const visible: Flat[] = flattenTree(items, exp, kids);
  const current = focusId && visible.some((v) => v.node.id === focusId) ? focusId : sel && visible.some((v) => v.node.id === sel) ? sel : visible[0]?.node.id;

  const setExp = (ids: string[]) => {
    if (expanded === undefined) setInnerExp(ids);
    onExpandedChange?.(ids);
  };
  const expRef = useRef(exp);
  expRef.current = exp;
  const load = async (n: TreeNode) => {
    if (!loadChildren || kids(n) || n.children || busy.includes(n.id)) return;
    setBusy((b) => [...b, n.id]);
    setAnnounce(M.treeSelect.loading);
    try {
      const list = arr(await loadChildren(n));
      setLoaded((l) => ({ ...l, [n.id]: list }));
      setAnnounce("");
    } catch {
      setAnnounce(M.treeSelect.loadError);
      setExp(expRef.current.filter((x) => x !== n.id));
    }
    setBusy((b) => b.filter((x) => x !== n.id));
  };
  const toggle = (n: TreeNode, open = !exp.includes(n.id)) => {
    setExp(open ? [...new Set([...exp, n.id])] : exp.filter((x) => x !== n.id));
    if (open) void load(n);
  };
  const check = (n: TreeNode) => {
    const ids = treeCheckedValue(items, toggleLeaves(n, leaves!, kids).next, checkStrategy, kids);
    if (checked === undefined) setInnerChecked(ids);
    onCheckedChange?.(ids, ids.map((id) => findTreeNode(items, id, kids)!));
  };
  const choose = (n: TreeNode) => {
    if (n.disabled) return;
    if (checkable) return check(n);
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
    const branch = hasKids(v.node);
    const open = exp.includes(v.node.id);
    let handled = true;
    if (e.key === "ArrowDown") visible[i + 1] && focus(visible[i + 1].node.id);
    else if (e.key === "ArrowUp") visible[i - 1] && focus(visible[i - 1].node.id);
    else if (e.key === "Home") focus(visible[0].node.id);
    else if (e.key === "End") focus(visible[visible.length - 1].node.id);
    else if (e.key === inKey) {
      if (branch && !open) toggle(v.node, true);
      else if (branch && kids(v.node)?.length) focus(kids(v.node)![0].id);
    } else if (e.key === outKey) {
      if (branch && open) toggle(v.node, false);
      else if (v.parent) focus(v.parent);
    } else if (e.key === "Enter" || e.key === " ") choose(v.node);
    else handled = false;
    if (handled) e.preventDefault();
  };

  const render = (nodes: TreeNode[], level: number): ReactNode =>
    nodes.map((n) => {
      const branch = hasKids(n);
      const open = exp.includes(n.id);
      const loading = busy.includes(n.id);
      const state = leaves ? treeCheckState(n, leaves, kids) : undefined;
      return (
        <li
          key={n.id}
          role="treeitem"
          data-id={n.id}
          className="k-tree__item"
          aria-level={level}
          aria-expanded={branch ? open : undefined}
          aria-selected={checkable ? undefined : sel === n.id}
          aria-checked={state}
          aria-busy={loading || undefined}
          aria-disabled={n.disabled || undefined}
          tabIndex={current === n.id ? 0 : -1}
          onFocus={(e) => {
            if (e.target === e.currentTarget) setFocusId(n.id);
          }}
        >
          <div
            className="k-tree__row"
            onClick={(e) => {
              // با چک‌باکس، ردیف تیک می‌زند و فقط فلش باز و بسته می‌کند
              const arrow = checkable && (e.target as Element).closest(".k-tree__toggle");
              if (branch && (arrow || !checkable)) toggle(n);
              if (!arrow) choose(n);
              focus(n.id);
            }}
          >
            {branch ? <span className="k-tree__toggle" aria-hidden="true"><Chevron /></span> : <span className="k-tree__spacer" />}
            {loading && <span className="k-spinner k-spinner--sm" aria-hidden="true" />}
            {checkable && <span className="k-tree__box" aria-hidden="true"><TreeCheck state={state} /></span>}
            {n.icon && <span className="k-tree__icon" aria-hidden="true">{n.icon}</span>}
            <span className="k-tree__label">{n.label}</span>
            {n.meta && <span className="k-tree__meta">{n.meta}</span>}
          </div>
          {branch && open && !!kids(n)?.length && <ul role="group">{render(kids(n)!, level + 1)}</ul>}
        </li>
      );
    });

  const tree = (
    <ul ref={root} role="tree" aria-label={ariaLabel} aria-multiselectable={checkable || undefined} className={cx("k-tree", className)} onKeyDown={onKeyDown}>
      {render(items, 1)}
    </ul>
  );
  return loadChildren ? <>{tree}<span className="k-sr-only" aria-live="polite">{announce}</span></> : tree;
}
