// ضبط صدا و شکل موج؛ مشترک React و وب کامپوننت
import { toFaDigits } from "./digits.js";

/** ۷۵ ثانیه ← «۱:۱۵»؛ از یک ساعت به بعد «۱:۰۲:۰۵» */
export function formatDuration(seconds: number, { digits = "fa" }: { digits?: "fa" | "latin" } = {}): string {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), two = (n: number) => String(n).padStart(2, "0");
  const out = h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
  return digits === "fa" ? toFaDigits(out) : out;
}

/** بلندی صدا را به n ستون بین ۰ و ۱ کوچک می‌کند؛ بلندترین ستون ۱ می‌شود */
export function reducePeaks(samples: ArrayLike<number>, n: number): number[] {
  const out: number[] = [], len = samples.length;
  if (!len || n < 1) return out;
  for (let i = 0; i < n; i++) {
    const from = Math.floor((i * len) / n), to = Math.max(from + 1, Math.floor(((i + 1) * len) / n)), step = Math.max(1, Math.floor((to - from) / 400));
    let top = 0;
    for (let k = from; k < to && k < len; k += step) { const v = Math.abs(samples[k]); if (v > top) top = v; }
    out.push(top);
  }
  const max = out.reduce((a, b) => (b > a ? b : a), 0);
  return out.map((v) => (max ? Math.round((v / max) * 100) / 100 : 0));
}

/** شکل موج یک فایل صوتی؛ اگر خوانده نشود (قالب ناشناس یا CORS) آرایهٔ خالی */
export async function audioPeaks(source: Blob | string, n = 48): Promise<number[]> {
  const Ctx = globalThis.OfflineAudioContext;
  if (!Ctx) return [];
  try {
    const data = typeof source === "string" ? await (await fetch(source)).arrayBuffer() : await source.arrayBuffer();
    const audio = await new Ctx(1, 1, 44100).decodeAudioData(data);
    return reducePeaks(audio.getChannelData(0), n);
  } catch { return []; }
}

export type RecorderErrorCode = "insecure" | "unsupported" | "denied" | "no-mic" | "busy";
export class RecorderError extends Error {
  constructor(public code: RecorderErrorCode) {
    super(code);
    this.name = "RecorderError";
  }
}
export interface Recording {
  blob: Blob;
  /** به ثانیه */
  duration: number;
  peaks: number[];
}
export interface RecorderHandle {
  pause: () => void;
  resume: () => void;
  /** پایان ضبط */
  stop: () => Promise<Recording>;
  /** پایان بدون نگه داشتن صدا */
  cancel: () => void;
}
export interface RecorderOptions {
  /** حدود ۲۰ بار در ثانیه: بلندی صدا بین ۰ و ۱ و زمان ضبط‌شده به ثانیه */
  onLevel?: (level: number, seconds: number) => void;
  /** تعداد ستون‌های شکل موج @default 48 */
  peaks?: number;
}

/** ضبط از میکروفن با MediaRecorder؛ اگر میکروفن باز نشود RecorderError می‌دهد. صدا به جایی فرستاده نمی‌شود. */
export async function startRecorder({ onLevel, peaks: bars = 48 }: RecorderOptions = {}): Promise<RecorderHandle> {
  if (typeof isSecureContext !== "undefined" && !isSecureContext) throw new RecorderError("insecure");
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") throw new RecorderError("unsupported");
  let stream: MediaStream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) {
    const n = (e as { name?: string } | null)?.name;
    throw new RecorderError(n === "NotAllowedError" || n === "SecurityError" ? "denied" : n === "NotReadableError" || n === "AbortError" ? "busy" : "no-mic");
  }
  // webm در Chrome و Firefox، mp4 در Safari
  const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported?.(t));
  const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined), chunks: Blob[] = [], levels: number[] = [];
  let seconds = 0, from = performance.now(), running = true;
  const elapsed = () => seconds + (running ? (performance.now() - from) / 1000 : 0);
  const freeze = () => { seconds = elapsed(); running = false; };
  // میکروفن که جدا شود مرورگر خودش ضبط را می‌بندد؛ مدت تا همان لحظه می‌ماند، نه صفر
  rec.addEventListener("stop", freeze);
  const Ctx = globalThis.AudioContext, ctx = Ctx ? new Ctx() : null, node = ctx?.createAnalyser();
  if (ctx && node) { node.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(node); }
  const buf = new Float32Array(1024);
  const timer = setInterval(() => {
    if (rec.state !== "recording") return;
    let sum = 0;
    if (node) { node.getFloatTimeDomainData(buf); for (const v of buf) sum += v * v; }
    // جذر میانگین مربع‌ها در گفتگوی معمولی حدود ۰٫۰۵ تا ۰٫۲ است
    const level = Math.min(1, Math.sqrt(sum / buf.length) * 5);
    levels.push(level);
    onLevel?.(level, elapsed());
  }, 50);
  const end = () => { clearInterval(timer); stream.getTracks().forEach((t) => t.stop()); void ctx?.close(); };
  rec.addEventListener("dataavailable", (e) => { if (e.data.size) chunks.push(e.data); });
  rec.start(1000);
  return {
    pause() { if (rec.state === "recording") { freeze(); rec.pause(); } },
    resume() { if (rec.state === "paused") { from = performance.now(); running = true; rec.resume(); } },
    cancel() { if (rec.state !== "inactive") rec.stop(); end(); },
    stop: () => new Promise((resolve) => {
      const duration = elapsed();
      const done = () => { end(); resolve({ blob: new Blob(chunks, { type: (rec.mimeType || type || "audio/webm").split(";")[0] }), duration, peaks: reducePeaks(levels, bars) }); };
      // میکروفن جداشده خودش ضبط را تمام کرده است
      if (rec.state === "inactive") return done();
      rec.addEventListener("stop", done, { once: true });
      rec.stop();
    }),
  };
}

let playing: HTMLMediaElement | null = null;
/** در هر لحظه فقط یک صدای کاشی پخش می‌شود؛ پخش یکی، قبلی را نگه می‌دارد */
export function claimPlayback(audio: HTMLMediaElement) {
  if (playing && playing !== audio) playing.pause();
  playing = audio;
}

/**
 * زمان کل یک صدا. فایل‌های MediaRecorder در Chrome طول خود را ندارند (Infinity)؛ با پریدن به انتها مرورگر آن را حساب می‌کند.
 */
export function readDuration(audio: HTMLMediaElement): Promise<number> {
  if (Number.isFinite(audio.duration)) return Promise.resolve(audio.duration);
  return new Promise((resolve) => {
    const done = () => {
      if (!Number.isFinite(audio.duration)) return;
      audio.removeEventListener("durationchange", done);
      audio.currentTime = 0;
      resolve(audio.duration);
    };
    audio.addEventListener("durationchange", done);
    audio.currentTime = 1e7;
  });
}
