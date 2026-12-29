import {
  diffHunks, diffLines, diffStats, EMOJI_CATEGORIES, emojiList, formatJalali, fromISODate, getIranHoliday, jalaliMonthLength, jalaliWeekday,
  persianFilter, searchEmoji, toGregorian, toISODate, toJalali, type EmojiCategory, type EmojiItem,
} from "@kashi-ui/persian";
import { afterParse, bool, calendarNames, define, digitsOf, emit, esc, fieldHTML, HTMLBase, ICONS, lang, msg, num, uid, hostClass } from "./base.js";
import { jsonAttr, templateNodes, toList } from "./parts.js";

// ---------- Mention ----------

export interface MentionOptionData {
  id: string;
  label: string;
  description?: string;
  keywords?: string[];
}

/**
 * ورودی متن با اشاره (@): با نوشتن @ فهرست افراد باز می‌شود و جستجوی فارسی دارد. افراد با element.options
 * (آرایه یا تابعی که Promise برمی‌گرداند). الگوی combobox با aria-activedescendant: ↑↓، Enter یا Tab درج، Esc بستن.
 * رویداد kashi-change با { value, mentions } و kashi-mention با { option }.
 */
export class KashiMentionInput extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["label", "hint", "error", "placeholder", "rows", "required", "disabled", "name", "trigger"];
  private opts: MentionOptionData[] | ((q: string) => Promise<MentionOptionData[]>) = [];
  private area: HTMLTextAreaElement | null = null;
  private list: HTMLUListElement | null = null;
  private live: HTMLElement | null = null;
  private results: MentionOptionData[] = [];
  private active = 0;
  private query: { start: number; text: string } | null = null;
  private picked: { id: string; label: string }[] = [];
  private key = uid("kashi-mention");
  private timer: ReturnType<typeof setTimeout> | undefined;
  private initial = "";

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected || this.area) return;
      this.initial ||= this.textContent?.trim() ?? "";
      this.build();
    });
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
  }
  attributeChangedCallback() {
    if (this.area) {
      const v = this.area.value;
      this.area = null;
      this.initial = v;
      this.build();
    }
  }
  get options() {
    return this.opts;
  }
  set options(v) {
    this.opts = toList(v);
  }
  get value() {
    return this.area?.value ?? this.initial;
  }
  set value(v: string) {
    if (this.area) this.area.value = v;
    else this.initial = v;
  }
  get mentions() {
    // «@علی» داخل «@علیرضا» حساب نمی‌شود: برچسب‌های بلندتر اول از متن برداشته می‌شوند
    let rest = this.value;
    const left = new Set<unknown>();
    for (const m of [...this.picked].sort((a, b) => b.label.length - a.label.length)) {
      const tag = `${this.trigger}${m.label}`;
      if (!rest.includes(tag)) continue;
      left.add(m);
      rest = rest.split(tag).join("\n");
    }
    return this.picked.filter((m) => left.has(m));
  }
  private get trigger() {
    return this.getAttribute("trigger") || "@";
  }

  private build() {
    const M = msg().mention;
    const id = this.key;
    const hint = this.getAttribute("hint") ?? M.hint;
    const error = this.getAttribute("error");
    this.innerHTML = fieldHTML({
      id,
      label: this.getAttribute("label") ?? "",
      required: this.hasAttribute("required"),
      control: `<div class="k-mention"><div class="k-input k-input--textarea"><textarea id="${id}" class="k-input__control" rows="${Number(this.getAttribute("rows")) || 3}" role="combobox" aria-autocomplete="list" aria-expanded="false"${this.getAttribute("placeholder") ? ` placeholder="${esc(this.getAttribute("placeholder"))}"` : ""}${this.hasAttribute("required") ? " required" : ""}${this.hasAttribute("disabled") ? " disabled" : ""}${this.getAttribute("name") ? ` name="${esc(this.getAttribute("name"))}"` : ""}${error ? ' aria-invalid="true"' : ""} aria-describedby="${error ? `${id}-error ` : ""}${id}-hint"></textarea></div><ul id="${id}-list" role="listbox" aria-label="${esc(M.suggestions)}" class="k-listbox k-mention__list" hidden></ul><span class="k-sr-only" aria-live="polite"></span></div>`,
    });
    const field = this.firstElementChild as HTMLElement;
    field.insertAdjacentHTML("beforeend", `<div class="k-field__hint-row"><div class="k-field__hints">${error ? `<p class="k-hint k-hint--error" id="${id}-error">${esc(error)}</p>` : ""}<p class="k-hint" id="${id}-hint">${esc(hint)}</p></div></div>`);
    this.area = this.querySelector("textarea");
    this.list = this.querySelector("[role=listbox]");
    this.live = this.querySelector("[aria-live]");
    const a = this.area!;
    a.value = this.initial;
    a.addEventListener("input", () => {
      this.readQuery();
      emit(this, "kashi-change", { value: a.value, mentions: this.mentions });
    });
    a.addEventListener("click", () => this.readQuery());
    a.addEventListener("blur", () => this.close());
    a.addEventListener("keydown", (e) => {
      if (this.list!.hidden) return;
      if (e.key === "ArrowDown" && this.results.length) this.setActive((this.active + 1) % this.results.length);
      else if (e.key === "ArrowUp" && this.results.length) this.setActive((this.active - 1 + this.results.length) % this.results.length);
      else if ((e.key === "Enter" || e.key === "Tab") && !e.shiftKey && this.results[this.active]) this.insert(this.results[this.active]);
      else if (e.key === "Escape") this.close();
      else return;
      e.preventDefault();
    });
    this.list!.addEventListener("pointerdown", (e) => e.preventDefault());
    this.list!.addEventListener("click", (e) => {
      const li = (e.target as HTMLElement).closest<HTMLElement>("[data-index]");
      if (li) this.insert(this.results[Number(li.dataset.index)]);
    });
  }
  private readQuery() {
    const a = this.area!;
    const before = a.value.slice(0, a.selectionStart ?? a.value.length);
    const at = before.lastIndexOf(this.trigger);
    const q = at >= 0 ? before.slice(at + this.trigger.length) : "";
    if (at < 0 || (at > 0 && !/\s/.test(before[at - 1])) || q.length > 30 || /[\n@]/.test(q) || /\s{2}/.test(q)) return this.close();
    this.query = { start: at, text: q };
    clearTimeout(this.timer);
    if (Array.isArray(this.opts)) {
      this.results = persianFilter(this.opts, q, (o) => [o.label, o.description ?? "", ...(o.keywords ?? [])].join(" ")).slice(0, 8);
      this.paint(false);
    } else {
      const fn = this.opts;
      this.paint(true);
      this.timer = setTimeout(() => {
        fn(q).then((r) => {
          if (this.query?.text !== q) return;
          this.results = r.slice(0, 8);
          this.paint(false);
        }, () => {
          if (this.query?.text !== q) return;
          this.results = [];
          this.paint(false);
        });
      }, 200);
    }
  }
  private paint(loading: boolean) {
    const M = msg().mention;
    const l = this.list!;
    this.active = 0;
    l.innerHTML = this.results.length && !loading
      ? this.results.map((o, i) => `<li id="${this.key}-o${i}" role="option" class="k-option" data-index="${i}" aria-selected="${i === 0}"${i === 0 ? " data-active" : ""}><span class="k-option__body"><span>${esc(o.label)}</span>${o.description ? `<span class="k-option__desc">${esc(o.description)}</span>` : ""}</span></li>`).join("")
      : `<li role="presentation" class="k-mention__status">${esc(loading ? M.loading : M.noResults)}</li>`;
    l.hidden = false;
    this.area!.setAttribute("aria-expanded", "true");
    this.area!.setAttribute("aria-controls", l.id);
    if (this.results.length && !loading) this.area!.setAttribute("aria-activedescendant", `${this.key}-o0`);
    else this.area!.removeAttribute("aria-activedescendant");
    this.live!.textContent = loading ? M.loading : this.results.length ? M.count(num(this, this.results.length)) : M.noResults;
  }
  private setActive(i: number) {
    this.active = i;
    this.list!.querySelectorAll<HTMLElement>("[role=option]").forEach((o, j) => {
      o.setAttribute("aria-selected", String(j === i));
      o.toggleAttribute("data-active", j === i);
    });
    this.area!.setAttribute("aria-activedescendant", `${this.key}-o${i}`);
  }
  private close() {
    this.query = null;
    if (!this.list) return;
    this.list.hidden = true;
    // وقتی فیلدِ فوکوس‌شده دوباره ساخته می‌شود، blur پیش از آمدن textarea تازه می‌رسد
    this.area?.setAttribute("aria-expanded", "false");
    this.area?.removeAttribute("aria-controls");
    this.area?.removeAttribute("aria-activedescendant");
  }
  private insert(o: MentionOptionData) {
    if (!this.query) return;
    const a = this.area!;
    const caret = a.selectionStart ?? a.value.length;
    a.value = `${a.value.slice(0, this.query.start)}${this.trigger}${o.label} ${a.value.slice(caret)}`;
    const pos = this.query.start + this.trigger.length + o.label.length + 1;
    a.setSelectionRange(pos, pos);
    this.picked = [...this.picked.filter((m) => m.id !== o.id), { id: o.id, label: o.label }];
    this.close();
    this.live!.textContent = msg().mention.mentioned(o.label);
    emit(this, "kashi-mention", { option: o });
    emit(this, "kashi-change", { value: a.value, mentions: this.mentions });
  }
}

// ---------- Emoji picker ----------

const CAT_ICON: Record<string, string> = { recent: "🕘", smileys: "😀", people: "👋", nature: "🌿", food: "🍉", activity: "⚽", travel: "✈️", objects: "💡", symbols: "❤️", flags: "🏳️" };

/**
 * انتخاب اموجی با جستجوی فارسی («قلب»، «هندوانه»، «تشکر») یا انگلیسی. نام فارسی هر اموجی خوانده می‌شود.
 * اموجی‌های اخیر در localStorage (recent-key، یا recent-key="" برای خاموش). categories="smileys,food" دسته‌ها را محدود می‌کند.
 * فقط یک اموجی در Tab است و کلیدهای جهت در شبکه حرکت می‌کنند. رویداد kashi-select با { emoji, name, item }.
 */
export class KashiEmojiPicker extends HTMLBase {
  static observedAttributes = ["categories", "recent-key", "inline"];
  private query = "";
  private key = uid("kashi-emoji");
  private built = false;
  private custom: EmojiItem[] | null = null;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      this.built = true;
      this.render();
    });
  }
  attributeChangedCallback() {
    if (this.built) this.render();
  }
  /** فهرست سفارشی به‌جای فهرست کاشی */
  get items() {
    return this.custom ?? emojiList();
  }
  set items(v: EmojiItem[]) {
    this.custom = toList(v);
    if (this.built) this.render();
  }
  private cats(): EmojiCategory[] {
    const a = this.getAttribute("categories");
    return a ? (a.split(",").map((s) => s.trim()) as EmojiCategory[]).filter((c) => EMOJI_CATEGORIES.includes(c)) : [...EMOJI_CATEGORIES];
  }
  private recentKey() {
    const k = this.getAttribute("recent-key");
    return k === null ? "kashi-emoji-recent" : k;
  }
  private recent(): string[] {
    const k = this.recentKey();
    if (!k) return [];
    try {
      const v = JSON.parse(localStorage.getItem(k) ?? "[]");
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  }
  private name = (e: EmojiItem) => (lang() === "en" ? e.en : e.name);

  private render() {
    const E = msg().emoji;
    const cats = this.cats();
    const all = this.items.filter((e) => cats.includes(e.category));
    hostClass(this, "k-emoji" + (this.hasAttribute("inline") ? " k-emoji--inline" : ""));
    this.setAttribute("role", "group");
    this.setAttribute("aria-label", E.label);
    const rec = this.recent();
    const tabs = [...(rec.length ? ["recent"] : []), ...cats];
    this.innerHTML = `<div class="k-emoji__search"><div class="k-input k-input--sm"><input class="k-input__control" type="search" aria-label="${esc(E.search)}" placeholder="${esc(E.search)}" aria-controls="${this.key}-body"></div></div><div class="k-emoji__tabs">${tabs
      .map((t) => { const l = t === "recent" ? E.recent : E.categories[t as EmojiCategory]; return `<button type="button" class="k-emoji__tab" data-tab="${t}" aria-label="${esc(l)}" title="${esc(l)}"><span aria-hidden="true">${CAT_ICON[t]}</span></button>`; })
      .join("")}</div><div class="k-emoji__body" id="${this.key}-body"></div><div class="k-emoji__preview" aria-hidden="true"><span>${esc(E.label)}</span></div><span class="k-sr-only" aria-live="polite"></span>`;
    const input = this.querySelector<HTMLInputElement>("input")!;
    input.value = this.query;
    const body = this.querySelector<HTMLElement>(".k-emoji__body")!;
    const live = this.querySelector<HTMLElement>("[aria-live]")!;
    const preview = this.querySelector<HTMLElement>(".k-emoji__preview")!;
    const byEmoji = new Map(all.map((e) => [e.emoji, e]));

    const paint = () => {
      const q = this.query.trim();
      const sections = q
        ? [{ key: "results", title: "", list: searchEmoji(q, all) }]
        : [
            ...(rec.length ? [{ key: "recent", title: E.recent, list: rec.map((x) => byEmoji.get(x)).filter((x): x is EmojiItem => !!x) }] : []),
            ...cats.map((c) => ({ key: c as string, title: E.categories[c], list: all.filter((e) => e.category === c) })),
          ];
      let first = true;
      body.innerHTML = sections.filter((s) => s.list.length).map((s) => `<section${s.title ? ` aria-labelledby="${this.key}-${s.key}"` : ` aria-label="${esc(E.results(num(this, s.list.length)))}"`}>${s.title ? `<h3 id="${this.key}-${s.key}" class="k-emoji__heading" data-section="${s.key}">${esc(s.title)}</h3>` : ""}<ul class="k-emoji__grid">${s.list
        .map((e) => { const t = first ? 0 : -1; first = false; return `<li><button type="button" class="k-emoji__cell" tabindex="${t}" data-emoji="${esc(e.emoji)}" aria-label="${esc(this.name(e))}">${e.emoji}</button></li>`; })
        .join("")}</ul></section>`).join("") || `<p class="k-emoji__empty">${esc(E.noResults)}</p>`;
      (this.querySelector<HTMLElement>(".k-emoji__tabs")!).hidden = !!q;
      if (q) { const n = sections[0].list.length; live.textContent = n ? E.results(num(this, n)) : E.noResults; }
    };
    paint();

    const cells = () => [...body.querySelectorAll<HTMLButtonElement>(".k-emoji__cell")];
    const focusCell = (el?: HTMLButtonElement) => {
      if (!el) return;
      cells().forEach((c) => { c.tabIndex = c === el ? 0 : -1; c.toggleAttribute("data-active", c === el); });
      el.focus();
      el.scrollIntoView?.({ block: "nearest" });
    };
    const show = (el: HTMLElement) => {
      const e = byEmoji.get(el.dataset.emoji!) ?? all.find((x) => x.emoji === el.dataset.emoji);
      if (e) preview.innerHTML = `<span class="k-emoji__preview-glyph">${e.emoji}</span><span>${esc(this.name(e))}</span>`;
    };
    input.addEventListener("input", () => { this.query = input.value; paint(); });
    input.addEventListener("keydown", (e) => {
      const f = cells()[0];
      if (!(e.key === "ArrowDown" || (e.key === "Enter" && this.query))) return;
      e.preventDefault(); // Enter بی‌نتیجه هم فرم بیرونی را نمی‌فرستد
      if (!f) return;
      if (e.key === "Enter") f.click();
      else focusCell(f);
    });
    this.querySelectorAll<HTMLButtonElement>(".k-emoji__tab").forEach((b) => b.addEventListener("click", () => {
      const h = body.querySelector<HTMLElement>(`[data-section="${b.dataset.tab}"]`);
      if (h) body.scrollTop = h.offsetTop - body.offsetTop;
      this.querySelectorAll(".k-emoji__tab").forEach((x) => x.toggleAttribute("aria-current", x === b));
      b.setAttribute("aria-current", "true");
    }));
    body.addEventListener("focusin", (e) => (e.target as HTMLElement).matches(".k-emoji__cell") && show(e.target as HTMLElement));
    body.addEventListener("pointerover", (e) => { const c = (e.target as HTMLElement).closest<HTMLElement>(".k-emoji__cell"); if (c) show(c); });
    body.addEventListener("click", (e) => {
      const c = (e.target as HTMLElement).closest<HTMLElement>(".k-emoji__cell");
      if (!c) return;
      const item = byEmoji.get(c.dataset.emoji!) ?? all.find((x) => x.emoji === c.dataset.emoji)!;
      const k = this.recentKey();
      if (k) try { localStorage.setItem(k, JSON.stringify([item.emoji, ...this.recent().filter((x) => x !== item.emoji)].slice(0, 24))); } catch { /* حالت خصوصی */ }
      live.textContent = E.picked(this.name(item));
      emit(this, "kashi-select", { emoji: item.emoji, name: this.name(item), item });
    });
    body.addEventListener("keydown", (e) => {
      const list = cells();
      const i = list.indexOf(e.target as HTMLButtonElement);
      if (i < 0) return;
      const rtl = getComputedStyle(this).direction === "rtl";
      const vertical = (dir: 1 | -1) => {
        const x = list[i].getBoundingClientRect().left;
        let j = i + dir;
        while (list[j] && list[j].offsetTop === list[i].offsetTop) j += dir;
        const top = list[j]?.offsetTop;
        let best: HTMLButtonElement | undefined;
        for (; list[j] && list[j].offsetTop === top; j += dir) if (!best || Math.abs(list[j].getBoundingClientRect().left - x) < Math.abs(best.getBoundingClientRect().left - x)) best = list[j];
        return best;
      };
      let next: HTMLButtonElement | undefined;
      if (e.key === "ArrowRight") next = list[i + (rtl ? -1 : 1)];
      else if (e.key === "ArrowLeft") next = list[i + (rtl ? 1 : -1)];
      else if (e.key === "ArrowDown") next = vertical(1);
      else if (e.key === "ArrowUp") { next = vertical(-1); if (!next) { e.preventDefault(); input.focus(); return; } }
      else if (e.key === "Home") next = list[0];
      else if (e.key === "End") next = list[list.length - 1];
      else return;
      e.preventDefault();
      focusCell(next);
    });
  }
}

// ---------- Date + time ----------

/**
 * تاریخ شمسی و ساعت با هم برای نوبت‌دهی و رزرو: kashi-date-picker و kashi-time-input زیر یک fieldset با legend (label).
 * value رشتهٔ ISO محلی مثل 2026-12-15T10:30 است. min و max برای تاریخ، min-time و max-time برای ساعت، step به دقیقه.
 * رویداد kashi-change با { value, date }.
 */
export class KashiDateTimePicker extends HTMLBase {
  static observedAttributes = ["label", "hint", "error", "value", "min", "max", "min-time", "max-time", "step", "required", "disabled", "name", "digits", "default-time"];
  private built = false;
  private date = "";
  private time = "";
  private key = uid("kashi-datetime");
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      this.read(this.getAttribute("value"));
      this.built = true;
      this.render();
    });
  }
  attributeChangedCallback(name: string, old: string | null, next: string | null) {
    if (!this.built || old === next) return;
    if (name === "value") this.read(next);
    this.render();
  }
  private read(v: string | null) {
    const m = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/.exec(v ?? "");
    this.date = m?.[1] ?? "";
    this.time = m?.[2] ?? "";
  }
  get value() {
    return this.date ? `${this.date}T${this.time || this.getAttribute("default-time") || "09:00"}` : "";
  }
  set value(v: string) {
    this.setAttribute("value", v);
  }
  /** همان مقدار به شکل Date */
  get valueAsDate(): Date | null {
    if (!this.date) return null;
    const d = fromISODate(this.date);
    if (!d) return null;
    const [h, m] = (this.time || this.getAttribute("default-time") || "09:00").split(":").map(Number);
    d.setHours(h, m, 0, 0);
    return d;
  }
  private render() {
    const D = msg().dateTime;
    const a = (n: string) => (this.getAttribute(n) !== null ? ` ${n.replace("-time", "")}="${esc(this.getAttribute(n))}"` : "");
    const error = this.getAttribute("error");
    const hint = this.getAttribute("hint");
    const req = this.hasAttribute("required") ? " required" : "";
    const digits = this.getAttribute("digits") ? ` digits="${esc(this.getAttribute("digits"))}"` : "";
    this.innerHTML = `<fieldset class="k-datetime"${this.hasAttribute("disabled") ? " disabled" : ""}${error || hint ? ` aria-describedby="${this.key}-msg"` : ""}>${this.getAttribute("label") ? `<legend class="k-datetime__legend">${esc(this.getAttribute("label"))}${req ? '<span class="k-label__required" aria-hidden="true">*</span>' : ""}</legend>` : ""}<div class="k-datetime__row"><kashi-date-picker label="${esc(D.date)}"${a("min")}${a("max")}${req}${digits} value="${esc(this.date)}"></kashi-date-picker><kashi-time-input label="${esc(D.time)}"${a("min-time")}${a("max-time")}${req}${digits} step="${esc(this.getAttribute("step") ?? "15")}" value="${esc(this.time)}"></kashi-time-input></div>${error ? `<p id="${this.key}-msg" class="k-hint k-hint--error">${esc(error)}</p>` : hint ? `<p id="${this.key}-msg" class="k-hint">${esc(hint)}</p>` : ""}<p class="k-datetime__summary" aria-live="polite"></p>${this.getAttribute("name") ? `<input type="hidden" name="${esc(this.getAttribute("name"))}">` : ""}</fieldset>`;
    const dp = this.querySelector("kashi-date-picker")!;
    const ti = this.querySelector("kashi-time-input")!;
    dp.addEventListener("kashi-change", (e) => {
      e.stopPropagation();
      this.date = (e as CustomEvent).detail.value ?? "";
      if (this.date && !this.time) {
        this.time = this.getAttribute("default-time") || "09:00";
        (ti as unknown as { value: string }).value = this.time;
      }
      this.changed();
    });
    ti.addEventListener("kashi-change", (e) => {
      e.stopPropagation();
      this.time = (e as CustomEvent).detail.value ?? "";
      this.changed(false);
    });
    this.summary();
  }
  private summary() {
    const d = this.valueAsDate;
    const s = this.querySelector(".k-datetime__summary");
    const hidden = this.querySelector<HTMLInputElement>("input[type=hidden]");
    if (hidden) hidden.value = this.value;
    if (!s) return;
    const digits = digitsOf(this);
    const hm = this.time || this.getAttribute("default-time") || "09:00";
    s.textContent = d ? msg().dateTime.summary(formatJalali(d, { style: "long", locale: lang(), digits }), num(this, hm)) : "";
  }
  private changed(_fromDate = true) {
    this.summary();
    emit(this, "kashi-change", { value: this.value, date: this.valueAsDate });
  }
}

// ---------- Event calendar ----------

export interface CalendarEventData {
  id: string;
  title: string;
  /** ISO مثل 2026-12-15 یا 2026-12-15T10:00 */
  start: string | Date;
  end?: string | Date;
  allDay?: boolean;
  tone?: "brand" | "success" | "warning" | "error" | "info" | "neutral";
}

const parseWhen = (v: string | Date | undefined): Date | null => {
  if (!v) return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  // زمان سرور با منطقهٔ زمانی (‎…Z یا ‎+03:30) به ساعت کاربر برمی‌گردد؛ پیش‌تر منطقه نادیده گرفته می‌شد
  if (/T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(v)) {
    const at = new Date(v);
    return Number.isNaN(at.getTime()) ? null : at;
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v);
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)) : null;
};
const sod = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addD = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date) => sod(a).getTime() === sod(b).getTime();
const hm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/**
 * تقویم رویدادهای شمسی، نمای ماه (role="grid") یا هفته (view="week")، شروع هفته از شنبه و تعطیلات رسمی (holidays).
 * رویدادها با element.events یا ویژگی events (JSON): [{ id, title, start, end?, allDay?, tone? }]. date ماه یا هفتهٔ نمایش.
 * کلیدهای جهت (RTL) بین روزها، PageUp/PageDown ماه، Enter انتخاب روز. رویدادها kashi-date-click با { date } و kashi-event-click با { event }.
 */
export class KashiEventCalendar extends HTMLBase {
  static observedAttributes = ["events", "view", "date", "holidays", "max-per-day", "now", "heading-level"];
  private data: CalendarEventData[] | null = null;
  private cursor: Date | null = null;
  private focusDay: Date | null = null;
  private expanded: string | null = null;
  private built = false;
  private key = uid("kashi-evcal");
  private refocus = false;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      this.built = true;
      this.render();
    });
  }
  attributeChangedCallback(name: string) {
    if (name === "date") this.cursor = null;
    if (this.built) this.render();
  }
  get events(): CalendarEventData[] {
    return this.data ?? jsonAttr<CalendarEventData[]>(this, "events", []);
  }
  set events(v: CalendarEventData[]) {
    this.data = toList(v);
    if (this.built) this.render();
  }
  private clock = () => parseWhen(this.getAttribute("now") ?? undefined) ?? new Date();
  private current = () => sod(this.cursor ?? parseWhen(this.getAttribute("date") ?? undefined) ?? this.clock());
  private setCursor(d: Date) {
    this.cursor = sod(d);
    emit(this, "kashi-date-change", { date: this.cursor, value: toISODate(this.cursor) });
    this.render();
  }

  private render() {
    const E = msg().eventCalendar;
    const { months, weekdays, weekdaysShort } = calendarNames();
    const digits = digitsOf(this);
    const locale = lang();
    const n = (v: number | string) => num(this, v);
    const view = this.getAttribute("view") === "week" ? "week" : "month";
    const date = this.current();
    const now = this.clock();
    const j = toJalali(date);
    const focus = this.focusDay && (view === "week" || toJalali(this.focusDay).jm === j.jm) ? this.focusDay : date;
    const holidays = bool(this, "holidays", true);
    const max = Number(this.getAttribute("max-per-day")) || 3;
    const level = Math.min(4, Math.max(2, Number(this.getAttribute("heading-level")) || 2));
    const evs = this.events
      // رویدادی که تاریخ شروعش خوانا نیست کنار می‌رود، نه اینکه کل تقویم از کار بیفتد
      .flatMap((e) => {
        const s = parseWhen(e?.start);
        return s ? [{ e, s, en: parseWhen(e.end) ?? (e.allDay ? s : new Date(s.getTime() + 3_600_000)) }] : [];
      })
      .sort((a, b) => Number(!!b.e.allDay) - Number(!!a.e.allDay) || a.s.getTime() - b.s.getTime());
    const onDay = (d: Date) => evs.filter((x) => sod(x.s) <= d && (x.en > d || sod(x.en).getTime() === sod(x.s).getTime() || (!!x.e.allDay && sod(x.en) >= d)));
    const fmt = (d: Date, style: "long" | "full" = "full") => formatJalali(d, { style, locale, digits });
    const when = (x: (typeof evs)[number]) => (x.e.allDay ? (sameDay(x.s, x.en) ? E.allDay : E.range(fmt(x.s, "long"), fmt(x.en, "long"))) : E.range(n(hm(x.s)), n(hm(x.en))));
    const evBtn = (x: (typeof evs)[number], tab: number, style = "") =>
      `<button type="button" class="k-evcal__event"${x.e.tone && x.e.tone !== "brand" ? ` data-tone="${esc(x.e.tone)}"` : ""} data-event="${esc(x.e.id)}" tabindex="${tab}" aria-label="${esc(E.event(x.e.title, when(x)))}"${style ? ` style="${style}"` : ""}>${!x.e.allDay && view === "month" ? `<span class="k-evcal__event-time" aria-hidden="true">${n(hm(x.s))}</span>` : ""}<span class="k-evcal__event-label" aria-hidden="true">${esc(x.e.title)}</span></button>`;

    const days = view === "week"
      ? Array.from({ length: 7 }, (_, i) => addD(addD(date, -jalaliWeekday(date)), i))
      : (() => {
          const first = toGregorian(j.jy, j.jm, 1);
          const start = addD(first, -jalaliWeekday(first));
          const weeks = Math.ceil((jalaliWeekday(first) + jalaliMonthLength(j.jy, j.jm)) / 7);
          return Array.from({ length: weeks * 7 }, (_, i) => addD(start, i));
        })();
    const title = view === "month" ? `${months[j.jm - 1]} ${n(j.jy)}` : E.range(fmt(days[0], "long"), fmt(days[6], "long"));
    const todayShown = days.some((d) => sameDay(d, now)) && (view === "week" || toJalali(now).jm === j.jm);
    const header = `<div class="k-evcal__header"><h${level} class="k-evcal__title" id="${this.key}-title" aria-live="polite">${esc(title)}</h${level}><div class="k-evcal__nav"><button type="button" class="k-btn k-btn--tertiary k-btn--sm k-btn--icon" data-nav="-1" aria-label="${esc(view === "week" ? E.prevWeek : E.prevMonth)}">${ICONS.prev}</button><button type="button" class="k-btn k-btn--secondary k-btn--sm" data-nav="0" aria-pressed="${todayShown}">${esc(E.today)}</button><button type="button" class="k-btn k-btn--tertiary k-btn--sm k-btn--icon" data-nav="1" aria-label="${esc(view === "week" ? E.nextWeek : E.nextMonth)}">${ICONS.next}</button></div></div>`;

    let body: string;
    if (view === "week") {
      body = `<div class="k-evcal__grid" role="group" aria-labelledby="${this.key}-title"><ul class="k-evcal__agenda" style="margin:0;padding:0;list-style:none">${days
        .map((d) => {
          const list = onDay(d);
          const hol = holidays ? getIranHoliday(d, { locale }) : null;
          return `<li class="k-evcal__day" style="min-block-size:auto;border-inline-start:0"${sameDay(d, now) ? " data-today" : ""}${hol ? " data-holiday" : ""}><span class="k-evcal__date" style="align-self:auto">${esc(weekdaysShort[jalaliWeekday(d)])} ${n(toJalali(d).jd)}</span><span class="k-sr-only">${esc(fmt(d))}${hol ? `، ${esc(E.holiday)}` : ""}</span>${list.length ? list.map((x) => evBtn(x, 0)).join("") : `<span class="k-evcal__event-time">${esc(E.noEvents)}</span>`}</li>`;
        })
        .join("")}</ul></div>`;
    } else {
      const rows: string[] = [];
      for (let w = 0; w < days.length / 7; w++) {
        rows.push(`<div class="k-evcal__week" role="row">${days.slice(w * 7, w * 7 + 7).map((d) => {
          const list = onDay(d);
          const k = toISODate(d);
          const shown = this.expanded === k ? list : list.slice(0, max);
          const hidden = list.length - shown.length;
          const hol = holidays ? getIranHoliday(d, { locale }) : null;
          const isF = sameDay(d, focus);
          const label = [fmt(d), hol ? `${E.holiday}${hol !== weekdays[6] ? `: ${hol}` : ""}` : null, list.length ? E.events(n(list.length)) : E.noEvents].filter(Boolean).join(msg().common.list);
          return `<div role="gridcell" class="k-evcal__day" data-day="${k}"${toJalali(d).jm !== j.jm ? " data-outside" : ""}${sameDay(d, now) ? ' data-today aria-current="date"' : ""}${hol ? " data-holiday" : ""} tabindex="${isF ? 0 : -1}"><span class="k-evcal__date"><span aria-hidden="true">${n(toJalali(d).jd)}</span><span class="k-sr-only">${esc(label)}</span></span>${shown.map((x) => evBtn(x, isF ? 0 : -1)).join("")}${hidden > 0 ? `<button type="button" class="k-evcal__more" data-more="${k}" tabindex="${isF ? 0 : -1}">${esc(E.more(n(hidden)))}</button>` : ""}</div>`;
        }).join("")}</div>`);
      }
      body = `<div class="k-evcal__grid" role="grid" aria-labelledby="${this.key}-title"><div class="k-evcal__weekdays" role="row">${weekdays.map((w, i) => `<div role="columnheader" class="k-evcal__weekday" aria-label="${esc(w)}"><span aria-hidden="true">${esc(weekdaysShort[i])}</span></div>`).join("")}</div>${rows.join("")}</div>`;
    }
    hostClass(this, "k-evcal");
    this.dataset.view = view;
    this.innerHTML = header + body;

    this.querySelectorAll<HTMLButtonElement>("[data-nav]").forEach((b) => b.addEventListener("click", () => {
      const dir = Number(b.dataset.nav);
      if (!dir) return this.setCursor(now);
      if (view === "week") return this.setCursor(addD(date, dir * 7));
      const m = j.jm + dir, y = j.jy + (m < 1 ? -1 : m > 12 ? 1 : 0), mm = ((m - 1 + 12) % 12) + 1;
      this.setCursor(toGregorian(y, mm, Math.min(j.jd, jalaliMonthLength(y, mm))));
    }));
    const byId = new Map(this.events.map((e) => [e.id, e]));
    this.querySelectorAll<HTMLElement>("[data-event]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      emit(this, "kashi-event-click", { event: byId.get(b.dataset.event!) });
    }));
    this.querySelectorAll<HTMLElement>("[data-more]").forEach((b) => b.addEventListener("click", (e) => {
      e.stopPropagation();
      this.expanded = b.dataset.more!;
      this.render();
    }));
    const grid = this.querySelector<HTMLElement>("[role=grid]");
    if (!grid) return;
    grid.addEventListener("click", (e) => {
      const c = (e.target as HTMLElement).closest<HTMLElement>("[data-day]");
      if (!c) return;
      const d = fromISODate(c.dataset.day!)!;
      this.focusDay = d;
      emit(this, "kashi-date-click", { date: d, value: c.dataset.day });
    });
    grid.addEventListener("keydown", (e) => {
      const c = e.target as HTMLElement;
      if (!c.matches("[data-day]")) return;
      const f = fromISODate(c.dataset.day!)!;
      const rtl = getComputedStyle(this).direction === "rtl";
      let next: Date | null = null;
      if (e.key === "ArrowRight") next = addD(f, rtl ? -1 : 1);
      else if (e.key === "ArrowLeft") next = addD(f, rtl ? 1 : -1);
      else if (e.key === "ArrowDown") next = addD(f, 7);
      else if (e.key === "ArrowUp") next = addD(f, -7);
      else if (e.key === "Home") next = addD(f, -jalaliWeekday(f));
      else if (e.key === "End") next = addD(f, 6 - jalaliWeekday(f));
      else if (e.key === "PageDown" || e.key === "PageUp") {
        const fj = toJalali(f), m = fj.jm + (e.key === "PageDown" ? 1 : -1), y = fj.jy + (m < 1 ? -1 : m > 12 ? 1 : 0), mm = ((m - 1 + 12) % 12) + 1;
        next = toGregorian(y, mm, Math.min(fj.jd, jalaliMonthLength(y, mm)));
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        emit(this, "kashi-date-click", { date: f, value: c.dataset.day });
        return;
      } else return;
      e.preventDefault();
      this.focusDay = next;
      const target = grid.querySelector<HTMLElement>(`[data-day="${toISODate(next)}"]`);
      if (target && toJalali(next).jm === j.jm) {
        this.render();
        this.querySelector<HTMLElement>(`[data-day="${toISODate(next)}"]`)?.focus();
      } else {
        this.refocus = true;
        this.setCursor(next);
      }
    });
    if (this.refocus) {
      this.refocus = false;
      this.querySelector<HTMLElement>(`[data-day="${toISODate(focus)}"]`)?.focus();
    }
  }
}

// ---------- Diff viewer ----------

/**
 * تفاوت خط‌به‌خط دو متن یا کد (مثل git diff): متن‌ها با element.oldText و element.newText، یا دو فرزند
 * <template data-before> و <template data-after>. layout="split" کنار هم؛ context خط‌های بدون تغییر دور هر تغییر.
 * خط افزوده و حذف‌شده جز رنگ + و − دارند و صفحه‌خوان «افزوده» و «حذف‌شده» می‌خواند.
 */
export class KashiDiffViewer extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["heading", "layout", "context", "ignore-whitespace", "line-numbers"];
  private a = "";
  private b = "";
  private opened = new Set<number>();
  private built = false;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      const ta = this.querySelector<HTMLTemplateElement>(":scope > template[data-before]");
      const tb = this.querySelector<HTMLTemplateElement>(":scope > template[data-after]");
      if (ta) this.a = templateNodes(ta).textContent?.replace(/^\n/, "") ?? "";
      if (tb) this.b = templateNodes(tb).textContent?.replace(/^\n/, "") ?? "";
      this.built = true;
      this.render();
    });
  }
  attributeChangedCallback() {
    if (this.built) this.render();
  }
  /** متن قبل (before و after نام متدهای DOM هستند) */
  get oldText() {
    return this.a;
  }
  set oldText(v: string) {
    this.a = String(v ?? "");
    this.opened.clear();
    if (this.built) this.render();
  }
  /** متن بعد */
  get newText() {
    return this.b;
  }
  set newText(v: string) {
    this.b = String(v ?? "");
    this.opened.clear();
    if (this.built) this.render();
  }
  private render() {
    const D = msg().diff;
    const n = (v: number) => num(this, v);
    const split = this.getAttribute("layout") === "split";
    const nums = this.getAttribute("line-numbers") !== "false";
    const ctx = this.getAttribute("context");
    const lines = diffLines(this.a, this.b, { ignoreWhitespace: this.hasAttribute("ignore-whitespace") });
    const hunks = diffHunks(lines, ctx === "all" ? lines.length : Number(ctx ?? 3));
    const st = diffStats(lines);
    const title = this.getAttribute("heading");
    const sign = (k: string, cell = "") => `<td class="k-diff__sign"${cell}><span aria-hidden="true">${k === "add" ? "+" : k === "del" ? "−" : ""}</span>${k === "add" || k === "del" ? `<span class="k-sr-only">${esc(k === "add" ? D.added : D.removed)}: </span>` : ""}</td>`;
    const cols = split ? (nums ? 6 : 4) : nums ? 4 : 2;
    const rows: string[] = [];
    hunks.forEach((h, hi) => {
      if (h.folded && !this.opened.has(hi)) {
        rows.push(`<tr class="k-diff__fold"><td colspan="${cols}"><button type="button" class="k-diff__expand" data-hunk="${hi}">${esc(D.expand(n(h.lines.length)))}</button></td></tr>`);
        return;
      }
      if (!split) {
        for (const l of h.lines) rows.push(`<tr class="k-diff__line" data-kind="${l.kind}">${nums ? `<td class="k-diff__no" aria-hidden="true">${l.oldNo ?? ""}</td><td class="k-diff__no" aria-hidden="true">${l.newNo ?? ""}</td>` : ""}${sign(l.kind)}<td class="k-diff__code">${esc(l.text)}</td></tr>`);
        return;
      }
      const L = h.lines;
      for (let i = 0; i < L.length; ) {
        if (L[i].kind === "same") { rows.push(this.pair(L[i], L[i], nums, sign)); i++; continue; }
        const dels = [], adds = [];
        while (i < L.length && L[i].kind === "del") dels.push(L[i++]);
        while (i < L.length && L[i].kind === "add") adds.push(L[i++]);
        for (let k = 0; k < Math.max(dels.length, adds.length); k++) rows.push(this.pair(dels[k] ?? null, adds[k] ?? null, nums, sign));
      }
    });
    const head = `<div class="k-diff__header">${title ? `<p class="k-diff__title">${esc(title)}</p>` : ""}<span class="k-diff__stat"><span class="k-diff__stat-add" aria-hidden="true">+${n(st.added)}</span> <span class="k-diff__stat-del" aria-hidden="true">−${n(st.removed)}</span><span class="k-sr-only">${esc(D.summary(n(st.added), n(st.removed)))}</span></span></div>`;
    const empty = !st.added && !st.removed;
    this.innerHTML = `<section class="k-diff" data-layout="${split ? "split" : "unified"}" aria-label="${esc(title ?? D.label)}">${head}${empty ? `<p class="k-diff__empty">${esc(D.noChanges)}</p>` : `<div class="k-diff__body" tabindex="0" role="region" aria-label="${esc(title ?? D.label)}"><table class="k-diff__table">${split ? `<caption class="k-sr-only">${esc(`${D.before} / ${D.after}`)}</caption>` : ""}<tbody>${rows.join("")}</tbody></table></div>`}</section>`;
    this.querySelectorAll<HTMLElement>("[data-hunk]").forEach((b) => b.addEventListener("click", () => {
      const held = document.activeElement === b;
      this.opened.add(Number(b.dataset.hunk));
      this.render();
      if (held) this.querySelector<HTMLElement>(".k-diff__body")?.focus({ preventScroll: true });
    }));
  }
  private pair(a: { kind: string; text: string; oldNo: number | null } | null, b: { kind: string; text: string; newNo: number | null } | null, nums: boolean, sign: (k: string, cell?: string) => string) {
    const half = (l: { kind: string; text: string } | null, no: number | null, start: boolean) => {
      const k = l ? l.kind : "empty";
      return `${nums ? `<td class="k-diff__no" aria-hidden="true" data-kind="${k}">${no ?? ""}</td>` : ""}${l ? sign(l.kind, ` data-kind="${k}"`) : `<td class="k-diff__sign" data-kind="empty"></td>`}<td class="k-diff__code${start ? " k-diff__half-start" : ""}" data-kind="${k}">${esc(l?.text ?? "")}</td>`;
    };
    return `<tr class="k-diff__line">${half(a, a?.oldNo ?? null, true)}${half(b, b?.newNo ?? null, false)}</tr>`;
  }
}

// ---------- JSON viewer ----------

const IDENT = /^[A-Za-z_$][\w$]*$/;
const childPath = (p: string, k: string | number) => (typeof k === "number" ? `${p}[${k}]` : IDENT.test(k) ? `${p}.${k}` : `${p}[${JSON.stringify(k)}]`);
const branchy = (v: unknown): v is object => typeof v === "object" && v !== null;
const kids = (v: object): [string | number, unknown][] => (Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v));

/**
 * نمایش درختی JSON (role="tree"): داده با element.data، یا متن JSON داخل عنصر یا ویژگی json.
 * expand-depth سطح‌های باز از اول (پیش‌فرض ۱)، heading عنوان، no-copy بدون کپی مسیر.
 * ↑↓ بین گره‌ها، → باز یا فرزند، ← بسته یا والد، Home/End، * باز کردن هم‌سطح‌ها. رویداد kashi-copy با { path }.
 */
export class KashiJsonViewer extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["json", "heading", "expand-depth", "root-name", "no-copy", "no-controls"];
  private value: unknown = undefined;
  private ok = true;
  private hasData = false;
  private open = new Set<string>();
  private active = "";
  private built = false;

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      // با جابه‌جا شدن در صفحه دوباره صدا زده می‌شود؛ آن وقت متن عنصر دیگر JSON نیست، خود درخت است
      if (!this.hasData && !this.built) this.parse(this.getAttribute("json") ?? this.textContent ?? "");
      this.built = true;
      this.render();
    });
  }
  attributeChangedCallback(name: string) {
    if (name === "json" && this.built && !this.hasData) this.parse(this.getAttribute("json") ?? "");
    if (this.built && /^(expand-depth|root-name)$/.test(name)) this.resetOpen();
    if (this.built) this.render();
  }
  get data() {
    return this.value;
  }
  set data(v: unknown) {
    this.hasData = true;
    this.ok = true;
    this.value = v;
    this.resetOpen();
    if (this.built) this.render();
  }
  private root = () => this.getAttribute("root-name") || "$";
  private parse(text: string) {
    try {
      this.value = JSON.parse(text.trim() || "null");
      this.ok = true;
    } catch {
      this.ok = false;
    }
    this.resetOpen();
  }
  private resetOpen() {
    this.open = new Set();
    const max = Number(this.getAttribute("expand-depth") ?? 1);
    const walk = (v: unknown, p: string, d: number) => {
      if (!branchy(v) || d >= max) return;
      this.open.add(p);
      for (const [k, c] of kids(v)) walk(c, childPath(p, k), d + 1);
    };
    walk(this.value, this.root(), 0);
    this.active = this.root();
  }
  private render() {
    const J = msg().json;
    const title = this.getAttribute("heading");
    const copy = !this.hasAttribute("no-copy");
    const n = (v: number) => num(this, v);
    const scalar = (v: unknown) =>
      typeof v === "string" ? `<span class="k-json__string">${esc(JSON.stringify(v.length > 200 ? `${v.slice(0, 200)}…` : v))}</span>`
      : typeof v === "number" ? `<span class="k-json__number">${v}</span>`
      : typeof v === "boolean" ? `<span class="k-json__boolean">${v}</span>`
      : `<span class="k-json__null">null</span>`;
    const node = (k: string | number | null, v: unknown, p: string, d: number): string => {
      const br = branchy(v);
      const isOpen = br && this.open.has(p);
      const ch = br ? kids(v) : [];
      const arr = Array.isArray(v);
      const twisty = br ? `<span class="k-json__twisty" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 2.5 3.5 3.5-3.5 3.5"/></svg></span>` : `<span class="k-json__twisty" aria-hidden="true"></span>`;
      const key = k === null ? "" : `<span class="k-json__key">${esc(typeof k === "number" ? k : JSON.stringify(k))}</span><span class="k-json__punct">:</span>`;
      const val = br ? `<span class="k-json__punct">${arr ? "[" : "{"}</span>${isOpen ? "" : `<span class="k-json__summary">${esc(arr ? J.items(n(ch.length)) : J.keys(n(ch.length)))}</span><span class="k-json__punct">${arr ? "]" : "}"}</span>`}` : scalar(v);
      return `<li role="treeitem" data-path="${esc(p)}" aria-level="${d + 1}"${br ? ` aria-expanded="${isOpen}"` : ""} tabindex="${p === this.active ? 0 : -1}"><div class="k-json__row" style="--_depth:${d}">${twisty}${key}${val}${copy ? `<button type="button" class="k-json__copy" tabindex="-1" aria-label="${esc(J.copyPath(p))}">${esc(J.copy)}</button>` : ""}</div>${isOpen ? `<ul role="group">${ch.map(([ck, cv]) => node(ck, cv, childPath(p, ck), d + 1)).join("")}</ul><div class="k-json__row" style="--_depth:${d}" aria-hidden="true"><span class="k-json__twisty"></span><span class="k-json__punct">${arr ? "]" : "}"}</span></div>` : ""}</li>`;
    };
    const controls = !this.hasAttribute("no-controls") && this.ok && branchy(this.value);
    this.innerHTML = `<section class="k-json" aria-label="${esc(title ?? J.label)}">${title || controls ? `<div class="k-json__toolbar">${title ? `<p class="k-json__title">${esc(title)}</p>` : '<span style="margin-inline-end:auto"></span>'}${controls ? `<button type="button" class="k-btn k-btn--tertiary k-btn--xs" data-all="1">${esc(J.expandAll)}</button><button type="button" class="k-btn k-btn--tertiary k-btn--xs" data-all="0">${esc(J.collapseAll)}</button>` : ""}</div>` : ""}${this.ok ? `<ul role="tree" class="k-json__tree" dir="ltr" aria-label="${esc(title ?? J.label)}">${node(null, this.value, this.root(), 0)}</ul>` : `<p class="k-json__error" role="alert">${esc(J.invalid)}</p>`}<span class="k-sr-only" aria-live="polite"></span></section>`;

    const tree = this.querySelector<HTMLElement>("[role=tree]");
    this.querySelectorAll<HTMLElement>("[data-all]").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.all === "1") {
        const walk = (v: unknown, p: string) => { if (!branchy(v)) return; this.open.add(p); for (const [k, c] of kids(v)) walk(c, childPath(p, k)); };
        walk(this.value, this.root());
      } else this.open.clear();
      this.render();
    }));
    if (!tree) return;
    const toggle = (p: string, to?: boolean, refocus = true) => {
      if (to ?? !this.open.has(p)) this.open.add(p);
      else this.open.delete(p);
      this.active = p;
      this.render();
      if (refocus) this.item(p)?.focus();
    };
    tree.addEventListener("click", async (e) => {
      const t = e.target as HTMLElement;
      const li = t.closest<HTMLElement>("[role=treeitem]");
      if (!li) return;
      const p = li.dataset.path!;
      if (t.closest(".k-json__copy")) {
        try { await navigator.clipboard.writeText(p); this.querySelector("[aria-live]")!.textContent = J.copied; } catch { /* بدون کلیپ‌بورد */ }
        emit(this, "kashi-copy", { path: p });
        return;
      }
      if (!t.closest(".k-json__row")) return;
      if (li.hasAttribute("aria-expanded")) toggle(p, undefined, false);
      else this.active = p;
    });
    tree.addEventListener("keydown", (e) => {
      const li = e.target as HTMLElement;
      if (li.getAttribute("role") !== "treeitem") return;
      const list = [...tree.querySelectorAll<HTMLElement>("[role=treeitem]")];
      const i = list.indexOf(li);
      const p = li.dataset.path!;
      const exp = li.getAttribute("aria-expanded");
      const go = (el?: HTMLElement) => { if (!el) return; list.forEach((x) => (x.tabIndex = x === el ? 0 : -1)); this.active = el.dataset.path!; el.focus(); };
      if (e.key === "ArrowDown") go(list[i + 1]);
      else if (e.key === "ArrowUp") go(list[i - 1]);
      else if (e.key === "Home") go(list[0]);
      else if (e.key === "End") go(list[list.length - 1]);
      else if (e.key === "ArrowRight") { if (exp === "false") toggle(p, true); else if (exp === "true") go(list[i + 1]); }
      else if (e.key === "ArrowLeft") { if (exp === "true") toggle(p, false); else go(li.parentElement?.closest<HTMLElement>("[role=treeitem]") ?? undefined); }
      else if (e.key === "Enter" || e.key === " ") { if (exp !== null) toggle(p); }
      else if (e.key === "*") {
        for (const s of li.parentElement?.children ?? []) { const sp = (s as HTMLElement).dataset.path; if (sp && s.hasAttribute("aria-expanded")) this.open.add(sp); }
        this.active = p;
        this.render();
        this.item(p)?.focus();
      } else return;
      e.preventDefault();
    });
  }
  private item(p: string) {
    return [...this.querySelectorAll<HTMLElement>("[role=treeitem]")].find((x) => x.dataset.path === p);
  }
}

define("kashi-mention-input", KashiMentionInput, "block");
define("kashi-emoji-picker", KashiEmojiPicker, "block");
define("kashi-date-time-picker", KashiDateTimePicker, "block");
define("kashi-event-calendar", KashiEventCalendar, "block");
define("kashi-diff-viewer", KashiDiffViewer, "block");
define("kashi-json-viewer", KashiJsonViewer, "block");
