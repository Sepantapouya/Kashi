// سازنده‌های کوچک برای جدول نگاشت propها
import { staticValue, exprOf, meaningfulChildren, jsxName, rootIdent, buildElement } from "./jsx.mjs";
import { Unsupported, walkAll } from "./engine.mjs";

/** مقدار ایستا را با جدول عوض می‌کند؛ null در جدول یعنی «حذف (پیش‌فرض کاشی همان است)» */
export const mapTo = (out, table, { note } = {}) => (ctx, a) => {
  const v = ctx.mapValue(a, table);
  if (v === null) return;
  if (typeof v === "boolean") return v ? ctx.set(out, true) : undefined;
  ctx.str(out, v);
  if (note) ctx.note(note);
};
export const renameTo = (out) => (ctx, a) => ctx.rename(a, out);
/** prop بولی: true ← out؛ false ← هیچ؛ پویا ← out={expr} */
export const flagTo = (out) => (ctx, a) => {
  const v = staticValue(a);
  if (v === true) return ctx.set(out, true);
  if (v === false) return;
  ctx.expr(out, ctx.exprText(a));
};
/** مقدار را برای finalize نگه می‌دارد */
export const stash = (key) => (ctx, a) => { ctx.state[key] = a; };
export const keep = (ctx, a) => ctx.keep(a);
export const fail = (reason) => (ctx) => ctx.fail(reason);
/** حذف با یادداشت تغییر ظاهری */
export const dropNote = (note) => (ctx) => ctx.note(note);

export const SIZE3 = { small: "sm", medium: null, large: "lg" };

/** نام کامپوننت مبدأ برای یک عنصر JSX (با توجه به import و نام مستعار) */
export function libName(fm, el) {
  const root = rootIdent(el.openingElement.name);
  if (!root) return null;
  const b = fm.bindings.get(root.name);
  if (!b) return null;
  const full = jsxName(el.openingElement.name);
  const rest = full.slice(root.name.length);
  return (b.imported === "*" ? rest.slice(1) : b.imported) + (b.imported === "*" ? "" : rest);
}

/** عنصر JSX در عبارت (با پرانتز) */
export function asElement(e) {
  while (e && (e.type === "ParenthesizedExpression" || e.type === "TSAsExpression")) e = e.expression;
  return e?.type === "JSXElement" ? e : null;
}

/** متن ساده یا یک عبارت تنها به‌عنوان مقدار prop: «سلام» ← "سلام"، {name} ← {name}؛ فرزندان پیچیده ← <>…</> */
export function childrenAsProp(fm, el) {
  const kids = meaningfulChildren(el);
  if (!kids.length) return null;
  if (kids.length === 1) {
    const k = kids[0];
    if (k.type === "JSXText") return JSON.stringify(k.value.replace(/\s+/g, " ").trim());
    if (k.type === "JSXExpressionContainer") return `{${fm.renderedNode(k.expression)}}`;
    if (k.type === "JSXElement") return `{${fm.renderedNode(k)}}`;
  }
  return `{<>${fm.rendered(el.openingElement.end, el.closingElement.start)}</>}`;
}

/** همان، ولی برای استفاده درون عبارت JS (بدون آکولاد) */
export function childrenAsExpr(fm, el) {
  const t = childrenAsProp(fm, el);
  if (t == null) return null;
  return t.startsWith("{") ? t.slice(1, -1) : t;
}

/** عنصرهای فرزند با نام کتابخانه‌ای؛ متن یا عنصر دیگر ← Unsupported */
export function libChildren(fm, el, allowed, label) {
  const kids = meaningfulChildren(el);
  const out = [];
  for (const k of kids) {
    if (k.type !== "JSXElement") throw new Unsupported(`${label}: فرزند غیرمنتظره (${fm.src(k).slice(0, 30)})`);
    const n = libName(fm, k);
    if (!allowed.includes(n)) throw new Unsupported(`${label}: فرزند <${jsxName(k.openingElement.name)}> پشتیبانی نمی‌شود`);
    out.push({ el: k, name: n });
  }
  return out;
}

/** propهای یک عنصر فرزند که فقط این‌ها مجازند */
export function onlyProps(fm, el, allowed, label) {
  for (const a of el.openingElement.attributes) {
    if (a.type === "JSXSpreadAttribute") throw new Unsupported(`${label}: spread`);
    if (!allowed.includes(a.name.name)) throw new Unsupported(`${label}: prop «${a.name.name}»`);
  }
}
export const attr = (el, name) => el.openingElement.attributes.find((a) => a.type === "JSXAttribute" && a.name.name === name);

export { staticValue, exprOf, buildElement };

/** آرایه با همان شکل چندخطی/یک‌خطی اصل */
export function listText(fm, arr, items) {
  if (!fm.src(arr).includes("\n")) return `[${items.join(", ")}]`;
  const ind = fm.lineIndent(arr.start);
  return `[\n${items.map((x) => `${ind}  ${x},`).join("\n")}\n${ind}]`;
}

/** نوع ردیف جدول از <Table<Row>>، ColumnsType<Row> و const rows: Row[] */
export function rowTypeCandidates(fm, el, { rows, columnsDecl } = {}) {
  const out = [];
  const tp = el.openingElement.typeParameters ?? el.openingElement.typeArguments;
  if (tp?.params?.length === 1) out.push(tp.params[0]);
  const argOf = (t) => {
    if (!t) return null;
    if (t.type === "TSArrayType") return t.elementType;
    if (t.type === "TSTypeReference" && t.typeParameters?.params.length === 1) return t.typeParameters.params[0];
    return null;
  };
  const colT = columnsDecl?.id.typeAnnotation?.typeAnnotation;
  if (colT) out.push(colT.type === "TSArrayType" ? argOf(colT.elementType) : argOf(colT));
  if (rows?.type === "Identifier") {
    walkAll(fm.ast.program, (n) => {
      if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.id.name === rows.name) {
        const t = n.id.typeAnnotation?.typeAnnotation;
        if (t) out.push(argOf(t));
        // const [rows, setRows] = useState<Row[]>()
      }
      if (n.type === "VariableDeclarator" && n.id.type === "ArrayPattern" && n.id.elements[0]?.name === rows.name && n.init?.type === "CallExpression") {
        const ta = n.init.typeParameters ?? n.init.typeArguments;
        if (ta?.params.length === 1) out.push(argOf(ta.params[0]));
      }
    });
  }
  return out.filter(Boolean);
}

/**
 * DataTable کاشی ردیف را T extends Record<string, unknown> می‌خواهد و interface در TypeScript چنین نیست
 * (امضای ایندکس ندارد). interface همین فایل را به type هم‌ارز برمی‌گردانیم؛ وگرنه برای بازبینی گزارش می‌شود.
 */
export function fixRowInterface(ctx, nodes) {
  const fm = ctx.fm;
  const seen = new Set();
  for (const t of nodes) {
    if (t?.type !== "TSTypeReference" || t.typeName.type !== "Identifier" || t.typeParameters) continue;
    const name = t.typeName.name;
    if (seen.has(name)) continue;
    seen.add(name);
    const decls = [];
    for (const s of fm.ast.program.body) {
      const d = s.type === "ExportNamedDeclaration" || s.type === "ExportDefaultDeclaration" ? s.declaration : s;
      if ((d?.type === "TSInterfaceDeclaration" || d?.type === "TSTypeAliasDeclaration") && d.id.name === name) decls.push(d);
    }
    if (decls.length === 1 && decls[0].type === "TSTypeAliasDeclaration") continue;
    if (!decls.length) {
      if (fm.bindings.has(name)) continue; // نوع از کتابخانه
      ctx.todo(`اگر ${name} یک interface است (در فایل دیگر)، آن را به type تبدیل کنید: DataTable کاشی ردیف را Record<string, unknown> می‌خواهد و interface امضای ایندکس ندارد`, { severity: "review", comment: false });
      continue;
    }
    if (decls.length > 1 || decls.some((d) => d.type !== "TSInterfaceDeclaration")) { ctx.todo(`${name} چند تعریف دارد (ادغام interface)؛ برای DataTable آن را یک type کنید`); continue; }
    const d = decls[0];
    const ext = (d.extends ?? []).map((x) => fm.src(x));
    const tps = d.typeParameters ? fm.src(d.typeParameters) : "";
    ctx.extraEdits.push({ start: d.start, end: d.body.start, text: `type ${name}${tps} = ${ext.length ? `${ext.join(" & ")} & ` : ""}` });
    ctx.extraEdits.push({ start: d.body.end, end: d.body.end, text: ";" });
    ctx.note(`interface ${name} ← type ${name} (DataTable کاشی ردیف را Record<string, unknown> می‌خواهد)`);
  }
}

/** status در antd ← error در کاشی (warning معادل ندارد) */
export function statusToError(ctx, a) {
  const v = staticValue(a);
  if (v === "error") ctx.set("error", true);
  else if (v === "warning" || v === "" || v === null) return;
  else if (v === undefined) {
    const t = ctx.fm.renderedNode(exprOf(a));
    ctx.expr("error", `${/^[\w$.]+$/.test(t) ? t : `(${t})`} === "error"`);
    ctx.note('status="warning" در کاشی معادل ندارد');
  } else ctx.fail(`status="${v}"`);
}

/** تورفتگی خط‌های دوم به بعد را n فاصله جابه‌جا می‌کند (منفی: بیرون) */
export function shiftIndent(text, n) {
  if (!n || !text.includes("\n")) return text;
  return text.split("\n").map((l, i) => {
    if (i === 0 || !l.trim()) return l;
    if (n > 0) return " ".repeat(n) + l;
    const lead = /^ */.exec(l)[0].length;
    return l.slice(Math.min(lead, -n));
  }).join("\n");
}

/** تنها تعریف const با این نام در فایل (سطح فایل یا درون تابع)؛ اگر چند تعریف هم‌نام باشد null */
export function findConstDecl(fm, name) {
  const found = [];
  walkAll(fm.ast.program, (n, parent) => {
    if (n.type === "VariableDeclarator" && n.id.type === "Identifier" && n.id.name === name) found.push({ v: n, kind: parent?.kind });
  });
  return found.length === 1 && found[0].kind === "const" ? found[0].v : null;
}
