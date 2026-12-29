export type DiffKind = "same" | "add" | "del";

export interface DiffLine {
  kind: DiffKind;
  text: string;
  /** شمارهٔ خط در متن قبل (برای add خالی) */
  oldNo: number | null;
  /** شمارهٔ خط در متن بعد (برای del خالی) */
  newNo: number | null;
}

export interface DiffHunk {
  /** «same» یعنی چند خط بدون تغییر که جمع شده‌اند */
  folded: boolean;
  lines: DiffLine[];
}

/** بیشترین تعداد خط حذف یا اضافه که خط‌به‌خط مقایسه می‌شود */
const LIMIT = 4000;
const split = (text: string) => (text === "" ? [] : text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n"));

/**
 * تفاوت خط‌به‌خط دو متن با الگوریتم Myers (کوتاه‌ترین فهرست تغییر)، مثل git diff.
 * ignoreWhitespace فاصله‌های اول و آخر خط و فاصله‌های تکراری را نادیده می‌گیرد.
 */
export function diffLines(before: string, after: string, { ignoreWhitespace = false }: { ignoreWhitespace?: boolean } = {}): DiffLine[] {
  const a = split(before), b = split(after);
  const key = ignoreWhitespace ? (s: string) => s.trim().replace(/\s+/g, " ") : (s: string) => s;
  const ka = a.map(key), kb = b.map(key);
  // خط‌های یکسان اول و آخر کنار می‌روند تا فقط بخش عوض‌شده مقایسه شود
  let top = 0, end = 0;
  while (top < a.length && top < b.length && ka[top] === kb[top]) top++;
  while (end < a.length - top && end < b.length - top && ka[a.length - 1 - end] === kb[b.length - 1 - end]) end++;
  const n = a.length - top - end, m = b.length - top - end, max = Math.min(n + m, LIMIT);
  // v[k + max + 1] دورترین x روی قطر k؛ از هر مرحله فقط همان قطرهای لازم نگه داشته می‌شود
  const v = new Int32Array(2 * max + 3), at = max + 1;
  const trace: Int32Array[] = [];
  let found = false;
  for (let d = 0; d <= max && !found; d++) {
    trace.push(v.slice(at - d - 1, at + d + 2));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[at + k - 1] < v[at + k + 1]) ? v[at + k + 1] : v[at + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && ka[top + x] === kb[top + y]) {
        x++;
        y++;
      }
      v[at + k] = x;
      if (x >= n && y >= m) {
        found = true;
        break;
      }
    }
  }
  const out: DiffLine[] = [];
  const same = (x: number, y: number) => out.push({ kind: "same", text: b[y - 1], oldNo: x, newNo: y });
  for (let i = 0; i < end; i++) same(a.length - i, b.length - i);
  // پیمایش برعکس مسیر
  let x = n, y = m;
  if (!found) {
    // دو متن آن‌قدر فرق دارند که مقایسهٔ خط‌به‌خط بی‌معناست (و حافظه را پر می‌کند): همهٔ قبلی حذف، همهٔ تازه اضافه
    while (y > 0) out.push({ kind: "add", text: b[top + --y], oldNo: null, newNo: top + y + 1 });
    while (x > 0) out.push({ kind: "del", text: a[top + --x], oldNo: top + x + 1, newNo: null });
  }
  for (let d = trace.length - 1; d >= 0 && (x > 0 || y > 0); d--) {
    const vd = trace[d], get = (k: number) => vd[k + d + 1];
    const k = x - y;
    const prevK = k === -d || (k !== d && get(k - 1) < get(k + 1)) ? k + 1 : k - 1;
    const prevX = get(prevK), prevY = prevX - prevK;
    while (x > prevX && y > prevY && x > 0 && y > 0) {
      same(top + x, top + y);
      x--;
      y--;
    }
    if (d > 0) {
      if (x === prevX) out.push({ kind: "add", text: b[top + y - 1], oldNo: null, newNo: top + y });
      else out.push({ kind: "del", text: a[top + x - 1], oldNo: top + x, newNo: null });
    }
    x = prevX;
    y = prevY;
  }
  for (let i = top; i > 0; i--) same(i, i);
  return out.reverse();
}

/** خط‌های بدون تغییرِ دور از تغییرها را جمع می‌کند و context خط کنار هر تغییر را نگه می‌دارد */
export function diffHunks(lines: DiffLine[], context = 3): DiffHunk[] {
  const keep = lines.map(() => false);
  lines.forEach((l, i) => {
    if (l.kind === "same") return;
    for (let j = Math.max(0, i - context); j <= Math.min(lines.length - 1, i + context); j++) keep[j] = true;
  });
  const out: DiffHunk[] = [];
  for (let i = 0; i < lines.length; ) {
    const folded = !keep[i];
    let j = i;
    while (j < lines.length && !keep[j] === folded) j++;
    out.push({ folded, lines: lines.slice(i, j) });
    i = j;
  }
  return out;
}

/** شمار خط‌های افزوده و حذف‌شده */
export function diffStats(lines: DiffLine[]): { added: number; removed: number } {
  let added = 0, removed = 0;
  for (const l of lines) {
    if (l.kind === "add") added++;
    else if (l.kind === "del") removed++;
  }
  return { added, removed };
}
