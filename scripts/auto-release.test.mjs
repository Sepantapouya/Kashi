import { test } from "node:test";
import assert from "node:assert/strict";
import { bump, compare, latest, mergeChangelog, plan, vsixDigest } from "./auto-release.mjs";

test("versions compare as numbers and ignore prereleases", () => {
  assert.ok(compare("0.10.0", "0.9.9") > 0);
  assert.equal(latest(["0.2.9", "0.2.10", "1.0.0-beta.1", ""]), "0.2.10");
  assert.equal(latest([]), null);
  assert.equal(bump("0.2.9"), "0.2.10");
});

test("plan: first release, raised version, patch, retry, nothing", () => {
  assert.deepEqual(plan({ repo: "0.1.0", changed: false }), { action: "publish", version: "0.1.0" });
  assert.deepEqual(plan({ repo: "0.2.0", published: "0.1.0", changed: false }), { action: "publish", version: "0.2.0" });
  assert.deepEqual(plan({ repo: "0.2.0", published: "0.2.3", tagged: "0.2.3", changed: true }), { action: "publish", version: "0.2.4" });
  assert.deepEqual(plan({ repo: "0.3.0", published: "0.2.3", tagged: "0.2.3", changed: true }), { action: "publish", version: "0.3.0" });
  assert.deepEqual(plan({ repo: "0.2.0", published: "0.1.0", tagged: "0.2.0", changed: false }), { action: "retry", version: "0.2.0" });
  // نسخه‌ای که انتشارش به‌خاطر خطای خود پکیج شکست خورده با کد اصلاح‌شده گیر نمی‌کند
  assert.deepEqual(plan({ repo: "0.2.0", published: "0.1.0", tagged: "0.2.0", changed: true }), { action: "publish", version: "0.2.1" });
  assert.deepEqual(plan({ repo: "0.2.0", published: "0.2.3", tagged: "0.2.3", changed: false }), { action: "none", version: "0.2.3" });
  assert.throws(() => plan({ repo: "0.2", changed: true }), /x\.y\.z/);
});

test("changelog keeps earlier automatic patches and the hand-written text", () => {
  const main = "## 0.2.0\n\n- Forms.\n\n## 0.1.0\n\n- First.\n";
  const tag = "## 0.2.1\n\n- fix: a\n\n## 0.2.0\n\n- Old text.\n\n## 0.1.0\n\n- First.\n";
  assert.equal(mergeChangelog(main, tag, "0.2.2", ["fix: b"]), "## 0.2.2\n\n- fix: b\n\n## 0.2.1\n\n- fix: a\n\n## 0.2.0\n\n- Forms.\n\n## 0.1.0\n\n- First.\n");
  assert.equal(mergeChangelog(main, "", "0.2.0", ["ignored"]), main);
});

test("changelog: «Unreleased» becomes the notes of the new version, once", () => {
  const repo = "## Unreleased\n\n- Fixed by hand.\n\n## 0.2.0\n\n- Old.\n";
  const first = mergeChangelog(repo, "## 0.2.0\n\n- Old.\n", "0.2.1", ["fix: commit subject"]);
  assert.equal(first, "## 0.2.1\n\n- Fixed by hand.\n\n## 0.2.0\n\n- Old.\n");
  // متن در مخزن مانده و پیش‌تر در 0.2.1 منتشر شده است
  const second = mergeChangelog(repo, first, "0.2.2", ["fix: next"]);
  assert.equal(second, "## 0.2.2\n\n- fix: next\n\n## 0.2.1\n\n- Fixed by hand.\n\n## 0.2.0\n\n- Old.\n");
});

test("vsix digest ignores version, manifest and changelog, but not content", () => {
  const vsix = (version, code, extra = {}) => vsixDigest({ "extension/package.json": Buffer.from(JSON.stringify({ name: "k", version })), "extension/src/a.js": Buffer.from(code), ...extra });
  assert.equal(vsix("0.1.0", "a"), vsix("0.1.1", "a", { "extension.vsixmanifest": Buffer.from("x"), "extension/changelog.md": Buffer.from("y") }));
  assert.notEqual(vsix("0.1.0", "a"), vsix("0.1.0", "b"));
  assert.notEqual(vsix("0.1.0", "a"), vsix("0.1.0", "a", { "extension/new.json": Buffer.from("") }));
});
