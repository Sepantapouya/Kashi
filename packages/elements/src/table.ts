import { toList } from "./parts.js";
import { formatNumber, normalizePersian, parseNumber, toFaDigits, toXlsx, type XlsxCell } from "@kashi-ui/persian";
import { afterParse, bool, define, digitsOf, emit, esc, HTMLBase, msg, num, uid } from "./base.js";
import { cellNumber } from "./controls.js";

export interface TableColumn {
  key: string;
  header: string;
  sortable?: boolean;
  numeric?: boolean;
  /** متن سلول؛ پیش‌فرض مقدار row[key] */
  format?: (value: unknown, row: Record<string, unknown>) => string;
  /** ستون ثابت هنگام اسکرول افقی */
  pin?: "start" | "end";
  /** ویرایش داخل خانه (رویداد kashi-cell-edit) */
  editable?: boolean;
}

const search = (s: string) => normalizePersian(s, { digits: "latin" }).toLowerCase();

/**
 * جدول داده با مرتب‌سازی، انتخاب ردیف، جستجو، ستون ثابت (th[data-pin="start|end"])، ویرایش داخل خانه (th[data-editable]،
 * رویداد kashi-cell-edit) و خروجی اکسل (ویژگی exportable، با تاریخ شمسی و برگهٔ راست‌به‌چپ). دو راه:
 * ۱) یک <table> معمولی داخلش بگذارید: ستون‌های th[data-sort] مرتب‌شدنی‌اند (data-numeric برای عدد) و tr[data-id] شناسهٔ ردیف است.
 * ۲) یا با JavaScript: element.columns = [...] و element.rows = [...].
 * بدون JavaScript همان جدول معمولی با ظاهر کاشی دیده می‌شود.
 */
export class KashiDataTable extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["selectable", "searchable", "compact", "striped", "sticky-header", "caption", "name", "exportable", "export-name"];
  private ro: ResizeObserver | null = null;
  private live: HTMLElement | null = null;
  private cols: TableColumn[] | null = null;
  private data: Record<string, unknown>[] | null = null;
  private table: HTMLTableElement | null = null;
  private sort: { index: number; dir: "ascending" | "descending" } | null = null;
  private query = "";
  private key = uid("kashi-table");
  /** شناسهٔ ردیف در حالت JavaScript @default row.id */
  getRowId: (row: Record<string, unknown>) => string = (r) => String(r.id ?? "");

  connectedCallback() {
    afterParse(() => this.isConnected && this.setup());
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.table && old !== next) this.setup();
  }

  /** ستون‌ها در حالت JavaScript */
  get columns(): TableColumn[] {
    return this.cols ?? [];
  }
  set columns(c: TableColumn[]) {
    this.cols = toList(c);
    if (this.isConnected && this.data) this.setup();
  }
  /** ردیف‌ها در حالت JavaScript */
  get rows(): Record<string, unknown>[] {
    return this.data ?? [];
  }
  set rows(r: Record<string, unknown>[]) {
    this.data = Array.isArray(r) ? r.filter((x) => x != null) : r;
    if (this.isConnected && this.cols) this.setup();
  }
  /** شناسهٔ ردیف‌های انتخاب‌شده */
  get selected(): string[] {
    return [...this.querySelectorAll<HTMLTableRowElement>('tbody tr[aria-selected="true"]')].map((tr) => tr.dataset.id ?? "");
  }

  private setup() {
    if (this.cols && this.data) this.buildFromData();
    let table = this.querySelector<HTMLTableElement>(":scope table");
    if (!table) return;
    const wrap = table.closest(".k-table-wrap") ?? this.wrap(table);
    wrap.className = `k-table-wrap${bool(this, "sticky-header") ? " k-table-wrap--sticky" : ""}`;
    table.classList.add("k-table");
    table.classList.toggle("k-table--compact", bool(this, "compact"));
    table.classList.toggle("k-table--striped", bool(this, "striped"));
    const caption = table.querySelector("caption");
    if (caption) {
      caption.id ||= `${this.key}-caption`;
      wrap.setAttribute("aria-labelledby", caption.id);
    }
    this.table = table;
    this.decorateHeader();
    this.decorateRows();
    this.searchBox();
    this.apply();
    this.pins();
    this.editing();
    this.exportButton();
  }

  disconnectedCallback() {
    this.ro?.disconnect();
    this.ro = null;
  }

  // ---------- ستون ثابت
  private pins() {
    const t = this.table!;
    const ths = this.headCells();
    const any = ths.some((th) => th.dataset.pin);
    t.classList.toggle("k-table--pinned", any);
    if (!any) return;
    const startPinned = ths.some((th) => th.dataset.pin === "start");
    const measure = () => {
      const cells = this.headCells();
      const side = (i: number) => (cells[i].classList.contains("k-table__check") ? (startPinned ? "start" : "") : cells[i].dataset.pin ?? "");
      const off = new Map<number, number>();
      let acc = 0;
      cells.forEach((th, i) => { if (side(i) === "start") { off.set(i, acc); acc += th.offsetWidth; } });
      acc = 0;
      for (let i = cells.length - 1; i >= 0; i--) if (side(i) === "end") { off.set(i, acc); acc += cells[i].offsetWidth; }
      const lastStart = Math.max(-1, ...[...off.keys()].filter((i) => side(i) === "start"));
      const firstEnd = Math.min(cells.length, ...[...off.keys()].filter((i) => side(i) === "end"));
      for (const tr of [this.headRow()!, ...this.bodyRows()]) {
        [...tr.children].forEach((cell, i) => {
          const el = cell as HTMLElement;
          const s = side(i);
          el.classList.toggle("k-table__pin", !!s);
          el.classList.toggle("k-table__pin--edge-start", i === lastStart);
          el.classList.toggle("k-table__pin--edge-end", i === firstEnd);
          el.style.insetInlineStart = s === "start" ? `${off.get(i)}px` : "";
          el.style.insetInlineEnd = s === "end" ? `${off.get(i)}px` : "";
        });
      }
    };
    measure();
    if (!this.ro && typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => measure());
      this.ro.observe(t);
    }
  }

  // ---------- ویرایش داخل خانه
  private editing() {
    const ths = this.headCells();
    const editable = ths.map((th) => th.hasAttribute("data-editable"));
    if (!editable.some(Boolean)) return;
    if (!this.live) {
      this.live = document.createElement("span");
      this.live.className = "k-sr-only";
      this.live.setAttribute("aria-live", "polite");
      this.live.id = `${this.key}-edit`;
      this.append(this.live);
      const hint = document.createElement("span");
      hint.className = "k-sr-only";
      hint.id = `${this.key}-edit-hint`;
      hint.textContent = msg().table.editHint;
      this.append(hint);
    }
    for (const tr of this.bodyRows()) {
      [...tr.children].forEach((td, i) => {
        if (!editable[i] || td.querySelector(".k-table__editable, .k-table__editor")) return;
        const box = document.createElement("div");
        box.className = "k-table__editable";
        box.setAttribute("role", "button");
        box.tabIndex = 0;
        box.setAttribute("aria-describedby", `${this.key}-edit-hint`);
        box.append(...td.childNodes);
        td.append(box);
        td.classList.add("k-table__cell--editable");
        const start = () => this.startEdit(tr, td as HTMLTableCellElement, box, ths[i]);
        box.addEventListener("dblclick", start);
        box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === "F2") { e.preventDefault(); start(); } });
      });
    }
  }

  private startEdit(tr: HTMLTableRowElement, td: HTMLTableCellElement, box: HTMLElement, th: HTMLTableCellElement) {
    const numeric = th.hasAttribute("data-numeric");
    const input = document.createElement("input");
    input.className = "k-input k-table__editor";
    input.value = td.dataset.value ?? box.textContent?.trim() ?? "";
    if (numeric) { input.dir = "ltr"; input.inputMode = "decimal"; }
    const row = tr.querySelector("td:not(.k-table__check)")?.textContent?.trim() ?? tr.dataset.id ?? "";
    input.setAttribute("aria-label", msg().table.edit(th.textContent?.trim() ?? "", row));
    box.hidden = true;
    td.append(input);
    input.focus();
    input.select();
    let done = false;
    const finish = (save: boolean) => {
      if (done) return;
      done = true;
      input.remove();
      box.hidden = false;
      if (save) {
        const n = numeric && /^(?!.*\/.*\/)[\s\d۰-۹٠-٩٬,٫./\-−]+$/.test(input.value) ? parseNumber(input.value) : null;
        const value: string | number = n !== null && Number.isFinite(n) ? n : numeric ? input.value.trim() : input.value;
        td.dataset.value = String(value);
        box.textContent = numeric && typeof value === "number" ? formatNumber(value, { digits: digitsOf(this) }) : String(value);
        if (this.live) this.live.textContent = msg().table.saved;
        emit(this, "kashi-cell-edit", { id: tr.dataset.id, column: th.dataset.key ?? this.dataIndex([...th.parentElement!.children].indexOf(th)), value });
      }
      box.focus();
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); finish(true); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(false); }
    });
    input.addEventListener("blur", () => finish(true));
  }

  // ---------- خروجی اکسل
  private exportButton() {
    const t = this.table!;
    const existing = this.querySelector(".k-table__export");
    if (!bool(this, "exportable")) return existing?.remove();
    if (existing) return;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "k-btn k-btn--secondary k-btn--sm k-table__export";
    b.innerHTML = `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 13.5V16h12v-2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc(msg().table.exportExcel)}`;
    b.addEventListener("click", () => this.download());
    const caption = t.querySelector("caption");
    if (caption) caption.append(b);
    else { b.style.marginBlockEnd = "var(--k-space-3)"; this.prepend(b); }
  }

  /** ردیف‌های دیده‌شده (به ترتیب فعلی) به فایل xlsx */
  download(fileName = this.getAttribute("export-name") ?? "kashi-table") {
    const ths = this.headCells();
    const idx = ths.map((th, i) => (th.classList.contains("k-table__check") ? -1 : i)).filter((i) => i >= 0);
    const header = idx.map((i) => ths[i].textContent?.trim() ?? "");
    const rows: XlsxCell[][] = this.visibleRows().map((tr) => idx.map((i) => {
      const td = tr.children[i] as HTMLElement | undefined;
      const text = td?.dataset.value ?? td?.textContent?.trim() ?? "";
      return ths[i].hasAttribute("data-numeric") ? cellNumber(text) : text;
    }));
    const bytes = toXlsx(header, rows);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
    a.download = fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  private wrap(table: HTMLTableElement) {
    const w = document.createElement("div");
    w.setAttribute("role", "region");
    w.tabIndex = 0;
    table.before(w);
    w.append(table);
    return w;
  }

  private buildFromData() {
    const cols = this.cols!;
    const caption = this.getAttribute("caption") ?? "";
    const cell = (c: TableColumn, r: Record<string, unknown>) => (c.format ? c.format(r[c.key], r) : String(r[c.key] ?? ""));
    const html = `<table>${caption ? `<caption><span class="k-table__caption-title">${esc(caption)}</span></caption>` : ""}<thead><tr>${cols.map((c) => `<th scope="col" data-key="${esc(c.key)}"${c.sortable ? " data-sort" : ""}${c.numeric ? " data-numeric" : ""}${c.pin ? ` data-pin="${c.pin}"` : ""}${c.editable ? " data-editable" : ""}>${esc(c.header ?? c.key)}</th>`).join("")}</tr></thead><tbody>${this.data!.map((r) => `<tr data-id="${esc(this.getRowId(r))}">${cols.map((c) => `<td>${esc(cell(c, r))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    this.querySelector(":scope > .k-table-wrap, :scope > table")?.remove();
    this.insertAdjacentHTML("beforeend", html);
  }

  private decorateHeader() {
    const t = this.table!;
    const ths = this.headCells();
    ths.forEach((th, i) => {
      if (th.classList.contains("k-table__check")) return;
      th.scope ||= "col";
      if (th.hasAttribute("data-numeric")) th.classList.add("k-table__num");
      if (!th.hasAttribute("data-sort") || th.querySelector(".k-table__sort")) return;
      th.setAttribute("aria-sort", "none");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "k-table__sort";
      b.append(...th.childNodes);
      th.append(b);
      // شمارهٔ ستون همین حالا ثابت می‌شود؛ ستون چک‌باکس ممکن است بعداً اول ردیف اضافه شود
      const idx = this.dataIndex(i);
      b.addEventListener("click", () => {
        this.sort = this.sort?.index === idx && this.sort.dir === "ascending" ? { index: idx, dir: "descending" } : { index: idx, dir: "ascending" };
        this.apply();
        emit(this, "kashi-sort", { column: idx, direction: this.sort.dir });
      });
    });
    // ستون عددی: سلول‌های همان ستون هم چپ‌چین عددی می‌شوند
    const numeric = ths.map((th) => th.hasAttribute("data-numeric"));
    for (const tr of this.bodyRows()) [...tr.children].forEach((td, i) => numeric[i] && td.classList.add("k-table__num"));

    const selectable = bool(this, "selectable");
    const head = this.headRow();
    const existing = head?.querySelector(".k-table__check");
    if (selectable && head && !existing) {
      const th = document.createElement("th");
      th.scope = "col";
      th.className = "k-table__check";
      th.innerHTML = `<input type="checkbox" class="k-checkbox" aria-label="${esc(msg().table.selectAll)}">`;
      head.prepend(th);
      th.querySelector("input")!.addEventListener("change", (e) => {
        const on = (e.target as HTMLInputElement).checked;
        this.visibleRows().forEach((tr) => this.setRow(tr, on));
        this.selectionChanged();
      });
    } else if (!selectable && existing) existing.remove();
  }

  private headRow() {
    return this.table!.querySelector<HTMLTableRowElement>(":scope > thead > tr");
  }
  private headCells() {
    return [...(this.headRow()?.children ?? [])] as HTMLTableCellElement[];
  }
  private bodyRows() {
    return [...this.table!.querySelectorAll<HTMLTableRowElement>(":scope > tbody > tr")];
  }

  /** شمارهٔ ستون بدون ستون چک‌باکس */
  private dataIndex(i: number) {
    return this.headRow()?.querySelector(".k-table__check") ? i - 1 : i;
  }
  private offset() {
    return this.headRow()?.querySelector(".k-table__check") ? 1 : 0;
  }

  private decorateRows() {
    const selectable = bool(this, "selectable");
    const rows = this.bodyRows();
    rows.forEach((tr, i) => {
      tr.dataset.id ||= String(i + 1);
      tr.dataset.order ||= String(i);
      const cell = tr.querySelector(".k-table__check");
      if (selectable && !cell) {
        const td = document.createElement("td");
        td.className = "k-table__check";
        const label = tr.children[0]?.textContent?.trim();
        td.innerHTML = `<input type="checkbox" class="k-checkbox" aria-label="${esc(label ? msg().table.selectNamed(label) : msg().table.selectRow)}">`;
        tr.prepend(td);
        tr.setAttribute("aria-selected", "false");
        td.querySelector("input")!.addEventListener("change", (e) => {
          this.setRow(tr, (e.target as HTMLInputElement).checked);
          this.selectionChanged();
        });
      } else if (!selectable && cell) {
        cell.remove();
        tr.removeAttribute("aria-selected");
      }
    });
    this.selectionChanged(false);
  }

  private setRow(tr: HTMLTableRowElement, on: boolean) {
    tr.setAttribute("aria-selected", String(on));
    const box = tr.querySelector<HTMLInputElement>(".k-table__check input");
    if (box) box.checked = on;
  }

  private selectionChanged(fire = true) {
    const all = this.headRow()?.querySelector<HTMLInputElement>(".k-table__check input");
    const rows = this.visibleRows();
    const on = rows.filter((tr) => tr.getAttribute("aria-selected") === "true").length;
    if (all) {
      all.checked = rows.length > 0 && on === rows.length;
      all.indeterminate = on > 0 && on < rows.length;
    }
    const name = this.getAttribute("name");
    this.querySelectorAll(":scope > input[type=hidden]").forEach((el) => el.remove());
    if (name) for (const id of this.selected) this.insertAdjacentHTML("beforeend", `<input type="hidden" name="${esc(name)}" value="${esc(id)}">`);
    if (fire) emit(this, "kashi-change", { selected: this.selected });
  }

  private visibleRows() {
    return this.bodyRows().filter((tr) => !tr.hidden && !tr.classList.contains("k-table__empty"));
  }

  private searchBox() {
    const existing = this.querySelector(":scope > .k-table-search");
    if (!bool(this, "searchable")) return existing?.remove();
    if (existing) return;
    const id = `${this.key}-search`;
    const box = document.createElement("div");
    box.className = "k-table-search k-field";
    box.style.marginBlockEnd = "var(--k-space-3)";
    box.innerHTML = `<div class="k-input k-input--sm"><input id="${id}" class="k-input__control" type="search" placeholder="${esc(msg().table.search)}" aria-label="${esc(msg().table.search)}"></div><span class="k-sr-only" aria-live="polite"></span>`;
    this.prepend(box);
    const input = box.querySelector("input")!;
    input.addEventListener("input", () => {
      this.query = input.value;
      this.apply();
      box.querySelector(".k-sr-only")!.textContent = msg().table.rows(num(this, this.visibleRows().length));
    });
  }

  /** مرتب‌سازی و جستجو را روی ردیف‌ها اعمال می‌کند */
  private apply() {
    const t = this.table!;
    const body = t.querySelector<HTMLTableSectionElement>(":scope > tbody");
    if (!body) return;
    const off = this.offset();
    const rows = this.bodyRows().filter((tr) => !tr.classList.contains("k-table__empty"));
    const ths = this.headCells();
    ths.forEach((th, i) => {
      if (!th.hasAttribute("aria-sort")) return;
      th.setAttribute("aria-sort", this.sort && this.sort.index === i - off ? this.sort.dir : "none");
    });
    let ordered = rows.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
    if (this.sort) {
      const { index, dir } = this.sort;
      const numeric = ths[index + off]?.hasAttribute("data-numeric");
      const val = (tr: HTMLTableRowElement) => {
        const td = tr.children[index + off] as HTMLElement | undefined;
        const text = td?.dataset.value ?? td?.textContent?.trim() ?? "";
        return numeric ? cellNumber(text) : text;
      };
      const k = dir === "ascending" ? 1 : -1;
      ordered = [...ordered].sort((a, b) => {
        const x = val(a), y = val(b);
        // خانهٔ خالی یا بی‌عدد در هر دو جهت آخر؛ متن با ارقام به‌صورت عدد («ردیف ۲» پیش از «ردیف ۱۰»)
        const ex = x === "" || (typeof x === "number" && Number.isNaN(x)), ey = y === "" || (typeof y === "number" && Number.isNaN(y));
        if (ex || ey) return ex ? (ey ? 0 : 1) : -1;
        return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "fa", { numeric: true })) * k;
      });
    }
    const q = search(this.query.trim());
    for (const tr of ordered) {
      tr.hidden = !!q && !search(tr.textContent ?? "").includes(q);
      body.append(tr);
    }
    body.querySelector(".k-table__empty")?.remove();
    if (q && !this.visibleRows().length) {
      const cols = ths.length;
      body.insertAdjacentHTML("beforeend", `<tr class="k-table__empty"><td colspan="${cols}"><p style="padding: 2rem; margin: 0; text-align: center">${esc(msg().common.noResults)}</p></td></tr>`);
    }
    this.selectionChanged(false);
  }
}

define("kashi-data-table", KashiDataTable, "block");
