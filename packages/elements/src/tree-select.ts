import { toList, said } from "./parts.js";
import { matchRange, persianMatch } from "@kashi-ui/persian";
import { afterParse, bool, define, emit, esc, fieldHTML, HTMLBase, msg, num, setMessages, svg, uid, sel } from "./base.js";

export interface TreeSelectNode {
  id: string;
  label: string;
  meta?: string;
  disabled?: boolean;
  isLeaf?: boolean;
  keywords?: string[];
  children?: TreeSelectNode[];
}

const CHEVRON = svg('<path d="m8 5 5 5-5 5"/>', 1.8);
const DOWN = svg('<path d="m6 8 4 4 4-4"/>');
const CHECK = svg('<path d="m5 10.5 3.2 3L15 7"/>', 2);
const DASH = svg('<path d="M5.5 10h9"/>', 2.2);
const X = svg('<path d="m6 6 8 8M14 6l-8 8"/>', 2);

/**
 * انتخاب از درخت داخل فهرست کشویی؛ تک‌انتخابی یا با multiple چندتایی با چک‌باکس و حالت نیمه‌تیک والد.
 * درخت از یک فهرست تودرتوی فرزند (<ul><li data-id="…">نام<ul>…</ul></li></ul>) یا element.items؛
 * زیرشاخه‌های تنبل با element.loadChildren = async (node) => [...].
 * check-strategy: child (فقط برگ‌ها، پیش‌فرض)، parent (والد کامل به‌جای فرزندانش) یا all.
 * فوکوس در فیلد می‌ماند: ↑↓ حرکت، ← (در RTL) باز کردن، → بستن یا والد، Enter انتخاب یا تیک، Esc بستن.
 */
export class KashiTreeSelect extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "hint", "error", "placeholder", "required", "disabled", "readonly", "name", "value", "multiple", "check-strategy", "selectable-parents", "expanded", "searchable", "max-tags", "empty-message", "aria-label"];
  private nodes: TreeSelectNode[] | null = null;
  private vals: string[] = [];
  private loaded: Record<string, TreeSelectNode[]> = {};
  private busy: string | null = null;
  private open = new Set<string>();
  private isOpen = false;
  private query = "";
  private activeId: string | null = null;
  private rendered = false;
  private loader: ((node: TreeSelectNode) => Promise<TreeSelectNode[]>) | null = null;
  private key = uid("kashi-tree-select");
  private input!: HTMLInputElement;
  private tree!: HTMLElement;
  private live!: HTMLElement;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.rendered) {
        if (this.nodes === null) {
          const ul = this.querySelector(":scope > ul");
          this.nodes = ul ? this.parse(ul) : [];
          ul?.remove();
        }
        if (!this.vals.length && this.getAttribute("value")) this.vals = this.split(this.getAttribute("value"));
        for (const id of this.split(this.getAttribute("expanded"))) this.open.add(id);
      }
      this.render();
    });
  }
  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.onOutside);
  }
  attributeChangedCallback(name: string, old: string | null, next: string | null) {
    if (!this.rendered || old === next) return;
    if (name === "value") this.value = this.split(next);
    else this.render();
  }

  private split(v: string | null) {
    return (v ?? "").split(/[,،]/).map((s) => s.trim()).filter(Boolean);
  }
  private get multiple() {
    return this.hasAttribute("multiple") && bool(this, "multiple");
  }
  /** درخت با JavaScript: [{ id, label, meta?, disabled?, isLeaf?, keywords?, children? }] */
  get items(): TreeSelectNode[] {
    return this.nodes ?? [];
  }
  set items(v: TreeSelectNode[]) {
    this.nodes = toList(v);
    this.loaded = {};
    if (this.rendered) this.sync();
  }
  /** تک‌انتخابی: شناسه (یا رشتهٔ خالی)؛ چندتایی: آرایهٔ شناسه‌ها */
  get value(): string | string[] {
    return this.multiple ? [...this.vals] : (this.vals[0] ?? "");
  }
  set value(v: string | string[]) {
    this.vals = Array.isArray(v) ? [...v] : this.split(String(v ?? ""));
    if (!this.multiple) this.vals = this.vals.slice(0, 1);
    if (this.rendered) this.sync();
  }
  /** بارگذاری زیرشاخه‌ها: async (node) => [...] */
  get loadChildren() {
    return this.loader;
  }
  set loadChildren(fn: ((node: TreeSelectNode) => Promise<TreeSelectNode[]>) | null) {
    this.loader = typeof fn === "function" ? fn : null;
  }
  focus(options?: FocusOptions) {
    this.input?.focus(options);
  }

  private parse(ul: Element): TreeSelectNode[] {
    return [...ul.children].filter((li) => li.tagName === "LI").map((li, i) => {
      const el = li as HTMLElement;
      const sub = el.querySelector(":scope > ul");
      const label = [...el.childNodes].filter((n) => n !== sub).map(said).join("").trim();
      return { id: el.dataset.id ?? `${label}-${i}`, label, meta: el.dataset.meta, disabled: el.hasAttribute("data-disabled"), isLeaf: el.hasAttribute("data-leaf") || undefined, keywords: el.dataset.keywords?.split(/[,،]\s*/), children: sub ? this.parse(sub) : undefined };
    });
  }

  private kids = (n: TreeSelectNode) => (n.children?.length ? n.children : this.loaded[n.id]);
  private expandable(n: TreeSelectNode) {
    return !n.isLeaf && (!!this.kids(n)?.length || (!!this.loader && !n.children && !(n.id in this.loaded)));
  }
  private find(id: string, ns = this.items): TreeSelectNode | null {
    for (const n of ns) {
      if (n.id === id) return n;
      const c = this.kids(n);
      const hit = c?.length ? this.find(id, c) : null;
      if (hit) return hit;
    }
    return null;
  }
  private leavesOf(n: TreeSelectNode): TreeSelectNode[] {
    const c = this.kids(n);
    return c?.length ? c.flatMap((x) => this.leavesOf(x)) : [n];
  }
  private checkedLeaves(): Set<string> {
    const out = new Set<string>();
    const want = new Set(this.vals);
    const walk = (ns: TreeSelectNode[], inh: boolean) => {
      for (const n of ns) {
        const on = inh || want.has(n.id);
        const c = this.kids(n);
        if (c?.length) walk(c, on);
        else if (on) out.add(n.id);
      }
    };
    walk(this.items, false);
    return out;
  }
  private state(n: TreeSelectNode, leaves: Set<string>): boolean | "mixed" {
    const all = this.leavesOf(n);
    const on = all.filter((l) => leaves.has(l.id)).length;
    return on === 0 ? false : on === all.length ? true : "mixed";
  }
  private valueFrom(leaves: Set<string>): string[] {
    const strategy = this.getAttribute("check-strategy") ?? "child";
    const out: string[] = [];
    const walk = (ns: TreeSelectNode[]) => {
      for (const n of ns) {
        const c = this.kids(n);
        if (!c?.length) {
          if (leaves.has(n.id)) out.push(n.id);
          continue;
        }
        const st = this.state(n, leaves);
        if (st === true && strategy === "parent") out.push(n.id);
        else {
          if (st === true && strategy === "all") out.push(n.id);
          if (st !== false) walk(c);
        }
      }
    };
    walk(this.items);
    return out;
  }

  private search() {
    const matches = new Set<string>(), shown = new Set<string>(), exp = new Set<string>();
    const q = this.query;
    if (!q.trim()) return null;
    const walk = (ns: TreeSelectNode[]): boolean => {
      let any = false;
      for (const n of ns) {
        const self = [n.label, ...(n.keywords ?? [])].some((t) => persianMatch(q, t) > 0);
        const c = this.kids(n);
        const below = c?.length ? walk(c) : false;
        if (self) matches.add(n.id);
        if (self || below) {
          shown.add(n.id);
          any = true;
        }
        if (below) exp.add(n.id);
      }
      return any;
    };
    walk(this.items);
    return { matches, shown, exp };
  }
  private rows(s = this.search()) {
    const out: { node: TreeSelectNode; parent: string | null }[] = [];
    const exp = s ? s.exp : this.open;
    const walk = (ns: TreeSelectNode[], parent: string | null) => {
      for (const n of ns) {
        if (s && !s.shown.has(n.id)) continue;
        out.push({ node: n, parent });
        const c = this.kids(n);
        if (c?.length && exp.has(n.id)) walk(c, n.id);
      }
    };
    walk(this.items, null);
    return out;
  }

  private render() {
    const id = this.key;
    const M = msg().treeSelect;
    const label = this.getAttribute("label");
    const ariaLabel = this.getAttribute("aria-label");
    const disabled = this.hasAttribute("disabled");
    const readonly = this.hasAttribute("readonly");
    const required = this.hasAttribute("required");
    const searchable = bool(this, "searchable", true);
    const multi = this.multiple;
    const treeId = `${id}-tree`;
    const input = `<input id="${id}" class="${multi ? "k-tag-input__control" : "k-input__control"}" type="text" role="combobox" aria-haspopup="tree" aria-autocomplete="${searchable ? "list" : "none"}" aria-expanded="false" aria-controls="${treeId}" autocomplete="off"${disabled ? " disabled" : ""}${readonly || !searchable ? " readonly" : ""}${!label && ariaLabel ? ` aria-label="${esc(ariaLabel)}"` : ""}>`;
    const box = multi
      ? `<div class="k-tag-input"${readonly ? " data-readonly" : ""}><span class="k-tree-select__tags" style="display: contents"></span>${input}</div>`
      : `<div class="k-input">${input}<button type="button" tabindex="-1" class="k-input__action k-combobox__toggle" aria-label="${esc(M.toggle)}"${disabled ? " disabled" : ""}>${DOWN}</button></div>`;
    const control = `<div class="k-combobox k-tree-select${multi ? " k-tree-select--multiple k-multiselect" : ""}">${box}<ul id="${treeId}" role="tree"${multi ? ' aria-multiselectable="true"' : ""}${label || ariaLabel ? ` aria-label="${esc(label ?? ariaLabel)}"` : ""} class="k-tree k-tree-select__tree" hidden></ul>${multi ? `<span id="${id}-count" class="k-sr-only"></span>` : ""}<span class="k-sr-only" aria-live="polite"></span></div>`;
    this.querySelector(":scope > .k-field")?.remove();
    this.insertAdjacentHTML("afterbegin", fieldHTML({ id, label, required, control }));
    this.input = this.querySelector(`[id="${sel(id)}"]`)!;
    this.tree = this.querySelector(".k-tree-select__tree")!;
    this.live = this.querySelector(".k-tree-select > .k-sr-only[aria-live]")!;
    this.isOpen = false;
    this.input.addEventListener("input", () => {
      if (readonly || !searchable) return;
      this.query = this.input.value;
      if (!this.isOpen) this.show();
      else this.renderTree();
      const s = this.search();
      if (s) this.live.textContent = msg().common.results(num(this, s.matches.size));
    });
    this.input.addEventListener("keydown", (e) => this.onKey(e));
    this.input.addEventListener("click", () => !this.isOpen && this.show());
    this.input.addEventListener("blur", (e) => {
      if (!this.contains(e.relatedTarget as Node)) this.hide();
    });
    this.querySelector(".k-combobox__toggle")?.addEventListener("click", () => {
      if (this.isOpen) this.hide();
      else {
        this.show();
        this.input.focus();
      }
    });
    this.querySelector(".k-tag-input")?.addEventListener("click", (e) => {
      const rm = (e.target as Element).closest<HTMLElement>(".k-badge__remove");
      if (rm) {
        e.stopPropagation();
        this.removeValue(rm.dataset.id!);
        return;
      }
      this.input.focus();
    });
    this.tree.addEventListener("pointerdown", (e) => e.preventDefault());
    this.tree.addEventListener("click", (e) => {
      const li = (e.target as Element).closest<HTMLElement>('[role="treeitem"]');
      if (!li) return;
      const n = this.find(li.dataset.id!);
      if (!n) return;
      this.activeId = n.id;
      if ((e.target as Element).closest(".k-tree__toggle")) return void this.toggle(n);
      if (!multi && !bool(this, "selectable-parents", true) && this.expandable(n)) return void this.toggle(n);
      this.pick(n);
    });
    this.tree.addEventListener("pointermove", (e) => {
      const li = (e.target as Element).closest<HTMLElement>('[role="treeitem"]');
      if (li && li.dataset.id !== this.activeId) this.setActive(li.dataset.id!);
    });
    this.rendered = true;
    this.sync();
  }

  private sync() {
    const M = msg();
    const multi = this.multiple;
    const ph = this.getAttribute("placeholder") ?? M.treeSelect.placeholder;
    if (multi) {
      const max = Number(this.getAttribute("max-tags")) || Infinity;
      const tags = this.vals.map((v) => this.find(v) ?? { id: v, label: v });
      const shown = tags.slice(0, max);
      const dis = this.hasAttribute("disabled") || this.hasAttribute("readonly");
      this.querySelector(".k-tree-select__tags")!.innerHTML = shown.map((t) => `<span class="k-badge k-badge--brand${dis ? "" : " k-badge--removable"}" data-tone="brand" data-variant="soft">${esc(t.label)}${dis ? "" : `<button type="button" class="k-badge__remove" data-id="${esc(t.id)}" aria-label="${esc(M.common.remove(t.label))}">${X}</button>`}</span>`).join("") + (tags.length > shown.length ? `<span class="k-badge k-badge--neutral" data-tone="neutral" data-variant="soft">${esc(M.treeSelect.more(num(this, tags.length - shown.length)))}</span>` : "");
      this.querySelector(`[id="${sel(this.key)}-count"]`)!.textContent = M.treeSelect.selected(num(this, this.vals.length));
      this.input.placeholder = this.vals.length ? "" : ph;
      if (!this.query) this.input.value = "";
    } else {
      const n = this.vals[0] ? this.find(this.vals[0]) : null;
      this.input.placeholder = this.isOpen && n ? n.label : ph;
      if (!this.query) this.input.value = this.isOpen && bool(this, "searchable", true) ? "" : (n?.label ?? this.vals[0] ?? "");
    }
    this.input.required = this.hasAttribute("required") && !this.vals.length;
    setMessages(this.querySelector(":scope > .k-field")!, this.input, this.key, this.getAttribute("error"), this.getAttribute("hint"), multi ? `${this.key}-count` : null);
    this.syncHidden();
    if (this.isOpen) this.renderTree();
  }
  private syncHidden() {
    this.querySelectorAll(":scope > input[type=hidden][data-kashi-value]").forEach((el) => el.remove());
    const name = this.getAttribute("name");
    if (!name) return;
    for (const v of this.vals) {
      const h = document.createElement("input");
      h.type = "hidden";
      h.name = name;
      h.value = v;
      h.dataset.kashiValue = "";
      this.append(h);
    }
  }

  private show() {
    if (!this.isConnected || this.hasAttribute("disabled") || this.hasAttribute("readonly")) return;
    this.isOpen = true;
    this.input.setAttribute("aria-expanded", "true");
    this.tree.hidden = false;
    this.querySelector(".k-tree-select")!.setAttribute("data-open", "");
    if (!this.activeId) {
      const rows = this.rows();
      this.activeId = this.vals[0] && rows.some((r) => r.node.id === this.vals[0]) ? this.vals[0] : (rows.find((r) => !r.node.disabled)?.node.id ?? null);
    }
    this.sync();
    document.addEventListener("pointerdown", this.onOutside);
  }
  private hide() {
    if (!this.rendered) return;
    this.isOpen = false;
    this.query = "";
    this.input.setAttribute("aria-expanded", "false");
    this.input.removeAttribute("aria-activedescendant");
    this.tree.hidden = true;
    this.querySelector(".k-tree-select")!.removeAttribute("data-open");
    document.removeEventListener("pointerdown", this.onOutside);
    this.sync();
  }
  close() {
    this.hide();
  }
  private onOutside = (e: PointerEvent) => {
    if (!this.contains(e.target as Node)) this.hide();
  };

  private setValue(next: string[], announce: string) {
    this.vals = this.multiple ? next : next.slice(0, 1);
    this.live.textContent = announce;
    emit(this, "kashi-change", { value: this.value, nodes: this.vals.map((v) => this.find(v)).filter(Boolean) });
    this.sync();
  }
  private removeValue(id: string) {
    const n = this.find(id);
    const leaves = this.checkedLeaves();
    for (const l of n ? this.leavesOf(n) : [{ id }]) leaves.delete(l.id);
    this.setValue([...this.unknown(), ...this.valueFrom(leaves)].filter((x) => x !== id), msg().common.removed(n?.label ?? id));
    this.input.focus();
  }
  /** مقدارهایی که شاخه‌شان هنوز بارگذاری نشده؛ با تیک زدن گرهٔ دیگر نباید گم شوند */
  private unknown() {
    return this.vals.filter((v) => !this.find(v));
  }
  private pick(n: TreeSelectNode) {
    if (n.disabled || this.hasAttribute("readonly")) return;
    const M = msg().common;
    if (!this.multiple) {
      this.query = "";
      this.setValue([n.id], M.selected(n.label));
      this.hide();
      return;
    }
    const leaves = this.checkedLeaves();
    // فقط برگ‌های فعال: اگر همه تیک دارند برداشته می‌شوند، وگرنه همه تیک می‌خورند (برگ غیرفعال دست نمی‌خورد)
    const enabled = this.leavesOf(n).filter((l) => !l.disabled);
    const off = enabled.length > 0 && enabled.every((l) => leaves.has(l.id));
    for (const l of enabled) {
      if (off) leaves.delete(l.id);
      else leaves.add(l.id);
    }
    this.setValue([...this.unknown(), ...this.valueFrom(leaves)], off ? M.removed(n.label) : M.selected(n.label));
  }
  private async toggle(n: TreeSelectNode, to = !this.open.has(n.id)) {
    if (!to) {
      this.open.delete(n.id);
      return this.renderTree();
    }
    this.open.add(n.id);
    if (!this.kids(n) && this.loader && !n.isLeaf) {
      this.busy = n.id;
      this.live.textContent = msg().treeSelect.loading;
      this.renderTree();
      try {
        const list = await this.loader(n);
        this.loaded[n.id] = list;
        this.live.textContent = msg().common.results(num(this, list.length));
      } catch {
        this.open.delete(n.id);
        this.live.textContent = msg().treeSelect.loadError;
      } finally {
        if (this.busy === n.id) this.busy = null;
      }
    }
    this.renderTree();
  }

  private setActive(id: string | null) {
    this.activeId = id;
    this.tree.querySelectorAll("[data-active]").forEach((el) => el.removeAttribute("data-active"));
    const li = id ? this.tree.querySelector<HTMLElement>(`[id="${sel(`${this.key}-tree-${id}`)}"]`) : null;
    li?.setAttribute("data-active", "");
    li?.scrollIntoView?.({ block: "nearest" });
    if (li) this.input.setAttribute("aria-activedescendant", li.id);
    else this.input.removeAttribute("aria-activedescendant");
  }

  private renderTree() {
    const s = this.search();
    const multi = this.multiple;
    const leaves = this.checkedLeaves();
    const exp = s ? s.exp : this.open;
    const q = this.query;
    const mark = (t: string) => {
      const r = q.trim() ? matchRange(t, q) : null;
      return r ? `${esc(t.slice(0, r[0]))}<mark>${esc(t.slice(r[0], r[1]))}</mark>${esc(t.slice(r[1]))}` : esc(t);
    };
    const html = (ns: TreeSelectNode[], level: number): string => ns.filter((n) => !s || s.shown.has(n.id)).map((n) => {
      const can = this.expandable(n);
      const open = exp.has(n.id);
      const c = this.kids(n);
      const st = multi ? this.state(n, leaves) : undefined;
      return `<li id="${this.key}-tree-${esc(n.id)}" role="treeitem" class="k-tree__item" data-id="${esc(n.id)}" aria-level="${level}"${can ? ` aria-expanded="${open}"` : ""}${multi ? ` aria-checked="${st}"` : ` aria-selected="${this.vals[0] === n.id}"`}${n.disabled ? ' aria-disabled="true"' : ""}${this.busy === n.id ? ' aria-busy="true"' : ""}><div class="k-tree__row">${can ? `<span class="k-tree__toggle" aria-hidden="true">${CHEVRON}</span>` : '<span class="k-tree__spacer"></span>'}${this.busy === n.id ? '<span class="k-spinner k-spinner--sm" aria-hidden="true"></span>' : ""}${multi ? `<span class="k-tree-select__box" aria-hidden="true">${st === true ? CHECK : st === "mixed" ? DASH : ""}</span>` : ""}<span class="k-tree__label">${s?.matches.has(n.id) ? mark(n.label) : esc(n.label)}</span>${n.meta ? `<span class="k-tree__meta">${esc(n.meta)}</span>` : ""}</div>${can && open && c?.length ? `<ul role="group">${html(c, level + 1)}</ul>` : ""}</li>`;
    }).join("");
    const body = html(this.items, 1);
    this.tree.innerHTML = body || `<li role="presentation" class="k-tree-select__empty">${esc(this.getAttribute("empty-message") ?? msg().common.noResults)}</li>`;
    const rows = this.rows(s);
    if (!rows.some((r) => r.node.id === this.activeId)) this.activeId = rows[0]?.node.id ?? null;
    this.setActive(this.activeId);
  }

  private onKey(e: KeyboardEvent) {
    if (this.hasAttribute("readonly")) return;
    const multi = this.multiple;
    if (e.key === "Backspace" && multi && !this.input.value && this.vals.length) {
      this.removeValue(this.vals[this.vals.length - 1]);
      return;
    }
    if (!this.isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter") {
        e.preventDefault();
        this.show();
      } else if (e.key === "Escape" && !multi && this.vals.length) {
        e.preventDefault();
        this.setValue([], "");
      }
      return;
    }
    const s = this.search();
    const rows = this.rows(s);
    const i = rows.findIndex((r) => r.node.id === this.activeId);
    const row = rows[i];
    const go = (j: number) => rows[j] && this.setActive(rows[j].node.id);
    const rtl = getComputedStyle(this).direction === "rtl";
    const typed = this.query.length > 0;
    if (e.key === "ArrowDown") go(i < 0 ? 0 : Math.min(rows.length - 1, i + 1));
    else if (e.key === "ArrowUp") go(i < 0 ? 0 : Math.max(0, i - 1));
    else if ((e.key === "Home" || e.key === "End") && !typed) go(e.key === "Home" ? 0 : rows.length - 1);
    else if (e.key === (rtl ? "ArrowLeft" : "ArrowRight") && row && !typed) {
      if (this.expandable(row.node) && !this.open.has(row.node.id)) void this.toggle(row.node, true);
      else if (this.kids(row.node)?.length) go(i + 1);
    } else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft") && row && !typed) {
      if (this.expandable(row.node) && this.open.has(row.node.id)) void this.toggle(row.node, false);
      else if (row.parent) this.setActive(row.parent);
    } else if (e.key === "Enter" && row) {
      if (!multi && !bool(this, "selectable-parents", true) && this.expandable(row.node)) void this.toggle(row.node);
      else this.pick(row.node);
    } else if (e.key === " " && row && multi && !typed) this.pick(row.node);
    else if (e.key === "Escape") {
      if (typed) {
        this.query = "";
        this.input.value = "";
        this.renderTree();
      } else this.hide();
    } else return;
    e.preventDefault();
  }
}

define("kashi-tree-select", KashiTreeSelect, "block");
