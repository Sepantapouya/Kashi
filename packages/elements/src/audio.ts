// پخش و ضبط صدا
import { audioPeaks, claimPlayback, formatDuration, readDuration, startRecorder, type Recording, type RecorderErrorCode, type RecorderHandle } from "@kashi-ui/persian";
import { bool, define, digitsOf, emit, esc, HTMLBase, msg, num, svg, uid } from "./base.js";
import { numAttr } from "./parts.js";

const wavePath = (peaks: readonly number[]) => peaks.map((p, i) => { const h = Math.max(2, p * 28); return `M${i * 3 + 1} ${(32 - h) / 2}v${h.toFixed(1)}`; }).join("");
const PLAY = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.5 4.6v10.8a.9.9 0 0 0 1.4.75l8-5.4a.9.9 0 0 0 0-1.5l-8-5.4a.9.9 0 0 0-1.4.75z"/></svg>';
const PAUSE = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="3.4" height="12" rx="1.2"/><rect x="11.6" y="4" width="3.4" height="12" rx="1.2"/></svg>';

/**
 * پخش‌کنندهٔ صدا: src، heading (نام صدا)، duration (ثانیه، تا پیش از بارگذاری دیده شود)، peaks (ستون‌های ۰ تا ۱ با ویرگول، یا auto)، rates="1,1.5,2"، preload="none | metadata | auto".
 * رویدادها: kashi-play، kashi-pause، kashi-ended. متدها: play()، pause(). در هر لحظه فقط یک صدا پخش می‌شود.
 */
export class KashiAudioPlayer extends HTMLBase {
  static observedAttributes = ["src", "heading", "label", "duration", "peaks", "rates", "preload", "digits"];
  private audio: HTMLAudioElement | null = null;
  private length = 0;
  private rate = 1;
  private frame = 0;

  connectedCallback() {
    this.render();
  }
  disconnectedCallback() {
    this.audio?.pause();
    if (this.frame) cancelAnimationFrame(this.frame);
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.isConnected && old !== next) this.render();
  }
  private speeds = () => (this.getAttribute("rates") ?? "1,1.5,2").split(",").map(Number).filter((n) => n > 0);
  play() {
    const a = this.audio;
    if (!a) return;
    claimPlayback(a);
    a.playbackRate = this.rate;
    a.play()?.catch((e: { name?: string }) => { if (e?.name !== "AbortError") this.failed(); });
  }
  pause() {
    this.audio?.pause();
  }
  private failed() {
    const t = this.querySelector<HTMLElement>(".k-audio__time");
    if (!t) return;
    t.setAttribute("role", "alert");
    t.textContent = msg().audio.error;
    this.querySelectorAll<HTMLButtonElement | HTMLInputElement>(".k-audio__play, .k-audio__seek").forEach((b) => { b.disabled = true; });
  }
  private render() {
    this.audio?.pause();
    const M = msg().audio, title = this.getAttribute("heading"), peaks = this.getAttribute("peaks"), rates = this.speeds(), src = this.getAttribute("src") ?? "";
    this.length = numAttr(this, "duration", 0);
    this.rate = rates[0] ?? 1;
    this.innerHTML = `<div class="k-audio" role="group" aria-label="${esc(this.getAttribute("label") ?? title ?? M.label)}"><audio preload="${esc(this.getAttribute("preload") ?? "metadata")}"${src ? ` src="${esc(src)}"` : ""}></audio><button type="button" class="k-audio__play" aria-label="${esc(M.play)}">${PLAY}</button><div class="k-audio__body">${title ? `<span class="k-audio__title">${esc(title)}</span>` : ""}<div class="k-audio__track" dir="ltr"><input type="range" class="k-audio__seek" min="0" step="any" value="0" aria-label="${esc(M.seek)}"></div></div><span class="k-audio__time"><bdi dir="ltr"></bdi></span>${rates.length > 1 ? '<button type="button" class="k-audio__rate"><bdi dir="ltr"></bdi></button>' : ""}</div>`;
    const a = (this.audio = this.querySelector("audio")!), box = this.firstElementChild as HTMLElement, button = this.querySelector<HTMLButtonElement>(".k-audio__play")!, seek = this.querySelector<HTMLInputElement>(".k-audio__seek")!;
    const digits = digitsOf(this), rateButton = this.querySelector<HTMLButtonElement>(".k-audio__rate");
    const draw = (t = a.currentTime || 0) => {
      const at = formatDuration(t, { digits }), all = formatDuration(this.length, { digits });
      seek.max = String(this.length || 1);
      seek.value = String(Math.min(t, this.length || 1));
      seek.disabled = !this.length;
      seek.setAttribute("aria-valuetext", M.position(at, all));
      box.style.setProperty("--_p", String(this.length ? Math.min(1, t / this.length) : 0));
      const time = this.querySelector(".k-audio__time bdi");
      if (time) time.textContent = !a.paused || t > 0 ? at : all;
    };
    const wave = (list: number[]) => {
      if (!list.length) return;
      const track = this.querySelector(".k-audio__track")!;
      track.setAttribute("data-wave", "");
      track.insertAdjacentHTML("afterbegin", `<svg class="k-audio__wave" viewBox="0 0 ${list.length * 3 - 1} 32" preserveAspectRatio="none" aria-hidden="true"><path d="${wavePath(list)}"/><path class="k-audio__wave-on" d="${wavePath(list)}"/></svg>`);
    };
    if (peaks === "auto") void audioPeaks(src).then((p) => { if (this.audio === a) wave(p); });
    else if (peaks) wave(peaks.split(",").map(Number).filter((n) => Number.isFinite(n)).map((n) => Math.max(0, Math.min(1, n))));
    const showRate = () => {
      const text = num(this, this.rate).replace(".", digits === "fa" ? "٫" : ".");
      rateButton?.setAttribute("aria-label", M.rate(text));
      if (rateButton) rateButton.firstElementChild!.textContent = M.times(text);
    };
    showRate();
    draw(0);
    const tick = () => { if (!a.paused && this.length) box.style.setProperty("--_p", String(Math.min(1, a.currentTime / this.length))); this.frame = requestAnimationFrame(tick); };
    a.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(a.duration)) { this.length = a.duration; draw(); }
      else if (!this.length) void readDuration(a).then((d) => { this.length = d; draw(0); });
    });
    a.addEventListener("timeupdate", () => { if (a.currentTime < 1e6) draw(); });
    a.addEventListener("play", () => { button.innerHTML = PAUSE; button.setAttribute("aria-label", M.pause); this.frame = requestAnimationFrame(tick); emit(this, "kashi-play", {}); });
    a.addEventListener("pause", () => { cancelAnimationFrame(this.frame); button.innerHTML = PLAY; button.setAttribute("aria-label", M.play); emit(this, "kashi-pause", {}); });
    a.addEventListener("ended", () => { a.currentTime = 0; draw(0); emit(this, "kashi-ended", {}); });
    a.addEventListener("error", () => this.failed());
    button.addEventListener("click", () => (a.paused ? this.play() : a.pause()));
    const jump = (t: number) => { a.currentTime = t; draw(t); };
    seek.addEventListener("input", (e) => { e.stopPropagation(); jump(Number(seek.value)); });
    seek.addEventListener("change", (e) => e.stopPropagation());
    seek.addEventListener("keydown", (e) => {
      const d = ({ ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 } as Record<string, number>)[e.key];
      if (d) { e.preventDefault(); jump(Math.max(0, Math.min(this.length, a.currentTime + d))); }
    });
    rateButton?.addEventListener("click", () => { this.rate = rates[(rates.indexOf(this.rate) + 1) % rates.length]; a.playbackRate = this.rate; showRate(); });
  }
}

const BARS = 40;
const icon = (d: string) => svg(`<path d="${d}"/>`, 1.6);
const TRASH = icon("M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.6 9.6a1.5 1.5 0 0 0 1.5 1.4h4.8a1.5 1.5 0 0 0 1.5-1.4l.6-9.6");

/**
 * ضبط صدا با میکروفن: موج زنده، مکث، پیش‌شنیدن و حذف. ویژگی‌ها: label، hint، error، required، disabled، name (فایل صدا با فرم ارسال می‌شود)، max-duration (ثانیه، پیش‌فرض ۳۰۰).
 * رویداد kashi-change با { value: { blob, duration, peaks } } یا { value: null } پس از حذف. element.value همان مقدار است.
 */
export class KashiAudioRecorder extends HTMLBase {
  static observedAttributes = ["label", "hint", "error", "required", "disabled", "name", "max-duration", "digits"];
  private rec: RecorderHandle | null = null;
  private run = 0;
  private state: "idle" | "starting" | "recording" | "paused" | "done" = "idle";
  private result: Recording | null = null;
  private url = "";
  private problem: RecorderErrorCode | null = null;
  private key = uid("kashi-rec");

  /** صدای ضبط‌شده یا null */
  get value() {
    return this.result;
  }
  connectedCallback() {
    this.render();
  }
  disconnectedCallback() {
    this.run++;
    this.rec?.cancel();
    this.rec = null;
    if (this.state !== "done") this.state = "idle";
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    // وسط ضبط، موج و زمان نباید از نو ساخته شود
    if (this.isConnected && old !== next && this.state !== "recording" && this.state !== "paused") this.render();
  }
  private time = (s: number) => formatDuration(s, { digits: digitsOf(this) });
  private focusMain() {
    this.querySelector<HTMLElement>("[data-main]")?.focus({ preventScroll: true });
  }
  private put(r: Recording | null) {
    this.result = r;
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = r ? URL.createObjectURL(r.blob) : "";
  }
  private async start() {
    if (this.state === "starting") return;
    const mine = ++this.run, had = !!this.result, levels: number[] = [], max = numAttr(this, "max-duration", 300);
    this.put(null);
    if (had) emit(this, "kashi-change", { value: null });
    this.problem = null;
    this.state = "starting";
    try {
      const h = await startRecorder({ onLevel: (l, s) => {
        if (mine !== this.run) return;
        levels.push(l);
        const last = levels.slice(-BARS);
        this.querySelector(".k-recorder__wave path")?.setAttribute("d", wavePath([...Array.from({ length: BARS - last.length }, () => 0), ...last]));
        const t = this.querySelector(".k-recorder__time");
        if (t) t.textContent = this.time(s);
        if (s >= max) void this.finish();
      } });
      if (mine !== this.run) return h.cancel();
      this.rec = h;
      this.state = "recording";
    } catch (e) {
      if (mine !== this.run) return;
      this.state = "idle";
      this.problem = (e as { code?: RecorderErrorCode }).code ?? "no-mic";
    }
    this.render();
    this.focusMain();
  }
  private async finish() {
    const h = this.rec, mine = this.run;
    if (!h) return;
    this.rec = null;
    const r = await h.stop();
    if (mine !== this.run) return;
    this.put(r);
    this.state = "done";
    this.render();
    this.focusMain();
    emit(this, "kashi-change", { value: r });
  }
  private drop() {
    this.run++;
    this.rec?.cancel();
    this.rec = null;
    const had = !!this.result;
    this.put(null);
    this.state = "idle";
    this.render();
    this.focusMain();
    if (had) emit(this, "kashi-change", { value: null });
  }
  private render() {
    const M = msg().recorder, label = this.getAttribute("label"), hint = this.getAttribute("hint"), error = this.getAttribute("error") ?? (this.problem ? M.errors[this.problem] : null), id = this.key, name = this.getAttribute("name"), off = bool(this, "disabled") ? " disabled" : "";
    const live = this.state === "recording" || this.state === "paused";
    const small = (attrs: string, body: string, kind = "secondary") => `<button type="button" class="k-btn k-btn--${kind} k-btn--sm" ${attrs}>${body}</button>`;
    const body = this.state === "done" && this.result
      ? `<kashi-audio-player src="${esc(this.url)}" label="${esc(M.result)}" duration="${this.result.duration}" peaks="${this.result.peaks.join(",")}" style="flex: 1; min-inline-size: 0"></kashi-audio-player>${small(`data-main data-start${off}`, esc(M.again), "tertiary")}<button type="button" class="k-btn k-btn--tertiary k-btn--icon k-btn--sm" data-drop aria-label="${esc(M.remove)}"${off}>${TRASH}</button>`
      : live
        ? `<button type="button" class="k-btn k-btn--tertiary k-btn--icon k-btn--sm" data-drop aria-label="${esc(M.cancel)}">${icon("m5 5 10 10M15 5 5 15")}</button><span class="k-recorder__dot" aria-hidden="true"></span><bdi class="k-recorder__time" dir="ltr">${this.time(0)}</bdi><svg class="k-recorder__wave" viewBox="0 0 ${BARS * 3 - 1} 32" preserveAspectRatio="none" aria-hidden="true"><path d="${wavePath(Array.from({ length: BARS }, () => 0))}"/></svg>${small("data-pause", esc(M.pause))}${small("data-main data-finish", esc(M.stop), "primary")}`
        : `<button type="button" id="${id}" class="k-btn k-btn--secondary k-recorder__start" data-main data-start${off}${error || hint ? ` aria-describedby="${[error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ")}"` : ""}>${icon("M10 12.5a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v4.5a3 3 0 0 0 3 3zM4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5")}${esc(M.start)}</button><span class="k-recorder__max">${esc(M.max(this.time(numAttr(this, "max-duration", 300))))}</span>`;
    const status = this.state === "recording" ? M.recording : this.state === "paused" ? M.paused : this.result ? M.done(this.time(this.result.duration)) : "";
    this.innerHTML = `<div class="k-field"${error ? " data-invalid" : ""}>${label ? `<div class="k-field__label-row"><label class="k-label" for="${id}">${esc(label)}${bool(this, "required") ? '<span class="k-label__required" aria-hidden="true">*</span>' : ""}</label></div>` : ""}<div class="k-recorder" role="group" aria-label="${esc(label ?? M.label)}" data-state="${this.state}"${error ? " data-invalid" : ""}>${name ? `<input type="file" name="${esc(name)}" hidden tabindex="-1" aria-hidden="true">` : ""}${body}<span class="k-sr-only" role="status">${esc(status)}</span></div>${error || hint ? `<div class="k-field__hint-row"><div class="k-field__hints">${error ? `<p class="k-hint k-hint--error" id="${id}-error">${esc(error)}</p>` : ""}${hint ? `<p class="k-hint" id="${id}-hint">${esc(hint)}</p>` : ""}</div></div>` : ""}</div>`;
    const input = this.querySelector<HTMLInputElement>("input[type=file]"), r = this.result;
    if (input && r && typeof DataTransfer !== "undefined") {
      const box = new DataTransfer();
      box.items.add(new File([r.blob], `recording.${r.blob.type.includes("mp4") ? "m4a" : r.blob.type.includes("ogg") ? "ogg" : "webm"}`, { type: r.blob.type }));
      input.files = box.files;
    }
    this.querySelector("[data-start]")?.addEventListener("click", () => void this.start());
    this.querySelector("[data-drop]")?.addEventListener("click", () => this.drop());
    this.querySelector("[data-finish]")?.addEventListener("click", () => void this.finish());
    this.querySelector("[data-pause]")?.addEventListener("click", (e) => {
      const on = this.state === "recording";
      if (on) this.rec?.pause(); else this.rec?.resume();
      this.state = on ? "paused" : "recording";
      this.querySelector<HTMLElement>(".k-recorder")!.dataset.state = this.state;
      (e.currentTarget as HTMLElement).textContent = on ? M.resume : M.pause;
      this.querySelector("[role=status]")!.textContent = on ? M.paused : M.recording;
    });
  }
}

define("kashi-audio-player", KashiAudioPlayer, "block");
define("kashi-audio-recorder", KashiAudioRecorder, "block");
