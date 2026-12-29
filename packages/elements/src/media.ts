// گالری تصاویر با نمایش تمام‌صفحه، و کد QR بدون کتابخانهٔ جانبی.
import { afterParse, bool, define, emit, esc, HTMLBase, msg, num, openerOf, showModal } from "./base.js";
import { closeAnimated, icon, isRtl, jsonAttr, numAttr, shaped, takeSlot, toList } from "./parts.js";
import { encodeQr, type QrLevel } from "./qr.js";

export interface GalleryImage {
  src: string;
  alt: string;
  caption?: string;
  /** تصویر کوچک شبکه؛ بدون آن همان src */
  thumb?: string;
  width?: number;
  height?: number;
}
const svg = (d: string) => icon(`<path d="${d}"/>`, 1.8);
const ZOOM_IN = svg("M8.5 14a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM17 17l-4.2-4.2M6 8.5h5M8.5 6v5");
const ZOOM_OUT = svg("M8.5 14a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11ZM17 17l-4.2-4.2M6 8.5h5");

/**
 * شبکهٔ تصویرهای کوچک که هر کدام در نمایش تمام‌صفحه (Lightbox) باز می‌شود: فلش‌ها (در راست‌به‌چپ، چپ یعنی بعدی)، Home و End،
 * کشیدن انگشت، بزرگ‌نمایی با کلیک و نوار تصویرهای کوچک. تصویرها از فرزندان <img> (data-full تصویر بزرگ، data-caption زیرنویس)
 * یا element.images. columns، aspect، max (بقیه با «+n») و loop.
 */
export class KashiGallery extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["images", "columns", "aspect", "max", "loop", "label", "thumbnails"];
  private data: GalleryImage[] | null = null;
  private grid: HTMLUListElement | null = null;
  private box: HTMLDialogElement | null = null;
  private index = 0;
  private zoom: { x: number; y: number } | null = null;
  private swipe: { x: number; y: number; id: number } | null = null;
  private dx = 0;
  private opener: HTMLElement | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.grid) {
        if (this.data === null && !this.hasAttribute("images")) {
          this.data = [...this.querySelectorAll<HTMLImageElement>(":scope > img")].map((img) => ({
            src: img.dataset.full ?? img.getAttribute("src") ?? "",
            thumb: img.dataset.full ? img.getAttribute("src") ?? undefined : undefined,
            alt: img.alt,
            caption: img.dataset.caption,
            width: img.width || undefined,
            height: img.height || undefined,
          }));
        }
        this.grid = document.createElement("ul");
        this.grid.className = "k-gallery";
        this.replaceChildren(this.grid);
        this.grid.addEventListener("click", (e) => {
          const b = (e.target as Element).closest<HTMLElement>(".k-gallery__item");
          if (b) this.openAt(Number(b.dataset.index), b);
        });
      }
      this.render();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "images") this.data = null;
    if (this.grid) this.render();
  }
  get images(): GalleryImage[] {
    return this.data ? shaped(this.data, []) : jsonAttr<GalleryImage[]>(this, "images", []);
  }
  set images(v: GalleryImage[]) {
    this.data = toList(v);
    if (this.grid) this.render();
  }
  private render() {
    const M = msg(), L = M.lightbox;
    const images = this.images;
    const max = numAttr(this, "max");
    const shown = max && images.length > max ? images.slice(0, max) : images;
    const rest = images.length - shown.length;
    const g = this.grid!;
    g.setAttribute("aria-label", this.getAttribute("label") ?? L.gallery);
    const cols = numAttr(this, "columns");
    if (cols) g.style.setProperty("--k-gallery-cols", String(cols));
    else g.style.removeProperty("--k-gallery-cols");
    g.style.setProperty("--k-gallery-aspect", this.getAttribute("aspect") ?? "1 / 1");
    g.innerHTML = shown.map((img, j) => {
      const more = rest > 0 && j === shown.length - 1;
      return `<li><button type="button" class="k-gallery__item" data-index="${j}" aria-label="${esc(more ? `${L.open(img.alt)} +${num(this, rest)}` : L.open(img.alt))}"><img src="${esc(img.thumb ?? img.src)}" alt="" loading="lazy"${img.width ? ` width="${img.width}"` : ""}${img.height ? ` height="${img.height}"` : ""}>${more ? `<span class="k-gallery__more" aria-hidden="true">+${num(this, rest)}</span>` : ""}</button></li>`;
    }).join("");
  }

  /** باز کردن نمایش تمام‌صفحه روی تصویر index */
  openAt(index: number, opener?: HTMLElement) {
    if (!this.images.length) return;
    this.opener = opener ?? openerOf();
    this.index = Math.max(0, Math.min(index, this.images.length - 1));
    this.zoom = null;
    if (!this.box) this.buildBox();
    this.paintBox(0);
    const d = this.box!;
    d.removeAttribute("data-closing");
    showModal(d);
    d.querySelector<HTMLElement>("[data-act=close]")!.focus();
    emit(this, "kashi-open", { index: this.index });
  }
  close() {
    if (this.box?.open) closeAnimated(this.box);
  }

  private buildBox() {
    const d = document.createElement("dialog");
    d.className = "k-lightbox";
    d.setAttribute("aria-labelledby", "");
    d.innerHTML = `<h2 class="k-sr-only"></h2><div class="k-lightbox__bar"><span class="k-lightbox__counter" aria-live="polite"></span><button type="button" class="k-lightbox__btn" data-act="zoom"></button><button type="button" class="k-lightbox__btn" data-act="close">${svg("M5 5l10 10M15 5 5 15")}</button></div><div class="k-lightbox__stage"><figure class="k-lightbox__figure"><img class="k-lightbox__img" draggable="false" alt=""><figcaption class="k-lightbox__caption" dir="auto"></figcaption></figure><button type="button" class="k-lightbox__nav k-lightbox__nav--prev" data-act="prev">${svg("m8 5 5 5-5 5")}</button><button type="button" class="k-lightbox__nav k-lightbox__nav--next" data-act="next">${svg("m12 5-5 5 5 5")}</button></div><div class="k-lightbox__thumbs"></div>`;
    const title = d.querySelector("h2")!;
    title.id = `${this.tagName.toLowerCase()}-lb-${Math.random().toString(36).slice(2, 8)}`;
    d.setAttribute("aria-labelledby", title.id);
    this.append(d);
    this.box = d;
    d.addEventListener("cancel", (e) => {
      if (e.target !== e.currentTarget) return;
      e.preventDefault();
      if (this.zoom) {
        this.zoom = null;
        this.paintBox(0);
      } else this.close();
    });
    d.addEventListener("close", () => {
      this.opener?.focus?.();
      emit(this, "kashi-close", {});
    });
    d.addEventListener("keydown", (e) => {
      const rtl = isRtl(d);
      const count = this.images.length;
      if (e.key === "ArrowRight") this.go(this.index + (rtl ? -1 : 1));
      else if (e.key === "ArrowLeft") this.go(this.index + (rtl ? 1 : -1));
      else if (e.key === "Home") this.go(0);
      else if (e.key === "End") this.go(count - 1);
      else return;
      e.preventDefault();
    });
    d.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      if (Math.abs(this.dx) > 4) return; // پایان کشیدن است، نه بستن
      if (t === d || t.classList.contains("k-lightbox__stage")) return this.close();
      const act = t.closest<HTMLElement>("[data-act]")?.dataset.act;
      if (act === "close") this.close();
      else if (act === "zoom") {
        this.zoom = this.zoom ? null : { x: 50, y: 50 };
        this.paintBox(0);
      } else if (act === "prev") this.go(this.index - 1);
      else if (act === "next") this.go(this.index + 1);
      const th = t.closest<HTMLElement>("[data-thumb]");
      if (th) this.go(Number(th.dataset.thumb));
    });
    const img = d.querySelector<HTMLImageElement>(".k-lightbox__img")!;
    img.addEventListener("click", (e) => {
      if (Math.abs(this.dx) > 4) return;
      const r = img.getBoundingClientRect();
      this.zoom = this.zoom ? null : { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
      this.paintBox(0);
    });
    img.addEventListener("pointermove", (e) => {
      if (!this.zoom || e.pointerType === "touch") return;
      const r = img.getBoundingClientRect();
      this.zoom = { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
      img.style.transformOrigin = `${this.zoom.x}% ${this.zoom.y}%`;
    });
    const stage = d.querySelector<HTMLElement>(".k-lightbox__stage")!;
    const fig = d.querySelector<HTMLElement>(".k-lightbox__figure")!;
    stage.addEventListener("pointerdown", (e) => {
      if (this.zoom || (e.target as HTMLElement).closest("button")) return;
      this.swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    stage.addEventListener("pointermove", (e) => {
      if (this.swipe?.id !== e.pointerId) return;
      this.dx = e.clientX - this.swipe.x;
      fig.style.translate = `${this.dx}px 0`;
      fig.style.transition = "none";
    });
    const end = (e: PointerEvent) => {
      const s = this.swipe;
      this.swipe = null;
      fig.style.translate = "";
      fig.style.transition = "";
      const dx = this.dx;
      setTimeout(() => (this.dx = 0), 0);
      if (!s || s.id !== e.pointerId) return;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - s.y)) this.go(this.index + ((dx < 0) !== isRtl(d) ? 1 : -1));
    };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
  }

  private go(to: number) {
    const count = this.images.length;
    if (!count) return;
    const next = bool(this, "loop") ? (to + count) % count : Math.max(0, Math.min(count - 1, to));
    if (next === this.index) return;
    const dir = next > this.index ? 1 : -1;
    this.index = next;
    this.zoom = null;
    this.paintBox(dir);
    emit(this, "kashi-change", { index: next });
  }

  private paintBox(dir: number) {
    const L = msg().lightbox;
    const d = this.box!;
    const images = this.images;
    const count = images.length;
    const i = this.index;
    const img = images[i];
    if (!img) return this.close(); // عکس‌ها در حالی که پنجره باز است عوض یا خالی شده‌اند
    const loop = bool(this, "loop");
    d.querySelector("h2")!.textContent = L.label;
    d.querySelector(".k-lightbox__counter")!.textContent = L.counter(num(this, i + 1), num(this, count));
    const zb = d.querySelector<HTMLElement>("[data-act=zoom]")!;
    zb.innerHTML = this.zoom ? ZOOM_OUT : ZOOM_IN;
    zb.setAttribute("aria-label", this.zoom ? L.zoomOut : L.zoomIn);
    zb.setAttribute("aria-pressed", String(!!this.zoom));
    d.querySelector("[data-act=close]")!.setAttribute("aria-label", L.close);
    const fig = d.querySelector<HTMLElement>(".k-lightbox__figure")!;
    const el = fig.querySelector<HTMLImageElement>("img")!;
    if (dir) {
      // تصویر تازه با انیمیشن ورود از همان سمت
      fig.dataset.dir = dir > 0 ? "next" : "prev";
      fig.style.animation = "none";
      void fig.offsetWidth;
      fig.style.animation = "";
    }
    if (el.getAttribute("src") !== img.src) el.src = img.src;
    el.alt = img.alt;
    if (img.width) el.width = img.width;
    else el.removeAttribute("width");
    if (img.height) el.height = img.height;
    else el.removeAttribute("height");
    el.toggleAttribute("data-zoom", !!this.zoom);
    el.style.transformOrigin = this.zoom ? `${this.zoom.x}% ${this.zoom.y}%` : "";
    const cap = fig.querySelector<HTMLElement>("figcaption")!;
    cap.textContent = img.caption ?? "";
    cap.hidden = !img.caption;
    const prev = d.querySelector<HTMLButtonElement>("[data-act=prev]")!, next = d.querySelector<HTMLButtonElement>("[data-act=next]")!;
    prev.hidden = next.hidden = count < 2;
    prev.setAttribute("aria-label", L.prev);
    next.setAttribute("aria-label", L.next);
    prev.disabled = !loop && i === 0;
    next.disabled = !loop && i === count - 1;
    const thumbs = d.querySelector<HTMLElement>(".k-lightbox__thumbs")!;
    const showThumbs = this.getAttribute("thumbnails") !== "false" && count > 1;
    thumbs.hidden = !showThumbs;
    if (showThumbs) {
      if (thumbs.children.length !== count) thumbs.innerHTML = images.map((t, j) => `<button type="button" class="k-lightbox__thumb" data-thumb="${j}" aria-label="${esc(t.alt)}"><img src="${esc(t.thumb ?? t.src)}" alt="" loading="lazy" draggable="false"></button>`).join("");
      thumbs.querySelectorAll<HTMLElement>("[data-thumb]").forEach((b, j) => {
        if (j === i) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
      thumbs.querySelector<HTMLElement>(`[data-thumb="${i}"]`)?.scrollIntoView?.({ block: "nearest", inline: "center" });
    }
    // پیش‌بارگذاری تصویرهای کناری
    for (const j of [i - 1, i + 1]) {
      const s = images[(j + count) % count]?.src;
      if (s && typeof Image === "function") new Image().src = s;
    }
  }
}

// ---------- کد QR ----------
/**
 * کد QR به شکل SVG بدون کتابخانه؛ فارسی هم با UTF-8. value، size (پیکسل)، level (L، M، Q، H)، margin و rounded.
 * عنصر slot="logo" وسط کد می‌نشیند (سطح خطا خودکار H می‌شود). کد همیشه تیره روی روشن است تا دوربین‌ها بخوانندش.
 */
export class KashiQrCode extends HTMLBase {
  static observedAttributes = ["value", "size", "level", "margin", "rounded", "label"];
  private logo: Element | null = null;
  private built = false;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.built) {
        this.built = true;
        this.logo = takeSlot(this, "logo")[0] ?? null;
      }
      this.render();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.built && old !== next) this.render();
  }
  get value() {
    return this.getAttribute("value") ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", String(v ?? ""));
  }
  private render() {
    const M = msg();
    const value = this.value;
    const size = Math.max(1, numAttr(this, "size", 160));
    const margin = Math.max(0, numAttr(this, "margin", 4));
    const rounded = this.getAttribute("rounded") !== "false";
    const lvl = (this.logo ? "H" : ((this.getAttribute("level") ?? "M").toUpperCase() as QrLevel));
    const matrix = encodeQr(value, ["L", "M", "Q", "H"].includes(lvl) ? lvl : "M");
    if (!matrix) {
      this.innerHTML = `<p class="k-hint k-hint--error">${esc(M.qr.tooLong)}</p>`;
      return;
    }
    const n = matrix.length;
    const full = n + margin * 2;
    const inFinder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    const hole = this.logo ? Math.ceil(n * 0.22) | 1 : 0;
    const h0 = (n - hole) / 2;
    const inHole = (x: number, y: number) => hole > 0 && x >= h0 - 0.5 && x < h0 + hole - 0.5 && y >= h0 - 0.5 && y < h0 + hole - 0.5;
    let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (matrix[y][x] && !inFinder(x, y) && !inHole(x, y)) d += `M${x + margin} ${y + margin}h1v1h-1z`;
    const r = rounded ? 1 : 0;
    const finder = (fx: number, fy: number) => {
      const x = fx + margin, y = fy + margin, k = r * 1.6, s = 7 - r * 3.2;
      return `<g><path fill-rule="evenodd" d="M${x + k} ${y}h${s}a${k} ${k} 0 0 1 ${k} ${k}v${s}a${k} ${k} 0 0 1 -${k} ${k}h-${s}a${k} ${k} 0 0 1 -${k} -${k}v-${s}a${k} ${k} 0 0 1 ${k} -${k}zM${x + 1} ${y + 1}v5h5v-5z"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="${r * 0.8}"/></g>`;
    };
    this.innerHTML = `<span class="k-qr" style="inline-size: ${size}px; block-size: ${size}px"><svg viewBox="0 0 ${full} ${full}" width="${size}" height="${size}" role="img" aria-label="${esc(this.getAttribute("label") ?? M.qr.label(value))}"${rounded ? "" : ' shape-rendering="crispEdges"'}><rect width="${full}" height="${full}" class="k-qr__bg" rx="${rounded ? 2 : 0}"/><g class="k-qr__fg"><path d="${d}"/>${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</g></svg></span>`;
    if (this.logo) {
      const l = document.createElement("span");
      l.className = "k-qr__logo";
      l.style.inlineSize = `${(hole / full) * 100 * 0.9}%`;
      l.append(this.logo);
      this.querySelector(".k-qr")!.append(l);
    }
  }
}

define("kashi-gallery", KashiGallery, "block");
define("kashi-qr-code", KashiQrCode);
