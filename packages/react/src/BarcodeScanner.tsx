"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { faScanner, scanImage, startScanner, toEnDigits, type ScanDetect, type ScanFormat, type ScanHit, type ScannerErrorCode, type ScannerHandle } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { Button } from "./Button.js";
import { useMessages } from "./KashiProvider.js";

export interface ScanResult { value: string; /** «manual» یعنی کاربر دستی نوشت */ format: ScanFormat | "manual" }
export interface BarcodeScannerProps {
  onScan: (result: ScanResult) => void;
  /** @default ["ean13", "ean8", "code128", "qr"] */
  formats?: readonly ScanFormat[];
  /** پس از هر کد روشن بماند، برای شمارش انبار؛ همان کد تا ۲ ثانیه تکرار نمی‌شود @default false */
  continuous?: boolean;
  /** با باز شدن صفحه دوربین را روشن کند؛ بهتر است کاربر خودش دکمه را بزند @default false */
  autoStart?: boolean;
  /** فیلد نوشتن دستی کد، برای بارکد خراب یا دستگاه بی‌دوربین @default true */
  manual?: boolean;
  /** خواندن از عکس @default true */
  photo?: boolean;
  /** خوانندهٔ QR برای Safari و Firefox که خودشان نمی‌خوانند، مثل jsQR: (pixels) => ({ format: "qr", value }) */
  detect?: ScanDetect;
  /** @default "اسکن بارکد" */
  "aria-label"?: string;
  className?: string;
}

const CameraIcon = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 9v6M11 9v6M13.5 9v6M16 9v6" /></svg>;

/** اسکن بارکد با دوربین گوشی یا لپ‌تاپ، از عکس، یا با نوشتن دستی. تصویر در همان دستگاه خوانده می‌شود و به جایی فرستاده نمی‌شود. */
export function BarcodeScanner({ onScan, formats, continuous = false, autoStart = false, manual = true, photo = true, detect, "aria-label": label, className }: BarcodeScannerProps) {
  const M = useMessages({ scanner: faScanner }).scanner;
  const video = useRef<HTMLVideoElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const handle = useRef<ScannerHandle | null>(null);
  const run = useRef(0);
  const cb = useRef(onScan);
  cb.current = onScan;
  const [state, setState] = useState<"idle" | "starting" | "live">("idle");
  const [error, setError] = useState<ScannerErrorCode | "notFound" | null>(null);
  const [found, setFound] = useState("");
  const [torch, setTorch] = useState<boolean | null>(null);
  const [noQr, setNoQr] = useState(false);
  const [code, setCode] = useState("");

  const stop = () => { run.current++; handle.current?.stop(); handle.current = null; setState("idle"); setTorch(null); };
  const hit = (h: ScanHit) => {
    setFound(h.value);
    setError(null);
    try { navigator.vibrate?.(60); } catch { /* اختیاری */ }
    if (!continuous) stop();
    cb.current(h);
  };
  const latest = useRef(hit);
  latest.current = hit;
  const start = async () => {
    if (!video.current) return;
    const mine = ++run.current;
    setError(null);
    setFound("");
    setState("starting");
    try {
      const h = await startScanner(video.current, { formats, detect, onScan: (x) => { if (mine === run.current) latest.current(x); } });
      // پیش از آماده شدن دوربین، کاربر آن را بست یا کامپوننت برداشته شد
      if (mine !== run.current) return h.stop();
      handle.current = h;
      setTorch(h.torch ? false : null);
      setNoQr(!h.qr && (!formats || formats.includes("qr")));
      setState("live");
    } catch (e) {
      if (mine !== run.current) return;
      setState("idle");
      setError((e as { code?: ScannerErrorCode }).code ?? "no-camera");
    }
  };
  useEffect(() => {
    if (autoStart) void start();
    return () => { run.current++; handle.current?.stop(); handle.current = null; };
  }, []);

  const fromPhoto = async (f: File) => {
    setError(null);
    setFound("");
    const h = await scanImage(f, { formats, detect }).catch(() => null);
    if (h) hit(h);
    else setError("notFound");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const value = toEnDigits(code).trim();
    if (!value) return;
    setFound(value);
    setCode("");
    cb.current({ value, format: "manual" });
  };
  const on = state !== "idle";

  return (
    <div className={cx("k-scanner", className)} role="group" aria-label={label ?? M.label} data-state={state}>
      <div className="k-scanner__stage">
        <video ref={video} muted playsInline aria-hidden="true" />
        {state === "live" ? <span className="k-scanner__frame" aria-hidden="true" /> : (
          <div className="k-scanner__start">{state === "starting" ? <span className="k-spinner" aria-hidden="true" /> : <><CameraIcon /><Button variant="primary" onClick={start}>{M.start}</Button></>}</div>
        )}
        {on && (
          <div className="k-scanner__bar">
            <Button size="sm" onClick={stop}>{M.stop}</Button>
            {torch !== null && <Button size="sm" aria-pressed={torch} onClick={() => { void handle.current?.torch?.(!torch); setTorch(!torch); }}>{M.torch}</Button>}
          </div>
        )}
      </div>
      <p className={cx("k-hint k-scanner__status", error && "k-hint--error")} role="status">
        {error ? (error === "notFound" ? M.notFound : M.errors[error]) : found ? <>{M.found("")}<bdi dir="ltr">{found}</bdi></> : state === "live" ? `${M.aim}${noQr ? ` ${M.noQr}` : ""}` : ""}
      </p>
      {(manual || photo) && (
        <form className="k-scanner__more" onSubmit={submit}>
          {manual && <><input className="k-input" dir="ltr" autoComplete="off" aria-label={M.manual} placeholder={M.manual} value={code} onChange={(e) => setCode(e.target.value)} /><Button type="submit" disabled={!code.trim()}>{M.submit}</Button></>}
          {photo && <><Button onClick={() => picker.current?.click()}>{M.photo}</Button><input ref={picker} type="file" accept="image/*" capture="environment" hidden aria-label={M.photo} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void fromPhoto(f); }} /></>}
        </form>
      )}
    </div>
  );
}
