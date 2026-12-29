// فروشگاه و معرفی: کارت کالا، کارت قیمت، نظر مشتری، نوار اعلان و پایین سایت.
import { afterParse, bool, define, emit, esc, headingTag, HTMLBase, msg, num, svg, uid } from "./base.js";
import { cx, icon, jsonAttr, numAttr, reduced, takeSlot, toDate, toList, unslotted } from "./parts.js";
import "./content.js";
import "./controls.js";
import "./display.js";

abstract class Drawn extends HTMLBase {
  connectedCallback() {
    this.redraw();
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (old !== next) this.redraw();
  }
  protected redraw() {
    if (this.isConnected) this.draw();
  }
  protected abstract draw(): void;
}
const money = (el: Element, value: number, size: string) => `<kashi-money value="${value}" size="${size}" words="false"${["unit", "from", "digits"].map((k) => (el.hasAttribute(k) ? ` ${k}="${esc(el.getAttribute(k))}"` : "")).join("")}></kashi-money>`;
const TICK = icon('<path d="m5 10.5 3.2 3L15 7"/>', 2);

// ---------- کارت کالا ----------
/**
 * کارت کالا: heading، href، image، price و old-price (تومان؛ درصد تخفیف خودش حساب می‌شود)، rating، reviews، stock، badge، subtitle و note.
 * addable دکمهٔ «افزودن به سبد» (رویداد kashi-add؛ element.onAdd می‌تواند Promise برگرداند) و favoritable دکمهٔ علاقه‌مندی (kashi-favorite با { favorite }).
 * بدون price «تماس بگیرید» نوشته می‌شود. layout="horizontal" عکس کنار متن.
 */
export class KashiProductCard extends Drawn {
  static observedAttributes = ["heading", "href", "image", "image-alt", "ratio", "price", "old-price", "unit", "from", "rating", "reviews", "badge", "stock", "low-stock", "subtitle", "note", "addable", "add-label", "favoritable", "favorite", "layout", "heading-level", "digits"];
  onAdd: (() => unknown) | null = null;
  private state: "idle" | "adding" | "added" | "failed" = "idle";
  private timer: ReturnType<typeof setTimeout> | undefined;
  disconnectedCallback() {
    clearTimeout(this.timer);
    if (this.state === "added") this.state = "idle";
  }
  protected draw() {
    const { product: M, common } = msg(), a = (k: string) => this.getAttribute(k), H = headingTag(this, 3), title = a("heading") ?? "";
    const price = numAttr(this, "price"), old = numAttr(this, "old-price"), stock = numAttr(this, "stock"), out = stock !== undefined && stock <= 0, rating = numAttr(this, "rating"), reviews = numAttr(this, "reviews", 0), state = this.state;
    const percent = price !== undefined && old && old > price ? Math.min(price > 0 ? 99 : 100, Math.round((1 - price / old) * 100)) : 0, off = percent > 0 ? common.percent(num(this, percent)) : "";
    const score = rating === undefined ? "" : num(this, Math.round(rating * 10) / 10).replace(".", common.decimal), heart = bool(this, "favorite"), add = a("add-label") ?? M.add;
    this.innerHTML = `<article class="${cx("k-product", a("layout") === "horizontal" && "k-product--horizontal")}"${out ? " data-out" : ""}><div class="k-product__media">${a("image") ? `<img src="${esc(a("image"))}" alt="${esc(a("image-alt") ?? "")}" loading="lazy" decoding="async">` : ""}${off || a("badge") ? `<div class="k-product__badges">${off ? `<span class="k-product__off"><span aria-hidden="true">${esc(off)}</span><span class="k-sr-only">${esc(M.off(off))}</span></span>` : ""}${a("badge") ? `<span class="k-product__badge">${esc(a("badge"))}</span>` : ""}</div>` : ""}${bool(this, "favoritable") ? `<button type="button" class="k-product__heart" aria-pressed="${heart}" aria-label="${esc(`${M.favorite}${common.list}${title}`)}">${icon('<path d="M10 16.5S3.2 12.7 3.2 7.9A3.6 3.6 0 0 1 10 6.3a3.6 3.6 0 0 1 6.8 1.6c0 4.8-6.8 8.6-6.8 8.6Z"/>').replace('fill="none"', `fill="${heart ? "currentColor" : "none"}"`)}</button>` : ""}</div><div class="k-product__body"><${H} class="k-product__title">${a("href") ? `<a class="k-product__link" href="${esc(a("href"))}">${esc(title)}</a>` : esc(title)}</${H}>${a("subtitle") ? `<p class="k-product__subtitle">${esc(a("subtitle"))}</p>` : ""}${score ? `<p class="k-product__rating"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17.1l-5.7 3.1 1.2-6.3L2.8 9.5l6.4-.8z"/></svg><span aria-hidden="true">${esc(score)}</span><span class="k-sr-only">${esc(M.rating(score, num(this, 5)))}</span>${reviews ? `<span class="k-product__reviews">${esc(M.reviews(num(this, reviews)))}</span>` : ""}</p>` : ""}<div class="k-product__foot"><div class="k-product__price">${percent ? `<s class="k-product__was"><span class="k-sr-only">${esc(M.was)}: </span>${money(this, old!, "sm")}</s>` : ""}${price === undefined ? `<span class="k-product__ask">${esc(M.ask)}</span>` : `<span class="k-product__now">${percent ? `<span class="k-sr-only">${esc(M.now)}: </span>` : ""}${money(this, price, "md")}</span>`}</div>${out ? `<p class="k-product__stock" data-out>${esc(M.soldOut)}</p>` : stock !== undefined && stock <= numAttr(this, "low-stock", 3) ? `<p class="k-product__stock">${esc(M.low(num(this, stock)))}</p>` : ""}${a("note") ? `<p class="k-product__note">${esc(a("note"))}</p>` : ""}</div>${bool(this, "addable") && !out ? `<button type="button" class="k-btn k-btn--primary k-btn--sm k-btn--block k-product__add"${state === "adding" ? ' aria-busy="true" aria-disabled="true"' : ""}${state === "added" ? " data-copied" : ""} aria-label="${esc(`${add}${common.list}${title}`)}">${state === "added" ? TICK.replace("<svg", '<svg width="18" height="18"') : ""}${esc(state === "added" ? M.added : add)}</button>` : ""}<span class="k-sr-only" role="status"></span>${state === "failed" ? `<p class="k-hint k-hint--error k-product__failed" role="alert">${esc(M.failed)}</p>` : ""}</div></article>`;
    this.querySelector<HTMLElement>(".k-product__media")!.style.aspectRatio = a("ratio") ?? "1 / 1";
    if (state === "added") this.querySelector('[role="status"]')!.textContent = `${title}${common.list}${M.added}`;
    this.querySelector(".k-product__heart")?.addEventListener("click", () => {
      this.toggleAttribute("favorite", !heart);
      this.querySelector<HTMLElement>(".k-product__heart")?.focus({ preventScroll: true });
      emit(this, "kashi-favorite", { favorite: !heart });
    });
    this.querySelector(".k-product__add")?.addEventListener("click", () => void this.put());
  }
  private async put() {
    if (this.state === "adding") return;
    clearTimeout(this.timer);
    const show = (s: KashiProductCard["state"]) => {
      const held = this.contains(document.activeElement) && document.activeElement?.matches(".k-product__add");
      this.state = s;
      this.redraw();
      if (held) this.querySelector<HTMLElement>(".k-product__add")?.focus({ preventScroll: true });
    };
    emit(this, "kashi-add", {});
    try {
      if (this.onAdd) {
        show("adding");
        await this.onAdd();
      }
      show("added");
      this.timer = setTimeout(() => show("idle"), 2500);
    } catch {
      show("failed");
    }
  }
}

// ---------- کارت قیمت ----------
export interface PricingFeature {
  text: string;
  /** false: در این طرح نیست */
  included?: boolean;
}
/**
 * کارت یک طرح اشتراک: heading، description، price (۰ رایگان، بدون price «تماس بگیرید»)، old-price، period و price-note.
 * element.features = ["…", { text, included: false }] یا ویژگی JSON. featured طرح پیشنهادی، current طرح فعلی کاربر؛ دکمه رویداد kashi-select می‌فرستد یا با href پیوند است.
 */
export class KashiPricingCard extends Drawn {
  static observedAttributes = ["heading", "description", "price", "old-price", "period", "price-note", "unit", "from", "features", "featured", "badge", "current", "href", "action-label", "heading-level", "digits"];
  private list: (string | PricingFeature)[] | null = null;
  private key = uid("kashi-pricing");
  get features(): (string | PricingFeature)[] {
    return this.list ?? jsonAttr<(string | PricingFeature)[]>(this, "features", []);
  }
  set features(v: (string | PricingFeature)[]) {
    this.list = toList<string | PricingFeature>(v);
    this.redraw();
  }
  protected draw() {
    const M = msg().pricing, a = (k: string) => this.getAttribute(k), H = headingTag(this, 3), name = a("heading") ?? "", price = numAttr(this, "price"), old = numAttr(this, "old-price"), featured = bool(this, "featured"), current = bool(this, "current");
    const badge = a("badge") ?? (featured ? M.featured : ""), label = current ? M.current : (a("action-label") ?? (price === undefined ? M.ask : M.select)), href = current ? null : a("href");
    const attrs = `class="k-btn k-btn--${featured && !current ? "primary" : "secondary"} k-btn--block" aria-label="${esc(`${label}: ${name}`)}"`;
    const rows = this.features.map((f) => {
      const { text, included = true } = typeof f === "string" ? { text: f } : f;
      return `<li${included ? "" : " data-off"}>${icon(included ? '<path d="m5 10.5 3.2 3L15 7"/>' : '<path d="M6 10h8"/>', 1.9)}<span>${esc(text)}${included ? "" : `<span class="k-sr-only"> (${esc(M.excluded)})</span>`}</span></li>`;
    }).join("");
    this.innerHTML = `<article class="k-pricing"${featured ? " data-featured" : ""} aria-labelledby="${this.key}"><header class="k-pricing__head"><div class="k-pricing__top"><${H} class="k-pricing__name" id="${this.key}">${esc(name)}</${H}>${badge ? `<span class="k-pricing__badge">${esc(badge)}</span>` : ""}</div>${a("description") ? `<p class="k-pricing__description">${esc(a("description"))}</p>` : ""}</header><div class="k-pricing__price">${old && price !== undefined && old > price ? `<s class="k-pricing__was"><span class="k-sr-only">${esc(M.was)}: </span>${money(this, old, "sm")}</s>` : ""}<p class="k-pricing__now">${price ? money(this, price, "xl") : `<strong>${esc(price === undefined ? M.ask : M.free)}</strong>`}${a("period") && price ? `<span class="k-pricing__period">${esc(a("period"))}</span>` : ""}</p>${a("price-note") ? `<p class="k-pricing__note">${esc(a("price-note"))}</p>` : ""}</div>${href ? `<a ${attrs} href="${esc(href)}">${esc(label)}</a>` : `<button type="button" ${attrs}${current ? " disabled" : ""}>${esc(label)}</button>`}${rows ? `<ul class="k-pricing__features" role="list" aria-label="${esc(M.features(name))}">${rows}</ul>` : ""}</article>`;
    this.querySelector("button")?.addEventListener("click", () => emit(this, "kashi-select", { name }));
  }
}

// ---------- نظر مشتری ----------
/** نظر مشتری: متن نظر درون عنصر، name، job (سمت و شرکت)، avatar (avatar="false" بدون آواتار)، rating، href و variant (card، plain، large)؛ slot="logo" نشان شرکت. */
export class KashiTestimonial extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["name", "job", "avatar", "rating", "href", "variant", "digits"];
  private box: HTMLElement | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) {
        const logo = takeSlot(this, "logo"), text = unslotted(this), plain = !text.some((n) => n.nodeType === 1);
        this.box = document.createElement("figure");
        this.box.innerHTML = `${logo.length ? '<div class="k-testimonial__logo"></div>' : ""}<span data-stars></span><blockquote class="k-testimonial__quote" dir="auto">${plain ? "<p></p>" : ""}</blockquote><figcaption class="k-testimonial__person"></figcaption>`;
        this.box.querySelector(".k-testimonial__logo")?.append(...logo);
        this.box.querySelector(plain ? "blockquote p" : "blockquote")!.append(...text);
        this.replaceChildren(this.box);
      }
      this.paint();
    });
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.box && old !== next) this.paint();
  }
  private paint() {
    const a = (k: string) => this.getAttribute(k), box = this.box!, variant = a("variant") ?? "card", name = a("name") ?? "", href = a("href"), rating = numAttr(this, "rating");
    box.className = cx("k-testimonial", variant !== "card" && `k-testimonial--${variant}`);
    const stars = box.querySelector<HTMLElement>("[data-stars]")!;
    stars.hidden = rating === undefined;
    stars.innerHTML = rating === undefined ? "" : `<kashi-rating readonly size="sm" value="${rating}"></kashi-rating>`;
    const quote = box.querySelector("blockquote")!;
    if (href) quote.setAttribute("cite", href); else quote.removeAttribute("cite");
    box.querySelector("figcaption")!.innerHTML = `${a("avatar") === "false" ? "" : `<kashi-avatar aria-hidden="true" color="auto" name="${esc(name)}"${a("avatar") ? ` src="${esc(a("avatar"))}"` : ""}></kashi-avatar>`}<span class="k-testimonial__who">${href ? `<a class="k-testimonial__name" href="${esc(href)}">${esc(name)}</a>` : `<span class="k-testimonial__name">${esc(name)}</span>`}${a("job") ? `<span class="k-testimonial__role">${esc(a("job"))}</span>` : ""}</span>`;
  }
}

// ---------- نوار اعلان ----------
const KEY = "kashi-announcement:";
/**
 * نوار اعلان بالای سایت: هر فرزند یک پیام است و چند پیام یکی‌یکی عوض می‌شوند (interval به ثانیه؛ ۰ فقط با دکمه). slot="action" دکمه یا پیوند.
 * until (ISO) شمارش معکوس دارد و در پایان نوار می‌رود. dismissible="false" بدون دکمهٔ بستن؛ با storage-key بستن در همین مرورگر به یاد می‌ماند. رویداد kashi-close.
 */
export class KashiAnnouncementBar extends HTMLBase {
  static slotted = true;
  static on = ["dismissible"];
  static observedAttributes = ["tone", "interval", "until", "dismissible", "storage-key", "sticky", "label", "digits"];
  private box: HTMLElement | null = null;
  private messages: HTMLElement[] = [];
  private at = 0;
  private playing = true;
  private hold = false;
  private timer: ReturnType<typeof setInterval> | undefined;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) {
        const action = takeSlot(this, "action"), kids = unslotted(this), rows = kids.filter((n) => n.nodeType === 1);
        // چند عنصر یعنی چند پیام؛ متن ساده با پیوند وسطش یک پیام است
        const text = kids.some((n) => n.nodeType === 3 && n.textContent?.trim());
        this.messages = (rows.length && !text ? rows.map((n) => [n]) : [kids]).map((nodes) => {
          const d = document.createElement("div");
          d.className = "k-announce__item";
          d.append(...nodes);
          return d;
        });
        this.playing = !reduced();
        this.box = document.createElement("section");
        this.box.innerHTML = '<div class="k-announce__nav"></div><div class="k-announce__main"><div class="k-announce__text"></div><span class="k-announce__timer"></span></div><span data-end style="display: contents"></span>';
        this.box.querySelector(".k-announce__text")!.append(...this.messages);
        if (action.length) {
          const d = document.createElement("div");
          d.className = "k-announce__action";
          d.append(...action);
          this.box.querySelector(".k-announce__main")!.append(d);
        }
        const inside = () => this.box!.contains(document.activeElement);
        this.box.addEventListener("pointerenter", () => { this.hold = true; });
        this.box.addEventListener("pointerleave", () => { this.hold = inside(); });
        this.box.addEventListener("focusin", () => { this.hold = true; });
        this.box.addEventListener("focusout", (e) => { if (!this.box!.contains(e.relatedTarget as Node)) this.hold = false; });
        this.box.addEventListener("click", (e) => {
          const act = (e.target as Element).closest<HTMLElement>("[data-act]")?.dataset.act, count = this.messages.length;
          if (act === "close") return this.leave(true);
          if (act === "prev" || act === "next") { this.playing = false; this.at = (this.at + (act === "next" ? 1 : -1) + count) % count; }
          else if (act === "play") this.playing = !this.playing;
          else return;
          this.paint();
          this.box!.querySelector<HTMLElement>(`[data-act="${act}"]`)?.focus({ preventScroll: true });
        });
        this.replaceChildren(this.box);
      }
      this.paint();
    });
  }
  disconnectedCallback() {
    clearInterval(this.timer);
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.box || old === next) return;
    // اعلان تازه (کلید تازه) با بسته شدن اعلان قبلی پنهان نمی‌ماند
    if (n === "storage-key" && this.left) this.left = this.hidden = false;
    this.paint();
  }
  private left = false;
  private leave(byUser: boolean) {
    const key = this.getAttribute("storage-key");
    if (byUser && key) try { localStorage.setItem(KEY + key, "1"); } catch { /* حالت خصوصی مرورگر */ }
    clearInterval(this.timer);
    this.left = this.hidden = true;
    if (byUser) emit(this, "kashi-close", {});
  }
  private paint() {
    const M = msg().announcement, a = (k: string) => this.getAttribute(k), box = this.box!, count = this.messages.length, tone = a("tone") ?? "brand", secs = numAttr(this, "interval", 6), until = toDate(a("until")), key = a("storage-key");
    clearInterval(this.timer);
    let closed = false;
    try { closed = !!key && localStorage.getItem(KEY + key) === "1"; } catch { /* حالت خصوصی مرورگر */ }
    if (closed || !count || (until && until.getTime() <= Date.now())) return this.leave(false);
    box.className = cx("k-announce", tone !== "brand" && `k-announce--${tone}`);
    box.setAttribute("aria-label", a("label") ?? M.label);
    const button = (act: string, label: string, d: string, mirror = false) => `<button type="button" class="k-announce__btn${act === "close" ? " k-announce__close" : ""}" data-act="${act}" aria-label="${esc(label)}">${svg(`<path d="${d}"/>`, 1.8, mirror)}</button>`;
    const auto = count > 1 && secs > 0, nav = box.querySelector<HTMLElement>(".k-announce__nav")!;
    nav.hidden = count < 2;
    nav.innerHTML = count < 2 ? "" : `${button("prev", M.previous, "m8 5 5 5-5 5", true)}<span class="k-announce__at" aria-hidden="true">${esc(M.position(num(this, this.at + 1), num(this, count)))}</span>${button("next", M.next, "m12 5-5 5 5 5", true)}${auto ? button("play", this.playing ? M.pause : M.play, this.playing ? "M8 6v8M12 6v8" : "M7.5 5.5v9l7-4.5z") : ""}`;
    const text = box.querySelector<HTMLElement>(".k-announce__text")!;
    if (count > 1 && !this.playing) text.setAttribute("aria-live", "polite"); else text.removeAttribute("aria-live");
    this.messages.forEach((m, i) => { m.hidden = i !== this.at; });
    const left = box.querySelector<HTMLElement>(".k-announce__timer")!, stamp = until?.toISOString() ?? "";
    left.hidden = !until;
    if (left.dataset.to !== stamp) {
      left.dataset.to = stamp;
      left.innerHTML = until ? `<kashi-countdown to="${stamp}" label="${esc(M.left)}"></kashi-countdown>` : "";
      left.firstElementChild?.addEventListener("kashi-complete", (e) => { e.stopPropagation(); this.leave(false); });
    }
    box.querySelector("[data-end]")!.innerHTML = bool(this, "dismissible", true) ? button("close", M.close, "m5 5 10 10M15 5 5 15") : "";
    if (auto && this.playing) this.timer = setInterval(() => {
      if (this.hold || document.hidden) return;
      this.at = (this.at + 1) % count;
      this.messages.forEach((m, i) => { m.hidden = i !== this.at; });
      box.querySelector(".k-announce__at")!.textContent = M.position(num(this, this.at + 1), num(this, count));
    }, Math.max(2, secs) * 1000);
  }
}

// ---------- پایین سایت ----------
export interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}
export interface FooterColumn {
  title: string;
  links: FooterLink[];
}
/**
 * پایین سایت: element.columns = [{ title, links: [{ label, href, external }] }] (یا ویژگی JSON)، description، phone، email، address، copyright و legal (پیوندهای خط آخر، JSON).
 * slot="brand" نشان سایت، slot="social" پیوند شبکه‌ها (هر پیوند aria-label داشته باشد) و slot="trust" نماد اعتماد.
 */
export class KashiSiteFooter extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["columns", "description", "phone", "email", "address", "copyright", "legal", "heading-level", "digits"];
  private cols: FooterColumn[] | null = null;
  private last: FooterLink[] | null = null;
  private box: HTMLElement | null = null;
  private slots: Record<string, Element[]> = {};
  private key = uid("kashi-footer");
  get columns(): FooterColumn[] {
    return this.cols ?? jsonAttr<FooterColumn[]>(this, "columns", []);
  }
  set columns(v: FooterColumn[]) {
    this.cols = toList<FooterColumn>(v);
    if (this.box) this.paint();
  }
  get legal(): FooterLink[] {
    return this.last ?? jsonAttr<FooterLink[]>(this, "legal", []);
  }
  set legal(v: FooterLink[]) {
    this.last = toList<FooterLink>(v);
    if (this.box) this.paint();
  }
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) {
        for (const s of ["brand", "social", "trust"]) this.slots[s] = takeSlot(this, s);
        this.box = document.createElement("footer");
        this.box.className = "k-footer";
        this.box.innerHTML = '<div class="k-footer__main"><div class="k-footer__about"><div class="k-footer__brand"></div><p class="k-footer__description"></p><ul class="k-footer__social" role="list"></ul></div><div data-cols style="display: contents"></div><div class="k-footer__trust"></div></div><div class="k-footer__end"></div>';
        this.box.querySelector(".k-footer__brand")!.append(...this.slots.brand);
        this.box.querySelector(".k-footer__trust")!.append(...this.slots.trust);
        this.box.querySelector(".k-footer__social")!.append(...this.slots.social.map((a) => { const li = document.createElement("li"); li.append(a); return li; }));
        this.replaceChildren(this.box);
      }
      this.paint();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "columns") this.cols = null;
    if (n === "legal") this.last = null;
    if (this.box) this.paint();
  }
  private paint() {
    const { siteFooter: M, link: L } = msg(), a = (k: string) => this.getAttribute(k), box = this.box!, H = headingTag(this, 2), part = (s: string) => box.querySelector<HTMLElement>(`.k-footer__${s}`)!;
    box.setAttribute("aria-label", M.label);
    part("brand").hidden = !this.slots.brand.length;
    part("trust").hidden = !this.slots.trust.length;
    part("social").hidden = !this.slots.social.length;
    part("social").setAttribute("aria-label", M.social);
    part("description").textContent = a("description") ?? "";
    part("description").hidden = !a("description");
    part("about").hidden = !this.slots.brand.length && !this.slots.social.length && !a("description");
    const link = (l: FooterLink) => `<li><a class="k-footer__link" href="${esc(l.href)}"${l.external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${esc(l.label)}${l.external ? `<span class="k-sr-only"> (${esc(L.newTab)})</span>` : ""}</a></li>`;
    const phone = a("phone"), email = a("email"), address = a("address"), copy = a("copyright"), legal = this.legal;
    const contact = phone || email || address ? `<address class="k-footer__column k-footer__contact"><${H} class="k-footer__title">${esc(M.contact)}</${H}><ul role="list">${phone ? `<li><span class="k-sr-only">${esc(M.phone)}: </span><a class="k-footer__link" dir="ltr" href="tel:${esc(phone.replace(/[^\d+]/g, ""))}">${esc(num(this, phone))}</a></li>` : ""}${email ? `<li><span class="k-sr-only">${esc(M.email)}: </span><a class="k-footer__link" dir="ltr" href="mailto:${esc(email)}">${esc(email)}</a></li>` : ""}${address ? `<li class="k-footer__address"><span class="k-sr-only">${esc(M.address)}: </span>${esc(address)}</li>` : ""}</ul></address>` : "";
    box.querySelector("[data-cols]")!.innerHTML = this.columns.map((c, i) => `<nav class="k-footer__column" aria-labelledby="${this.key}-${i}"><${H} class="k-footer__title" id="${this.key}-${i}">${esc(c.title)}</${H}><ul role="list">${toList<FooterLink>(c.links).map(link).join("")}</ul></nav>`).join("") + contact;
    part("end").hidden = !copy && !legal.length;
    part("end").innerHTML = `${copy ? `<p class="k-footer__copyright">${esc(copy)}</p>` : ""}${legal.length ? `<nav aria-label="${esc(M.legal)}"><ul class="k-footer__legal" role="list">${legal.map(link).join("")}</ul></nav>` : ""}`;
  }
}

define("kashi-product-card", KashiProductCard, "block");
define("kashi-pricing-card", KashiPricingCard, "block");
define("kashi-testimonial", KashiTestimonial, "block");
define("kashi-announcement-bar", KashiAnnouncementBar, "block");
define("kashi-site-footer", KashiSiteFooter, "block");
