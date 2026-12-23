import { numAttr, toList } from "./parts.js";
import { afterParse, define, emit, esc, HTMLBase, ICONS, msg, uid } from "./base.js";

export interface DescriptionItem {
  label: string;
  /** متن مقدار؛ خالی ← «—» */
  value?: string | number | null;
  /** HTML مقدار (به‌جای value)؛ فقط محتوای مطمئن */
  html?: string;
  /** ستون‌هایی که می‌گیرد؛ "full" کل ردیف */
  span?: number | "full";
  /** دکمهٔ کپی؛ true متن مقدار، رشته همان رشته */
  copyable?: boolean | string;
  hint?: string;
}

interface Row {
  label: string;
  nodes: Node[] | null;
  text: string;
  span: number | "full";
  copy: string | null;
  hint: string | null;
}

/**
 * فهرست مشخصات برای صفحه‌های جزئیات: جفت‌های «برچسب: مقدار» با <dl> واقعی، در یک یا چند ستون.
 * عنوان با heading (و heading-level، پیش‌فرض ۳). ردیف‌ها از فرزندان <div data-label="…">مقدار</div> (با data-span، data-copyable یا data-copy="متن"، data-hint)
 * یا element.items. در ظرف باریک خودکار یک‌ستونه می‌شود؛ مقدار خالی «—» نشان داده و «ثبت نشده» خوانده می‌شود.
 */
export class KashiDescriptionList extends HTMLBase {
  static slotted = true;
  static observedAttributes = ["heading", "heading-level", "columns", "layout", "variant", "size", "label-width", "collapse-below", "empty"];
  private rows: Row[] | null = null;
  private built = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private key = uid("kashi-dl");

  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (this.rows === null) this.rows = this.read();
      this.built = true;
      this.render();
    });
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
  }
  attributeChangedCallback(_: string, old: string | null, next: string | null) {
    if (this.built && old !== next) this.render();
  }

  /** ردیف‌ها با JavaScript: [{ label, value?, html?, span?, copyable?, hint? }] */
  get items(): DescriptionItem[] {
    return (this.rows ?? []).map((r) => ({ label: r.label, value: r.text, span: r.span, copyable: r.copy ?? undefined, hint: r.hint ?? undefined }));
  }
  set items(list: DescriptionItem[]) {
    this.rows = toList<DescriptionItem>(list).map((it) => {
      let nodes: Node[] | null = null;
      if (it.html !== undefined && typeof document !== "undefined") {
        const t = document.createElement("template");
        t.innerHTML = it.html;
        nodes = [...t.content.childNodes];
      }
      const text = it.value === null || it.value === undefined ? (nodes ? nodes.map((n) => n.textContent).join("").trim() : "") : String(it.value);
      return { label: it.label, nodes, text, span: it.span ?? 1, copy: it.copyable ? (typeof it.copyable === "string" ? it.copyable : text) : null, hint: it.hint ?? null };
    });
    if (this.built) this.render();
  }

  private read(): Row[] {
    const out: Row[] = [];
    for (const el of [...this.querySelectorAll<HTMLElement>(":scope > [data-label]")]) {
      const text = el.textContent?.trim() ?? "";
      const span = el.dataset.span === "full" ? "full" : Number(el.dataset.span) || 1;
      const copy = el.dataset.copy ?? (el.hasAttribute("data-copyable") ? text : null);
      out.push({ label: el.dataset.label!, nodes: [...el.childNodes], text, span, copy, hint: el.dataset.hint ?? null });
      el.remove();
    }
    return out;
  }

  private render() {
    const M = msg().descriptionList;
    const cols = Math.max(1, Math.floor(numAttr(this, "columns", 0) || 2));
    const heading = this.getAttribute("heading");
    const variant = this.getAttribute("variant");
    const size = this.getAttribute("size");
    const empty = this.getAttribute("empty") ?? M.empty;
    const width = this.getAttribute("label-width");
    const id = `${this.key}-title`;
    const level = Math.min(6, Math.max(2, Number(this.getAttribute("heading-level")) || 3));
    const cls = ["k-dl", variant === "bordered" && "k-dl--bordered", this.getAttribute("layout") === "vertical" && "k-dl--vertical", (size === "sm" || size === "lg") && `k-dl--${size}`].filter(Boolean).join(" ");
    const style = `--k-dl-columns: ${cols}${width ? `; --k-dl-label-width: ${esc(width)}` : ""}`;
    const rows = this.rows ?? [];
    this.innerHTML = `<section class="${cls}" data-collapse="${esc(this.getAttribute("collapse-below") ?? "md")}" style="${style}"${heading ? ` aria-labelledby="${id}"` : ""}>${heading ? `<header class="k-dl__header"><h${level} id="${id}" class="k-dl__title">${esc(heading)}</h${level}></header>` : ""}<dl class="k-dl__list">${rows.map((r, i) => {
      const span = r.span === "full" ? cols : Math.max(1, Math.min(cols, r.span));
      const blank = !r.text && !(r.nodes && r.nodes.some((n) => n.nodeType === 1));
      return `<div class="k-dl__item"${span > 1 ? ` style="--k-dl-span: ${span}"` : ""}><dt class="k-dl__label">${esc(r.label)}</dt><dd class="k-dl__value" data-i="${i}">${blank ? `<span class="k-dl__empty"><span aria-hidden="true">${esc(empty)}</span><span class="k-sr-only">${esc(M.emptyLabel)}</span></span>` : `<span class="k-dl__text"></span>`}${r.copy && !blank ? `<button type="button" class="k-dl__copy" aria-label="${esc(M.copy(r.label))}">${ICONS.copy}</button>` : ""}</dd></div>`;
    }).join("")}</dl><span class="k-sr-only" aria-live="polite"></span></section>`;
    // مقدار: گره‌های اصلی (HTML غنی مثل Badge) یا متن
    this.querySelectorAll<HTMLElement>(".k-dl__value").forEach((dd) => {
      const r = rows[Number(dd.dataset.i)];
      const box = dd.querySelector(".k-dl__text");
      if (!box) return;
      if (r.nodes) box.append(...r.nodes);
      else box.textContent = r.text;
      if (r.hint) box.insertAdjacentHTML("beforeend", `<span class="k-dl__hint">${esc(r.hint)}</span>`);
    });
    const live = this.querySelector<HTMLElement>(".k-dl > .k-sr-only")!;
    this.querySelectorAll<HTMLButtonElement>(".k-dl__copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const r = rows[Number(btn.closest<HTMLElement>(".k-dl__value")!.dataset.i)];
        try {
          await navigator.clipboard.writeText(r.copy!);
          btn.setAttribute("data-copied", "");
          btn.innerHTML = ICONS.check;
          live.textContent = M.copied(r.label);
          emit(this, "kashi-copy", { text: r.copy, label: r.label });
        } catch {
          return;
        }
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          btn.removeAttribute("data-copied");
          btn.innerHTML = ICONS.copy;
          live.textContent = "";
        }, 2000);
      });
    });
  }
}

define("kashi-description-list", KashiDescriptionList, "block");
