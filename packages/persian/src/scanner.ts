// اسکن بارکد با دوربین: خوانندهٔ خود مرورگر (BarcodeDetector) اگر باشد، وگرنه decodeBarcode. مشترک React و وب کامپوننت.
import { decodeBarcode, type BarcodeFormat, type BarcodePixels } from "./barcode.js";

export type ScanFormat = BarcodeFormat | "qr";
export interface ScanHit { format: ScanFormat; value: string }
/** چرا دوربین باز نشد: صفحه https نیست، مرورگر دوربین ندارد، اجازه داده نشد، دوربینی نیست، یا برنامهٔ دیگری آن را گرفته */
export type ScannerErrorCode = "insecure" | "unsupported" | "denied" | "no-camera" | "busy";
/** خوانندهٔ دلخواه برای مرورگرهایی که QR را نمی‌خوانند، مثل jsQR */
export type ScanDetect = (pixels: BarcodePixels) => ScanHit | null | undefined | Promise<ScanHit | null | undefined>;

export interface ScannerOptions {
  /** @default ["ean13", "ean8", "code128", "qr"] */
  formats?: readonly ScanFormat[];
  onScan: (hit: ScanHit) => void;
  detect?: ScanDetect;
}
export interface ScannerHandle {
  stop: () => void;
  /** چراغ دوربین؛ null اگر دستگاه ندارد */
  torch: ((on: boolean) => Promise<void>) | null;
  /** این مرورگر QR را هم می‌خواند */
  qr: boolean;
}

interface Detector { detect: (source: CanvasImageSource | ImageData | Blob) => Promise<{ rawValue: string; format: string }[]> }
type DetectorClass = { new (o: { formats: string[] }): Detector; getSupportedFormats: () => Promise<string[]> };
const NATIVE: Record<ScanFormat, string[]> = { ean13: ["ean_13", "upc_a"], ean8: ["ean_8"], code128: ["code_128"], qr: ["qr_code"] };
const ALL: readonly ScanFormat[] = ["ean13", "ean8", "code128", "qr"];

async function nativeDetector(formats: readonly ScanFormat[]): Promise<{ detector: Detector; can: Set<ScanFormat> } | null> {
  const D = (globalThis as { BarcodeDetector?: DetectorClass }).BarcodeDetector;
  if (!D) return null;
  try {
    const names = await D.getSupportedFormats(), can = new Set(formats.filter((f) => names.includes(NATIVE[f][0])));
    return can.size ? { detector: new D({ formats: [...can].flatMap((f) => NATIVE[f]).filter((f) => names.includes(f)) }), can } : null;
  } catch { return null; }
}
const fromNative = (r: { rawValue: string; format: string }): ScanHit | null => {
  if (!r.rawValue) return null;
  if (r.format === "upc_a") return { format: "ean13", value: r.rawValue.padStart(13, "0") };
  const f = ALL.find((k) => NATIVE[k].includes(r.format));
  return f ? { format: f, value: r.rawValue } : null;
};

/** پیکسل‌های تصویر، کوچک‌شده تا ضلع بلند از max بیشتر نشود */
function pixels(source: CanvasImageSource, w: number, h: number, canvas: HTMLCanvasElement, max: number): ImageData | null {
  const k = Math.min(1, max / Math.max(w, h));
  canvas.width = Math.max(1, Math.round(w * k));
  canvas.height = Math.max(1, Math.round(h * k));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

async function reader(formats: readonly ScanFormat[], detect?: ScanDetect) {
  const native = await nativeDetector(formats), rest = formats.filter((f) => f !== "qr" && !native?.can.has(f));
  return {
    qr: !!detect || !!native?.can.has("qr"),
    /** sure: رقم‌های خوانندهٔ خود کاشی باید در دو فریم پشت سر هم یکی باشند */
    async read(source: HTMLVideoElement | ImageBitmap, w: number, h: number, canvas: HTMLCanvasElement, max = 1280): Promise<{ hit: ScanHit; sure: boolean } | null> {
      if (native) {
        const found = (await native.detector.detect(source).catch(() => []))[0], hit = found && fromNative(found);
        if (hit) return { hit, sure: true };
      }
      if (!rest.length && !detect) return null;
      const px = pixels(source, w, h, canvas, max);
      if (!px) return null;
      const line = rest.length ? decodeBarcode(px, rest) : null;
      if (line) return { hit: line, sure: false };
      const own = await detect?.(px);
      return own ? { hit: own, sure: true } : null;
    },
  };
}

const reason = (e: unknown): ScannerErrorCode => {
  const n = (e as { name?: string } | null)?.name;
  return n === "NotAllowedError" || n === "SecurityError" ? "denied" : n === "NotReadableError" || n === "AbortError" ? "busy" : "no-camera";
};
export class ScannerError extends Error {
  constructor(public code: ScannerErrorCode) {
    super(code);
    this.name = "ScannerError";
  }
}

/**
 * دوربین پشت را روی این <video> باز می‌کند و هر بارکد تازه را یک بار خبر می‌دهد (همان کد تا ۲ ثانیه تکرار نمی‌شود).
 * تصویر از دستگاه بیرون نمی‌رود. اگر دوربین باز نشود ScannerError می‌دهد.
 */
export async function startScanner(video: HTMLVideoElement, { formats = ALL, onScan, detect }: ScannerOptions): Promise<ScannerHandle> {
  if (typeof isSecureContext !== "undefined" && !isSecureContext) throw new ScannerError("insecure");
  if (!navigator.mediaDevices?.getUserMedia) throw new ScannerError("unsupported");
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  } catch (e) { throw new ScannerError(reason(e)); }
  const track = stream.getVideoTracks()[0];
  let on = true, timer = 0, last = "", lastAt = 0, candidate = "";
  const stop = () => {
    on = false;
    clearTimeout(timer);
    stream.getTracks().forEach((t) => t.stop());
    if (video.srcObject === stream) video.srcObject = null;
  };
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  try { await video.play(); } catch { /* با اولین لمس پخش می‌شود */ }
  const { read, qr } = await reader(formats, detect), canvas = document.createElement("canvas");
  const tick = async () => {
    if (!on) return;
    if (video.readyState >= 2 && video.videoWidth) {
      const got = await read(video, video.videoWidth, video.videoHeight, canvas).catch(() => null);
      if (!on) return;
      const id = got ? `${got.hit.format}:${got.hit.value}` : "", now = Date.now();
      if (got && (got.sure || candidate === id)) {
        if (id !== last || now - lastAt > 2000) onScan(got.hit);
        last = id; lastAt = now;
      }
      candidate = id;
    }
    timer = setTimeout(tick, 120) as unknown as number;
  };
  tick();
  const caps = track?.getCapabilities?.() as { torch?: boolean } | undefined;
  return { stop, qr, torch: caps?.torch ? (v) => track.applyConstraints({ advanced: [{ torch: v } as MediaTrackConstraintSet] }) : null };
}

/** بارکد را از یک عکس می‌خواند؛ برای وقتی که دوربین زنده در دسترس نیست */
export async function scanImage(image: Blob, { formats = ALL, detect }: Pick<ScannerOptions, "formats" | "detect"> = {}): Promise<ScanHit | null> {
  const bmp = await createImageBitmap(image), canvas = document.createElement("canvas");
  try {
    const { read } = await reader(formats, detect);
    // عکس دوربین بزرگ است: اول کوچک (تندتر و کم‌نویزتر)، بعد با جزئیات
    for (const max of [1280, 2600, 800]) { const got = await read(bmp, bmp.width, bmp.height, canvas, max); if (got) return got.hit; }
    return null;
  } finally { bmp.close?.(); }
}
