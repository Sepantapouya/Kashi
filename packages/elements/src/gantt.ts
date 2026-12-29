// نمودار گانت با تقویم شمسی: همان نشانه‌گذاری k-gantt نسخهٔ React.
import { formatJalali, getIranHoliday, toJalali } from "@kashi-ui/persian";
import { bool, calendarNames, define, digitsOf, emit, esc, HTMLBase, lang, msg, num } from "./base.js";
import { closeMoveMenu, isRtl, jsonAttr, moveMenu, toDate, toList } from "./parts.js";

export interface GanttTaskInput {
  id: string;
  name: string;
  /** Date یا رشتهٔ YYYY-MM-DD */
  start: Date | string;
  end: Date | string;
  progress?: number;
  color?: string;
  dependsOn?: string[];
  milestone?: boolean;
}
interface Task { id: string; name: string; start: Date; end: Date; progress: number; color?: string; dependsOn: string[]; milestone: boolean }

const DAY = 86400000;
/** YYYY-MM-DD به وقت محلی (نه UTC)، تا روز در هیچ منطقهٔ زمانی جابه‌جا نشود */
const dt = toDate;
const mid = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const add = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diff = (a: Date, b: Date) => Math.round((mid(b).getTime() - mid(a).getTime()) / DAY);

/**
 * نمودار گانت شمسی: کارها از ویژگی tasks (JSON) یا element.tasks، با from و to و today اختیاری.
 * با editable نوارها با ماوس و کیبورد جابه‌جا و کشیده می‌شوند و رویداد kashi-change با { id, start, end } می‌آید
 * (تاریخ کار در خود عنصر هم به‌روز می‌شود). کلیک یا لمس نوار منوی «یک روز زودتر/دیرتر، کوتاه‌تر/بلندتر» را باز می‌کند
 * (WCAG 2.5.7)؛ reschedule-menu="false" آن را خاموش می‌کند. holidays="false" تعطیلات رسمی را رنگ نمی‌زند.
 */
export class KashiGantt extends HTMLBase {
  static observedAttributes = ["tasks", "from", "to", "today", "editable", "holidays", "label", "task-header", "reschedule-menu"];
  private data: Task[] | null = null;
  private moved = false;
  private drag: { id: string; x: number; kind: "move" | "end"; start: Date; end: Date; px: number; dir: number; moved: boolean; delta: number; at: number } | null = null;

  connectedCallback() {
    this.render();
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (old === next) return;
    if (n === "tasks") this.data = null;
    if (this.isConnected) this.render();
  }
  get tasks(): Task[] {
    if (this.data) return this.data;
    return this.norm(jsonAttr<GanttTaskInput[]>(this, "tasks", []));
  }
  set tasks(v: GanttTaskInput[]) {
    this.data = this.norm(toList(v));
    if (this.isConnected) this.render();
  }
  private norm(list: GanttTaskInput[]): Task[] {
    return list.map((t) => ({
      id: String(t.id), name: t.name, start: mid(dt(t.start) ?? new Date()), end: mid(dt(t.end) ?? dt(t.start) ?? new Date()),
      progress: Math.max(0, Math.min(100, Number.isFinite(t.progress) ? t.progress! : 0)), color: t.color, dependsOn: Array.isArray(t.dependsOn) ? t.dependsOn : typeof t.dependsOn === "string" ? [t.dependsOn] : [], milestone: !!t.milestone,
    }));
  }

  private render() {
    const G = msg().gantt;
    const tasks = this.tasks;
    this.data = tasks;
    const today = mid(dt(this.getAttribute("today")) ?? new Date());
    const from = dt(this.getAttribute("from")), to = dt(this.getAttribute("to"));
    const a = from ? mid(from) : add(new Date(Math.min(...tasks.map((t) => t.start.getTime()), today.getTime())), -3);
    const b = to ? mid(to) : add(new Date(Math.max(...tasks.map((t) => t.end.getTime()), today.getTime())), 5);
    const days = diff(a, b) + 1;
    const holidays = bool(this, "holidays", true);
    const editable = bool(this, "editable");
    const { months } = calendarNames();
    const fmt = (d: Date) => formatJalali(d, { locale: lang(), digits: digitsOf(this) });
    const label = this.getAttribute("label") ?? G.label;
    let daysHtml = "";
    const offIdx: number[] = [];
    const runs: { key: string; label: string; span: number }[] = [];
    const todayIdx = diff(a, today);
    for (let i = 0; i < days; i++) {
      const d = add(a, i), j = toJalali(d);
      const off = d.getDay() === 5 || (holidays && !!getIranHoliday(d));
      if (off) offIdx.push(i);
      const key = `${j.jy}-${j.jm}`;
      const last = runs[runs.length - 1];
      if (last?.key === key) last.span++;
      else runs.push({ key, label: `${months[j.jm - 1]} ${num(this, j.jy)}`, span: 1 });
      daysHtml += `<span class="k-gantt__day"${off ? " data-off" : ""}${i === todayIdx ? " data-today" : ""}${j.jd === 1 ? " data-first" : ""}>${num(this, j.jd)}</span>`;
    }
    const monthsHtml = runs.map((r) => `<span class="k-gantt__month" style="grid-column: span ${r.span}">${esc(r.label)}</span>`).join("");
    const byId = new Map(tasks.map((t, i) => [t.id, { t, i }]));
    const offHtml = offIdx.map((i) => `<span class="k-gantt__off" style="grid-column: ${i + 1}" aria-hidden="true"></span>`).join("");
    const rows = tasks.map((t, row) => {
      const s = diff(a, t.start), len = t.milestone ? 1 : diff(t.start, t.end) + 1;
      const deps = t.dependsOn.map((x) => byId.get(x)).filter(Boolean) as { t: Task; i: number }[];
      const desc = [G.bar(t.name, fmt(t.start), fmt(t.end), num(this, t.progress)), ...deps.map((d) => G.dependsOn(d.t.name))].join(msg().common.comma);
      const depHtml = deps.map((d) => {
        const fromIdx = diff(a, d.t.end) + 1, up = d.i - row;
        return `<span class="k-gantt__dep" aria-hidden="true"${fromIdx > s ? " data-backward" : ""}${up > 0 ? " data-below" : ""} style="--from:${fromIdx};--to:${s};--rows:${Math.abs(up)}"></span>`;
      }).join("");
      return `<div class="k-gantt__row" role="row" aria-rowindex="${row + 2}">
        <div class="k-gantt__name" role="rowheader"><span class="k-gantt__dot"${t.color ? ` style="background:${esc(t.color)}"` : ""} aria-hidden="true"></span><span class="k-gantt__label">${esc(t.name)}</span><span class="k-gantt__len">${esc(G.days(num(this, len)))}</span></div>
        <div class="k-gantt__track" role="cell">${offHtml}${depHtml}<button type="button" class="k-gantt__bar" data-id="${esc(t.id)}"${t.milestone ? " data-milestone" : ""}${t.progress >= 100 ? " data-done" : ""} style="--start:${s};--len:${len};--progress:${t.progress}%${t.color ? `;--k-gantt-color:${esc(t.color)}` : ""}" aria-label="${esc(desc)}"${editable ? ` aria-describedby="${this.id || "k"}-gantt-hint"` : ""}>${t.milestone ? "" : `<span class="k-gantt__fill" aria-hidden="true"></span><span class="k-gantt__text" aria-hidden="true">${esc(t.name)}</span>${editable ? '<span class="k-gantt__grip" aria-hidden="true"></span>' : ""}`}</button></div>
      </div>`;
    }).join("");
    this.innerHTML = `<div class="k-gantt" style="--k-gantt-days:${days}">
      <div class="k-gantt__scroll" role="region" aria-label="${esc(label)}" tabindex="0">
        <div class="k-gantt__grid" role="table" aria-label="${esc(label)}" aria-rowcount="${tasks.length + 1}">
          <div class="k-gantt__head" role="row"><div class="k-gantt__corner" role="columnheader">${esc(this.getAttribute("task-header") ?? G.task)}</div><div class="k-gantt__timehead" role="columnheader" aria-label="${esc(`${fmt(a)} – ${fmt(b)}`)}"><div class="k-gantt__months" aria-hidden="true">${monthsHtml}</div><div class="k-gantt__days" aria-hidden="true">${daysHtml}</div></div></div>
          ${rows}
          ${todayIdx >= 0 && todayIdx < days ? `<span class="k-gantt__now" style="--today:${todayIdx}" aria-hidden="true"><span>${esc(G.today)}</span></span>` : ""}
        </div>
      </div>
      ${editable ? `<span class="k-sr-only" id="${this.id || "k"}-gantt-hint">${esc(G.hint)}</span>` : ""}
      <span class="k-sr-only" aria-live="polite"></span>
    </div>`;
    if (editable) this.wire();
  }

  private change(id: string, start: Date, end: Date) {
    const t = this.data!.find((x) => x.id === id);
    if (!t) return;
    if (end < start) end = start;
    t.start = start;
    t.end = end;
    const fmt = (d: Date) => formatJalali(d, { locale: lang(), digits: digitsOf(this) });
    const live = msg().gantt.moved(t.name, fmt(start), fmt(end));
    this.render();
    [...this.querySelectorAll<HTMLElement>(".k-gantt__bar")].find((b) => b.dataset.id === id)?.focus();
    this.querySelector(".k-gantt > [aria-live]")!.textContent = live;
    emit(this, "kashi-change", { id, start, end });
  }

  private wire() {
    this.querySelectorAll<HTMLButtonElement>(".k-gantt__bar").forEach((bar) => {
      const id = bar.dataset.id!;
      const t = () => this.data!.find((x) => x.id === id)!;
      bar.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const step = (e.key === "ArrowLeft" ? 1 : -1) * (isRtl(bar) ? 1 : -1);
        const k = t();
        if (e.shiftKey && !k.milestone) this.change(id, k.start, add(k.end, step));
        else this.change(id, add(k.start, step), add(k.end, step));
      });
      bar.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        bar.setPointerCapture(e.pointerId);
        const r = bar.getBoundingClientRect(), rtl = isRtl(bar), k = t();
        const edge = rtl ? e.clientX - r.left : r.right - e.clientX;
        const len = k.milestone ? 1 : diff(k.start, k.end) + 1;
        this.drag = { id, x: e.clientX, kind: !k.milestone && edge < 10 ? "end" : "move", start: k.start, end: k.end, px: k.milestone ? (bar.parentElement!.scrollWidth || r.width) / (parseInt(this.querySelector<HTMLElement>(".k-gantt")!.style.getPropertyValue("--k-gantt-days")) || 1) : r.width / len, dir: rtl ? -1 : 1, moved: false, delta: 0, at: Number(bar.style.getPropertyValue("--start")) };
      });
      bar.addEventListener("pointermove", (e) => {
        const d = this.drag;
        if (!d || d.id !== id) return;
        d.delta = Math.round(((e.clientX - d.x) * d.dir) / d.px);
        if (d.delta) d.moved = true;
        if (!d.moved) return;
        bar.setAttribute("data-dragging", "");
        const start = d.kind === "move" ? add(d.start, d.delta) : d.start;
        const end = d.kind === "move" ? add(d.end, d.delta) : add(d.end, Math.max(d.delta, -diff(d.start, d.end)));
        // نه transform: لوزیِ نقطهٔ عطف چرخیده است و مورب جابه‌جا می‌شد
        if (d.kind === "move") bar.style.setProperty("--start", String(d.at + d.delta));
        if (d.kind === "end") bar.style.inlineSize = `calc(${diff(start, end) + 1} * var(--_day) - 4px)`;
      });
      bar.addEventListener("pointerup", () => {
        const d = this.drag;
        this.drag = null;
        if (!d?.moved) return;
        // click پس از کشیدن منو باز نکند
        this.moved = true;
        setTimeout(() => (this.moved = false));
        closeMoveMenu();
        const start = d.kind === "move" ? add(d.start, d.delta) : d.start;
        const end = d.kind === "move" ? add(d.end, d.delta) : add(d.end, Math.max(d.delta, -diff(d.start, d.end)));
        this.change(id, start, end);
      });
      bar.addEventListener("pointercancel", () => { this.drag = null; this.render(); });
      if (this.getAttribute("reschedule-menu") === "false") return;
      bar.setAttribute("aria-haspopup", "menu");
      bar.setAttribute("aria-expanded", "false");
      bar.addEventListener("click", () => {
        if (this.moved) return void (this.moved = false);
        const G = msg().gantt, k = t();
        moveMenu(this, bar, G.menu(k.name), () => [
          { label: G.earlier, run: () => this.change(id, add(t().start, -1), add(t().end, -1)) },
          { label: G.later, run: () => this.change(id, add(t().start, 1), add(t().end, 1)) },
          ...(k.milestone ? [] : [
            { label: G.shorter, disabled: diff(k.start, k.end) <= 0, run: () => this.change(id, t().start, add(t().end, -1)) },
            { label: G.longer, run: () => this.change(id, t().start, add(t().end, 1)) },
          ]),
        ]);
      });
    });
  }
}

define("kashi-gantt", KashiGantt, "block");
