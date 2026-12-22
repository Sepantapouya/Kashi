// گیج عقربه‌ای، حلقه‌های فعالیت و معرفی شخص: نمایشی، بدون رویداد
import { formatNumber } from "@kashi-ui/persian";
import { bool, define, digitsOf, esc, HTMLBase, msg } from "./base.js";
import { cx, jsonAttr, numAttr, toList } from "./parts.js";
import "./content.js";

abstract class Drawn extends HTMLBase {
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.isConnected && old !== next) this.render();
  }
  protected abstract render(): void;
}

/** نقطهٔ روی دایرهٔ به مرکز ۵۰٬۵۰؛ زاویه از پایین، ساعت‌گرد */
const at = (deg: number, r: number) => {
  const a = ((deg + 90) * Math.PI) / 180;
  return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
};
const round = (x: number) => Math.round(x * 100) / 100;

/** سنجهٔ کمانی یک مقدار: label، value، min، max، unit. اگر warning از critical بزرگ‌تر باشد «کم بودن» بد است (مثل شارژ باتری). shape="half" نیم‌دایره. */
export class KashiGauge extends Drawn {
  static observedAttributes = ["label", "value", "min", "max", "warning", "critical", "shape", "size", "unit", "color", "ok-label", "warning-label", "critical-label", "digits"];
  /** مقدار فعلی */
  get value() {
    return numAttr(this, "value", 0);
  }
  set value(v: number) {
    this.setAttribute("value", String(v));
  }
  protected render() {
    const min = numAttr(this, "min", 0), max = numAttr(this, "max", 100), span = max - min || 1;
    const warning = numAttr(this, "warning"), critical = numAttr(this, "critical");
    const label = this.getAttribute("label") ?? "", unit = this.getAttribute("unit"), size = this.getAttribute("size") ?? "md";
    const half = this.getAttribute("shape") === "half", color = this.getAttribute("color");
    const v = Math.min(max, Math.max(min, this.value));
    const pct = ((v - min) / span) * 100;
    const low = warning !== undefined && critical !== undefined && critical < warning;
    const past = (t?: number) => t !== undefined && (low ? v <= t : v >= t);
    const status = past(critical) ? "critical" : past(warning) ? "warning" : "ok";
    const known = warning !== undefined || critical !== undefined;
    const text = this.getAttribute(`${status}-label`) ?? msg().gauge[status];
    const [from, to] = half ? [90, 270] : [45, 315];
    const d = `M ${at(from, 44)} A 44 44 0 ${to - from > 180 ? 1 : 0} 1 ${at(to, 44)}`;
    const marks = [warning, critical].filter((t): t is number => t !== undefined).map((t) => {
      const deg = from + ((Math.min(max, Math.max(min, t)) - min) / span) * (to - from);
      return `<path class="k-gauge__mark" d="M ${at(deg, 39)} L ${at(deg, 49)}"/>`;
    });
    const shown = formatNumber(round(v), { digits: digitsOf(this) });
    const valueText = `${shown}${unit ? ` ${unit}` : ""}${known ? `${msg().common.list}${text}` : ""}`;
    this.innerHTML = `<div class="${cx("k-gauge", half && "k-gauge--half", size !== "md" && `k-gauge--${esc(size)}`)}"${known ? ` data-status="${status}"` : ""}><div class="k-gauge__dial" role="meter"${label ? ` aria-label="${esc(label)}"` : ""} aria-valuenow="${v}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuetext="${esc(valueText)}"><svg viewBox="${half ? "0 0 100 55" : "0 0 100 86"}" aria-hidden="true"><path class="k-gauge__track" d="${d}"/><path class="k-gauge__fill" d="${d}" pathLength="100"${pct <= 0 ? ' data-empty=""' : ""} style="--_v: ${pct.toFixed(2)}"/>${marks.join("")}</svg><div class="k-gauge__center" aria-hidden="true"><span class="k-gauge__value">${esc(shown)}</span>${unit ? `<span class="k-gauge__unit">${esc(unit)}</span>` : ""}</div></div><span class="k-gauge__label">${esc(label)}</span>${known ? `<p class="k-gauge__status" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${status === "ok" ? "m5 10.5 3.2 3L15 7" : "M10 3 2.5 16.5h15ZM10 8v4M10 14.5h.01"}"/></svg>${esc(text)}</p>` : ""}</div>`;
    if (color) (this.firstElementChild as HTMLElement).style.setProperty("--k-gauge-color", color);
  }
}

export interface ActivityRingData {
  label: string;
  value: number;
  /** هدف؛ پیش‌فرض ۱۰۰ */
  max?: number;
  /** واحد کنار عددها، مثل «دقیقه» */
  unit?: string;
  color?: string;
}

/** حلقه‌های هم‌مرکز پیشرفت: element.rings یا ویژگی rings (JSON) با [{ label, value, max, unit, color }]؛ legend برابر side، bottom یا hidden. */
export class KashiActivityRings extends Drawn {
  static observedAttributes = ["rings", "label", "legend", "size", "digits"];
  private data: ActivityRingData[] | null = null;
  get rings(): ActivityRingData[] {
    return this.data ?? jsonAttr<ActivityRingData[]>(this, "rings", []);
  }
  set rings(v: ActivityRingData[]) {
    this.data = toList<ActivityRingData>(v);
    if (this.isConnected) this.render();
  }
  protected render() {
    const rings = this.rings.filter((r) => r && typeof r === "object");
    const legend = this.getAttribute("legend") ?? "side", size = this.getAttribute("size");
    const w = rings.length > 3 ? 8 : 10;
    const n = (x: unknown) => (Number.isFinite(Number(x)) ? Number(x) : 0);
    const color = (r: ActivityRingData, i: number) => esc(String(r.color ?? `var(--k-chart-${(i % 4) + 1})`).replace(/[;{}]/g, ""));
    const f = (x: number, unit?: string) => `${formatNumber(round(x), { digits: digitsOf(this) })}${unit ? ` ${unit}` : ""}`;
    const circles = rings.map((r, i) => {
      const radius = 50 - w / 2 - i * (w + 2);
      const pct = Math.min(100, Math.max(0, (n(r.value) / (n(r.max ?? 100) || 1)) * 100));
      return `<g style="--_c: ${color(r, i)}" stroke-width="${w}"><circle class="k-rings__track" cx="50" cy="50" r="${radius}"/><circle class="k-rings__fill" cx="50" cy="50" r="${radius}" pathLength="100"${pct <= 0 ? ' data-empty=""' : ""} style="--_v: ${pct.toFixed(2)}"/></g>`;
    });
    const rows = rings.map((r, i) => `<li class="k-rings__item"><span class="k-rings__dot" aria-hidden="true" style="--_c: ${color(r, i)}"></span><span class="k-rings__label">${esc(r.label)}</span><span class="k-rings__value">${esc(msg().activityRings.of(f(n(r.value), r.unit), f(n(r.max ?? 100), r.unit)))}</span></li>`);
    this.innerHTML = `<div class="${cx("k-rings", legend === "bottom" && "k-rings--stacked")}"><div class="k-rings__chart" aria-hidden="true"><svg viewBox="0 0 100 100">${circles.join("")}</svg></div><ul class="${cx("k-rings__legend", legend === "hidden" && "k-sr-only")}" role="list" aria-label="${esc(this.getAttribute("label") ?? msg().activityRings.label)}">${rows.join("")}</ul></div>`;
    if (size) this.querySelector<HTMLElement>(".k-rings__chart")!.style.setProperty("--k-activity-size", size);
  }
}

/** آواتار کنار نام، سمت (secondary) و وضعیت؛ size برابر sm، md یا lg و vertical چینش ستونی. با href کل معرفی پیوند است. */
export class KashiPersona extends Drawn {
  static observedAttributes = ["name", "secondary", "tertiary", "src", "status", "color", "size", "vertical", "href"];
  protected render() {
    const a = (n: string) => this.getAttribute(n);
    const size = a("size") ?? "md", href = a("href"), status = a("status") as "online" | "offline" | "busy" | "away" | null;
    const tag = href ? "a" : "span";
    const name = a("name") ?? "";
    // نام کنارش نوشته شده؛ آواتار دوباره خوانده نشود
    this.innerHTML = `<${tag}${href ? ` href="${esc(href)}"` : ""} class="${cx("k-persona", size !== "md" && `k-persona--${esc(size)}`, bool(this, "vertical") && "k-persona--vertical")}"><kashi-avatar aria-hidden="true" name="${esc(name)}" color="${esc(a("color") ?? "auto")}" size="${size === "lg" ? "xl" : size === "sm" ? "sm" : "md"}"${a("src") ? ` src="${esc(a("src"))}"` : ""}${status ? ` status="${esc(status)}"` : ""}></kashi-avatar><span class="k-persona__text"><span class="k-persona__name">${esc(name)}</span>${a("secondary") ? `<span class="k-persona__secondary">${esc(a("secondary"))}</span>` : ""}${a("tertiary") ? `<span class="k-persona__tertiary">${esc(a("tertiary"))}</span>` : ""}${status ? `<span class="k-sr-only">${esc(msg().avatar[status])}</span>` : ""}</span></${tag}>`;
  }
}

define("kashi-gauge", KashiGauge);
define("kashi-activity-rings", KashiActivityRings);
define("kashi-persona", KashiPersona);
