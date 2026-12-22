import { toList } from "./parts.js";
import { matchRange, persianMatch } from "@kashi-ui/persian";
import { afterParse, bool, define, emit, esc, HTMLBase, msg, num, svg, uid } from "./base.js";

export interface TransferItem {
  key: string;
  label: string;
  description?: string;
  disabled?: boolean;
  keywords?: string[];
}

const CHECK = svg('<path d="m5 10.5 3.2 3L15 7"/>', 2);
const FWD = svg('<path d="m8 5 5 5-5 5"/>', 1.8);
const FWD2 = svg('<path d="m5 5 5 5-5 5M10 5l5 5-5 5"/>', 1.8);
const BACK = svg('<path d="m12 5-5 5 5 5"/>', 1.8);
const BACK2 = svg('<path d="m15 5-5 5 5 5M10 5l-5 5 5 5"/>', 1.8);
const SEARCH = svg('<circle cx="9" cy="9" r="5.5"/><path d="m13.2 13.2 3.3 3.3"/>');

interface Side { selected: Set<string>; active: string | null; anchor: string | null; query: string }

/**
 * انتقال‌دهنده: دو فهرست با دکمه‌های انتقال؛ برای دسترسی‌های یک نقش یا ستون‌های گزارش.
 * موردها از فرزندان <option value="…" data-description="…">نام</option> (با selected یعنی در فهرست دوم) یا element.items.
 * هر فهرست listbox چندانتخابی است: ↑↓ حرکت، Space انتخاب، Shift+↑↓ پشت‌سرهم، Ctrl+A همه، Enter انتقال؛ دوبار کلیک یک مورد را منتقل می‌کند.
 */
export class KashiTransferList extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["source-title", "target-title", "value", "name", "disabled", "searchable", "show-move-all", "height", "empty-message", "aria-label"];
  private list: TransferItem[] | null = null;
  private target: string[] = [];
  private sides: [Side, Side] = [this.fresh(), this.fresh()];
  private rendered = false;
  private key = uid("kashi-transfer");

  private fresh(): Side {
    return { selected: new Set(), active: null, anchor: null, query: "" };
  }

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (this.list === null) {
        const opts = [...this.querySelectorAll<HTMLOptionElement>(":scope > option")];
        this.list = opts.map((o) => ({ key: o.value, label: o.textContent?.trim() ?? o.value, description: o.dataset.description, disabled: o.disabled, keywords: o.dataset.keywords?.split(/[,،]\s*/) }));
        if (!this.target.length) this.target = opts.filter((o) => o.hasAttribute("selected")).map((o) => o.value);
        opts.forEach((o) => o.remove());
      }
      if (!this.target.length && this.getAttribute("value")) this.target = this.split(this.getAttribute("value"));
      this.rendered = true;
      this.render();
    });
  }
  attributeChangedCallback(name: string, old: string | null, next: string | null) {
    if (!this.rendered || old === next) return;
    if (name === "value") this.value = this.split(next);
    else this.render();
  }
  private split(v: string | null) {
    return (v ?? "").split(/[,،]/).map((s) => s.trim()).filter(Boolean);
  }

  /** موردها با JavaScript: [{ key, label, description?, disabled?, keywords? }] */
  get items(): TransferItem[] {
    return this.list ?? [];
  }
  set items(v: TransferItem[]) {
    this.list = toList(v);
    if (this.rendered) this.render();
  }
  /** کلید موردهای فهرست دوم، به ترتیب */
  get value(): string[] {
    return [...this.target];
  }
  set value(v: string[]) {
    this.target = Array.isArray(v) ? [...v] : this.split(String(v ?? ""));
    if (this.rendered) this.render();
  }

  private titles(): [string, string] {
    const M = msg().transfer;
    return [this.getAttribute("source-title") ?? M.source, this.getAttribute("target-title") ?? M.target];
  }
  private lists(): [TransferItem[], TransferItem[]] {
    const t = new Set(this.target);
    const by = new Map(this.items.map((i) => [i.key, i]));
    return [this.items.filter((i) => !t.has(i.key)), this.target.map((k) => by.get(k)).filter(Boolean) as TransferItem[]];
  }
  private visible(s: 0 | 1, lists = this.lists()) {
    const q = this.sides[s].query;
    return q.trim() ? lists[s].filter((i) => [i.label, i.description ?? "", ...(i.keywords ?? [])].some((t) => persianMatch(q, t) > 0)) : lists[s];
  }

  private render() {
    const M = msg();
    const [st, tt] = this.titles();
    const lists = this.lists();
    const dis = this.hasAttribute("disabled");
    const all = bool(this, "show-move-all");
    const btn = (dir: "f" | "f2" | "b" | "b2", label: string, off: boolean) =>
      `<button type="button" class="k-btn k-btn--outline k-btn--sm k-btn--icon" data-move="${dir}" aria-label="${esc(label)}"${off ? " disabled" : ""}>${dir === "f" ? FWD : dir === "f2" ? FWD2 : dir === "b" ? BACK : BACK2}</button>`;
    const label = this.getAttribute("aria-label");
    this.innerHTML = `<div class="k-transfer"${label ? ` role="group" aria-label="${esc(label)}"` : ""}><div class="k-transfer__body">${this.panel(0, st, lists)}<div class="k-transfer__actions">${all ? btn("f2", M.transfer.moveAllTo(tt), dis || !lists[0].some((i) => !i.disabled)) : ""}${btn("f", M.transfer.moveTo(tt), dis || !this.sides[0].selected.size)}${btn("b", M.transfer.moveTo(st), dis || !this.sides[1].selected.size)}${all ? btn("b2", M.transfer.moveAllTo(st), dis || !lists[1].some((i) => !i.disabled)) : ""}</div>${this.panel(1, tt, lists)}</div><span id="${this.key}-help" class="k-sr-only">${esc(M.transfer.instructions)}</span><span class="k-sr-only" aria-live="polite"></span></div>`;
    const name = this.getAttribute("name");
    if (name) for (const k of this.target) this.insertAdjacentHTML("beforeend", `<input type="hidden" name="${esc(name)}" value="${esc(k)}">`);
    this.wire();
  }

  private panel(s: 0 | 1, title: string, lists: [TransferItem[], TransferItem[]]) {
    const M = msg();
    const side = this.sides[s];
    const list = this.visible(s, lists);
    const dis = this.hasAttribute("disabled");
    const enabled = list.filter((i) => !i.disabled);
    const chosen = enabled.filter((i) => side.selected.has(i.key)).length;
    const listId = `${this.key}-l${s}`;
    const titleId = `${this.key}-t${s}`;
    const h = this.getAttribute("height");
    const q = side.query;
    const mark = (t: string) => {
      const r = q.trim() ? matchRange(t, q) : null;
      return r ? `${esc(t.slice(0, r[0]))}<mark>${esc(t.slice(r[0], r[1]))}</mark>${esc(t.slice(r[1]))}` : esc(t);
    };
    const activeOk = side.active && list.some((i) => i.key === side.active);
    const count = side.selected.size ? M.transfer.count(num(this, side.selected.size), num(this, lists[s].length)) : M.transfer.total(num(this, lists[s].length));
    return `<section class="k-transfer__panel" aria-labelledby="${titleId}" data-side="${s}"><header class="k-transfer__header"><input type="checkbox" class="k-checkbox" data-all aria-label="${esc(M.transfer.selectAll(title))}"${enabled.length && chosen === enabled.length ? " checked" : ""}${dis || !enabled.length ? " disabled" : ""}><h3 id="${titleId}" class="k-transfer__title">${esc(title)}</h3><span class="k-transfer__count">${esc(count)}</span></header>${bool(this, "searchable", true) ? `<div class="k-transfer__search"><div class="k-input k-input--sm"><span class="k-input__addon">${SEARCH}</span><input class="k-input__control" type="search" aria-label="${esc(M.transfer.search(title))}" aria-controls="${listId}" value="${esc(q)}"${dis ? " disabled" : ""}></div></div>` : ""}<ul id="${listId}" role="listbox" aria-multiselectable="true" aria-labelledby="${titleId}" aria-describedby="${this.key}-help" tabindex="${dis ? -1 : 0}" class="k-transfer__list"${dis ? ' aria-disabled="true"' : ""}${activeOk ? ` aria-activedescendant="${listId}-${esc(side.active!)}"` : ""}${h ? ` style="--k-transfer-height: ${esc(h)}"` : ""}>${list.length ? list.map((it) => {
      const on = side.selected.has(it.key);
      return `<li id="${listId}-${esc(it.key)}" role="option" class="k-option k-transfer__item" data-key="${esc(it.key)}" aria-selected="${on}"${it.disabled || dis ? ' aria-disabled="true"' : ""}${side.active === it.key ? " data-active" : ""}><span class="k-multiselect__box" aria-hidden="true">${on ? CHECK : ""}</span><span class="k-option__body"><span>${mark(it.label)}</span>${it.description ? `<span class="k-option__desc">${esc(it.description)}</span>` : ""}</span></li>`;
    }).join("") : `<li role="presentation" class="k-transfer__empty">${esc(q ? M.common.noResults : (this.getAttribute("empty-message") ?? M.transfer.empty))}</li>`}</ul></section>`;
  }

  private wire() {
    const lists = this.lists();
    this.querySelectorAll<HTMLElement>(".k-transfer__panel").forEach((panel) => {
      const s = Number(panel.dataset.side) as 0 | 1;
      const all = panel.querySelector<HTMLInputElement>("[data-all]")!;
      const vis = this.visible(s, lists).filter((i) => !i.disabled);
      const chosen = vis.filter((i) => this.sides[s].selected.has(i.key)).length;
      all.indeterminate = chosen > 0 && chosen < vis.length;
      all.addEventListener("change", () => {
        const sel = this.sides[s].selected;
        for (const i of vis) all.checked ? sel.add(i.key) : sel.delete(i.key);
        this.refresh(s, "[data-all]");
      });
      panel.querySelector<HTMLInputElement>('input[type="search"]')?.addEventListener("input", (e) => {
        this.sides[s].query = (e.target as HTMLInputElement).value;
        this.refresh(s, 'input[type="search"]');
      });
      const ul = panel.querySelector<HTMLElement>('[role="listbox"]')!;
      ul.addEventListener("keydown", (e) => this.onKey(s, e));
      ul.addEventListener("focus", () => {
        const first = this.visible(s)[0];
        if (this.sides[s].active || !first) return;
        this.sides[s].active = first.key;
        // بی‌بازسازی: اگر فهرست وسط فشردن موس از نو ساخته شود، مورد زیر نشانگر می‌رود و اولین کلیک گم می‌شود
        const li = ul.querySelector<HTMLElement>('[role="option"]');
        if (!li) return;
        li.setAttribute("data-active", "");
        ul.setAttribute("aria-activedescendant", li.id);
      });
      ul.addEventListener("click", (e) => {
        const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
        if (!li || li.getAttribute("aria-disabled") === "true") return;
        const k = li.dataset.key!;
        if (e.shiftKey && this.sides[s].anchor) this.range(s, this.sides[s].anchor!, k);
        else this.toggle(s, k);
        this.refresh(s, '[role="listbox"]');
      });
      ul.addEventListener("dblclick", (e) => {
        const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
        if (li && li.getAttribute("aria-disabled") !== "true") this.move(s, [li.dataset.key!]);
      });
    });
    this.querySelectorAll<HTMLButtonElement>("[data-move]").forEach((b) => b.addEventListener("click", () => {
      const d = b.dataset.move!;
      const l = this.lists();
      if (d === "f") this.move(0, [...this.sides[0].selected], `[data-move="f"]`);
      else if (d === "b") this.move(1, [...this.sides[1].selected], `[data-move="b"]`);
      else if (d === "f2") this.move(0, l[0].map((i) => i.key), `[data-move="f2"]`);
      else this.move(1, l[1].map((i) => i.key), `[data-move="b2"]`);
    }));
  }

  /** بازسازی و برگرداندن فوکوس به همان کنترل */
  private refresh(s: 0 | 1, focusSel: string) {
    const search = this.querySelector<HTMLInputElement>(`[data-side="${s}"] input[type="search"]`);
    const caret = search && document.activeElement === search ? search.selectionStart : null;
    this.render();
    const el = this.querySelector<HTMLElement>(focusSel.startsWith("[data-move") ? focusSel : `[data-side="${s}"] ${focusSel}`);
    el?.focus();
    if (caret !== null && el instanceof HTMLInputElement) el.setSelectionRange(caret, caret);
    this.querySelector(`[data-side="${s}"] [data-active]`)?.scrollIntoView?.({ block: "nearest" });
  }

  private toggle(s: 0 | 1, k: string) {
    const it = this.items.find((i) => i.key === k);
    if (!it || it.disabled || this.hasAttribute("disabled")) return;
    const sel = this.sides[s].selected;
    sel.has(k) ? sel.delete(k) : sel.add(k);
    this.sides[s].anchor = k;
    this.sides[s].active = k;
  }
  private range(s: 0 | 1, from: string, to: string) {
    const list = this.visible(s);
    const a = list.findIndex((i) => i.key === from), b = list.findIndex((i) => i.key === to);
    if (a < 0 || b < 0) return;
    for (const it of list.slice(Math.min(a, b), Math.max(a, b) + 1)) if (!it.disabled) this.sides[s].selected.add(it.key);
    this.sides[s].active = to;
  }
  private move(from: 0 | 1, keys: string[], focusSel?: string) {
    const l = this.lists();
    const movable = keys.filter((k) => !this.items.find((i) => i.key === k)?.disabled && l[from].some((i) => i.key === k));
    if (!movable.length || this.hasAttribute("disabled")) return;
    this.target = from === 0 ? [...this.target, ...movable] : this.target.filter((k) => !movable.includes(k));
    this.sides[from] = { ...this.fresh(), query: this.sides[from].query };
    const [st, tt] = this.titles();
    emit(this, "kashi-change", { value: this.value, moved: movable, direction: from === 0 ? "toTarget" : "toSource" });
    this.refresh(from, focusSel ?? '[role="listbox"]');
    // دکمه پس از انتقال غیرفعال می‌شود؛ فوکوس به فهرست برمی‌گردد
    if (document.activeElement === document.body || (document.activeElement as HTMLButtonElement | null)?.disabled) this.querySelector<HTMLElement>(`[data-side="${from}"] [role="listbox"]`)?.focus();
    this.querySelector(".k-transfer > .k-sr-only[aria-live]")!.textContent = msg().transfer.moved(num(this, movable.length), from === 0 ? tt : st);
  }

  private onKey(s: 0 | 1, e: KeyboardEvent) {
    const list = this.visible(s);
    if (!list.length || this.hasAttribute("disabled")) return;
    const side = this.sides[s];
    const i = Math.max(0, list.findIndex((x) => x.key === side.active));
    const go = (j: number) => {
      const k = list[Math.max(0, Math.min(list.length - 1, j))].key;
      if (e.shiftKey) this.range(s, side.anchor ?? side.active ?? k, k);
      else side.active = k;
    };
    if (e.key === "ArrowDown") go(side.active ? i + 1 : 0);
    else if (e.key === "ArrowUp") go(side.active ? i - 1 : 0);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(list.length - 1);
    else if (e.key === " ") this.toggle(s, list[i].key);
    else if ((e.key === "a" || e.key === "A" || e.key === "ش") && (e.ctrlKey || e.metaKey)) list.filter((x) => !x.disabled).forEach((x) => side.selected.add(x.key));
    else if (e.key === "Enter") {
      e.preventDefault();
      return this.move(s, side.selected.size ? [...side.selected] : side.active ? [side.active] : []);
    } else return;
    e.preventDefault();
    this.refresh(s, '[role="listbox"]');
  }
}

define("kashi-transfer-list", KashiTransferList, "block");
