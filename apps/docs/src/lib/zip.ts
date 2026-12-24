// zip بدون فشرده‌سازی از چند فایل متنی، در خود مرورگر؛ برای چند فایل کوچک کتابخانه لازم نیست
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc32 = (b: Uint8Array) => {
  let c = ~0;
  for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8);
  return ~c >>> 0;
};
const UTF8 = 0x0800, DATE = 0x5c21; // ۱ ژانویهٔ ۲۰۲۶؛ خروجی یک ورودی همیشه یکی است

export function zip(files: { path: string; content: string }[]): Blob {
  const enc = new TextEncoder(), body: Uint8Array[] = [], dir: Uint8Array[] = [];
  let at = 0, dirSize = 0;
  for (const f of files) {
    const name = enc.encode(f.path), data = enc.encode(f.content);
    const meta = [20, UTF8, 0, 0, DATE]; // نسخه، پرچم، بی‌فشرده‌سازی، ساعت، تاریخ
    const head = new DataView(new ArrayBuffer(30)), entry = new DataView(new ArrayBuffer(46));
    head.setUint32(0, 0x04034b50, true);
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    for (const [view, start] of [[head, 4], [entry, 6]] as const) {
      meta.forEach((v, i) => view.setUint16(start + i * 2, v, true));
      view.setUint32(start + 10, crc32(data), true);
      view.setUint32(start + 14, data.length, true);
      view.setUint32(start + 18, data.length, true);
      view.setUint16(start + 22, name.length, true);
    }
    entry.setUint32(42, at, true);
    body.push(new Uint8Array(head.buffer), name, data);
    dir.push(new Uint8Array(entry.buffer), name);
    at += 30 + name.length + data.length;
    dirSize += 46 + name.length;
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, dirSize, true);
  end.setUint32(16, at, true);
  return new Blob([...body, ...dir, new Uint8Array(end.buffer)] as BlobPart[], { type: "application/zip" });
}
