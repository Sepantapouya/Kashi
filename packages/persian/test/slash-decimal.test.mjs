import test from "node:test";
import assert from "node:assert/strict";
import * as P from "../dist/index.js";

test("parseNumber: «/» میان دو رقم ممیز است", () => {
  assert.equal(P.parseNumber("۱۲/۵"), 12.5);
  assert.equal(P.parseNumber("-۱٬۲۵۰/۷۵ درصد"), -1250.75);
  assert.equal(P.parseNumber("۱٫۵"), 1.5);
  assert.equal(P.parseNumber("1.250.000"), 1250000);
});

test("مقدار هنوز‌نیامده خالی است، نه خطا یا متن «undefined»", () => {
  for (const v of [undefined, null]) {
    assert.equal(P.toFaDigits(v), "");
    assert.equal(P.toEnDigits(v), "");
    assert.equal(P.formatJalali(v), "");
    assert.equal(P.formatRelative(v), "");
    for (const f of ["isValidNationalId", "isValidIban", "isValidCardNumber", "isValidMobile", "isValidPostalCode", "isValidLegalId"]) assert.equal(P[f](v), false, f);
  }
  assert.equal(P.formatJalali(new Date("0001-01-01T00:00:00")), "");
});
