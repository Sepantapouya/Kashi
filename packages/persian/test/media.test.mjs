// ضبط و پخش صدا، اسکن بارکد با دوربین یا عکس، نوشتهٔ خطای ورود داده و SVG بارکد؛ سخت‌افزار مرورگر اینجا ساختگی است
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import * as P from "../dist/index.js";

const saved = new Map();
/** مقدار سراسری ساختگی؛ پس از هر تست برمی‌گردد */
const stub = (name, value) => {
  if (!saved.has(name)) saved.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
  Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
};
afterEach(() => {
  for (const [k, d] of saved) d ? Object.defineProperty(globalThis, k, d) : delete globalThis[k];
  saved.clear();
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (ok) => { for (let i = 0; i < 100 && !ok(); i++) await wait(20); assert.ok(ok(), "timed out"); };
const named = (name) => Object.assign(new Error(name), { name });
const stream = (caps) => {
  const track = { stopped: false, applied: [], stop() { this.stopped = true; }, getCapabilities: () => caps, applyConstraints(c) { this.applied.push(c); } };
  return { track, getTracks: () => [track], getVideoTracks: () => [track] };
};
const devices = (getUserMedia) => stub("navigator", { mediaDevices: { getUserMedia } });

test("formatDuration و reducePeaks", () => {
  assert.equal(P.formatDuration(75), "۱:۱۵");
  assert.equal(P.formatDuration(3725, { digits: "latin" }), "1:02:05");
  assert.equal(P.formatDuration(Infinity), "۰:۰۰");
  assert.equal(P.formatDuration(-3), "۰:۰۰");
  assert.deepEqual(P.reducePeaks([0, 0.1, -0.5, 0.2, 0.25, 0], 3), [0.2, 1, 0.5]);
  assert.deepEqual(P.reducePeaks([0, 0], 2), [0, 0]);
  assert.deepEqual(P.reducePeaks([], 4), []);
  assert.equal(P.reducePeaks([0.5], 4).length, 4);
});

test("audioPeaks: فایل یا نشانی؛ صدای ناخوانا یا مرورگر بی‌پشتیبانی آرایهٔ خالی", async () => {
  assert.deepEqual(await P.audioPeaks(new Blob(["x"])), []);
  let broken = false;
  stub("OfflineAudioContext", class { async decodeAudioData() { if (broken) throw named("EncodingError"); return { getChannelData: () => [0.5, -1] }; } });
  assert.deepEqual(await P.audioPeaks(new Blob(["x"]), 2), [0.5, 1]);
  stub("fetch", async (url) => { assert.equal(url, "/a.mp3"); return new Response("x"); });
  assert.deepEqual(await P.audioPeaks("/a.mp3", 2), [0.5, 1]);
  broken = true;
  assert.deepEqual(await P.audioPeaks("/a.mp3"), []);
});

class Recorder extends EventTarget {
  static isTypeSupported(t) { return t === "audio/mp4"; }
  constructor(s, o) { super(); this.mimeType = o?.mimeType ?? ""; this.state = "inactive"; Recorder.last = this; }
  start() { this.state = "recording"; }
  pause() { this.state = "paused"; }
  resume() { this.state = "recording"; }
  stop() {
    this.state = "inactive";
    for (const size of [3, 0]) this.dispatchEvent(Object.assign(new Event("dataavailable"), { data: size ? new Blob(["abc"]) : new Blob([]) }));
    this.dispatchEvent(new Event("stop"));
  }
}

test("startRecorder: میکروفن جداشده مدت ضبط را صفر نمی‌کند", async () => {
  devices(async () => stream());
  stub("MediaRecorder", Recorder);
  const rec = await P.startRecorder();
  await wait(120);
  Recorder.last.stop();
  await wait(60);
  const { duration } = await rec.stop();
  assert.ok(duration > 0.1 && duration < 0.17, String(duration));
});

test("startRecorder: دلیل باز نشدن میکروفن", async () => {
  const code = (c) => (e) => e instanceof P.RecorderError && e.name === "RecorderError" && e.code === c;
  stub("isSecureContext", false);
  await assert.rejects(P.startRecorder(), code("insecure"));
  stub("isSecureContext", true);
  stub("navigator", {});
  await assert.rejects(P.startRecorder(), code("unsupported"));
  stub("MediaRecorder", Recorder);
  for (const [name, c] of [["NotAllowedError", "denied"], ["SecurityError", "denied"], ["NotReadableError", "busy"], ["AbortError", "busy"], ["NotFoundError", "no-mic"]]) {
    devices(async () => { throw named(name); });
    await assert.rejects(P.startRecorder(), code(c));
  }
});

test("startRecorder: مکث در زمان حساب نمی‌شود، بلندی صدا می‌رسد و میکروفن پس از پایان خاموش است", async () => {
  const s = stream(); let closed = false; const levels = [];
  devices(async () => s);
  stub("MediaRecorder", Recorder);
  stub("AudioContext", class {
    createAnalyser() { return { getFloatTimeDomainData: (b) => b.fill(0.1) }; }
    createMediaStreamSource() { return { connect() {} }; }
    async close() { closed = true; }
  });
  const r = await P.startRecorder({ onLevel: (v) => levels.push(v), peaks: 4 });
  await until(() => levels.length >= 2);
  assert.ok(Math.abs(levels[0] - 0.5) < 0.01);
  r.pause();
  const n = levels.length;
  await wait(400);
  assert.equal(levels.length, n);
  r.pause(); // دوباره زدن بی‌اثر است
  r.resume(); r.resume();
  const t = performance.now();
  const out = await r.stop();
  assert.ok(out.duration > 0.05 && out.duration < 0.4 + (performance.now() - t) / 1000 + n * 0.06, `duration ${out.duration}`);
  assert.equal(out.blob.type, "audio/mp4");
  assert.equal(out.blob.size, 3);
  assert.equal(out.peaks.length, 4);
  assert.ok(s.track.stopped && closed);
});

test("startRecorder: لغو، و میکروفنی که وسط کار جدا شده است", async () => {
  const a = stream(), b = stream();
  stub("MediaRecorder", class extends Recorder { static isTypeSupported() { return false; } });
  devices(async () => a);
  (await P.startRecorder()).cancel();
  assert.ok(a.track.stopped);
  devices(async () => b);
  const r = await P.startRecorder();
  await wait(70);
  Recorder.last.stop();
  const out = await r.stop();
  assert.equal(out.blob.type, "audio/webm");
  assert.ok(b.track.stopped);
  r.cancel();
});

test("claimPlayback و readDuration", async () => {
  const mk = () => ({ paused: 0, pause() { this.paused++; } }), a = mk(), b = mk();
  P.claimPlayback(a); P.claimPlayback(a); P.claimPlayback(b);
  assert.deepEqual([a.paused, b.paused], [1, 0]);
  assert.equal(await P.readDuration({ duration: 4 }), 4);
  // Chrome طول فایل ضبط‌شده را پس از پریدن به انتها می‌فهمد
  const el = Object.assign(new EventTarget(), { duration: Infinity, currentTime: 0 }), got = P.readDuration(el);
  assert.ok(el.currentTime > 1e6);
  el.dispatchEvent(new Event("durationchange"));
  el.duration = 7.5;
  el.dispatchEvent(new Event("durationchange"));
  assert.equal(await got, 7.5);
  assert.equal(el.currentTime, 0);
});

/** پیکسل‌های یک بارکد؛ همان چیزی که canvas از دوربین می‌دهد */
function picture(value, format, scale = 3) {
  const { width, bars } = P.barcodeLayout(P.encodeBarcode(value, format)), w = width * scale, h = 60, data = new Uint8ClampedArray(w * h * 4).fill(255);
  for (const b of bars) for (let y = 0; y < h; y++) for (let x = b.x * scale; x < (b.x + b.w) * scale; x++) data.set([0, 0, 0, 255], (y * w + x) * 4);
  return { width: w, height: h, data };
}
const canvas = (px, sizes = []) => stub("document", { createElement: () => ({ getContext() { return px ? { drawImage: () => {}, getImageData: (x, y, w, h) => { sizes.push([w, h]); return px; } } : null; } }) });
const EAN = "6260000000019";

test("startScanner: دلیل باز نشدن دوربین", async () => {
  const code = (c) => (e) => e instanceof P.ScannerError && e.name === "ScannerError" && e.code === c, go = () => P.startScanner({}, { onScan() {} });
  stub("isSecureContext", false);
  await assert.rejects(go(), code("insecure"));
  stub("isSecureContext", true);
  stub("navigator", {});
  await assert.rejects(go(), code("unsupported"));
  for (const [name, c] of [["NotAllowedError", "denied"], ["NotReadableError", "busy"], ["NotFoundError", "no-camera"]]) {
    devices(async () => { throw named(name); });
    await assert.rejects(go(), code(c));
  }
});

test("startScanner: خوانندهٔ خود کاشی کد را در دو فریم می‌سنجد و یک بار خبر می‌دهد", async () => {
  const s = stream({ torch: true }), sizes = [], hits = [], video = { readyState: 2, videoWidth: 2560, videoHeight: 1440, async play() { throw named("NotAllowedError"); } };
  devices(async () => s);
  canvas(picture(EAN, "ean13"), sizes);
  const scan = await P.startScanner(video, { onScan: (h) => hits.push(h) });
  assert.equal(scan.qr, false);
  assert.ok(video.muted && video.playsInline && video.srcObject === s);
  await until(() => sizes.length >= 4);
  assert.deepEqual(hits, [{ format: "ean13", value: EAN }]);
  assert.deepEqual(sizes[0], [1280, 720]); // تصویر بزرگ کوچک می‌شود
  scan.torch(true);
  assert.deepEqual(s.track.applied, [{ advanced: [{ torch: true }] }]);
  scan.stop();
  assert.ok(s.track.stopped && video.srcObject === null);
  const n = sizes.length;
  await wait(200);
  assert.equal(sizes.length, n);
});

test("startScanner: خوانندهٔ مرورگر (BarcodeDetector)، UPC و QR", async () => {
  const found = [[{ format: "upc_a", rawValue: "036000291452" }], [{ format: "qr_code", rawValue: "https://k.ir" }], [{ format: "aztec", rawValue: "x" }], [{ format: "ean_8", rawValue: "" }], []], hits = []; let i = 0;
  stub("BarcodeDetector", class { static async getSupportedFormats() { return ["ean_13", "upc_a", "ean_8", "code_128", "qr_code"]; } async detect() { if (i === 4) { i++; throw named("InvalidStateError"); } return found[i++] ?? []; } });
  devices(async () => stream());
  canvas(null);
  const scan = await P.startScanner({ readyState: 4, videoWidth: 640, videoHeight: 480, async play() {} }, { onScan: (h) => hits.push(h) });
  assert.equal(scan.qr, true);
  assert.equal(scan.torch, null);
  await until(() => i >= 6);
  scan.stop();
  assert.deepEqual(hits, [{ format: "ean13", value: "0036000291452" }, { format: "qr", value: "https://k.ir" }]);
});

test("scanImage: بارکد عکس، خوانندهٔ QR کاربر، و عکسی که چیزی ندارد", async () => {
  let closed = 0;
  stub("createImageBitmap", async () => ({ width: 3000, height: 2000, close() { closed++; } }));
  canvas(picture("KASHI-42", "code128"));
  assert.deepEqual(await P.scanImage({}), { format: "code128", value: "KASHI-42" });
  const blank = { width: 60, height: 40, data: new Uint8ClampedArray(60 * 40 * 4).fill(255) }, sizes = [];
  canvas(blank, sizes);
  assert.equal(await P.scanImage({}), null);
  assert.deepEqual(sizes.map((s) => s[0]), [1280, 2600, 800]);
  assert.deepEqual(await P.scanImage({}, { formats: ["qr"], detect: async () => ({ format: "qr", value: "سلام" }) }), { format: "qr", value: "سلام" });
  canvas(null);
  assert.equal(await P.scanImage({}), null);
  // مرورگری که BarcodeDetector دارد ولی خطا می‌دهد (Chrome بدون سرویس گوگل)
  stub("BarcodeDetector", class { static async getSupportedFormats() { throw named("NotSupportedError"); } });
  canvas(picture(EAN, "ean13"));
  assert.deepEqual(await P.scanImage({}), { format: "ean13", value: EAN });
  assert.equal(closed, 5);
});

test("barcodeSvg: متن، برچسب امن و مقدار نامعتبر", () => {
  const svg = P.barcodeSvg(EAN, { format: "ean13", label: '<چای> "ممتاز"' });
  assert.match(svg, /^<svg [^>]*width="226"/);
  assert.match(svg, /aria-label="&#60;چای&#62; &#34;ممتاز&#34;"/);
  assert.equal((svg.match(/<text /g) ?? []).length, 3);
  assert.equal((P.barcodeSvg("96385074", { format: "ean8" }).match(/<text /g) ?? []).length, 2);
  assert.doesNotMatch(P.barcodeSvg("A1", { showText: false }), /<text /);
  assert.equal(P.barcodeSvg("6260000000018", { format: "ean13" }), null);
});

test("ورود داده: سرستون، وصل کردن ستون‌ها، نمونه‌ها و نوشتهٔ خطا به دو زبان", () => {
  const rows = [["نام", "شهر"], ["مینا", "تهران", 5], ["آرش", "تهران"], ["", "قم"]];
  const { headers, body } = P.splitSheet(rows);
  assert.deepEqual(headers, ["نام", "شهر", null]);
  assert.equal(P.splitSheet(rows, false).body.length, 4);
  assert.deepEqual(P.splitSheet([]), { headers: [], body: [] });
  assert.deepEqual(P.pickImportCells(body, [{ key: "a", label: "a" }, { key: "n", label: "n" }, { key: "x", label: "x" }], { a: 0, n: 2, x: -1 })[1], { a: "آرش", n: null, x: null });
  assert.deepEqual(P.importSamples(body, 1), ["تهران", "قم"]);
  assert.deepEqual(P.importSamples(body, 1, 1), ["تهران"]);
  const fa = P.getMessages("fa"), en = P.getMessages("en"), f = { key: "c", label: "شهر", options: ["تهران", { value: "qom", label: "قم" }] };
  const say = (e, M = fa) => P.importErrorText(e, f, M, String, (i) => `#${i + 2}`);
  assert.equal(say({ code: "custom", message: "نشد" }), "نشد");
  assert.equal(say({ code: "custom" }), "");
  assert.match(say({ code: "min", limit: 3 }), /3/);
  assert.match(say({ code: "max", limit: 9 }), /9/);
  assert.match(say({ code: "select" }), /تهران.*قم/);
  assert.match(say({ code: "duplicate", limit: 4 }), /#6/);
  for (const code of ["required", "number", "date", "email", "nationalId", "iban", "mobile"]) {
    assert.match(say({ code }), /[آ-ی]/, code);
    assert.match(say({ code }, en), /^[\x20-\x7e’]+$/, code);
  }
});

test("getMessages: متن دلخواه فقط همان کلید را عوض می‌کند", () => {
  const base = P.getMessages("fa"), M = P.getMessages("fa", { list: " / ", dataImport: { errors: { required: "پر کنید" } }, invalid: undefined });
  assert.equal(M.list, " / ");
  assert.equal(M.dataImport.errors.required, "پر کنید");
  assert.equal(M.dataImport.errors.date, base.dataImport.errors.date);
  assert.deepEqual(M.invalid, base.invalid);
  assert.notEqual(base.list, " / ");
});
