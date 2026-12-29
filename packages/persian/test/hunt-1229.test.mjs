import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../dist/index.js";

test("شماره با کد کشور و صفر پیش‌شماره هم خوانده می‌شود", () => {
  for (const v of ["+98 0912 345 6789", "0098 0912 345 6789", "+98 (0) 912 345 6789", "+98 912 345 6789"]) assert.equal(P.normalizeMobile(v), "09123456789", v);
  for (const v of ["+98 021 2345 6789", "0098 021 2345 6789", "+98 21 2345 6789"]) assert.equal(P.normalizeLandline(v), "02123456789", v);
});

test("کلید \\ در پلاک حرف «پ» است", () => assert.equal(P.plateLetterFromKey("\\"), "پ"));

test("ستون عددی: بازه، تاریخ و کسر دوتایی عدد نیستند", () => {
  const n = (raw) => P.checkImportCell({ key: "n", label: "n", type: "number" }, raw);
  for (const v of ["10-20", "1405-02-10", "1/2/3", "5-", "1e"]) assert.equal(n(v).error?.code, "number", v);
  for (const [v, x] of [["1/2", 1.2], ["-۵", -5], ["−5", -5], ["1.250.000", 1250000], ["۱٬۲۵۰٫۵", 1250.5], ["1.5e21", 1.5e21], ["1 000", 1000]]) assert.equal(n(v).value, x, v);
});

test("گزینهٔ «1.5» با «15» اشتباه نمی‌شود", () => {
  const f = { key: "s", label: "s", type: "select", options: ["15", "1.5"] };
  assert.equal(P.checkImportCell(f, "1.5").value, "1.5");
  assert.equal(P.checkImportCell(f, "15").value, "15");
});

test("اکسل: متن «_x0041_» همان می‌ماند و NaN خانهٔ خالی است", async () => {
  const { rows } = await P.readXlsx(P.toXlsx(["a", "b", "c"], [["_x0041_", NaN, "x"]]));
  assert.deepEqual(rows[1], ["_x0041_", null, "x"]);
});

test("مقایسهٔ متن: دو متن بلند و کاملاً متفاوت هم زود و کامل برمی‌گردد", () => {
  const make = (c, n) => Array.from({ length: n }, (_, i) => c + i);
  const a = ["سر", ...make("a", 6000), "ته"], b = ["سر", ...make("b", 6000), "ته"];
  const lines = P.diffLines(a.join("\n"), b.join("\n"));
  assert.deepEqual(lines.filter((l) => l.kind !== "add").map((l) => l.text), a);
  assert.deepEqual(lines.filter((l) => l.kind !== "del").map((l) => l.text), b);
  assert.deepEqual(lines.filter((l) => l.newNo).map((l) => l.newNo), b.map((_, i) => i + 1));
});
