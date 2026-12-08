// موتور مهاجرت از MUI و Ant Design: همان روش codemod کاشی (Babel + جایگزینی بازه‌های دقیق)، با این اضافه‌ها:
//   • تراکنش برای هر عنصر: یا همهٔ ویرایش‌های یک تبدیل نوشته می‌شود یا هیچ‌کدام (کد نیمه‌تبدیل نمی‌ماند)
//   • ویرایش‌های تودرتو: تبدیل بیرونی متن «ویرایش‌شدهٔ» درونش را برمی‌دارد، پس پیمایش از درون به بیرون است
//   • مدیریت import: شمارش همهٔ ارجاع‌ها به هر import؛ import فقط وقتی حذف می‌شود که همهٔ ارجاع‌هایش تبدیل شده باشند
//   • نام‌های کاشی با جانگهدار نوشته و در پایان حل می‌شوند تا با نام‌های موجود فایل برخورد نکنند (Button → KashiButton)
import { parseSource } from "../ast.mjs";

export const TODO_TAG = "TODO(kashi-migrate)";
const SKIP_KEYS = new Set(["loc", "start", "end", "extra", "comments", "leadingComments", "trailingComments", "innerComments", "range", "errors", "tokens"]);

/** پیمایش با والد؛ visit(node, parent, key) */
export function walkAll(node, visit, parent = null, key = null) {
  if (!node || typeof node.type !== "string") return;
  visit(node, parent, key);
  for (const k of Object.keys(node)) {
    if (SKIP_KEYS.has(k)) continue;
    const v = node[k];
    if (Array.isArray(v)) for (const c of v) walkAll(c, visit, node, k);
    else if (v && typeof v.type === "string") walkAll(v, visit, node, k);
  }
}

export class Unsupported extends Error {}

/** یک import از کتابخانهٔ مبدأ: import Button from "@mui/material/Button" یا import { Button as B } from "antd" */
function bindingFrom(decl, spec, match) {
  const source = decl.source.value;
  let imported;
  if (spec.type === "ImportDefaultSpecifier") imported = match.defaultName(source) ?? "default";
  else if (spec.type === "ImportNamespaceSpecifier") imported = "*";
  else imported = spec.imported.name ?? spec.imported.value;
  return {
    local: spec.local.name, imported, source, decl, spec,
    type: decl.importKind === "type" || spec.importKind === "type",
    refs: [], consumed: new Set(), shadowed: false,
  };
}

export class FileMigration {
  /**
   * @param {object} match  { test(source) → boolean, defaultName(source) → نام کامپوننت برای import پیش‌فرض }
   */
  constructor(code, filename, { match, facts = {}, from } = {}) {
    this.code = code;
    this.filename = filename;
    this.from = from;
    this.facts = facts;
    this.ts = /\.[cm]?tsx?$/.test(filename);
    this.ast = parseSource(code, filename);
    this.parseErrors = this.ast.errors ?? [];
    this.parents = new Map();
    this.edits = [];
    this.changes = [];
    this.manual = [];
    this.needs = new Map(); // module → Map(name → { type, default, sideEffect })
    this.lineStarts = [0];
    for (let i = 0; i < code.length; i++) if (code[i] === "\n") this.lineStarts.push(i + 1);
    this.bindings = new Map(); // local → binding
    this.declared = new Set(); // همهٔ نام‌های تعریف‌شده در فایل به‌جز importهای مبدأ
    this.otherImports = new Map(); // local → source برای importهای دیگر (react، dayjs، …)
    this.elements = []; // JSXElementها به ترتیب پس‌ترتیب (درونی اول)
    this.calls = [];
    this.#index(match);
  }

  #index(match) {
    const program = this.ast.program;
    for (const decl of program.body) {
      if (decl.type !== "ImportDeclaration") continue;
      if (match?.test(decl.source.value)) {
        for (const spec of decl.specifiers) {
          const b = bindingFrom(decl, spec, match);
          this.bindings.set(b.local, b);
        }
      } else {
        for (const spec of decl.specifiers) this.otherImports.set(spec.local.name, { source: decl.source.value, spec, decl });
      }
    }
    const specLocals = new Set();
    for (const b of this.bindings.values()) specLocals.add(b.spec.local);
    const post = [];
    walkAll(program, (n, parent, key) => {
      this.parents.set(n, parent);
      n.__key = key;
      if (n.type === "JSXElement") post.push(n);
      if (n.type === "CallExpression") this.calls.push(n);
      // نام‌های تعریف‌شده (برای تشخیص سایه و برخورد نام)
      if (n.type === "VariableDeclarator") collectPatternNames(n.id, this.declared);
      if ((n.type === "FunctionDeclaration" || n.type === "ClassDeclaration") && n.id) this.declared.add(n.id.name);
      if (n.type === "FunctionDeclaration" || n.type === "FunctionExpression" || n.type === "ArrowFunctionExpression" || n.type === "ObjectMethod" || n.type === "ClassMethod") {
        for (const p of n.params) collectPatternNames(p, this.declared);
      }
      if (n.type === "CatchClause" && n.param) collectPatternNames(n.param, this.declared);
      if ((n.type === "TSTypeAliasDeclaration" || n.type === "TSInterfaceDeclaration" || n.type === "TSEnumDeclaration") && n.id) this.declared.add(n.id.name);
      // ارجاع‌ها
      if ((n.type === "Identifier" || n.type === "JSXIdentifier") && this.bindings.has(n.name) && !specLocals.has(n) && isReference(n, parent, key)) {
        this.bindings.get(n.name).refs.push(n);
      }
    });
    // const { Option } = Select؛ const { Title, Text } = Typography ← binding مجازی «Select.Option»
    this.virtuals = [];
    for (const stmt of program.body) {
      if (stmt.type !== "VariableDeclaration" || stmt.declarations.length !== 1) continue;
      const d = stmt.declarations[0];
      if (d.id.type !== "ObjectPattern" || d.init?.type !== "Identifier" || !this.bindings.has(d.init.name)) continue;
      const base = this.bindings.get(d.init.name);
      const group = { stmt, init: d.init, base, members: [] };
      let ok = true;
      for (const p of d.id.properties) {
        if (p.type !== "ObjectProperty" || p.computed || p.value.type !== "Identifier") { ok = false; break; }
        group.members.push({ key: p.key.name ?? p.key.value, local: p.value.name, idNode: p.value });
      }
      if (!ok) continue;
      for (const m of group.members) {
        const b = { local: m.local, imported: `${base.imported}.${m.key}`, source: base.source, decl: stmt, spec: null, type: false, refs: [], consumed: new Set(), shadowed: false, virtual: group };
        this.bindings.set(m.local, b);
        this.declared.delete(m.local);
      }
      this.virtuals.push(group);
    }
    if (this.virtuals.length) {
      const idNodes = new Set(this.virtuals.flatMap((g) => g.members.map((m) => m.idNode)));
      const keyNodes = new Set(this.virtuals.flatMap((g) => g.stmt.declarations[0].id.properties.map((p) => p.key)));
      walkAll(program, (n, parent, key) => {
        if ((n.type === "Identifier" || n.type === "JSXIdentifier") && !idNodes.has(n) && !keyNodes.has(n)) {
          const b = this.bindings.get(n.name);
          if (b?.virtual && isReference(n, parent, key)) b.refs.push(n);
        }
      });
    }
    // JSXElementها پس‌ترتیب: فرزندان پیش از والد (walkAll پیش‌ترتیب است؛ مرتب‌سازی با پایان بازه)
    this.elements = post.sort((a, b) => a.end - b.end || b.start - a.start);
    for (const b of this.bindings.values()) if (this.declared.has(b.local)) b.shadowed = true;
    for (const name of this.otherImports.keys()) this.declared.add(name);
  }

  // ---------- مکان ----------
  pos(offset) {
    let lo = 0, hi = this.lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.lineStarts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return { line: lo + 1, column: offset - this.lineStarts[lo] + 1 };
  }
  lineIndent(offset) {
    const { line } = this.pos(offset);
    const start = this.lineStarts[line - 1];
    return /^[ \t]*/.exec(this.code.slice(start))[0];
  }
  src(node) { return this.code.slice(node.start, node.end); }

  // ---------- ویرایش ----------
  /** متن بازه با ویرایش‌های ثبت‌شدهٔ درونش */
  rendered(start, end) {
    const inner = this.edits.filter((e) => e.start >= start && e.end <= end && !(e.start === e.end && (e.start === start || e.start === end) && e.boundary)).sort(byPos);
    let out = "", at = start;
    for (const e of inner) {
      out += this.code.slice(at, e.start) + e.text;
      at = e.end;
    }
    return out + this.code.slice(at, end);
  }
  renderedNode(node) { return this.rendered(node.start, node.end); }
  /** مثل rendered، با ویرایش‌های اضافهٔ ثبت‌نشده [{start, end, text}] که ویرایش‌های درون خود را جذب می‌کنند */
  renderedWith(start, end, extra) {
    const inside = (e, x) => x.end > x.start && e.start >= x.start && e.end <= x.end && !(e.start === e.end && e.boundary && (e.start === x.start || e.start === x.end));
    const committed = this.edits.filter((e) => e.start >= start && e.end <= end && !(e.start === e.end && e.boundary && (e.start === start || e.start === end)) && !extra.some((x) => inside(e, x)));
    const all = [...committed, ...extra].sort(byPos);
    let out = "", at = start;
    for (const e of all) {
      if (e.start < at) throw new Unsupported("هم‌پوشانی در بازسازی فرزندان");
      out += this.code.slice(at, e.start) + e.text;
      at = e.end;
    }
    return out + this.code.slice(at, end);
  }
  /** آیا این بازه پیش‌تر کامل بازنویسی شده (مثلاً والدش آن را جذب کرده)؟ */
  covered(node) { return this.edits.some((e) => e.end > e.start && e.start <= node.start && e.end >= node.end); }

  /** شروع یک تراکنش؛ ویرایش‌ها تا commit جایی نوشته نمی‌شوند */
  tx() { return new Tx(this); }

  /** ثبت مستقیم یک تغییر (بدون تراکنش) */
  commitEdits(edits) {
    for (const e of edits) this.#check(e);
    for (const e of edits) {
      // ویرایش بیرونی، ویرایش‌های کاملاً درونش را جذب می‌کند (متن آن‌ها از rendered آمده است)
      if (e.end > e.start) this.edits = this.edits.filter((x) => !(x.start >= e.start && x.end <= e.end && !(x.start === x.end && x.boundary && (x.start === e.start || x.start === e.end))));
      this.edits.push(e);
    }
  }
  #check(e) {
    for (const x of this.edits) {
      if (e.start === e.end || x.start === x.end) {
        const ins = e.start === e.end ? e : x, rng = ins === e ? x : e;
        if (ins.start > rng.start && ins.start < rng.end && rng === x) throw new Unsupported("درج داخل بازه‌ای که پیش‌تر عوض شده");
        continue;
      }
      const overlap = Math.min(e.end, x.end) - Math.max(e.start, x.start);
      if (overlap <= 0) continue;
      if (e.start <= x.start && e.end >= x.end) continue; // جذب
      throw new Unsupported("هم‌پوشانی با تبدیل دیگری");
    }
  }

  // ---------- importهای کاشی ----------
  /** نام کاشی با جانگهدار؛ در پایان به نام آزاد حل می‌شود */
  k(name, module = "@kashi-ui/react", opts = {}) {
    this.need(module, name, opts);
    return `\u0000K:${module}:${name}\u0000`;
  }
  /** import لازم؛ برای نام‌ها فقط وقتی اضافه می‌شود که جانگهدارش در خروجی باشد (تبدیل ناموفق import اضافه نمی‌کند) */
  need(module, name, opts = {}) {
    if (!this.needs.has(module)) this.needs.set(module, new Map());
    const m = this.needs.get(module);
    if (!m.has(name)) m.set(name, opts);
  }

  // ---------- گزارش ----------
  change(node, rule, message) {
    const { line, column } = this.pos(node.start);
    this.changes.push({ line, column, rule, message, offset: node.start });
  }
  report(node, rule, message, { severity = "todo", guide } = {}) {
    const { line, column } = this.pos(node.start);
    if (this.manual.some((m) => m.offset === node.start && m.rule === rule && m.message === message)) return;
    this.manual.push({ line, column, rule, message, severity, offset: node.start, ...(guide ? { guide } : {}) });
  }

  /** کامنت TODO(kashi-migrate) کنار عنصر یا دستور؛ اگر همان کامنت از اجرای قبلی هست، دوباره نمی‌گذارد */
  todo(node, rule, message, opts = {}) {
    this.report(node, rule, message, opts);
    if (opts.comment === false) return;
    const text = `${TODO_TAG}: ${message}`;
    const parent = this.parents.get(node);
    const inJsxChildren = node.type === "JSXElement" && parent && (parent.type === "JSXElement" || parent.type === "JSXFragment");
    let at, insert;
    if (inJsxChildren) {
      at = node.start;
      const indent = this.lineIndent(at);
      const lineStart = this.lineStarts[this.pos(at).line - 1];
      const onOwnLine = /^[ \t]*$/.test(this.code.slice(lineStart, at));
      insert = `{/* ${text.replaceAll("*/", "* /")} */}` + (onOwnLine ? `\n${indent}` : " ");
    } else {
      const stmt = this.statementOf(node);
      at = this.lineStarts[this.pos(stmt.start).line - 1];
      const indent = this.lineIndent(stmt.start);
      insert = `${indent}// ${text}\n`;
    }
    // تکرار نشود: خط پیشین همین متن را دارد؟
    const before = this.code.slice(Math.max(0, at - 400), at);
    if (before.includes(text)) return;
    if (this.edits.some((e) => e.start === at && e.end === at && e.text === insert)) return;
    try { this.commitEdits([{ start: at, end: at, text: insert, boundary: true }]); } catch { /* جای کامنت گرفته است؛ گزارش کافی است */ }
  }

  statementOf(node) {
    let n = node;
    for (;;) {
      const p = this.parents.get(n);
      if (!p) return n;
      if (p.type === "Program" || p.type === "BlockStatement" || p.type === "SwitchCase" || p.type === "StaticBlock") return n;
      n = p;
    }
  }

  // ---------- پایان ----------
  finish() {
    // حذف importهای مبدأ که همهٔ ارجاع‌هایشان تبدیل شده
    const removedLocals = new Set();
    const byDecl = new Map();
    // اول binding‌های مجازی: اگر همهٔ اعضای const { … } = X تبدیل شده‌اند، خود دستور برداشته و ارجاع X مصرف می‌شود
    const importEdits = [];
    for (const g of this.virtuals) {
      const members = g.members.map((m) => this.bindings.get(m.local));
      if (members.every((b) => b.refs.every((r) => b.consumed.has(r)))) {
        importEdits.push(this.#removeStatement(g.stmt));
        g.base.consumed.add(g.init);
        for (const b of members) removedLocals.add(b.local);
      }
    }
    for (const b of this.bindings.values()) {
      if (b.virtual) continue;
      if (!byDecl.has(b.decl)) byDecl.set(b.decl, []);
      byDecl.get(b.decl).push(b);
    }
    for (const [decl, list] of byDecl) {
      const removable = list.filter((b) => !b.shadowed && b.refs.every((r) => b.consumed.has(r)) && (b.refs.length > 0 ? true : b.removeUnused !== false));
      if (!removable.length) continue;
      for (const b of removable) removedLocals.add(b.local);
      const keep = decl.specifiers.filter((s) => !removable.some((b) => b.spec === s));
      if (!keep.length) importEdits.push(this.#removeStatement(decl));
      else importEdits.push({ start: decl.start, end: decl.end, text: this.#printImport(decl, keep) });
    }
    // حل نام‌های کاشی
    const taken = new Set(this.declared);
    for (const b of this.bindings.values()) if (!removedLocals.has(b.local)) taken.add(b.local);
    const resolved = new Map(); // "module:name" → local
    const additions = new Map(); // module → [{name, local, type, default, sideEffect}]
    const editText = [...this.edits, ...importEdits].map((e) => e.text).join("");
    for (const [module, names] of this.needs) {
      const existingDecl = this.ast.program.body.find((d) => d.type === "ImportDeclaration" && d.source.value === module && d.importKind !== "type" && !d.specifiers.some((s) => s.type === "ImportNamespaceSpecifier"));
      for (const [name, opts] of names) {
        if (opts.sideEffect) {
          if (!this.ast.program.body.some((d) => d.type === "ImportDeclaration" && d.source.value === module)) push(additions, module, { sideEffect: true });
          continue;
        }
        if (!opts.always && !editText.includes(`\u0000K:${module}:${name}\u0000`)) continue;
        // پیش‌تر وارد شده؟
        const existing = existingImportLocal(this.ast, module, name, opts);
        if (existing) { resolved.set(`${module}:${name}`, existing); continue; }
        let local = opts.local ?? name;
        if (taken.has(local)) {
          const base = opts.default ? local : `Kashi${name}`;
          local = base;
          for (let i = 2; taken.has(local); i++) local = `${base}${i}`;
        }
        taken.add(local);
        resolved.set(`${module}:${name}`, local);
        push(additions, module, { name, local, type: opts.type, default: opts.default, existingDecl });
      }
    }
    const allEdits = [...this.edits, ...importEdits];
    // importهای تازه
    const lastImport = [...this.ast.program.body].reverse().find((d) => d.type === "ImportDeclaration");
    const directive = this.ast.program.directives?.at(-1);
    const quote = lastImport ? this.code[lastImport.source.start] : '"';
    const semi = lastImport ? (this.code[lastImport.end - 1] === ";" ? ";" : "") : ";";
    const lines = [];
    for (const [module, list] of additions) {
      const side = list.find((x) => x.sideEffect);
      if (side) { lines.push(`import ${quote}${module}${quote}${semi}`); continue; }
      const def = list.find((x) => x.default);
      const named = list.filter((x) => !x.default);
      const existingDecl = named.find((x) => x.existingDecl)?.existingDecl;
      if (existingDecl && !def) {
        // افزودن به import موجود
        const names = named.map((x) => specText(x));
        const keep = existingDecl.specifiers;
        const removedHere = importEdits.find((e) => e.start === existingDecl.start);
        if (!removedHere) {
          const text = this.#printImport(existingDecl, keep, names);
          allEdits.push({ start: existingDecl.start, end: existingDecl.end, text });
          continue;
        }
      }
      const parts = [];
      if (def) parts.push(def.local);
      if (named.length) parts.push(`{ ${named.map((x) => specText(x)).join(", ")} }`);
      const allType = list.every((x) => x.type);
      lines.push(`import ${allType ? "type " : ""}${parts.join(", ")} from ${quote}${module}${quote}${semi}`);
    }
    if (lines.length) {
      // اگر آخرین import خودش برداشته می‌شود، importهای تازه جای همان می‌نشینند (درج درون بازهٔ حذف، متن را می‌بُرید)
      const removedLast = lastImport && importEdits.find((e) => e.text === "" && e.start <= lastImport.start && e.end >= lastImport.end);
      if (removedLast) removedLast.text = `${lines.join("\n")}\n`;
      else {
        const at = lastImport ? lastImport.end : directive ? directive.end : 0;
        const text = lastImport || directive ? `\n${lines.join("\n")}` : `${lines.join("\n")}\n`;
        allEdits.push({ start: at, end: at, text });
      }
    }
    // ساخت خروجی
    const resolve = (t) => t.replace(/\u0000K:([^:\u0000]+(?::[^:\u0000]+)*?):([A-Za-z0-9_$]+)\u0000/g, (_, module, name) => resolved.get(`${module}:${name}`) ?? name);
    for (const e of allEdits) e.text = resolve(e.text);
    allEdits.sort(byPosDesc);
    let out = this.code;
    for (const e of allEdits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
    // جای هر نقطهٔ متن اصل در خروجی (برای شمارهٔ خط گزارش)
    const asc = [...allEdits].reverse();
    const mapOffset = (o) => {
      let d = 0;
      for (const e of asc) {
        if (e.start > o) break;
        if (e.end <= o) d += e.text.length - (e.end - e.start);
        else return e.start + d; // درون بازهٔ عوض‌شده: آغاز آن
      }
      return o + d;
    };
    const starts = [0];
    for (let i = 0; i < out.length; i++) if (out.charCodeAt(i) === 10) starts.push(i + 1);
    const place = (x) => {
      if (x.offset == null) return;
      const o = mapOffset(x.offset);
      let lo = 0, hi = starts.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= o) lo = mid; else hi = mid - 1; }
      x.line = lo + 1; x.column = o - starts[lo] + 1;
      delete x.offset;
    };
    this.manual.forEach(place);
    this.changes.forEach(place);
    return { code: out, removedImports: [...removedLocals].map((l) => ({ local: l, source: this.bindings.get(l).source, imported: this.bindings.get(l).imported })) };
  }

  /** ویرایش حذف یک دستور کامل (با خط خالی اضافه) */
  removeStatementEdit(node) { return this.#removeStatement(node); }

  #removeStatement(node) {
    let end = node.end;
    if (this.code[end] === "\n") end++;
    else if (this.code.slice(end, end + 2) === "\r\n") end += 2;
    let start = node.start;
    while (start > 0 && /[ \t]/.test(this.code[start - 1])) start--;
    // دستور میان دو خط خالی بود: یک خط خالی هم برود تا دو خط خالی پشت هم نماند
    if (start >= 2 && this.code[start - 1] === "\n" && this.code[start - 2] === "\n" && this.code[end] === "\n") end++;
    return { start, end, text: "" };
  }

  #printImport(decl, specs, extraNamed = []) {
    const q = this.code[decl.source.start];
    const semi = this.code[decl.end - 1] === ";" ? ";" : "";
    const def = specs.find((s) => s.type === "ImportDefaultSpecifier");
    const ns = specs.find((s) => s.type === "ImportNamespaceSpecifier");
    const named = specs.filter((s) => s.type === "ImportSpecifier").map((s) => this.src(s)).concat(extraNamed);
    const parts = [];
    if (def) parts.push(def.local.name);
    if (ns) parts.push(this.src(ns));
    if (named.length) {
      const multiline = /\{[^}]*\n/.test(this.src(decl));
      if (multiline) {
        const indent = this.lineIndent(decl.start) + "  ";
        parts.push(`{\n${named.map((n) => indent + n + ",").join("\n")}\n${this.lineIndent(decl.start)}}`);
      } else parts.push(`{ ${named.join(", ")} }`);
    }
    return `import ${decl.importKind === "type" ? "type " : ""}${parts.join(", ")} from ${q}${decl.source.value}${q}${semi}`;
  }
}

function push(map, k, v) {
  if (!map.has(k)) map.set(k, []);
  map.get(k).push(v);
}
const specText = (x) => `${x.type ? "type " : ""}${x.name === x.local ? x.name : `${x.name} as ${x.local}`}`;
const byPos = (a, b) => a.start - b.start || a.end - b.end;
const byPosDesc = (a, b) => b.start - a.start || b.end - a.end || 0;

function existingImportLocal(ast, module, name, opts) {
  for (const d of ast.program.body) {
    if (d.type !== "ImportDeclaration" || d.source.value !== module) continue;
    for (const s of d.specifiers) {
      if (opts.default && s.type === "ImportDefaultSpecifier") return s.local.name;
      if (!opts.default && s.type === "ImportSpecifier" && (s.imported.name ?? s.imported.value) === name) return s.local.name;
    }
  }
  return null;
}

export function collectPatternNames(p, set) {
  if (!p) return;
  switch (p.type) {
    case "Identifier": set.add(p.name); break;
    case "ObjectPattern": for (const prop of p.properties) collectPatternNames(prop.type === "RestElement" ? prop.argument : prop.value, set); break;
    case "ArrayPattern": for (const el of p.elements) collectPatternNames(el, set); break;
    case "AssignmentPattern": collectPatternNames(p.left, set); break;
    case "RestElement": collectPatternNames(p.argument, set); break;
    case "TSParameterProperty": collectPatternNames(p.parameter, set); break;
  }
}

/** آیا این شناسه ارجاع به یک binding است (نه کلید شیء، نام ویژگی JSX، یا property دسترسی)؟ */
function isReference(n, parent, key) {
  if (!parent) return true;
  if ((parent.type === "MemberExpression" || parent.type === "OptionalMemberExpression") && key === "property" && !parent.computed) return false;
  if ((parent.type === "ObjectProperty" || parent.type === "ObjectMethod" || parent.type === "ClassProperty" || parent.type === "ClassMethod") && key === "key" && !parent.computed) return false;
  if (parent.type === "JSXAttribute") return false;
  if (parent.type === "JSXMemberExpression" && key === "property") return false;
  if (parent.type === "TSQualifiedName" && key === "right") return false;
  if (parent.type === "TSPropertySignature" && key === "key") return false;
  if ((parent.type === "ImportSpecifier" || parent.type === "ExportSpecifier") && key !== "local") return false;
  if (parent.type === "LabeledStatement" || parent.type === "BreakStatement" || parent.type === "ContinueStatement") return false;
  return true;
}

/** تراکنش: ویرایش‌ها، ارجاع‌های مصرف‌شده و تغییرها با هم ثبت می‌شوند */
class Tx {
  constructor(fm) { this.fm = fm; this.edits = []; this.consumes = []; this.logs = []; this.followUps = []; }
  replace(start, end, text) { this.edits.push({ start, end, text }); return this; }
  replaceNode(node, text) { return this.replace(node.start, node.end, text); }
  insert(at, text) { this.edits.push({ start: at, end: at, text }); return this; }
  consume(identNode) {
    const b = this.fm.bindings.get(identNode.name);
    if (b) this.consumes.push([b, identNode]);
    return this;
  }
  log(node, rule, message) { this.logs.push([node, rule, message]); return this; }
  /** کار دستی پس از تبدیل (تبدیل انجام می‌شود ولی چیزی ماند که باید بازبینی شود) */
  follow(node, rule, message, opts) { this.followUps.push([node, rule, message, opts]); return this; }
  commit() {
    this.fm.commitEdits(this.edits);
    for (const [b, n] of this.consumes) b.consumed.add(n);
    for (const l of this.logs) this.fm.change(...l);
    for (const f of this.followUps) this.fm.todo(...f);
    return true;
  }
}
