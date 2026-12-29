// ابزارهای کار: فهرست کشیدنی، تابلوی کانبان و برنامهٔ هفتگی.
// موارد واقعی DOM جابه‌جا می‌شوند (نه ساخته شدن دوباره)، پس محتوای کاربر و رویدادهایش سر جایشان می‌مانند.
import { formatJalali, formatTime, getIranHoliday, jalaliWeekday, toJalali } from "@kashi-ui/persian";
import { afterParse, bool, calendarNames, define, digitsOf, emit, esc, HTMLBase, lang, msg, num, uid, headingTag, retagHeadings } from "./base.js";
import { closeMoveMenu, flip, GRIP, icon, isRtl, jsonAttr, moveMenu, numAttr, shaped, toDate, toList, said } from "./parts.js";

/** ترتیب تازه بدون جدا کردن عنصر فعال از DOM (تا فوکوس و pointer capture از دست نرود) */
function arrange(order: HTMLElement[], active: HTMLElement) {
  const k = order.indexOf(active);
  for (const el of order.slice(0, k)) active.parentElement!.insertBefore(el, active);
  let ref = active;
  for (const el of order.slice(k + 1)) {
    ref.parentElement!.insertBefore(el, ref.nextElementSibling);
    ref = el;
  }
}
const tr = (el: HTMLElement) => {
  const [x = "0", y = "0"] = el.style.translate.split(" ");
  return [parseFloat(x) || 0, parseFloat(y) || 0];
};

// ---------- فهرست کشیدنی ----------
/**
 * فهرست کشیدنی: هر فرزند یک مورد است (data-id شناسه، data-label نام برای صفحه‌خوان). با ماوس و لمس از دستگیره بکشید،
 * یا با کیبورد: فاصله برداشتن، کلیدهای جهت و Home/End حرکت، فاصلهٔ دوباره رها کردن و Escape لغو.
 * کلیک یا لمس دستگیره (بدون کشیدن) منوی «یکی بالاتر، یکی پایین‌تر، اول، آخر» را باز می‌کند (WCAG 2.5.7).
 * پس از رها کردن kashi-change با detail.value (شناسه‌ها به ترتیب تازه).
 */
export class KashiSortable extends HTMLBase {
  static slotted = true;
  static ordered = true;
  static observedAttributes = ["label", "disabled"];
  private list: HTMLUListElement | null = null;
  private live!: HTMLElement;
  private active: HTMLElement | null = null;
  private mode: "pointer" | "keyboard" | null = null;
  private saved: HTMLElement[] = [];
  private drag: { grabY: number; pointer: number; sy: number; moved: boolean } | null = null;
  private dragged = false;
  private pending: string[] | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.list) this.build();
      this.update();
    });
  }
  attributeChangedCallback() {
    if (this.list) this.update();
  }
  private get items() {
    return [...this.list!.children] as HTMLElement[];
  }
  /** شناسه‌ها به ترتیب فعلی */
  get value(): string[] {
    return this.list ? this.items.map((it) => it.dataset.id!) : (this.pending ?? []);
  }
  set value(ids: string[]) {
    this.pending = toList(ids);
    if (!this.list) return;
    const map = new Map(this.items.map((it) => [it.dataset.id!, it]));
    for (const id of this.pending) {
      const it = map.get(id);
      if (it) this.list.append(it);
    }
  }
  private label(it: HTMLElement) {
    return it.dataset.label ?? it.querySelector(".k-sortable__label")?.textContent?.trim() ?? it.textContent?.trim() ?? "";
  }
  private build() {
    const ul = document.createElement("ul");
    let i = 0;
    for (const child of [...this.children]) {
      let li: HTMLElement;
      if (child.tagName === "LI") li = child as HTMLElement;
      else {
        li = document.createElement("li");
        for (const a of ["data-id", "data-label"]) if (child.hasAttribute(a)) li.setAttribute(a, child.getAttribute(a)!);
        li.append(child);
      }
      li.classList.add("k-sortable__item");
      li.dataset.id ??= String(++i);
      li.dataset.flip = li.dataset.id;
      // متن ساده در برچسب پیچیده می‌شود، مثل نسخهٔ React
      const text = [...li.childNodes].filter((n) => n.nodeType === 3 && n.textContent?.trim());
      if (text.length && text.length === [...li.childNodes].filter((n) => n.nodeType === 1 || said(n).trim()).length) {
        const s = document.createElement("span");
        s.className = "k-sortable__label";
        s.textContent = li.textContent!.trim();
        li.replaceChildren(s);
      }
      li.insertAdjacentHTML("afterbegin", `<button type="button" class="k-sortable__handle">${GRIP}</button>`);
      ul.append(li);
    }
    this.replaceChildren(ul);
    this.live = document.createElement("span");
    this.live.className = "k-sr-only";
    this.live.setAttribute("aria-live", "assertive");
    this.append(this.live);
    this.list = ul;
    if (this.pending) this.value = this.pending;
    ul.addEventListener("keydown", (e) => this.onKey(e));
    ul.addEventListener("pointerdown", (e) => this.onDown(e));
    ul.addEventListener("pointermove", (e) => this.onMove(e));
    ul.addEventListener("pointerup", (e) => {
      if (this.drag?.pointer !== e.pointerId) return;
      // بدون کشیدن یعنی کلیک: حالت کشیدن بی‌صدا پاک می‌شود و رویداد click منو را باز می‌کند
      this.dragged = this.drag.moved;
      this.finish(true, !this.drag.moved);
    });
    ul.addEventListener("pointercancel", () => this.drag && this.finish(false));
    ul.addEventListener("click", (e) => {
      const h = (e.target as Element).closest<HTMLButtonElement>(".k-sortable__handle");
      if (!h) return;
      if (this.dragged) {
        this.dragged = false;
        return;
      }
      if (bool(this, "disabled") || this.mode === "keyboard") return;
      this.openMenu(h.parentElement as HTMLElement, h);
    });
    ul.addEventListener("focusout", () => {
      if (this.mode !== "keyboard") return;
      setTimeout(() => {
        if (this.mode === "keyboard" && !this.list!.contains(document.activeElement)) this.finish(false);
      }, 0);
    });
  }
  private update() {
    const S = msg().sortable;
    const label = this.getAttribute("label");
    if (label) this.list!.setAttribute("aria-label", label);
    else this.list!.removeAttribute("aria-label");
    const disabled = bool(this, "disabled");
    for (const it of this.items) {
      const h = it.querySelector<HTMLButtonElement>(":scope > .k-sortable__handle");
      if (!h) continue; // متن تازهٔ فریمورک دستگیره را پاک کرده؛ همین حالا دوباره ساخته می‌شود
      h.setAttribute("aria-label", S.handle(this.label(it)));
      h.setAttribute("aria-haspopup", "menu");
      if (!h.hasAttribute("aria-expanded")) h.setAttribute("aria-expanded", "false");
      h.title = S.instructions;
      h.disabled = disabled;
    }
  }
  private say(fn: (item: string, pos: string, total: string) => string, it: HTMLElement) {
    this.live.textContent = fn(this.label(it), num(this, this.items.indexOf(it) + 1), num(this, this.items.length));
  }
  private start(it: HTMLElement, mode: "pointer" | "keyboard") {
    this.active = it;
    this.mode = mode;
    this.saved = this.items;
    it.setAttribute("data-dragging", "");
    it.dataset.mode = mode;
    this.list!.setAttribute("data-dragging", "");
    if (mode === "keyboard") it.querySelector(".k-sortable__handle")!.setAttribute("aria-pressed", "true");
  }
  private openMenu(it: HTMLElement, h: HTMLElement) {
    const S = msg().sortable;
    const step = (to: number) => {
      const from = this.items.indexOf(it);
      if (to === from) return;
      this.moveTo(it, to);
      this.say(S.dropped, it);
      emit(this, "kashi-change", { value: this.value });
    };
    moveMenu(this, h, S.menu(this.label(it)), () => {
      const i = this.items.indexOf(it), last = this.items.length - 1;
      return [
        { label: S.up, disabled: i === 0, run: () => step(i - 1) },
        { label: S.down, disabled: i === last, run: () => step(i + 1) },
        { label: S.first, disabled: i === 0, run: () => step(0) },
        { label: S.last, disabled: i === last, run: () => step(last) },
      ];
    });
  }
  private finish(commit: boolean, quiet = false) {
    const it = this.active;
    if (!it) return;
    if (!commit) {
      const play = flip(this.items);
      arrange(this.saved, it);
      play();
    }
    it.style.translate = "";
    it.removeAttribute("data-dragging");
    delete it.dataset.mode;
    it.querySelector(".k-sortable__handle")?.removeAttribute("aria-pressed");
    this.list!.removeAttribute("data-dragging");
    const changed = this.saved.some((x, i) => this.items[i] !== x);
    this.active = null;
    this.mode = null;
    this.drag = null;
    if (quiet) return;
    if (commit) {
      this.say(msg().sortable.dropped, it);
      if (changed) emit(this, "kashi-change", { value: this.value });
    } else this.live.textContent = msg().sortable.cancelled(this.label(it));
  }
  private moveTo(it: HTMLElement, to: number) {
    const order = this.items.filter((x) => x !== it);
    order.splice(to, 0, it);
    const play = flip(this.items);
    arrange(order, it);
    play();
  }
  private onKey(e: KeyboardEvent) {
    const h = (e.target as Element).closest<HTMLButtonElement>(".k-sortable__handle");
    if (!h || bool(this, "disabled")) return;
    const it = h.parentElement as HTMLElement;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (this.active === it && this.mode === "keyboard") this.finish(true);
      else {
        if (this.active) this.finish(false);
        this.start(it, "keyboard");
        this.say(msg().sortable.grabbed, it);
      }
      return;
    }
    if (this.active !== it || this.mode !== "keyboard") return;
    if (e.key === "Escape") {
      e.preventDefault();
      return this.finish(false);
    }
    const from = this.items.indexOf(it);
    const last = this.items.length - 1;
    const to = e.key === "ArrowUp" || e.key === "ArrowLeft" ? from - 1 : e.key === "ArrowDown" || e.key === "ArrowRight" ? from + 1 : e.key === "Home" ? 0 : e.key === "End" ? last : -2;
    if (to === -2) return;
    e.preventDefault();
    if (to < 0 || to > last || to === from) return;
    this.moveTo(it, to);
    this.say(msg().sortable.moved, it);
  }
  private onDown(e: PointerEvent) {
    const h = (e.target as Element).closest<HTMLButtonElement>(".k-sortable__handle");
    if (!h || bool(this, "disabled") || e.button !== 0) return;
    const it = h.parentElement as HTMLElement;
    h.setPointerCapture?.(e.pointerId);
    this.drag = { grabY: e.clientY - it.getBoundingClientRect().top, pointer: e.pointerId, sy: e.clientY, moved: false };
    this.dragged = false;
    this.start(it, "pointer");
  }
  private onMove(e: PointerEvent) {
    const d = this.drag, it = this.active;
    if (!d || !it || d.pointer !== e.pointerId) return;
    if (!d.moved) {
      if (Math.abs(e.clientY - d.sy) < 4) return;
      d.moved = true;
      closeMoveMenu();
    }
    const base = it.getBoundingClientRect().top - tr(it)[1];
    it.style.translate = `0 ${e.clientY - d.grabY - base}px`;
    const center = e.clientY - d.grabY + it.offsetHeight / 2;
    let to = 0;
    for (const o of this.items) {
      if (o === it) continue;
      const r = o.getBoundingClientRect();
      if (center > r.top - tr(o)[1] + r.height / 2) to++;
    }
    if (to !== this.items.indexOf(it)) this.moveTo(it, to);
  }
}

// ---------- کانبان ----------
const PLUS = icon('<path d="M10 5v10M5 10h10"/>', 1.8);
/**
 * تابلوی کانبان: هر فرزند <section data-column="شناسه" data-title="عنوان"> یک ستون است (data-limit سقف کارت، data-color رنگ نشانگر)
 * و فرزندان آن کارت‌ها (data-id، data-label). کارت‌ها را بین ستون‌ها بکشید یا با کیبورد: فاصله برداشتن، بالا و پایین در ستون،
 * چپ و راست بین ستون‌ها، فاصله رها کردن و Escape لغو. کلیک یا لمس دستگیره منوی «یکی بالاتر، یکی پایین‌تر، انتقال به ستون…» را باز می‌کند. kashi-change با detail.value ({ ستون: [شناسه‌ها] }). addable دکمهٔ افزودن (kashi-add).
 */
export class KashiKanban extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "addable", "add-label", "heading-level"];
  private root: HTMLDivElement | null = null;
  private live!: HTMLElement;
  private active: HTMLElement | null = null;
  private mode: "pointer" | "keyboard" | null = null;
  private saved: Map<HTMLElement, HTMLElement[]> = new Map();
  private drag: { gx: number; gy: number; sx: number; sy: number; started: boolean; pointer: number; card: HTMLElement } | null = null;
  private refocusing = false;
  private dragged = false;
  private key = uid("kashi-kanban");
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.root) this.build();
      this.update();
    });
  }
  disconnectedCallback() {
    this.stopWindow();
  }
  attributeChangedCallback(n?: string) {
    if (!this.root) return;
    if (n === "heading-level") retagHeadings(this, ".k-kanban__title", 3);
    this.update();
  }
  private get cols() {
    return [...this.root!.querySelectorAll<HTMLElement>(":scope > .k-kanban__col")];
  }
  private cards(col: HTMLElement) {
    return [...col.querySelectorAll<HTMLElement>(":scope > .k-kanban__list > .k-kanban__card")];
  }
  /** { شناسهٔ ستون: [شناسهٔ کارت‌ها] } */
  get value(): Record<string, string[]> {
    if (!this.root) return {};
    return Object.fromEntries(this.cols.map((c) => [c.dataset.column!, this.cards(c).map((x) => x.dataset.id!)]));
  }
  set value(v: Record<string, string[]>) {
    afterParse(() => {
      if (!this.root) return;
      const all = new Map(this.cols.flatMap((c) => this.cards(c)).map((x) => [x.dataset.id!, x]));
      for (const c of this.cols) {
        const list = c.querySelector(".k-kanban__list")!;
        for (const id of v?.[c.dataset.column!] ?? []) {
          const card = all.get(id);
          if (card) list.insertBefore(card, list.querySelector(".k-kanban__empty"));
        }
      }
      this.update();
    });
  }
  private label(card: HTMLElement) {
    return card.dataset.label ?? card.querySelector(".k-kanban__label")?.textContent?.trim() ?? card.textContent?.trim() ?? "";
  }
  private colName(col: HTMLElement) {
    return col.dataset.title ?? col.dataset.column ?? "";
  }
  private build() {
    const root = document.createElement("div");
    root.setAttribute("role", "group");
    let n = 0;
    for (const sec of [...this.children].filter((c) => c.hasAttribute("data-column")) as HTMLElement[]) {
      const id = sec.dataset.column!;
      const col = document.createElement("section");
      col.className = "k-kanban__col";
      col.dataset.column = id;
      for (const a of ["title", "limit", "color"]) if (sec.dataset[a] !== undefined) col.dataset[a] = sec.dataset[a];
      const headId = `${this.key}-${id}`;
      col.setAttribute("aria-labelledby", headId);
      col.innerHTML = `<header class="k-kanban__head">${sec.dataset.color ? `<span class="k-kanban__dot" style="background: ${esc(sec.dataset.color)}" aria-hidden="true"></span>` : ""}<${headingTag(this, 3)} class="k-kanban__title" id="${headId}">${esc(sec.dataset.title ?? id)}</${headingTag(this, 3)}><span class="k-kanban__count"></span></header><ul class="k-kanban__list"></ul><span id="${headId}-hint" hidden></span>`;
      const list = col.querySelector(".k-kanban__list")!;
      for (const child of [...sec.children] as HTMLElement[]) {
        const li = document.createElement("li");
        li.className = "k-kanban__card";
        li.dataset.id = child.dataset.id ?? `c${++n}`;
        li.dataset.flip = li.dataset.id;
        if (child.dataset.label) li.dataset.label = child.dataset.label;
        const plain = child.children.length === 0;
        li.innerHTML = `<button type="button" class="k-kanban__handle" aria-describedby="${headId}-hint">${GRIP}</button>`;
        if (plain) li.insertAdjacentHTML("beforeend", `<span class="k-kanban__label">${esc(child.textContent?.trim() ?? "")}</span>`);
        else li.append(child);
        list.append(li);
      }
      root.append(col);
    }
    this.replaceChildren(root);
    this.live = document.createElement("span");
    this.live.className = "k-sr-only";
    this.live.setAttribute("aria-live", "assertive");
    root.append(this.live);
    this.root = root;
    root.addEventListener("keydown", (e) => this.onKey(e));
    root.addEventListener("pointerdown", (e) => this.onDown(e));
    root.addEventListener("click", (e) => {
      const add = (e.target as Element).closest<HTMLElement>(".k-kanban__add");
      if (add) emit(this, "kashi-add", { column: add.closest<HTMLElement>(".k-kanban__col")!.dataset.column });
      const h = (e.target as Element).closest<HTMLElement>(".k-kanban__handle");
      if (!h) return;
      if (this.dragged) {
        this.dragged = false;
        return;
      }
      if (this.mode !== "keyboard") this.openMenu(h.closest<HTMLElement>(".k-kanban__card")!, h);
    });
    root.addEventListener("focusout", () => {
      if (this.mode !== "keyboard") return;
      setTimeout(() => {
        if (this.mode === "keyboard" && !this.refocusing && !root.contains(document.activeElement)) this.finish(false);
      }, 0);
    });
  }
  private update() {
    const M = msg(), K = M.kanban;
    const root = this.root!;
    root.className = "k-kanban";
    root.setAttribute("aria-label", this.getAttribute("label") ?? K.label);
    root.toggleAttribute("data-dragging", !!this.active);
    const target = this.active?.closest(".k-kanban__col");
    for (const col of this.cols) {
      const cards = this.cards(col);
      const limit = col.dataset.limit !== undefined ? Number(col.dataset.limit) : undefined;
      col.toggleAttribute("data-over", limit !== undefined && cards.length > limit);
      col.toggleAttribute("data-target", col === target);
      const count = col.querySelector<HTMLElement>(".k-kanban__count")!;
      count.textContent = `${num(this, cards.length)}${limit !== undefined ? `/${num(this, limit)}` : ""}`;
      count.setAttribute("aria-label", K.count(num(this, cards.length)));
      col.querySelector(`[id$="-hint"]`)!.textContent = K.instructions;
      const list = col.querySelector(".k-kanban__list")!;
      const empty = list.querySelector(".k-kanban__empty");
      if (!cards.length && !empty) list.insertAdjacentHTML("beforeend", `<li class="k-kanban__empty">${esc(K.empty)}</li>`);
      else if (cards.length) empty?.remove();
      for (const c of cards) {
        const h = c.querySelector(".k-kanban__handle")!;
        h.setAttribute("aria-label", `${this.label(c)}${M.common.list}${this.colName(col)}`);
        h.setAttribute("aria-haspopup", "menu");
        if (!h.hasAttribute("aria-expanded")) h.setAttribute("aria-expanded", "false");
      }
      let add = col.querySelector<HTMLButtonElement>(":scope > .k-kanban__add");
      if (bool(this, "addable")) {
        if (!add) {
          col.querySelector(".k-kanban__list")!.insertAdjacentHTML("afterend", `<button type="button" class="k-kanban__add">${PLUS}<span></span></button>`);
          add = col.querySelector<HTMLButtonElement>(":scope > .k-kanban__add")!;
        }
        add.querySelector("span")!.textContent = this.getAttribute("add-label") ?? K.add;
      } else add?.remove();
    }
  }
  private all() {
    return this.cols.flatMap((c) => this.cards(c));
  }
  private start(card: HTMLElement, mode: "pointer" | "keyboard") {
    this.active = card;
    this.mode = mode;
    this.saved = new Map(this.cols.map((c) => [c, this.cards(c)]));
    card.setAttribute("data-dragging", "");
    card.dataset.mode = mode;
    if (mode === "keyboard") card.querySelector(".k-kanban__handle")!.setAttribute("aria-pressed", "true");
    this.update();
  }
  private finish(commit: boolean) {
    const card = this.active;
    if (!card) return;
    const K = msg().kanban;
    if (!commit) {
      const play = flip(this.all());
      for (const [col, cards] of this.saved) {
        const list = col.querySelector(".k-kanban__list")!;
        for (const c of cards) list.append(c);
      }
      play();
    }
    card.style.translate = "";
    card.removeAttribute("data-dragging");
    delete card.dataset.mode;
    card.querySelector(".k-kanban__handle")?.removeAttribute("aria-pressed");
    const changed = [...this.saved].some(([col, cards]) => {
      const now = this.cards(col);
      return now.length !== cards.length || now.some((c, i) => c !== cards[i]);
    });
    this.active = null;
    this.mode = null;
    this.drag = null;
    this.update();
    const col = card.closest<HTMLElement>(".k-kanban__col")!;
    if (commit) {
      this.live.textContent = K.dropped(this.label(card), this.colName(col), num(this, this.cards(col).indexOf(card) + 1));
      if (changed) emit(this, "kashi-change", { value: this.value, id: card.dataset.id, column: col.dataset.column });
    } else this.live.textContent = K.cancelled(this.label(card));
  }
  private openMenu(card: HTMLElement, h: HTMLElement) {
    const K = msg().kanban;
    const go = (col: HTMLElement, index: number) => {
      this.place(card, col, index);
      this.live.textContent = K.dropped(this.label(card), this.colName(col), num(this, this.cards(col).indexOf(card) + 1));
      emit(this, "kashi-change", { value: this.value, id: card.dataset.id, column: col.dataset.column });
    };
    moveMenu(this, h, K.menu(this.label(card)), () => {
      const col = card.closest<HTMLElement>(".k-kanban__col")!;
      const i = this.cards(col).indexOf(card), size = this.cards(col).length;
      return [
        { label: K.up, disabled: i === 0, run: () => go(col, i - 1) },
        { label: K.down, disabled: i === size - 1, run: () => go(col, i + 1) },
        ...this.cols.filter((c) => c !== col).map((c) => ({ label: K.toColumn(this.colName(c)), run: () => go(c, this.cards(c).length) })),
      ];
    });
  }
  /** کارت را به ستون col و جای index می‌برد */
  private place(card: HTMLElement, col: HTMLElement, index: number) {
    const play = flip(this.all());
    const list = col.querySelector(".k-kanban__list")!;
    const others = this.cards(col).filter((c) => c !== card);
    if (card.parentElement === list) {
      others.splice(index, 0, card);
      arrange(others, card);
    } else {
      // جابه‌جایی بین ستون‌ها عنصر را جدا می‌کند؛ فوکوس پس از آن برمی‌گردد
      const hadFocus = card.contains(document.activeElement);
      this.refocusing = hadFocus;
      list.insertBefore(card, others[index] ?? list.querySelector(".k-kanban__empty"));
      if (hadFocus) card.querySelector<HTMLElement>(".k-kanban__handle")!.focus();
      this.refocusing = false;
    }
    this.update();
    play();
  }
  private onKey(e: KeyboardEvent) {
    const h = (e.target as Element).closest<HTMLButtonElement>(".k-kanban__handle");
    if (!h) return;
    const card = h.closest<HTMLElement>(".k-kanban__card")!;
    const K = msg().kanban;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (this.active === card && this.mode === "keyboard") this.finish(true);
      else {
        if (this.active) this.finish(false);
        this.start(card, "keyboard");
        this.live.textContent = K.grabbed(this.label(card), this.colName(card.closest<HTMLElement>(".k-kanban__col")!));
      }
      return;
    }
    if (this.active !== card || this.mode !== "keyboard") return;
    if (e.key === "Escape") {
      e.preventDefault();
      return this.finish(false);
    }
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const cols = this.cols;
    const col = card.closest<HTMLElement>(".k-kanban__col")!;
    const ci = cols.indexOf(col);
    const index = this.cards(col).indexOf(card);
    const rtl = isRtl(this.root);
    const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
    let to: [HTMLElement, number] | null = null;
    if (e.key === "ArrowUp" && index > 0) to = [col, index - 1];
    else if (e.key === "ArrowDown" && index < this.cards(col).length - 1) to = [col, index + 1];
    else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && cols[ci + (e.key === nextKey ? 1 : -1)]) {
      const target = cols[ci + (e.key === nextKey ? 1 : -1)];
      to = [target, Math.min(index, this.cards(target).length)];
    }
    if (!to) return;
    this.place(card, to[0], to[1]);
    this.live.textContent = K.moved(this.label(card), this.colName(to[0]), num(this, to[1] + 1));
  }
  private onDown(e: PointerEvent) {
    if (e.button !== 0 || this.drag) return;
    const t = e.target as Element;
    const card = t.closest<HTMLElement>(".k-kanban__card");
    if (!card || t.closest("a, input, textarea, select, button:not(.k-kanban__handle), [contenteditable]")) return;
    const r = card.getBoundingClientRect();
    this.drag = { gx: e.clientX - r.left, gy: e.clientY - r.top, sx: e.clientX, sy: e.clientY, started: false, pointer: e.pointerId, card };
    this.dragged = false;
    addEventListener("pointermove", this.onWinMove, { passive: false });
    addEventListener("pointerup", this.onWinUp);
    addEventListener("pointercancel", this.onWinCancel);
  }
  private stopWindow() {
    removeEventListener("pointermove", this.onWinMove);
    removeEventListener("pointerup", this.onWinUp);
    removeEventListener("pointercancel", this.onWinCancel);
  }
  private onWinMove = (e: PointerEvent) => {
    const d = this.drag;
    if (!d || e.pointerId !== d.pointer) return;
    if (!d.started) {
      if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 5) return;
      d.started = true;
      closeMoveMenu();
      this.start(d.card, "pointer");
    }
    e.preventDefault();
    const el = d.card;
    const [tx, ty] = tr(el);
    const r = el.getBoundingClientRect();
    el.style.translate = `${e.clientX - d.gx - (r.left - tx)}px ${e.clientY - d.gy - (r.top - ty)}px`;
    const col = this.cols.find((c) => {
      const b = c.getBoundingClientRect();
      return e.clientX >= b.left && e.clientX <= b.right;
    });
    if (!col) return;
    const center = e.clientY - d.gy + el.offsetHeight / 2;
    let index = 0;
    for (const o of this.cards(col)) {
      if (o === el) continue;
      const b = o.getBoundingClientRect();
      if (center > b.top - tr(o)[1] + b.height / 2) index++;
    }
    const cur = el.closest(".k-kanban__col");
    if (cur !== col || this.cards(col).indexOf(el) !== index) {
      this.place(el, col, index);
      // جای تازه دوباره اندازه‌گیری می‌شود تا کارت زیر اشاره‌گر بماند
      el.style.translate = "0 0";
      const nr = el.getBoundingClientRect();
      el.style.translate = `${e.clientX - d.gx - nr.left}px ${e.clientY - d.gy - nr.top}px`;
    }
  };
  private onWinUp = (e: PointerEvent) => this.endPointer(e, false);
  private onWinCancel = (e: PointerEvent) => this.endPointer(e, true);
  private endPointer(e: PointerEvent, cancel: boolean) {
    const d = this.drag;
    if (!d || e.pointerId !== d.pointer) return;
    this.stopWindow();
    this.dragged = d.started;
    if (d.started) this.finish(!cancel);
    else this.drag = null;
  }
}

// ---------- برنامهٔ هفتگی ----------
export interface SchedulerEvent {
  id: string;
  title: string;
  /** شروع و پایان، ISO */
  start: string | Date;
  end: string | Date;
  color?: string;
  description?: string;
}
type Ev = { id: string; title: string; start: Date; end: Date; color?: string; description?: string; raw: SchedulerEvent };
const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a: Date, b: Date) => day0(a).getTime() === day0(b).getTime();
const mins = (d: Date) => d.getHours() * 60 + d.getMinutes();
// بخشی از رویداد که در روز d است، به دقیقه؛ رویدادی که از نیمه‌شب می‌گذرد در هر دو روز دیده می‌شود
const clip = (e: { start: Date; end: Date }, d: Date): [number, number] | null => {
  const next = addDays(d, 1);
  if (e.start >= next || (e.end <= d && !same(e.start, d))) return null;
  return [e.start < d ? 0 : mins(e.start), e.end >= next ? 24 * 60 : mins(e.end)];
};
const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** «2026-11-07» به وقت محلی، نه UTC */
const parseDay = (v: string | null) => toDate(v);

function layout(list: Ev[]) {
  const sorted = [...list].sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
  const out = new Map<string, { col: number; cols: number }>();
  let group: Ev[] = [], cols: number[] = [], groupEnd = 0;
  const flush = () => {
    for (const e of group) out.get(e.id)!.cols = Math.max(1, cols.length);
    group = [];
    cols = [];
  };
  for (const e of sorted) {
    if (group.length && e.start.getTime() >= groupEnd) flush();
    let c = cols.findIndex((end) => end <= e.start.getTime());
    if (c < 0) {
      c = cols.length;
      cols.push(0);
    }
    cols[c] = e.end.getTime();
    out.set(e.id, { col: c, cols: 1 });
    group.push(e);
    groupEnd = Math.max(groupEnd, e.end.getTime());
  }
  flush();
  return out;
}

/**
 * برنامهٔ هفتگی و روزانه با تقویم شمسی و شروع هفته از شنبه: events (JSON یا JavaScript)، date، view (week یا day)،
 * start-hour، end-hour، step و holidays. رویدادهای هم‌پوشان کنار هم و خط «اکنون».
 * خانهٔ خالی با کلیک یا Enter رویداد kashi-slot (detail.start) می‌فرستد و کلید جهت بین خانه‌ها می‌رود؛ کلیک روی رویداد kashi-event.
 */
export class KashiScheduler extends HTMLBase {
  static observedAttributes = ["events", "date", "view", "start-hour", "end-hour", "step", "holidays", "now", "hour-height", "digits", "heading-level"];
  private data: SchedulerEvent[] | null = null;
  private anchor = day0(new Date());
  private mode: "week" | "day" = "week";
  /** مقداری که پیش از ساخته شدن داده شده (Vue و Svelte ویژگی‌ها را پیش از اتصال به صفحه می‌گذارند) */
  private given = { date: false, view: false };
  private focus_: [number, number] = [0, 0];
  private root: HTMLDivElement | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private key = uid("kashi-sched");
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.root) {
        const d = parseDay(this.getAttribute("date"));
        if (d && !this.given.date) this.anchor = day0(d);
        if (!this.given.view) this.mode = this.getAttribute("view") === "day" ? "day" : "week";
        this.build();
      }
      this.render();
      if (!this.hasAttribute("now")) this.timer ??= setInterval(() => !this.hasAttribute("now") && this.render(), 60_000);
    });
  }
  disconnectedCallback() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "events") this.data = null;
    if (n === "date") {
      const d = parseDay(next);
      if (d) this.anchor = day0(d);
    }
    if (n === "view") this.mode = next === "day" ? "day" : "week";
    if (n === "heading-level") retagHeadings(this, ".k-sched__title", 2);
    if (this.root) this.render();
  }
  get events(): SchedulerEvent[] {
    return this.data ? shaped(this.data, []) : jsonAttr<SchedulerEvent[]>(this, "events", []);
  }
  set events(v: SchedulerEvent[]) {
    this.data = toList(v);
    if (this.root) this.render();
  }
  /** روزی که نما دور آن است */
  get date(): Date {
    return this.anchor;
  }
  set date(d: Date) {
    const x = toDate(d);
    if (!x) return;
    this.given.date = true;
    this.anchor = day0(x);
    if (this.root) this.render();
  }
  get view() {
    return this.mode;
  }
  set view(v: "week" | "day") {
    this.given.view = true;
    this.mode = v === "day" ? "day" : "week";
    if (this.root) this.render();
  }

  private setDate(d: Date) {
    this.anchor = day0(d);
    this.render();
    emit(this, "kashi-date-change", { date: isoDay(this.anchor) });
  }
  private setMode(v: "week" | "day") {
    if (v === this.mode) return;
    this.mode = v;
    this.render();
    emit(this, "kashi-view-change", { view: v });
  }

  private build() {
    const root = document.createElement("div");
    root.className = "k-sched";
    root.innerHTML = `<div class="k-sched__bar"><div class="k-sched__nav"><button type="button" class="k-sched__icon" data-act="prev">${icon('<path d="m8 5 5 5-5 5"/>', 1.8)}</button><button type="button" class="k-btn k-btn--secondary k-btn--sm" data-act="today"></button><button type="button" class="k-sched__icon" data-act="next">${icon('<path d="m12 5-5 5 5 5"/>', 1.8)}</button></div><${headingTag(this, 2)} class="k-sched__title" aria-live="polite"></${headingTag(this, 2)}><div class="k-segmented k-segmented--sm k-sched__views" role="radiogroup"><label class="k-segmented__item"><input type="radio" class="k-sr-only" name="${this.key}" value="week"><span></span></label><label class="k-segmented__item"><input type="radio" class="k-sr-only" name="${this.key}" value="day"><span></span></label></div></div><div class="k-sched__scroll" tabindex="-1"></div>`;
    this.replaceChildren(root);
    this.root = root;
    root.querySelector(".k-sched__bar")!.addEventListener("click", (e) => {
      const act = (e.target as Element).closest<HTMLElement>("[data-act]")?.dataset.act;
      if (act === "prev" || act === "next") this.setDate(addDays(this.anchor, (act === "next" ? 1 : -1) * (this.mode === "week" ? 7 : 1)));
      else if (act === "today") this.setDate(new Date());
    });
    root.querySelector(".k-sched__views")!.addEventListener("change", (e) => this.setMode((e.target as HTMLInputElement).value as "week" | "day"));
    const scroll = root.querySelector(".k-sched__scroll")!;
    scroll.addEventListener("click", (e) => {
      const t = e.target as Element;
      const slot = t.closest<HTMLElement>(".k-sched__slot");
      if (slot) return emit(this, "kashi-slot", { start: this.slotDate(slot).toISOString() });
      const ev = t.closest<HTMLElement>(".k-sched__event");
      if (ev) {
        const found = this.list().find((x) => x.id === ev.dataset.id);
        if (found) emit(this, "kashi-event", { event: found.raw });
        return;
      }
      const dn = t.closest<HTMLElement>(".k-sched__daynum");
      if (dn) {
        this.anchor = day0(new Date(Number(dn.dataset.time)));
        this.mode = "day";
        this.render();
        emit(this, "kashi-date-change", { date: isoDay(this.anchor) });
        emit(this, "kashi-view-change", { view: "day" });
      }
    });
    scroll.addEventListener("focusin", (e) => {
      const s = (e.target as Element).closest<HTMLElement>(".k-sched__slot");
      if (s) this.focus_ = s.dataset.slot!.split("-").map(Number) as [number, number];
    });
    scroll.addEventListener("keydown", (e) => this.onKey(e as KeyboardEvent));
  }

  private get days() {
    const start = this.mode === "week" ? addDays(this.anchor, -jalaliWeekday(this.anchor)) : this.anchor;
    return Array.from({ length: this.mode === "week" ? 7 : 1 }, (_, i) => addDays(start, i));
  }
  private get hours() {
    const s = Math.max(0, Math.min(23, numAttr(this, "start-hour", 8)));
    return [s, Math.max(s + 1, Math.min(24, numAttr(this, "end-hour", 20)))] as const;
  }
  private get step() {
    return Math.max(5, numAttr(this, "step", 30));
  }
  private slotDate(slot: HTMLElement) {
    const [d, s] = slot.dataset.slot!.split("-").map(Number);
    const x = this.days[d];
    const m = this.hours[0] * 60 + s * this.step;
    return new Date(x.getFullYear(), x.getMonth(), x.getDate(), Math.floor(m / 60), m % 60);
  }
  private list(): Ev[] {
    return this.events.flatMap((raw) => {
      const start = toDate(raw.start), end = toDate(raw.end);
      return start && end ? [{ ...raw, id: String(raw.id), start, end, raw }] : [];
    });
  }
  private t(m: number) {
    const s = formatTime({ hours: Math.floor(m / 60), minutes: m % 60 });
    return num(this, s);
  }

  private onKey(e: KeyboardEvent) {
    const target = e.target as HTMLElement;
    if (!target.classList.contains("k-sched__slot")) return;
    const rtl = isRtl(this.root);
    const [startH, endH] = this.hours;
    const slots = Math.max(1, Math.round(((endH - startH) * 60) / this.step));
    let [d, s] = this.focus_;
    if (e.key === "ArrowUp") s--;
    else if (e.key === "ArrowDown") s++;
    else if (e.key === "ArrowRight") d += rtl ? -1 : 1;
    else if (e.key === "ArrowLeft") d += rtl ? 1 : -1;
    else if (e.key === "Home") s = 0;
    else if (e.key === "End") s = slots - 1;
    else return;
    e.preventDefault();
    d = Math.max(0, Math.min(this.days.length - 1, d));
    s = Math.max(0, Math.min(slots - 1, s));
    this.focus_ = [d, s];
    for (const el of this.root!.querySelectorAll<HTMLElement>(".k-sched__slot[tabindex='0']")) el.tabIndex = -1;
    const next = this.root!.querySelector<HTMLElement>(`[data-slot="${d}-${s}"]`);
    if (next) {
      next.tabIndex = 0;
      next.focus();
    }
  }

  private render() {
    const M = msg(), S = M.scheduler;
    const locale = lang(), digits = digitsOf(this);
    const { months, weekdays, weekdaysShort } = calendarNames();
    const root = this.root!;
    const mode = this.mode;
    const days = this.days;
    const [startH, endH] = this.hours;
    const step = this.step;
    const slots = Math.max(1, Math.round(((endH - startH) * 60) / step));
    const total = (endH - startH) * 60;
    const now = toDate(this.getAttribute("now")) ?? new Date();
    const holidays = this.getAttribute("holidays") !== "false";
    const n = (v: number) => num(this, v);
    root.dataset.view = mode;
    root.style.setProperty("--k-sched-hour", this.getAttribute("hour-height") ?? "3.5rem");
    // نوار بالا ثابت می‌ماند تا فوکوس دکمه‌ها از دست نرود
    const bar = root.querySelector(".k-sched__bar")!;
    bar.querySelector("[data-act=prev]")!.setAttribute("aria-label", mode === "week" ? S.prevWeek : S.prevDay);
    bar.querySelector("[data-act=next]")!.setAttribute("aria-label", mode === "week" ? S.nextWeek : S.nextDay);
    const today = bar.querySelector<HTMLElement>("[data-act=today]")!;
    today.textContent = M.common.today;
    today.setAttribute("aria-pressed", String(days.some((d) => same(d, now))));
    const views = bar.querySelector(".k-sched__views")!;
    views.setAttribute("aria-label", S.view);
    views.querySelectorAll<HTMLInputElement>("input").forEach((input) => {
      input.checked = input.value === mode;
      input.nextElementSibling!.textContent = input.value === "week" ? S.week : S.day;
    });
    const a = toJalali(days[0]), b = toJalali(days[days.length - 1]);
    const and = locale === "en" ? "–" : " و ";
    bar.querySelector(".k-sched__title")!.textContent = mode === "day"
      ? formatJalali(this.anchor, { style: "full", locale, digits })
      : a.jm === b.jm ? `${months[a.jm - 1]} ${n(a.jy)}`
        : a.jy === b.jy ? `${months[a.jm - 1]}${and}${months[b.jm - 1]} ${n(a.jy)}`
          : `${months[a.jm - 1]} ${n(a.jy)}${and}${months[b.jm - 1]} ${n(b.jy)}`;

    const [fd, fs] = this.focus_;
    const focusD = Math.min(fd, days.length - 1), focusS = Math.min(fs, slots - 1);
    const events = this.list();
    const head = days.map((d) => {
      const holiday = holidays ? getIranHoliday(d, { locale }) : null;
      return `<div class="k-sched__dayhead"${same(d, now) ? " data-today" : ""}${holiday ? ` data-holiday title="${esc(holiday)}"` : ""}><span class="k-sched__weekday">${esc(mode === "week" ? weekdaysShort[jalaliWeekday(d)] : weekdays[jalaliWeekday(d)])}</span><button type="button" class="k-sched__daynum" data-time="${d.getTime()}" aria-label="${esc(formatJalali(d, { style: "full", locale, digits }))}">${n(toJalali(d).jd)}</button></div>`;
    }).join("");
    const times = Array.from({ length: endH - startH }, (_, h) => `<span class="k-sched__time">${this.t((startH + h) * 60)}</span>`).join("");
    const cols = days.map((d, di) => {
      const list = events.filter((e) => { const c = clip(e, d); return !!c && c[1] > startH * 60 && c[0] < endH * 60; });
      const pos = layout(list);
      const isToday = same(d, now);
      const nowMin = mins(now) - startH * 60;
      const slotHtml = Array.from({ length: slots }, (_, s) => `<button type="button" class="k-sched__slot" data-slot="${di}-${s}"${(s * step) % 60 === 0 ? " data-hour" : ""} tabindex="${di === focusD && s === focusS ? 0 : -1}" aria-label="${esc(S.slot(weekdays[jalaliWeekday(d)], this.t(startH * 60 + s * step)))}"></button>`).join("");
      const evHtml = list.map((e) => {
        const p = pos.get(e.id)!;
        const [from, to] = clip(e, d)!;
        const top = Math.max(0, from - startH * 60);
        const end = Math.min(total, to - startH * 60);
        return `<button type="button" class="k-sched__event" data-id="${esc(e.id)}" style="--k-sched-top: ${top / total}; --k-sched-len: ${Math.max(15, end - top) / total}; --k-sched-col: ${p.col}; --k-sched-cols: ${p.cols}; --k-sched-color: ${esc(e.color ?? "var(--k-bg-brand)")}"${end - top < 45 ? " data-short" : ""}><span class="k-sched__event-title" dir="auto">${esc(e.title)}</span><span class="k-sched__event-time"><span class="k-sr-only">${esc(M.common.list)}</span>${this.t(mins(e.start))} – ${this.t(mins(e.end))}</span>${e.description ? `<span class="k-sched__event-desc" dir="auto">${esc(e.description)}</span>` : ""}</button>`;
      }).join("");
      const nowLine = isToday && nowMin >= 0 && nowMin <= total ? `<span class="k-sched__now" style="--k-sched-top: ${nowMin / total}" role="img" aria-label="${esc(`${S.now} ${this.t(mins(now))}`)}"></span>` : "";
      return `<div class="k-sched__col" role="group" aria-label="${esc(formatJalali(d, { style: "full", locale, digits }))}"${isToday ? " data-today" : ""}${holidays && getIranHoliday(d) ? " data-holiday" : ""}>${slotHtml}${evHtml}${nowLine}</div>`;
    }).join("");
    const scroll = root.querySelector<HTMLElement>(".k-sched__scroll")!;
    const keep = scroll.scrollTop;
    const focused = scroll.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.slot : undefined;
    scroll.innerHTML = `<div class="k-sched__grid" style="--k-sched-days: ${days.length}; --k-sched-slots: ${slots}; --k-sched-hours: ${endH - startH}"><div class="k-sched__corner" aria-hidden="true"></div>${head}<div class="k-sched__times" aria-hidden="true">${times}</div><div class="k-sched__body" role="group" aria-label="${esc(S.label)}">${cols}</div></div>`;
    scroll.scrollTop = keep;
    if (focused) scroll.querySelector<HTMLElement>(`[data-slot="${focused}"]`)?.focus();
  }
}

define("kashi-sortable", KashiSortable, "block");
define("kashi-kanban", KashiKanban, "block");
define("kashi-scheduler", KashiScheduler, "block");

