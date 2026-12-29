// فهرست‌های بلند: فهرست مجازی برای ده‌ها هزار مورد و بارگذاری پیوسته با رسیدن به پایین.
import { bool, define, emit, esc, HTMLBase, msg, num } from "./base.js";
import { numAttr } from "./parts.js";
import { applyMeasurements, buildOffsets, canMeasure, indexAt, measureElement, scrollTarget, totalSize, type Measurement } from "./virtual.js";

/**
 * فهرست مجازی: فقط موردهای دیده‌شده ساخته می‌شوند و ارتفاع هر مورد پیش از رنگ‌آمیزی اندازه گرفته می‌شود،
 * پس ردیف بلند (متن چندخطی) هرگز روی ردیف بعدی نمی‌افتد و اسکرول با اندازه‌گیری نمی‌پرد.
 * element.items = [...] و element.renderItem = (item, i) => "HTML" (یا Node)؛ بدون renderItem متن مورد نشان داده می‌شود.
 * ویژگی‌ها: estimate-size (پیش‌فرض ۴۸)، fixed-size (همه هم‌قد؛ اگر محتوایی بلندتر شد خودش اندازه می‌گیرد)، gap، overscan، height، label.
 * رویداد kashi-end-reached نزدیک آخر فهرست. متد scrollToIndex(i).
 */
export class KashiVirtualList extends HTMLBase {
  static observedAttributes = ["estimate-size", "fixed-size", "gap", "overscan", "height", "label"];
  private list: unknown[] = [];
  private seen = 0;
  private render_: ((item: unknown, index: number) => string | Node) | null = null;
  private sizes = new Map<number, number>();
  private offsets: Float64Array = new Float64Array(1);
  private box: HTMLDivElement | null = null;
  private space: HTMLDivElement | null = null;
  private ro: ResizeObserver | null = null;
  private frame = 0;
  private endFired = -1;
  private overflowed = false;
  private pending: { index: number; align: "start" | "center" | "end" } | null = null;

  /** پس از setLocale */
  relocale() { this.measureAll(); }
  connectedCallback() {
    if (!this.box) this.build();
    this.update();
  }
  disconnectedCallback() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
  attributeChangedCallback(name: string) {
    if (name === "fixed-size" || name === "estimate-size") this.overflowed = false;
    if (this.box) { this.applyAttrs(); this.measureAll(); }
  }
  get items(): unknown[] {
    return this.list;
  }
  set items(v: unknown[]) {
    const old = this.list, count = this.seen;
    this.list = Array.isArray(v) ? v : v == null ? [] : Array.from(v as Iterable<unknown>);
    // قد موردهای دست‌نخورده می‌ماند؛ وگرنه با اضافه شدن موردهای تازه به ته فهرست، جای اسکرول می‌پرید
    let same = 0;
    while (same < count && same < this.list.length && old[same] === this.list[same]) same++;
    for (const i of [...this.sizes.keys()]) if (i >= same) this.sizes.delete(i);
    this.seen = this.list.length;
    this.endFired = -1;
    if (!this.box) return;
    if (!same || same !== count || this.list.length === count) { this.measureAll(); return; }
    // فقط به ته اضافه شده: ردیف‌های ساخته‌شده و فوکوس داخلشان دست نمی‌خورند
    this.computeOffsets();
    this.applyAttrs();
    for (const el of this.space!.children) el.setAttribute("aria-setsize", String(this.list.length));
    this.update();
  }
  get renderItem() {
    return this.render_;
  }
  set renderItem(fn: ((item: unknown, index: number) => string | Node) | null) {
    this.render_ = typeof fn === "function" ? fn : null;
    this.sizes.clear();
    if (this.space) { this.space.textContent = ""; this.computeOffsets(); this.update(); }
  }

  private get estimate() { return numAttr(this, "estimate-size", 48); }
  private get gap() { return numAttr(this, "gap", 0); }
  private get fixed() { return this.hasAttribute("fixed-size") && this.getAttribute("fixed-size") !== "false" && !this.overflowed; }

  private build() {
    this.box = document.createElement("div");
    this.box.className = "k-vlist";
    this.box.tabIndex = 0;
    this.box.setAttribute("role", "list");
    this.space = document.createElement("div");
    this.space.className = "k-vlist__space";
    this.box.append(this.space);
    this.replaceChildren(this.box);
    this.box.addEventListener("scroll", () => this.schedule(), { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      // همان فریم: اندازه‌گیری و چیدن دوباره پیش از رنگ‌آمیزی
      this.ro = new ResizeObserver(() => this.update());
      this.ro.observe(this.box);
    }
    this.applyAttrs();
    this.computeOffsets();
  }

  private applyAttrs() {
    const h = this.getAttribute("height");
    this.box!.style.blockSize = h ?? "";
    this.box!.setAttribute("aria-label", this.getAttribute("label") ?? msg().virtualList.label(num(this, this.list.length)));
  }

  private measureAll() {
    this.computeOffsets();
    this.space!.textContent = "";
    this.applyAttrs();
    this.update();
  }

  private computeOffsets() {
    const est = this.estimate;
    this.offsets = buildOffsets(this.list.length, this.fixed ? () => est : (i) => this.sizes.get(i), est, this.gap);
    if (this.space) this.space.style.blockSize = `${totalSize(this.offsets, this.gap)}px`;
  }

  /** موردی که نقطهٔ y رویش است */
  private find(y: number) {
    return indexAt(this.offsets, y);
  }

  private schedule() {
    if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.update(); });
  }

  /** ردیف‌های ساخته‌شده را اندازه می‌گیرد؛ true یعنی جاها عوض شد */
  private measure(): boolean {
    const box = this.box!;
    if (!canMeasure(box)) return false;
    const rows = this.space!.children as HTMLCollectionOf<HTMLElement>;
    if (this.fixed) {
      for (const row of rows) {
        if (row.scrollHeight > this.estimate + 1) { this.overflowed = true; this.computeOffsets(); return true; }
      }
      return false;
    }
    const list: Measurement<number>[] = [];
    for (const row of rows) { const i = Number(row.dataset.index); list.push({ key: i, index: i, size: measureElement(row) }); }
    const { changed, scrollDelta } = applyMeasurements(this.sizes, list, this.offsets, box.scrollTop, this.estimate);
    if (!changed) { this.pending = null; return false; }
    this.computeOffsets();
    if (this.pending) this.goTo(this.pending);
    else if (scrollDelta) box.scrollTop += scrollDelta;
    return true;
  }

  private place() {
    const top = this.box!.scrollTop, vh = this.box!.clientHeight || 600;
    const over = Math.max(0, Math.floor(numAttr(this, "overscan", 6)) || 0);
    const { first, last } = this.list.length ? { first: Math.max(0, this.find(top) - over), last: Math.min(this.list.length, this.find(top + vh) + 1 + over) } : { first: 0, last: 0 };
    const fixed = this.fixed, est = this.estimate;
    const keep = new Set<number>();
    for (const el of [...this.space!.children] as HTMLElement[]) {
      const i = Number(el.dataset.index);
      if (i < first || i >= last) { this.ro?.unobserve(el); el.remove(); continue; }
      keep.add(i);
      el.style.transform = `translateY(${this.offsets[i]}px)`;
      el.style.blockSize = fixed ? `${est}px` : "";
    }
    for (let i = first; i < last; i++) {
      if (keep.has(i)) continue;
      const el = document.createElement("div");
      el.className = "k-vlist__item";
      el.setAttribute("role", "listitem");
      el.dataset.index = String(i);
      el.setAttribute("aria-posinset", String(i + 1));
      el.setAttribute("aria-setsize", String(this.list.length));
      el.style.transform = `translateY(${this.offsets[i]}px)`;
      if (fixed) el.style.blockSize = `${est}px`;
      const out = this.render_ ? this.render_(this.list[i], i) : esc(String(this.list[i] ?? ""));
      if (typeof out === "string") el.innerHTML = out;
      else if (out instanceof Node) el.append(out);
      this.space!.append(el);
      this.ro?.observe(el);
    }
    return last;
  }

  private update() {
    if (!this.box || !this.space) return;
    let last = this.place();
    // اندازه‌گیری هم‌زمان پیش از رنگ‌آمیزی؛ چند دور چون ردیف‌های تازه ممکن است بازه را عوض کنند
    for (let round = 0; round < 4 && this.measure(); round++) last = this.place();
    if (this.list.length && last >= this.list.length - 5 && this.endFired !== this.list.length) {
      this.endFired = this.list.length;
      emit(this, "kashi-end-reached", { count: this.list.length });
    }
  }

  private goTo(p: { index: number; align: "start" | "center" | "end" }) {
    const b = this.box!;
    const top = scrollTarget(this.offsets, p.index, p.align, b.clientHeight, this.gap);
    if (top !== null) b.scrollTop = top;
  }

  /** اسکرول تا یک مورد */
  scrollToIndex(i: number, align: "start" | "center" | "end" = "start") {
    if (!this.box || !this.list.length || !Number.isFinite(i)) return;
    this.pending = { index: i, align };
    this.goTo(this.pending);
    this.update();
  }
}

/** عدد تنها یعنی پیکسل؛ واحدهایی که IntersectionObserver نمی‌فهمد (rem) خطا می‌داد و فهرست دیگر بارگذاری نمی‌کرد */
const margin = (v: string | null) => {
  const parts = (v ?? "").trim().split(/\s+/).map((p) => (/^-?[\d.]+$/.test(p) ? `${p}px` : p));
  return parts.length <= 4 && parts.every((p) => /^-?\d*\.?\d+(px|%)$/.test(p)) ? parts.join(" ") : "320px";
};

/**
 * بارگذاری پیوسته: فرزندان همان موردهای فهرست‌اند؛ با رسیدن به پایین رویداد kashi-load-more می‌آید.
 * ویژگی‌ها: has-more، loading، error (متن خطا یا خالی برای پیام پیش‌فرض)، mode="button" (دکمهٔ «نمایش بیشتر»)،
 * root-margin، max-height (خودش اسکرول بخورد)، end-message، label. موردهای تازه را append کنید و loading را بردارید.
 */
export class KashiInfiniteScroll extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["has-more", "loading", "error", "mode", "root-margin", "max-height", "end-message", "label", "role-items"];
  private items: HTMLDivElement | null = null;
  private footer: HTMLDivElement | null = null;
  private sentinel: HTMLDivElement | null = null;
  private liveEl: HTMLSpanElement | null = null;
  private io: IntersectionObserver | null = null;
  private count = 0;

  connectedCallback() {
    if (!this.items) this.build();
    this.paint();
  }
  disconnectedCallback() {
    this.io?.disconnect();
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.items || old === next) return;
    if (n === "loading" && old !== null && next === null) this.announce();
    this.paint();
  }

  private build() {
    const children = [...this.childNodes];
    this.items = document.createElement("div");
    this.items.className = "k-infinite__items";
    this.items.append(...children);
    this.footer = document.createElement("div");
    this.footer.style.display = "contents";
    this.sentinel = document.createElement("div");
    this.sentinel.className = "k-infinite__sentinel";
    this.sentinel.setAttribute("aria-hidden", "true");
    this.liveEl = document.createElement("span");
    this.liveEl.className = "k-sr-only";
    this.liveEl.setAttribute("aria-live", "polite");
    const root = document.createElement("div");
    root.className = "k-infinite";
    root.append(this.items, this.footer, this.sentinel, this.liveEl);
    this.replaceChildren(root);
    // موردهای تازه‌ای که بعداً به خود عنصر اضافه می‌شوند به فهرست بروند
    if (typeof MutationObserver !== "undefined") {
      new MutationObserver((list) => {
        for (const m of list) for (const node of m.addedNodes) if (node !== root && node.parentNode === this && !node.contains(this.items)) this.items!.append(node);
      }).observe(this, { childList: true });
    }
    this.count = this.items.children.length;
  }

  /** فهرستی که موردهای تازه باید به آن اضافه شوند */
  get list(): HTMLElement {
    if (!this.items) this.build();
    return this.items!;
  }

  private announce() {
    // موردهایی که همین لحظه به خود عنصر اضافه شده‌اند هنوز به فهرست نرفته‌اند
    const root = this.firstElementChild;
    for (const node of [...this.childNodes]) if (node !== root && node !== this.items) this.items!.append(node);
    const now = this.items!.children.length;
    if (now > this.count && this.count > 0) this.liveEl!.textContent = msg().infinite.loaded(num(this, now - this.count));
    this.count = now;
  }

  private more() {
    emit(this, "kashi-load-more", { count: this.items!.children.length });
  }

  private paint() {
    const L = msg().infinite;
    const root = this.firstElementChild as HTMLElement;
    const max = this.getAttribute("max-height");
    root.classList.toggle("k-infinite--scroll", !!max);
    root.style.maxBlockSize = max ?? "";
    if (max) { root.tabIndex = 0; root.setAttribute("role", "region"); root.setAttribute("aria-label", this.getAttribute("label") ?? ""); }
    else { root.removeAttribute("tabindex"); root.removeAttribute("role"); root.removeAttribute("aria-label"); }
    // feed فقط وقتی همهٔ موردها <article>اند (نقش feed فرزند article می‌خواهد)
    const kids = [...this.items!.children];
    const role = this.getAttribute("role-items") ?? (kids.length && kids.every((k) => k.tagName === "ARTICLE") ? "feed" : null);
    if (role) this.items!.setAttribute("role", role);
    else this.items!.removeAttribute("role");
    if (this.getAttribute("label") && role) this.items!.setAttribute("aria-label", this.getAttribute("label")!);
    else this.items!.removeAttribute("aria-label");
    const hasMore = bool(this, "has-more");
    const loading = this.hasAttribute("loading");
    const error = this.hasAttribute("error");
    if (loading) this.items!.setAttribute("aria-busy", "true");
    else this.items!.removeAttribute("aria-busy");
    const button = this.getAttribute("mode") === "button";
    let html = "";
    if (loading) html += `<div class="k-infinite__loader" aria-hidden="true">${"<span class=\"k-skeleton k-infinite__sk\"></span>".repeat(3)}</div><span class="k-sr-only" role="status">${esc(L.loading)}</span>`;
    else if (error) html += `<div class="k-infinite__error" role="alert"><span>${esc(this.getAttribute("error") || L.error)}</span><button type="button" class="k-btn k-btn--secondary k-btn--sm" data-retry>${esc(L.retry)}</button></div>`;
    else if (hasMore && button) html += `<div class="k-infinite__more"><button type="button" class="k-btn k-btn--secondary" data-more>${esc(L.loadMore)}</button></div>`;
    else if (!hasMore && this.getAttribute("end-message") !== "") html += `<p class="k-infinite__end">${esc(this.getAttribute("end-message") ?? L.end)}</p>`;
    this.footer!.innerHTML = html;
    this.footer!.querySelector("[data-retry]")?.addEventListener("click", () => this.more());
    this.footer!.querySelector("[data-more]")?.addEventListener("click", () => this.more());
    this.io?.disconnect();
    this.io = null;
    if (!button && hasMore && !loading && !error && typeof IntersectionObserver !== "undefined") {
      this.io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) this.more(); }, { root: max ? root : null, rootMargin: margin(this.getAttribute("root-margin")) });
      this.io.observe(this.sentinel!);
    }
  }
}

define("kashi-virtual-list", KashiVirtualList, "block");
define("kashi-infinite-scroll", KashiInfiniteScroll, "block");
