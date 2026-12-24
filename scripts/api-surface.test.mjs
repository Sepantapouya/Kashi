// تست نگهبان API عمومی (api-surface.mjs) و کانال انتشار (release-channel.mjs)
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { compare, pickBaseline, pendingMajors, ltsMajor, cssSurface, tokensSurface, elementsSurface, typesSurface, manifestSurface } from "./api-surface.mjs";
import { channel } from "./release-channel.mjs";

const tmp = () => mkdtempSync(join(tmpdir(), "kashi-api-test-"));
const put = (dir, file, text) => { mkdirSync(join(dir, file, ".."), { recursive: true }); writeFileSync(join(dir, file), text); };
const opts = (o = {}) => ({ baseVersion: "2.5.0", version: "2.6.0", majors: new Set(), lts: null, ...o });

test("pickBaseline: newest stable release of the same major, never a newer or prerelease one", () => {
  const v = ["1.0.0", "1.4.2", "2.0.0", "2.3.1", "2.4.0-next.1", "3.0.0"];
  assert.equal(pickBaseline(v, "2.4.0"), "2.3.1");
  assert.equal(pickBaseline(v, "2.3.1"), "2.3.1");
  assert.equal(pickBaseline(v, "1.5.0"), "1.4.2"); // LTS branch compares with its own line, not with 3.x
  assert.equal(pickBaseline(v, "4.0.0"), "3.0.0"); // version PR of a new major: compare with the previous one
  assert.equal(pickBaseline([], "1.0.0"), null);
});

test("ltsMajor", () => {
  assert.equal(ltsMajor("release/v2"), 2);
  assert.equal(ltsMajor("release/v12"), 12);
  assert.equal(ltsMajor("main"), null);
  assert.equal(ltsMajor("release/v2-x"), null);
});

test("pendingMajors reads changeset frontmatter, quoted or not", () => {
  const d = tmp();
  put(d, ".changeset/a.md", '---\n"@kashi-ui/react": major\n"@kashi-ui/css": patch\n---\n\nx\n');
  put(d, ".changeset/b.md", "---\n'@kashi-ui/tokens': minor\n---\n\ny\n");
  put(d, ".changeset/README.md", '---\n"@kashi-ui/vue": major\n---\n');
  assert.deepEqual([...pendingMajors(d)], ["@kashi-ui/react"]);
});

test("compare: removal needs a major changeset AND an earlier deprecation", () => {
  const before = new Map([["export .:Old", { deprecated: true }], ["export .:Kept", { deprecated: false }], ["class .k-x", { deprecated: false }]]);
  const after = new Map([["export .:Kept", { deprecated: false }]]);
  // نه changeset major، نه منسوخ
  let p = compare("@kashi-ui/react", before, after, opts());
  assert.equal(p.length, 2);
  assert.match(p[0], /removed export \.:Old .*no "major" changeset/);
  assert.doesNotMatch(p[0], /not marked @deprecated/);
  assert.match(p[1], /removed class \.k-x .*no "major" changeset.*not marked @deprecated in 2\.5\.0/);
  // با changeset major: فقط چیزی که منسوخ نبوده
  p = compare("@kashi-ui/react", before, after, opts({ majors: new Set(["@kashi-ui/react"]) }));
  assert.deepEqual(p.length, 1);
  assert.match(p[0], /class \.k-x/);
  // changeset major برای پکیج دیگر کافی نیست
  p = compare("@kashi-ui/react", before, after, opts({ majors: new Set(["@kashi-ui/css"]) }));
  assert.equal(p.length, 2);
  // PR نسخه که خودش major را بالا برده
  p = compare("@kashi-ui/react", before, after, opts({ version: "3.0.0" }));
  assert.equal(p.length, 1);
});

test("compare: optional prop turned required is breaking; additions are free", () => {
  const before = new Map([["prop .:P.a", { optional: true, deprecated: false }]]);
  const after = new Map([["prop .:P.a", { optional: false, deprecated: false }], ["prop .:P.b", { optional: false, deprecated: false }]]);
  const p = compare("@kashi-ui/react", before, after, opts());
  assert.equal(p.length, 1);
  assert.match(p[0], /prop \.:P\.a became required/);
});

test("compare: nothing breaking on a long-term support branch, not even a deprecated name", () => {
  const before = new Map([["export .:Old", { deprecated: true }]]);
  const p = compare("@kashi-ui/react", before, new Map(), opts({ lts: 2, majors: new Set(["@kashi-ui/react"]) }));
  assert.equal(p.length, 1);
  assert.match(p[0], /release\/v2 is a long-term support branch/);
});

test("cssSurface: k- classes and --k- variables, deprecated by a @deprecated comment", () => {
  const d = tmp();
  put(d, "dist/a.css", `/* @deprecated .k-old و --k-old-gap: از .k-new استفاده کنید؛ در ۳.۰ حذف می‌شود */
.k-old, .k-new:hover > .k-new__icon { --k-old-gap: 1px; --k-new-gap: 2px; --_private: 0; color: var(--k-text); }
/* .k-commented { } */ .k-x { background: url("data:.k-not-a-class"); content: ".k-nope"; }`);
  const s = cssSurface(d);
  assert.deepEqual([...s.keys()].sort(), ["class .k-new", "class .k-new__icon", "class .k-old", "class .k-x", "var --k-new-gap", "var --k-old-gap"]);
  assert.equal(s.get("class .k-old").deprecated, true);
  assert.equal(s.get("var --k-old-gap").deprecated, true);
  assert.equal(s.get("class .k-new").deprecated, false);
});

test("tokensSurface: token names from tokens.json and DTCG, $deprecated honoured (also inherited)", () => {
  const d = tmp();
  put(d, "dist/tokens.json", JSON.stringify({ color: { brand: "#000", old: "#111" } }));
  put(d, "dist/dtcg/kashi.tokens.json", JSON.stringify({ color: { $type: "color", brand: { $value: "#000" }, old: { $value: "#111", $deprecated: "use brand" } }, legacy: { $deprecated: true, a: { $value: "1px" } } }));
  const s = tokensSurface(d);
  assert.deepEqual([...s.keys()].sort(), ["token dtcg/kashi.tokens.json:color.brand", "token dtcg/kashi.tokens.json:color.old", "token dtcg/kashi.tokens.json:legacy.a", "token tokens.json:color.brand", "token tokens.json:color.old"]);
  assert.equal(s.get("token dtcg/kashi.tokens.json:color.old").deprecated, true);
  assert.equal(s.get("token dtcg/kashi.tokens.json:legacy.a").deprecated, true);
  assert.equal(s.get("token tokens.json:color.old").deprecated, true);
  assert.equal(s.get("token tokens.json:color.brand").deprecated, false);
});

test("elementsSurface: tags, attributes, properties and events from the manifest", () => {
  const d = tmp();
  put(d, "dist/manifest.json", JSON.stringify({ elements: [
    { tag: "kashi-a", attributes: ["label", "old"], properties: ["value"], model: { prop: "value", events: ["kashi-change"] }, deprecatedAttributes: ["old"] },
    { tag: "kashi-gone", attributes: ["x"], properties: [], model: null, deprecated: "use kashi-a" },
  ] }));
  const s = elementsSurface(d);
  assert.ok(s.has("tag <kashi-a>") && s.has("attribute <kashi-a label>") && s.has("property <kashi-a>.value") && s.has("event <kashi-a> kashi-change"));
  assert.equal(s.get("attribute <kashi-a old>").deprecated, true);
  assert.equal(s.get("attribute <kashi-a label>").deprecated, false);
  assert.equal(s.get("attribute <kashi-gone x>").deprecated, true);
});

test("typesSurface: exports and own props with optionality and @deprecated", () => {
  const d = tmp();
  put(d, "dist/index.d.ts", `export { Button } from "./Button.js";\nexport type { ButtonProps } from "./Button.js";\n/** @deprecated use Button */\nexport declare const OldButton: () => null;\n`);
  put(d, "dist/Button.d.ts", `interface Base { id?: string }\nexport interface ButtonProps extends Base {\n  variant: "a" | "b";\n  /** @deprecated use variant */\n  kind?: string;\n}\nexport declare function Button(p: ButtonProps): null;\n`);
  const s = typesSurface(d, { types: "./dist/index.d.ts" });
  assert.deepEqual([...s.keys()].sort(), ["export .:Button", "export .:ButtonProps", "export .:OldButton", "prop .:ButtonProps.id", "prop .:ButtonProps.kind", "prop .:ButtonProps.variant"]);
  assert.equal(s.get("export .:OldButton").deprecated, true);
  assert.equal(s.get("prop .:ButtonProps.kind").deprecated, true);
  assert.equal(s.get("prop .:ButtonProps.variant").optional, false);
  assert.equal(s.get("prop .:ButtonProps.id").optional, true);
});

test("typesSurface: private and protected class members are not API, public ones still are", () => {
  const d = tmp();
  put(d, "dist/index.d.ts", `export declare class KashiToc {\n  private offset;\n  protected separator: string;\n  items: string[];\n  /** @deprecated use items */\n  get list(): string[];\n}\n`);
  const s = typesSurface(d, { types: "./dist/index.d.ts" });
  assert.deepEqual([...s.keys()].sort(), ["export .:KashiToc", "prop .:KashiToc.items", "prop .:KashiToc.list"]);
  assert.equal(s.get("prop .:KashiToc.list").deprecated, true);
});

test("manifestSurface: export subpaths and bin names", () => {
  const s = manifestSurface({ name: "@kashi-ui/codemod", exports: { ".": "./a.js", "./x": "./x.js" }, bin: { "kashi-codemod": "./cli.mjs" } });
  assert.deepEqual([...s.keys()], ["exports .", "exports ./x", "bin kashi-codemod"]);
});

test("release channel: main → latest, release/vN → vN-lts, with guards", () => {
  const versions = { "@kashi-ui/react": "2.4.1", "@kashi-ui/css": "2.4.1" };
  assert.deepEqual(channel({ branch: "main", baseBranch: "main", versions, majors: new Set() }), { tag: "latest", problems: [] });
  assert.deepEqual(channel({ branch: "release/v2", baseBranch: "release/v2", versions, majors: new Set() }), { tag: "v2-lts", problems: [] });
  // شاخهٔ LTS که baseBranch را عوض نکرده
  assert.match(channel({ branch: "release/v2", baseBranch: "main", versions, majors: new Set() }).problems[0], /baseBranch "main"/);
  // شاخهٔ LTS با نسخهٔ اصلی دیگر یا changeset major
  assert.match(channel({ branch: "release/v1", baseBranch: "release/v1", versions, majors: new Set() }).problems[0], /react is 2\.4\.1 on release\/v1/);
  assert.match(channel({ branch: "release/v2", baseBranch: "release/v2", versions, majors: new Set(["@kashi-ui/css"]) }).problems[0], /"major" change for @kashi-ui\/css/);
  // شاخهٔ دیگر هرگز منتشر نمی‌کند
  const other = channel({ branch: "feat/x", baseBranch: "main", versions, majors: new Set() });
  assert.equal(other.tag, null);
  assert.equal(other.problems.length, 1);
});
