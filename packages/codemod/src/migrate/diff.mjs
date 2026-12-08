// diff یکپارچه (unified) بدون وابستگی، با الگوریتم Myers روی خط‌ها
export function lineDiff(a, b) {
  // پیشوند و پسوند مشترک جدا تا Myers روی بخش کوچک اجرا شود
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  const A = a.slice(pre, a.length - suf), B = b.slice(pre, b.length - suf);
  const ops = [];
  for (let i = 0; i < pre; i++) ops.push([" ", a[i]]);
  ops.push(...myers(A, B));
  for (let i = a.length - suf; i < a.length; i++) ops.push([" ", a[i]]);
  return ops;
}

function myers(a, b) {
  const n = a.length, m = b.length, max = n + m;
  if (!n) return b.map((l) => ["+", l]);
  if (!m) return a.map((l) => ["-", l]);
  const off = max;
  let v = new Int32Array(2 * max + 2);
  const trace = [];
  outer: for (let d = 0; d <= max; d++) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) { x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m) { trace.push(v.slice()); break outer; }
    }
  }
  // بازگشت در trace
  const ops = [];
  let x = n, y = m;
  for (let d = trace.length - 2; d >= 0 && (x > 0 || y > 0); d--) {
    const vv = trace[d];
    const k = x - y;
    const prevK = k === -d || (k !== d && vv[off + k - 1] < vv[off + k + 1]) ? k + 1 : k - 1;
    const prevX = vv[off + prevK], prevY = prevX - prevK;
    while (x > prevX && y > prevY) { ops.push([" ", a[--x]]); y--; }
    if (d === 0) break;
    if (x === prevX) ops.push(["+", b[--y]]);
    else ops.push(["-", a[--x]]);
  }
  while (x > 0 && y > 0) { ops.push([" ", a[--x]]); y--; }
  return ops.reverse();
}

/** متن diff یکپارچه با ۳ خط زمینه */
export function unifiedDiff(oldText, newText, path, { context = 3, color = false } = {}) {
  if (oldText === newText) return "";
  const a = oldText.split("\n"), b = newText.split("\n");
  const ops = lineDiff(a, b);
  const c = color ? { "+": "\x1b[32m", "-": "\x1b[31m", "@": "\x1b[36m", r: "\x1b[0m" } : { "+": "", "-": "", "@": "", r: "" };
  const out = [`--- a/${path}`, `+++ b/${path}`];
  // گروه‌بندی تکه‌ها
  const idx = [];
  ops.forEach((o, i) => { if (o[0] !== " ") idx.push(i); });
  let i = 0;
  while (i < idx.length) {
    let start = Math.max(0, idx[i] - context), end = Math.min(ops.length, idx[i] + context + 1);
    let j = i;
    while (j + 1 < idx.length && idx[j + 1] - context <= end) { j++; end = Math.min(ops.length, idx[j] + context + 1); }
    let oa = 1, ob = 1;
    for (let k = 0; k < start; k++) { if (ops[k][0] !== "+") oa++; if (ops[k][0] !== "-") ob++; }
    const chunk = ops.slice(start, end);
    const la = chunk.filter((o) => o[0] !== "+").length, lb = chunk.filter((o) => o[0] !== "-").length;
    out.push(`${c["@"]}@@ -${oa},${la} +${ob},${lb} @@${c.r}`);
    for (const [t, l] of chunk) out.push(t === " " ? ` ${l}` : `${c[t]}${t}${l}${c.r}`);
    i = j + 1;
  }
  return out.join("\n") + "\n";
}
