// حساب فهرست مجازی: جای هر مورد، بازهٔ دیده‌شده، اندازه‌گیری و ثابت ماندن اسکرول.
// یک منبع دارد (packages/react)؛ پیش از ساخت elements در packages/elements/src کپی می‌شود تا دو پیاده‌سازی از هم جدا نشوند.

/** اندازهٔ یک مورد؛ undefined یعنی هنوز اندازه گرفته نشده و تخمین به کار می‌رود */
export type SizeOf = (index: number) => number | undefined;

/**
 * جای شروع هر مورد (جمع پیشوندی). out[i] بالای مورد i است و out[count] انتهای آخرین مورد به‌اضافهٔ gap.
 * اندازه‌های نامعتبر (منفی، NaN، بی‌نهایت) تخمین حساب می‌شوند تا یک ردیف خراب همهٔ جاها را به هم نریزد.
 */
export function buildOffsets(count: number, sizeOf: SizeOf, estimate: number, gap = 0): Float64Array {
  const n = Math.max(0, Math.floor(count) || 0);
  const est = validSize(estimate) ?? 48;
  const g = validSize(gap) ?? 0;
  const out = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) out[i + 1] = out[i] + (validSize(sizeOf(i)) ?? est) + g;
  return out;
}

function validSize(v: number | undefined): number | undefined {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined;
}

/** ارتفاع کل محتوا (بدون gap بعد از آخرین مورد) */
export function totalSize(offsets: Float64Array, gap = 0): number {
  const n = offsets.length - 1;
  return n > 0 ? Math.max(0, offsets[n] - (validSize(gap) ?? 0)) : 0;
}

/** موردی که نقطهٔ y رویش است (جست‌وجوی دودویی)؛ برای y بعد از آخر، count */
export function indexAt(offsets: Float64Array, y: number): number {
  let lo = 0, hi = offsets.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (offsets[mid + 1] <= y) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** بازهٔ موردهایی که باید ساخته شوند: [first, last) */
export function visibleRange(offsets: Float64Array, top: number, viewport: number, overscan: number): { first: number; last: number } {
  const n = offsets.length - 1;
  if (n <= 0) return { first: 0, last: 0 };
  const over = Math.max(0, Math.floor(overscan) || 0);
  const t = Math.max(0, top || 0);
  const first = Math.max(0, indexAt(offsets, t) - over);
  const last = Math.min(n, indexAt(offsets, t + Math.max(0, viewport || 0)) + 1 + over);
  return { first, last: Math.max(first, last) };
}

/** scrollTop لازم برای رساندن مورد index به شروع، وسط یا انتهای پنجره؛ null برای فهرست خالی */
export function scrollTarget(offsets: Float64Array, index: number, align: "start" | "center" | "end", viewport: number, gap = 0): number | null {
  const n = offsets.length - 1;
  if (n <= 0 || !Number.isFinite(index)) return null;
  const i = Math.max(0, Math.min(n - 1, Math.floor(index)));
  const top = offsets[i];
  const h = Math.max(0, offsets[i + 1] - top - (validSize(gap) ?? 0));
  const want = align === "end" ? top - viewport + h : align === "center" ? top - (viewport - h) / 2 : top;
  return Math.max(0, Math.min(want, Math.max(0, totalSize(offsets, gap) - viewport)));
}

/** یک اندازه‌گیری: کلید پایدار مورد، شمارهٔ فعلی‌اش و ارتفاع واقعی */
export interface Measurement<K> { key: K; index: number; size: number }

/**
 * اندازه‌های تازه را در cache می‌نویسد.
 * changed: چیزی عوض شد و جاها باید از نو حساب شوند.
 * scrollDelta: جمع تغییر ارتفاع موردهایی که بالای لبهٔ پنجره شروع شده‌اند؛ اگر scrollTop به همین اندازه جابه‌جا شود،
 * آنچه کاربر می‌بیند سر جایش می‌ماند (وقتی ردیف‌های بالای صفحه تازه اندازه گرفته می‌شوند محتوا نمی‌پرد).
 */
export function applyMeasurements<K>(
  sizes: Map<K, number>, measurements: Iterable<Measurement<K>>, offsets: Float64Array, scrollTop: number, estimate: number,
): { changed: boolean; scrollDelta: number } {
  let changed = false, scrollDelta = 0;
  for (const m of measurements) {
    const size = validSize(m.size);
    if (size === undefined) continue;
    const had = sizes.get(m.key);
    if (had !== undefined && Math.abs(had - size) < 0.5) continue;
    const before = had ?? validSize(estimate) ?? 48;
    sizes.set(m.key, size);
    if (Math.abs(before - size) < 0.5) continue;
    changed = true;
    if (m.index >= 0 && m.index < offsets.length - 1 && offsets[m.index] < scrollTop) scrollDelta += size - before;
  }
  return { changed, scrollDelta };
}

/** ارتفاع واقعی یک ردیف ساخته‌شده؛ کسری هم درست است (getBoundingClientRect به‌جای offsetHeight گردشده) */
export function measureElement(el: Element): number {
  return el.getBoundingClientRect().height;
}

/** ظرف واقعاً چیده شده است؟ در display:none یا محیط بی‌چیدمان همه‌چیز صفر است و نباید در cache برود. */
export function canMeasure(scroller: Element | null): boolean {
  return !!scroller && scroller.isConnected && scroller.clientHeight > 0;
}
