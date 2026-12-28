import { toList, said } from "./parts.js";
import { matchRange, persianMatch } from "@kashi-ui/persian";
import { afterParse, bool, define, emit, esc, fieldHTML, HTMLBase, msg, num, setMessages, svg, syncHidden, uid, sel, lang } from "./base.js";

export interface CascaderOption {
  value: string;
  label: string;
  children?: CascaderOption[];
  /** گزینهٔ آخر است، حتی با loadChildren */
  isLeaf?: boolean;
  disabled?: boolean;
  keywords?: string[];
}

const CHEVRON = svg('<path d="m8 5 5 5-5 5"/>', 1.8);
const DOWN = svg('<path d="m6 8 4 4 4-4"/>');
const keyOf = (v: string[]) => v.join("\u0000");

/**
 * انتخاب سلسله‌مراتبی در یک فیلد: استان ← شهر ← منطقه یا دسته‌بندی کالا.
 * گزینه‌ها از یک فهرست تودرتوی فرزند (<ul><li data-value="…">نام<ul>…</ul></li></ul>) یا element.options؛
 * زیرشاخه‌ها می‌توانند با element.loadChildren = async (option, path) => [...] از سرور بیایند.
 * با تایپ، در همهٔ سطح‌ها جستجو و مسیر کامل نشان داده می‌شود. فوکوس در فیلد می‌ماند (aria-activedescendant):
 * ↑↓ حرکت، ← (در RTL) رفتن به زیرشاخه، → برگشت، Enter انتخاب، Esc بستن.
 */
export class KashiCascader extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "hint", "error", "placeholder", "required", "disabled", "readonly", "name", "value", "change-on-select", "searchable", "level-labels", "empty-message", "aria-label"];
  private loader: ((option: CascaderOption, path: CascaderOption[]) => Promise<CascaderOption[]>) | null = null;
  private list: CascaderOption[] | null = null;
  private selected: string[] = [];
  private labelsCache: string[] = [];
  private loaded: Record<string, CascaderOption[]> = {};
  private loading: string | null = null;
  private failed: string | null = null;
  private expanded: string[] = [];
  private active: [number, number] = [0, -1];
  private resultIdx = -1;
  private query = "";
  private isOpen = false;
  private rendered = false;
  private key = uid("kashi-cascader");
  private input!: HTMLInputElement;
  private popup!: HTMLElement;
  private live!: HTMLElement;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.rendered) {
        if (this.list === null) {
          const ul = this.querySelector(":scope > ul");
          this.list = ul ? this.parse(ul) : [];
          ul?.remove();
        }
        if (!this.selected.length && this.getAttribute("value")) this.selected = this.getAttribute("value")!.split("/").filter(Boolean);
      }
      this.render();
    });
  }
  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.onOutside);
  }
  attributeChangedCallback(name: string, old: string | null, next: string | null) {
    if (!this.rendered || old === next) return;
    if (name === "value") this.value = (next ?? "").split("/").filter(Boolean);
    else this.render();
  }

  /** گزینه‌ها با JavaScript: [{ value, label, children?, isLeaf?, disabled?, keywords? }] */
  get options(): CascaderOption[] {
    return this.list ?? [];
  }
  set options(v: CascaderOption[]) {
    this.list = toList(v);
    this.loaded = {};
    if (this.rendered) this.sync();
  }
  /** بارگذاری زیرشاخه‌ها هنگام باز شدن یک گزینه: async (option, path) => [...] */
  get loadChildren() {
    return this.loader;
  }
  set loadChildren(fn: ((option: CascaderOption, path: CascaderOption[]) => Promise<CascaderOption[]>) | null) {
    this.loader = typeof fn === "function" ? fn : null;
    if (this.rendered && this.isOpen) this.renderPopup();
  }
  /** مسیر انتخاب‌شده از ریشه، مثل ["tehran", "tehran-city"] */
  get value(): string[] {
    return [...this.selected];
  }
  set value(v: string[] | string) {
    this.selected = Array.isArray(v) ? [...v] : String(v ?? "").split("/").filter(Boolean);
    this.labelsCache = [];
    if (this.rendered) this.sync();
  }
  /** گزینه‌های مسیر انتخاب‌شده */
  get selectedOptions(): CascaderOption[] {
    return this.resolve(this.selected);
  }
  focus(options?: FocusOptions) {
    this.input?.focus(options);
  }

  private parse(ul: Element): CascaderOption[] {
    return [...ul.children].filter((li) => li.tagName === "LI").map((li) => {
      const el = li as HTMLElement;
      const sub = el.querySelector(":scope > ul");
      const label = [...el.childNodes].filter((n) => n !== sub).map(said).join("").trim();
      return { value: el.dataset.value ?? label, label, disabled: el.hasAttribute("data-disabled"), isLeaf: el.hasAttribute("data-leaf") || undefined, keywords: el.dataset.keywords?.split(/[,،]\s*/), children: sub ? this.parse(sub) : undefined };
    });
  }

  private kids(o: CascaderOption, values: string[]) {
    return o.children?.length ? o.children : this.loaded[keyOf(values)];
  }
  private resolve(values: string[]): CascaderOption[] {
    const out: CascaderOption[] = [];
    let level: CascaderOption[] | undefined = this.options;
    for (let i = 0; i < values.length && level; i++) {
      const o: CascaderOption | undefined = level.find((x) => x.value === values[i]);
      if (!o) break;
      out.push(o);
      level = this.kids(o, values.slice(0, i + 1));
    }
    return out;
  }
  private isLeaf(o: CascaderOption, values: string[]) {
    const l = this.loaded[keyOf(values)];
    return o.isLeaf === true || (!o.children?.length && !this.loader) || (!!l && l.length === 0 && !o.children?.length);
  }
  private columns(): CascaderOption[][] {
    const cols = [this.options];
    for (let i = 0; i < this.expanded.length; i++) {
      const o = cols[i].find((x) => x.value === this.expanded[i]);
      const c = o && this.kids(o, this.expanded.slice(0, i + 1));
      if (!c?.length) break;
      cols.push(c);
    }
    return cols;
  }
  private results(): CascaderOption[][] {
    const q = this.query;
    const out: CascaderOption[][] = [];
    const cos = bool(this, "change-on-select");
    const walk = (level: CascaderOption[], path: CascaderOption[]) => {
      for (const o of level) {
        const p = [...path, o];
        const c = this.kids(o, p.map((x) => x.value));
        if ((this.isLeaf(o, p.map((x) => x.value)) || cos) && p.some((x) => [x.label, ...(x.keywords ?? [])].some((t) => persianMatch(q, t) > 0))) out.push(p);
        if (c?.length && out.length < 200) walk(c, p);
      }
    };
    walk(this.options, []);
    return out.slice(0, 100);
  }
  private get searching() {
    return bool(this, "searchable", true) && this.query.trim().length > 0;
  }
  private display(): string {
    if (!this.selected.length) return "";
    const path = this.resolve(this.selected);
    const labels = path.length === this.selected.length ? path.map((o) => o.label) : this.labelsCache.length ? this.labelsCache : this.selected;
    return labels.join(msg().cascader.separator);
  }

  private render() {
    const id = this.key;
    const M = msg().cascader;
    const ariaLabel = this.getAttribute("aria-label");
    const label = this.getAttribute("label");
    const required = this.hasAttribute("required");
    const disabled = this.hasAttribute("disabled");
    const readonly = this.hasAttribute("readonly");
    const searchable = bool(this, "searchable", true);
    const popupId = `${id}-popup`;
    const control = `<div class="k-combobox k-cascader"><div class="k-input"><input id="${id}" class="k-input__control" type="text" role="combobox" aria-haspopup="listbox" aria-autocomplete="${searchable ? "list" : "none"}" aria-expanded="false" aria-controls="${popupId}" autocomplete="off" placeholder="${esc(this.getAttribute("placeholder") ?? M.placeholder)}"${required ? " required" : ""}${disabled ? " disabled" : ""}${readonly || !searchable ? " readonly" : ""}${!label && ariaLabel ? ` aria-label="${esc(ariaLabel)}"` : ""}><button type="button" tabindex="-1" class="k-input__action k-combobox__toggle" aria-label="${esc(M.toggle)}"${disabled ? " disabled" : ""}>${DOWN}</button></div><div id="${popupId}" class="k-cascader__popup" hidden></div><span class="k-sr-only" aria-live="polite"></span></div>`;
    this.querySelector(":scope > .k-field")?.remove();
    this.insertAdjacentHTML("afterbegin", fieldHTML({ id, label, required, control }));
    this.input = this.querySelector("input.k-input__control")!;
    this.popup = this.querySelector(".k-cascader__popup")!;
    this.live = this.querySelector(".k-cascader > .k-sr-only")!;
    this.isOpen = false;
    this.input.addEventListener("input", () => {
      if (readonly || !searchable) return;
      this.query = this.input.value;
      this.resultIdx = this.query.trim() ? 0 : -1;
      if (!this.isOpen) this.open();
      else this.renderPopup();
    });
    this.input.addEventListener("keydown", (e) => this.onKey(e));
    this.input.addEventListener("click", () => !this.isOpen && this.open());
    this.input.addEventListener("blur", (e) => {
      if (!this.contains(e.relatedTarget as Node)) this.close();
    });
    this.querySelector(".k-combobox__toggle")!.addEventListener("click", () => {
      if (this.isOpen) this.close();
      else {
        this.open();
        this.input.focus();
      }
    });
    this.popup.addEventListener("pointerdown", (e) => e.preventDefault());
    this.popup.addEventListener("click", (e) => {
      const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
      if (!li || li.getAttribute("aria-disabled") === "true") return;
      if (li.dataset.r !== undefined) return this.commit(this.results()[Number(li.dataset.r)]);
      const col = Number(li.dataset.col), i = Number(li.dataset.i);
      this.choose(col, this.columns()[col][i], false);
    });
    this.popup.addEventListener("pointermove", (e) => {
      const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
      if (!li) return;
      if (li.dataset.r !== undefined) {
        if (Number(li.dataset.r) !== this.resultIdx) this.setActive(null, Number(li.dataset.r));
      } else if (Number(li.dataset.col) !== this.active[0] || Number(li.dataset.i) !== this.active[1]) this.setActive([Number(li.dataset.col), Number(li.dataset.i)]);
    });
    this.rendered = true;
    this.sync();
  }

  private sync() {
    if (!this.searching) this.input.value = this.display();
    setMessages(this.querySelector(":scope > .k-field")!, this.input, this.key, this.getAttribute("error"), this.getAttribute("hint"));
    syncHidden(this, this.getAttribute("name"), this.selected.join("/"));
    if (this.isOpen) this.renderPopup();
  }

  private open() {
    if (!this.isConnected || this.hasAttribute("disabled") || this.hasAttribute("readonly")) return;
    this.isOpen = true;
    this.input.setAttribute("aria-expanded", "true");
    this.popup.hidden = false;
    this.querySelector(".k-cascader")!.setAttribute("data-open", "");
    const path = this.resolve(this.selected);
    if (this.selected.length && path.length === this.selected.length) {
      this.expanded = this.selected.slice(0, -1);
      const col = this.selected.length - 1;
      this.active = [col, this.columns()[col]?.findIndex((o) => o.value === this.selected[col]) ?? -1];
    } else {
      this.expanded = [];
      this.active = [0, this.firstEnabled(this.options)];
    }
    if (!this.searching) this.query = "";
    this.renderPopup();
    document.addEventListener("pointerdown", this.onOutside);
  }

  close() {
    if (!this.rendered) return;
    this.isOpen = false;
    this.input.setAttribute("aria-expanded", "false");
    this.input.removeAttribute("aria-activedescendant");
    this.popup.hidden = true;
    this.querySelector(".k-cascader")!.removeAttribute("data-open");
    document.removeEventListener("pointerdown", this.onOutside);
    this.query = "";
    this.input.value = this.display();
  }
  private onOutside = (e: PointerEvent) => {
    if (!this.contains(e.target as Node)) this.close();
  };

  private firstEnabled(list: CascaderOption[]) {
    return Math.max(0, list.findIndex((x) => !x.disabled));
  }

  private commit(path: CascaderOption[], close = true) {
    if (!path) return;
    this.selected = path.map((o) => o.value);
    this.labelsCache = path.map((o) => o.label);
    const M = msg().cascader;
    // برای صفحه‌خوان با ویرگول، نه «/»
    this.live.textContent = path.length ? M.selected(this.labelsCache.join(lang() === "fa" ? "، " : ", ")) : "";
    this.query = "";
    syncHidden(this, this.getAttribute("name"), this.selected.join("/"));
    emit(this, "kashi-change", { value: this.value, path });
    if (close) {
      this.expanded = this.selected.slice(0, -1);
      this.close();
    } else {
      this.input.value = this.display();
      this.renderPopup();
    }
  }

  /** commitIfEmpty: اگر زیرشاخهٔ بارشده خالی بود، همین گزینه برگ است و انتخاب می‌شود */
  private async expand(col: number, o: CascaderOption, focusChild: boolean, commitIfEmpty = false) {
    const values = [...this.expanded.slice(0, col), o.value];
    this.expanded = values;
    this.active = [col, this.columns()[col].indexOf(o)];
    this.failed = null;
    const existing = this.kids(o, values);
    if (existing?.length || this.loaded[keyOf(values)] || !this.loader || o.isLeaf) {
      if (focusChild && existing?.length) this.active = [col + 1, this.firstEnabled(existing)];
      return this.renderPopup();
    }
    const k = keyOf(values);
    this.loading = k;
    this.live.textContent = msg().cascader.loading;
    this.renderPopup();
    try {
      const list = await this.loader!(o, this.resolve(values));
      this.loaded[k] = list;
      this.live.textContent = msg().common.results(num(this, list.length));
      if (focusChild && list.length && keyOf(this.expanded) === k) this.active = [col + 1, this.firstEnabled(list)];
      if (commitIfEmpty && !list.length && keyOf(this.expanded) === k) {
        this.loading = null;
        return this.commit(this.resolve(values));
      }
    } catch {
      this.failed = k;
      this.live.textContent = msg().cascader.loadError;
    } finally {
      if (this.loading === k) this.loading = null;
      if (this.isOpen) this.renderPopup();
    }
  }

  private choose(col: number, o: CascaderOption | undefined, viaKey: boolean) {
    if (!o || o.disabled) return;
    const values = [...this.expanded.slice(0, col), o.value];
    const path = this.resolve(values);
    const cos = bool(this, "change-on-select");
    if (this.isLeaf(o, values)) return this.commit(path);
    if (cos && viaKey) return this.commit(path);
    if (cos) this.commit(path, false);
    void this.expand(col, o, viaKey, !cos);
  }

  private setActive(a: [number, number] | null, r?: number) {
    if (a) this.active = a;
    if (r !== undefined) this.resultIdx = r;
    this.popup.querySelectorAll("[data-active]").forEach((el) => el.removeAttribute("data-active"));
    const id = this.activeId();
    const el = id ? this.querySelector<HTMLElement>(`[id="${sel(id)}"]`) : null;
    el?.setAttribute("data-active", "");
    el?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    if (id) this.input.setAttribute("aria-activedescendant", id);
    else this.input.removeAttribute("aria-activedescendant");
  }
  private activeId(): string | null {
    const p = `${this.key}-popup`;
    if (this.searching) return this.resultIdx >= 0 && this.resultIdx < this.results().length ? `${p}-r${this.resultIdx}` : null;
    const [c, i] = this.active;
    return i >= 0 && this.columns()[c]?.[i] ? `${p}-${c}-${i}` : null;
  }

  private renderPopup() {
    const M = msg();
    const p = `${this.key}-popup`;
    const levels = (this.getAttribute("level-labels") ?? "").split(/[,،]\s*/).filter(Boolean);
    const comma = lang() === "fa" ? "، " : ", ";
    const levelName = (i: number) => levels[i] ?? M.cascader.level(num(this, i + 1));
    const label = this.getAttribute("label") ?? this.getAttribute("aria-label") ?? "";
    if (this.searching) {
      const res = this.results();
      const q = this.query;
      const mark = (t: string) => {
        const r = matchRange(t, q);
        return r ? `${esc(t.slice(0, r[0]))}<mark>${esc(t.slice(r[0], r[1]))}</mark>${esc(t.slice(r[1]))}` : esc(t);
      };
      const sel = keyOf(this.selected);
      this.popup.innerHTML = `<ul role="listbox" class="k-cascader__results"${label ? ` aria-label="${esc(label)}"` : ""}>${res.length ? res.map((path, i) => {
        const dis = path.some((o) => o.disabled);
        return `<li id="${p}-r${i}" role="option" class="k-option" data-r="${i}" aria-selected="${keyOf(path.map((o) => o.value)) === sel}"${dis ? ' aria-disabled="true"' : ""}${i === this.resultIdx ? " data-active" : ""}><span class="k-option__body"><span>${path.map((o, j) => j < path.length - 1 ? `<span class="k-cascader__path">${mark(o.label)}<span class="k-cascader__sep" aria-hidden="true">/</span><span class="k-sr-only">${comma}</span></span>` : mark(o.label)).join("")}</span></span></li>`;
      }).join("") : `<li role="presentation" class="k-cascader__empty">${esc(this.getAttribute("empty-message") ?? M.common.noResults)}</li>`}</ul>`;
      this.live.textContent = M.common.results(num(this, res.length));
    } else {
      const cols = this.columns();
      const html = cols.map((list, col) => `<ul role="listbox" class="k-cascader__column" aria-label="${esc(levelName(col))}">${list.map((o, i) => {
        const values = [...this.expanded.slice(0, col), o.value];
        const leaf = this.isLeaf(o, values);
        const busy = this.loading === keyOf(values);
        const sel = this.selected[col] === o.value && keyOf(this.selected.slice(0, col)) === keyOf(this.expanded.slice(0, col));
        const act = this.active[0] === col && this.active[1] === i;
        return `<li id="${p}-${col}-${i}" role="option" class="k-option k-cascader__option" data-col="${col}" data-i="${i}" aria-selected="${sel}"${o.disabled ? ' aria-disabled="true"' : ""}${busy ? ' aria-busy="true"' : ""}${act ? " data-active" : ""}${this.expanded[col] === o.value && !leaf ? " data-expanded" : ""}><span class="k-option__body"><span>${esc(o.label)}</span></span>${leaf ? "" : `<span class="k-sr-only">${comma}${esc(M.cascader.hasChildren)}</span>`}${busy ? '<span class="k-spinner k-spinner--sm" aria-hidden="true"></span>' : ""}${leaf ? "" : `<span class="k-cascader__arrow" aria-hidden="true">${CHEVRON}</span>`}</li>`;
      }).join("")}</ul>`).join("");
      const k = keyOf(this.expanded);
      const extra = this.failed === k
        ? `<ul role="listbox" class="k-cascader__column" aria-label="${esc(levelName(cols.length))}"><li role="presentation" class="k-cascader__empty">${esc(M.cascader.loadError)}</li></ul>`
        : this.loading === k ? `<ul role="listbox" class="k-cascader__column" aria-label="${esc(levelName(cols.length))}" aria-busy="true">${'<li class="k-listbox__loading" role="presentation"></li>'.repeat(3)}</ul>` : "";
      this.popup.innerHTML = `<div class="k-cascader__columns">${html}${extra}</div>`;
    }
    this.setActive(null);
  }

  private onKey(e: KeyboardEvent) {
    if (this.hasAttribute("readonly")) return;
    if (!this.isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || (e.key === "Enter" && !e.isComposing)) {
        e.preventDefault();
        this.open();
      } else if (e.key === "Escape" && this.selected.length) {
        e.preventDefault();
        this.commit([], true);
      }
      return;
    }
    if (this.searching) {
      const n = this.results().length;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (n) this.setActive(null, e.key === "ArrowDown" ? (this.resultIdx + 1) % n : (this.resultIdx - 1 + n) % n);
      } else if (e.key === "Enter" && this.resultIdx >= 0) {
        e.preventDefault();
        const path = this.results()[this.resultIdx];
        if (path && !path.some((o) => o.disabled)) this.commit(path);
      } else if (e.key === "Escape") {
        e.preventDefault();
        this.query = "";
        this.input.value = this.display();
        this.renderPopup();
      }
      return;
    }
    const rtl = getComputedStyle(this).direction === "rtl";
    const cols = this.columns();
    const [col, idx] = this.active;
    const list = cols[col] ?? [];
    const cur = list[idx];
    const step = (d: number) => {
      if (!list.length) return;
      let i = idx;
      for (let k = 0; k < list.length; k++) {
        i = (i + d + list.length) % list.length;
        if (!list[i].disabled) break;
      }
      this.expanded = this.expanded.slice(0, col);
      this.active = [col, i];
      this.renderPopup();
    };
    if (e.key === "ArrowDown") step(1);
    else if (e.key === "ArrowUp") step(-1);
    else if (e.key === "Home" || e.key === "End") {
      const order = list.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);
      if (order.length) this.setActive([col, e.key === "Home" ? order[0] : order[order.length - 1]]);
    } else if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
      if (!cur || cur.disabled || this.isLeaf(cur, [...this.expanded.slice(0, col), cur.value])) return;
      void this.expand(col, cur, true);
    } else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
      if (col === 0) return;
      const parentIdx = cols[col - 1].findIndex((o) => o.value === this.expanded[col - 1]);
      this.expanded = this.expanded.slice(0, col - 1);
      this.active = [col - 1, parentIdx];
      this.renderPopup();
    } else if (e.key === "Enter") {
      if (!cur) return;
      this.choose(col, cur, true);
    } else if (e.key === "Escape") this.close();
    else return;
    e.preventDefault();
  }
}

define("kashi-cascader", KashiCascader, "block");
