// همهٔ متن‌های تابعی (جمع، شمارش، نام) در فارسی و انگلیسی: هیچ‌کدام خالی، undefined یا NaN نمی‌دهند،
// و متن انگلیسی حرف فارسی ندارد. ورودی‌ها از نام پارامتر حدس زده می‌شوند (n عدد، name متن…).
import { test } from "node:test";
import assert from "node:assert/strict";
import { getMessages } from "../dist/index.js";

const NUMERIC = /^(n|total|max|a|b|ratio|p|x|y|z|w|h|s|v|rate|pos|level|year|jump|last4|row|col|value|day|t|time|date|from|to|period|size|unit)$/;
const argFor = (name, count) => (name === "pass" ? true : NUMERIC.test(name) ? count : `«${name}»`);
const params = (fn) => (fn.toString().match(/^\(?([^)=]*)\)?\s*=>/)?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const PERSIAN = /[؀-ۿ]/;

function* functions(o, path = "") {
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === "function") yield [`${path}${k}`, v];
    else if (v && typeof v === "object") yield* functions(v, `${path}${k}.`);
  }
}

for (const locale of ["fa", "en"]) {
  test(`پیام‌های تابعی ${locale}: متن کامل برای ۰، ۱ و چند`, () => {
    let n = 0;
    for (const [key, fn] of functions(getMessages(locale))) {
      for (const count of [0, 1, 3]) {
        const out = fn(...params(fn).map((p) => argFor(p, count)));
        assert.equal(typeof out, "string", key);
        assert.ok(out.trim().length > 0, `${key}: خالی`);
        assert.doesNotMatch(out, /undefined|NaN|\[object/, `${key}: ${out}`);
        // ورودی‌های متنی «…» فارسی‌اند؛ بقیهٔ متن انگلیسی نباید فارسی داشته باشد
        if (locale === "en") assert.doesNotMatch(out.replace(/«[^»]*»/g, ""), PERSIAN, `${key}: ${out}`);
      }
      n++;
    }
    assert.ok(n > 90, `فقط ${n} پیام تابعی`);
  });
}
