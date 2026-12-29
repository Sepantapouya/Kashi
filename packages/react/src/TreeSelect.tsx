"use client";

import { arr } from "./utils.js";
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from "react";
import { faCommon, faTreeSelect, persianMatch } from "@kashi-ui/persian";
import { Badge } from "./Badge.js";
import { highlight } from "./Combobox.js";
import { Field, describedBy } from "./Field.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { cx } from "./cx.js";
import { findTreeNode, flattenTree, treeArrowKeys, type TreeNode } from "./TreeView.js";

export interface TreeSelectNode extends Omit<TreeNode, "children"> {
  children?: TreeSelectNode[];
  /** گره آخر است و زیرشاخه ندارد، حتی با loadChildren */
  isLeaf?: boolean;
  /** کلمه‌های اضافه برای جستجو */
  keywords?: string[];
}

/** در حالت چندتایی، مقدار شامل کدام گره‌های تیک‌خورده باشد */
export type TreeCheckStrategy = "child" | "parent" | "all";

export interface TreeSelectProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  items: TreeSelectNode[];
  /** چندانتخابی با چک‌باکس؛ تیک والد همهٔ زیرشاخه‌ها را تیک می‌زند و والد نیمه‌تیک (mixed) هم دارد */
  multiple?: boolean;
  /** تک‌انتخابی: شناسه یا null؛ چندتایی: آرایهٔ شناسه‌ها */
  value?: string | string[] | null;
  defaultValue?: string | string[] | null;
  onChange?: (value: string | string[] | null, nodes: TreeSelectNode[]) => void;
  /**
   * child: فقط برگ‌های تیک‌خورده (پیش‌فرض)؛ parent: اگر همهٔ زیرشاخه‌ها تیک خوردند فقط خود والد؛ all: والد و همهٔ زیرشاخه‌ها
   * @default "child"
   */
  checkStrategy?: TreeCheckStrategy;
  /** تک‌انتخابی: گره‌های والد هم قابل انتخاب‌اند @default true */
  selectableParents?: boolean;
  /** بارگذاری زیرشاخه‌ها هنگام باز شدن گره */
  loadChildren?: (node: TreeSelectNode) => Promise<TreeSelectNode[]>;
  defaultExpanded?: string[];
  /** جستجو در همهٔ سطح‌ها؛ والدهای نتیجه‌ها خودکار باز می‌شوند @default true */
  searchable?: boolean;
  /** بیشترین برچسب نمایش‌داده‌شده در فیلد؛ بقیه «+n» */
  maxTags?: number;
  placeholder?: string;
  emptyMessage?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** با name، یک فیلد پنهان برای هر مقدار */
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
}

const Chevron = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5" /></svg>;
const Down = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 8 4 4 4-4" /></svg>;
const Check = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 7" /></svg>;
const Dash = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true"><path d="M5.5 10h9" /></svg>;

type Kids = (n: TreeSelectNode) => TreeSelectNode[] | undefined;

/** برگ‌های قابل‌مشاهدهٔ یک گره (گرهٔ بدون زیرشاخهٔ شناخته‌شده خودش برگ است) */
function leavesOf(n: TreeSelectNode, kids: Kids): TreeSelectNode[] {
  const c = kids(n);
  return c?.length ? c.flatMap((x) => leavesOf(x, kids)) : [n];
}

/**
 * وضعیت تیک‌ها از روی مقدار: مجموعهٔ برگ‌های تیک‌خورده. گره‌ای که در مقدار است (هر strategyای) همهٔ برگ‌هایش را تیک می‌زند.
 */
export function treeCheckedLeaves(items: TreeSelectNode[], value: readonly string[], kids: Kids = (n) => n.children && arr(n.children)): Set<string> {
  const out = new Set<string>();
  const want = new Set(value);
  const walk = (nodes: TreeSelectNode[], inherited: boolean) => {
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
export function treeCheckState(n: TreeSelectNode, leaves: ReadonlySet<string>, kids: Kids = (x) => x.children && arr(x.children)): boolean | "mixed" {
  const all = leavesOf(n, kids);
  const on = all.filter((l) => leaves.has(l.id)).length;
  return on === 0 ? false : on === all.length ? true : "mixed";
}

/** مقدار از روی برگ‌های تیک‌خورده، بر اساس strategy */
export function treeCheckedValue(items: TreeSelectNode[], leaves: ReadonlySet<string>, strategy: TreeCheckStrategy, kids: Kids = (n) => n.children && arr(n.children)): string[] {
  const out: string[] = [];
  const walk = (nodes: TreeSelectNode[]) => {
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

/**
 * انتخاب از درخت داخل فهرست کشویی (الگوی Combobox با popup از نوع tree در WAI-ARIA).
 * تک‌انتخابی یا چندتایی با چک‌باکس و حالت نیمه‌تیک والد؛ جستجو در همهٔ سطح‌ها با والدهای باز؛ زیرشاخه‌های تنبل با loadChildren.
 * فوکوس در فیلد می‌ماند: ↑↓ حرکت، ← (در RTL) باز کردن یا رفتن به زیرشاخه، → بستن یا رفتن به والد، Enter انتخاب یا تیک، Esc بستن.
 */
export function TreeSelect({
  label, hint, error, items: itemsProp, multiple = false, value, defaultValue = null, onChange, checkStrategy = "child", selectableParents = true,
  loadChildren, defaultExpanded = [], searchable = true, maxTags, placeholder, emptyMessage, required, disabled, readOnly, name, id, className,
  "aria-label": ariaLabel,
}: TreeSelectProps) {
  const items = arr(itemsProp);
  const M = useMessages({ treeSelect: faTreeSelect, common: faCommon });
  const { n: N } = useKashiLocale();
  placeholder ??= M.treeSelect.placeholder;
  emptyMessage ??= M.common.noResults;
  const autoId = useId();
  const inputId = id ?? autoId;
  const treeId = `${inputId}-tree`;
  const [inner, setInner] = useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const values: string[] = multiple ? (Array.isArray(current) ? current : current ? [current] : []) : current && !Array.isArray(current) ? [current] : [];
  const [loaded, setLoaded] = useState<Record<string, TreeSelectNode[]>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string[]>(() => arr(defaultExpanded));
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  const kids: Kids = (n) => (n.children?.length ? arr(n.children) : loaded[n.id]);
  const hasKids = (n: TreeSelectNode) => !n.isLeaf && (!!kids(n)?.length || (!!loadChildren && !n.children && !(n.id in loaded)));
  const find = (nid: string) => findTreeNode(items, nid, kids);

  const leaves = useMemo(() => treeCheckedLeaves(items, values, kids), [items, values.join("\u0000"), loaded]);

  // جستجو: گره‌های منطبق و همهٔ والدهایشان؛ والدها باز
  const searching = searchable && query.trim().length > 0;
  const { matches, shown, searchExpanded } = useMemo(() => {
    const matches = new Set<string>();
    const shown = new Set<string>();
    const exp: string[] = [];
    if (!searching) return { matches, shown, searchExpanded: exp };
    const walk = (nodes: TreeSelectNode[], trail: string[]): boolean => {
      let any = false;
      for (const n of nodes) {
        const self = [n.label, ...(n.keywords ?? [])].some((t) => persianMatch(query, t) > 0);
        const c = kids(n);
        const below = c?.length ? walk(c, [...trail, n.id]) : false;
        if (self) matches.add(n.id);
        if (self || below) {
          shown.add(n.id);
          any = true;
        }
        if (below) exp.push(n.id);
      }
      return any;
    };
    walk(items, []);
    return { matches, shown, searchExpanded: exp };
  }, [searching, query, items, loaded]);

  const visibleItems = (nodes: TreeSelectNode[]): TreeSelectNode[] => (searching ? nodes.filter((n) => shown.has(n.id)) : nodes);
  const rows = flattenTree(visibleItems(items), searching ? searchExpanded : expanded, (n) => {
    const c = kids(n);
    return c ? visibleItems(c) : undefined;
  });
  const current_ = rows.find((r) => r.node.id === activeId) ? activeId : null;

  useEffect(() => {
    if (open && current_) document.getElementById(`${treeId}-${current_}`)?.scrollIntoView?.({ block: "nearest" });
  }, [open, current_, treeId]);

  const setValue = (next: string[]) => {
    const out = multiple ? next : (next[0] ?? null);
    if (value === undefined) setInner(out);
    onChange?.(out, next.map((x) => find(x)).filter(Boolean) as TreeSelectNode[]);
  };

  const toggleOpen = async (n: TreeSelectNode, to = !expanded.includes(n.id)) => {
    if (!to) return setExpanded((e) => e.filter((x) => x !== n.id));
    setExpanded((e) => [...new Set([...e, n.id])]);
    if (!kids(n) && loadChildren && !n.isLeaf) {
      setBusy(n.id);
      setAnnounce(M.treeSelect.loading);
      try {
        const list = await loadChildren(n);
        setLoaded((prev) => ({ ...prev, [n.id]: list }));
        setAnnounce(M.common.results(N(list.length)));
      } catch {
        setAnnounce(M.treeSelect.loadError);
        setExpanded((e) => e.filter((x) => x !== n.id));
      } finally {
        setBusy((b) => (b === n.id ? null : b));
      }
    }
  };

  /** مقدارهایی که شاخه‌شان هنوز بارگذاری نشده؛ با تیک زدن گرهٔ دیگر نباید گم شوند */
  const unknown = () => values.filter((v) => !find(v));
  const pick = (n: TreeSelectNode) => {
    if (n.disabled || readOnly) return;
    if (!multiple) {
      if (!selectableParents && hasKids(n)) return void toggleOpen(n);
      setValue([n.id]);
      setAnnounce(M.common.selected(n.label));
      setOpen(false);
      setQuery("");
      return;
    }
    // فقط برگ‌های فعال: اگر همه تیک دارند برداشته می‌شوند، وگرنه همه تیک می‌خورند (برگ غیرفعال دست نمی‌خورد)
    const enabled = leavesOf(n, kids).filter((l) => !l.disabled);
    const off = enabled.length > 0 && enabled.every((l) => leaves.has(l.id));
    const next = new Set(leaves);
    for (const l of enabled) {
      if (off) next.delete(l.id);
      else next.add(l.id);
    }
    setValue([...unknown(), ...treeCheckedValue(items, next, checkStrategy, kids)]);
    setAnnounce(off ? M.common.removed(n.label) : M.common.selected(n.label));
  };

  const openTree = () => {
    if (disabled || readOnly) return;
    setOpen(true);
    if (!activeId) setActiveId(values[0] && rows.some((r) => r.node.id === values[0]) ? values[0] : (rows.find((r) => !r.node.disabled)?.node.id ?? null));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (readOnly) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter") {
        e.preventDefault();
        openTree();
      } else if (e.key === "Backspace" && multiple && !query && values.length) {
        const last = find(values[values.length - 1]);
        setValue(values.slice(0, -1));
        if (last) setAnnounce(M.common.removed(last.label));
      } else if (e.key === "Escape" && !multiple && values.length) {
        e.preventDefault();
        setValue([]);
      }
      return;
    }
    const i = rows.findIndex((r) => r.node.id === current_);
    const row = rows[i];
    const go = (j: number) => rows[j] && setActiveId(rows[j].node.id);
    const { inKey, outKey } = treeArrowKeys(e.currentTarget);
    let handled = true;
    if (e.key === "ArrowDown") go(i < 0 ? 0 : Math.min(rows.length - 1, i + 1));
    else if (e.key === "ArrowUp") go(i < 0 ? 0 : Math.max(0, i - 1));
    else if (e.key === "Home" && !query) go(0);
    else if (e.key === "End" && !query) go(rows.length - 1);
    else if (e.key === inKey && row && !query) {
      if (hasKids(row.node) && !(searching ? searchExpanded : expanded).includes(row.node.id)) void toggleOpen(row.node, true);
      else if (kids(row.node)?.length) go(i + 1);
    } else if (e.key === outKey && row && !query) {
      if (hasKids(row.node) && expanded.includes(row.node.id) && !searching) void toggleOpen(row.node, false);
      else if (row.parent) setActiveId(row.parent);
    } else if (e.key === "Enter" && row) pick(row.node);
    else if (e.key === " " && row && multiple && !query) pick(row.node);
    else if (e.key === "Escape") {
      if (query) setQuery("");
      else setOpen(false);
    } else if (e.key === "Backspace" && multiple && !query && values.length) {
      const last = find(values[values.length - 1]);
      setValue(values.slice(0, -1));
      if (last) setAnnounce(M.common.removed(last.label));
    } else handled = false;
    if (handled) e.preventDefault();
  };

  const single = !multiple && values[0] ? find(values[0]) : null;
  const tagNodes = multiple ? values.map((v) => find(v) ?? { id: v, label: v }) : [];
  const shownTags = maxTags !== undefined ? tagNodes.slice(0, maxTags) : tagNodes;
  const extra = tagNodes.length - shownTags.length;

  const renderNodes = (nodes: TreeSelectNode[], level: number): ReactNode =>
    visibleItems(nodes).map((n) => {
      const c = kids(n);
      const expandable = hasKids(n);
      const isOpen = (searching ? searchExpanded : expanded).includes(n.id);
      const state = multiple ? treeCheckState(n, leaves, kids) : undefined;
      const sel = !multiple && values[0] === n.id;
      return (
        <li key={n.id} id={`${treeId}-${n.id}`} role="treeitem" className="k-tree__item" aria-level={level}
          aria-expanded={expandable ? isOpen : undefined}
          aria-selected={multiple ? undefined : sel}
          aria-checked={multiple ? state : undefined}
          aria-disabled={n.disabled || undefined} aria-busy={busy === n.id || undefined}
          data-active={current_ === n.id ? "" : undefined}>
          <div className="k-tree__row" onPointerMove={() => current_ !== n.id && setActiveId(n.id)}
            onClick={(e) => {
              setActiveId(n.id);
              if ((e.target as Element).closest(".k-tree__toggle")) return void toggleOpen(n);
              if (!multiple && !selectableParents && expandable) return void toggleOpen(n);
              pick(n);
            }}>
            {expandable ? <span className="k-tree__toggle" aria-hidden="true"><Chevron /></span> : <span className="k-tree__spacer" />}
            {busy === n.id && <span className="k-spinner k-spinner--sm" aria-hidden="true" />}
            {multiple && <span className="k-tree-select__box" aria-hidden="true">{state === true ? <Check /> : state === "mixed" ? <Dash /> : null}</span>}
            {n.icon && <span className="k-tree__icon" aria-hidden="true">{n.icon}</span>}
            <span className="k-tree__label">{searching && matches.has(n.id) ? highlight(n.label, query) : n.label}</span>
            {n.meta && <span className="k-tree__meta">{n.meta}</span>}
          </div>
          {expandable && isOpen && c?.length ? <ul role="group">{renderNodes(c, level + 1)}</ul> : null}
        </li>
      );
    });

  const control = {
    id: inputId,
    role: "combobox" as const,
    "aria-haspopup": "tree" as const,
    "aria-autocomplete": searchable ? ("list" as const) : ("none" as const),
    "aria-expanded": open,
    "aria-controls": treeId,
    "aria-activedescendant": open && current_ ? `${treeId}-${current_}` : undefined,
    "aria-invalid": error ? true : undefined,
    "aria-label": label ? undefined : ariaLabel,
    autoComplete: "off",
    disabled,
    readOnly: readOnly || !searchable,
    required: required && !values.length,
    onKeyDown,
    onClick: () => !open && openTree(),
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      if (readOnly || !searchable) return;
      setQuery(e.target.value);
      setOpen(true);
    },
  };

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required} className={className}>
      <div ref={wrap} className={cx("k-combobox", "k-tree-select", multiple && "k-tree-select--multiple", multiple && "k-multiselect")} data-open={open ? "" : undefined}
        onBlur={(e) => {
          if (wrap.current?.contains(e.relatedTarget as Node)) return;
          setOpen(false);
          setQuery("");
        }}>
        {multiple ? (
          <div className="k-tag-input" data-invalid={error ? "" : undefined} data-readonly={readOnly || undefined} onClick={() => input.current?.focus()}>
            {shownTags.map((t) => (
              <Badge key={t.id} tone="brand" onRemove={disabled || readOnly ? undefined : () => {
                const node = find(t.id);
                const next = new Set(leaves);
                for (const l of node ? leavesOf(node, kids) : [t]) next.delete(l.id);
                setValue([...unknown(), ...treeCheckedValue(items, next, checkStrategy, kids)].filter((x) => x !== t.id));
              }} removeLabel={M.common.remove(t.label)}>{t.label}</Badge>
            ))}
            {extra > 0 && <Badge tone="neutral">{M.treeSelect.more(N(extra))}</Badge>}
            <input ref={input} className="k-tag-input__control" {...control} value={query} placeholder={values.length || readOnly ? undefined : placeholder}
              aria-describedby={describedBy(inputId, hint, error, `${inputId}-count`)} />
          </div>
        ) : (
          <div className="k-input" data-state={error ? "invalid" : undefined}>
            <input ref={input} className="k-input__control" type="text" {...control} value={open && searchable ? query : (single?.label ?? "")}
              placeholder={open && single ? single.label : placeholder} aria-describedby={describedBy(inputId, hint, error)} />
            <button type="button" tabIndex={-1} className="k-input__action k-combobox__toggle" aria-label={M.treeSelect.toggle} disabled={disabled}
              onClick={() => { if (open) setOpen(false); else { openTree(); input.current?.focus(); } }}>
              <Down />
            </button>
          </div>
        )}
        <ul id={treeId} role="tree" aria-multiselectable={multiple || undefined} aria-label={typeof label === "string" ? label : ariaLabel}
          className="k-tree k-tree-select__tree" hidden={!open} onPointerDown={(e) => e.preventDefault() /* فوکوس در فیلد بماند */}>
          {rows.length === 0 ? <li role="presentation" className="k-tree-select__empty">{emptyMessage}</li> : renderNodes(items, 1)}
        </ul>
        {multiple && <span id={`${inputId}-count`} className="k-sr-only">{M.treeSelect.selected(N(values.length))}</span>}
        <span className="k-sr-only" aria-live="polite">{searching && open ? M.common.results(N(matches.size)) : announce}</span>
        {name && values.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      </div>
    </Field>
  );
}
