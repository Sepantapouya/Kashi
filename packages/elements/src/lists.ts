// فهرست‌های بلند: فهرست مجازی برای ده‌ها هزار مورد و بارگذاری پیوسته با رسیدن به پایین.
import { bool, define, emit, esc, HTMLBase, msg, num } from "./base.js";
import { numAttr } from "./parts.js";

/**
 * فهرست مجازی: فقط موردهای دیده‌شده ساخته می‌شوند و ارتفاع هر مورد خودکار اندازه گرفته می‌شود.
 * element.items = [...] و element.renderItem = (item, i) => "HTML" (یا Node)؛ بدون renderItem متن مورد نشان داده می‌شود.
 * ویژگی‌ها: estimate-size (پیش‌فرض ۴۸)، overscan، height، label. رویداد kashi-end-reached نزدیک آخر فهرست. متد scrollToIndex(i).
 */
export class KashiVirtualList extends HTMLBase {
  static observedAttributes = ["estimate-size", "overscan", "height", "label"];
  private list: unknown[] = [];
  private render_: ((item: unknown, index: number) => string | Node) | null = null;
  private sizes = new Map<number, number>();
  private offsets = new Float64Array(1);
  private box: HTMLDivElement | null = null;
  private space: HTMLDivElement | null = null;
  private ro: ResizeObserver | null = null;
  private frame = 0;
  private endFired = -1;

  connectedCallback() {
    if (!this.box) this.build();
    this.update();
  }
  disconnectedCallback() {
    this.ro?.disconnect();
  }
  attributeChangedCallback() {
    if (this.box) { this.applyAttrs(); this.measureAll(); }
  }
  get items(): unknown[] {
    return this.list;
  }
  set items(v: unknown[]) {
    this.list = v ?? [];
    this.sizes.clear();
    this.endFired = -1;
    if (this.box) this.measureAll();
  }
  get renderItem() {
    return this.render_;
  }
  set renderItem(fn: ((item: unknown, index: number) => string | Node) | null) {
    this.render_ = fn;
    if (this.space) { this.space.textContent = ""; this.update(); }
  }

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
      this.ro = new ResizeObserver((entries) => {
        let changed = false;
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (el === this.box) { changed = true; continue; }
          const i = Number(el.dataset.index);
          const h = el.offsetHeight;
          if (Math.abs((this.sizes.get(i) ?? -1) - h) > 0.5) { this.sizes.set(i, h); changed = true; }
        }
        if (changed) { this.computeOffsets(); this.schedule(); }
      });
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
    const est = numAttr(this, "estimate-size", 48);
    const o = new Float64Array(this.list.length + 1);
    for (let i = 0; i < this.list.length; i++) o[i + 1] = o[i] + (this.sizes.get(i) ?? est);
    this.offsets = o;
    if (this.space) this.space.style.blockSize = `${o[this.list.length]}px`;
  }

  private schedule() {
    if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.update(); });
  }

  private find(y: number) {
    let lo = 0, hi = this.list.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (this.offsets[m + 1] <= y) lo = m + 1;
      else hi = m;
    }
    return lo;
  }

  private update() {
    if (!this.box || !this.space) return;
    const top = this.box.scrollTop, vh = this.box.clientHeight || 600, over = numAttr(this, "overscan", 6);
    const first = Math.max(0, this.find(top) - over);
    const last = Math.min(this.list.length, this.find(top + vh) + 1 + over);
    const keep = new Set<number>();
    for (const el of [...this.space.children] as HTMLElement[]) {
      const i = Number(el.dataset.index);
      if (i < first || i >= last) { this.ro?.unobserve(el); el.remove(); }
      else { keep.add(i); el.style.transform = `translateY(${this.offsets[i]}px)`; }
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
      const out = this.render_ ? this.render_(this.list[i], i) : esc(String(this.list[i] ?? ""));
      if (typeof out === "string") el.innerHTML = out;
      else el.append(out);
      this.space.append(el);
      this.ro?.observe(el);
    }
    if (this.list.length && last >= this.list.length - 5 && this.endFired !== this.list.length) {
      this.endFired = this.list.length;
      emit(this, "kashi-end-reached", { count: this.list.length });
    }
  }

  /** اسکرول تا یک مورد */
  scrollToIndex(i: number, align: "start" | "center" | "end" = "start") {
    const b = this.box;
    if (!b) return;
    const k = Math.max(0, Math.min(this.list.length - 1, i));
    const top = this.offsets[k], h = this.offsets[k + 1] - top;
    b.scrollTo({ top: align === "start" ? top : align === "end" ? top - b.clientHeight + h : top - (b.clientHeight - h) / 2 });
  }
}

/**
 * بارگذاری پیوسته: فرزندان همان موردهای فهرست‌اند؛ با رسیدن به پایین رویداد kashi-load-more می‌آید.
 * ویژگی‌ها: has-more، loading، error (متن خطا یا خالی برای پیام پیش‌فرض)، mode="button" (دکمهٔ «نمایش بیشتر»)،
 * root-margin، max-height (خودش اسکرول بخورد)، end-message، label. موردهای تازه را append کنید و loading را بردارید.
 */
export class KashiInfiniteScroll extends HTMLBase {
  static observedAttributes = ["has-more", "loading", "error", "mode", "root-margin", "max-height", "end-message", "label"];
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
        for (const m of list) for (const node of m.addedNodes) if (node !== root) this.items!.append(node);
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
    else { root.removeAttribute("tabindex"); root.removeAttribute("role"); }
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
    this.items!.toggleAttribute("aria-busy", loading);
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
      this.io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) this.more(); }, { root: max ? root : null, rootMargin: this.getAttribute("root-margin") ?? "320px" });
      this.io.observe(this.sentinel!);
    }
  }
}

define("kashi-virtual-list", KashiVirtualList, "block");
define("kashi-infinite-scroll", KashiInfiniteScroll, "block");
