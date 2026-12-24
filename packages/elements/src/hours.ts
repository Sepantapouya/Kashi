// ساعت کاری هفتگی؛ جدا از cards.ts چون انتخاب‌گر ساعت (time.js) را با خودش می‌آورد.
import { defaultWeekHours, invalidRanges, isOpenAt, summarizeHours, type DayHours, type WeekHours } from "@kashi-ui/persian";
import { afterParse, bool, calendarNames, define, digitsOf, emit, esc, HTMLBase, lang, msg, num, syncHidden, uid } from "./base.js";
import { icon, toDate } from "./parts.js";
import "./time.js";

// ---------- ساعت کاری ----------
const X = icon('<path d="M6 6l8 8M14 6l-8 8"/>');
const PLUS = icon('<path d="M10 5v10M5 10h10"/>');
const clone = (w: WeekHours): WeekHours => w.map((d) => ({ open: d.open, ranges: d.ranges.map((r) => ({ ...r })) }));

/**
 * ساعت کاری هفتگی: هر روز باز یا تعطیل با یک یا چند بازهٔ ساعت (kashi-time-picker). value (JSON هفت روز از شنبه) یا پیش‌فرض
 * شنبه تا چهارشنبه ۹ تا ۱۷ و پنجشنبه ۹ تا ۱۳. step، max-ranges، summary="false"، now، name (JSON در فرم) و disabled.
 * kashi-change با detail { value, valid }.
 */
export class KashiBusinessHours extends HTMLBase {
  static on = ["summary"];
  static observedAttributes = ["value", "label", "step", "max-ranges", "summary", "now", "name", "digits", "disabled"];
  private week: WeekHours | null = null;
  private root: HTMLFieldSetElement | null = null;
  private key = uid("kashi-hours");
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.root) {
        this.week ??= this.parse(this.getAttribute("value"));
        this.root = document.createElement("fieldset");
        this.root.className = "k-hours";
        this.replaceChildren(this.root);
        this.root.addEventListener("change", (e) => this.onToggle(e));
        this.root.addEventListener("kashi-change", (e) => this.onTime(e as CustomEvent<{ value: string }>));
        this.root.addEventListener("click", (e) => this.onClick(e));
      }
      this.render();
    });
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "value") this.week = this.parse(next);
    if (this.root) this.render();
  }
  get value(): WeekHours {
    return clone(this.week ?? this.parse(this.getAttribute("value")));
  }
  set value(v: WeekHours) {
    this.week = Array.isArray(v) && v.length === 7 ? clone(v) : defaultWeekHours();
    if (this.root) this.render();
  }
  /** همهٔ بازه‌ها درست‌اند */
  get valid() {
    return this.value.every((d) => invalidRanges(d).length === 0);
  }
  private parse(v: string | null): WeekHours {
    if (!v) return defaultWeekHours();
    try {
      const w = JSON.parse(v);
      return Array.isArray(w) && w.length === 7 ? w : defaultWeekHours();
    } catch {
      return defaultWeekHours();
    }
  }
  private commit(next: WeekHours, focus?: string) {
    this.week = next;
    this.render(focus);
    emit(this, "kashi-change", { value: this.value, valid: this.valid });
  }
  private dayOf(el: Element) {
    return Number(el.closest<HTMLElement>("[data-day]")?.dataset.day);
  }
  private onToggle(e: Event) {
    const input = e.target as HTMLInputElement;
    if (!input.matches(".k-switch")) return;
    e.stopPropagation();
    const i = this.dayOf(input);
    const w = this.value;
    w[i] = { open: input.checked, ranges: input.checked && !w[i].ranges.length ? [{ from: "09:00", to: "17:00" }] : w[i].ranges };
    this.commit(w, `[data-day="${i}"] .k-switch`);
  }
  private onTime(e: CustomEvent<{ value: string }>) {
    const t = e.target as HTMLElement;
    if (t === this || !t.matches("kashi-time-picker")) return;
    e.stopPropagation();
    if (!e.detail?.value) return;
    const i = this.dayOf(t), j = Number(t.dataset.range);
    const w = this.value;
    w[i].ranges[j] = { ...w[i].ranges[j], [t.dataset.part as "from" | "to"]: e.detail.value };
    // فیلد ساعت در حال تایپ دوباره ساخته نمی‌شود؛ فقط خطا، خلاصه و مقدار فرم
    this.week = w;
    this.paintState();
    emit(this, "kashi-change", { value: this.value, valid: this.valid });
  }
  private onClick(e: Event) {
    const b = (e.target as Element).closest<HTMLButtonElement>("button[data-act]");
    if (!b) return;
    const w = this.value;
    const i = this.dayOf(b);
    if (b.dataset.act === "remove") {
      w[i].ranges.splice(Number(b.dataset.range), 1);
      this.commit(w, `[data-day="${i}"] [data-act=add], [data-day="${i}"] .k-switch`);
    } else if (b.dataset.act === "add") {
      const last = w[i].ranges[w[i].ranges.length - 1]?.to ?? "09:00";
      const h = Math.min(23, Number(last.slice(0, 2)) + 1);
      w[i].ranges.push({ from: `${String(h).padStart(2, "0")}:00`, to: `${String(Math.min(23, h + 3)).padStart(2, "0")}:00` });
      this.commit(w, `[data-day="${i}"] kashi-time-picker[data-range="${w[i].ranges.length - 1}"][data-part=from]`);
    } else if (b.dataset.act === "copy") {
      const first = w.find((d) => d.open && d.ranges.length);
      if (first) this.commit(w.map((d) => (d.open ? { open: true, ranges: first.ranges.map((r) => ({ ...r })) } : d)), ".k-hours__copy");
    }
  }

  private render(focus?: string) {
    const M = msg(), B = M.businessHours;
    const { weekdays } = calendarNames();
    const root = this.root!;
    const week = this.week!;
    const step = this.getAttribute("step") ?? "30";
    const maxRanges = Number(this.getAttribute("max-ranges")) || 3;
    const digits = digitsOf(this);
    root.disabled = bool(this, "disabled");
    root.setAttribute("aria-labelledby", `${this.key}-legend`);
    root.innerHTML = `<legend id="${this.key}-legend" class="k-hours__legend">${esc(this.getAttribute("label") ?? B.label)}</legend><div class="k-hours__days">${week.map((day: DayHours, i) => {
      const errId = `${this.key}-e${i}`;
      const ranges = day.ranges.map((r, j) => {
        const group = B.rangeOf(weekdays[i], num(this, j + 1));
        const field = (part: "from" | "to") => {
          const name = `${group}${M.common.list}${part === "from" ? B.from : B.to}`;
          return `<kashi-time-picker no-now data-part="${part}" data-range="${j}" value="${esc(r[part])}" step="${esc(step)}" digits="${digits}" aria-label="${esc(name)}" open-label="${esc(`${M.timePicker.open}${M.common.list}${name}`)}"></kashi-time-picker>`;
        };
        return `<div class="k-hours__range" role="group" aria-label="${esc(group)}">${field("from")}<span class="k-hours__sep" aria-hidden="true">${esc(B.to)}</span>${field("to")}${day.ranges.length > 1 ? `<button type="button" class="k-hours__icon" data-act="remove" data-range="${j}" aria-label="${esc(`${B.removeRange}${M.common.list}${group}`)}">${X}</button>` : ""}</div>`;
      }).join("");
      return `<div class="k-hours__day" data-day="${i}"${day.open ? " data-open" : ""}><label class="k-hours__toggle"><input type="checkbox" role="switch" class="k-switch k-switch--sm"${day.open ? " checked" : ""}><span class="k-hours__name">${esc(weekdays[i])}</span></label><div class="k-hours__body"><div class="k-hours__inner">${day.open ? `${ranges}${day.ranges.length < maxRanges ? `<button type="button" class="k-hours__add" data-act="add">${PLUS}${esc(B.addRange)}</button>` : ""}<p class="k-hint k-hint--error k-hours__error" id="${errId}" hidden>${esc(B.invalid)}</p>` : `<span class="k-hours__closed">${esc(B.closed)}</span>`}</div></div></div>`;
    }).join("")}</div>${this.getAttribute("summary") !== "false" ? `<div class="k-hours__foot"><span class="k-hours__status"><span class="k-hours__dot" aria-hidden="true"></span><span></span></span><p class="k-hours__summary"></p><button type="button" class="k-btn k-btn--tertiary k-btn--sm k-hours__copy" data-act="copy">${esc(B.copyAll)}</button></div>` : ""}`;
    this.paintState();
    if (focus) root.querySelector<HTMLElement>(focus)?.focus();
  }

  /** خطای هر روز، وضعیت «الان باز است»، خلاصه و فیلد فرم */
  private paintState() {
    const B = msg().businessHours;
    const root = this.root!;
    const week = this.week!;
    week.forEach((day, i) => {
      const bad = invalidRanges(day);
      const row = root.querySelector<HTMLElement>(`[data-day="${i}"]`)!;
      row.toggleAttribute("data-invalid", bad.length > 0);
      const err = row.querySelector<HTMLElement>(".k-hours__error");
      if (err) err.hidden = !bad.length;
      row.querySelectorAll<HTMLElement>(".k-hours__range").forEach((r, j) => r.toggleAttribute("data-invalid", bad.includes(j)));
      row.querySelectorAll<HTMLElement>("kashi-time-picker").forEach((t) => {
        const input = t.querySelector("input");
        if (input && bad.length) input.setAttribute("aria-describedby", `${this.key}-e${i}`);
      });
    });
    const foot = root.querySelector(".k-hours__foot");
    if (foot) {
      const open = isOpenAt(week, toDate(this.getAttribute("now")) ?? new Date());
      const status = foot.querySelector<HTMLElement>(".k-hours__status")!;
      status.toggleAttribute("data-open", open);
      status.lastElementChild!.textContent = open ? B.openNow : B.closedNow;
      foot.querySelector(".k-hours__summary")!.textContent = summarizeHours(week, { locale: lang() });
      foot.querySelector<HTMLElement>(".k-hours__copy")!.hidden = !week.some((d) => d.open && d.ranges.length);
    }
    syncHidden(this, this.getAttribute("name"), this.valid ? JSON.stringify(week) : "");
  }
}

define("kashi-business-hours", KashiBusinessHours, "block");
