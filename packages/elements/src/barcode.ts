// بارکد خطی و اسکنر دوربین
import { barcodeSvg, encodeBarcode, scanImage, startScanner, toEnDigits, type BarcodeFormat, type ScanDetect, type ScanFormat, type ScanHit, type ScannerErrorCode, type ScannerHandle } from "@kashi-ui/persian";
import { bool, define, emit, esc, HTMLBase, msg } from "./base.js";
import { numAttr } from "./parts.js";

/** بارکد به شکل SVG: value، format="code128 | ean13 | ean8"، module-width (پیکسل)، height (پیکسل)، show-text (پیش‌فرض true)، label. برای EAN رقم کنترل خودش اضافه می‌شود. */
export class KashiBarcode extends HTMLBase {
  static observedAttributes = ["value", "format", "module-width", "height", "show-text", "label"];
  connectedCallback() {
    this.render();
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.isConnected && old !== next) this.render();
  }
  get value() {
    return this.getAttribute("value") ?? "";
  }
  set value(v: string) {
    this.setAttribute("value", String(v ?? ""));
  }
  private render() {
    const format = (this.getAttribute("format") ?? "code128") as BarcodeFormat, code = encodeBarcode(this.value, format), M = msg().barcode;
    const svg = code && barcodeSvg(this.value, { format, moduleWidth: numAttr(this, "module-width", 2), height: numAttr(this, "height", 64), showText: bool(this, "show-text", true), label: this.getAttribute("label") ?? M.label(code.text) });
    this.innerHTML = svg ? svg.replace("<svg ", '<svg class="k-barcode" ') : `<p class="k-hint k-hint--error">${esc(M.invalid)}</p>`;
  }
}

const CAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 9v6M11 9v6M13.5 9v6M16 9v6"/></svg>';

/**
 * اسکن بارکد با دوربین، از عکس یا با نوشتن دستی؛ رویداد kashi-scan با { value, format }. ویژگی‌ها: formats="ean13,ean8,code128,qr"، continuous (روشن بماند)، auto-start، manual و photo (پیش‌فرض true)، label.
 * متدها: start()، stop(). برای QR در Safari و Firefox خوانندهٔ خودتان را بدهید: element.detect = (pixels) => ({ format: "qr", value }). تصویر از دستگاه بیرون نمی‌رود.
 */
export class KashiBarcodeScanner extends HTMLBase {
  static observedAttributes = ["formats", "continuous", "auto-start", "manual", "photo", "label"];
  detect: ScanDetect | null = null;
  private handle: ScannerHandle | null = null;
  private run = 0;

  connectedCallback() {
    this.render();
    if (bool(this, "auto-start")) void this.start();
  }
  disconnectedCallback() {
    this.run++;
    this.handle?.stop();
    this.handle = null;
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    // این دو ظاهر را عوض نمی‌کنند؛ دوربین روشن نباید خاموش شود
    if (!this.isConnected || old === next || n === "continuous" || n === "auto-start") return;
    this.stop();
    this.render();
  }
  private accepted = () => (this.getAttribute("formats")?.split(",").map((s) => s.trim()).filter(Boolean) as ScanFormat[] | undefined) || undefined;
  private q = <T extends HTMLElement>(s: string) => this.querySelector<T>(s)!;
  private say(html: string, error = false) {
    const p = this.q(".k-scanner__status");
    p.classList.toggle("k-hint--error", error);
    p.innerHTML = html;
  }
  private state(s: "idle" | "starting" | "live") {
    const S = msg().scanner, box = this.q(".k-scanner");
    if (!box) return;
    box.dataset.state = s;
    this.q(".k-scanner__start").innerHTML = s === "idle" ? `${CAMERA}<button type="button" class="k-btn k-btn--primary" data-start>${esc(S.start)}</button>` : '<span class="k-spinner" aria-hidden="true"></span>';
    this.q(".k-scanner__start").hidden = s === "live";
    this.q(".k-scanner__frame").hidden = s !== "live";
    const bar = this.q(".k-scanner__bar");
    bar.hidden = s === "idle";
    bar.innerHTML = `<button type="button" class="k-btn k-btn--secondary k-btn--sm" data-stop>${esc(S.stop)}</button>${s === "live" && this.handle?.torch ? `<button type="button" class="k-btn k-btn--secondary k-btn--sm" data-torch aria-pressed="false">${esc(S.torch)}</button>` : ""}`;
  }
  private hit(h: ScanHit, mine = this.run) {
    if (mine !== this.run) return;
    try { navigator.vibrate?.(60); } catch { /* اختیاری */ }
    if (!bool(this, "continuous")) this.stop();
    this.found(h.value);
    emit(this, "kashi-scan", { value: h.value, format: h.format });
  }
  private found(v: string) {
    this.say(`${esc(msg().scanner.found(""))}<bdi dir="ltr">${esc(v)}</bdi>`);
  }
  /** روشن کردن دوربین */
  async start() {
    const mine = ++this.run, S = msg().scanner, formats = this.accepted();
    this.handle?.stop();
    this.handle = null;
    this.say("");
    this.state("starting");
    try {
      const h = await startScanner(this.q<HTMLVideoElement>("video"), { formats, detect: this.detect ?? undefined, onScan: (x) => this.hit(x, mine) });
      if (mine !== this.run) return h.stop();
      this.handle = h;
      this.state("live");
      this.say(esc(`${S.aim}${!h.qr && (!formats || formats.includes("qr")) ? ` ${S.noQr}` : ""}`));
    } catch (e) {
      if (mine !== this.run) return;
      this.state("idle");
      this.say(esc(S.errors[(e as { code?: ScannerErrorCode }).code ?? "no-camera"]), true);
    }
  }
  /** خاموش کردن دوربین */
  stop() {
    this.run++;
    this.handle?.stop();
    this.handle = null;
    if (this.firstElementChild) this.state("idle");
  }
  private render() {
    const S = msg().scanner, manual = bool(this, "manual", true), photo = bool(this, "photo", true);
    this.innerHTML = `<div class="k-scanner" role="group" aria-label="${esc(this.getAttribute("label") ?? S.label)}"><div class="k-scanner__stage"><video muted playsinline aria-hidden="true"></video><span class="k-scanner__frame" aria-hidden="true"></span><div class="k-scanner__start"></div><div class="k-scanner__bar"></div></div><p class="k-hint k-scanner__status" role="status"></p>
      ${manual || photo ? `<div class="k-scanner__more">${manual ? `<input class="k-input" dir="ltr" autocomplete="off" aria-label="${esc(S.manual)}" placeholder="${esc(S.manual)}"><button type="button" class="k-btn k-btn--secondary" data-submit disabled>${esc(S.submit)}</button>` : ""}${photo ? `<button type="button" class="k-btn k-btn--secondary" data-photo>${esc(S.photo)}</button><input type="file" accept="image/*" capture="environment" hidden aria-label="${esc(S.photo)}">` : ""}</div>` : ""}</div>`;
    this.state("idle");
    const text = this.querySelector<HTMLInputElement>(".k-scanner__more .k-input"), submit = this.querySelector<HTMLButtonElement>("[data-submit]"), file = this.querySelector<HTMLInputElement>("input[type=file]");
    const send = () => {
      const value = toEnDigits(text!.value).trim();
      if (!value) return;
      text!.value = "";
      submit!.disabled = true;
      text!.focus();
      this.found(value);
      emit(this, "kashi-scan", { value, format: "manual" });
    };
    text?.addEventListener("input", () => { submit!.disabled = !text.value.trim(); });
    // داخل فرم کاربر، Enter نباید فرم را بفرستد
    text?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); send(); } });
    file?.addEventListener("change", async (e) => {
      e.stopPropagation();
      const f = file.files?.[0];
      file.value = "";
      if (!f) return;
      this.say("");
      const h = await scanImage(f, { formats: this.accepted(), detect: this.detect ?? undefined }).catch(() => null);
      if (h) this.hit(h); else this.say(esc(msg().scanner.notFound), true);
    });
    this.firstElementChild!.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLElement>("button");
      if (!b) return;
      if (b.hasAttribute("data-start")) void this.start();
      else if (b.hasAttribute("data-stop")) { this.stop(); this.say(""); this.querySelector<HTMLElement>("[data-start]")?.focus(); }
      else if (b.hasAttribute("data-torch")) { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); void this.handle?.torch?.(on); }
      else if (b.hasAttribute("data-submit")) send();
      else file?.click();
    });
  }
}

define("kashi-barcode", KashiBarcode, "block");
define("kashi-barcode-scanner", KashiBarcodeScanner, "block");
