// جدول محوری و چارت سازمانی
import { formatNumber, pivot, type PivotAggregate, type PivotField, type PivotMeasure, type PivotNode, type XlsxCell } from "@kashi-ui/persian";
import { bool, define, digitsOf, emit, esc, HTMLBase, msg, num, sel, uid } from "./base.js";
import { jsonAttr, saveXlsx, toList, said } from "./parts.js";
import "./content.js";

export interface PivotColumn extends PivotField {
  label: string;
  /** «measure»: عددی که جمع زده می‌شود @default "dimension" */
  kind?: "dimension" | "measure";
  format?: (value: number) => string;
}
type Raw = Record<string, unknown>;
const AGGREGATES: PivotAggregate[] = ["sum", "count", "avg", "min", "max", "distinct"];
const CHEVRON = '<svg class="k-group-toggle__icon" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 5 5 5-5 5"/></svg>';
const words = (el: Element, name: string) => (el.getAttribute(name) ?? "").split(",").map((s) => s.trim()).filter(Boolean);

/**
 * جدول محوری. element.data (ردیف‌های خام) و element.fields = [{ key, label, kind: "dimension" | "measure", order, value, format }]، یا همین دو به شکل ویژگی JSON.
 * چینش: rows="category,product"، columns="month"، values="amount" (چند مقدار با ویرگول)، aggregate="sum | count | avg | min | max | distinct" یا values="amount:avg,qty:sum".
 * configurable کاربر خودش چینش را عوض می‌کند (رویداد kashi-change با { rows, columns, values })؛ exportable خروجی اکسل؛ collapsed گروه‌ها بسته؛ totals="false" بدون جمع.
 */
export class KashiPivotTable extends HTMLBase {
  static observedAttributes = ["data", "fields", "rows", "columns", "values", "aggregate", "caption", "hide-caption", "configurable", "exportable", "export-name", "collapsed", "totals", "max-height", "digits"];
  private raw: Raw[] | null = null;
  private defs: PivotColumn[] | null = null;
  private flipped = new Set<string>();
  private key = uid("kashi-pivot");
  private quiet = false;

  get data(): Raw[] {
    return this.raw ?? jsonAttr<Raw[]>(this, "data", []);
  }
  set data(v: Raw[]) {
    this.raw = toList<Raw>(v);
    this.redraw();
  }
  get fields(): PivotColumn[] {
    return this.defs ?? jsonAttr<PivotColumn[]>(this, "fields", []);
  }
  set fields(v: PivotColumn[]) {
    this.defs = toList<PivotColumn>(v);
    this.redraw();
  }
  connectedCallback() {
    this.redraw();
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (old !== next && !this.quiet) this.redraw();
  }

  private layout() {
    const f = this.fields, dims = f.filter((x) => x.kind !== "measure").map((x) => x.key), nums = f.filter((x) => x.kind === "measure").map((x) => x.key);
    const kind = (this.getAttribute("aggregate") ?? "sum") as PivotAggregate;
    const values = (this.hasAttribute("values") ? words(this, "values") : nums.slice(0, 1)).map((v): PivotMeasure => { const [k, a] = v.split(":"); return { key: k, aggregate: (a as PivotAggregate) || kind }; });
    return { rows: this.hasAttribute("rows") ? words(this, "rows") : dims.slice(0, 1), columns: this.hasAttribute("columns") ? words(this, "columns") : this.hasAttribute("rows") ? [] : dims.slice(1, 2), values, dims, nums };
  }

  private redraw() {
    if (!this.isConnected) return;
    const M = msg(), P = M.pivot, G = M.group, digits = digitsOf(this), fields = this.fields, field = (k: string) => fields.find((f) => f.key === k);
    const now = this.layout(), dim = (k: string): PivotField => field(k) ?? { key: k };
    const result = pivot(this.data, { rows: now.rows.map(dim), columns: now.columns.map(dim), values: now.values.map((m) => ({ ...m, value: field(m.key)?.value })) });
    const measures = result.measures, name = (s: string) => s || G.empty, open0 = !bool(this, "collapsed"), totals = bool(this, "totals", true);
    const measureName = (m: PivotMeasure) => P.of(P.aggregates[m.aggregate ?? "sum"] ?? "", field(m.key)?.label ?? m.key);
    const show = (v: number | null, i: number) => {
      if (v === null) return "";
      const m = measures[i % measures.length];
      return (m.aggregate !== "count" && m.aggregate !== "distinct" && field(m.key)?.format?.(v)) || formatNumber(Number.isInteger(v) ? v : Number(v.toFixed(2)), { digits });
    };
    const keyOf = (n: PivotNode) => JSON.stringify(n.path), isOpen = (n: PivotNode) => this.flipped.has(keyOf(n)) !== open0;
    const flat: PivotNode[] = [], parents: PivotNode[] = [];
    (function walk(list: PivotNode[], seen: boolean) { for (const n of list) { if (seen) flat.push(n); if (n.children.length) { parents.push(n); walk(n.children, seen && isOpen(n)); } } })(result.nodes, true);
    const depth = now.columns.length, many = measures.length > 1 || !depth, headRows = depth + (many ? 1 : 0);
    const width = (result.columns.length + (totals || !depth ? 1 : 0)) * measures.length, isTotal = (i: number) => depth > 0 && i >= result.columns.length * measures.length;
    const totalCls = (i: number) => `k-table__num${isTotal(i) ? " k-pivot__total" : ""}`, pin = "k-table__pin k-table__pin--edge-start";
    const heads = Array.from({ length: headRows }, (_, level) => {
      let html = level === 0 ? `<th scope="col" rowspan="${headRows}" class="${pin} k-pivot__corner">${esc(now.rows.map((k) => field(k)?.label ?? k).join(M.common.list))}</th>` : "";
      if (level < depth) {
        let last = "";
        const groups: { label: string; span: number }[] = [];
        for (const c of result.columns) { const k = JSON.stringify(c.slice(0, level + 1)); if (k === last) groups[groups.length - 1].span += measures.length; else groups.push({ label: name(c[level]), span: measures.length }); last = k; }
        html += groups.map((g) => `<th scope="${g.span > 1 ? "colgroup" : "col"}" colspan="${g.span}" class="k-table__num">${esc(g.label)}</th>`).join("");
      } else html += Array.from({ length: Math.max(1, result.columns.length) }, () => measures.map((m) => `<th scope="col" class="k-table__num">${esc(measureName(m))}</th>`).join("")).join("");
      if (depth && totals && level === 0) html += `<th scope="${many ? "colgroup" : "col"}" colspan="${measures.length}" rowspan="${depth}" class="k-table__num k-pivot__total">${esc(G.total)}</th>`;
      if (depth && totals && level === depth) html += measures.map((m) => `<th scope="col" class="k-table__num k-pivot__total">${esc(measureName(m))}</th>`).join("");
      return `<tr>${html}</tr>`;
    }).join("");
    const cells = (list: (number | null)[]) => list.slice(0, width).map((v, i) => `<td class="${totalCls(i)}">${esc(show(v, i))}</td>`).join("");
    const body = flat.map((n) => {
      const kids = n.children.length > 0;
      return `<tr data-level="${n.level}"${kids ? " data-group" : ""}><th scope="row" class="${pin} k-pivot__name" style="--_level: ${n.level - 1}">${kids ? `<button type="button" class="k-group-toggle" aria-expanded="${isOpen(n)}" data-path="${esc(keyOf(n))}">${CHEVRON}${esc(name(n.label))}</button>` : `<span class="k-pivot__leaf">${esc(name(n.label))}</span>`}</th>${cells(n.cells)}</tr>`;
    }).join("");
    const pick = (id: string, label: string, value: string, options: [string, string][]) => `<label class="k-pivot__pick"><span>${esc(label)}</span><span class="k-select k-select--sm"><select class="k-select__control" data-pick="${id}">${options.map(([v, t]) => `<option value="${esc(v)}"${v === value ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></span></label>`;
    const opt = (k: string): [string, string] => [k, field(k)?.label ?? k], none: [string, string] = ["", P.none], [r1 = "", r2 = ""] = now.rows, c1 = now.columns[0] ?? "", first = now.values[0];
    const allOpen = parents.every(isOpen), hidden = bool(this, "hide-caption"), maxHeight = this.getAttribute("max-height");
    const tools = `${parents.length ? `<button type="button" class="k-btn k-btn--tertiary k-btn--sm" data-all>${esc(allOpen ? G.collapseAll : G.expandAll)}</button>` : ""}${bool(this, "exportable") ? `<button type="button" class="k-btn k-btn--secondary k-btn--sm" data-export>${esc(M.table.exportExcel)}</button>` : ""}`;
    this.innerHTML = `<div class="k-pivot">${bool(this, "configurable") ? `<div class="k-pivot__layout" role="group" aria-label="${esc(P.layout)}">${pick("rows", P.rows, r1, now.dims.map(opt))}${pick("rows2", P.rows2, r2, [none, ...now.dims.filter((k) => k !== r1).map(opt)])}${pick("columns", P.columns, c1, [none, ...now.dims.filter((k) => k !== r1).map(opt)])}${first && now.nums.length > 1 ? pick("value", P.value, first.key, now.nums.map(opt)) : ""}${first ? pick("aggregate", P.aggregate, first.aggregate ?? "sum", AGGREGATES.map((a) => [a, P.aggregates[a]])) : ""}</div>` : ""}
      <div class="k-table-wrap${maxHeight ? " k-table-wrap--sticky" : ""}" role="region" aria-labelledby="${this.key}-c" tabindex="0"><table class="k-table k-table--compact k-table--pinned k-pivot__table"><caption id="${this.key}-c"${hidden && !tools ? ' class="k-sr-only"' : ""}><span class="${hidden ? "k-sr-only" : "k-table__caption-title"}">${esc(this.getAttribute("caption") ?? "")}</span><span class="k-pivot__tools">${tools}</span></caption><thead>${heads}</thead><tbody>${body || `<tr class="k-table__empty"><td colspan="${width + 1}"><p class="k-pivot__empty">${esc(P.empty)}</p></td></tr>`}</tbody>${totals && flat.length ? `<tfoot><tr><th scope="row" class="${pin}">${esc(G.total)}</th>${cells(result.total)}</tr></tfoot>` : ""}</table></div></div>`;
    if (maxHeight) this.querySelector<HTMLElement>(".k-table-wrap")!.style.maxBlockSize = maxHeight;

    const again = (selector: string, path?: string) => { this.redraw(); [...this.querySelectorAll<HTMLElement>(selector)].find((el) => path === undefined || el.dataset.path === path)?.focus({ preventScroll: true }); };
    this.querySelectorAll<HTMLElement>("[data-path]").forEach((b) => b.addEventListener("click", () => { const k = b.dataset.path!; if (!this.flipped.delete(k)) this.flipped.add(k); again("[data-path]", k); }));
    this.querySelector("[data-all]")?.addEventListener("click", () => { this.flipped = allOpen === open0 ? new Set(parents.map(keyOf)) : new Set(); again("[data-all]"); });
    this.querySelector("[data-export]")?.addEventListener("click", () => {
      const levels = now.rows, rows: XlsxCell[][] = [];
      const head = [...result.columns.flatMap((c) => measures.map((m) => [...c.map(name), ...(many ? [measureName(m)] : [])].join(" - "))), ...(totals || !depth ? measures.map((m) => (depth ? [G.total, ...(many ? [measureName(m)] : [])].join(" - ") : measureName(m))) : [])];
      (function walk(list: PivotNode[]) { for (const n of list) { rows.push([...levels.map((_, i) => (i < n.path.length ? name(n.path[i]) : "")), ...n.cells.slice(0, width)]); walk(n.children); } })(result.nodes);
      if (totals) rows.push([G.total, ...levels.slice(1).map(() => ""), ...result.total.slice(0, width)]);
      saveXlsx(this.getAttribute("export-name") ?? "kashi-pivot", [...levels.map((k) => field(k)?.label ?? k), ...head], rows);
    });
    this.querySelectorAll<HTMLSelectElement>("[data-pick]").forEach((s) => s.addEventListener("change", (e) => {
      e.stopPropagation();
      const v = s.value, id = s.dataset.pick;
      let rows = now.rows, columns = now.columns, values = now.values;
      if (id === "rows") { rows = [v, ...(r2 && r2 !== v ? [r2] : [])]; if (c1 === v) columns = []; }
      else if (id === "rows2") { rows = v ? [r1, v] : [r1]; if (c1 === v) columns = []; }
      else if (id === "columns") { columns = v ? [v] : []; if (r2 === v) rows = [r1]; }
      else values = [id === "value" ? { key: v, aggregate: first.aggregate } : { key: first.key, aggregate: v as PivotAggregate }];
      this.quiet = true;
      this.setAttribute("rows", rows.join(","));
      this.setAttribute("columns", columns.join(","));
      this.setAttribute("values", values.map((m) => `${m.key}:${m.aggregate}`).join(","));
      this.quiet = false;
      this.flipped.clear();
      again(`[data-pick="${id}"]`);
      emit(this, "kashi-change", { rows, columns, values });
    }));
  }
}

export interface OrgNode {
  id: string;
  name: string;
  title?: string;
  /** نشانی عکس؛ با null بدون آواتار */
  avatar?: string | null;
  meta?: string;
  children?: OrgNode[];
}
const kidsOf = (n: OrgNode) => toList<OrgNode>(n.children);
const total = (n: OrgNode): number => kidsOf(n).reduce((s, c) => s + 1 + total(c), 0);

/**
 * چارت سازمانی از یک فهرست تودرتو (<ul><li data-id="…" data-title="سمت">نام<ul>…</ul></li></ul>)، ویژگی items (JSON) یا element.items = [{ id, name, title, avatar, meta, children }].
 * ویژگی‌ها: selectable (رویداد kashi-select با { id, node })، selected، collapsed (شناسه‌ها با ویرگول)، collapsible (پیش‌فرض true)، layout="auto | list"، label. باز و بسته شدن: kashi-toggle با { id, open }.
 */
export class KashiOrgChart extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["items", "label", "layout", "selectable", "selected", "collapsed", "collapsible", "digits"];
  private nodes: OrgNode[] | null = null;
  private focusId: string | null = null;
  private quiet = false;

  get items(): OrgNode[] {
    return this.nodes ?? jsonAttr<OrgNode[]>(this, "items", []);
  }
  set items(v: OrgNode[]) {
    this.nodes = toList<OrgNode>(v);
    this.redraw();
  }
  get selected() {
    return this.getAttribute("selected");
  }
  set selected(v: string | null) {
    if (v === null) this.removeAttribute("selected");
    else this.setAttribute("selected", v);
  }
  connectedCallback() {
    const list = this.querySelector(":scope > ul");
    if (list && !this.nodes) {
      let auto = 0;
      const read = (ul: Element): OrgNode[] => [...ul.children].filter((li) => li.tagName === "LI").map((li) => {
        const el = li as HTMLElement, sub = li.querySelector(":scope > ul");
        const text = [...li.childNodes].filter((c) => c !== sub).map(said).join(" ").replace(/\s+/g, " ").trim();
        return { id: el.dataset.id ?? `n${++auto}`, name: text, title: el.dataset.title, avatar: el.dataset.avatar === "none" ? null : el.dataset.avatar, meta: el.dataset.meta, children: sub ? read(sub) : [] };
      });
      this.nodes = read(list);
    }
    this.redraw();
    const box = this.querySelector<HTMLElement>(".k-org"), top = box?.querySelector(".k-org__card");
    if (box && top && box.scrollWidth > box.clientWidth) { const a = box.getBoundingClientRect(), b = top.getBoundingClientRect(); box.scrollLeft += b.left + b.width / 2 - (a.left + a.width / 2); }
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (old !== next && !this.quiet) this.redraw();
  }

  private closed = () => (bool(this, "collapsible", true) ? words(this, "collapsed") : []);
  private flat() {
    const closed = this.closed(), out: { node: OrgNode; parent: string | null }[] = [];
    (function walk(list: OrgNode[], parent: string | null) { for (const n of list) { out.push({ node: n, parent }); if (!closed.includes(n.id)) walk(kidsOf(n), n.id); } })(this.items, null);
    return out;
  }
  private focusOn(id: string) {
    this.focusId = id;
    this.querySelectorAll<HTMLElement>('[role="treeitem"]').forEach((el) => { el.tabIndex = el.dataset.id === id ? 0 : -1; });
    this.querySelector<HTMLElement>(`[role="treeitem"][data-id="${sel(id)}"]`)?.focus();
  }
  private set(name: string, v: string) {
    this.quiet = true;
    this.setAttribute(name, v);
    this.quiet = false;
    this.redraw();
  }
  private toggle(id: string) {
    const closed = this.closed(), open = closed.includes(id);
    this.set("collapsed", (open ? closed.filter((x) => x !== id) : [...closed, id]).join(","));
    this.focusOn(id);
    emit(this, "kashi-toggle", { id, open });
  }
  private choose(node: OrgNode) {
    if (!bool(this, "selectable")) return;
    this.set("selected", node.id);
    this.focusOn(node.id);
    emit(this, "kashi-select", { id: node.id, node });
  }

  private redraw() {
    if (!this.isConnected) return;
    const M = msg(), closed = this.closed(), flat = this.flat(), selectable = bool(this, "selectable"), picked = this.selected, collapsible = bool(this, "collapsible", true);
    const has = (id: string | null) => !!id && flat.some((f) => f.node.id === id);
    const current = has(this.focusId) ? this.focusId : has(picked) ? picked : flat[0]?.node.id;
    const scroll = this.querySelector(".k-org")?.scrollLeft;
    const html = (list: OrgNode[], level: number): string => list.map((n) => {
      const kids = kidsOf(n), open = !closed.includes(n.id), stack = kids.length > 2 && kids.every((k) => !kidsOf(k).length);
      return `<li role="treeitem" data-id="${esc(n.id)}" class="k-org__item" aria-level="${level}"${kids.length ? ` aria-expanded="${open}"` : ""}${selectable ? ` aria-selected="${picked === n.id}"` : ""} tabindex="${current === n.id ? 0 : -1}"><div class="k-org__card"${selectable ? " data-clickable" : ""}>${n.avatar === null ? "" : `<kashi-avatar name="${esc(n.name)}"${n.avatar ? ` src="${esc(n.avatar)}"` : ""} color="auto" size="md" aria-hidden="true"></kashi-avatar>`}<span class="k-org__text"><span class="k-org__name">${esc(n.name)}</span>${n.title ? `<span class="k-org__title">${esc(n.title)}</span>` : ""}${n.meta ? `<span class="k-org__meta">${esc(n.meta)}</span>` : ""}</span>${kids.length ? `<span class="k-sr-only">${esc(M.orgChart.reports(num(this, total(n))))}</span>` : ""}${collapsible && kids.length ? `<button type="button" class="k-org__toggle" tabindex="-1" aria-hidden="true" title="${esc((open ? M.group.collapse : M.group.expand)(n.name))}">${open ? '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 6h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' : num(this, total(n))}</button>` : ""}</div>${kids.length && open ? `<ul role="group" class="k-org__group"${stack ? " data-stack" : ""}>${html(kids, level + 1)}</ul>` : ""}</li>`;
    }).join("");
    this.innerHTML = `<div class="k-org" data-layout="${esc(this.getAttribute("layout") ?? "auto")}"><ul role="tree" class="k-org__tree" aria-label="${esc(this.getAttribute("label") ?? M.orgChart.label)}">${html(this.items, 1)}</ul></div>`;
    const box = this.querySelector<HTMLElement>(".k-org")!;
    if (scroll) box.scrollLeft = scroll;
    const nodeAt = (e: Event) => { const id = (e.target as Element).closest<HTMLElement>('[role="treeitem"]')?.dataset.id; return flat.find((f) => f.node.id === id); };
    box.addEventListener("click", (e) => {
      const f = nodeAt(e);
      if (!f) return;
      if ((e.target as Element).closest(".k-org__toggle")) return this.toggle(f.node.id);
      if (!(e.target as Element).closest(".k-org__card")) return;
      if (selectable) this.choose(f.node); else this.focusOn(f.node.id);
    });
    box.addEventListener("focusin", (e) => { const f = nodeAt(e); if (f) this.focusId = f.node.id; });
    box.addEventListener("keydown", (e) => {
      const f = nodeAt(e), i = f ? flat.indexOf(f) : -1;
      if (!f) return;
      const rtl = getComputedStyle(box).direction === "rtl", kids = kidsOf(f.node), open = !closed.includes(f.node.id), to = (x?: { node: OrgNode }) => { if (x) this.focusOn(x.node.id); };
      if (e.key === "ArrowDown") to(flat[i + 1]);
      else if (e.key === "ArrowUp") to(flat[i - 1]);
      else if (e.key === "Home") to(flat[0]);
      else if (e.key === "End") to(flat[flat.length - 1]);
      else if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) { if (kids.length) { if (open) this.focusOn(kids[0].id); else this.toggle(f.node.id); } }
      else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) { if (kids.length && open && collapsible) this.toggle(f.node.id); else if (f.parent) this.focusOn(f.parent); }
      else if (e.key === "Enter" || e.key === " ") { if (selectable) this.choose(f.node); else if (kids.length && collapsible) this.toggle(f.node.id); }
      else return;
      e.preventDefault();
    });
  }
}

define("kashi-pivot-table", KashiPivotTable, "block");
define("kashi-org-chart", KashiOrgChart, "block");
