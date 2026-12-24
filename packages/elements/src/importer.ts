// ورود داده از اکسل: فایل، وصل کردن ستون‌ها، بررسی و درست کردن خطاها
import {
  checkImportRows, formatNumber, guessImportColumns, importErrorText, importSamples, importText, parseCsv, pickImportCells, readSheet, SheetError, splitSheet,
  type ImportField, type ImportRow, type ImportValue, type Sheet, type XlsxCell,
} from "@kashi-ui/persian";
import { bool, define, digitsOf, emit, esc, HTMLBase, ICONS, msg, num, sel, svg, uid } from "./base.js";
import { jsonAttr, numAttr, saveXlsx, toList } from "./parts.js";
import "./controls.js";

interface Row { id: number; cells: Record<string, XlsxCell> }
const TRASH = svg('<path d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.6 9.6a1.5 1.5 0 0 0 1.5 1.4h4.8a1.5 1.5 0 0 0 1.5-1.4l.6-9.6"/>', 1.6);

/**
 * ورود داده از اکسل یا CSV در سه گام: فایل، ستون‌ها، بررسی. element.fields یا ویژگی fields (JSON): [{ key, label, type, required, unique, options, min, max }].
 * type: text، number، date، nationalId، legalId، iban، mobile، card، postal، email، select. ویژگی‌ها: file-name، page-size، max-size (بایت)، skip-invalid (پیش‌فرض true)، template (پیش‌فرض true).
 * با زدن ثبت، رویداد kashi-import با { rows } می‌آید؛ برای کار زمان‌بر element.onImport = async (rows) => {…} بگذارید. فایل در مرورگر خوانده می‌شود و به جایی فرستاده نمی‌شود.
 */
export class KashiDataImport extends HTMLBase {
  static observedAttributes = ["fields", "label", "template", "skip-invalid", "digits", "file-name", "page-size", "max-size"];
  /** ثبت ردیف‌های درست؛ اگر Promise بدهد تا پایانش «در حال ثبت» دیده می‌شود */
  onImport: ((rows: Record<string, ImportValue>[]) => void | Promise<void>) | null = null;
  private data: ImportField[] | null = null;
  private key = uid("kashi-import");
  private step = 0;
  private sheet: Sheet | null = null;
  private file: { name: string; blob: Blob | null } = { name: "", blob: null };
  private header = true;
  private map: Record<string, number> = {};
  private rows: Row[] = [];
  private checked: ImportRow[] = [];
  private filter: Set<number> | null = null;
  private page = 1;
  private job = 0;
  private busy = false;
  private saved = 0;

  get fields(): ImportField[] {
    return this.data ?? jsonAttr<ImportField[]>(this, "fields", []);
  }
  set fields(v: ImportField[]) {
    this.data = toList<ImportField>(v);
    if (this.isConnected) this.reset();
  }
  /** برگشت به گام اول */
  reset() {
    this.job++;
    this.busy = false;
    this.sheet = null;
    this.rows = [];
    this.step = 0;
    this.render();
  }
  /** پس از setLocale */
  relocale() { this.render(); }
  connectedCallback() {
    if (this.firstElementChild?.classList.contains("k-import")) return;
    this.addEventListener("paste", (e) => this.paste(e));
    this.render();
  }
  attributeChangedCallback(name: string, old: string | null, next: string | null) {
    if (!this.isConnected || old === next || !this.firstElementChild) return;
    if (name === "fields") this.reset();
    else this.render();
  }

  private n = (v: number) => formatNumber(v, { digits: digitsOf(this) });
  private isBad = (i: number) => Object.keys(this.checked[i].errors).length > 0;
  private go(step: number) {
    this.step = step;
    this.render();
    this.querySelector<HTMLElement>("[data-step]")?.focus({ preventScroll: true });
  }
  private fail(text: string) {
    this.querySelector(".k-alert")?.remove();
    if (text) this.querySelector(".k-steps")?.insertAdjacentHTML("afterend", `<div class="k-alert k-alert--error" role="alert" data-tone="error"><span class="k-alert__icon" aria-hidden="true">${ICONS.error}</span><div class="k-alert__content"><div class="k-alert__description">${esc(text)}</div></div></div>`);
  }

  private render() {
    const T = msg().dataImport;
    const steps = T.steps.map((t, i) => {
      const s = i < this.step ? "complete" : i === this.step ? "current" : "upcoming";
      return `<li class="k-steps__step" data-status="${s}"${s === "current" ? ' aria-current="step"' : ""}><span class="k-steps__marker" aria-hidden="true">${s === "complete" ? ICONS.check : num(this, i + 1)}</span><span class="k-steps__title">${esc(t)}${s === "upcoming" ? "" : `<span class="k-sr-only">${esc(msg().common.list + (s === "complete" ? msg().stepper.complete : msg().stepper.current))}</span>`}</span></li>`;
    }).join("");
    const view = [() => this.pickView(), () => this.mapView(), () => this.reviewView(), () => this.doneView()][this.step]();
    this.innerHTML = `<section class="k-import" aria-label="${esc(this.getAttribute("label") ?? T.label)}"><ol class="k-steps" aria-label="${esc(msg().stepper.label)}">${steps}</ol>${view}</section>`;
    if (this.step === 0) this.wirePick();
    else if (this.step === 1) this.wireMap();
    else if (this.step === 2) this.wireReview();
    else this.querySelector("button")!.addEventListener("click", () => { this.reset(); this.querySelector<HTMLElement>("[data-step]")?.focus(); });
  }

  // ---------- گام ۱: فایل
  private pickView() {
    const T = msg().dataImport;
    return `<div class="k-dropzone k-import__drop" data-step tabindex="-1"${this.busy ? ' aria-busy="true"' : ""}><span class="k-dropzone__icon">${this.busy ? '<span class="k-spinner k-spinner--sm" aria-hidden="true"></span>' : svg('<path d="M11.5 2.5H5.5A1.5 1.5 0 0 0 4 4v12a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 16 16V7zM11.5 2.5V7H16M7 10.5h6M7 13.5h6M10 10.5v3"/>', 1.6)}</span>
      <span class="k-dropzone__title"><button type="button" class="k-dropzone__browse"${this.busy ? " disabled" : ""}>${esc(T.browse)}</button> ${esc(T.drop)}</span><span class="k-dropzone__hint">${esc(this.busy ? T.reading : T.hint)}</span>
      <input type="file" tabindex="-1" aria-label="${esc(T.browse)}" accept=".xlsx,.csv,.tsv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">
      ${bool(this, "template", true) ? `<button type="button" class="k-btn k-btn--secondary k-btn--sm k-import__template">${esc(T.template)}</button>` : ""}</div>`;
  }
  private wirePick() {
    const drop = this.querySelector<HTMLElement>(".k-dropzone")!, input = drop.querySelector("input")!;
    drop.querySelector(".k-dropzone__browse")!.addEventListener("click", () => input.click());
    input.addEventListener("change", (e) => { e.stopPropagation(); const f = input.files?.[0]; if (f) void this.load(f.name, f); });
    drop.querySelector(".k-import__template")?.addEventListener("click", () => saveXlsx(this.name(), this.fields.map((f) => f.label), []));
    drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.setAttribute("data-dragging", ""); });
    drop.addEventListener("dragleave", (e) => { if (!drop.contains(e.relatedTarget as Node)) drop.removeAttribute("data-dragging"); });
    drop.addEventListener("drop", (e) => { e.preventDefault(); drop.removeAttribute("data-dragging"); const f = e.dataTransfer?.files[0]; if (f) void this.load(f.name, f); });
  }
  private name = () => this.getAttribute("file-name") ?? "kashi-import";
  /** خواندن یک فایل از کد شما، مثلاً از ورودی فایل خودتان */
  async load(name: string, blob: Blob, which?: string) {
    const mine = ++this.job, T = msg().dataImport;
    this.busy = true;
    if (this.step === 0) this.render();
    try {
      if (blob.size > numAttr(this, "max-size", 20 * 1024 * 1024)) throw new SheetError("too-big");
      const s = await readSheet(blob, { sheet: which });
      if (mine !== this.job) return;
      this.busy = false;
      this.file = { name, blob };
      this.accept(s);
    } catch (e) {
      if (mine !== this.job) return;
      this.busy = false;
      if (this.step === 0) this.render();
      this.fail(T.fileErrors[e instanceof SheetError ? e.code : "format"]);
    }
  }
  private accept(s: Sheet) {
    this.sheet = s;
    this.header = true;
    this.map = guessImportColumns(splitSheet(s.rows).headers, this.fields);
    this.go(1);
  }
  private paste(e: ClipboardEvent) {
    if (this.step !== 0) return;
    const f = e.clipboardData?.files[0], text = e.clipboardData?.getData("text/plain") ?? "";
    if (!text.trim()) { if (f) { e.preventDefault(); void this.load(f.name, f); } return; }
    if (!/[\t\n]/.test(text.trim())) return;
    e.preventDefault();
    this.file = { name: "", blob: null };
    this.accept({ sheets: [], sheet: "", rows: parseCsv(text, "\t").filter((r) => r.some((c) => c.trim())) });
  }

  // ---------- گام ۲: ستون‌ها
  private missing = () => this.fields.filter((f) => f.required && !(this.map[f.key] >= 0));
  private mapView() {
    const T = msg().dataImport, s = this.sheet!, { headers, body } = splitSheet(s.rows, this.header), missing = this.missing();
    const columns = headers.map((h, c) => (h != null && importText(h) ? importText(h) : T.columnN(num(this, c + 1))));
    return `<div class="k-import__panel" data-step tabindex="-1" role="group" aria-label="${esc(T.steps[1])}"><div class="k-import__bar"><span class="k-import__file">${esc(T.fileInfo(`\u2068${this.file.name || T.steps[0]}\u2069`, this.n(body.length)))}</span>
      ${s.sheets.length > 1 ? `<label class="k-import__sheet">${esc(T.sheet)}<span class="k-select k-select--sm"><select class="k-select__control" data-sheet>${s.sheets.map((x) => `<option${x === s.sheet ? " selected" : ""}>${esc(x)}</option>`).join("")}</select></span></label>` : ""}
      <label class="k-check"><input type="checkbox" class="k-checkbox" data-header${this.header ? " checked" : ""}><span class="k-check__label">${esc(T.header)}</span></label></div>
      <ul class="k-import__map" role="list">${this.fields.map((f, i) => {
        const col = this.map[f.key] ?? -1, id = `${this.key}-${i}`, need = f.required && col < 0;
        return `<li class="k-import__field"><label class="k-label" for="${id}">${esc(f.label)}${f.required ? '<span class="k-label__required" aria-hidden="true">*</span>' : ""}</label><span class="k-select"><select id="${id}" class="k-select__control" data-field="${esc(f.key)}"${f.required ? ' aria-required="true"' : ""}${need ? ' aria-invalid="true"' : ""} aria-describedby="${id}-s"><option value="-1">${esc(T.unmapped)}</option>${columns.map((c, k) => `<option value="${k}"${k === col ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></span><span class="k-import__sample" id="${id}-s">${col >= 0 ? importSamples(body, col).map((x) => `<bdi>${esc(x)}</bdi>`).join("") : ""}</span></li>`;
      }).join("")}</ul>
      <p class="k-hint k-hint--error" role="status" data-needed${missing.length ? "" : " hidden"}>${missing.length ? esc(T.needed(missing.map((f) => f.label).join(msg().common.list))) : ""}</p>
      <div class="k-import__actions"><button type="button" class="k-btn k-btn--primary" data-next${missing.length || !body.length ? " disabled" : ""}>${esc(T.review)}</button><button type="button" class="k-btn k-btn--secondary" data-back>${esc(T.change)}</button></div></div>`;
  }
  private wireMap() {
    // عوض شدن هر انتخاب گام را از نو می‌سازد و فوکوس روی همان فهرست می‌ماند
    const again = (selector: string) => { this.render(); this.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }); };
    this.querySelectorAll<HTMLSelectElement>("[data-field]").forEach((el) => { el.value = String(this.map[el.dataset.field!] ?? -1); el.addEventListener("change", (e) => { e.stopPropagation(); this.map[el.dataset.field!] = Number(el.value); again(`[data-field="${sel(el.dataset.field)}"]`); }); });
    this.querySelector<HTMLInputElement>("[data-header]")!.addEventListener("change", (e) => { e.stopPropagation(); this.header = (e.target as HTMLInputElement).checked; this.map = guessImportColumns(splitSheet(this.sheet!.rows, this.header).headers, this.fields); again("[data-header]"); });
    this.querySelector<HTMLSelectElement>("[data-sheet]")?.addEventListener("change", (e) => { e.stopPropagation(); if (this.file.blob) void this.load(this.file.name, this.file.blob, (e.target as HTMLSelectElement).value); });
    this.querySelector("[data-back]")!.addEventListener("click", () => this.go(0));
    this.querySelector("[data-next]")!.addEventListener("click", () => {
      this.rows = pickImportCells(splitSheet(this.sheet!.rows, this.header).body, this.fields, this.map).map((cells, id) => ({ id, cells }));
      this.check();
      const wrong = this.rows.filter((_, i) => this.isBad(i));
      this.filter = wrong.length ? new Set(wrong.map((r) => r.id)) : null;
      this.page = 1;
      this.go(2);
    });
  }

  // ---------- گام ۳: بررسی
  private check() {
    this.checked = checkImportRows(this.fields, this.rows.map((r) => r.cells));
  }
  private error(i: number, f: ImportField) {
    const e = this.checked[i].errors[f.key], M = msg();
    return e ? importErrorText(e, f, { dataImport: M.dataImport, invalid: M.invalid, list: M.common.list }, this.n, (k) => num(this, this.rows[k].id + 1)) : "";
  }
  private reviewView() {
    const T = msg().dataImport, size = Math.max(1, numAttr(this, "page-size", 20));
    const shown = this.rows.map((r, i) => ({ r, i })).filter(({ r }) => !this.filter || this.filter.has(r.id));
    const pages = Math.max(1, Math.ceil(shown.length / size));
    this.page = Math.min(this.page, pages);
    const bad = this.rows.filter((_, i) => this.isBad(i)).length;
    const cell = (r: Row, i: number, f: ImportField, k: number) => {
      const no = num(this, r.id + 1), id = `${this.key}-${r.id}-${k}`, text = importText(r.cells[f.key]), error = this.error(i, f);
      const aria = `data-row="${r.id}" data-key="${esc(f.key)}" aria-label="${esc(T.cell(f.label, no))}" aria-describedby="${id}-e"${error ? ' aria-invalid="true"' : ""}${f.required ? ' aria-required="true"' : ""}`;
      let control: string;
      if (f.type === "select") {
        const options = (f.options ?? []).map((o) => (typeof o === "string" ? { value: o, label: o } : o)), now = options.find((o) => o.value === text || o.label === text);
        control = `<span class="k-select k-select--sm k-import__cell"><select class="k-select__control" ${aria}>${now ? "" : `<option value="${esc(text)}" selected>${esc(text)}</option>`}${options.map((o) => `<option value="${esc(o.value)}"${o === now ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select></span>`;
      } else control = `<input class="k-input k-input--sm k-import__cell" ${aria} dir="${!f.type || f.type === "text" ? "auto" : "ltr"}"${f.type && !["text", "email", "iban", "date"].includes(f.type) ? ' inputmode="decimal"' : ""} value="${esc(text)}">`;
      return `<td>${control}<span class="k-hint k-hint--error k-import__error" id="${id}-e"${error ? "" : " hidden"}>${esc(error)}</span></td>`;
    };
    return `<div class="k-import__panel" data-step tabindex="-1" role="group" aria-label="${esc(T.steps[2])}"><div class="k-import__bar"><span class="k-import__counts" role="status"></span>
      ${bad || this.filter ? `<label class="k-check"><input type="checkbox" class="k-checkbox" data-filter${this.filter ? " checked" : ""}><span class="k-check__label">${esc(T.onlyErrors)}</span></label>` : ""}<button type="button" class="k-btn k-btn--secondary k-btn--sm" data-errors>${esc(T.downloadErrors)}</button></div>
      ${shown.length ? `<div class="k-table-wrap" role="region" aria-label="${esc(T.review)}" tabindex="0"><table class="k-table k-table--compact k-import__table"><thead><tr><th scope="col">${esc(T.row)}</th>${this.fields.map((f) => `<th scope="col">${esc(f.label)}</th>`).join("")}<th><span class="k-sr-only">${esc(msg().common.removeShort)}</span></th></tr></thead><tbody>${shown.slice((this.page - 1) * size, this.page * size).map(({ r, i }) => `<tr data-id="${r.id}"${this.isBad(i) ? " data-bad" : ""}><th scope="row" class="k-import__no">${num(this, r.id + 1)}</th>${this.fields.map((f, k) => cell(r, i, f, k)).join("")}<td><button type="button" class="k-btn k-btn--tertiary k-btn--sm k-btn--icon" data-remove="${r.id}" aria-label="${esc(T.removeRow(num(this, r.id + 1)))}">${TRASH}</button></td></tr>`).join("")}</tbody></table></div>` : `<p class="k-import__none">${esc(this.rows.length ? T.allGood : T.noRows)}</p>`}
      ${pages > 1 ? `<kashi-pagination page="${this.page}" total="${pages}"></kashi-pagination>` : ""}
      <div class="k-import__actions"><button type="button" class="k-btn k-btn--primary" data-save></button><button type="button" class="k-btn k-btn--secondary" data-back>${esc(T.back)}</button><span class="k-hint" data-skipped></span></div></div>`;
  }
  /** شمارش‌ها و دکمهٔ ثبت، بدون ساختن دوبارهٔ جدول تا فوکوس بماند */
  private counts() {
    const T = msg().dataImport, bad = this.rows.filter((_, i) => this.isBad(i)).length, good = this.rows.length - bad, skip = bool(this, "skip-invalid", true);
    this.querySelector(".k-import__counts")!.innerHTML = `<span class="k-badge k-badge--success">${esc(T.ready(this.n(good)))}</span>${bad ? `<span class="k-badge k-badge--error">${esc(T.bad(this.n(bad)))}</span>` : this.rows.length ? `<span>${esc(T.allGood)}</span>` : ""}`;
    this.querySelector<HTMLElement>("[data-errors]")!.hidden = !bad;
    const save = this.querySelector<HTMLButtonElement>("[data-save]")!;
    save.textContent = this.busy ? T.importing : T.submit(this.n(good));
    save.disabled = !good || (!skip && bad > 0);
    save.toggleAttribute("aria-busy", this.busy);
    if (this.busy) { save.setAttribute("aria-busy", "true"); save.setAttribute("aria-disabled", "true"); } else save.removeAttribute("aria-disabled");
    this.querySelector("[data-skipped]")!.textContent = skip && bad && good ? T.skipped(this.n(bad)) : "";
  }
  private wireReview() {
    this.counts();
    let timer: ReturnType<typeof setTimeout>;
    const apply = (el: HTMLInputElement | HTMLSelectElement) => {
      clearTimeout(timer);
      const row = this.rows.find((r) => r.id === Number(el.dataset.row));
      if (!row || importText(row.cells[el.dataset.key!]) === el.value.trim()) return;
      row.cells[el.dataset.key!] = el.value;
      this.check();
      // خطای تکراری در ردیف دیگر هم عوض می‌شود
      const at = new Map(this.rows.map((r, i) => [r.id, i])), byKey = new Map(this.fields.map((f) => [f.key, f]));
      this.querySelectorAll<HTMLElement>("[data-row]").forEach((c) => {
        const i = at.get(Number(c.dataset.row)), f = byKey.get(c.dataset.key!);
        if (i === undefined || !f) return;
        const error = this.error(i, f), out = c.closest("td")!.querySelector<HTMLElement>(".k-import__error")!;
        out.hidden = !error;
        out.textContent = error;
        if (error) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid");
        c.closest("tr")!.toggleAttribute("data-bad", this.isBad(i));
      });
      this.counts();
    };
    const table = this.querySelector(".k-import__table");
    table?.addEventListener("input", (e) => { const el = e.target as HTMLInputElement; if (el.dataset.row && el.tagName === "INPUT") { clearTimeout(timer); timer = setTimeout(() => apply(el), 300); } });
    table?.addEventListener("change", (e) => { e.stopPropagation(); apply(e.target as HTMLInputElement); });
    table?.addEventListener("keydown", (e) => { if ((e as KeyboardEvent).key === "Enter" && (e.target as HTMLElement).dataset.row) { e.preventDefault(); apply(e.target as HTMLInputElement); } });
    table?.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-remove]");
      if (!b) return;
      this.rows = this.rows.filter((r) => r.id !== Number(b.dataset.remove));
      this.check();
      this.go(2);
    });
    this.querySelector<HTMLInputElement>("[data-filter]")?.addEventListener("change", (e) => {
      e.stopPropagation();
      this.filter = (e.target as HTMLInputElement).checked ? new Set(this.rows.filter((_, i) => this.isBad(i)).map((r) => r.id)) : null;
      this.page = 1;
      this.render();
      this.querySelector<HTMLElement>("[data-filter]")?.focus();
    });
    this.querySelector("kashi-pagination")?.addEventListener("kashi-change", (e) => { e.stopPropagation(); this.page = (e as CustomEvent<{ page: number }>).detail.page; this.go(2); });
    this.querySelector("[data-errors]")!.addEventListener("click", () => saveXlsx(`${this.name()}-errors`, [...this.fields.map((f) => f.label), msg().dataImport.errorColumn],
      this.rows.flatMap((r, i) => (this.isBad(i) ? [[...this.fields.map((f) => r.cells[f.key]), this.fields.map((f) => { const e = this.error(i, f); return e && `${f.label}: ${e}`; }).filter(Boolean).join(" ")]] : []))));
    this.querySelector("[data-back]")!.addEventListener("click", () => { if (!this.busy) this.go(1); });
    this.querySelector("[data-save]")!.addEventListener("click", () => void this.save());
  }
  private async save() {
    if (this.busy) return;
    const rows = this.checked.filter((_, i) => !this.isBad(i)).map((r) => r.values);
    this.fail("");
    this.busy = true;
    this.counts();
    try {
      await this.onImport?.(rows);
      this.busy = false;
      this.saved = rows.length;
      emit(this, "kashi-import", { rows });
      this.go(3);
    } catch {
      this.busy = false;
      this.counts();
      this.fail(msg().dataImport.failed);
    }
  }

  private doneView() {
    const T = msg().dataImport, text = esc(T.done(this.n(this.saved)));
    return `<div class="k-import__done" data-step tabindex="-1" role="group" aria-label="${text}"><span class="k-import__tick" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5.5 12.5 4.2 4.2L18.5 8" pathLength="1"/></svg></span><p>${text}</p><button type="button" class="k-btn k-btn--secondary">${esc(T.again)}</button></div>`;
  }
}

define("kashi-data-import", KashiDataImport, "block");
