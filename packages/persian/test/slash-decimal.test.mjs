import test from "node:test";
import assert from "node:assert/strict";
import * as P from "../dist/index.js";

test("parseNumber: «/» میان دو رقم ممیز است", () => {
  assert.equal(P.parseNumber("۱۲/۵"), 12.5);
  assert.equal(P.parseNumber("-۱٬۲۵۰/۷۵ درصد"), -1250.75);
  assert.equal(P.parseNumber("۱٫۵"), 1.5);
  assert.equal(P.parseNumber("1.250.000"), 1250000);
});
