// رابط گفتگو و دستیار هوش مصنوعی: ظرف گفتگو، حباب پیام، «در حال نوشتن»، کادر نوشتن، متن کلمه‌به‌کلمه و نمایش کد.
import { formatRelative } from "@kashi-ui/persian";
import { afterParse, bool, define, digitsOf, emit, esc, HTMLBase, lang, localeDigits, msg, num, uid } from "./base.js";
import { copyText, glitch, icon, jsonAttr, numAttr, reduced, shamse, takeSlot, templateNodes, toDate, unslotted } from "./parts.js";
import { toFaDigits } from "@kashi-ui/persian";

const ARROW_DOWN = icon('<path d="M10 4v12m0 0-4.5-4.5M10 16l4.5-4.5"/>', 1.9);

// ---------- گفتگو ----------
/**
 * ظرف پیام‌ها: ناحیهٔ log که پیام تازه را برای صفحه‌خوان می‌خواند، با پیام تازه پایین می‌ماند (مگر کاربر بالا رفته باشد)
 * و دکمهٔ «رفتن به آخرین پیام» نشان می‌دهد. فرزندان kashi-chat-message، kashi-typing-indicator یا هر HTML دیگر.
 */
export class KashiChat extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["label", "auto-scroll"];
  private scroller: HTMLDivElement | null = null;
  private jump!: HTMLButtonElement;
  private stick = true;
  private mo: MutationObserver | null = null;
  private ro: ResizeObserver | null = null;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.scroller) this.build();
      this.update();
      this.observe();
      this.toEnd();
    });
  }
  disconnectedCallback() {
    this.mo?.disconnect();
    this.ro?.disconnect();
    this.mo = this.ro = null;
  }
  attributeChangedCallback() {
    if (this.scroller) this.update();
  }
  /** ظرف پیام‌ها؛ پیام تازه را اینجا append کنید (یا روی خود عنصر، که خودکار منتقل می‌شود) */
  get thread() {
    return this.scroller;
  }
  /** رفتن به آخرین پیام */
  scrollToEnd(smooth = true) {
    this.stick = true;
    this.scroller?.scrollTo({ top: this.scroller.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }
  private build() {
    const box = document.createElement("div");
    box.className = "k-chat";
    box.innerHTML = `<div class="k-chat__scroll" role="log" aria-live="polite" tabindex="0"></div><button type="button" class="k-chat__jump" tabindex="-1" aria-hidden="true">${ARROW_DOWN}</button>`;
    this.scroller = box.querySelector(".k-chat__scroll")!;
    this.jump = box.querySelector(".k-chat__jump")!;
    this.scroller.append(...this.childNodes);
    this.append(box);
    this.scroller.addEventListener("scroll", () => {
      const el = this.scroller!;
      const near = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
      this.stick = near;
      this.jump.toggleAttribute("data-show", !near);
      this.jump.tabIndex = near ? -1 : 0;
      this.jump.setAttribute("aria-hidden", String(near));
    });
    this.jump.addEventListener("click", () => this.scrollToEnd());
  }
  private observe() {
    if (this.mo || typeof MutationObserver === "undefined") return;
    // پیامی که بعداً روی خود عنصر اضافه شود به ظرف منتقل می‌شود
    this.mo = new MutationObserver(() => {
      const stray = [...this.childNodes].filter((n) => n !== this.scroller?.parentElement);
      if (stray.length) this.scroller!.append(...stray);
      this.toEnd();
    });
    this.mo.observe(this, { childList: true, subtree: true, characterData: true });
    if (typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => this.toEnd());
      this.ro.observe(this.scroller!);
    }
  }
  private toEnd() {
    if (bool(this, "auto-scroll", true) && this.stick && this.scroller) this.scroller.scrollTop = this.scroller.scrollHeight;
  }
  private update() {
    const M = msg();
    this.scroller!.setAttribute("aria-label", this.getAttribute("label") ?? M.chat.thread);
    this.jump.setAttribute("aria-label", M.chat.scrollDown);
  }
}

// ---------- پیام ----------
const svg = (d: string, w = 1.7) => icon(d, w);
const STATUS_ICON: Record<string, string> = {
  sending: svg('<circle cx="10" cy="10" r="6.5"/><path d="M10 6.5V10l2 1.5"/>'),
  failed: svg('<circle cx="10" cy="10" r="7"/><path d="M10 6.5v4M10 13.5h.01"/>'),
  sent: svg('<path d="m4.5 10.5 3 3 6-7"/>', 1.9),
  delivered: svg('<path d="m2.5 10.5 3 3 6-7"/><path d="m9 13.2.3.3 6-7"/>', 1.9),
  read: svg('<path d="m2.5 10.5 3 3 6-7"/><path d="m9 13.2.3.3 6-7"/>', 1.9),
};
const COPY = svg('<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>');
const CHECK = svg('<path d="m5 10.5 3.2 3L15 7"/>', 2);
const RETRY = svg('<path d="M4 10a6 6 0 1 0 1.8-4.3"/><path d="M4 3.5V7h3.5"/>');
const UP = svg('<path d="M6.5 9 9.5 3.5a1.6 1.6 0 0 1 2.9 1.2L11.5 8h3.8a1.5 1.5 0 0 1 1.5 1.8l-1.2 5.5a1.5 1.5 0 0 1-1.5 1.2H6.5M6.5 9v7.5M6.5 9H4v7.5h2.5"/>');
const DOWN = svg('<path d="M13.5 11 10.5 16.5a1.6 1.6 0 0 1-2.9-1.2L8.5 12H4.7a1.5 1.5 0 0 1-1.5-1.8l1.2-5.5A1.5 1.5 0 0 1 5.9 3.5h7.6M13.5 11V3.5m0 7.5H16V3.5h-2.5"/>');
const ISO = /^\d{4}-\d{2}-\d{2}T/;

/**
 * حباب پیام: from (user، assistant یا system)، name، time (ISO به شکل نسبی یا هر متن)، status و edited.
 * copyable دکمهٔ کپی، retry دکمهٔ «تلاش دوباره» (kashi-retry)، feedback دکمه‌های پسند (kashi-feedback با detail.value).
 * slot="avatar" آواتار و slot="actions" دکمه‌های دلخواه. جهت متن هر پیام خودکار است.
 */
export class KashiChatMessage extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["from", "name", "time", "status", "edited", "copyable", "copy-text", "retry", "feedback", "rated", "variant"];
  private box: HTMLDivElement | null = null;
  private bubble!: HTMLDivElement;
  private avatar: Element[] = [];
  private extra: Element[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) this.build();
      this.update();
    });
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.box && old !== next) this.update();
  }
  private build() {
    this.avatar = takeSlot(this, "avatar");
    this.extra = takeSlot(this, "actions");
    this.box = document.createElement("div");
    this.bubble = document.createElement("div");
    this.bubble.className = "k-msg__bubble";
    this.bubble.dir = "auto";
    this.bubble.append(...unslotted(this));
    this.replaceChildren(this.box);
    this.box.addEventListener("click", (e) => this.onClick(e));
  }
  private async onClick(e: Event) {
    const b = (e.target as Element).closest<HTMLButtonElement>("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "copy") {
      if (!(await copyText(this.getAttribute("copy-text") ?? this.bubble.innerText ?? this.bubble.textContent ?? ""))) return;
      const C = msg().chat;
      b.setAttribute("data-done", "");
      b.innerHTML = CHECK;
      b.setAttribute("aria-label", C.copied);
      const live = this.box?.querySelector(".k-msg__actions > .k-sr-only");
      if (live) live.textContent = C.copied;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.update(), 2000);
      emit(this, "kashi-copy", {});
    } else if (act === "retry") emit(this, "kashi-retry", {});
    else if (act === "up" || act === "down") {
      const next = this.getAttribute("rated") === act ? null : act;
      if (next) this.setAttribute("rated", next);
      else this.removeAttribute("rated");
      emit(this, "kashi-feedback", { value: next });
    }
  }
  private update() {
    const C = msg().chat;
    const box = this.box!;
    const from = this.getAttribute("from") ?? "assistant";
    if (from === "system") {
      box.className = "k-chat__system";
      box.removeAttribute("data-from");
      box.replaceChildren(...this.bubble.childNodes.length ? [...this.bubble.childNodes] : []);
      return;
    }
    if (box.className === "k-chat__system") this.bubble.append(...box.childNodes);
    box.className = "k-msg";
    box.dataset.from = from;
    box.dataset.variant = this.getAttribute("variant") === "plain" ? "plain" : "bubble";
    const status = this.getAttribute("status");
    if (status) box.dataset.status = status;
    else delete box.dataset.status;
    const name = this.getAttribute("name");
    const who = name ?? (from === "user" ? C.you : C.assistant);
    const timeAttr = this.getAttribute("time");
    const d = timeAttr && ISO.test(timeAttr) ? toDate(timeAttr) : null;
    const timeText = d ? formatRelative(d, { locale: lang(), digits: digitsOf(this) }) : timeAttr;
    const edited = bool(this, "edited");
    const rated = this.getAttribute("rated");
    const copyable = bool(this, "copyable") || this.hasAttribute("copy-text");
    const actions = copyable || bool(this, "retry") || bool(this, "feedback") || this.extra.length;
    const main = document.createElement("div");
    main.className = "k-msg__main";
    main.innerHTML = `${name ? `<div class="k-msg__name">${esc(name)}</div>` : `<span class="k-sr-only">${esc(who)}: </span>`}`;
    main.append(this.bubble);
    if (timeText || status || edited) {
      main.insertAdjacentHTML("beforeend", `<div class="k-msg__meta">${edited ? `<span>${esc(C.edited)}</span>` : ""}${timeText ? `<time${d ? ` datetime="${d.toISOString()}"` : ""}>${esc(timeText)}</time>` : ""}${status ? `<span class="k-msg__status" data-status="${esc(status)}" role="img" aria-label="${esc((C as unknown as Record<string, string>)[status] ?? status)}">${STATUS_ICON[status] ?? ""}</span>` : ""}</div>`);
    }
    if (actions) {
      const a = document.createElement("div");
      a.className = "k-msg__actions";
      a.setAttribute("role", "group");
      a.setAttribute("aria-label", C.actions);
      a.innerHTML = `${copyable ? `<button type="button" class="k-msg__action" data-act="copy" aria-label="${esc(C.copy)}">${COPY}</button>` : ""}${bool(this, "retry") ? `<button type="button" class="k-msg__action" data-act="retry" aria-label="${esc(C.retry)}">${RETRY}</button>` : ""}${bool(this, "feedback") ? `<button type="button" class="k-msg__action" data-act="up" aria-label="${esc(C.like)}" aria-pressed="${rated === "up"}">${UP}</button><button type="button" class="k-msg__action" data-act="down" aria-label="${esc(C.dislike)}" aria-pressed="${rated === "down"}">${DOWN}</button>` : ""}`;
      a.append(...this.extra);
      a.insertAdjacentHTML("beforeend", '<span class="k-sr-only" aria-live="polite"></span>');
      main.append(a);
    }
    const focused = box.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.act : undefined;
    box.replaceChildren();
    if (this.avatar.length) {
      const av = document.createElement("div");
      av.className = "k-msg__avatar";
      av.append(...this.avatar);
      box.append(av);
    }
    box.append(main);
    if (focused) box.querySelector<HTMLElement>(`[data-act="${focused}"]`)?.focus();
  }
}

/** نشانگر «در حال نوشتن» پیش از رسیدن پیام؛ name نام نویسنده، show-label متن کامل با نام و variant یکی از star (پیش‌فرض)، glitch یا dots */
export class KashiTypingIndicator extends HTMLBase {
  static observedAttributes = ["name", "show-label", "variant"];
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }
  private render() {
    const name = this.getAttribute("name");
    const text = name ? msg().chat.typing(name) : msg().chat.typingShort;
    const variant = this.getAttribute("variant") === "glitch" ? "glitch" : "star";
    if (this.getAttribute("variant") !== "dots") {
      const shown = bool(this, "show-label") ? text : msg().chat.typingShort;
      this.innerHTML = `<div class="k-typing" data-variant="${variant}" role="status"><span class="k-typing__bubble" aria-hidden="true">${shamse()}<span class="k-typing__word">${esc(shown)}${variant === "glitch" ? glitch(shown) : ""}</span></span><span class="k-sr-only">${esc(text)}</span></div>`;
      return;
    }
    this.innerHTML = `<div class="k-typing" role="status"><span class="k-typing__dots" aria-hidden="true"><i></i><i></i><i></i></span>${bool(this, "show-label") ? `<span class="k-typing__label">${esc(text)}…</span>` : `<span class="k-sr-only">${esc(text)}</span>`}</div>`;
  }
}

// ---------- کادر نوشتن ----------
const CLIP = icon('<path d="m15.5 9.5-5.6 5.6a3.5 3.5 0 0 1-5-5l6-6a2.3 2.3 0 0 1 3.3 3.3l-6 6a1.2 1.2 0 0 1-1.7-1.7l5.5-5.5"/>', 1.8);
const SEND = icon('<path d="M10 16V4m0 0L5 9m5-5 5 5"/>', 1.8);
const STOP = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="6" y="6" width="8" height="8" rx="1.5" fill="currentColor"/></svg>';
const X = icon('<path d="M6 6l8 8M14 6l-8 8"/>', 1.8);
const DOC = icon('<path d="M11.5 3H6a1.5 1.5 0 0 0-1.5 1.5v11A1.5 1.5 0 0 0 6 17h8a1.5 1.5 0 0 0 1.5-1.5V7z"/><path d="M11.5 3v4h4"/>', 1.8);

/** حجم فایل به زبان فعلی */
export function formatBytes(bytes: number): string {
  const units = msg().fileUpload.units;
  let v = bytes, i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  const n = i === 0 ? String(v) : v.toFixed(v < 10 ? 1 : 0).replace(/\.0$/, "");
  return `${localeDigits() === "fa" ? toFaDigits(n).replace(".", "٫") : n} ${units[i]}`;
}

/**
 * کادر نوشتن پیام: بلند شدن خودکار تا max-rows، Enter ارسال و Shift+Enter خط تازه (هنگام تایپ با IME ارسال نمی‌کند)،
 * پیوست با attach (یا accept مثل "image/*,.pdf") و چسباندن تصویر، و streaming که دکمه را «توقف» می‌کند.
 * رویدادها: kashi-send با detail { text, files }، kashi-stop و kashi-change. slot="tools" دکمه‌های کنار پیوست.
 */
export class KashiChatComposer extends HTMLBase {
  static observedAttributes = ["placeholder", "label", "streaming", "attach", "max-files", "max-size", "max-length", "max-rows", "show-hint", "disabled", "value", "variant", "suggestions"];
  private box: HTMLDivElement | null = null;
  private area!: HTMLTextAreaElement;
  private picker!: HTMLInputElement;
  private files: File[] = [];
  private urls: string[] = [];
  private error = "";
  private key = uid("kashi-composer");
  private initial: string | null = null;
  private ideas: string[] | null = null;
  private ideaBox: HTMLDivElement | null = null;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.box) this.build();
      else if (this.files.length) this.renderFiles(); // با جابه‌جا شدن در صفحه، نشانی پیش‌نمایش عکس‌ها باطل شده است
      this.update();
    });
  }
  disconnectedCallback() {
    for (const u of this.urls) if (u) URL.revokeObjectURL(u);
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.box || old === next) return;
    if (n === "suggestions") this.ideas = null;
    if (n === "value") this.value = next ?? "";
    else this.update();
  }
  get value() {
    return this.box ? this.area.value : (this.initial ?? this.getAttribute("value") ?? "");
  }
  set value(v: string) {
    this.initial = String(v ?? "");
    if (!this.box) return;
    this.area.value = this.initial;
    this.paint();
  }
  /** پیوست‌های فعلی */
  get attachments(): File[] {
    return [...this.files];
  }
  focus(options?: FocusOptions) {
    this.area?.focus(options);
  }

  private build() {
    const tools = takeSlot(this, "tools");
    const box = document.createElement("div");
    box.innerHTML = `<ul class="k-composer__files" hidden></ul><textarea class="k-composer__input" rows="1" dir="auto"></textarea><div class="k-composer__bar"><button type="button" class="k-composer__tool" data-act="attach">${CLIP}</button><input type="file" hidden><span class="k-composer__count" hidden></span><button type="button" class="k-composer__send" data-act="send"></button></div><p class="k-hint k-hint--error k-composer__error" id="${this.key}-err" role="alert" hidden></p><p class="k-composer__hint" id="${this.key}-hint" hidden></p>`;
    this.area = box.querySelector("textarea")!;
    this.picker = box.querySelector("input[type=file]")!;
    this.area.value = this.initial ?? this.getAttribute("value") ?? "";
    box.querySelector(".k-composer__count")!.before(...tools);
    this.replaceChildren(box);
    this.box = box;
    this.area.addEventListener("input", () => {
      this.paint();
      emit(this, "kashi-change", { value: this.area.value });
    });
    this.area.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault();
        this.send();
      }
    });
    this.area.addEventListener("paste", (e) => {
      if (!this.hasAttribute("attach")) return;
      // Word و Excel کنار متن یک تصویر هم در کلیپ‌بورد می‌گذارند؛ متن مهم‌تر است
      if (e.clipboardData?.getData("text/plain").trim() && e.clipboardData.getData("text/html")) return;
      const pasted = [...(e.clipboardData?.files ?? [])];
      if (pasted.length) {
        e.preventDefault();
        this.add(pasted);
      }
    });
    this.picker.addEventListener("change", () => {
      this.add([...(this.picker.files ?? [])]);
      this.picker.value = "";
    });
    box.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLElement>("button");
      if (!b) return;
      if (b.dataset.act === "attach") this.picker.click();
      else if (b.dataset.act === "send") this.send();
      else if (b.dataset.act === "stop") emit(this, "kashi-stop", {});
      else if (b.dataset.remove !== undefined) {
        const i = Number(b.dataset.remove);
        this.files.splice(i, 1);
        this.renderFiles();
        this.area.focus();
      }
    });
  }

  private add(list: File[]) {
    const C = msg().composer;
    const maxSize = numAttr(this, "max-size");
    const maxFiles = numAttr(this, "max-files", 5);
    this.error = "";
    const ok: File[] = [];
    for (const f of list) {
      if (maxSize && f.size > maxSize) this.error = C.tooLarge(f.name, formatBytes(maxSize));
      else ok.push(f);
    }
    const next = [...this.files, ...ok];
    if (next.length > maxFiles) this.error = C.tooMany(num(this, maxFiles));
    this.files = next.slice(0, maxFiles);
    this.renderFiles();
  }

  private renderFiles() {
    const C = msg().composer;
    for (const u of this.urls) if (u) URL.revokeObjectURL(u);
    this.urls = this.files.map((f) => (f.type.startsWith("image/") && typeof URL.createObjectURL === "function" ? URL.createObjectURL(f) : ""));
    const ul = this.box!.querySelector<HTMLUListElement>(".k-composer__files")!;
    ul.hidden = !this.files.length;
    ul.setAttribute("aria-label", C.attachments);
    ul.innerHTML = this.files.map((f, i) => `<li class="k-composer__file">${this.urls[i] ? `<img src="${esc(this.urls[i])}" alt="" class="k-composer__thumb">` : `<span class="k-composer__thumb">${DOC}</span>`}<span class="k-composer__file-text"><span class="k-composer__file-name" dir="auto">${esc(f.name)}</span><span class="k-composer__file-size">${esc(formatBytes(f.size))}</span></span><button type="button" class="k-composer__remove" data-remove="${i}" aria-label="${esc(C.removeAttachment(f.name))}">${X}</button></li>`).join("");
    this.paint();
  }

  private canSend() {
    const text = this.area.value;
    const max = numAttr(this, "max-length");
    return !bool(this, "disabled") && !bool(this, "streaming") && (text.trim().length > 0 || this.files.length > 0) && (!max || text.length <= max);
  }

  /** ارسال پیام فعلی (مثل Enter) */
  send() {
    if (!this.canSend()) return;
    emit(this, "kashi-send", { text: this.area.value.trim(), files: [...this.files] });
    this.area.value = "";
    this.files = [];
    this.error = "";
    this.renderFiles();
    emit(this, "kashi-change", { value: "" });
    this.area.focus();
  }

  private update() {
    const C = msg().composer;
    const box = this.box!;
    const disabled = bool(this, "disabled");
    box.className = "k-composer";
    box.dataset.variant = this.getAttribute("variant") === "line" ? "line" : "card";
    box.toggleAttribute("data-disabled", disabled);
    this.area.disabled = disabled;
    this.area.placeholder = this.getAttribute("placeholder") ?? C.placeholder;
    this.area.setAttribute("aria-label", this.getAttribute("label") ?? C.label);
    const attach = this.getAttribute("attach");
    const attachBtn = box.querySelector<HTMLButtonElement>("[data-act=attach]")!;
    attachBtn.hidden = attach === null || attach === "false";
    attachBtn.setAttribute("aria-label", C.attach);
    this.picker.multiple = numAttr(this, "max-files", 5) > 1;
    if (attach && attach !== "true" && attach !== "false") this.picker.accept = attach;
    else this.picker.removeAttribute("accept");
    const hint = box.querySelector<HTMLElement>(".k-composer__hint")!;
    hint.textContent = C.hint;
    hint.hidden = !bool(this, "show-hint");
    this.paint();
  }

  /** پیشنهادهای آماده: element.suggestions یا ویژگی JSON */
  get suggestions(): string[] {
    return this.ideas ?? jsonAttr<string[]>(this, "suggestions", []);
  }
  set suggestions(v: string[]) {
    this.ideas = Array.isArray(v) ? v : [];
    if (this.box) this.paint();
  }
  private paintIdeas() {
    const list = this.suggestions, show = list.length > 0 && !this.area.value && !this.files.length && !bool(this, "streaming");
    if (!show) {
      this.ideaBox?.remove();
      this.ideaBox = null;
      return;
    }
    if (!this.ideaBox) {
      this.ideaBox = document.createElement("div");
      this.ideaBox.className = "k-composer__ideas";
      this.ideaBox.setAttribute("role", "group");
      this.ideaBox.addEventListener("click", (e) => {
        const b = (e.target as Element).closest("button");
        if (!b) return;
        emit(this, "kashi-send", { text: b.textContent ?? "", files: [] });
        this.area.focus();
      });
      this.box!.before(this.ideaBox);
    }
    this.ideaBox.setAttribute("aria-label", msg().composer.suggestions);
    this.ideaBox.innerHTML = list.map((t) => `<button type="button" class="k-composer__idea"${bool(this, "disabled") ? " disabled" : ""}>${esc(t)}</button>`).join("");
  }

  /** ارتفاع، شمارنده، خطا و دکمهٔ ارسال یا توقف */
  private paint() {
    const C = msg().composer;
    this.paintIdeas();
    const box = this.box!;
    const el = this.area;
    el.style.blockSize = "auto";
    const line = parseFloat(getComputedStyle(el).lineHeight) || 24;
    if (el.scrollHeight) el.style.blockSize = `${Math.min(el.scrollHeight, line * numAttr(this, "max-rows", 8) + 2)}px`;
    const max = numAttr(this, "max-length");
    const len = el.value.length;
    const count = box.querySelector<HTMLElement>(".k-composer__count")!;
    count.hidden = !(max && len > max * 0.8);
    count.textContent = max ? `${num(this, len)}/${num(this, max)}` : "";
    count.toggleAttribute("data-over", !!max && len > max);
    if (max && len > max) el.setAttribute("aria-invalid", "true");
    else el.removeAttribute("aria-invalid");
    const err = box.querySelector<HTMLElement>(".k-composer__error")!;
    err.textContent = this.error;
    err.hidden = !this.error;
    box.toggleAttribute("data-invalid", !!this.error);
    const by = [bool(this, "show-hint") ? `${this.key}-hint` : "", this.error ? `${this.key}-err` : ""].filter(Boolean).join(" ");
    if (by) el.setAttribute("aria-describedby", by);
    else el.removeAttribute("aria-describedby");
    box.querySelector<HTMLButtonElement>("[data-act=attach]")!.disabled = bool(this, "disabled") || this.files.length >= numAttr(this, "max-files", 5);
    const send = box.querySelector<HTMLButtonElement>(".k-composer__send")!;
    const streaming = bool(this, "streaming");
    const hadFocus = document.activeElement === send;
    send.dataset.act = streaming ? "stop" : "send";
    send.toggleAttribute("data-stop", streaming);
    send.setAttribute("aria-label", streaming ? C.stop : C.send);
    send.innerHTML = streaming ? STOP : SEND;
    send.disabled = !streaming && !this.canSend();
    if (hadFocus && !send.disabled) send.focus();
  }
}

// ---------- متن کلمه‌به‌کلمه ----------
const words = (s: string) => s.match(/\S+\s*|\s+/g) ?? [];
/**
 * متنی که کلمه‌به‌کلمه نوشته می‌شود؛ برای پاسخ زندهٔ دستیار. text متن تا این لحظه (با appendText تکهٔ تازه اضافه کنید)،
 * streaming نشانگر چشمک‌زن و aria-busy، speed (کلمه در ثانیه) متن کامل را خودش آرام نشان می‌دهد. پایان: kashi-done.
 */
export class KashiStreamingText extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["text", "streaming", "speed", "cursor"];
  private full = "";
  private shown = 0;
  private seen = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private root: HTMLElement | null = null;
  private typing = false;
  private textSet = false;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.root) {
        if (!this.textSet) this.full = this.getAttribute("text") ?? this.textContent?.trim() ?? "";
        this.root = document.createElement("p");
        this.root.className = "k-stream";
        this.root.dir = "auto";
        this.replaceChildren(this.root);
        const n = words(this.full).length;
        this.shown = this.animated ? 0 : n;
        this.seen = this.shown;
      }
      this.tick();
    });
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "text") {
      this.replaceText(next ?? "");
    }
    if (this.root) this.tick();
  }
  get text() {
    return this.full;
  }
  set text(v: string) {
    this.replaceText(String(v ?? ""));
    if (this.root) this.tick();
  }
  /** پیام تازه (نه ادامهٔ همان متن) از کلمهٔ اول نوشته می‌شود */
  private replaceText(v: string) {
    if (!v.startsWith(this.full)) this.shown = this.seen = 0;
    this.full = v;
    this.textSet = true;
  }
  /** افزودن تکهٔ تازهٔ پاسخ */
  appendText(chunk: string) {
    this.text = this.full + chunk;
  }
  private get animated() {
    return numAttr(this, "speed", 0) > 0 && !reduced();
  }
  private tick() {
    clearTimeout(this.timer);
    const all = words(this.full);
    if (!this.animated) this.shown = all.length;
    else if (this.shown < all.length) this.timer = setTimeout(() => {
      this.shown++;
      this.tick();
    }, 1000 / numAttr(this, "speed", 1));
    this.paint(all);
  }
  private paint(all: string[]) {
    const root = this.root!;
    const count = Math.min(this.shown, all.length);
    const typing = bool(this, "streaming") || (this.animated && count < all.length);
    // فقط کلمه‌های تازه span با انیمیشن می‌گیرند؛ متن دیده‌شده ساده می‌ماند
    const from = Math.min(this.seen, count);
    root.textContent = all.slice(0, from).join("");
    for (const w of all.slice(from, count)) {
      const s = document.createElement("span");
      s.className = "k-stream__word";
      s.textContent = w;
      root.append(s);
    }
    this.seen = count;
    if (bool(this, "cursor", true) && typing) root.insertAdjacentHTML("beforeend", '<span class="k-stream__cursor" aria-hidden="true"></span>');
    root.insertAdjacentHTML("beforeend", '<span class="k-sr-only" aria-live="polite"></span>');
    if (typing) root.setAttribute("aria-busy", "true");
    else root.removeAttribute("aria-busy");
    root.toggleAttribute("data-streaming", typing);
    if (this.typing && !typing) {
      root.querySelector(".k-sr-only")!.textContent = msg().streaming.done;
      emit(this, "kashi-done", {});
    }
    this.typing = typing;
  }
}

// ---------- نمایش کد ----------
const KEYWORDS = new Set(
  ("import export from default const let var function return if else for while do switch case break continue new class extends " +
    "async await try catch finally throw typeof instanceof in of interface type enum implements public private protected static readonly " +
    "def lambda pass elif with as yield None True False self print fn pub use mod impl struct match mut package func go defer select " +
    "true false null undefined void this super echo SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE JOIN ON AND OR NOT ORDER BY GROUP LIMIT").split(" "),
);
const TOKEN = /(\/\/[^\n]*|#(?![{\[])[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d[\d_.]*(?:e[+-]?\d+)?\b)|([A-Za-z_$][\w$]*)/g;

/** رنگ‌آمیزی سبک به شکل تکه‌های [کلاس، متن] */
function tokens(code: string, language = ""): [string, string][] {
  const out: [string, string][] = [];
  const hash = /^(py|python|sh|bash|shell|zsh|yaml|yml|toml|rb|ruby|r)$/i.test(language);
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const [t, comment, str, n, word] = m;
    const i = m.index ?? 0;
    if (comment && comment.startsWith("#") && !hash) continue;
    if (i > last) out.push(["", code.slice(last, i)]);
    out.push([comment ? "comment" : str ? "string" : n ? "number" : word && KEYWORDS.has(word) ? "keyword" : word && code[i + t.length] === "(" ? "fn" : "", t]);
    last = i + t.length;
  }
  if (last < code.length) out.push(["", code.slice(last)]);
  return out;
}
/** «2,4-6» ← شمارهٔ خط‌ها؛ تا آخرین خط کد، وگرنه «1-99999999999» صفحه را قفل می‌کرد */
const lineSet = (v: string | null, last: number) => {
  const s = new Set<number>();
  for (const part of (v ?? "").split(/[\s,]+/)) {
    const [a, b] = part.split("-").map(Number);
    if (!a) continue;
    for (let i = Math.max(1, a); i <= Math.min(b || a, last); i++) s.add(i);
  }
  return s;
};
const WRAP = icon('<path d="M3 5h14M3 10h11a3 3 0 0 1 0 6h-3m0 0 2-2m-2 2 2 2M3 15h4"/>');

/**
 * نمایش کد، همیشه چپ‌به‌راست: کد از ویژگی code یا متن داخل عنصر (معمولاً داخل <template> یا <pre>)،
 * language یا filename برچسب بالا، line-numbers، highlight-lines="2,4-6"، wrap، highlight="false" بدون رنگ و max-height.
 */
export class KashiCodeBlock extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["code", "language", "filename", "line-numbers", "highlight-lines", "wrap", "highlight", "max-height"];
  private source: string | null = null;
  private fig: HTMLElement | null = null;
  private wrapped = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.fig) {
        if (this.source === null && !this.hasAttribute("code")) {
          const t = this.querySelector("template");
          this.source = (t ? (templateNodes(t) === t ? t.textContent! : t.innerHTML) : this.querySelector("pre, code")?.textContent ?? this.textContent ?? "").replace(/^\n/, "");
          // تورفتگی مشترک خط‌ها (از HTML صفحه) برداشته می‌شود
          const lines = this.source.split("\n");
          const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length));
          if (indent > 0 && Number.isFinite(indent)) this.source = lines.map((l) => l.slice(indent)).join("\n");
          if (t && templateNodes(t) !== t) this.source = this.source.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
        }
        this.wrapped = bool(this, "wrap");
        this.fig = document.createElement("figure");
        this.replaceChildren(this.fig);
        this.fig.addEventListener("click", (e) => this.onClick(e));
      }
      this.render();
    });
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "wrap") this.wrapped = next !== null && next !== "false";
    if (this.fig) this.render();
  }
  get code() {
    return (this.getAttribute("code") ?? this.source ?? "").replace(/\n$/, "");
  }
  set code(v: string) {
    this.source = String(v ?? "");
    this.removeAttribute("code");
    if (this.fig) this.render();
  }
  private async onClick(e: Event) {
    const b = (e.target as Element).closest<HTMLButtonElement>("button");
    if (!b) return;
    const B = msg().codeBlock;
    if (b.dataset.act === "wrap") {
      this.wrapped = !this.wrapped;
      this.fig!.toggleAttribute("data-wrap", this.wrapped);
      b.setAttribute("aria-pressed", String(this.wrapped));
    } else if (b.dataset.act === "copy" && (await copyText(this.code))) {
      b.setAttribute("data-done", "");
      b.innerHTML = `${CHECK}<span>${esc(B.copied)}</span>`;
      this.fig!.querySelector(".k-code__tools > .k-sr-only")!.textContent = B.copied;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        b.removeAttribute("data-done");
        b.innerHTML = `${COPY}<span>${esc(B.copy)}</span>`;
        this.fig!.querySelector(".k-code__tools > .k-sr-only")!.textContent = "";
      }, 2000);
      emit(this, "kashi-copy", { value: this.code });
    }
  }
  private render() {
    const B = msg().codeBlock;
    const text = this.code;
    const lang_ = this.getAttribute("language") ?? "";
    const title = this.getAttribute("filename") ?? lang_;
    const numbers = bool(this, "line-numbers");
    const marked = lineSet(this.getAttribute("highlight-lines"), text.split("\n").length);
    const parts = this.getAttribute("highlight") === "false" ? ([["", text]] as [string, string][]) : tokens(text, lang_);
    const lines: string[] = [""];
    for (const [cls, t] of parts) {
      t.split("\n").forEach((seg, j) => {
        if (j) lines.push("");
        if (seg) lines[lines.length - 1] += cls ? `<span class="k-code__t-${cls}">${esc(seg)}</span>` : esc(seg);
      });
    }
    const max = this.getAttribute("max-height");
    const fig = this.fig!;
    fig.className = "k-code";
    fig.toggleAttribute("data-wrap", this.wrapped);
    fig.innerHTML = `<figcaption class="k-code__head"><span class="k-code__lang" dir="ltr">${esc(title || B.lines(num(this, lines.length)))}</span><span class="k-code__tools"><button type="button" class="k-code__btn" data-act="wrap" aria-label="${esc(B.wrap)}" aria-pressed="${this.wrapped}">${WRAP}</button><button type="button" class="k-code__btn" data-act="copy">${COPY}<span>${esc(B.copy)}</span></button><span class="k-sr-only" aria-live="polite"></span></span></figcaption><pre class="k-code__pre" dir="ltr" tabindex="0"${lang_ ? ` aria-label="${esc(B.code(lang_))}"` : ""}${max ? ` style="max-block-size: ${esc(max)}"` : ""}><code>${lines.map((l, i) => `<span class="k-code__line"${marked.has(i + 1) ? " data-marked" : ""}>${numbers ? `<span class="k-code__num" aria-hidden="true">${i + 1}</span>` : ""}<span class="k-code__text">${l || " "}</span></span>`).join("")}</code></pre>`;
  }
}

define("kashi-chat", KashiChat, "block");
define("kashi-chat-message", KashiChatMessage, "contents");
define("kashi-typing-indicator", KashiTypingIndicator, "contents");
define("kashi-chat-composer", KashiChatComposer, "block");
define("kashi-streaming-text", KashiStreamingText, "block");
define("kashi-code-block", KashiCodeBlock, "block");

