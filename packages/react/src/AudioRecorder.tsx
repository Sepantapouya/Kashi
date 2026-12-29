"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { faCommon, faRecorder, formatDuration, startRecorder, type RecorderErrorCode, type RecorderHandle, type Recording } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { AudioPlayer, wavePath } from "./AudioPlayer.js";
import { Field, describedBy } from "./Field.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { useFormReset } from "./utils.js";

export interface AudioRecorderProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** پایان ضبط ({ blob, duration, peaks }) یا حذف آن (null) */
  onChange?: (recording: Recording | null) => void;
  /** بیشترین زمان به ثانیه؛ با رسیدن به آن ضبط خودش تمام می‌شود @default 300 */
  maxDuration?: number;
  /** نام فیلد فرم؛ صدا به شکل فایل ارسال می‌شود */
  name?: string;
  className?: string;
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const MIC = "M10 12.5a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v4.5a3 3 0 0 0 3 3zM4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5";
const BARS = 40;

/** ضبط صدا با میکروفن: موج زنده، مکث و ادامه، پیش‌شنیدن و حذف، و ارسال با فرم. میکروفن فقط هنگام ضبط روشن است. */
export function AudioRecorder({ label, hint, error, required, disabled, onChange, maxDuration = 300, name, className }: AudioRecorderProps) {
  const M = useMessages({ common: faCommon, recorder: faRecorder }).recorder;
  const { digits } = useKashiLocale();
  const id = useId();
  const rec = useRef<RecorderHandle | null>(null);
  const run = useRef(0);
  const file = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  const [state, setState] = useState<"idle" | "starting" | "recording" | "paused" | "done">("idle");
  const [levels, setLevels] = useState<number[]>([]);
  const [seconds, setSeconds] = useState(0);
  const [result, setResult] = useState<(Recording & { url: string }) | null>(null);
  const [problem, setProblem] = useState<RecorderErrorCode | null>(null);
  const time = (s: number) => formatDuration(s, { digits });

  useEffect(() => () => { run.current++; rec.current?.cancel(); rec.current = null; }, []);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  // دکمه‌ای که زده شد جایش را به دکمهٔ دیگری می‌دهد؛ فوکوس به دکمهٔ اصلی حالت تازه می‌رود
  const moved = useRef(false);
  useEffect(() => { if (moved.current && state !== "starting") { moved.current = false; root.current?.querySelector<HTMLElement>("[data-main]")?.focus({ preventScroll: true }); } }, [state]);

  const put = (r: Recording | null) => {
    const el = file.current;
    if (el && typeof DataTransfer !== "undefined") {
      const box = new DataTransfer();
      if (r) box.items.add(new File([r.blob], `recording.${r.blob.type.includes("mp4") ? "m4a" : r.blob.type.includes("ogg") ? "ogg" : "webm"}`, { type: r.blob.type }));
      el.files = box.files;
    }
    cb.current?.(r);
  };
  const finish = async () => {
    const h = rec.current;
    if (!h) return;
    rec.current = null;
    moved.current = true;
    const mine = run.current, r = await h.stop();
    if (mine !== run.current) return;
    setResult({ ...r, url: URL.createObjectURL(r.blob) });
    setState("done");
    put(r);
  };
  const start = async () => {
    const mine = ++run.current;
    if (result) { setResult(null); put(null); }
    setProblem(null);
    setLevels([]);
    setSeconds(0);
    moved.current = true;
    setState("starting");
    try {
      const h = await startRecorder({ onLevel: (l, s) => { if (mine !== run.current) return; setLevels((old) => [...old.slice(1 - BARS), l]); setSeconds(s); if (s >= maxDuration) void finish(); } });
      if (mine !== run.current) return h.cancel();
      rec.current = h;
      setState("recording");
    } catch (e) {
      if (mine !== run.current) return;
      setState("idle");
      setProblem((e as { code?: RecorderErrorCode }).code ?? "no-mic");
    }
  };
  const drop = () => { run.current++; rec.current?.cancel(); rec.current = null; const had = !!result; setResult(null); moved.current = true; setState("idle"); if (had) put(null); };
  useFormReset(root, () => { run.current++; rec.current?.cancel(); rec.current = null; setResult(null); setProblem(null); setState("idle"); });
  const pause = () => { if (state === "recording") { rec.current?.pause(); setState("paused"); } else { rec.current?.resume(); setState("recording"); } };
  const active = state === "recording" || state === "paused";
  const shown = error ?? (problem && M.errors[problem]);
  const wave = [...Array.from({ length: BARS - levels.length }, () => 0), ...levels];

  return (
    <Field id={id} label={label} hint={hint} error={shown} required={required} className={className}>
      <div ref={root} className="k-recorder" role="group" aria-label={typeof label === "string" ? label : M.label} data-state={state} data-invalid={shown ? "" : undefined}>
        {name && <input ref={file} type="file" name={name} hidden tabIndex={-1} aria-hidden="true" />}
        {state === "done" && result ? (
          <>
            <AudioPlayer src={result.url} peaks={result.peaks} duration={result.duration} aria-label={M.result} />
            <button type="button" className="k-btn k-btn--tertiary k-btn--sm" data-main="" disabled={disabled} onClick={start}>{M.again}</button>
            <button type="button" className="k-btn k-btn--tertiary k-btn--icon k-btn--sm" aria-label={M.remove} disabled={disabled} onClick={drop}><Icon d="M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.6 9.6a1.5 1.5 0 0 0 1.5 1.4h4.8a1.5 1.5 0 0 0 1.5-1.4l.6-9.6" /></button>
          </>
        ) : active ? (
          <>
            <button type="button" className="k-btn k-btn--tertiary k-btn--icon k-btn--sm" aria-label={M.cancel} onClick={drop}><Icon d="m5 5 10 10M15 5 5 15" /></button>
            <span className="k-recorder__dot" aria-hidden="true" />
            <bdi className="k-recorder__time" dir="ltr">{time(seconds)}</bdi>
            <svg className="k-recorder__wave" viewBox={`0 0 ${BARS * 3 - 1} 32`} preserveAspectRatio="none" aria-hidden="true"><path d={wavePath(wave)} /></svg>
            <button type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={pause}>{state === "recording" ? M.pause : M.resume}</button>
            <button type="button" className="k-btn k-btn--primary k-btn--sm" data-main="" onClick={() => void finish()}>{M.stop}</button>
          </>
        ) : (
          <>
            <button type="button" id={id} className="k-btn k-btn--secondary k-recorder__start" data-main="" disabled={disabled} aria-busy={state === "starting" || undefined} aria-describedby={describedBy(id, hint, shown)} onClick={() => { if (state === "idle") void start(); }}><Icon d={MIC} />{M.start}</button>
            <span className="k-recorder__max">{M.max(time(maxDuration))}</span>
          </>
        )}
        <span className="k-sr-only" role="status">{state === "recording" ? M.recording : state === "paused" ? M.paused : state === "done" && result ? M.done(time(result.duration)) : ""}</span>
      </div>
    </Field>
  );
}
