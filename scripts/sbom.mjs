#!/usr/bin/env node
// فهرست وابستگی‌ها (SBOM) برای هر پکیج منتشرشدهٔ ‎@kashi-ui/*‎، در دو قالب استاندارد:
//   sbom.cdx.json   CycloneDX 1.6 (JSON)
//   sbom.spdx.json  SPDX 2.3 (JSON)
//
// فقط وابستگی‌هایی که با نصب همان پکیج به پروژهٔ کاربر می‌رسند: dependencies و optionalDependencies خود پکیج و
// زنجیرهٔ کامل آن‌ها (به‌علاوهٔ peerهای اجباری وابستگی‌های بیرونی، که npm خودش نصب می‌کند)، با همان نسخه‌هایی که
// package-lock.json قفل کرده و CI با آن‌ها ساخته و تست کرده است. devDependencies و ابزارهای monorepo نمی‌آیند؛
// peerDependencies خود پکیج (مثل react یا ‎@kashi-ui/css‎ برای ‎@kashi-ui/react‎) را پروژهٔ کاربر می‌دهد و در SBOM
// پروژهٔ خودش می‌آید، نه اینجا (در metadata به‌شکل ویژگی cdx:npm:peerDependency ثبت می‌شوند).
//
// چرا خودمان از package-lock می‌سازیم و نه ‎`npm sbom`‎: ‏npm sbom در این monorepo با ‎-w‎ ریشهٔ فهرست را خود monorepo
// (‏`kashi`) می‌گذارد، بدون نسخهٔ ریشه شکست می‌خورد (EINVALIDPURLTYPE) و حتی با نسخه، peerها و پکیج‌های نامربوط
// (‏`@kashi-ui/font` برای css) را می‌آورد و بخشی از وابستگی‌های ‎@kashi-ui/mcp‎ (مثل express) را جا می‌اندازد.
// این اسکریپت همان کار را با قانون روشن انجام می‌دهد و خروجی را با schema رسمی CycloneDX و SPDX می‌سنجد و
// با روش دومی (پیمایش واقعی node_modules مثل خود Node) مقایسه می‌کند تا وابستگی‌ای جا نیفتد.
//
//   node scripts/sbom.mjs generate [--out <dir>]   ساختن SBOM هر پکیج (پیش‌فرض: کنار package.json، برای npm publish)
//   node scripts/sbom.mjs check                    ساختن در پوشهٔ موقت + اعتبارسنجی schema + مقایسه با node_modules
//   node scripts/sbom.mjs attach                   پیوست SBOMهای ساخته‌شده به GitHub Release همان نسخه (GITHUB_TOKEN)
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdtempSync, rmSync, realpathSync, statSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const ROOT = resolve(dirname(new URL(import.meta.url).pathname), "..");
const REPO = process.env.GITHUB_REPOSITORY || "Sepantapouya/Kashi";
const require = createRequire(import.meta.url);
export const FILES = { cyclonedx: "sbom.cdx.json", spdx: "sbom.spdx.json" };

const readJson = (f) => JSON.parse(readFileSync(f, "utf8"));

// ------------------------------------------------------------ packages
/**
 * پکیج‌های گروه fixed (همهٔ ‎@kashi-ui/*‎ که با یک نسخه منتشر می‌شوند و Release «Kashi X.Y.Z» دارند).
 * ‎@kashi-ui/font‎ شمارهٔ نسخهٔ جدا و هیچ وابستگی‌ای ندارد و فعلاً بیرون است.
 */
export function publishedPackages(root = ROOT) {
  const fixed = new Set(readJson(join(root, ".changeset/config.json")).fixed.flat());
  return readdirSync(join(root, "packages"))
    .filter((d) => existsSync(join(root, "packages", d, "package.json")))
    .map((d) => ({ dir: `packages/${d}`, pkg: readJson(join(root, "packages", d, "package.json")) }))
    .filter(({ pkg }) => fixed.has(pkg.name) && !pkg.private);
}

// ------------------------------------------------------------ identifiers
/** purl طبق package-url: ‏pkg:npm/%40scope/name@version */
export function purl(name, version) {
  const [scope, base] = name.startsWith("@") ? name.split("/") : [null, name];
  return `pkg:npm/${scope ? encodeURIComponent(scope) + "/" : ""}${encodeURIComponent(base)}@${encodeURIComponent(version)}`;
}

/** integrity نوع SRI در lockfile ‏(sha512-base64) ← { alg, hex } */
export function sriToHash(integrity) {
  if (!integrity) return null;
  const first = integrity.split(/\s+/)[0];
  const m = /^(sha512|sha384|sha256|sha1)-(.+)$/.exec(first);
  if (!m) return null;
  return { alg: m[1], hex: Buffer.from(m[2], "base64").toString("hex") };
}
const CDX_ALG = { sha512: "SHA-512", sha384: "SHA-384", sha256: "SHA-256", sha1: "SHA-1" };
const SPDX_ALG = { sha512: "SHA512", sha384: "SHA384", sha256: "SHA256", sha1: "SHA1" };

/** شناسهٔ یکتا و تکرارپذیر (UUID نسخهٔ ۵ مانند) تا SBOM یک نسخه همیشه همان باشد */
function stableUuid(text) {
  const h = createHash("sha1").update(text).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h[16], 16) & 3) | 8).toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function validSpdxExpression(expr) {
  if (!expr || typeof expr !== "string") return false;
  try { require("spdx-expression-parse")(expr); return true; } catch { return false; }
}

// ------------------------------------------------------------ dependency closure (lockfile)
/** مثل Node: از جای وابسته رو به بالا در node_modules می‌گردد */
function locate(lock, from, name) {
  let base = from;
  for (;;) {
    const key = base ? `${base}/node_modules/${name}` : `node_modules/${name}`;
    if (lock.packages[key]) return key;
    if (!base) return null;
    const i = base.lastIndexOf("/node_modules/");
    base = i >= 0 ? base.slice(0, i) : "";
  }
}

/**
 * زنجیرهٔ کامل وابستگی‌های زمان اجرای یک پکیج workspace، از روی package-lock.json.
 * @returns {{ nodes: Map<string, object>, edges: Map<string, Set<string>>, peers: object }}
 *   کلید هر node مسیرش در lockfile است (مثل node_modules/express)؛ workspaceها با مسیر packages/<dir>
 */
export function closure(lock, dir) {
  const rootEntry = lock.packages[dir];
  if (!rootEntry) throw new Error(`${dir} is not in package-lock.json; run npm install`);
  const nodes = new Map([[dir, { ...rootEntry, location: dir, optional: false }]]);
  const edges = new Map();
  const missing = [];
  const queue = [dir];
  while (queue.length) {
    const at = queue.shift();
    const entry = lock.packages[at];
    const isTop = at === dir;
    const wanted = [
      ...Object.keys(entry.dependencies || {}).map((n) => [n, false]),
      ...Object.keys(entry.optionalDependencies || {}).map((n) => [n, true]),
      // peerهای اجباری وابستگی‌های بیرونی را npm ‏۷ به بعد خودش نصب می‌کند؛ peerهای خود پکیج را پروژهٔ کاربر می‌دهد
      ...(isTop ? [] : Object.keys(entry.peerDependencies || {}).filter((n) => !entry.peerDependenciesMeta?.[n]?.optional).map((n) => [n, false])),
    ];
    const out = new Set();
    for (const [name, optional] of wanted) {
      let key = locate(lock, at, name);
      if (!key) {
        if (!optional) missing.push(`${at} → ${name}`);
        continue;
      }
      const e = lock.packages[key];
      if (e.link) key = e.resolved; // workspace (‏@kashi-ui/*) ← packages/<dir>
      if (!lock.packages[key]) { missing.push(`${at} → ${name} (${key})`); continue; }
      out.add(key);
      const isOptional = optional || Boolean(nodes.get(at)?.optional);
      if (!nodes.has(key)) {
        nodes.set(key, { ...lock.packages[key], location: key, optional: isOptional });
        queue.push(key);
      } else if (!isOptional) nodes.get(key).optional = false;
    }
    edges.set(at, out);
  }
  if (missing.length) throw new Error(`${dir}: dependencies missing from package-lock.json:\n  ${missing.join("\n  ")}`);
  return { nodes, edges, peers: rootEntry.peerDependencies || {} };
}

/** نام و نسخهٔ هر node (workspaceها name و version را از package.json خودشان دارند) */
function identify(root, key, entry) {
  if (key.startsWith("packages/")) {
    const pkg = readJson(join(root, key, "package.json"));
    return { name: pkg.name, version: pkg.version, license: pkg.license, workspace: true };
  }
  const name = entry.name || key.slice(key.lastIndexOf("node_modules/") + 13);
  return { name, version: entry.version, license: entry.license, workspace: false };
}

// ------------------------------------------------------------ documents
function sourceDate(root) {
  // زمان commit به‌جای «اکنون» تا SBOM داخل پکیج npm و پیوست Release بایت‌به‌بایت یکی باشند
  if (process.env.SOURCE_DATE_EPOCH) return new Date(Number(process.env.SOURCE_DATE_EPOCH) * 1000).toISOString().replace(/\.\d+Z$/, "Z");
  try { return new Date(execFileSync("git", ["log", "-1", "--format=%cI"], { cwd: root, encoding: "utf8" }).trim()).toISOString().replace(/\.\d+Z$/, "Z"); } catch { return new Date(0).toISOString().replace(/\.\d+Z$/, "Z"); }
}

export function build(root, lock, dir, { created = sourceDate(root) } = {}) {
  const pkg = readJson(join(root, dir, "package.json"));
  const { nodes, edges, peers } = closure(lock, dir);
  const ids = new Map(); // lockfile key → { name, version, ref, ... }
  for (const [key, entry] of nodes) {
    const id = identify(root, key, entry);
    ids.set(key, { ...id, ref: purl(id.name, id.version), entry });
  }
  const top = ids.get(dir);
  // npm may install the same name@version at two places (nested copies); a BOM lists it once and merges its edges
  const byRef = new Map(); // ref → { id, key, optional, dependsOn:Set<ref> }
  for (const [key, id] of ids) {
    const cur = byRef.get(id.ref) || { id, key, optional: true, dependsOn: new Set() };
    cur.optional &&= nodes.get(key).optional;
    for (const k of edges.get(key) || []) cur.dependsOn.add(ids.get(k).ref);
    byRef.set(id.ref, cur);
  }
  const deps = [...byRef.values()].filter((x) => x.id.ref !== top.ref).sort((a, b) => a.id.ref.localeCompare(b.id.ref));
  const vcs = `https://github.com/${REPO}`;
  const toolVersion = readJson(join(root, "packages/react/package.json")).version;

  // ---------------- CycloneDX 1.6
  const licenseOf = (l) => (validSpdxExpression(l) ? [{ expression: l }] : l ? [{ license: { name: String(l) } }] : undefined);
  const cdxComponent = (id, key) => {
    const hash = sriToHash(id.entry.integrity);
    const c = {
      type: "library",
      "bom-ref": id.ref,
      ...(id.name.startsWith("@") ? { group: id.name.split("/")[0] } : {}),
      name: id.name.startsWith("@") ? id.name.split("/")[1] : id.name,
      version: id.version,
      scope: byRef.get(id.ref).optional ? "optional" : "required",
      ...(hash ? { hashes: [{ alg: CDX_ALG[hash.alg], content: hash.hex }] } : {}),
      ...(licenseOf(id.license) ? { licenses: licenseOf(id.license) } : {}),
      purl: id.ref,
    };
    const refs = [];
    if (id.entry.resolved?.startsWith("http")) refs.push({ type: "distribution", url: id.entry.resolved });
    if (id.workspace) refs.push({ type: "vcs", url: `${vcs}/tree/main/${key}` });
    if (refs.length) c.externalReferences = refs;
    return c;
  };
  const cdx = {
    $schema: "http://cyclonedx.org/schema/bom-1.6.schema.json",
    bomFormat: "CycloneDX",
    specVersion: "1.6",
    serialNumber: `urn:uuid:${stableUuid(`cyclonedx ${top.ref}`)}`,
    version: 1,
    metadata: {
      timestamp: created,
      lifecycles: [{ phase: "build" }],
      tools: { components: [{ type: "application", name: "kashi-sbom", version: toolVersion, externalReferences: [{ type: "vcs", url: `${vcs}/blob/main/scripts/sbom.mjs` }] }] },
      component: {
        ...cdxComponent(top, dir),
        description: pkg.description,
        externalReferences: [{ type: "vcs", url: `${vcs}/tree/main/${dir}` }, { type: "website", url: pkg.homepage || "https://kashi.sepantapouya.com" }],
      },
      ...(Object.keys(peers).length ? { properties: Object.entries(peers).map(([n, r]) => ({ name: "cdx:npm:peerDependency", value: `${n}@${r}` })) } : {}),
    },
    components: deps.map((x) => cdxComponent(x.id, x.key)),
    dependencies: [...byRef.values()].map((x) => ({ ref: x.id.ref, dependsOn: [...x.dependsOn].sort() })).sort((a, b) => a.ref.localeCompare(b.ref)),
  };
  delete cdx.metadata.component.scope;

  // ---------------- SPDX 2.3
  const spdxId = (id) => `SPDXRef-Package-${id.name.replace(/[^A-Za-z0-9.-]/g, "-")}-${id.version.replace(/[^A-Za-z0-9.-]/g, "-")}`;
  const spdxPackage = (id) => {
    const hash = sriToHash(id.entry.integrity);
    return {
      SPDXID: spdxId(id),
      name: id.name,
      versionInfo: id.version,
      downloadLocation: id.entry.resolved?.startsWith("http") ? id.entry.resolved : id.workspace ? `git+${vcs}.git` : "NOASSERTION",
      filesAnalyzed: false,
      licenseConcluded: "NOASSERTION",
      licenseDeclared: validSpdxExpression(id.license) ? id.license : "NOASSERTION",
      copyrightText: "NOASSERTION",
      ...(hash ? { checksums: [{ algorithm: SPDX_ALG[hash.alg], checksumValue: hash.hex }] } : {}),
      externalRefs: [{ referenceCategory: "PACKAGE-MANAGER", referenceType: "purl", referenceLocator: id.ref }],
      ...(id === top ? { primaryPackagePurpose: "LIBRARY", supplier: "Organization: Kashi (https://kashi.sepantapouya.com)" } : {}),
    };
  };
  const spdx = {
    spdxVersion: "SPDX-2.3",
    dataLicense: "CC0-1.0",
    SPDXID: "SPDXRef-DOCUMENT",
    name: `${pkg.name}@${pkg.version}`,
    documentNamespace: `https://github.com/${REPO}/sbom/${encodeURIComponent(pkg.name)}/${pkg.version}/${stableUuid(`spdx ${top.ref}`)}`,
    creationInfo: { created, creators: [`Tool: kashi-sbom-${toolVersion}`, "Organization: Kashi"] },
    documentDescribes: [spdxId(top)],
    packages: [spdxPackage(top), ...deps.map((x) => spdxPackage(x.id))],
    relationships: [
      { spdxElementId: "SPDXRef-DOCUMENT", relationshipType: "DESCRIBES", relatedSpdxElement: spdxId(top) },
      ...[...byRef.values()].flatMap((x) =>
        [...x.dependsOn].map((ref) => ({ spdxElementId: spdxId(x.id), relationshipType: "DEPENDS_ON", relatedSpdxElement: spdxId(byRef.get(ref).id) })),
      ).sort((a, b) => (a.spdxElementId + a.relatedSpdxElement).localeCompare(b.spdxElementId + b.relatedSpdxElement)),
    ],
  };
  return { cyclonedx: cdx, spdx, count: deps.length };
}

// ------------------------------------------------------------ validation
let validators;
function loadValidators() {
  if (validators) return validators;
  const Ajv = require("ajv").default;
  const addFormats = require("ajv-formats").default;
  const schema = (f) => readJson(join(ROOT, "scripts/sbom/schema", f));
  const ajv = new Ajv({ strict: false, allErrors: true, validateFormats: true });
  addFormats(ajv);
  // قالب‌هایی که schemaی CycloneDX به کار می‌برد و ajv-formats ندارد (همان کاری که ‎@cyclonedx/cyclonedx-library‎ می‌کند)
  ajv.addFormat("idn-email", /^\S+@\S+$/);
  ajv.addFormat("iri-reference", /^\S*$/);
  ajv.addSchema(schema("spdx.schema.json"), "spdx.schema.json");
  ajv.addSchema(schema("jsf-0.82.schema.json"), "jsf-0.82.schema.json");
  validators = { cyclonedx: ajv.compile(schema("bom-1.6.schema.json")), spdx: ajv.compile(schema("spdx-2.3.schema.json")) };
  return validators;
}

/** @returns {string[]} خطاهای schema */
export function validate(format, doc) {
  const v = loadValidators()[format];
  const extra = [];
  // schemaی JSON رسمی SPDX 2.3 از متن مشخصات سست‌تر است؛ این‌ها را مشخصات (بخش ۶ و ۷) اجباری می‌داند
  if (format === "spdx") {
    if (!/^https?:\/\/\S+$/.test(doc.documentNamespace || "")) extra.push("/documentNamespace must be a unique absolute URI (SPDX 2.3 §6.5)");
    for (const p of doc.packages || []) {
      if (!p.versionInfo) extra.push(`/packages ${p.name}: versionInfo missing`);
      if (!p.externalRefs?.some((r) => r.referenceType === "purl")) extra.push(`/packages ${p.name}: purl missing`);
    }
    if (!doc.relationships?.some((r) => r.relationshipType === "DESCRIBES")) extra.push("/relationships: no DESCRIBES relationship");
  }
  if (v(doc)) return extra;
  return [...extra, ...v.errors.slice(0, 10).map((e) => `${e.instancePath || "/"} ${e.message}${e.params?.allowedValues ? ` (${e.params.allowedValues.slice(0, 5).join(", ")}…)` : ""}`)];
}

/**
 * بررسی مستقل کامل بودن: پیمایش واقعی node_modules روی دیسک (الگوریتم یافتن پکیج خود Node) از پوشهٔ پکیج،
 * با همان قانون (dependencies + optionalDependencies، و peerهای اجباری وابستگی‌های بیرونی).
 * @returns {Set<string>} مجموعهٔ name@version
 */
export function resolveOnDisk(root, dir) {
  const seen = new Map(); // realpath → name@version
  const queue = [{ path: realpathSync(join(root, dir)), top: true }];
  const out = new Set();
  while (queue.length) {
    const { path, top } = queue.shift();
    const pkg = readJson(join(path, "package.json"));
    const wanted = [
      ...Object.keys(pkg.dependencies || {}).map((n) => [n, false]),
      ...Object.keys(pkg.optionalDependencies || {}).map((n) => [n, true]),
      ...(top ? [] : Object.keys(pkg.peerDependencies || {}).filter((n) => !pkg.peerDependenciesMeta?.[n]?.optional).map((n) => [n, false])),
    ];
    for (const [name, optional] of wanted) {
      let found = null;
      for (let d = path; ; d = dirname(d)) {
        const p = join(d, "node_modules", name);
        if (existsSync(join(p, "package.json"))) { found = realpathSync(p); break; }
        if (d === dirname(d)) break;
      }
      if (!found) {
        if (!optional) throw new Error(`${dir}: ${name} (needed by ${relative(root, path) || dir}) is not installed; run npm ci`);
        continue;
      }
      if (seen.has(found)) continue;
      const dep = readJson(join(found, "package.json"));
      seen.set(found, `${dep.name}@${dep.version}`);
      out.add(`${dep.name}@${dep.version}`);
      queue.push({ path: found, top: false });
    }
  }
  return out;
}

/** همهٔ بررسی‌های یک SBOM؛ خالی یعنی سالم */
export function verify(root, dir, docs) {
  const problems = [];
  for (const format of ["cyclonedx", "spdx"]) for (const e of validate(format, docs[format])) problems.push(`${dir} ${FILES[format]}: schema: ${e}`);
  const pkg = readJson(join(root, dir, "package.json"));
  const fromBom = new Set(docs.cyclonedx.components.map((c) => `${c.group ? c.group + "/" : ""}${c.name}@${c.version}`));
  const fromSpdx = new Set(docs.spdx.packages.slice(1).map((p) => `${p.name}@${p.versionInfo}`));
  const onDisk = resolveOnDisk(root, dir);
  for (const x of onDisk) if (!fromBom.has(x)) problems.push(`${dir}: ${x} is installed for ${pkg.name} but missing from ${FILES.cyclonedx}`);
  for (const x of fromBom) if (!onDisk.has(x)) problems.push(`${dir}: ${FILES.cyclonedx} lists ${x}, which ${pkg.name} does not install`);
  for (const x of fromBom) if (!fromSpdx.has(x)) problems.push(`${dir}: ${x} is in ${FILES.cyclonedx} but not in ${FILES.spdx}`);
  if (fromSpdx.size !== fromBom.size) problems.push(`${dir}: ${FILES.spdx} has ${fromSpdx.size} packages, ${FILES.cyclonedx} ${fromBom.size}`);
  // هر وابستگی مستقیم اعلام‌شده باید در SBOM باشد
  for (const name of [...Object.keys(pkg.dependencies || {})]) {
    if (![...fromBom].some((x) => x.startsWith(`${name}@`))) problems.push(`${dir}: dependency ${name} of ${pkg.name} is missing`);
  }
  // SBOM داخل tarball npm می‌رود تا provenance همان پکیج آن را هم امضا کند
  for (const f of Object.values(FILES)) if (!(pkg.files || []).includes(f)) problems.push(`${dir}: "files" in package.json must list ${f}, or npm publish leaves it out`);
  const top = docs.cyclonedx.metadata.component;
  if (`${top.group}/${top.name}` !== pkg.name || top.version !== pkg.version) problems.push(`${dir}: SBOM describes ${top.group}/${top.name}@${top.version}, not ${pkg.name}@${pkg.version}`);
  return problems;
}

// ------------------------------------------------------------ commands
const write = (f, doc) => writeFileSync(f, JSON.stringify(doc, null, 2) + "\n");

function generate(out) {
  const lock = readJson(join(ROOT, "package-lock.json"));
  const problems = [];
  for (const { dir, pkg } of publishedPackages()) {
    const docs = build(ROOT, lock, dir);
    problems.push(...verify(ROOT, dir, docs));
    const target = out ? join(out, pkg.name.replace("@kashi-ui/", "kashi-ui-")) : join(ROOT, dir);
    execFileSync("mkdir", ["-p", target]);
    write(join(target, FILES.cyclonedx), docs.cyclonedx);
    write(join(target, FILES.spdx), docs.spdx);
    console.log(`${pkg.name}@${pkg.version}: ${docs.count} dependencies → ${relative(ROOT, target) || target}/{${FILES.cyclonedx},${FILES.spdx}}`);
  }
  if (problems.length) {
    console.error(`\nSBOM: ${problems.length} problem(s):\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  console.log("SBOM: CycloneDX 1.6 and SPDX 2.3 valid against the official schemas, complete against node_modules");
}

async function attach() {
  const TOKEN = process.env.GITHUB_TOKEN;
  if (!TOKEN) { console.error("GITHUB_TOKEN is required"); process.exit(1); }
  const pkgs = publishedPackages();
  const version = readJson(join(ROOT, "packages/react/package.json")).version;
  const api = async (method, url, body, headers = {}) => {
    const res = await fetch(url.startsWith("http") ? url : `https://api.github.com/repos/${REPO}${url}`, {
      method, body,
      headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...headers },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${method} ${url}: ${res.status} ${await res.text()}`);
    return res.json();
  };
  const release = await api("GET", `/releases/tags/v${version}`);
  if (!release) throw new Error(`no GitHub Release v${version}; run node scripts/github-release.mjs first`);
  const have = new Set(release.assets.map((a) => a.name));
  let uploaded = 0;
  for (const { dir, pkg } of pkgs) {
    for (const [, file] of Object.entries(FILES)) {
      const path = join(ROOT, dir, file);
      if (!existsSync(path)) throw new Error(`${path} is missing; npm run release generates it before publishing`);
      // نام asset: ‏kashi-ui-react-2.33.0.cdx.json
      const name = `${pkg.name.replace("@kashi-ui/", "kashi-ui-")}-${pkg.version}.${file.replace(/^sbom\./, "")}`;
      if (have.has(name)) { console.log(`skip ${name}: already attached`); continue; }
      const url = release.upload_url.replace(/\{.*\}$/, `?name=${encodeURIComponent(name)}`);
      await api("POST", url, readFileSync(path), { "Content-Type": "application/json" });
      console.log(`attached ${name}`);
      uploaded++;
    }
  }
  // یادداشت Release فقط وقتی از SBOM می‌گوید که واقعاً پیوست شده باشد (نسخه‌های قدیمی SBOM ندارند)
  if (!release.body?.includes("## SBOM")) {
    const note = `\n\n## SBOM\n\nEach package ships its software bill of materials in CycloneDX 1.6 (\`*.cdx.json\`) and SPDX 2.3 (\`*.spdx.json\`): attached below, and byte-identical inside the npm package (\`sbom.cdx.json\`, \`sbom.spdx.json\`), where npm provenance signs it with the rest of the package. [How to download and verify](https://kashi.sepantapouya.com/docs/security/#فهرست-وابستگیها-sbom)\n`;
    await api("PATCH", `/releases/${release.id}`, JSON.stringify({ body: (release.body || "") + note }), { "Content-Type": "application/json" });
  }
  console.log(`SBOM: ${uploaded} file(s) attached to ${release.html_url}`);
}

function check() {
  const out = mkdtempSync(join(tmpdir(), "kashi-sbom-"));
  try { generate(out); } finally { rmSync(out, { recursive: true, force: true }); }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const [cmd, ...rest] = process.argv.slice(2);
  const opt = (k) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : null);
  if (cmd === "generate") generate(opt("--out"));
  else if (cmd === "check") check();
  else if (cmd === "attach") attach().catch((e) => { console.error(e.message); process.exit(1); });
  else { console.error("usage: node scripts/sbom.mjs generate [--out <dir>] | check | attach"); process.exit(1); }
}
