// اندازه‌های خاص کامپوننت‌ها فقط یک منبع دارند: component در src/tokens.js.
// CSS می‌نویسد var(--k-avatar-size, var(--k-avatar-size-md))، نه var(--k-avatar-size, 2.5rem)؛
// و هر ارجاع به یک گروه توکن (space، text، control…) باید واقعاً در tokens.css باشد (درس --k-space-1-5).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { component } from "../src/tokens.js";

const cssDir = new URL("../../css/src/", import.meta.url);
const files = [
  ...readdirSync(new URL("components/", cssDir)).filter((f) => f.endsWith(".css")).map((f) => ["components/" + f, new URL("components/" + f, cssDir)]),
  ["base.css", new URL("base.css", cssDir)],
];
const tokensCss = readFileSync(new URL("../dist/tokens.css", import.meta.url), "utf8");
const defined = new Set([...tokensCss.matchAll(/--k-([a-z0-9_-]+)\s*:/g)].map((m) => m[1]));
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");

test("no component falls back to a hand-written size", () => {
  const bad = [];
  for (const [name, url] of files) {
    strip(readFileSync(url, "utf8")).split("\n").forEach((line, i) => {
      for (const m of line.matchAll(/var\(--k-[a-z0-9_-]+,\s*(calc\(|-?[\d.]+(rem|px|dvh|vh|vw)\b)/g)) bad.push(`${name}:${i + 1}  ${m[0]}…`);
    });
  }
  assert.deepEqual(bad, [], "add the size to component in tokens.js and use var(--k-<name>-<step>):\n" + bad.join("\n"));
});

// a variable whose name starts with a token group must be a real token
const GROUPS = /^(space|radius|text|weight|leading|font|shadow|duration|ease|z|control|type|breakpoint|bg|border|ring|brand|firoozeh|lajvard|zafaran|anar|pesteh|shab|nemoodar)-/;
test("every token reference in CSS exists in tokens.css", () => {
  const bad = [];
  for (const [name, url] of files) {
    for (const [, n] of strip(readFileSync(url, "utf8")).matchAll(/var\(--k-([a-z0-9_-]+)/g)) {
      const isToken = GROUPS.test(n) || /-default$/.test(n);
      if (isToken && !defined.has(n)) bad.push(`${name}: --k-${n}`);
    }
  }
  assert.deepEqual([...new Set(bad)], [], "not a token:\n" + bad.join("\n"));
});

test("every component token is emitted and used", () => {
  const css = files.map(([, url]) => readFileSync(url, "utf8")).join("\n");
  for (const [c, props] of Object.entries(component)) {
    for (const [prop, v] of Object.entries(props)) {
      for (const step of typeof v === "object" ? Object.keys(v) : ["default"]) {
        const n = `${c}-${prop}-${step}`;
        assert.ok(defined.has(n), `--k-${n} is not in tokens.css`);
        assert.ok(css.includes(`var(--k-${c}-${prop}, var(--k-${n}))`), `--k-${n} is not read as the default of --k-${c}-${prop}`);
      }
    }
  }
});
