// تست SBOM (scripts/sbom.mjs): شناسه‌ها، زنجیرهٔ وابستگی از package-lock، schema و بررسی کامل بودن
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { purl, sriToHash, closure, build, validate, verify, publishedPackages } from "./sbom.mjs";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "..");
const lock = JSON.parse(readFileSync(join(ROOT, "package-lock.json"), "utf8"));
const clone = (x) => JSON.parse(JSON.stringify(x));

test("purl follows the package-url spec for scoped and plain npm names", () => {
  assert.equal(purl("@kashi-ui/react", "2.4.0"), "pkg:npm/%40kashi-ui/react@2.4.0");
  assert.equal(purl("express", "5.1.0"), "pkg:npm/express@5.1.0");
  assert.equal(purl("x", "1.0.0-beta.1+b"), "pkg:npm/x@1.0.0-beta.1%2Bb");
});

test("sriToHash turns the lockfile integrity into a hex digest", () => {
  const h = sriToHash("sha512-" + Buffer.from("abc").toString("base64"));
  assert.deepEqual(h, { alg: "sha512", hex: "616263" });
  assert.equal(sriToHash(undefined), null);
  assert.equal(sriToHash("md5-xx"), null);
});

const fakeLock = {
  packages: {
    "": { name: "root" },
    "packages/a": { name: "@x/a", version: "1.0.0", dependencies: { "@x/b": "^1", lib: "^1" }, optionalDependencies: { gone: "^1", fsev: "^1" }, peerDependencies: { react: ">=18" } },
    "packages/b": { name: "@x/b", version: "1.0.0" },
    "node_modules/@x/b": { resolved: "packages/b", link: true },
    "node_modules/lib": { version: "1.2.0", dependencies: { deep: "^2" }, peerDependencies: { peer: "^1", maybe: "^1" }, peerDependenciesMeta: { maybe: { optional: true } } },
    "node_modules/lib/node_modules/deep": { version: "2.0.0" },
    "node_modules/deep": { version: "1.0.0" },
    "node_modules/peer": { version: "1.0.0" },
    "node_modules/fsev": { version: "2.0.0", optional: true },
    "node_modules/react": { version: "18.3.1", dev: true },
    "node_modules/typescript": { version: "5.9.3", dev: true },
  },
};

test("closure: runtime deps only, nested copies win, workspace links followed, own peers left to the user", () => {
  const { nodes, edges, peers } = closure(fakeLock, "packages/a");
  assert.deepEqual([...nodes.keys()].sort(), ["node_modules/fsev", "node_modules/lib", "node_modules/lib/node_modules/deep", "node_modules/peer", "packages/a", "packages/b"]);
  assert.equal(nodes.get("node_modules/fsev").optional, true);
  assert.equal(nodes.get("node_modules/lib").optional, false);
  assert.deepEqual([...edges.get("node_modules/lib")].sort(), ["node_modules/lib/node_modules/deep", "node_modules/peer"]);
  assert.deepEqual(peers, { react: ">=18" });
});

test("closure: a required dependency missing from the lockfile is an error, an optional one is skipped", () => {
  const l = clone(fakeLock);
  delete l.packages["node_modules/peer"];
  assert.throws(() => closure(l, "packages/a"), /node_modules\/lib → peer/);
});

for (const { dir, pkg } of publishedPackages(ROOT)) {
  test(`${pkg.name}: SBOM valid (CycloneDX 1.6, SPDX 2.3) and complete against node_modules`, () => {
    const docs = build(ROOT, lock, dir, { created: "2026-01-01T00:00:00Z" });
    assert.deepEqual(verify(ROOT, dir, docs), []);
    // تکرارپذیر: دو بار ساختن یک نتیجه
    assert.deepEqual(build(ROOT, lock, dir, { created: "2026-01-01T00:00:00Z" }), docs);
  });
}

test("verify: a dependency left out of the SBOM is caught, with its name", () => {
  const docs = build(ROOT, lock, "packages/mcp", { created: "2026-01-01T00:00:00Z" });
  const sdk = docs.cyclonedx.components.find((c) => c.name === "sdk");
  docs.cyclonedx.components = docs.cyclonedx.components.filter((c) => c !== sdk);
  const problems = verify(ROOT, "packages/mcp", docs);
  assert.ok(problems.some((p) => p.includes(`@modelcontextprotocol/sdk@${sdk.version} is installed for @kashi-ui/mcp but missing`)), problems.join("\n"));
});

test("verify: a dev-only package slipped into the SBOM is caught", () => {
  const docs = build(ROOT, lock, "packages/react", { created: "2026-01-01T00:00:00Z" });
  docs.cyclonedx.components.push({ type: "library", "bom-ref": "pkg:npm/typescript@5.9.3", name: "typescript", version: "5.9.3", purl: "pkg:npm/typescript@5.9.3" });
  const problems = verify(ROOT, "packages/react", docs);
  assert.ok(problems.some((p) => p.includes("lists typescript@5.9.3, which @kashi-ui/react does not install")), problems.join("\n"));
});

test("validate: schema errors are reported", () => {
  const docs = build(ROOT, lock, "packages/react", { created: "2026-01-01T00:00:00Z" });
  const bad = clone(docs.cyclonedx);
  bad.components[0].scope = "sometimes";
  assert.ok(validate("cyclonedx", bad).length > 0);
  const badSpdx = clone(docs.spdx);
  delete badSpdx.packages[1].downloadLocation; // اجباری در schema
  assert.ok(validate("spdx", badSpdx).some((e) => e.includes("downloadLocation")));
  const noNs = clone(docs.spdx);
  delete noNs.documentNamespace; // اجباری در مشخصات، نه در schema
  assert.ok(validate("spdx", noNs).some((e) => e.includes("documentNamespace")));
});
