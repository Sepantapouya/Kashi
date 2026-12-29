"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faCropper } from "@kashi-ui/persian";
import { MoveMenu } from "./MoveMenu.js";
import { useHeldFocus } from "./utils.js";

/** ناحیهٔ برش به پیکسل تصویر اصلی (بعد از چرخش) */
export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CropState {
  /** جابه‌جایی مرکز تصویر از مرکز کادر، به نسبت اندازهٔ کادر */
  x: number;
  y: number;
  /** ۱ = تصویر کادر را تازه پر کرده است */
  zoom: number;
  /** ۰، ۹۰، ۱۸۰ یا ۲۷۰ */
  rotation: number;
}

export interface ImageCropperHandle {
  /** تصویر بریده‌شده به Blob (پیش‌فرض WebP، اگر مرورگر بخواهد PNG) */
  crop: (options?: CropImageOptions) => Promise<Blob | null>;
  reset: () => void;
}

export interface CropImageOptions {
  /** پهنای خروجی به پیکسل؛ پیش‌فرض اندازهٔ واقعی ناحیه */
  width?: number;
  type?: string;
  quality?: number;
  /** برش دایره‌ای (گوشه‌ها شفاف) */
  circle?: boolean;
}

export interface ImageCropperProps {
  src: string;
  alt?: string;
  /** نسبت پهنا به ارتفاع کادر @default 1 */
  aspect?: number;
  /** کادر دایره‌ای برای عکس پروفایل */
  shape?: "rect" | "circle";
  /** بیشترین بزرگ‌نمایی @default 4 */
  maxZoom?: number;
  value?: CropState;
  defaultValue?: Partial<CropState>;
  onChange?: (state: CropState) => void;
  /** بعد از هر تغییر، ناحیهٔ برش به پیکسل تصویر */
  onCropComplete?: (area: CropArea, state: CropState) => void;
  /** دکمهٔ چرخش @default true */
  rotatable?: boolean;
  label?: ReactNode;
  className?: string;
}

const START: CropState = { x: 0, y: 0, zoom: 1, rotation: 0 };
const clampN = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** تصویر را با ناحیه و چرخش داده‌شده می‌بُرد؛ برای سرور هم قابل استفاده است (در مرورگر) */
export async function cropImage(src: string, area: CropArea, rotation = 0, { width, type = "image/webp", quality = 0.92, circle }: CropImageOptions = {}): Promise<Blob | null> {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await img.decode();
  const rad = (rotation * Math.PI) / 180;
  const side = rotation % 180 !== 0;
  const rw = side ? img.naturalHeight : img.naturalWidth;
  const rh = side ? img.naturalWidth : img.naturalHeight;
  const outW = Math.round(width ?? area.width);
  const outH = Math.round((outW * area.height) / area.width);
  const c = document.createElement("canvas");
  c.width = outW;
  c.height = outH;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const k = outW / area.width;
  if (circle) {
    ctx.beginPath();
    ctx.ellipse(outW / 2, outH / 2, outW / 2, outH / 2, 0, 0, Math.PI * 2);
    ctx.clip();
  }
  ctx.scale(k, k);
  ctx.translate(-area.x + rw / 2, -area.y + rh / 2);
  ctx.rotate(rad);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return new Promise((done) => c.toBlob((b) => done(b), type, quality));
}

/**
 * برش تصویر برای عکس پروفایل و کاور: تصویر زیر کادر ثابت جابه‌جا و بزرگ می‌شود (کشیدن، چرخ ماوس، دو انگشت یا کیبورد)
 * و همیشه کادر را پر نگه می‌دارد. خروجی با ref.crop() یا تابع cropImage.
 */
export const ImageCropper = forwardRef<ImageCropperHandle, ImageCropperProps>(function ImageCropper(
  { src, alt = "", aspect: aspectProp = 1, shape = "rect", maxZoom = 4, value, defaultValue, onChange, onCropComplete, rotatable = true, label, className },
  ref,
) {
  // نسبت صفر یا نامعتبر کادر بی‌نهایت می‌ساخت
  const aspect = aspectProp > 0 && Number.isFinite(aspectProp) ? aspectProp : 1;
  const M = useMessages({ common: faCommon, cropper: faCropper });
  const { n } = useKashiLocale();
  const C = M.cropper;
  const root = useHeldFocus<HTMLDivElement>();
  const stage = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [inner, setInner] = useState<CropState>({ ...START, ...defaultValue });
  const state = value ?? inner;
  // آخرین حالت، تا کلیدها و رویدادهای پشت‌سرهم (پیش از رندر بعدی) روی حالت کهنه حساب نشوند
  const latest = useRef(state);
  latest.current = state;
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [live, setLive] = useState("");
  const drag = useRef<{ id: number; x: number; y: number; start: CropState } | null>(null);
  // کلیک یا لمس بدون کشیدن منوی جابه‌جایی را باز می‌کند (WCAG 2.5.7)
  const moved = useRef(false);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const pinch = useRef<{ d: number; zoom: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());

  const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
  useIso(() => {
    const el = stage.current;
    if (!el) return;
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // تصویری که پیش از hydrate شدن (یا از حافظهٔ مرورگر) بارگذاری شده، رویداد load را دوباره نمی‌فرستد
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth) setNat({ w: img.naturalWidth, h: img.naturalHeight });
  }, [src]);

  // کادر: بزرگ‌ترین مستطیل با نسبت aspect با ۱۶px فاصله از لبه‌ها
  const pad = 16;
  const fw = Math.max(1, Math.min(box.w - pad * 2, (box.h - pad * 2) * aspect));
  const fh = fw / aspect;
  const side = state.rotation % 180 !== 0;
  const iw = nat ? (side ? nat.h : nat.w) : 1;
  const ih = nat ? (side ? nat.w : nat.h) : 1;
  const base = Math.max(fw / iw, fh / ih);
  const scale = base * state.zoom;

  const clampState = useCallback((s: CropState): CropState => {
    const zoom = clampN(s.zoom, 1, maxZoom);
    const sc = base * zoom;
    const mx = Math.max(0, (iw * sc - fw) / 2) / fw;
    const my = Math.max(0, (ih * sc - fh) / 2) / fh;
    return { ...s, zoom, x: clampN(s.x, -mx, mx), y: clampN(s.y, -my, my) };
  }, [base, iw, ih, fw, fh, maxZoom]);

  const area = useCallback((s: CropState): CropArea => {
    const sc = base * s.zoom;
    return {
      x: Math.max(0, (iw * sc) / 2 - s.x * fw - fw / 2) / sc,
      y: Math.max(0, (ih * sc) / 2 - s.y * fh - fh / 2) / sc,
      width: fw / sc,
      height: fh / sc,
    };
  }, [base, iw, ih, fw, fh]);

  const set = useCallback((next: CropState, announce?: string) => {
    const s = clampState(next);
    latest.current = s;
    if (value === undefined) setInner(s);
    onChange?.(s);
    if (nat) onCropComplete?.(area(s), s);
    if (announce) setLive(announce);
  }, [clampState, value, onChange, onCropComplete, area, nat]);

  // وقتی اندازه یا تصویر عوض شد، حالت را دوباره در محدوده بیاور
  useEffect(() => {
    if (nat && box.w) set(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nat, box.w, box.h, aspect]);

  useImperativeHandle(ref, () => ({
    crop: (o) => cropImage(src, area(state), state.rotation, { circle: shape === "circle", ...o }),
    reset: () => set(START),
  }));

  const zoomBy = (f: number) => { const z = latest.current.zoom * f; set({ ...latest.current, zoom: z }, C.zoomed(n(Math.round(clampN(z, 1, maxZoom) * 100)))); };

  // React شنوندهٔ wheel را passive می‌گذارد و preventDefault در آن کار نمی‌کند: صفحه هم‌زمان با بزرگ‌نمایی اسکرول می‌شد
  const wheel = useRef<(e: WheelEvent) => void>(() => {});
  wheel.current = (e) => {
    if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return;
    e.preventDefault();
    set({ ...latest.current, zoom: latest.current.zoom * Math.exp(-e.deltaY / 400) });
  };
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const on = (e: WheelEvent) => wheel.current(e);
    el.addEventListener("wheel", on, { passive: false });
    return () => el.removeEventListener("wheel", on);
  }, []);

  const nudge = (dx: number, dy: number) => {
    const next = clampState({ ...latest.current, x: latest.current.x + dx, y: latest.current.y + dy });
    set(next, C.moved(n(Math.round((0.5 - next.x) * 100)), n(Math.round((0.5 - next.y) * 100))));
  };

  const tx = box.w / 2 + state.x * fw - (iw * scale) / 2;
  const ty = box.h / 2 + state.y * fh - (ih * scale) / 2;

  return (
    <div ref={root} className={cx("k-cropper", className)} data-shape={shape}>
      {label && <span className="k-label">{label}</span>}
      <div
        ref={stage}
        className="k-cropper__stage"
        dir="ltr"
        tabIndex={0}
        role="application"
        aria-roledescription={C.label}
        aria-label={C.area}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom: latest.current.zoom };
            drag.current = null;
          } else drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start: latest.current };
          moved.current = pointers.current.size > 1;
        }}
        onPointerMove={(e) => {
          if (!pointers.current.has(e.pointerId)) return;
          pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pinch.current && pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()];
            set({ ...latest.current, zoom: (pinch.current.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d });
          } else if (drag.current?.id === e.pointerId) {
            const d = drag.current;
            if (!moved.current && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
            moved.current = true;
            set({ ...d.start, x: d.start.x + (e.clientX - d.x) / fw, y: d.start.y + (e.clientY - d.y) / fh });
          }
        }}
        onPointerUp={(e) => {
          pointers.current.delete(e.pointerId);
          if (pointers.current.size < 2) pinch.current = null;
          if (drag.current?.id === e.pointerId) drag.current = null;
        }}
        onPointerCancel={(e) => { pointers.current.delete(e.pointerId); drag.current = null; pinch.current = null; }}
        onClick={(e) => {
          if (moved.current) return;
          const anchor = e.currentTarget;
          setMenu((m) => (m ? null : anchor));
        }}
        aria-haspopup="menu"
        aria-expanded={!!menu}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.02;
          const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
          if (moves[e.key]) {
            e.preventDefault();
            const [dx, dy] = moves[e.key];
            nudge(dx, dy);
          } else if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomBy(1.1); }
          else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomBy(1 / 1.1); }
          else if (e.key === "0") { e.preventDefault(); set(START, C.reset); }
        }}
      >
        <img
          ref={imgRef}
          className="k-cropper__img"
          src={src}
          alt={alt}
          draggable={false}
          onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          style={nat ? {
            inlineSize: (side ? ih : iw) * scale,
            blockSize: (side ? iw : ih) * scale,
            transform: `translate(${tx + (side ? (iw * scale - ih * scale) / 2 : 0)}px, ${ty + (side ? (ih * scale - iw * scale) / 2 : 0)}px) rotate(${state.rotation}deg)`,
          } : { opacity: 0 }}
        />
        <div className="k-cropper__frame" aria-hidden="true" style={{ inlineSize: fw, blockSize: fh }}>
          <span className="k-cropper__grid" />
        </div>
      </div>
      {menu && (
        <MoveMenu
          anchor={menu}
          label={C.menu}
          onClose={(focus) => {
            setMenu(null);
            if (focus) menu.focus();
          }}
          actions={[
            { label: C.up, keepOpen: true, onSelect: () => nudge(0, 0.1) },
            { label: C.down, keepOpen: true, onSelect: () => nudge(0, -0.1) },
            { label: C.right, keepOpen: true, onSelect: () => nudge(-0.1, 0) },
            { label: C.left, keepOpen: true, onSelect: () => nudge(0.1, 0) },
            { label: C.center, onSelect: () => set({ ...latest.current, x: 0, y: 0 }, C.reset) },
          ]}
        />
      )}
      <div className="k-cropper__controls">
        <button type="button" className="k-cropper__btn" onClick={() => zoomBy(1 / 1.2)} aria-label={`${C.zoom} −`} disabled={state.zoom <= 1}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
        <input
          type="range"
          className="k-slider k-cropper__zoom"
          min={1}
          max={maxZoom}
          step={0.01}
          value={state.zoom}
          aria-label={C.zoom}
          aria-valuetext={M.common.percent(n(Math.round(state.zoom * 100)))}
          onChange={(e) => set({ ...latest.current, zoom: Number(e.target.value) })}
        />
        <button type="button" className="k-cropper__btn" onClick={() => zoomBy(1.2)} aria-label={`${C.zoom} +`} disabled={state.zoom >= maxZoom}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10M10 5v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
        {rotatable && (
          <button type="button" className="k-cropper__btn" onClick={() => set({ ...latest.current, rotation: (latest.current.rotation + 90) % 360, x: 0, y: 0 })} aria-label={C.rotate} title={C.rotate}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 9A5.5 5.5 0 1 0 14 13.3M15.5 4.5V9H11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        )}
      </div>
      <span className="k-sr-only" aria-live="polite">{live}</span>
    </div>
  );
});
