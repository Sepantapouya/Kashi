// خواندن اکسل و CSV، بررسی ورود داده، جدول محوری و بارکد
import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import * as P from "../dist/index.js";

const day = (d) => P.toISODate(d);

/** zip فشرده، مثل فایلی که خود اکسل می‌نویسد */
function zip(files) {
  const parts = [], central = []; let offset = 0;
  for (const [name, text] of files) {
    const n = Buffer.from(name), raw = Buffer.from(text), z = deflateRawSync(raw), l = Buffer.alloc(30), c = Buffer.alloc(46);
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(8, 8); l.writeUInt32LE(z.length, 18); l.writeUInt32LE(raw.length, 22); l.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(z.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(offset, 42);
    parts.push(l, n, z); central.push(c, n); offset += 30 + n.length + z.length;
  }
  const cen = Buffer.concat(central), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cen.length, 12); e.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat([...parts, cen, e]));
}
const book = (sheet, { shared = "", styles = "", pr = "" } = {}) => zip([
  ["xl/workbook.xml", `<workbook xmlns:r="x">${pr}<sheets><sheet name="کارکنان &amp; حقوق" sheetId="1" r:id="rId1"/><sheet name="دوم" sheetId="2" r:id="rId2"/></sheets></workbook>`],
  ["xl/_rels/workbook.xml.rels", `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="/xl/worksheets/sheet2.xml"/></Relationships>`],
  ["xl/sharedStrings.xml", `<sst>${shared}</sst>`], ["xl/styles.xml", styles],
  ["xl/worksheets/sheet1.xml", `<worksheet><sheetData>${sheet}</sheetData></worksheet>`],
  ["xl/worksheets/sheet2.xml", `<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>برگهٔ دوم</t></is></c></row></sheetData></worksheet>`],
]);

test("readXlsx: فایل فشردهٔ اکسل با رشتهٔ مشترک، تاریخ، فرمول، خانهٔ جاافتاده و متن چندرنگ", async () => {
  const b = book(
    `<row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row><row r="2"/><row r="3"><c r="A3" s="1"><v>46142</v></c><c r="B3" t="b"><v>1</v></c><c r="C3"><f>1+2</f><v>3.5</v></c><c r="D3" t="str"><f>x</f><v>a&lt;b</v></c></row>`,
    { shared: `<si><r><t>نام </t></r><r><rPr><b/></rPr><t>کامل</t></r><rPh sb="0" eb="1"><t>XX</t></rPh></si><si><t xml:space="preserve">مبلغ</t></si>`, styles: `<styleSheet><numFmts><numFmt numFmtId="170" formatCode="yyyy/mm/dd"/></numFmts><cellStyleXfs><xf numFmtId="0"/></cellStyleXfs><cellXfs><xf numFmtId="0"/><xf numFmtId="170"/></cellXfs></styleSheet>` },
  );
  const { sheets, sheet, rows } = await P.readXlsx(b);
  assert.deepEqual(sheets, ["کارکنان & حقوق", "دوم"]);
  assert.equal(sheet, "کارکنان & حقوق");
  assert.deepEqual(rows[0], ["نام کامل", null, "مبلغ"]);
  assert.equal(day(rows[1][0]), "2026-04-30");
  assert.deepEqual(rows[1].slice(1), [true, 3.5, "a<b"]);
  assert.deepEqual((await P.readXlsx(b, { sheet: "دوم" })).rows, [["برگهٔ دوم"]]);
  await assert.rejects(P.readXlsx(b, { sheet: 9 }), { code: "empty" });
});

test("readXlsx: خروجی خود کاشی (toXlsx) دوباره خوانده می‌شود", async () => {
  const { rows } = await P.readXlsx(P.toXlsx(["نام", "مبلغ", "فعال"], [["مریم & <سارا>", 1250000.5, true], ["", null, false]]));
  assert.deepEqual(rows, [["نام", "مبلغ", "فعال"], ["مریم & <سارا>", 1250000.5, true], [null, null, false]]);
});

test("readXlsx: xls قدیمی، فایل دیگر، خالی، بریده و بزرگ‌تر از سقف", async () => {
  await assert.rejects(P.readXlsx(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0])), { code: "old-xls" });
  await assert.rejects(P.readXlsx(new Uint8Array([1, 2, 3])), { code: "format" });
  await assert.rejects(P.readXlsx(book("")), { code: "empty" });
  await assert.rejects(P.readXlsx(book("<row><c><v>1</v></c></row>").slice(0, 200)), { code: "format" });
  await assert.rejects(P.readXlsx(book(`<row r="1"><c r="A1" t="inlineStr"><is><t>${"x".repeat(50000)}</t></is></c></row>`), { maxBytes: 20000 }), { code: "too-big" });
  await assert.rejects(P.readSheet(new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0])])), { code: "format" });
});

test("parseCsv و readSheet: جداکننده، نقل‌قول، خط داخل خانه و Windows-1256", async () => {
  assert.deepEqual(P.parseCsv('\uFEFFنام;شهر\r\n"علی ""کوچک""";"تهران;\nری"\r\n\r\n'), [["نام", "شهر"], ['علی "کوچک"', "تهران;\nری"]]);
  assert.deepEqual(P.parseCsv("a\tb\n1\t2"), [["a", "b"], ["1", "2"]]);
  assert.deepEqual(P.parseCsv('a,b\n1,"2,3"'), [["a", "b"], ["1", "2,3"]]);
  const win = new Uint8Array([0xe4, 0xc7, 0xe3, 0x2c, 0x31]); // «نام,1»
  assert.deepEqual((await P.readSheet(new Blob([win]))).rows, [["نام", "1"]]);
});

const FIELDS = [
  { key: "name", label: "نام", required: true }, { key: "last", label: "نام خانوادگی" }, { key: "nid", label: "کد ملی", type: "nationalId", required: true, unique: true },
  { key: "mobile", label: "موبایل", type: "mobile" }, { key: "iban", label: "شبا", type: "iban" }, { key: "born", label: "تاریخ تولد", type: "date" }, { key: "pay", label: "حقوق", type: "number", min: 1 },
];

test("guessImportColumns: نام یکسان پیش از نام مشابه، نیم‌فاصله و ي عربی، و نام‌های رایج", () => {
  assert.deepEqual(P.guessImportColumns(["نام خانوادگي", "شماره همراه", "كد ملّی", "نام", "شماره شبا کارمند", "چیز دیگر"], FIELDS), { name: 3, last: 0, nid: 2, mobile: 1, iban: 4, born: -1, pay: -1 });
});

test("checkImportCell: صفرهای افتادهٔ اکسل، تاریخ شمسی و میلادی، عدد و خطاها", () => {
  const c = (type, raw, more) => P.checkImportCell({ key: "x", label: "x", type, ...more }, raw);
  assert.equal(P.isValidNationalId("0013542419"), true);
  assert.deepEqual(c("nationalId", 13542419), { value: "0013542419", error: null });
  assert.equal(c("nationalId", "1234567890").error.code, "nationalId");
  assert.equal(c("mobile", 9121234567).value, "09121234567");
  assert.equal(c("mobile", "+98 912 123 4567").value, "09121234567");
  assert.equal(c("iban", "IR06 0170 0000 0010 0324 2000 01").error.code, "iban");
  for (const d of ["۱۴۰۵/۰۲/۱۰", 14050210, "2026-04-30", "2026-04-30T10:00:00", new Date(2026, 3, 30)]) assert.equal(day(c("date", d).value), "2026-04-30", String(d));
  for (const d of ["1405/13/01", "2026-02-30", "فردا", "1405/12/30"]) assert.equal(c("date", d).error.code, "date", d);
  assert.equal(c("number", "۱٬۲۵۰٫۵").value, 1250.5);
  assert.equal(c("number", "12 تومان").error.code, "number");
  assert.deepEqual(c("number", 0, { min: 1 }).error, { code: "min", limit: 1 });
  assert.equal(c("select", "فعال ", { options: [{ value: "on", label: "فعال" }] }).value, "on");
  assert.equal(c("text", "  ", { required: true }).error.code, "required");
  assert.deepEqual(c("nationalId", null), { value: null, error: null });
});

test("checkImportRows: تکراری و validate", () => {
  const rows = P.checkImportRows([...FIELDS.slice(2, 3), { key: "pay", label: "حقوق", type: "number", validate: (v, r) => (v > 10 && r.nid ? "زیاد" : null) }], [{ nid: "0013542419", pay: 5 }, { nid: 13542419, pay: 11 }]);
  assert.deepEqual(rows[0].errors, {});
  assert.deepEqual(rows[1].errors, { nid: { code: "duplicate", limit: 0 }, pay: { code: "custom", message: "زیاد" } });
});

const SALES = [
  { city: "تهران", kind: "ب", month: "مهر", v: 10 }, { city: "تهران", kind: "الف", month: "آبان", v: 30 }, { city: "تهران", kind: "الف", month: "مهر", v: 2 },
  { city: "شیراز", kind: "الف", month: "مهر", v: "" }, { city: null, kind: "الف", month: "آبان", v: 0.1 }, { city: null, kind: "الف", month: "آبان", v: 0.2 },
];
test("pivot: گروه تودرتو، ترتیب ماه، جمع کل از ردیف‌های خام و خانهٔ خالی", () => {
  const p = P.pivot(SALES, { rows: ["city", "kind"], columns: [{ key: "month", order: ["مهر", "آبان"] }], values: ["v", { key: "v", aggregate: "avg" }] });
  assert.deepEqual(p.columns, [["مهر"], ["آبان"]]);
  assert.deepEqual(p.nodes.map((n) => n.label), ["تهران", "شیراز", ""]);
  assert.deepEqual(p.nodes[0].cells, [12, 6, 30, 30, 42, 14]);
  assert.deepEqual(p.nodes[0].children.map((n) => [n.label, n.cells[0], n.level]), [["الف", 2, 2], ["ب", 10, 2]]);
  assert.deepEqual(p.nodes[1].cells, [null, null, null, null, null, null]);
  assert.equal(p.nodes[2].cells[2], 0.3);
  assert.equal(p.total[4], 42.3);
  assert.equal(p.total[5], 8.46, "میانگین از ردیف‌های خام؛ خانهٔ خالی شمرده نمی‌شود");
  assert.deepEqual(P.pivot([], { rows: ["a"], columns: ["b"], values: ["v"] }), { columns: [], measures: [{ key: "v" }], nodes: [], total: [null] });
  assert.equal(P.aggregate(SALES, "count", () => 0), 6);
  assert.equal(P.aggregate(SALES, "distinct", (r) => r.city), 2);
});

/** بارکد را روی بوم فرضی می‌کشد: پهنای هر واحد، نویز، سایه، محوی و چرخش ۹۰ درجه */
function draw(code, { unit = 3, noise = 0, shade = 0, blur = 0, vertical = false, flip = false, quiet = 12 } = {}) {
  const bits = []; code.widths.forEach((w, i) => { for (let k = 0; k < w; k++) bits.push(i % 2 === 0); });
  const n = Math.round((bits.length + quiet * 2) * unit), m = 80, line = new Float32Array(n);
  for (let x = 0; x < n; x++) { let s = 0; for (let k = 0; k < 8; k++) s += bits[Math.floor((x + k / 8) / unit) - quiet] ? 30 : 225; line[x] = s / 8; }
  if (blur) { const c = line.slice(); for (let x = 0; x < n; x++) { let s = 0, q = 0; for (let k = -blur; k <= blur; k++) if (c[x + k] !== undefined) { s += c[x + k]; q++; } line[x] = s / q; } }
  if (flip) line.reverse();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  const [W, H] = vertical ? [m, n] : [n, m], data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const at = vertical ? y : x, v = line[at] * (1 - shade * (at / n)) + rnd() * noise, p = (y * W + x) * 4; data[p] = data[p + 1] = data[p + 2] = v; data[p + 3] = 255; }
  return { data, width: W, height: H };
}

test("encodeBarcode: رقم کنترل، ارقام فارسی، و رد کردن مقدار نادرست", () => {
  assert.equal(P.encodeBarcode("626000000000", "ean13").text.length, 13);
  assert.equal(P.encodeBarcode("4006381333931", "ean13").text, "4006381333931");
  assert.equal(P.encodeBarcode("۴۰۰۶۳۸۱۳۳۳۹۳۱", "ean13").modules, 95);
  assert.equal(P.encodeBarcode("4006381333932", "ean13"), null);
  assert.equal(P.encodeBarcode("9638507", "ean8").text, "96385074");
  assert.equal(P.encodeBarcode("96385074", "ean8").modules, 67);
  assert.equal(P.encodeBarcode("سلام"), null);
  assert.equal(P.encodeBarcode(""), null);
  // نمونهٔ شناخته‌شدهٔ «PJJ123C»: شروع، ۷ نویسه، رقم کنترل و پایان (با شروع A برابر ۵۴ است و با شروع B که اینجا می‌آید ۵۵)
  assert.equal(P.encodeBarcode("PJJ123C").modules, 11 * 9 + 13);
  assert.equal(P.encodeBarcode("PJJ123C").widths.slice(-13, -7).join(""), "311321");
  assert.equal(P.encodeBarcode("12345678").modules, 11 * 6 + 13, "رقم‌ها دوتادوتا فشرده می‌شوند");
});

test("decodeBarcode: رفت و برگشت با نویز، سایه، محوی، وارونه و عمودی", () => {
  const cases = [["4006381333931", "ean13"], ["6260000000007", "ean13"], ["96385074", "ean8"], ["KASHI-1405/09", "code128"], ["1234567890", "code128"], ["ab12345678cd", "code128"], ["A\tB", "code128"], ["12", "code128"], ["x1234", "code128"], ["12345", "code128"]];
  for (const [value, format] of cases) {
    const code = P.encodeBarcode(value, format) ?? P.encodeBarcode(value.slice(0, -1), format);
    for (const o of [{}, { unit: 1.7 }, { noise: 50 }, { shade: 0.6 }, { blur: 1 }, { unit: 4, blur: 2 }, { flip: true }, { vertical: true }, { vertical: true, flip: true, unit: 2.3, noise: 30, shade: 0.4 }])
      assert.deepEqual(P.decodeBarcode(draw(code, o)), { format, value: code.text }, `${value} ${JSON.stringify(o)}`);
  }
});

test("decodeBarcode: روی نویز و صفحهٔ خالی چیزی نمی‌سازد", () => {
  let seed = 3; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let k = 0; k < 40; k++) {
    const width = 640, height = 60, data = new Uint8ClampedArray(width * height * 4);
    const line = []; while (line.length < width) { const w = 1 + Math.floor(rnd() * 9), v = line.length % 2 ? 20 : 230; for (let i = 0; i < w; i++) line.push(rnd() < 0.02 ? 128 : v); }
    for (let i = 0; i < width * height; i++) data.fill(line[i % width], i * 4, i * 4 + 3);
    assert.equal(P.decodeBarcode({ data, width, height }), null);
  }
  assert.equal(P.decodeBarcode({ data: new Uint8ClampedArray(400 * 100 * 4).fill(255), width: 400, height: 100 }), null);
});
