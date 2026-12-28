// رابط دستیار هوش مصنوعی: مراحل فکر کردن، منابع، شمارهٔ منبع، اجرای ابزار، کارت تأیید و بازخورد پیام.
import { safeUrl, siteName } from "@kashi-ui/persian";
import { afterParse, bool, define, emit, esc, headingTag, HTMLBase, msg, num, uid } from "./base.js";
import { cx, hasContent, icon, jsonAttr, numAttr, shamse, toList } from "./parts.js";
import "./overlay.js";

const CHEVRON = (cls: string) => icon('<path d="m6 8 4 4 4-4"/>').replace("<svg", `<svg class="${cls}"`);
/** نشانهٔ وضعیت، همان StepMark در React */
const mark = (status: string) => `<span class="k-step-mark" data-status="${esc(status)}" aria-hidden="true">${status === "done" || status === "error" ? icon(status === "done" ? '<path d="m5 10.5 3.2 3L15 7"/>' : '<path d="m6 6 8 8M14 6l-8 8"/>', 2.2) : ""}</span>`;
const blank = 'rel="noopener noreferrer nofollow"';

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

// ---------- مراحل فکر کردن ----------
export interface ReasoningStep {
  id?: string;
  title: string;
  detail?: string;
  /** @default "done" */
  status?: "pending" | "running" | "done" | "error";
}
/**
 * مراحل فکر کردن دستیار: element.steps = [{ title, detail, status }] یا ویژگی steps به شکل JSON. با thinking باز می‌ماند و پس از پایان خودش جمع می‌شود
 * (مگر کاربر بازش کرده باشد)؛ seconds زمان فکر کردن. متن آزاد درون عنصر پیش از مراحل می‌آید. رویداد kashi-toggle با { open }.
 */
export class KashiReasoning extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["steps", "thinking", "seconds", "heading", "open", "variant"];
  private list: ReasoningStep[] | null = null;
  private chosen: boolean | null = null;
  private box: HTMLDivElement | null = null;
  private free: HTMLDivElement | null = null;
  private was = false;
  private key = uid("kashi-reasoning");

  get steps(): ReasoningStep[] {
    return this.list ?? jsonAttr<ReasoningStep[]>(this, "steps", []);
  }
  set steps(v: ReasoningStep[]) {
    this.list = toList<ReasoningStep>(v);
    if (this.box) this.paint();
  }
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) {
        const text = [...this.childNodes];
        this.box = document.createElement("div");
        this.box.className = "k-reasoning";
        this.box.innerHTML = `<button type="button" class="k-reasoning__toggle">${shamse("k-reasoning__icon")}<span class="k-reasoning__title"></span>${CHEVRON("k-reasoning__chevron")}</button><div class="k-reasoning__body" id="${this.key}"><ol class="k-reasoning__steps" role="list"></ol></div><span class="k-sr-only" role="status"></span>`;
        if (hasContent(text)) {
          this.free = document.createElement("div");
          this.free.className = "k-reasoning__text";
          this.free.dir = "auto";
          this.free.append(...text);
          this.box.querySelector(".k-reasoning__body")!.prepend(this.free);
        }
        this.replaceChildren(this.box);
        this.was = bool(this, "thinking");
        this.box.querySelector("button")!.addEventListener("click", () => {
          const next = !this.shown;
          this.chosen = next;
          if (this.hasAttribute("open")) this.setAttribute("open", String(next));
          this.paint();
          emit(this, "kashi-toggle", { open: next });
        });
      }
      this.paint();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "steps") this.list = null;
    if (this.box) this.paint();
  }
  private get shown() {
    return this.hasAttribute("open") ? bool(this, "open") : (this.chosen ?? bool(this, "thinking"));
  }
  private paint() {
    const M = msg().reasoning, box = this.box!, thinking = bool(this, "thinking"), steps = this.steps, f = (v: number) => num(this, v);
    const total = Math.round(numAttr(this, "seconds", 0)), time = total > 0 ? M.time(total >= 60 ? f(Math.floor(total / 60)) : "", total % 60 ? f(total % 60) : "") : "";
    const has = steps.length > 0 || !!this.free, open = has && this.shown;
    box.toggleAttribute("data-thinking", thinking);
    box.dataset.variant = this.getAttribute("variant") === "card" ? "card" : "plain";
    box.querySelector(".k-reasoning__title")!.textContent = this.getAttribute("heading") ?? (thinking ? M.thinking : time ? M.thought(time) : M.label);
    const button = box.querySelector("button")!;
    button.disabled = !has;
    if (has) button.setAttribute("aria-expanded", String(open)); else button.removeAttribute("aria-expanded");
    if (open) button.setAttribute("aria-controls", this.key); else button.removeAttribute("aria-controls");
    box.querySelector(".k-reasoning__chevron")!.toggleAttribute("hidden", !has);
    box.querySelector<HTMLElement>(".k-reasoning__body")!.hidden = !open;
    const ol = box.querySelector<HTMLElement>(".k-reasoning__steps")!;
    ol.hidden = !steps.length;
    ol.setAttribute("aria-label", M.label);
    ol.innerHTML = steps.map((s) => {
      const status = s.status ?? "done";
      return `<li class="k-reasoning__step" data-status="${esc(status)}">${mark(status)}<div class="k-reasoning__main"><span class="k-reasoning__name">${esc(s.title)}</span>${status !== "done" ? `<span class="k-sr-only"> (${esc(M[status])})</span>` : ""}${s.detail ? `<div class="k-reasoning__detail">${esc(s.detail)}</div>` : ""}</div></li>`;
    }).join("");
    if (this.was !== thinking) box.querySelector('[role="status"]')!.textContent = thinking ? M.thinking : M.ready;
    this.was = thinking;
  }
}

// ---------- منابع ----------
export interface SourceItem {
  id?: string;
  title: string;
  url?: string;
  snippet?: string;
  site?: string;
  meta?: string;
}
/** منابع پاسخ: element.items = [{ title, url, snippet, site, meta }] یا ویژگی items به شکل JSON؛ max، layout (cards یا list)، label و id-prefix. نشانی ناامن پیوند نمی‌شود. */
export class KashiSources extends Drawn {
  static observedAttributes = ["items", "max", "layout", "label", "id-prefix", "digits"];
  private list: SourceItem[] | null = null;
  private all = false;
  private key = uid("kashi-sources");
  get items(): SourceItem[] {
    return this.list ?? jsonAttr<SourceItem[]>(this, "items", []);
  }
  set items(v: SourceItem[]) {
    this.list = toList<SourceItem>(v);
    this.redraw();
  }
  protected draw() {
    const M = msg().sources, items = this.items, max = Math.max(1, numAttr(this, "max", 4)), given = this.getAttribute("layout"), layout = given === "list" || given === "chips" ? given : "cards", prefix = this.getAttribute("id-prefix");
    if (!items.length) { this.innerHTML = ""; return; }
    const cut = items.length > max + 1, shown = cut && !this.all ? items.slice(0, max) : items;
    const rows = shown.map((s, i) => {
      const href = safeUrl(s.url), site = s.site ?? siteName(s.url);
      const body = `<span class="k-sources__head"><span class="k-sources__n">${esc(num(this, i + 1))}</span>${site ? `<bdi class="k-sources__site">${esc(site)}</bdi>` : ""}${s.meta ? `<span class="k-sources__meta">${esc(s.meta)}</span>` : ""}</span><span class="k-sources__title" dir="auto">${esc(s.title)}</span>`;
      return `<li class="k-sources__item"${prefix ? ` id="${esc(prefix)}-${i + 1}" tabindex="-1"` : ""}>${href ? `<a class="k-sources__link" href="${esc(href)}"${/^https?:/i.test(href) ? ' target="_blank"' : ""} ${blank}>${body}</a>` : `<div class="k-sources__link">${body}</div>`}${layout === "list" && s.snippet ? `<p class="k-sources__snippet" dir="auto">${esc(s.snippet)}</p>` : ""}</li>`;
    }).join("");
    this.innerHTML = `<section class="k-sources" data-layout="${layout}" aria-labelledby="${this.key}-t"><p class="k-sources__label" id="${this.key}-t">${esc(this.getAttribute("label") ?? M.label)} <span class="k-sources__count">${esc(num(this, items.length))}</span></p><ol class="k-sources__list" role="list" id="${this.key}-l">${rows}</ol>${cut ? `<button type="button" class="k-btn k-btn--tertiary k-btn--sm k-sources__more" aria-expanded="${this.all}" aria-controls="${this.key}-l">${esc(this.all ? M.less : M.more(num(this, items.length - shown.length)))}</button>` : ""}</section>`;
    this.querySelector(".k-sources__more")?.addEventListener("click", () => {
      this.all = !this.all;
      this.redraw();
      this.querySelector<HTMLElement>(".k-sources__more")?.focus({ preventScroll: true });
    });
  }
}

/** شمارهٔ منبع داخل متن پاسخ: index، heading (عنوان منبع)، url، site و href (مثل ‎#s-1‎). با hover و فوکوس عنوان منبع را نشان می‌دهد. */
export class KashiCitation extends Drawn {
  static observedAttributes = ["index", "heading", "url", "site", "href", "digits"];
  protected draw() {
    const { sources: M, common } = msg(), a = (k: string) => this.getAttribute(k), n = num(this, numAttr(this, "index", 1));
    const to = safeUrl(a("href") ?? a("url")), title = a("heading") ?? "", site = a("site") ?? siteName(a("url")), label = M.source(n, title || site || n);
    const cite = to ? `<a class="k-cite" href="${esc(to)}"${/^https?:/i.test(to) ? ` target="_blank" ${blank}` : ""} aria-label="${esc(label)}">${esc(n)}</a>` : `<button type="button" class="k-cite" aria-label="${esc(label)}">${esc(n)}</button>`;
    this.innerHTML = title ? `<kashi-tooltip content="${esc(site ? `${title}${common.list}${site}` : title)}">${cite}</kashi-tooltip>` : cite;
  }
}

// ---------- اجرای ابزار ----------
/**
 * اجرای ابزار توسط دستیار: name، tool (نام فنی)، status (waiting، running، done، error)، seconds و error. ورودی و نتیجه با element.input و element.output
 * (متن یا شیء) یا ویژگی‌های هم‌نام؛ با باز کردن دیده می‌شوند. retry و cancelable دکمه می‌گذارند: رویدادهای kashi-retry، kashi-cancel و kashi-toggle.
 */
export class KashiToolCall extends Drawn {
  static observedAttributes = ["name", "tool", "status", "input", "output", "error", "seconds", "open", "retry", "cancelable", "variant", "digits"];
  private given: { input?: unknown; output?: unknown } = {};
  private inner = false;
  private key = uid("kashi-tool");
  get input(): unknown {
    return this.given.input ?? this.getAttribute("input");
  }
  set input(v: unknown) {
    this.given.input = v;
    this.redraw();
  }
  get output(): unknown {
    return this.given.output ?? this.getAttribute("output");
  }
  set output(v: unknown) {
    this.given.output = v;
    this.redraw();
  }
  protected draw() {
    const { toolCall: M, common } = msg(), a = (k: string) => this.getAttribute(k);
    const raw = a("status") ?? "done", status = (["waiting", "running", "done", "error"].includes(raw) ? raw : "done") as "waiting" | "running" | "done" | "error";
    const has = (v: unknown) => v !== null && v !== undefined && v !== "";
    const body = has(this.input) || has(this.output), open = body && (this.hasAttribute("open") ? bool(this, "open") : this.inner), secs = numAttr(this, "seconds");
    const time = secs !== undefined && secs >= 0 && (status === "done" || status === "error") ? `<span class="k-tool__time">${esc(M.time(num(this, Math.round(secs * 10) / 10).replace(".", common.decimal)))}</span>` : "";
    const head = `${mark(status)}<span class="k-tool__name">${esc(a("name"))}</span>${a("tool") ? `<code class="k-tool__id" dir="ltr">${esc(a("tool"))}</code>` : ""}<span class="k-tool__state">${esc(M[status])}${time}</span>`;
    const part = (label: string, v: unknown) => {
      if (!has(v)) return "";
      let text: string;
      try {
        text = typeof v === "string" ? v : (JSON.stringify(v, null, 2) ?? String(v));
      } catch {
        text = String(v);
      }
      const plain = typeof v === "string" && !/^\s*[[{]/.test(v);
      return `<div class="k-tool__part"><p class="k-tool__label">${esc(label)}</p><pre class="k-tool__pre" dir="${plain ? "auto" : "ltr"}"${plain ? " data-plain" : ""} role="region" aria-label="${esc(label)}" tabindex="0">${esc(text)}</pre></div>`;
    };
    this.innerHTML = `<div class="k-tool" data-status="${status}" data-variant="${a("variant") === "plain" ? "plain" : "card"}" role="group" aria-label="${esc(M.label(a("name") ?? a("tool") ?? "").trim())}"><div class="k-tool__bar">${body ? `<button type="button" class="k-tool__head" aria-expanded="${open}"${open ? ` aria-controls="${this.key}"` : ""}>${head}${CHEVRON("k-tool__chevron")}</button>` : `<div class="k-tool__head">${head}</div>`}${status === "running" && bool(this, "cancelable") ? `<button type="button" class="k-btn k-btn--tertiary k-btn--sm" data-act="cancel">${esc(M.cancel)}</button>` : ""}${status === "error" && bool(this, "retry") ? `<button type="button" class="k-btn k-btn--secondary k-btn--sm" data-act="retry">${esc(M.retry)}</button>` : ""}</div>${status === "error" && a("error") ? `<p class="k-tool__error" role="alert">${esc(a("error"))}</p>` : ""}${open ? `<div class="k-tool__body" id="${this.key}">${part(M.input, this.input)}${part(M.output, this.output)}</div>` : ""}</div>`;
    this.querySelector("button.k-tool__head")?.addEventListener("click", () => {
      this.inner = !open;
      if (this.hasAttribute("open")) this.setAttribute("open", String(!open));
      else this.redraw();
      this.querySelector<HTMLElement>("button.k-tool__head")?.focus({ preventScroll: true });
      emit(this, "kashi-toggle", { open: !open });
    });
    this.querySelectorAll<HTMLElement>("[data-act]").forEach((b) => b.addEventListener("click", () => emit(this, `kashi-${b.dataset.act}`, {})));
  }
}

// ---------- کارت تأیید ----------
type Approval = "pending" | "approved" | "rejected" | "expired";
/**
 * کارت تأیید پیش از کاری که دستیار به نام کاربر می‌کند: heading، description، element.details = [["گیرنده", "…"]] (یا ویژگی JSON) و متن دلخواه درون عنصر.
 * tone="danger" برای کار برگشت‌ناپذیر؛ rememberable تیک «دیگر نپرس». رویداد kashi-approve با { remember } و kashi-reject؛ برای کار ناهم‌زمان
 * element.onApprove و element.onReject یک Promise برگردانند. status نتیجه را از بیرون می‌دهد.
 */
export class KashiApprovalCard extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["heading", "description", "details", "tone", "status", "rememberable", "approve-label", "reject-label", "remember-label", "variant", "heading-level"];
  onApprove: ((remember: boolean) => unknown) | null = null;
  onReject: (() => unknown) | null = null;
  private rowList: [string, string][] | null = null;
  private inner: Approval = "pending";
  private busy = false;
  private box: HTMLElement | null = null;
  private body: HTMLDivElement | null = null;
  private key = uid("kashi-approval");
  get details(): [string, string][] {
    return this.rowList ?? jsonAttr<[string, string][]>(this, "details", []);
  }
  set details(v: [string, string][]) {
    this.rowList = toList<[string, string]>(v);
    if (this.box) this.paint();
  }
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) {
        const kids = [...this.childNodes];
        this.box = document.createElement("section");
        this.box.setAttribute("aria-labelledby", `${this.key}-t`);
        this.box.innerHTML = '<div data-top style="display: contents"></div><div data-end style="display: contents"></div>';
        if (hasContent(kids)) {
          this.body = document.createElement("div");
          this.body.className = "k-approval__body";
          this.body.append(...kids);
          this.box.lastElementChild!.before(this.body);
        }
        this.replaceChildren(this.box);
      }
      this.paint();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "details") this.rowList = null;
    if (this.box) this.paint();
  }
  private get state(): Approval {
    return (this.getAttribute("status") as Approval | null) ?? this.inner;
  }
  private paint(failed = false) {
    const M = msg().approval, box = this.box!, a = (k: string) => this.getAttribute(k), danger = a("tone") === "danger", now = this.state, H = headingTag(this, 3);
    box.className = cx("k-approval", danger && "k-approval--danger");
    box.dataset.status = now;
    box.dataset.variant = a("variant") === "compact" ? "compact" : "card";
    const rows = this.details.filter(Array.isArray);
    box.querySelector("[data-top]")!.innerHTML = `<div class="k-approval__head"><span class="k-approval__icon" aria-hidden="true">${icon(`<path d="${danger ? "M8.7 3.6 2.5 14.2a1.5 1.5 0 0 0 1.3 2.3h12.4a1.5 1.5 0 0 0 1.3-2.3L11.3 3.6a1.5 1.5 0 0 0-2.6 0ZM10 8v3M10 13.7h.01" : "M10 2.8 4 5v4.6c0 3.7 2.5 6.4 6 7.6 3.5-1.2 6-3.9 6-7.6V5zM7.5 10l1.8 1.8L12.7 8.4"}"/>`)}</span><div class="k-approval__text"><${H} class="k-approval__title" id="${this.key}-t">${esc(a("heading"))}</${H}>${a("description") ? `<p class="k-approval__description">${esc(a("description"))}</p>` : ""}</div></div>${rows.length ? `<dl class="k-approval__details">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}`;
    const end = box.querySelector("[data-end]")!, remember = bool(this, "rememberable") && !danger;
    const checked = !!end.querySelector<HTMLInputElement>("input")?.checked;
    end.innerHTML = now === "pending"
      ? `<div class="k-approval__foot">${remember ? `<label class="k-approval__remember"><input type="checkbox" class="k-checkbox"${checked ? " checked" : ""}>${esc(a("remember-label") ?? M.remember)}</label>` : ""}<div class="k-approval__actions"><button type="button" class="k-btn k-btn--secondary k-btn--sm" data-answer="reject">${esc(a("reject-label") ?? M.reject)}</button><button type="button" class="k-btn k-btn--${danger ? "danger" : "primary"} k-btn--sm" data-answer="approve">${esc(a("approve-label") ?? M.approve)}</button></div>${failed ? `<p class="k-hint k-hint--error k-approval__failed" role="alert">${esc(M.failed)}</p>` : ""}</div>`
      : `<p class="k-approval__result" tabindex="-1">${mark(now === "approved" ? "done" : now === "rejected" ? "error" : "pending")}${esc(M[now] ?? "")}</p>`;
    end.querySelector("input")?.addEventListener("change", (e) => e.stopPropagation());
    end.querySelectorAll<HTMLButtonElement>("[data-answer]").forEach((b) => b.addEventListener("click", () => this.answer(b)));
  }
  private async answer(button: HTMLButtonElement) {
    if (this.busy) return;
    const ok = button.dataset.answer === "approve", remember = !!this.box!.querySelector<HTMLInputElement>(".k-approval__remember input")?.checked;
    const work = ok ? this.onApprove : this.onReject;
    emit(this, ok ? "kashi-approve" : "kashi-reject", ok ? { remember } : {});
    this.busy = true;
    if (work) {
      button.setAttribute("aria-busy", "true");
      this.box!.querySelectorAll<HTMLButtonElement>("[data-answer]").forEach((b) => { if (b !== button) b.disabled = true; });
    }
    try {
      if (work) await (ok ? (work as (r: boolean) => unknown)(remember) : (work as () => unknown)());
      this.busy = false;
      // status از بیرون داده شده است: نتیجه را هم بیرون می‌دهد
      if (!this.hasAttribute("status")) this.inner = ok ? "approved" : "rejected";
      this.paint();
      this.box!.querySelector<HTMLElement>(this.state === "pending" ? `[data-answer="${ok ? "approve" : "reject"}"]` : ".k-approval__result")?.focus({ preventScroll: true });
    } catch {
      this.busy = false;
      this.paint(true);
      this.box!.querySelector<HTMLElement>(`[data-answer="${ok ? "approve" : "reject"}"]`)?.focus({ preventScroll: true });
    }
  }
}

// ---------- بازخورد پیام ----------
const UP = '<path d="M6.5 9 9.5 3.5a1.6 1.6 0 0 1 2.9 1.2L11.5 8h3.8a1.5 1.5 0 0 1 1.5 1.8l-1.2 5.5a1.5 1.5 0 0 1-1.5 1.2H6.5M6.5 9v7.5M6.5 9H4v7.5h2.5"/>';
const DOWN = '<path d="M13.5 11 10.5 16.5a1.6 1.6 0 0 1-2.9-1.2L8.5 12H4.7a1.5 1.5 0 0 1-1.5-1.8l1.2-5.5A1.5 1.5 0 0 1 5.9 3.5h7.6M13.5 11V3.5m0 7.5H16V3.5h-2.5"/>';
/**
 * بازخورد پیام دستیار: پسند یا نپسند (kashi-change با { value })؛ پس از نپسندیدن دلیل و توضیح کوتاه (kashi-submit با { value, reasons, comment }).
 * element.reasons دلیل‌های دلخواه، comment="false" بدون کادر توضیح و quick بدون فرم. element.onSubmit می‌تواند Promise برگرداند؛ خطا، نوشته را نگه می‌دارد.
 */
export class KashiMessageFeedback extends Drawn {
  static on = ["comment"];
  static observedAttributes = ["label", "value", "reasons", "comment", "quick", "variant"];
  onSubmit: ((feedback: { value: "up" | "down"; reasons: string[]; comment: string }) => unknown) | null = null;
  private vote: "up" | "down" | null | undefined;
  private reasonList: string[] | null = null;
  private form = false;
  private picked = new Set<string>();
  private text = "";
  private state: "idle" | "sending" | "sent" | "failed" = "idle";
  private key = uid("kashi-feedback");
  /** «up»، «down» یا رشتهٔ خالی */
  get value(): string {
    const v = this.vote === undefined ? this.getAttribute("value") : this.vote;
    return v === "up" || v === "down" ? v : "";
  }
  set value(v: string) {
    this.vote = v === "up" || v === "down" ? v : null;
    this.redraw();
  }
  get reasons(): string[] {
    return this.reasonList ?? (this.hasAttribute("reasons") ? jsonAttr<string[]>(this, "reasons", []) : [...msg().feedback.reasons]);
  }
  set reasons(v: string[]) {
    this.reasonList = toList<string>(v);
    this.redraw();
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "value") this.vote = undefined;
    if (n === "reasons") this.reasonList = null;
    this.redraw();
  }
  protected draw() {
    const M = msg().feedback, question = this.getAttribute("label") ?? M.question, value = this.value, reasons = this.reasons, ask = !bool(this, "quick") && (reasons.length > 0 || bool(this, "comment", true)), sending = this.state === "sending";
    const labels = this.getAttribute("variant") === "labels";
    const vote = (v: "up" | "down", d: string) => `<button type="button" class="k-feedback__vote" data-vote="${v}" aria-pressed="${value === v}" aria-label="${esc(M[v])}"${v === "down" && ask ? ` aria-expanded="${this.form}"` : ""}>${icon(d)}${labels ? `<span aria-hidden="true">${esc(M.short[v])}</span>` : ""}</button>`;
    this.innerHTML = `<div class="k-feedback"><div class="k-feedback__bar" role="group" aria-label="${esc(question || M.question)}">${question ? `<span class="k-feedback__question" aria-hidden="true">${esc(question)}</span>` : ""}${vote("up", UP)}${vote("down", DOWN)}<span class="k-feedback__thanks" role="status"></span></div>${this.form ? `<form class="k-feedback__form" aria-labelledby="${this.key}"><p class="k-feedback__why" id="${this.key}" tabindex="-1">${esc(M.why)}</p>${reasons.length ? `<div class="k-chips" role="group" aria-labelledby="${this.key}">${reasons.map((r) => `<button type="button" class="k-chip" aria-pressed="${this.picked.has(r)}" data-reason="${esc(r)}">${esc(r)}</button>`).join("")}</div>` : ""}${bool(this, "comment", true) ? `<div class="k-input k-input--textarea k-feedback__comment"><textarea class="k-input__control" rows="2" dir="auto" aria-label="${esc(M.comment)}" placeholder="${esc(M.comment)}">${esc(this.text)}</textarea></div>` : ""}<div class="k-feedback__actions"><button type="submit" class="k-btn k-btn--primary k-btn--sm"${sending ? ' aria-busy="true" aria-disabled="true"' : ""}>${esc(M.submit)}</button><button type="button" class="k-btn k-btn--tertiary k-btn--sm" data-skip>${esc(M.skip)}</button></div>${this.state === "failed" ? `<p class="k-hint k-hint--error" role="alert">${esc(M.failed)}</p>` : ""}</form>` : ""}</div>`;
    // پس از ساخته شدن، تا صفحه‌خوان تغییرش را بشنود
    if (this.state === "sent") this.querySelector(".k-feedback__thanks")!.textContent = M.thanks;
    this.querySelectorAll<HTMLElement>("[data-vote]").forEach((b) => b.addEventListener("click", () => {
      const v = b.dataset.vote as "up" | "down", next = this.value === v ? null : v;
      this.vote = next;
      this.form = next === "down" && ask;
      this.state = next && !this.form ? "sent" : "idle";
      this.redraw();
      this.querySelector<HTMLElement>(this.form ? ".k-feedback__why" : `[data-vote="${v}"]`)?.focus({ preventScroll: true });
      emit(this, "kashi-change", { value: next });
    }));
    const form = this.querySelector("form");
    if (!form) return;
    const submit = form.querySelector<HTMLButtonElement>('[type="submit"]')!, check = () => { submit.disabled = !this.picked.size && !this.text.trim(); };
    check();
    form.querySelectorAll<HTMLElement>("[data-reason]").forEach((b) => b.addEventListener("click", () => {
      const r = b.dataset.reason!;
      if (!this.picked.delete(r)) this.picked.add(r);
      b.setAttribute("aria-pressed", String(this.picked.has(r)));
      check();
    }));
    const area = form.querySelector("textarea");
    area?.addEventListener("input", () => { this.text = area.value; check(); });
    area?.addEventListener("change", (e) => e.stopPropagation());
    const close = () => { this.form = false; this.redraw(); this.querySelector<HTMLElement>('[data-vote="down"]')?.focus({ preventScroll: true }); };
    form.querySelector("[data-skip]")!.addEventListener("click", close);
    form.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.isComposing) { e.stopPropagation(); close(); } });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (this.state === "sending" || submit.disabled) return;
      const detail = { value: "down" as const, reasons: [...this.picked], comment: this.text.trim() };
      emit(this, "kashi-submit", detail);
      if (this.onSubmit) {
        this.state = "sending";
        submit.setAttribute("aria-busy", "true");
        try {
          await this.onSubmit(detail);
        } catch {
          this.state = "failed";
          this.redraw();
          this.querySelector<HTMLElement>('[type="submit"]')?.focus({ preventScroll: true });
          return;
        }
      }
      this.state = "sent";
      this.picked.clear();
      this.text = "";
      close();
    });
  }
}

define("kashi-reasoning", KashiReasoning, "block");
define("kashi-sources", KashiSources, "block");
define("kashi-citation", KashiCitation);
define("kashi-tool-call", KashiToolCall, "block");
define("kashi-approval-card", KashiApprovalCard, "block");
define("kashi-message-feedback", KashiMessageFeedback, "block");
