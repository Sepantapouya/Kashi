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

const split = (text: string) => (text === "" ? [] : text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n"));

/**
 * تفاوت خط‌به‌خط دو متن با الگوریتم Myers (کوتاه‌ترین فهرست تغییر)، مثل git diff.
 * ignoreWhitespace فاصله‌های اول و آخر خط و فاصله‌های تکراری را نادیده می‌گیرد.
 */
export function diffLines(before: string, after: string, { ignoreWhitespace = false }: { ignoreWhitespace?: boolean } = {}): DiffLine[] {
  const a = split(before), b = split(after);
  const key = ignoreWhitespace ? (s: string) => s.trim().replace(/\s+/g, " ") : (s: string) => s;
  const ka = a.map(key), kb = b.map(key);
  const n = a.length, m = b.length, max = n + m;
  const v = new Map<number, number>([[1, 0]]);
  const trace: Map<number, number>[] = [];
  outer: for (let d = 0; d <= max; d++) {
    trace.push(new Map(v));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && (v.get(k - 1) ?? -1) < (v.get(k + 1) ?? -1)) ? (v.get(k + 1) ?? 0) : (v.get(k - 1) ?? 0) + 1;
      let y = x - k;
      while (x < n && y < m && ka[x] === kb[y]) {
        x++;
        y++;
      }
      v.set(k, x);
      if (x >= n && y >= m) break outer;
    }
  }
  // پیمایش برعکس مسیر
  const out: DiffLine[] = [];
  let x = n, y = m;
  for (let d = trace.length - 1; d >= 0 && (x > 0 || y > 0); d--) {
    const vd = trace[d];
    const k = x - y;
    const prevK = k === -d || (k !== d && (vd.get(k - 1) ?? -1) < (vd.get(k + 1) ?? -1)) ? k + 1 : k - 1;
    const prevX = vd.get(prevK) ?? 0, prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      out.push({ kind: "same", text: b[y - 1], oldNo: x, newNo: y });
      x--;
      y--;
    }
    if (d > 0) {
      if (x === prevX) out.push({ kind: "add", text: b[y - 1], oldNo: null, newNo: y });
      else out.push({ kind: "del", text: a[x - 1], oldNo: x, newNo: null });
    }
    x = prevX;
    y = prevY;
  }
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
