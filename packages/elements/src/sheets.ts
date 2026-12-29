// کشوی کناری، برگهٔ پایین، نوار ناوبری بالای سایت و مرکز اعلان‌ها.
import { formatRelative } from "@kashi-ui/persian";
import { afterParse, bool, define, digitsOf, emit, esc, HTMLBase, ICONS, lang, msg, num, uid, keepInView, isModal, showModal, headingTag, openerOf, focusLeft } from "./base.js";
import { closeAnimated, cx, icon, jsonAttr, shaped, takeSlot, toDate, toList, unslotted } from "./parts.js";

/**
 * پایهٔ پنجره‌های روی <dialog> بومی: open، show() و close()، Esc، کلیک روی پس‌زمینه (dismissible)،
 * انیمیشن خروج و برگشت فوکوس به دکمه‌ای که پنجره را باز کرده بود.
 */
abstract class Modal extends HTMLBase {
  static slotted = true;
  static live = true;
  protected dialog: HTMLDialogElement | null = null;
  private opener: Element | null = null;
  protected key = uid("kashi-modal");

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.dialog) this.setup();
      this.decorate();
      this.sync();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.dialog || old === next) return;
    if (n === "open") this.sync();
    else this.decorate();
  }
  get open() {
    return this.hasAttribute("open");
  }
  set open(v: boolean) {
    this.toggleAttribute("open", !!v);
  }
  show() {
    this.open = true;
  }
  close(returnValue?: string) {
    this.open = false;
    if (returnValue !== undefined) this.dataset.returnValue = returnValue;
  }

  /** ساختار داخل <dialog>؛ بدنه و پاورقی */
  protected abstract build(d: HTMLDialogElement, body: Node[], footer: Element[]): void;
  protected abstract decorate(): void;

  private setup() {
    const footer = takeSlot(this, "footer");
    const body = unslotted(this);
    const d = document.createElement("dialog");
    d.setAttribute("aria-labelledby", `${this.key}-title`);
    this.build(d, body, footer);
    this.replaceChildren(d);
    this.dialog = d;
    d.addEventListener("cancel", (e) => {
      // لغو انتخاب فایل داخل پنجره هم رویداد cancel می‌فرستد
      if (e.target !== e.currentTarget) return;
      e.preventDefault();
      this.close();
    });
    d.addEventListener("click", (e) => {
      if (e.target === d && bool(this, "dismissible", true)) this.close();
      const closer = (e.target as Element).closest("[data-kashi-close], .k-dialog__close");
      if (closer && d.contains(closer)) this.close(closer.getAttribute("data-kashi-close") || undefined);
    });
    d.addEventListener("close", () => {
      this.removeAttribute("open");
      d.style.translate = "";
      (this.opener as HTMLElement | null)?.focus?.();
      emit(this, "kashi-close", { returnValue: this.dataset.returnValue ?? "" });
      delete this.dataset.returnValue;
    });
  }

  protected heading(extra = "") {
    return `<div class="k-dialog__heading${extra}"><h2 class="k-dialog__title" id="${this.key}-title"></h2><p class="k-dialog__description" id="${this.key}-desc"></p></div>`;
  }
  protected closeButton() {
    return `<button type="button" class="k-btn k-btn--tertiary k-btn--icon k-btn--sm k-dialog__close">${ICONS.close}</button>`;
  }
  protected texts() {
    const d = this.dialog!;
    d.querySelector(".k-dialog__title")!.textContent = this.getAttribute("heading") ?? "";
    const desc = d.querySelector<HTMLElement>(".k-dialog__description")!;
    const description = this.getAttribute("description");
    desc.textContent = description ?? "";
    desc.hidden = !description;
    if (description) d.setAttribute("aria-describedby", desc.id);
    else d.removeAttribute("aria-describedby");
    d.querySelector(".k-dialog__close")?.setAttribute("aria-label", this.getAttribute("close-label") ?? msg().common.close);
  }
  protected wrap(cls: string, nodes: Node[]) {
    const el = document.createElement("div");
    el.className = cls;
    el.append(...nodes);
    return el;
  }

  protected sync() {
    const d = this.dialog;
    if (!d || !this.isConnected) return;
    if (this.open) {
      d.removeAttribute("data-closing");
      if (!isModal(d)) {
        this.opener = openerOf();
        showModal(d);
        this.opened();
        emit(this, "kashi-open", {});
      }
    } else if (d.open) closeAnimated(d, this.dataset.returnValue);
  }
  protected opened() {}
}

// ---------- کشو ----------
/**
 * کشوی کناری روی <dialog> بومی برای فیلترها، جزئیات یا منوی گوشی: heading، description، side (start یا end)، size و dismissible.
 * محتوای خود عنصر بدنه است و slot="footer" دکمه‌های پایین. دکمه با data-kashi-open="شناسه" بازش می‌کند.
 */
export class KashiDrawer extends Modal {
  static observedAttributes = ["open", "heading", "description", "side", "size", "dismissible", "close-label"];
  protected build(d: HTMLDialogElement, body: Node[], footer: Element[]) {
    d.innerHTML = `<div class="k-dialog__header k-drawer__header">${this.heading()}${this.closeButton()}</div>`;
    d.append(this.wrap("k-dialog__body k-drawer__body", body));
    if (footer.length) d.append(this.wrap("k-dialog__footer k-drawer__footer", footer));
  }
  protected decorate() {
    const d = this.dialog!;
    const side = this.getAttribute("side") === "start" ? "start" : "end";
    const size = this.getAttribute("size") ?? "md";
    d.className = cx("k-dialog k-drawer", `k-dialog--${side}`, size !== "md" && `k-drawer--${size}`, this.dataset.drawerClass);
    d.dataset.placement = side;
    this.texts();
  }
}

// ---------- برگهٔ پایین ----------
const CLOSE_RATIO = 0.3;
const FLING = 0.6;
/**
 * برگهٔ پایین برای گوشی: با دستگیره کشیده می‌شود و روی snap-points (مثل "0.5, 0.9" از ارتفاع صفحه) می‌ایستد؛
 * کشیدن به پایین یا Esc می‌بندد. دستگیره با کیبورد: Enter ایست بعدی، ↑↓ تغییر ارتفاع. hide-title و show-close.
 */
export class KashiBottomSheet extends Modal {
  static observedAttributes = ["open", "heading", "description", "hide-title", "snap-points", "snap", "dismissible", "show-close", "close-label"];
  private current = 0;
  private drag: { y: number; t: number; h: number; dy: number; v: number } | null = null;

  /** ایست فعلی (اندیس snap-points) */
  get snap() {
    return this.current;
  }
  set snap(i: number) {
    this.current = Math.max(0, Math.min(i, this.points.length - 1));
    if (this.dialog) this.paintSnap();
  }
  private get points(): number[] {
    return (this.getAttribute("snap-points") ?? "").split(/[\s,]+/).map(Number).filter((n) => n > 0 && n <= 1);
  }
  protected build(d: HTMLDialogElement, body: Node[], footer: Element[]) {
    d.innerHTML = `<div class="k-sheet__grab"><span class="k-sheet__handle" aria-hidden="true"></span><div class="k-dialog__header k-sheet__header">${this.heading()}</div></div>`;
    d.append(this.wrap("k-dialog__body k-sheet__body", body));
    if (footer.length) d.append(this.wrap("k-dialog__footer k-sheet__footer", footer));
    const grab = d.querySelector<HTMLElement>(".k-sheet__grab")!;
    grab.addEventListener("pointerdown", (e) => this.down(e));
    grab.addEventListener("pointermove", (e) => this.move(e));
    grab.addEventListener("pointerup", () => this.up());
    grab.addEventListener("pointercancel", () => this.up());
    grab.addEventListener("click", (e) => {
      if (!(e.target as Element).closest("button.k-sheet__handle")) return;
      const pts = this.points;
      this.setSnap(this.current === pts.length - 1 ? 0 : this.current + 1);
    });
    grab.addEventListener("keydown", (e) => {
      if (!(e.target as Element).closest("button.k-sheet__handle")) return;
      const pts = this.points;
      if (e.key === "ArrowUp" && this.current < pts.length - 1) {
        e.preventDefault();
        this.setSnap(this.current + 1);
      } else if (e.key === "ArrowDown" && this.current > 0) {
        e.preventDefault();
        this.setSnap(this.current - 1);
      }
    });
  }
  protected decorate() {
    const d = this.dialog!;
    const pts = this.points;
    d.className = cx("k-dialog k-dialog--bottom k-sheet", pts.length > 0 && "k-sheet--snap");
    d.dataset.placement = "bottom";
    const hide = bool(this, "hide-title"), showClose = bool(this, "show-close");
    const header = d.querySelector<HTMLElement>(".k-sheet__header")!;
    header.className = cx("k-dialog__header k-sheet__header", hide && !showClose && "k-sheet__header--hidden");
    header.querySelector(".k-dialog__heading")!.className = cx("k-dialog__heading", hide && "k-sr-only");
    const btn = header.querySelector(".k-dialog__close");
    if (showClose && !btn) header.insertAdjacentHTML("beforeend", this.closeButton());
    else if (!showClose) btn?.remove();
    // با ایست‌ها، دستگیره یک دکمهٔ واقعی است
    const handle = d.querySelector<HTMLElement>(".k-sheet__handle")!;
    if (pts.length && handle.tagName !== "BUTTON") handle.outerHTML = '<button type="button" class="k-sheet__handle"></button>';
    else if (!pts.length && handle.tagName === "BUTTON") handle.outerHTML = '<span class="k-sheet__handle" aria-hidden="true"></span>';
    const snapAttr = this.getAttribute("snap");
    if (snapAttr !== null) this.current = Math.max(0, Math.min(Number(snapAttr) || 0, Math.max(0, pts.length - 1)));
    this.texts();
    this.paintSnap();
  }
  protected opened() {
    const snapAttr = this.getAttribute("snap");
    this.current = snapAttr !== null ? Number(snapAttr) || 0 : 0;
    this.paintSnap();
  }
  private paintSnap() {
    const d = this.dialog!;
    const pts = this.points;
    if (pts.length) d.style.setProperty("--k-sheet-height", `${pts[Math.min(this.current, pts.length - 1)] * 100}dvh`);
    else d.style.removeProperty("--k-sheet-height");
    const handle = d.querySelector<HTMLButtonElement>("button.k-sheet__handle");
    if (handle) {
      const expanded = this.current === pts.length - 1;
      handle.setAttribute("aria-label", expanded ? msg().sheet.collapse : msg().sheet.expand);
      handle.setAttribute("aria-expanded", String(expanded));
    }
  }
  private setSnap(i: number) {
    this.snap = i;
    emit(this, "kashi-snap", { index: this.current });
  }
  private down(e: PointerEvent) {
    if (e.button !== 0 || (e.target as HTMLElement).closest(".k-dialog__close")) return;
    const d = this.dialog!;
    this.drag = { y: e.clientY, t: e.timeStamp, h: d.getBoundingClientRect().height, dy: 0, v: 0 };
    // با capture رویداد click به نوار می‌رسد نه به دستگیره، و زدن دستگیره کاری نمی‌کرد؛ برای دستگیره با اولین حرکت گرفته می‌شود
    if (!(e.target as HTMLElement).closest("button.k-sheet__handle")) (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    d.setAttribute("data-dragging", "");
  }
  private move(e: PointerEvent) {
    const s = this.drag;
    if (!s) return;
    const dy = e.clientY - s.y;
    const bar = e.currentTarget as HTMLElement;
    if (Math.abs(dy) > 3 && !bar.hasPointerCapture?.(e.pointerId)) bar.setPointerCapture?.(e.pointerId);
    s.v = (dy - s.dy) / Math.max(1, e.timeStamp - s.t);
    s.dy = dy;
    s.t = e.timeStamp;
    const pts = this.points;
    const maxUp = pts.length ? pts[pts.length - 1] * innerHeight - s.h : 0;
    const y = dy < 0 ? -Math.min(-dy, Math.max(0, maxUp)) - Math.max(0, -dy - Math.max(0, maxUp)) * 0.15 : dy;
    this.dialog!.style.translate = `0 ${y}px`;
  }
  private up() {
    const s = this.drag;
    const d = this.dialog!;
    this.drag = null;
    if (!s) return;
    d.removeAttribute("data-dragging");
    d.style.translate = "";
    const pts = this.points;
    const target = s.h - s.dy;
    if (bool(this, "dismissible", true) && (s.dy > s.h * CLOSE_RATIO || (s.v > FLING && s.dy > 24))) {
      if (!pts.length || this.current === 0 || s.v > FLING * 1.5 || target < pts[0] * innerHeight * 0.6) {
        d.style.translate = `0 ${Math.max(0, s.dy)}px`;
        this.close();
        return;
      }
    }
    if (!pts.length) return;
    const next = Math.abs(s.v) > FLING
      ? Math.max(0, Math.min(pts.length - 1, this.current + (s.v < 0 ? 1 : -1)))
      : pts.reduce((best, p, i) => (Math.abs(p * innerHeight - target) < Math.abs(pts[best] * innerHeight - target) ? i : best), 0);
    if (next !== this.current) this.setSnap(next);
  }
}

// ---------- نوار ناوبری ----------
const MENU = icon('<path d="M3.75 5.5h12.5M3.75 10h12.5M3.75 14.5h12.5"/>', 1.5);
/**
 * نوار ناوبری بالای سایت: slot="brand" لوگو، فرزندان <a> پیوندها (aria-current="page" صفحهٔ فعلی، data-badge نشان)،
 * slot="actions" دکمه‌ها و slot="menu-footer" پایین منوی گوشی. زیر collapse-below پیوندها به کشوی منو می‌روند.
 */
export class KashiNavbar extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["brand-href", "sticky", "variant", "centered", "floating", "transparent", "collapse-below", "label"];
  private header: HTMLElement | null = null;
  private nav: HTMLElement | null = null;
  private drawer: KashiDrawer | null = null;
  private ro: ResizeObserver | null = null;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.header) this.build();
      this.update();
      addEventListener("scroll", this.onScroll, { passive: true });
      this.onScroll();
      if (this.nav && typeof ResizeObserver !== "undefined" && !this.ro) {
        this.ro = new ResizeObserver(() => this.toCurrent());
        this.ro.observe(this.nav);
      }
    });
  }
  disconnectedCallback() {
    removeEventListener("scroll", this.onScroll);
    this.ro?.disconnect();
    this.ro = null;
  }
  attributeChangedCallback() {
    if (this.header) this.update();
  }
  private onScroll = () => {
    this.header?.toggleAttribute("data-scrolled", bool(this, "sticky", true) && (window.scrollY ?? 0) > 4);
  };

  private build() {
    const brand = takeSlot(this, "brand");
    const actions = takeSlot(this, "actions");
    const footer = takeSlot(this, "menu-footer");
    const links = [...this.children].filter((c): c is HTMLAnchorElement => c.tagName === "A");
    const header = document.createElement("header");
    header.innerHTML = '<div class="k-navbar__inner"><a class="k-navbar__brand"></a><div class="k-navbar__actions"></div></div>';
    const brandEl = header.querySelector<HTMLAnchorElement>(".k-navbar__brand")!;
    brandEl.append(...brand);
    const decorate = (a: HTMLAnchorElement, cls: string) => {
      a.className = cls;
      const badge = a.dataset.badge;
      if (!a.querySelector(":scope > span")) {
        const s = document.createElement("span");
        s.append(...[...a.childNodes].filter((n) => n.nodeName.toLowerCase() !== "svg"));
        a.append(s);
      }
      a.querySelectorAll(":scope > svg").forEach((svg) => {
        const w = document.createElement("span");
        w.className = "k-navbar__icon";
        w.setAttribute("aria-hidden", "true");
        svg.replaceWith(w);
        w.append(svg);
        a.prepend(w);
      });
      if (badge && !a.querySelector(".k-navbar__badge")) a.insertAdjacentHTML("beforeend", `<span class="k-navbar__badge">${esc(badge)}</span>`);
      return a;
    };
    const actionsBox = header.querySelector(".k-navbar__actions")!;
    actionsBox.append(...actions);
    if (links.length) {
      const nav = document.createElement("nav");
      nav.className = "k-navbar__nav";
      nav.innerHTML = '<span class="k-navbar__pill" aria-hidden="true"></span>';
      const mobile = document.createElement("nav");
      mobile.className = "k-navbar__mobile";
      for (const a of links) {
        nav.append(decorate(a, "k-navbar__link"));
        const copy = () => {
          const c = a.cloneNode(true) as HTMLAnchorElement;
          // رونوشت متن آماده دارد؛ x-text و @click در Alpine بیرون از x-for خطا می‌دهند
          for (const n of [c, ...c.querySelectorAll("*")]) for (const { name } of [...n.attributes]) if (/^(x-|@|:)/.test(name)) n.removeAttribute(name);
          return decorate(c, "k-navbar__mobile-link");
        };
        let twin = copy();
        mobile.append(twin);
        // پیوند منوی گوشی رونوشت است؛ متن یا نشانی تازهٔ پیوند اصلی به آن هم می‌رسد
        if (typeof MutationObserver !== "undefined") new MutationObserver(() => { const next = copy(); twin.replaceWith(next); twin = next; }).observe(a, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["href", "aria-current", "data-badge"] });
      }
      brandEl.after(nav);
      this.nav = nav;
      nav.addEventListener("pointerover", (e) => this.place((e.target as Element).closest<HTMLElement>(".k-navbar__link")));
      nav.addEventListener("focusin", (e) => this.place((e.target as Element).closest<HTMLElement>(".k-navbar__link")));
      nav.addEventListener("pointerleave", () => this.toCurrent());
      nav.addEventListener("focusout", () => this.toCurrent());
      actionsBox.insertAdjacentHTML("beforeend", `<button type="button" class="k-btn k-btn--tertiary k-btn--icon k-btn--sm k-navbar__menu" aria-haspopup="dialog" aria-expanded="false">${MENU}</button>`);
      const drawer = document.createElement("kashi-drawer") as KashiDrawer;
      drawer.setAttribute("side", "start");
      drawer.setAttribute("size", "sm");
      drawer.dataset.drawerClass = "k-navbar__drawer";
      drawer.append(mobile);
      if (footer.length) {
        const f = document.createElement("div");
        f.slot = "footer";
        f.style.display = "contents";
        f.append(...footer);
        drawer.append(f);
      }
      const btn = actionsBox.querySelector<HTMLButtonElement>(".k-navbar__menu")!;
      btn.addEventListener("click", () => drawer.show());
      drawer.addEventListener("kashi-open", () => btn.setAttribute("aria-expanded", "true"));
      drawer.addEventListener("kashi-close", () => btn.setAttribute("aria-expanded", "false"));
      mobile.addEventListener("click", (e) => {
        if ((e.target as Element).closest("a")) drawer.close();
      });
      header.append(drawer);
      this.drawer = drawer;
    }
    this.replaceChildren(header);
    this.header = header;
  }

  private place(el: HTMLElement | null) {
    const n = this.nav;
    if (!n) return;
    if (!el) return void n.style.setProperty("--_pill-o", "0");
    n.style.setProperty("--_pill-x", `${el.offsetLeft}px`);
    n.style.setProperty("--_pill-w", `${el.offsetWidth}px`);
    n.style.setProperty("--_pill-o", "1");
  }
  private toCurrent() {
    this.place(this.nav?.querySelector<HTMLElement>('[aria-current="page"]') ?? null);
  }

  private update() {
    const h = this.header!;
    const sticky = bool(this, "sticky", true);
    h.className = cx("k-navbar", sticky && "k-navbar--sticky", this.getAttribute("variant") === "pill" && "k-navbar--pill", bool(this, "centered") && "k-navbar--centered", bool(this, "floating") && "k-navbar--floating", bool(this, "transparent") && "k-navbar--transparent", `k-navbar--collapse-${this.getAttribute("collapse-below") ?? "md"}`);
    h.querySelector(".k-navbar__brand")!.setAttribute("href", this.getAttribute("brand-href") ?? "/");
    const M = msg();
    const label = this.getAttribute("label") ?? M.navbar.label;
    this.nav?.setAttribute("aria-label", label);
    h.querySelector(".k-navbar__mobile")?.setAttribute("aria-label", label);
    h.querySelector(".k-navbar__menu")?.setAttribute("aria-label", M.navbar.menu);
    this.drawer?.setAttribute("heading", M.navbar.menuTitle);
    this.toCurrent();
  }
}

// ---------- اعلان‌ها ----------
export interface NotificationItem {
  id: string;
  title: string;
  body?: string;
  /** زمان ISO */
  time: string;
  read?: boolean;
  tone?: "brand" | "success" | "warning" | "error";
  /** پیوند اعلان */
  href?: string;
  /** نشانی تصویر کوچک (آواتار) سمت شروع */
  image?: string;
}
const BELL = icon('<path d="M5 8a5 5 0 0 1 10 0c0 4 1.5 5.5 1.5 5.5h-13S5 12 5 8ZM8.5 16.5a1.6 1.6 0 0 0 3 0"/>');
const GEAR = icon('<path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM16 10a6 6 0 0 0-.1-1l1.6-1.3-1.5-2.6-2 .7a6 6 0 0 0-1.7-1L12 2.8H9l-.4 2a6 6 0 0 0-1.7 1l-2-.7-1.5 2.6L5 9a6 6 0 0 0 0 2l-1.6 1.3 1.5 2.6 2-.7a6 6 0 0 0 1.7 1l.4 2h3l.4-2a6 6 0 0 0 1.7-1l2 .7 1.5-2.6L15.9 11c.1-.3.1-.7.1-1Z"/>');
const CHECK_ALL = icon('<path d="m2.5 10.5 3 3 6-7M9 13.2l.3.3 6-7"/>');
const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/**
 * فهرست اعلان‌ها با زبانه‌های «همه» و «خوانده‌نشده»، گروه امروز و دیروز و زمان نسبی؛ داده با items (JSON یا JavaScript).
 * کلیک یا دکمهٔ نقطه اعلان را خوانده می‌کند (kashi-read)؛ kashi-select برای اعلان بدون href.
 */
export class KashiNotificationList extends HTMLBase {
  static observedAttributes = ["items", "heading", "view-all-href", "settings", "now", "digits", "heading-level"];
  protected data: NotificationItem[] | null = null;
  private tab: "all" | "unread" = "all";
  protected root: HTMLDivElement | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.root) {
        this.root = document.createElement("div");
        this.root.className = "k-notif";
        this.mount(this.root);
        this.root.addEventListener("click", (e) => this.onClick(e));
      }
      this.render();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "items") this.data = null;
    if (this.root) this.render();
  }
  protected mount(root: HTMLElement) {
    this.replaceChildren(root);
  }
  get items(): NotificationItem[] {
    return this.data ? shaped(this.data, []) : jsonAttr<NotificationItem[]>(this, "items", []);
  }
  set items(v: NotificationItem[]) {
    this.data = toList(v);
    if (this.root) this.render();
  }
  /** تعداد اعلان‌های خوانده‌نشده */
  get unread() {
    return this.items.filter((x) => !x.read).length;
  }
  /** خوانده کردن یک اعلان */
  markRead(id: string) {
    this.data = this.items.map((x) => (x.id === id ? { ...x, read: true } : x));
    emit(this, "kashi-read", { id });
    this.render();
  }
  markAllRead() {
    this.data = this.items.map((x) => ({ ...x, read: true }));
    emit(this, "kashi-read-all", {});
    this.render();
  }

  private onClick(e: Event) {
    const t = e.target as Element;
    const tab = t.closest<HTMLElement>("[data-tab]");
    if (tab) {
      this.tab = tab.dataset.tab as "all" | "unread";
      this.render();
      this.root!.querySelector<HTMLElement>(`[data-tab="${this.tab}"]`)?.focus();
      return;
    }
    if (t.closest("[data-act=all]")) return this.markAllRead();
    if (t.closest("[data-act=settings]")) return emit(this, "kashi-settings", {});
    const dot = t.closest<HTMLElement>(".k-notif__dot");
    if (dot) return this.markRead(dot.closest<HTMLElement>("[data-id]")!.dataset.id!);
    const main = t.closest<HTMLElement>(".k-notif__main");
    if (main) {
      const id = main.closest<HTMLElement>("[data-id]")!.dataset.id!;
      const item = this.items.find((x) => x.id === id);
      if (!item) return;
      emit(this, "kashi-select", { item });
      if (!item.read) this.markRead(id);
    }
  }

  protected render() {
    const M = msg(), N = M.notifications;
    const items = this.items;
    const unread = items.filter((x) => !x.read).length;
    const list = this.tab === "unread" ? items.filter((x) => !x.read) : items;
    const now = toDate(this.getAttribute("now")) ?? new Date();
    const today = day(now);
    // روز تغییر ساعت ۲۳ یا ۲۵ ساعت است؛ «دیروز» از تقویم می‌آید، نه از کم کردن ۲۴ ساعت
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();
    const groups: [string, NotificationItem[]][] = [[N.today, []], [N.yesterday, []], [N.earlier, []]];
    const sorted = [...list].sort((a, b) => (toDate(b.time)?.getTime() ?? 0) - (toDate(a.time)?.getTime() ?? 0));
    for (const it of sorted) {
      const time = toDate(it.time);
      const d = time ? day(time) : 0; // اعلان بی‌زمان ته فهرست، نه در «امروز»
      groups[d >= today ? 0 : d >= yesterday ? 1 : 2][1].push(it);
    }
    // فهرست دوباره ساخته می‌شود؛ فوکوس به همان دکمه (یا همان اعلان) برمی‌گردد
    const active = this.root!.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    const focusKey = active && {
      id: active.closest<HTMLElement>("[data-id]")?.dataset.id,
      tab: active.dataset.tab,
      act: active.dataset.act,
    };
    const viewAll = this.getAttribute("view-all-href");
    const row = (it: NotificationItem) => {
      const t = toDate(it.time);
      const inner = `${it.image ? `<span class="k-notif__media"${it.tone ? ` data-tone="${esc(it.tone)}"` : ""}><img src="${esc(it.image)}" alt=""></span>` : it.tone ? `<span class="k-notif__media" data-tone="${esc(it.tone)}">${BELL}</span>` : ""}<span class="k-notif__text"><span class="k-notif__item-title">${esc(it.title)}</span>${it.read ? "" : `<span class="k-sr-only"> ${esc(N.unreadDot)}</span>`}${it.body ? `<span class="k-notif__body">${esc(it.body)}</span>` : ""}${t ? `<time class="k-notif__time" datetime="${t.toISOString()}">${esc(formatRelative(t, { now, locale: lang(), digits: digitsOf(this) }))}</time>` : ""}</span>`;
      return `<li class="k-notif__item" data-id="${esc(it.id)}"${it.read ? "" : " data-unread"}>${it.href ? `<a class="k-notif__main" href="${esc(it.href)}">${inner}</a>` : `<button type="button" class="k-notif__main">${inner}</button>`}${it.read ? "" : `<button type="button" class="k-notif__dot" aria-label="${esc(N.markRead)}" title="${esc(N.markRead)}"><span aria-hidden="true"></span></button>`}</li>`;
    };
    this.root!.innerHTML = `<div class="k-notif__head"><${headingTag(this, 2)} class="k-notif__title">${esc(this.getAttribute("heading") ?? N.label)}</${headingTag(this, 2)}>${unread > 0 ? `<button type="button" class="k-notif__link" data-act="all">${CHECK_ALL}${esc(N.markAll)}</button>` : ""}${bool(this, "settings") ? `<button type="button" class="k-notif__icon" data-act="settings" aria-label="${esc(N.settings)}">${GEAR}</button>` : ""}</div><div class="k-notif__tabs" role="group">${(["all", "unread"] as const).map((t) => `<button type="button" class="k-notif__tab" data-tab="${t}" aria-pressed="${this.tab === t}">${esc(N[t])}${t === "unread" && unread > 0 ? `<span class="k-notif__count">${num(this, unread)}</span>` : ""}</button>`).join("")}</div>${list.length === 0 ? `<div class="k-notif__empty"><span class="k-notif__empty-icon">${BELL}</span><p>${esc(this.tab === "unread" ? N.emptyUnread : N.empty)}</p></div>` : `<div class="k-notif__scroll" tabindex="-1">${groups.filter(([, g]) => g.length).map(([name, g]) => `<section class="k-notif__group" aria-label="${esc(name)}"><${headingTag(this, 2, 1)} class="k-notif__group-title">${esc(name)}</${headingTag(this, 2, 1)}><ul class="k-notif__list">${g.map(row).join("")}</ul></section>`).join("")}</div>`}${viewAll ? `<a class="k-notif__all" href="${esc(viewAll)}">${esc(N.viewAll)}</a>` : ""}`;
    if (focusKey) {
      const r = this.root!;
      const el = focusKey.tab ? r.querySelector<HTMLElement>(`[data-tab="${focusKey.tab}"]`)
        : focusKey.act ? r.querySelector<HTMLElement>(`[data-act="${focusKey.act}"]`)
          : focusKey.id ? r.querySelector<HTMLElement>(`[data-id="${focusKey.id.replace(/["\\]/g, "\\$&")}"] .k-notif__main`) : null;
      (el ?? r.querySelector<HTMLElement>(".k-notif__tab"))?.focus();
    }
    this.rendered(unread);
  }
  protected rendered(_unread: number) {}
}

/** دکمهٔ زنگ با شمار خوانده‌نشده‌ها که فهرست اعلان‌ها را در پاپ‌اور باز می‌کند؛ همان ویژگی‌های kashi-notification-list به‌اضافهٔ placement */
export class KashiNotificationCenter extends KashiNotificationList {
  static observedAttributes = [...KashiNotificationList.observedAttributes, "placement"];
  private bell!: HTMLButtonElement;
  private panel!: HTMLDivElement;
  private last = -1;
  private key = uid("kashi-notif");
  /** مقداری که پیش از ساخته شدن داده شده (Vue و Svelte ویژگی‌ها را پیش از اتصال به صفحه می‌گذارند) */
  private wantOpen = false;
  protected mount(root: HTMLElement) {
    const anchor = document.createElement("span");
    anchor.className = "k-popover-anchor";
    anchor.innerHTML = `<button type="button" class="k-btn k-btn--tertiary k-btn--icon k-notif__bell" aria-haspopup="dialog" aria-expanded="false" aria-controls="${this.key}">${BELL}</button><div id="${this.key}" role="dialog" tabindex="-1" hidden><div class="k-popover__body"></div></div>`;
    this.bell = anchor.querySelector("button")!;
    this.panel = anchor.querySelector<HTMLDivElement>("[role=dialog]")!;
    this.panel.firstElementChild!.append(root);
    this.replaceChildren(anchor);
    if (this.wantOpen) queueMicrotask(() => this.isConnected && this.show());
    this.bell.addEventListener("click", () => (this.open ? this.close(false) : this.show()));
    this.panel.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        this.close(true);
      }
    });
    this.panel.addEventListener("focusout", (e) => {
      if (focusLeft(this, (e as FocusEvent).relatedTarget)) this.close(false);
    });
  }
  /** پس از setLocale */
  relocale() { this.last = -1; this.connectedCallback(); }
  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.onOutside);
  }
  get open() {
    return !!this.panel && !this.panel.hidden;
  }
  set open(v: boolean) {
    this.wantOpen = !!v;
    if (v) this.show();
    else this.close(false);
  }
  show() {
    if (!this.isConnected || !this.panel || this.open) return;
    this.panel.hidden = false;
    keepInView(this.panel);
    this.bell.setAttribute("aria-expanded", "true");
    (this.panel.querySelector<HTMLElement>(".k-notif__tab") ?? this.panel).focus();
    document.addEventListener("pointerdown", this.onOutside);
    emit(this, "kashi-open", {});
  }
  close(focus = true) {
    if (!this.panel || this.panel.hidden) return;
    this.panel.hidden = true;
    this.bell.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", this.onOutside);
    if (focus) this.bell.focus();
    emit(this, "kashi-close", {});
  }
  private onOutside = (e: PointerEvent) => {
    if (!this.contains(e.target as Node)) this.close(false);
  };
  protected rendered(unread: number) {
    const M = msg(), N = M.notifications;
    const [, align] = (this.getAttribute("placement") ?? "bottom-end").split("-");
    this.panel.className = cx("k-popover", align === "end" && "k-popover--end", "k-notif-pop");
    this.panel.setAttribute("aria-label", N.label);
    this.bell.setAttribute("aria-label", unread ? N.button(num(this, unread)) : N.label);
    const old = this.bell.querySelector(".k-notif__badge");
    // با رسیدن اعلان تازه، شمارنده یک بار تکان می‌خورد (عنصر تازه یعنی انیمیشن تازه)
    if (unread > 0 && (unread !== this.last || !old)) {
      old?.remove();
      this.bell.insertAdjacentHTML("beforeend", `<span class="k-notif__badge" aria-hidden="true">${unread > 99 ? `${num(this, 99)}+` : num(this, unread)}</span>`);
    } else if (!unread) old?.remove();
    this.last = unread;
  }
}

define("kashi-drawer", KashiDrawer);
define("kashi-bottom-sheet", KashiBottomSheet);
define("kashi-navbar", KashiNavbar, "block");
define("kashi-notification-list", KashiNotificationList, "block");
define("kashi-notification-center", KashiNotificationCenter);

// دکمه‌هایی که بدون JavaScript کشو یا برگه را باز می‌کنند: data-kashi-open="شناسه"
if (typeof document !== "undefined") {
  document.addEventListener("click", (e) => {
    const opener = (e.target as Element | null)?.closest?.("[data-kashi-open]");
    if (!opener) return;
    const el = document.getElementById(opener.getAttribute("data-kashi-open")!);
    if (el instanceof KashiDrawer || el instanceof KashiBottomSheet) {
      e.preventDefault();
      el.show();
    }
  });
}

