"use client";

import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";
import { faCommon, faSignature } from "@kashi-ui/persian";
import { useHeldFocus, useFormReset } from "./utils.js";

/** یک خط امضا: نقطه‌ها به نسبت کادر (۰ تا ۱) و فشار قلم، تا با تغییر اندازه دوباره کشیده شود */
export type SignatureStroke = Array<[x: number, y: number, pressure: number]>;

export interface SignaturePadHandle {
  clear: () => void;
  undo: () => void;
  isEmpty: () => boolean;
  /** تصویر PNG با پس‌زمینهٔ شفاف و جوهر exportColor؛ اگر امضا خالی باشد null */
  toDataURL: (type?: string) => string | null;
  strokes: () => SignatureStroke[];
}

export interface SignaturePadProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** تصویر امضا (data URL) که بعد از هر خط ساخته می‌شود */
  onChange?: (dataUrl: string | null) => void;
  /** خط‌های اولیه (برای بازگرداندن امضای ذخیره‌شده) */
  defaultStrokes?: SignatureStroke[];
  /** نام فیلد فرم؛ data URL در ورودی پنهان می‌رود */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** امکان تایپ نام به‌جای رسم (برای کیبورد و صفحه‌خوان) @default true */
  allowTyped?: boolean;
  /** پهنای پایهٔ قلم به پیکسل CSS @default 2.5 */
  penWidth?: number;
  /** رنگ جوهر در تصویر خروجی، مستقل از تم @default "#0b0c0f" */
  exportColor?: string;
  id?: string;
  className?: string;
}

const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/**
 * کادر امضا با ماوس، قلم و لمس: خط‌ها نرم (منحنی درجهٔ دو) و پهنایشان با فشار و سرعت قلم تغییر می‌کند.
 * برگرداندن آخرین خط، پاک کردن، و حالت «تایپ امضا» برای کسی که نمی‌تواند رسم کند.
 */
export const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(function SignaturePad(
  { label, hint, error, onChange, defaultStrokes = [], name, required, disabled, readOnly, allowTyped = true, penWidth = 2.5, exportColor = "#0b0c0f", id, className },
  ref,
) {
  const M = useMessages({ common: faCommon, signature: faSignature });
  const S = M.signature;
  const autoId = useId();
  const fieldId = id ?? autoId;
  const root = useHeldFocus<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<SignatureStroke[]>(defaultStrokes ?? []);
  const current = useRef<SignatureStroke | null>(null);
  const [count, setCount] = useState(defaultStrokes?.length ?? 0);
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const [typed, setTyped] = useState("");
  const [data, setData] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const locked = disabled || readOnly;

  const paint = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, list: SignatureStroke[], color: string, scale = 1) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of list) {
      if (s.length === 1) {
        ctx.beginPath();
        ctx.arc(s[0][0] * w, s[0][1] * h, (penWidth * scale * (0.6 + s[0][2])) / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      for (let i = 1; i < s.length; i++) {
        const p0 = s[i - 1], p1 = s[i];
        const m0 = i > 1 ? [(s[i - 2][0] + p0[0]) / 2, (s[i - 2][1] + p0[1]) / 2] : p0;
        const m1 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
        ctx.lineWidth = penWidth * scale * (0.6 + (p0[2] + p1[2]) / 2);
        ctx.beginPath();
        ctx.moveTo(m0[0] * w, m0[1] * h);
        ctx.quadraticCurveTo(p0[0] * w, p0[1] * h, m1[0] * w, m1[1] * h);
        if (i === s.length - 1) ctx.lineTo(p1[0] * w, p1[1] * h);
        ctx.stroke();
      }
    }
  }, [penWidth]);

  const redraw = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (c.width !== Math.round(r.width * dpr) || c.height !== Math.round(r.height * dpr)) {
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
    }
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    paint(ctx, c.width, c.height, current.current ? [...strokes.current, current.current] : strokes.current, getComputedStyle(c).color, dpr);
  }, [paint]);

  useEffect(() => {
    redraw();
    const c = canvas.current;
    if (!c || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => redraw());
    ro.observe(c);
    // رنگ جوهر از تم می‌آید؛ با عوض شدن تم دوباره بکش
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    mq?.addEventListener?.("change", redraw);
    const theme = new MutationObserver(redraw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });
    return () => { ro.disconnect(); theme.disconnect(); mq?.removeEventListener?.("change", redraw); };
  }, [redraw, mode]);

  const exportImage = useCallback((type = "image/png"): string | null => {
    const c = canvas.current;
    if (typeof document === "undefined") return null;
    const w = c?.width || 600, h = c?.height || 200;
    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const ctx = out.getContext("2d");
    if (!ctx) return null;
    if (mode === "type") {
      if (!typed.trim()) return null;
      ctx.fillStyle = exportColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const family = getComputedStyle(c ?? document.body).getPropertyValue("--k-font-display") || "sans-serif";
      ctx.font = `700 ${Math.round(h * 0.34)}px ${family}`;
      ctx.direction = "rtl";
      ctx.fillText(typed.trim(), w / 2, h / 2, w * 0.9);
      return out.toDataURL(type);
    }
    if (!strokes.current.length) return null;
    paint(ctx, w, h, strokes.current, exportColor, w / (c?.getBoundingClientRect().width || w));
    return out.toDataURL(type);
  }, [mode, typed, exportColor, paint]);

  const commit = useCallback((announce?: string) => {
    const url = exportImage();
    setData(url);
    setCount(strokes.current.length);
    onChange?.(url);
    if (announce) setLive(announce);
  }, [exportImage, onChange]);

  const seen = useRef<string | null>(null);
  useEffect(() => {
    const now = `${mode}:${typed}`, before = seen.current;
    seen.current = now;
    // امضای آغازین (defaultStrokes) هم باید با فرم فرستاده شود
    if (before === null) setData(exportImage());
    // برگشتن از «تایپ» به «کشیدن» مقدار را هم برمی‌گرداند
    else if (before !== now) commit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed, mode]);

  const resets = useFormReset(root, () => {
    strokes.current = defaultStrokes ?? [];
    current.current = null;
    seen.current = "draw:";
    setMode("draw");
    setTyped("");
    setCount(strokes.current.length);
  });
  useEffect(() => {
    if (!resets) return;
    redraw();
    setData(exportImage());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resets]);

  const clear = () => { strokes.current = []; current.current = null; setTyped(""); redraw(); commit(S.cleared); };
  const undo = () => { strokes.current = strokes.current.slice(0, -1); redraw(); commit(); };

  useImperativeHandle(ref, () => ({
    clear, undo,
    isEmpty: () => (mode === "type" ? !typed.trim() : strokes.current.length === 0),
    toDataURL: exportImage,
    strokes: () => strokes.current,
  }));

  const point = (e: React.PointerEvent<HTMLCanvasElement>): [number, number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    const pressure = e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 0.5;
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, pressure];
  };

  const empty = mode === "type" ? !typed.trim() : count === 0;
  const hintId = `${fieldId}-hint`;
  const errId = `${fieldId}-err`;

  return (
    <div ref={root} className={cx("k-field k-signature", className)} data-disabled={disabled || undefined} data-empty={empty || undefined} data-invalid={error ? "" : undefined}>
      {label && <span className="k-label" id={`${fieldId}-label`}>{label}{required && <span className="k-label__required" aria-hidden="true">*</span>}</span>}
      {allowTyped && !locked && (
        <div className="k-signature__modes" role="radiogroup" aria-label={typeof label === "string" ? label : S.label}>
          {(["draw", "type"] as const).map((m) => (
            <button
              key={m} type="button" role="radio" aria-checked={mode === m} tabIndex={mode === m ? 0 : -1} className="k-signature__mode" onClick={() => setMode(m)}
              onKeyDown={(e) => {
                if (!/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
                e.preventDefault();
                setMode(m === "draw" ? "type" : "draw");
                ((e.currentTarget.nextElementSibling ?? e.currentTarget.previousElementSibling) as HTMLElement | null)?.focus();
              }}
            >
              {S[m]}
            </button>
          ))}
        </div>
      )}
      <div className="k-signature__pad">
        {mode === "draw" ? (
          <canvas
            ref={canvas}
            className="k-signature__canvas"
            role="img"
            aria-label={`${S.area}${empty ? `${M.common.comma}${S.empty}` : ""}`}
            aria-describedby={error ? errId : hint || !locked ? hintId : undefined}
            onPointerDown={(e) => {
              if (locked || (e.pointerType === "mouse" && e.button !== 0)) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              current.current = [point(e)];
              redraw();
            }}
            onPointerMove={(e) => {
              const s = current.current;
              if (!s) return;
              const coalesced = e.nativeEvent.getCoalescedEvents?.();
              const events = coalesced && coalesced.length ? coalesced : [e.nativeEvent];
              const r = e.currentTarget.getBoundingClientRect();
              for (const ev of events) {
                const p: [number, number, number] = [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height, ev.pointerType === "pen" && ev.pressure > 0 ? ev.pressure : 0.5];
                const last = s[s.length - 1];
                const d = dist(last, p) * r.width;
                if (d < 1.2) continue;
                // قلم بی‌فشار: هرچه تندتر، نازک‌تر (مثل جوهر واقعی)
                if (ev.pointerType !== "pen") p[2] = Math.max(0.15, Math.min(0.75, 0.75 - d / 60));
                s.push(p);
              }
              redraw();
            }}
            onPointerUp={() => {
              if (!current.current) return;
              strokes.current = [...strokes.current, current.current];
              current.current = null;
              commit(strokes.current.length === 1 ? S.signed : undefined);
            }}
            onPointerCancel={() => { current.current = null; redraw(); }}
          />
        ) : (
          <label className="k-signature__typed">
            <span className="k-sr-only">{S.typedLabel}</span>
            <input className="k-signature__typed-input" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={S.typedLabel} disabled={disabled} readOnly={readOnly} autoComplete="name" />
          </label>
        )}
        <span className="k-signature__line" aria-hidden="true">×</span>
        {!locked && (
          <div className="k-signature__tools">
            {mode === "draw" && (
              <button type="button" className="k-signature__tool" onClick={undo} disabled={count === 0} aria-label={S.undo} title={S.undo}>
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 5 4 8.5 7.5 12M4.5 8.5h7a4 4 0 0 1 0 8H9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            )}
            <button type="button" className="k-signature__tool" onClick={clear} disabled={empty}>{S.clear}</button>
          </div>
        )}
      </div>
      {(hint || !locked) && !error && <span className="k-hint" id={hintId}>{hint ?? (mode === "draw" ? S.hint : null)}</span>}
      {error && <span className="k-hint k-hint--error" id={errId} role="alert">{error}</span>}
      {name && <input type="hidden" name={name} value={data ?? ""} required={required} />}
      <span className="k-sr-only" aria-live="polite">{live}</span>
    </div>
  );
});
