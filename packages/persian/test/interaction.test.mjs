import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../dist/index.js";

test("emojiList: همهٔ دسته‌ها، نام فارسی و بدون تکرار", () => {
  const list = P.emojiList();
  assert.ok(list.length > 300, `فقط ${list.length} اموجی`);
  assert.equal(P.emojiList(), list, "نتیجه کش می‌شود");
  assert.deepEqual([...new Set(list.map((e) => e.category))], P.EMOJI_CATEGORIES);
  const seen = new Set();
  for (const e of list) {
    assert.ok(e.emoji && e.name && e.en, `ناقص: ${JSON.stringify(e)}`);
    assert.match(e.name, /[؀-ۿ]/, `نام فارسی ندارد: ${e.emoji}`);
    assert.ok(!seen.has(e.emoji), `تکراری: ${e.emoji}`);
    seen.add(e.emoji);
    assert.ok(Array.isArray(e.keywords));
  }
});

test("searchEmoji: فارسی، انگلیسی، حروف عربی و ترتیب نزدیکی", () => {
  const first = (q) => P.searchEmoji(q)[0]?.emoji;
  assert.equal(P.searchEmoji("").length, P.emojiList().length, "جستجوی خالی همه را برمی‌گرداند");
  assert.equal(P.searchEmoji("   ").length, P.emojiList().length);
  const hearts = P.searchEmoji("قلب");
  assert.ok(hearts.length >= 5);
  assert.ok(hearts.every((e) => /قلب|heart/i.test(e.name + e.en + e.keywords.join(" "))));
  assert.match(P.searchEmoji("قلب")[0].name, /^قلب/, "شروع نام پیش از بقیه");
  assert.equal(first("هندوانه"), "🍉");
  assert.equal(first("watermelon"), "🍉");
  assert.deepEqual(P.searchEmoji("قلب").map((e) => e.emoji), P.searchEmoji("قلب").map((e) => e.emoji));
  // «ي» و «ك» عربی
  assert.deepEqual(P.searchEmoji("تشكر").slice(0, 3), P.searchEmoji("تشکر").slice(0, 3));
  assert.equal(P.searchEmoji("zzzzqqq").length, 0);
  // فهرست دلخواه
  const mine = [{ emoji: "⭐", name: "ستاره", en: "star", keywords: [], category: "symbols" }];
  assert.deepEqual(P.searchEmoji("ستا", mine), mine);
});

test("diffLines: Myers، شماره‌خط‌ها و نادیده گرفتن فاصله", () => {
  const d = P.diffLines("a\nb\nc\n", "a\nB\nc\nd");
  assert.deepEqual(d.map((l) => `${l.kind}:${l.text}`), ["same:a", "del:b", "add:B", "same:c", "add:d"]);
  assert.deepEqual(d.map((l) => [l.oldNo, l.newNo]), [[1, 1], [2, null], [null, 2], [3, 3], [null, 4]]);
  assert.deepEqual(P.diffStats(d), { added: 2, removed: 1 });
  assert.deepEqual(P.diffLines("", ""), []);
  assert.deepEqual(P.diffLines("", "x").map((l) => l.kind), ["add"]);
  assert.deepEqual(P.diffLines("x", "").map((l) => l.kind), ["del"]);
  assert.deepEqual(P.diffLines("a\r\nb", "a\nb").map((l) => l.kind), ["same", "same"], "CRLF با LF یکی است");
  assert.deepEqual(P.diffLines("  a  b", "a b").map((l) => l.kind), ["del", "add"]);
  const ws = P.diffLines("  a  b", "a b", { ignoreWhitespace: true });
  assert.deepEqual(ws.map((l) => l.kind), ["same"]);
  assert.equal(ws[0].text, "a b", "متن نسخهٔ تازه نشان داده می‌شود");
  // کوتاه‌ترین: یک خط اضافه در وسط فقط یک add است
  const big = Array.from({ length: 50 }, (_, i) => `خط ${i}`);
  const ins = [...big.slice(0, 25), "تازه", ...big.slice(25)];
  assert.deepEqual(P.diffStats(P.diffLines(big.join("\n"), ins.join("\n"))), { added: 1, removed: 0 });
});

test("diffHunks: جمع کردن خط‌های دور از تغییر با context", () => {
  const before = Array.from({ length: 20 }, (_, i) => `${i}`).join("\n");
  const after = before.replace("10", "ده");
  const hunks = P.diffHunks(P.diffLines(before, after), 2);
  assert.deepEqual(hunks.map((h) => [h.folded, h.lines.length]), [[true, 8], [false, 6], [true, 7]]);
  assert.deepEqual(P.diffHunks(P.diffLines(before, after), 0).map((h) => h.folded), [true, false, true]);
  assert.deepEqual(P.diffHunks(P.diffLines("a", "a")).map((h) => h.folded), [true], "بدون تغییر همه جمع می‌شود");
  assert.deepEqual(P.diffHunks([]), []);
});
