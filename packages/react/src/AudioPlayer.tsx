"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { audioPeaks, claimPlayback, faAudio, formatDuration, readDuration } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { arr } from "./utils.js";

export interface AudioPlayerProps {
  src: string;
  /** نام صدا، مثل «پیام صوتی نرگس»؛ برای صفحه‌خوان هم به کار می‌رود */
  title?: ReactNode;
  /** شکل موج: بلندی ستون‌ها بین ۰ و ۱، یا «auto» تا از خود فایل ساخته شود (فایل کامل دانلود می‌شود) */
  peaks?: number[] | "auto";
  /** زمان کل به ثانیه؛ پیش از بارگذاری فایل نشان داده می‌شود */
  duration?: number;
  /** سرعت‌هایی که دکمهٔ سرعت می‌چرخد؛ با [] دکمه نیست @default [1, 1.5, 2] */
  rates?: number[];
  /** @default "metadata" */
  preload?: "none" | "metadata" | "auto";
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  /** نام دسترس‌پذیر وقتی title متن ساده نیست */
  "aria-label"?: string;
  className?: string;
}

/** مسیر SVG ستون‌های شکل موج؛ هر ستون ۲ واحد با ۱ واحد فاصله */
export const wavePath = (peaks: readonly number[]) => peaks.map((p, i) => { const h = Math.max(2, p * 28); return `M${i * 3 + 1} ${(32 - h) / 2}v${h.toFixed(1)}`; }).join("");

/** پخش‌کنندهٔ صدا روی <audio> بومی، با شکل موج و سرعت پخش. نوار زمان مثل همهٔ پخش‌کننده‌ها چپ‌به‌راست است. */
export function AudioPlayer({ src, title, peaks, duration, rates: ratesProp = [1, 1.5, 2], preload = "metadata", onPlay, onPause, onEnded, "aria-label": label, className }: AudioPlayerProps) {
  const M = useMessages({ audio: faAudio }).audio;
  const { digits, n } = useKashiLocale();
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(duration ?? 0);
  const rates = arr(ratesProp);
  const [rate, setRate] = useState(rates[0] ?? 1);
  const [failed, setFailed] = useState(false);
  const [auto, setAuto] = useState<number[]>([]);
  const wave = peaks === "auto" ? auto : peaks ?? [];

  useEffect(() => {
    const a = audio.current;
    // فقط با src تازه از اول؛ رسیدن duration وسط پخش، دکمه را به «پخش» برنمی‌گرداند
    setTime(a?.currentTime ?? 0);
    setPlaying(!!a && !a.paused);
    setFailed(false);
    setLength(duration ?? 0);
    // فراداده شاید پیش از آماده شدن React رسیده باشد
    if (a && a.readyState > 0 && Number.isFinite(a.duration)) setLength(a.duration);
  }, [src, duration]);
  useEffect(() => {
    if (peaks !== "auto") return;
    let live = true;
    void audioPeaks(src).then((p) => { if (live) setAuto(p); });
    return () => { live = false; };
  }, [src, peaks]);
  // حرکت نرم نوار، بدون رندر در هر فریم
  useEffect(() => {
    if (!playing) return;
    let f = 0;
    const tick = () => { const a = audio.current; if (a && length) root.current?.style.setProperty("--_p", String(Math.min(1, a.currentTime / length))); f = requestAnimationFrame(tick); };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [playing, length]);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (!a.paused) return a.pause();
    claimPlayback(a);
    a.playbackRate = rate;
    a.play().catch((e: { name?: string }) => { if (e?.name !== "AbortError") setFailed(true); });
  };
  const seek = (t: number) => { setTime(t); if (audio.current) audio.current.currentTime = t; };
  const nextRate = () => {
    const r = rates[(rates.indexOf(rate) + 1) % rates.length];
    setRate(r);
    if (audio.current) audio.current.playbackRate = r;
  };
  const at = formatDuration(time, { digits }), all = formatDuration(length, { digits });
  const speed = n(rate).replace(".", digits === "fa" ? "٫" : ".");
  const name = label ?? (typeof title === "string" ? title : M.label);

  return (
    <div ref={root} className={cx("k-audio", className)} role="group" aria-label={name} style={{ "--_p": length ? Math.min(1, time / length) : 0 } as CSSProperties}>
      <audio
        ref={audio} src={src} preload={preload}
        onLoadedMetadata={(e) => { const a = e.currentTarget; if (Number.isFinite(a.duration)) setLength(a.duration); else if (!duration) void readDuration(a).then(setLength); }}
        onTimeUpdate={(e) => { if (e.currentTarget.currentTime < 1e6) setTime(e.currentTarget.currentTime); }}
        onPlay={() => { setPlaying(true); onPlay?.(); }} onPause={() => { setPlaying(false); onPause?.(); }}
        onEnded={() => { setPlaying(false); seek(0); onEnded?.(); }} onError={() => setFailed(true)}
      />
      <button type="button" className="k-audio__play" aria-label={playing ? M.pause : M.play} disabled={failed} onClick={toggle}>
        {playing ? <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="3.4" height="12" rx="1.2" /><rect x="11.6" y="4" width="3.4" height="12" rx="1.2" /></svg>
          : <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.5 4.6v10.8a.9.9 0 0 0 1.4.75l8-5.4a.9.9 0 0 0 0-1.5l-8-5.4a.9.9 0 0 0-1.4.75z" /></svg>}
      </button>
      <div className="k-audio__body">
        {title && <span className="k-audio__title">{title}</span>}
        <div className="k-audio__track" dir="ltr" data-wave={wave.length ? "" : undefined}>
          {wave.length > 0 && <svg className="k-audio__wave" viewBox={`0 0 ${wave.length * 3 - 1} 32`} preserveAspectRatio="none" aria-hidden="true"><path d={wavePath(wave)} /><path className="k-audio__wave-on" d={wavePath(wave)} /></svg>}
          <input type="range" className="k-audio__seek" min={0} max={length || 1} step="any" value={Math.min(time, length || 1)} disabled={failed || !length} aria-label={M.seek} aria-valuetext={M.position(at, all)} onChange={(e) => seek(Number(e.target.value))}
            onKeyDown={(e) => {
              // با step="any" هر مرورگر گام خودش را دارد؛ ۵ ثانیه مثل پخش‌کننده‌های دیگر
              const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
              if (d) { e.preventDefault(); seek(Math.max(0, Math.min(length, time + d))); }
            }} />
        </div>
      </div>
      <span className="k-audio__time" role={failed ? "alert" : undefined}>{failed ? M.error : <bdi dir="ltr">{playing || time > 0 ? at : all}</bdi>}</span>
      {rates.length > 1 && <button type="button" className="k-audio__rate" aria-label={M.rate(speed)} onClick={nextRate}><bdi dir="ltr">{M.times(speed)}</bdi></button>}
    </div>
  );
}
