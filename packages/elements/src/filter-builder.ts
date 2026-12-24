import {
  coerceRuleValue, createFilterRule, describeFilter, emptyFilter, filterId, formatNumber, isFilterGroup, normalizeFilter, operatorArity, operatorsFor, parseNumber,
  type FilterField, type FilterGroup, type FilterRule, type FilterRuleValue,
} from "@kashi-ui/persian";
import { afterParse, bool, define, digitsOf, emit, esc, HTMLBase, lang, msg, num, svg, uid, sel } from "./base.js";
/** کپی مستقل تا مقدار رویداد یا خوانده‌شده با ویرایش‌های بعدی عوض نشود */
const copy = (g: FilterGroup): FilterGroup => JSON.parse(JSON.stringify(g)) as FilterGroup;
import "./calendar.js";

export type { FilterField, FilterGroup, FilterRule } from "@kashi-ui/persian";

const PLUS = svg('<path d="M10 4.5v11M4.5 10h11"/>', 1.8);
const TRASH = svg('<path d="M4 6h12M8 6V4.5h4V6M6 6l.7 9.2a1.5 1.5 0 0 0 1.5 1.3h3.6a1.5 1.5 0 0 0 1.5-1.3L14 6"/>');
const CHECK = '<svg class="k-chip__check" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 7"/></svg>';

/** فقط فیلدهای سالم؛ JSON بدشکل عنصر را نمی‌اندازد */
const cleanFields = (v: unknown): FilterField[] =>
  (Array.isArray(v) ? (v as FilterField[]) : []).filter((f) => f && typeof f.name === "string").map((f) => ({
    ...f, label: String(f.label ?? f.name), options: Array.isArray(f.options) ? f.options.filter(Boolean) : undefined, operators: Array.isArray(f.operators) ? f.operators : undefined,
  }));
function findGroup(g: FilterGroup, id: string): FilterGroup | null {
  if (g.id === id) return g;
  for (const r of g.rules) if (isFilterGroup(r)) {
    const hit = findGroup(r, id);
    if (hit) return hit;
  }
  return null;
}

/**
 * سازندهٔ فیلتر: شرط‌هایی مثل «وضعیت = فعال و مبلغ > ۱۰ میلیون» با گروه‌های «و / یا».
 * فیلدها با element.fields یا ویژگی fields (JSON): [{ name, label, type: "text" | "number" | "money" | "date" | "select", options?, operators?, unit? }].
 * مقدار (element.value) یک شیء سادهٔ JSON است؛ با matchFilter از @kashi-ui/persian ردیف‌ها را فیلتر کنید یا آن را به سرور بفرستید.
 * رویداد kashi-change پس از هر تغییر، با detail: { value, summary }.
 */
export class KashiFilterBuilder extends HTMLBase {
  static on = ["summary"];
  static observedAttributes = ["fields", "value", "name", "max-depth", "summary", "symbols", "disabled", "aria-label"];
  private fieldList: FilterField[] | null = null;
  private group: FilterGroup = emptyFilter();
  private valueSet = false;
  private rendered = false;
  private key = uid("kashi-filter");

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (this.fieldList === null) this.fieldList = cleanFields(this.json("fields"));
      if (!this.valueSet) {
        const v = this.json<FilterGroup>("value");
        if (v) this.group = normalizeFilter(v);
      }
      this.rendered = true;
      this.render();
    });
  }
  attributeChangedCallback(name: string, old: string | null, next: string | null) {
    if (!this.rendered || old === next) return;
    if (name === "fields") this.fieldList = cleanFields(this.json("fields"));
    if (name === "value") {
      const v = this.json<FilterGroup>("value");
      this.group = normalizeFilter(v ?? emptyFilter());
    }
    this.render();
  }
  private json<T>(attr: string): T | null {
    const raw = this.getAttribute(attr);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  /** فیلدها: [{ name, label, type, options?, operators?, unit? }] */
  get fields(): FilterField[] {
    return this.fieldList ?? [];
  }
  set fields(v: FilterField[]) {
    this.fieldList = cleanFields(v);
    if (this.rendered) this.render();
  }
  /** مقدار فیلتر: { combinator: "and" | "or", rules: [...] } */
  get value(): FilterGroup {
    return copy(this.group);
  }
  set value(v: FilterGroup) {
    this.valueSet = true;
    this.group = normalizeFilter(v ?? emptyFilter());
    if (this.rendered) this.render();
  }
  /** خلاصهٔ فارسی فیلتر فعلی */
  get summary(): string {
    return describeFilter(this.group, this.fields, { messages: msg().filter, locale: lang(), digits: digitsOf(this), symbols: bool(this, "symbols") });
  }

  private changed(structural: boolean, focus?: string, announce?: string) {
    emit(this, "kashi-change", { value: copy(this.group), summary: this.summary });
    const name = this.getAttribute("name");
    const hidden = this.querySelector<HTMLInputElement>(":scope > .k-filter > input[type=hidden]");
    if (hidden && name) hidden.value = JSON.stringify(this.group);
    if (structural) {
      this.render();
      if (focus) this.querySelector<HTMLElement>(focus)?.focus();
    } else {
      const p = this.querySelector(".k-filter__summary");
      if (p) p.textContent = this.summary;
    }
    if (announce) this.querySelector(".k-filter > .k-sr-only[aria-live]")!.textContent = announce;
  }

  private ruleById(id: string): { rule: FilterRule; group: FilterGroup } | null {
    const walk = (g: FilterGroup): { rule: FilterRule; group: FilterGroup } | null => {
      for (const r of g.rules) {
        if (isFilterGroup(r)) {
          const hit = walk(r);
          if (hit) return hit;
        } else if (r.id === id) return { rule: r, group: g };
      }
      return null;
    };
    return walk(this.group);
  }

  private render() {
    const M = msg().filter;
    const dis = this.hasAttribute("disabled");
    const fields = this.fields;
    const maxDepth = Math.max(1, Number(this.getAttribute("max-depth")) || 2);
    let ruleNo = 0;
    let groupNo = 0;
    const select = (cls: string, aria: string, opts: { value: string; label: string }[], value: string, placeholder?: string, extra = "") =>
      `<div class="k-field"><div class="k-select"><select class="k-select__control ${cls}" aria-label="${esc(aria)}"${extra}${dis ? " disabled" : ""}>${placeholder !== undefined ? `<option value=""${value ? "" : " selected"} disabled>${esc(placeholder)}</option>` : ""}${opts.map((o) => `<option value="${esc(o.value)}"${o.value === value ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select></div></div>`;
    const editor = (r: FilterRule, f: FilterField) => {
      const arity = operatorArity(r.operator);
      if (arity === 0) return "";
      if (arity === "list") {
        const on = new Set(Array.isArray(r.value) ? (r.value as string[]) : []);
        return `<div class="k-chips" role="group" aria-label="${esc(M.value)}">${(f.options ?? []).map((o) => `<button type="button" class="k-chip" data-chip="${esc(o.value)}" aria-pressed="${on.has(o.value)}"${dis ? " disabled" : ""}>${on.has(o.value) ? CHECK : ""}${esc(o.label)}</button>`).join("")}</div>`;
      }
      const one = (v: unknown, part: number, aria: string) => {
        const val = v === null || v === undefined ? "" : String(v);
        if (f.type === "select") return select("k-filter__input", aria, f.options ?? [], val, M.pick, ` data-part="${part}"`);
        if (f.type === "date") return `<kashi-date-picker class="k-filter__date" data-part="${part}" aria-label="${esc(aria)}" value="${esc(val)}"${dis ? " disabled" : ""}></kashi-date-picker>`;
        const money = f.type === "money";
        const shown = money && val ? formatNumber(Number(val), { digits: digitsOf(this) }) : f.type === "number" && val ? num(this, val) : val;
        return `<div class="k-input"><input class="k-input__control k-filter__input" data-part="${part}" type="text"${money || f.type === "number" ? ' inputmode="decimal"' : ""} aria-label="${esc(aria)}" value="${esc(shown)}"${dis ? " disabled" : ""}>${money ? `<span class="k-input__addon">${esc(f.unit === "rial" ? msg().money.rial : msg().money.toman)}</span>` : ""}</div>`;
      };
      if (arity === 2) {
        const [lo, hi] = Array.isArray(r.value) ? r.value : [null, null];
        return `${one(lo, 0, `${M.value} ${M.from}`)}<span class="k-filter__and" aria-hidden="true">${esc(M.and)}</span>${one(hi, 1, `${M.value} ${M.to}`)}`;
      }
      return one(Array.isArray(r.value) ? null : r.value, -1, M.value);
    };
    const group = (g: FilterGroup, depth: number, parent: string | null): string => {
      const gno = depth === 0 ? 0 : ++groupNo;
      const gl = depth === 0 ? (this.getAttribute("aria-label") ?? M.label) : M.group(num(this, gno));
      const name = `${this.key}-c-${g.id}`;
      const seg = g.rules.length > 1 || depth > 0
        ? `<div class="k-filter__head"><div class="k-segmented k-segmented--sm" role="radiogroup" aria-label="${esc(M.combinator + (depth ? ` (${gl})` : ""))}">${(["and", "or"] as const).map((c) => `<label class="k-segmented__item"><input type="radio" class="k-sr-only" name="${name}" value="${c}" data-combinator="${esc(g.id!)}"${g.combinator === c ? " checked" : ""}${dis ? " disabled" : ""}>${esc(c === "and" ? M.all : M.any)}</label>`).join("")}</div></div>`
        : "";
      const rules = g.rules.map((r, i) => {
        const join = `<span class="k-filter__join"${i === 0 ? " data-first" : ""} aria-hidden="true">${esc(g.combinator === "or" ? M.or : M.and)}</span>`;
        if (isFilterGroup(r)) return `<li class="k-filter__rule k-filter__rule--group">${join}${group(r, depth + 1, g.id!)}</li>`;
        const no = ++ruleNo;
        const f = fields.find((x) => x.name === r.field) ?? fields[0];
        if (!f) return "";
        const rl = M.rule(num(this, no));
        return `<li class="k-filter__rule" data-rule="${esc(r.id!)}">${join}<div class="k-filter__controls" role="group" aria-label="${esc(rl)}">${select("k-filter__field", M.field, fields.map((x) => ({ value: x.name, label: x.label })), f.name)}${select("k-filter__operator", M.operator, operatorsFor(f).map((o) => ({ value: o, label: M.ops[o] })), r.operator)}<div class="k-filter__value">${editor(r, f)}</div></div><button type="button" class="k-filter__remove" data-remove="${esc(r.id!)}" data-group="${esc(g.id!)}" data-label="${esc(rl)}" aria-label="${esc(M.remove(rl))}"${dis ? " disabled" : ""}>${TRASH}</button></li>`;
      }).join("");
      const btn = (act: string, text: string, icon = PLUS, off = dis || !fields.length) => `<button type="button" class="k-btn k-btn--tertiary k-btn--sm" data-act="${act}" data-group="${esc(g.id!)}"${parent ? ` data-parent="${esc(parent)}"` : ""} data-label="${esc(gl)}"${off ? " disabled" : ""}>${icon}${esc(text)}</button>`;
      return `<div class="k-filter__group" role="group" aria-label="${esc(gl)}" data-depth="${depth}" data-group="${esc(g.id!)}">${seg}${!g.rules.length && depth === 0 ? `<p class="k-filter__empty">${esc(M.empty)}</p>` : ""}${g.rules.length ? `<ul class="k-filter__rules">${rules}</ul>` : ""}<div class="k-filter__actions">${btn("rule", M.addRule)}${depth < maxDepth - 1 ? btn("group", M.addGroup) : ""}${depth > 0 ? btn("remove-group", M.remove(gl), TRASH, dis) : ""}${depth === 0 && g.rules.length ? btn("clear", M.clear, "", dis) : ""}</div></div>`;
    };
    const showSummary = bool(this, "summary", true);
    const sid = `${this.key}-summary`;
    const name = this.getAttribute("name");
    this.innerHTML = `<div class="k-filter"${showSummary ? ` aria-describedby="${sid}"` : ""}>${group(this.group, 0, null)}${showSummary ? `<p id="${sid}" class="k-filter__summary">${esc(this.summary)}</p>` : ""}<span class="k-sr-only" aria-live="polite"></span>${name ? `<input type="hidden" name="${esc(name)}" value="${esc(JSON.stringify(this.group))}">` : ""}</div>`;
    this.wire();
  }

  private wire() {
    const M = msg().filter;
    const root = this.querySelector<HTMLElement>(".k-filter")!;
    root.addEventListener("change", (e) => {
      const t = e.target as HTMLInputElement | HTMLSelectElement;
      if (t.dataset.combinator) {
        const g = findGroup(this.group, t.dataset.combinator);
        if (g) g.combinator = t.value as FilterGroup["combinator"];
        return this.changed(true, `[data-combinator="${t.dataset.combinator}"][value="${t.value}"]`);
      }
      const li = t.closest<HTMLElement>("[data-rule]");
      const hit = li && this.ruleById(li.dataset.rule!);
      if (!hit) return;
      const { rule } = hit;
      const rid = rule.id!;
      if (t.classList.contains("k-filter__field")) {
        const f = this.fields.find((x) => x.name === t.value)!;
        const fresh = createFilterRule(f);
        Object.assign(rule, { field: f.name, operator: fresh.operator, value: fresh.value });
        return this.changed(true, `[data-rule="${rid}"] .k-filter__field`);
      }
      if (t.classList.contains("k-filter__operator")) {
        rule.operator = t.value as FilterRule["operator"];
        rule.value = coerceRuleValue(rule.value, rule.operator);
        return this.changed(true, `[data-rule="${rid}"] .k-filter__operator`);
      }
      if (t.tagName === "SELECT") this.setPart(rule, t, t.value || null);
    });
    const onInput = (e: Event) => {
      const t = e.target as HTMLInputElement;
      if (!t.classList.contains("k-filter__input") || t.tagName !== "INPUT") return;
      const hit = this.ruleById(t.closest<HTMLElement>("[data-rule]")!.dataset.rule!);
      if (!hit) return;
      const f = this.fields.find((x) => x.name === hit.rule.field);
      if (f?.type === "money") {
        // جداکنندهٔ هزارگان هنگام تایپ؛ مکان‌نما از انتها حفظ می‌شود
        const n = parseNumber(t.value);
        const fromEnd = t.value.length - (t.selectionStart ?? t.value.length);
        // تا کیبورد متن را ثبت نکرده، بازنویسی فیلد رقم‌ها را تکرار می‌کند
        if (!(e as InputEvent).isComposing) t.value = n === null ? "" : formatNumber(Math.trunc(Math.abs(n)), { digits: digitsOf(this) });
        const pos = Math.max(0, t.value.length - fromEnd);
        if (!(e as InputEvent).isComposing) t.setSelectionRange?.(pos, pos);
        this.setPart(hit.rule, t, n === null ? null : Math.trunc(Math.abs(n)));
      } else if (f?.type === "number") this.setPart(hit.rule, t, parseNumber(t.value));
      else this.setPart(hit.rule, t, t.value);
    };
    root.addEventListener("input", onInput);
    root.addEventListener("compositionend", onInput);
    root.addEventListener("kashi-change", (e) => {
      const t = e.target as HTMLElement;
      if (!t.classList.contains("k-filter__date")) return;
      e.stopPropagation();
      const hit = this.ruleById(t.closest<HTMLElement>("[data-rule]")!.dataset.rule!);
      if (hit) this.setPart(hit.rule, t, (e as CustomEvent<{ value: string }>).detail.value || null);
    });
    root.addEventListener("click", (e) => {
      const t = (e.target as Element).closest<HTMLElement>("button");
      if (!t || t.hasAttribute("disabled")) return;
      if (t.dataset.chip !== undefined) {
        const hit = this.ruleById(t.closest<HTMLElement>("[data-rule]")!.dataset.rule!);
        if (!hit) return;
        const list = new Set(Array.isArray(hit.rule.value) ? (hit.rule.value as string[]) : []);
        list.has(t.dataset.chip) ? list.delete(t.dataset.chip) : list.add(t.dataset.chip);
        hit.rule.value = [...list];
        return this.changed(true, `[data-rule="${hit.rule.id}"] [data-chip="${sel(t.dataset.chip)}"]`);
      }
      if (t.dataset.remove) {
        const g = findGroup(this.group, t.dataset.group!);
        if (!g) return;
        g.rules = g.rules.filter((r) => r.id !== t.dataset.remove);
        return this.changed(true, `[data-group="${g.id}"] > .k-filter__actions button`, M.removed(t.dataset.label!));
      }
      const g = t.dataset.group ? findGroup(this.group, t.dataset.group) : null;
      if (!g) return;
      const f = this.fields[0];
      if (t.dataset.act === "rule" && f) {
        const r = createFilterRule(f);
        g.rules.push(r);
        this.changed(true, `[data-rule="${r.id}"] .k-filter__field`, M.added);
      } else if (t.dataset.act === "group" && f) {
        const r = createFilterRule(f);
        g.rules.push({ id: filterId(), combinator: "and", rules: [r] });
        this.changed(true, `[data-rule="${r.id}"] .k-filter__field`, M.added);
      } else if (t.dataset.act === "remove-group" && t.dataset.parent) {
        const p = findGroup(this.group, t.dataset.parent);
        if (p) p.rules = p.rules.filter((r) => r.id !== g.id);
        this.changed(true, `[data-group="${t.dataset.parent}"] > .k-filter__actions button`, M.removed(t.dataset.label!));
      } else if (t.dataset.act === "clear") {
        g.rules = [];
        this.changed(true, `[data-group="${g.id}"] > .k-filter__actions button`, M.cleared);
      }
    });
  }

  private setPart(rule: FilterRule, el: HTMLElement, v: string | number | null) {
    const part = Number(el.dataset.part ?? -1);
    if (part >= 0) {
      const pair = (Array.isArray(rule.value) ? [...rule.value] : [null, null]) as [string | number | null, string | number | null];
      pair[part] = v;
      rule.value = pair as FilterRuleValue;
    } else rule.value = v;
    this.changed(false);
  }
}

define("kashi-filter-builder", KashiFilterBuilder, "block");
