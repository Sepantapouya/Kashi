// zip نصب افزونه (همان چیزی که در «افزودن افزونه ← بارگذاری» یا مخزن وردپرس می‌رود).
//
//   node apps/wordpress/scripts/zip.mjs [--out path/to/kashi.zip]
//
// اول scripts/build.mjs را اجرا می‌کند. نسخهٔ افزونه همان نسخهٔ @kashi-ui/elements است و در kashi.php و readme.txt
// داخل zip نوشته می‌شود. zip قطعی است (تاریخ ثابت، ترتیب ثابت)، پس دو ساخت از یک کد یک فایل می‌دهند.
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const here = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const args = process.argv.slice(2);
const outArg = args.indexOf("--out");
const out = resolve(outArg >= 0 ? args[outArg + 1] : here("dist/kashi.zip"));

execFileSync(process.execPath, [here("scripts/build.mjs")], { stdio: "inherit" });
const version = JSON.parse(readFileSync(here("build-report.json"), "utf8")).version;

const root = here("kashi");
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    if (name === ".DS_Store") continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(p);
  }
})(root);

const stamp = (rel, buf) => {
  if (rel === "kashi.php") return Buffer.from(buf.toString("utf8").replace(/^( \* Version:\s+).*$/m, `$1${version}`));
  if (rel === "readme.txt") return Buffer.from(buf.toString("utf8").replace(/^(Stable tag:\s+).*$/m, `$1${version}`));
  return buf;
};

// ---------- ZIP (PKWARE APPNOTE): local headers + central directory, deflate ----------
const CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
const crc32 = (buf) => {
  let c = -1;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};
const DOS_TIME = 0; // 00:00:00
const DOS_DATE = ((2024 - 1980) << 9) | (1 << 5) | 1; // 2024-01-01

const locals = [];
const central = [];
let offset = 0;
for (const file of files) {
  const rel = relative(root, file).split("\\").join("/");
  const name = Buffer.from(`kashi/${rel}`, "utf8");
  const data = stamp(rel, readFileSync(file));
  const deflated = deflateRawSync(data, { level: 9 });
  const useDeflate = deflated.length < data.length;
  const body = useDeflate ? deflated : data;
  const crc = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6); // UTF-8 names
  local.writeUInt16LE(useDeflate ? 8 : 0, 8);
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(body.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28);
  locals.push(local, name, body);
  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0);
  cen.writeUInt16LE(0x031e, 4); // made by: Unix, 3.0
  cen.writeUInt16LE(20, 6);
  cen.writeUInt16LE(0x0800, 8);
  cen.writeUInt16LE(useDeflate ? 8 : 0, 10);
  cen.writeUInt16LE(DOS_TIME, 12);
  cen.writeUInt16LE(DOS_DATE, 14);
  cen.writeUInt32LE(crc, 16);
  cen.writeUInt32LE(body.length, 20);
  cen.writeUInt32LE(data.length, 24);
  cen.writeUInt16LE(name.length, 28);
  cen.writeUInt32LE((0o100644 << 16) >>> 0, 38);
  cen.writeUInt32LE(offset, 42);
  central.push(cen, name);
  offset += local.length + name.length + body.length;
}
const cenSize = central.reduce((s, b) => s + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cenSize, 12);
end.writeUInt32LE(offset, 16);

mkdirSync(dirname(out), { recursive: true });
const zip = Buffer.concat([...locals, ...central, end]);
writeFileSync(out, zip);
console.log(`wordpress: ${relative(process.cwd(), out)} (${files.length} files, ${(zip.length / 1024).toFixed(0)} KB, version ${version})`);
