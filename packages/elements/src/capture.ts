// امضا و برش تصویر: کادر امضا با ماوس، قلم و لمس، و برش عکس پروفایل با کشیدن، چرخ ماوس، دو انگشت و کیبورد.
import { bool, define, emit, esc, HTMLBase, msg, num, syncHidden, uid } from "./base.js";
import { closeMoveMenu, moveMenu, numAttr } from "./parts.js";

type Pt = [number, number, number];
type CropS = { x: number; y: number; zoom: number; rotation: number };

/**
 * کادر امضا: خط‌های نرم با پهنای وابسته به فشار و سرعت، برگرداندن آخرین خط، پاک کردن و حالت «تایپ امضا».
 * ویژگی‌ها: label، hint، error، name (data URL در فرم)، required، disabled، allow-typed (پیش‌فرض true)، pen-width، export-color.
 * رویداد kashi-change با { value } (data URL یا null). متدها: clear()، undo()، toDataURL()، isEmpty().
 */
export class KashiSignaturePad extends HTMLBase {
  static observedAttributes = ["label", "hint", "error", "name", "required", "disabled", "readonly", "allow-typed", "pen-width", "export-color"];
  private strokes: Pt[][] = [];
  private current: Pt[] | null = null;
  private mode: "draw" | "type" = "draw";
  private typed = "";
  private key = uid("kashi-sign");
  private canvas: HTMLCanvasElement | null = null;
  private ro: ResizeObserver | null = null;
  private theme: MutationObserver | null = null;
  private built = false;

  /** پس از setLocale */
  relocale() { this.build(); }
  connectedCallback() {
    if (!this.built) this.build();
    else if (this.canvas) {
      this.ro?.observe(this.canvas); // جابه‌جا شدن در صفحه
      this.redraw();
    }
    // رنگ جوهر از تم می‌آید
    if (typeof MutationObserver !== "undefined") {
      this.theme ??= new MutationObserver(() => this.redraw());
      this.theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
    }
  }
  disconnectedCallback() {
    this.ro?.disconnect();
    this.theme?.disconnect();
  }
  attributeChangedCallback(_n: string, old: string | null, next: string | null) {
    if (this.built && old !== next) this.build();
  }

  private get locked() {
    return this.hasAttribute("disabled") || this.hasAttribute("readonly");
  }
  private get penWidth() {
    return numAttr(this, "pen-width", 2.5);
  }

  private build() {
    const S = msg().signature;
    const label = this.getAttribute("label");
    const err = this.getAttribute("error");
    const hint = this.getAttribute("hint") ?? (this.locked ? null : S.hint);
    const typed = bool(this, "allow-typed", true) && !this.locked;
    this.innerHTML = `<div class="k-field k-signature"${this.hasAttribute("disabled") ? " data-disabled" : ""}${err ? " data-invalid" : ""}>
      ${label ? `<span class="k-label">${esc(label)}${this.hasAttribute("required") ? '<span class="k-label__required" aria-hidden="true">*</span>' : ""}</span>` : ""}
      ${typed ? `<div class="k-signature__modes" role="radiogroup" aria-label="${esc(label ?? S.label)}">${(["draw", "type"] as const).map((m) => `<button type="button" role="radio" class="k-signature__mode" data-mode="${m}" aria-checked="${this.mode === m}" tabindex="${this.mode === m ? 0 : -1}">${esc(S[m])}</button>`).join("")}</div>` : ""}
      <div class="k-signature__pad">
        ${this.mode === "draw"
          ? `<canvas class="k-signature__canvas" role="img"${err || hint ? ` aria-describedby="${this.key}-hint"` : ""}></canvas>`
          : `<label class="k-signature__typed"><span class="k-sr-only">${esc(S.typedLabel)}</span><input class="k-signature__typed-input" placeholder="${esc(S.typedLabel)}" autocomplete="name" value="${esc(this.typed)}"></label>`}
        <span class="k-signature__line" aria-hidden="true">×</span>
        ${this.locked ? "" : `<div class="k-signature__tools">${this.mode === "draw" ? `<button type="button" class="k-signature__tool" data-undo aria-label="${esc(S.undo)}" title="${esc(S.undo)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 5 4 8.5 7.5 12M4.5 8.5h7a4 4 0 0 1 0 8H9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ""}<button type="button" class="k-signature__tool" data-clear>${esc(S.clear)}</button></div>`}
      </div>
      ${err ? `<p class="k-hint k-hint--error" id="${this.key}-hint" role="alert">${esc(err)}</p>` : hint ? `<p class="k-hint" id="${this.key}-hint">${esc(hint)}</p>` : ""}
      <span class="k-sr-only" aria-live="polite"></span>
    </div>`;
    this.built = true;
    const root = this.firstElementChild as HTMLElement;
    root.querySelectorAll<HTMLButtonElement>("[data-mode]").forEach((b) => b.addEventListener("click", () => {
      this.mode = b.dataset.mode as "draw" | "type";
      this.build();
      (this.querySelector(".k-signature__typed-input") as HTMLInputElement | null)?.focus();
      this.commit();
    }));
    root.querySelector(".k-signature__modes")?.addEventListener("keydown", (e) => {
      if (!/^Arrow(Up|Down|Left|Right)$/.test((e as KeyboardEvent).key)) return;
      e.preventDefault();
      this.mode = this.mode === "draw" ? "type" : "draw";
      this.build();
      this.querySelector<HTMLElement>(`[data-mode="${this.mode}"]`)?.focus();
      this.commit();
    });
    root.querySelector("[data-undo]")?.addEventListener("click", () => this.undo());
    root.querySelector("[data-clear]")?.addEventListener("click", () => this.clear());
    const input = root.querySelector<HTMLInputElement>(".k-signature__typed-input");
    input?.addEventListener("input", () => { this.typed = input.value; this.commit(); });
    this.canvas = root.querySelector("canvas");
    if (this.canvas) this.wireCanvas(this.canvas);
    this.ro?.disconnect();
    if (this.canvas && typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => this.redraw());
      this.ro.observe(this.canvas);
    }
    this.redraw();
    this.paintState();
    // innerHTML بالا input پنهان را هم پاک می‌کند؛ بدون این، نشان‌دادن خطای سرور امضای کشیده‌شده را از فرم حذف می‌کرد
    syncHidden(this, this.getAttribute("name"), this.isEmpty() ? "" : this.toDataURL() ?? "");
  }

  private wireCanvas(c: HTMLCanvasElement) {
    const at = (e: PointerEvent): Pt => {
      const r = c.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 0.5];
    };
    c.addEventListener("pointerdown", (e) => {
      if (this.locked || (e.pointerType === "mouse" && e.button !== 0)) return;
      c.setPointerCapture(e.pointerId);
      this.current = [at(e)];
      this.redraw();
    });
    c.addEventListener("pointermove", (e) => {
      const s = this.current;
      if (!s) return;
      const r = c.getBoundingClientRect();
      const coalesced = e.getCoalescedEvents?.();
      for (const ev of coalesced && coalesced.length ? coalesced : [e]) {
        const p = at(ev);
        const last = s[s.length - 1];
        const d = Math.hypot(p[0] - last[0], p[1] - last[1]) * r.width;
        if (d < 1.2) continue;
        if (ev.pointerType !== "pen") p[2] = Math.max(0.15, Math.min(0.75, 0.75 - d / 60));
        s.push(p);
      }
      this.redraw();
    });
    const up = () => {
      if (!this.current) return;
      this.strokes.push(this.current);
      this.current = null;
      this.commit(this.strokes.length === 1 ? msg().signature.signed : undefined);
    };
    c.addEventListener("pointerup", up);
    c.addEventListener("pointercancel", () => { this.current = null; this.redraw(); });
  }

  private paint(ctx: CanvasRenderingContext2D, w: number, h: number, list: Pt[][], color: string, scale: number) {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineCap = ctx.lineJoin = "round";
    const pw = this.penWidth;
    for (const s of list) {
      if (s.length === 1) {
        ctx.beginPath();
        ctx.arc(s[0][0] * w, s[0][1] * h, (pw * scale * (0.6 + s[0][2])) / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      for (let i = 1; i < s.length; i++) {
        const p0 = s[i - 1], p1 = s[i];
        const m0 = i > 1 ? [(s[i - 2][0] + p0[0]) / 2, (s[i - 2][1] + p0[1]) / 2] : p0;
        const m1 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
        ctx.lineWidth = pw * scale * (0.6 + (p0[2] + p1[2]) / 2);
        ctx.beginPath();
        ctx.moveTo(m0[0] * w, m0[1] * h);
        ctx.quadraticCurveTo(p0[0] * w, p0[1] * h, m1[0] * w, m1[1] * h);
        if (i === s.length - 1) ctx.lineTo(p1[0] * w, p1[1] * h);
        ctx.stroke();
      }
    }
  }

  private redraw() {
    const c = this.canvas;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const dpr = (typeof devicePixelRatio === "number" && devicePixelRatio) || 1;
    c.width = Math.max(1, Math.round(r.width * dpr));
    c.height = Math.max(1, Math.round(r.height * dpr));
    const ctx = c.getContext("2d");
    if (ctx) this.paint(ctx, c.width, c.height, this.current ? [...this.strokes, this.current] : this.strokes, getComputedStyle(c).color, dpr);
  }

  /** آیا امضا خالی است */
  isEmpty() {
    return this.mode === "type" ? !this.typed.trim() : this.strokes.length === 0;
  }
  /** تصویر PNG امضا با پس‌زمینهٔ شفاف و جوهر export-color */
  toDataURL(type = "image/png"): string | null {
    if (this.isEmpty()) return null;
    const c = this.canvas;
    const w = c?.width || 600, h = c?.height || 200;
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d");
    if (!ctx) return null;
    const color = this.getAttribute("export-color") ?? "#0b0c0f";
    if (this.mode === "type") {
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = "rtl";
      ctx.font = `700 ${Math.round(h * 0.34)}px ${getComputedStyle(this).getPropertyValue("--k-font-display") || "sans-serif"}`;
      ctx.fillText(this.typed.trim(), w / 2, h / 2, w * 0.9);
    } else this.paint(ctx, w, h, this.strokes, color, w / (c?.getBoundingClientRect().width || w));
    return out.toDataURL(type);
  }
  undo() {
    this.strokes.pop();
    this.redraw();
    this.commit();
  }
  clear() {
    this.strokes = [];
    this.typed = "";
    const input = this.querySelector<HTMLInputElement>(".k-signature__typed-input");
    if (input) input.value = "";
    this.redraw();
    this.commit(msg().signature.cleared);
  }

  private paintState() {
    const root = this.firstElementChild as HTMLElement | null;
    if (!root) return;
    const empty = this.isEmpty();
    root.toggleAttribute("data-empty", empty);
    const S = msg().signature;
    this.canvas?.setAttribute("aria-label", `${S.area}${empty ? `${msg().common.comma}${S.empty}` : ""}`);
    const undo = root.querySelector<HTMLButtonElement>("[data-undo]");
    if (undo) undo.disabled = this.strokes.length === 0;
    const clear = root.querySelector<HTMLButtonElement>("[data-clear]");
    if (clear) clear.disabled = empty;
  }

  private commit(announce?: string) {
    const url = this.toDataURL();
    this.paintState();
    syncHidden(this, this.getAttribute("name"), url ?? "");
    if (announce) this.querySelector(".k-signature [aria-live]")!.textContent = announce;
    emit(this, "kashi-change", { value: url });
  }
}

export interface CropAreaDetail {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * برش تصویر: تصویر زیر کادر ثابت جابه‌جا و بزرگ می‌شود و همیشه کادر را پر نگه می‌دارد.
 * ویژگی‌ها: src، alt، aspect (مثل 1 یا 16/9)، shape="circle"، max-zoom، rotatable (پیش‌فرض true)، label.
 * رویداد kashi-change با { area, zoom, rotation } (ناحیه به پیکسل تصویر). متد crop({ width, type }) ← Promise<Blob>.
 */
export class KashiImageCropper extends HTMLBase {
  static observedAttributes = ["src", "alt", "aspect", "shape", "max-zoom", "rotatable", "label"];
  private s: CropS = { x: 0, y: 0, zoom: 1, rotation: 0 };
  private nat: { w: number; h: number } | null = null;
  private stage: HTMLDivElement | null = null;
  private img: HTMLImageElement | null = null;
  private ro: ResizeObserver | null = null;
  private pointers = new Map<number, { x: number; y: number }>();
  private drag: { id: number; x: number; y: number; sx: number; sy: number } | null = null;
  // کلیک یا لمس بدون کشیدن منوی جابه‌جایی را باز می‌کند (WCAG 2.5.7)
  private moved = false;
  private pinch: { d: number; zoom: number } | null = null;

  /** پس از setLocale */
  relocale() { this.build(); }
  connectedCallback() {
    if (!this.stage) this.build();
    else {
      this.ro?.observe(this.stage); // جابه‌جا شدن در صفحه
      this.layout();
    }
  }
  disconnectedCallback() {
    this.ro?.disconnect();
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.stage || old === next) return;
    if (n === "src") { this.nat = null; this.s = { x: 0, y: 0, zoom: 1, rotation: 0 }; this.img!.src = next ?? ""; }
    else if (n === "shape" || n === "aspect") { this.querySelector(".k-cropper")!.setAttribute("data-shape", this.getAttribute("shape") ?? "rect"); this.layout(); }
    else this.build();
  }

  private get aspect() {
    const a = this.getAttribute("aspect");
    if (!a) return 1;
    const [p, q] = a.split("/").map(Number);
    return q ? p / q : p || 1;
  }
  private get maxZoom() {
    return numAttr(this, "max-zoom", 4);
  }

  private build() {
    const C = msg().cropper;
    const label = this.getAttribute("label");
    const btn = (attr: string, aria: string, path: string) => `<button type="button" class="k-cropper__btn" ${attr} aria-label="${esc(aria)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    this.innerHTML = `<div class="k-cropper" data-shape="${esc(this.getAttribute("shape") ?? "rect")}">
      ${label ? `<span class="k-label">${esc(label)}</span>` : ""}
      <div class="k-cropper__stage" dir="ltr" tabindex="0" role="application" aria-roledescription="${esc(C.label)}" aria-label="${esc(C.area)}">
        <img class="k-cropper__img" alt="${esc(this.getAttribute("alt") ?? "")}" draggable="false" style="opacity:0">
        <div class="k-cropper__frame" aria-hidden="true"><span class="k-cropper__grid"></span></div>
      </div>
      <div class="k-cropper__controls">
        ${btn('data-zoom="out"', `${C.zoom} −`, "M5 10h10")}
        <input type="range" class="k-slider k-cropper__zoom" min="1" max="${this.maxZoom}" step="0.01" value="1" aria-label="${esc(C.zoom)}">
        ${btn('data-zoom="in"', `${C.zoom} +`, "M5 10h10M10 5v10")}
        ${bool(this, "rotatable", true) ? btn("data-rotate", C.rotate, "M15.5 9A5.5 5.5 0 1 0 14 13.3M15.5 4.5V9H11") : ""}
      </div>
      <span class="k-sr-only" aria-live="polite"></span>
    </div>`;
    this.stage = this.querySelector(".k-cropper__stage");
    this.img = this.querySelector(".k-cropper__img");
    this.img!.addEventListener("load", () => { this.nat = { w: this.img!.naturalWidth, h: this.img!.naturalHeight }; this.move(this.s); });
    this.img!.src = this.getAttribute("src") ?? "";
    const st = this.stage!;
    st.addEventListener("pointerdown", (e) => {
      st.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom: this.s.zoom };
        this.drag = null;
      } else this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: this.s.x, sy: this.s.y };
      this.moved = this.pointers.size > 1;
    });
    st.addEventListener("pointermove", (e) => {
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const g = this.geom();
      if (this.pinch && this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.move({ ...this.s, zoom: (this.pinch.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / this.pinch.d });
      } else if (this.drag?.id === e.pointerId) {
        if (!this.moved && Math.hypot(e.clientX - this.drag.x, e.clientY - this.drag.y) < 4) return;
        if (!this.moved) closeMoveMenu();
        this.moved = true;
        this.move({ ...this.s, x: this.drag.sx + (e.clientX - this.drag.x) / g.fw, y: this.drag.sy + (e.clientY - this.drag.y) / g.fh });
      }
    });
    const end = (e: PointerEvent) => {
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinch = null;
      if (this.drag?.id === e.pointerId) this.drag = null;
    };
    st.addEventListener("pointerup", end);
    st.addEventListener("pointercancel", end);
    st.setAttribute("aria-haspopup", "menu");
    st.setAttribute("aria-expanded", "false");
    st.addEventListener("click", () => {
      if (this.moved) return;
      const nudge = (dx: number, dy: number) => {
        this.move({ ...this.s, x: this.s.x + dx, y: this.s.y + dy });
        this.say(C.moved(num(this, Math.round((0.5 - this.s.x) * 100)), num(this, Math.round((0.5 - this.s.y) * 100))));
      };
      moveMenu(this, st, C.menu, () => [
        { label: C.up, keepOpen: true, run: () => nudge(0, 0.1) },
        { label: C.down, keepOpen: true, run: () => nudge(0, -0.1) },
        { label: C.right, keepOpen: true, run: () => nudge(-0.1, 0) },
        { label: C.left, keepOpen: true, run: () => nudge(0.1, 0) },
        { label: C.center, run: () => { this.move({ ...this.s, x: 0, y: 0 }); this.say(C.reset); } },
      ]);
    });
    st.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      this.move({ ...this.s, zoom: this.s.zoom * Math.exp(-e.deltaY / 400) });
    }, { passive: false });
    st.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 0.1 : 0.02;
      const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
      if (moves[e.key]) {
        e.preventDefault();
        this.move({ ...this.s, x: this.s.x + moves[e.key][0], y: this.s.y + moves[e.key][1] });
        this.say(C.moved(num(this, Math.round((0.5 - this.s.x) * 100)), num(this, Math.round((0.5 - this.s.y) * 100))));
      } else if (e.key === "+" || e.key === "=") { e.preventDefault(); this.zoomBy(1.1); }
      else if (e.key === "-" || e.key === "_") { e.preventDefault(); this.zoomBy(1 / 1.1); }
      else if (e.key === "0") { e.preventDefault(); this.move({ x: 0, y: 0, zoom: 1, rotation: 0 }); this.say(C.reset); }
    });
    const range = this.querySelector<HTMLInputElement>(".k-cropper__zoom")!;
    range.addEventListener("input", () => this.move({ ...this.s, zoom: Number(range.value) }));
    this.querySelector('[data-zoom="in"]')!.addEventListener("click", () => this.zoomBy(1.2));
    this.querySelector('[data-zoom="out"]')!.addEventListener("click", () => this.zoomBy(1 / 1.2));
    this.querySelector("[data-rotate]")?.addEventListener("click", () => this.move({ ...this.s, x: 0, y: 0, rotation: (this.s.rotation + 90) % 360 }));
    this.ro?.disconnect();
    if (typeof ResizeObserver !== "undefined") {
      this.ro = new ResizeObserver(() => this.move(this.s, false));
      this.ro.observe(st);
    }
    this.layout();
  }

  private say(text: string) {
    this.querySelector(".k-cropper [aria-live]")!.textContent = text;
  }
  private zoomBy(f: number) {
    this.move({ ...this.s, zoom: this.s.zoom * f });
    this.say(msg().cropper.zoomed(num(this, Math.round(this.s.zoom * 100))));
  }

  private geom() {
    const st = this.stage!;
    const W = st.clientWidth, H = st.clientHeight, pad = 16, a = this.aspect;
    const fw = Math.max(1, Math.min(W - pad * 2, (H - pad * 2) * a));
    const fh = fw / a;
    const side = this.s.rotation % 180 !== 0;
    const iw = this.nat ? (side ? this.nat.h : this.nat.w) : 1;
    const ih = this.nat ? (side ? this.nat.w : this.nat.h) : 1;
    return { W, H, fw, fh, iw, ih, side, base: Math.max(fw / iw, fh / ih) };
  }

  /** ناحیهٔ برش فعلی به پیکسل تصویر (بعد از چرخش) */
  get area(): CropAreaDetail {
    const g = this.geom();
    const sc = g.base * this.s.zoom;
    return { x: Math.max(0, (g.iw * sc) / 2 - this.s.x * g.fw - g.fw / 2) / sc, y: Math.max(0, (g.ih * sc) / 2 - this.s.y * g.fh - g.fh / 2) / sc, width: g.fw / sc, height: g.fh / sc };
  }

  private move(next: CropS, fire = true) {
    const zoom = Math.min(this.maxZoom, Math.max(1, next.zoom));
    this.s = { ...next, zoom };
    const g = this.geom();
    const sc = g.base * zoom;
    const mx = Math.max(0, (g.iw * sc - g.fw) / 2) / g.fw, my = Math.max(0, (g.ih * sc - g.fh) / 2) / g.fh;
    this.s.x = Math.min(mx, Math.max(-mx, this.s.x));
    this.s.y = Math.min(my, Math.max(-my, this.s.y));
    this.layout();
    if (fire && this.nat) emit(this, "kashi-change", { area: this.area, zoom: this.s.zoom, rotation: this.s.rotation });
  }

  private layout() {
    if (!this.stage || !this.img) return;
    const g = this.geom();
    const frame = this.querySelector<HTMLElement>(".k-cropper__frame")!;
    frame.style.inlineSize = `${g.fw}px`;
    frame.style.blockSize = `${g.fh}px`;
    const range = this.querySelector<HTMLInputElement>(".k-cropper__zoom")!;
    range.value = String(this.s.zoom);
    range.setAttribute("aria-valuetext", msg().common.percent(num(this, Math.round(this.s.zoom * 100))));
    this.querySelector<HTMLButtonElement>('[data-zoom="out"]')!.disabled = this.s.zoom <= 1;
    this.querySelector<HTMLButtonElement>('[data-zoom="in"]')!.disabled = this.s.zoom >= this.maxZoom;
    if (!this.nat) return;
    const sc = g.base * this.s.zoom;
    const w = (g.side ? g.ih : g.iw) * sc, h = (g.side ? g.iw : g.ih) * sc;
    const tx = g.W / 2 + this.s.x * g.fw - (g.iw * sc) / 2 + (g.side ? (g.iw * sc - g.ih * sc) / 2 : 0);
    const ty = g.H / 2 + this.s.y * g.fh - (g.ih * sc) / 2 + (g.side ? (g.ih * sc - g.iw * sc) / 2 : 0);
    Object.assign(this.img.style, { opacity: "1", inlineSize: `${w}px`, blockSize: `${h}px`, transform: `translate(${tx}px, ${ty}px) rotate(${this.s.rotation}deg)` });
  }

  /** تصویر بریده‌شده (پیش‌فرض WebP) */
  async crop({ width, type = "image/webp", quality = 0.92 }: { width?: number; type?: string; quality?: number } = {}): Promise<Blob | null> {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = this.getAttribute("src") ?? "";
    await img.decode();
    const a = this.area, rot = this.s.rotation, side = rot % 180 !== 0;
    const rw = side ? img.naturalHeight : img.naturalWidth, rh = side ? img.naturalWidth : img.naturalHeight;
    const outW = Math.round(width ?? a.width), outH = Math.round((outW * a.height) / a.width);
    const c = document.createElement("canvas");
    c.width = outW;
    c.height = outH;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    if (this.getAttribute("shape") === "circle") { ctx.beginPath(); ctx.ellipse(outW / 2, outH / 2, outW / 2, outH / 2, 0, 0, Math.PI * 2); ctx.clip(); }
    const k = outW / a.width;
    ctx.scale(k, k);
    ctx.translate(-a.x + rw / 2, -a.y + rh / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    return new Promise((done) => c.toBlob((b) => done(b), type, quality));
  }
}

define("kashi-signature-pad", KashiSignaturePad, "block");
define("kashi-image-cropper", KashiImageCropper, "block");
