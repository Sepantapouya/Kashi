// منطق سازندهٔ فیلتر: عملگرهای هر نوع، بررسی ردیف‌ها و خلاصهٔ فارسی و انگلیسی
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FILTER_OPERATORS, FILTER_SYMBOLS, operatorArity, operatorsFor, isFilterGroup, emptyFilter, createFilterRule, coerceRuleValue,
  isFilterRuleComplete, countFilterRules, countActiveFilterRules, matchFilter, describeFilter, formatFilterValue, getMessages, filterId, normalizeFilter,
} from "../dist/index.js";

const fields = [
  { name: "status", label: "وضعیت", type: "select", options: [{ value: "active", label: "فعال" }, { value: "off", label: "غیرفعال" }, { value: "draft", label: "پیش‌نویس" }] },
  { name: "amount", label: "مبلغ", type: "money" },
  { name: "rial", label: "مبلغ ریالی", type: "money", unit: "rial" },
  { name: "qty", label: "تعداد", type: "number" },
  { name: "date", label: "تاریخ", type: "date" },
  { name: "name", label: "نام", type: "text" },
  { name: "city", label: "شهر", type: "text", operators: ["eq", "neq"] },
  { name: "customer.city", label: "شهر مشتری", type: "text" },
];
const rows = [
  { id: 1, status: "active", amount: 12_000_000, qty: 3, date: "2026-12-05", name: "علی رضایی", city: "تهران", customer: { city: "اصفهان" } },
  { id: 2, status: "active", amount: 9_000_000, qty: 10, date: new Date(2026, 11, 20), name: "سارا احمدي", city: "شیراز", customer: { city: "تهران" } },
  { id: 3, status: "off", amount: "۲۰٬۰۰۰٬۰۰۰", qty: null, date: "2026-11-01T10:00:00", name: "مینا", city: "", customer: null },
  { id: 4, status: ["draft", "active"], amount: 15_000_000, qty: 0, date: new Date(2026, 11, 16, 12).getTime(), name: null, city: "تبریز", customer: { city: "تبریز" } },
];
const ids = (filter) => rows.filter((r) => matchFilter(r, filter, fields)).map((r) => r.id);
const one = (rule) => ({ combinator: "and", rules: [rule] });

test("عملگرهای هر نوع و تعداد مقدارشان", () => {
  assert.deepEqual(operatorsFor(fields[0]), [...FILTER_OPERATORS.select]);
  assert.deepEqual(operatorsFor(fields[6]), ["eq", "neq"], "operators فقط زیرمجموعه‌ای از عملگرهای همان نوع");
  assert.deepEqual(operatorsFor({ name: "x", label: "x", type: "unknown" }), [...FILTER_OPERATORS.text]);
  assert.equal(operatorArity("empty"), 0);
  assert.equal(operatorArity("between"), 2);
  assert.equal(operatorArity("in"), "list");
  assert.equal(operatorArity("gt"), 1);
  assert.equal(FILTER_SYMBOLS.gte, "≥");
  assert.ok(isFilterGroup(emptyFilter()));
  assert.ok(!isFilterGroup({ field: "a", operator: "eq" }));
  assert.equal(emptyFilter("or").combinator, "or");
  assert.notEqual(filterId(), filterId());
});

test("شرط تازه و تبدیل مقدار هنگام عوض شدن عملگر", () => {
  assert.deepEqual({ ...createFilterRule(fields[0]), id: 0 }, { id: 0, field: "status", operator: "eq", value: null });
  assert.deepEqual(createFilterRule({ name: "d", label: "d", type: "date", operators: ["between"] }).value, [null, null]);
  assert.deepEqual(createFilterRule({ name: "s", label: "s", type: "select", operators: ["in"] }).value, []);
  assert.equal(coerceRuleValue(5, "empty"), null);
  assert.deepEqual(coerceRuleValue(5, "between"), [5, null]);
  assert.deepEqual(coerceRuleValue([1, 2], "between"), [1, 2]);
  assert.deepEqual(coerceRuleValue("a", "in"), ["a"]);
  assert.deepEqual(coerceRuleValue(["a", "", null], "notIn"), ["a"]);
  assert.deepEqual(coerceRuleValue(null, "in"), []);
  assert.equal(coerceRuleValue([3, 4], "gt"), 3);
  assert.equal(coerceRuleValue(undefined, "eq"), null);
});

test("شرط کامل و ناقص", () => {
  assert.ok(isFilterRuleComplete({ field: "name", operator: "empty" }, fields));
  assert.ok(!isFilterRuleComplete({ field: "nope", operator: "eq", value: 1 }, fields), "فیلد ناشناخته");
  assert.ok(!isFilterRuleComplete({ field: "city", operator: "contains", value: "x" }, fields), "عملگر غیرمجاز برای فیلد");
  assert.ok(!isFilterRuleComplete({ field: "name", operator: "eq", value: "" }, fields));
  assert.ok(!isFilterRuleComplete({ field: "name", operator: "eq", value: ["x"] }, fields));
  assert.ok(isFilterRuleComplete({ field: "qty", operator: "between", value: [null, 5] }, fields));
  assert.ok(!isFilterRuleComplete({ field: "qty", operator: "between", value: [null, null] }, fields));
  assert.ok(!isFilterRuleComplete({ field: "qty", operator: "between", value: 4 }, fields));
  assert.ok(!isFilterRuleComplete({ field: "status", operator: "in", value: [] }, fields));
  assert.ok(isFilterRuleComplete({ field: "status", operator: "in", value: ["off"] }, fields));
});

test("«وضعیت = فعال و مبلغ > ۱۰ میلیون»", () => {
  const f = { combinator: "and", rules: [{ field: "status", operator: "eq", value: "active" }, { field: "amount", operator: "gt", value: 10_000_000 }] };
  assert.deepEqual(ids(f), [1, 4], "مقدار آرایه‌ای (چند برچسب) با هر عضوش جور است");
  assert.equal(describeFilter(f, fields), "وضعیت برابر فعال و مبلغ بیشتر از ۱۰ میلیون تومان");
  assert.equal(describeFilter(f, fields, { symbols: true }), "وضعیت = فعال و مبلغ > ۱۰ میلیون تومان");
  assert.equal(describeFilter(f, fields, { compactMoney: false }), "وضعیت برابر فعال و مبلغ بیشتر از ۱۰٬۰۰۰٬۰۰۰ تومان");
  assert.equal(describeFilter(f, fields, { messages: getMessages("en").filter, locale: "en" }), "وضعیت is فعال and مبلغ greater than 10 million Toman");
  // مقدار JSON است و پس از رفت‌وبرگشت همان نتیجه را می‌دهد
  assert.deepEqual(ids(JSON.parse(JSON.stringify(f))), [1, 4]);
});

test("متن: یکدست‌سازی ي/ی، نیم‌فاصله و حروف", () => {
  assert.deepEqual(ids(one({ field: "name", operator: "contains", value: "احمدی" })), [2]);
  assert.deepEqual(ids(one({ field: "name", operator: "notContains", value: "علی" })), [2, 3, 4], "خالی در «شامل نباشد» پذیرفته است");
  assert.deepEqual(ids(one({ field: "name", operator: "startsWith", value: "سارا" })), [2]);
  assert.deepEqual(ids(one({ field: "name", operator: "endsWith", value: "رضایی" })), [1]);
  assert.deepEqual(ids(one({ field: "city", operator: "eq", value: "تهران" })), [1]);
  assert.deepEqual(ids(one({ field: "city", operator: "neq", value: "تهران" })), [2, 3, 4]);
  assert.deepEqual(ids(one({ field: "name", operator: "empty" })), [4]);
  assert.deepEqual(ids(one({ field: "name", operator: "notEmpty" })), [1, 2, 3]);
  assert.deepEqual(ids(one({ field: "customer.city", operator: "eq", value: "تهران" })), [2], "مسیر نقطه‌دار");
  assert.deepEqual(rows.filter((r) => matchFilter(r, one({ field: "city", operator: "eq", value: "x" }), fields, { getValue: () => "X" })).length, 4, "getValue سفارشی");
});

test("عدد و مبلغ: ارقام فارسی، بازه و خالی", () => {
  assert.deepEqual(ids(one({ field: "amount", operator: "gte", value: 15_000_000 })), [3, 4], "«۲۰٬۰۰۰٬۰۰۰» عدد خوانده می‌شود");
  assert.deepEqual(ids(one({ field: "amount", operator: "lt", value: "۱۰٬۰۰۰٬۰۰۰" })), [2]);
  assert.deepEqual(ids(one({ field: "amount", operator: "lte", value: 12_000_000 })), [1, 2]);
  assert.deepEqual(ids(one({ field: "qty", operator: "eq", value: 0 })), [4]);
  assert.deepEqual(ids(one({ field: "qty", operator: "between", value: [1, 5] })), [1]);
  assert.deepEqual(ids(one({ field: "qty", operator: "between", value: [5, null] })), [2], "بازهٔ باز");
  assert.deepEqual(ids(one({ field: "qty", operator: "between", value: [null, 2] })), [4]);
  assert.deepEqual(ids(one({ field: "qty", operator: "empty" })), [3]);
  assert.deepEqual(ids(one({ field: "qty", operator: "neq", value: 3 })), [2, 3, 4]);
  assert.ok(!matchFilter({ qty: "abc" }, one({ field: "qty", operator: "gt", value: 1 }), fields), "متن غیرعددی بزرگ‌تر نیست");
  assert.ok(!matchFilter({ qty: "abc" }, one({ field: "qty", operator: "gte", value: 1 }), fields));
  assert.ok(!matchFilter({ qty: "abc" }, one({ field: "qty", operator: "lte", value: 1 }), fields));
  assert.ok(!matchFilter({ qty: Number.NaN }, one({ field: "qty", operator: "notEmpty" }), fields), "NaN خالی است");
  assert.ok(!matchFilter({ qty: {} }, one({ field: "qty", operator: "between", value: [1, 2] }), fields));
});

test("تاریخ: روز محلی از Date، ISO، زمان عددی و متن", () => {
  assert.deepEqual(ids(one({ field: "date", operator: "eq", value: "2026-12-05" })), [1]);
  assert.deepEqual(ids(one({ field: "date", operator: "before", value: "2026-12-01" })), [3]);
  assert.deepEqual(ids(one({ field: "date", operator: "after", value: "2026-12-10" })), [2, 4]);
  assert.deepEqual(ids(one({ field: "date", operator: "between", value: ["2026-12-01", "2026-12-31"] })), [1, 2, 4]);
  assert.ok(!matchFilter({ date: "not a date" }, one({ field: "date", operator: "eq", value: "2026-12-05" }), fields));
  assert.ok(!matchFilter({ date: "2026-02-31" }, one({ field: "date", operator: "eq", value: "2026-02-31" }), fields), "تاریخ نامعتبر");
  assert.ok(!matchFilter({ date: new Date("x") }, one({ field: "date", operator: "eq", value: "2026-12-05" }), fields));
  assert.ok(!matchFilter({ date: true }, one({ field: "date", operator: "eq", value: "2026-12-05" }), fields));
});

test("انتخاب: یکی از، هیچ‌کدام از", () => {
  assert.deepEqual(ids(one({ field: "status", operator: "in", value: ["off", "draft"] })), [3, 4]);
  assert.deepEqual(ids(one({ field: "status", operator: "notIn", value: ["active"] })), [3]);
  assert.deepEqual(ids(one({ field: "status", operator: "in", value: "off" })), [3], "مقدار تکی در in");
  assert.ok(matchFilter({ status: [] }, one({ field: "status", operator: "empty" }), fields), "آرایهٔ خالی خالی است");
  assert.ok(matchFilter({}, one({ field: "status", operator: "notIn", value: ["x"] }), fields));
});

test("گروه‌های تودرتو، «یا»، شرط ناقص و گروه خالی", () => {
  const f = {
    combinator: "and",
    rules: [
      { field: "amount", operator: "gt", value: 5_000_000 },
      { combinator: "or", rules: [{ field: "city", operator: "eq", value: "شیراز" }, { field: "status", operator: "eq", value: "off" }] },
      { combinator: "and", rules: [] },
      { field: "name", operator: "contains", value: "" },
    ],
  };
  assert.deepEqual(ids(f), [2, 3]);
  assert.equal(countFilterRules(f), 4);
  assert.equal(countActiveFilterRules(f, fields), 3);
  assert.equal(describeFilter(f, fields), "مبلغ بیشتر از ۵ میلیون تومان و (شهر برابر «شیراز» یا وضعیت برابر غیرفعال)");
  assert.deepEqual(ids({ combinator: "or", rules: [] }), [1, 2, 3, 4], "فیلتر خالی همه را می‌پذیرد");
  assert.deepEqual(ids({ combinator: "or", rules: [{ field: "qty", operator: "eq", value: 3 }, { field: "qty", operator: "eq", value: 10 }] }), [1, 2]);
  assert.equal(describeFilter(emptyFilter(), fields), "بدون فیلتر");
  assert.equal(describeFilter(emptyFilter(), fields, { messages: getMessages("en").filter }), "No filter");
  // گروه تودرتو با یک شرط پرانتز نمی‌گیرد
  assert.equal(describeFilter({ combinator: "and", rules: [{ combinator: "or", rules: [{ field: "qty", operator: "empty" }] }] }, fields), "تعداد خالی");
});

test("خلاصه: بازه، فهرست، تاریخ شمسی، ریال، عدد و انگلیسی", () => {
  const d = (rule, o) => describeFilter(one(rule), fields, o);
  assert.equal(d({ field: "date", operator: "between", value: ["2026-12-01", "2026-12-31"] }), "تاریخ بین ۱۴۰۵/۰۹/۱۰ و ۱۴۰۵/۱۰/۱۰");
  assert.equal(d({ field: "qty", operator: "between", value: [5, null] }), "تعداد بین از ۵");
  assert.equal(d({ field: "qty", operator: "between", value: [null, 1500] }), "تعداد بین تا ۱٬۵۰۰");
  assert.equal(d({ field: "status", operator: "in", value: ["off", "draft", "zzz"] }), "وضعیت یکی از غیرفعال، پیش‌نویس، zzz");
  assert.equal(d({ field: "status", operator: "in", value: ["off", "draft"] }, { locale: "en", messages: getMessages("en").filter }), "وضعیت is any of غیرفعال, پیش‌نویس");
  assert.equal(d({ field: "rial", operator: "eq", value: 2_500_000 }), "مبلغ ریالی برابر ۲٫۵ میلیون ریال");
  assert.equal(d({ field: "name", operator: "contains", value: "علی" }, { locale: "en", messages: getMessages("en").filter }), "نام contains “علی”");
  assert.equal(d({ field: "qty", operator: "lte", value: 3 }, { digits: "latin" }), "تعداد حداکثر 3");
  assert.equal(d({ field: "name", operator: "notEmpty" }), "نام خالی نباشد");
  assert.equal(formatFilterValue(fields[4], "bad"), "bad");
  assert.equal(formatFilterValue(fields[1], "x"), "x");
  assert.equal(formatFilterValue(fields[3], "y"), "y");
  assert.equal(formatFilterValue(fields[0], null), "");
});

test("normalizeFilter: ورودی خراب خطا نمی‌دهد؛ بخش سالم می‌ماند و شناسه‌ها پایدارند", () => {
  for (const bad of [-1, Infinity, NaN, "متن", true, null, undefined, [], [1], {}, { rules: 5 }, { rules: null }, { combinator: "xor", rules: [null, 1, "x", {}, [], { field: 3, operator: "eq" }, { field: "name" }] }]) {
    const g = normalizeFilter(bad);
    assert.deepEqual(g.rules, []);
    assert.equal(g.combinator, "and");
    assert.equal(matchFilter(rows[0], g, fields), true);
    assert.equal(describeFilter(g, fields), "بدون فیلتر");
  }
  const g = normalizeFilter({ combinator: "or", rules: [null, { field: "name", operator: "eq", value: { a: 1 } }, { combinator: "and", rules: [{ field: "qty", operator: "between", value: [1, Infinity] }, { id: "own", field: "name", operator: "empty" }] }] });
  assert.deepEqual(g, { id: "k", combinator: "or", rules: [
    { id: "k-1", field: "name", operator: "eq", value: null },
    { id: "k-2", combinator: "and", rules: [{ id: "k-2-0", field: "qty", operator: "between", value: [1, null] }, { id: "own", field: "name", operator: "empty" }] },
  ] });
  assert.deepEqual(normalizeFilter(g), g, "دوباره اجرا کردن چیزی را عوض نمی‌کند");
});
