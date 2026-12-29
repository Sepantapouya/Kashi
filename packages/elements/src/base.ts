// پایهٔ مشترک وب کامپوننت‌ها: بدون Shadow DOM، تا کلاس‌های k-* از @kashi-ui/css و تم کاربر مستقیم اعمال شوند.
import {
  JALALI_MONTHS, JALALI_MONTHS_EN, WEEKDAYS, WEEKDAYS_EN, WEEKDAYS_SHORT, WEEKDAYS_SHORT_EN,
  faMessages, getMessages, toFaDigits, type KashiLocale, type KashiMessages, type KashiMessagesInput,
} from "@kashi-ui/persian";

/** در Node.js (رندر سمت سرور) HTMLElement وجود ندارد؛ import کردن پکیج نباید خطا بدهد */
const NativeBase: typeof HTMLElement =
  typeof HTMLElement === "undefined" ? (class {} as unknown as typeof HTMLElement) : HTMLElement;
/** عنصرهایی که هنگام وصل شدن، همهٔ فرزندانشان از قبل سر جایشان بوده‌اند یا یک بار ساخته شده‌اند */
const complete = new WeakSet<HTMLElement>();
export class HTMLBase extends NativeBase {
  constructor() {
    super();
    // در HTML آماده (یا innerHTML) مرورگر سازنده را وقتی صدا می‌زند که عنصر با فرزندانش در صفحه است؛ با createElement هنوز وصل نیست
    if (this.isConnected) complete.add(this);
  }
  // فریمورک‌ها فرزند را فقط با این چند متد می‌گذارند و برمی‌دارند و پدر را همین عنصر می‌دانند؛ خود کاشی append و innerHTML را به کار می‌برد
  insertBefore<T extends Node>(node: T, before: Node | null): T {
    const s = outside(this);
    if (!s) return super.insertBefore(node, before);
    place(this, s, node, before, (n, b) => super.insertBefore(n, b));
    return node;
  }
  appendChild<T extends Node>(node: T): T {
    const s = outside(this);
    if (!s) return super.appendChild(node);
    place(this, s, node, null, (n, b) => super.insertBefore(n, b));
    return node;
  }
  removeChild<T extends Node>(child: T): T {
    const s = outside(this);
    if (!s) return super.removeChild(child);
    const at = s.kids.indexOf(child as unknown as ChildNode), from = up(child);
    if (at < 0 && from === this) return super.removeChild(child);
    s.kids.splice(at, at < 0 ? 0 : 1);
    from?.removeChild(child);
    if (at >= 0 && solid(child) && !s.live) later(this, s);
    return child;
  }
  replaceChild<T extends Node>(node: Node, child: T): T {
    const s = outside(this);
    if (!s || !s.kids.includes(child as unknown as ChildNode)) return super.replaceChild(node, child);
    this.insertBefore(node, child);
    return this.removeChild(child);
  }
  /** Preact تازه گره را با این جابه‌جا می‌کند */
  moveBefore(node: Node, before: Node | null) {
    const s = outside(this), base = NativeBase.prototype as { moveBefore?: (n: Node, b: Node | null) => void };
    if (s || !base.moveBefore) this.insertBefore(node, before);
    else base.moveBefore.call(this, node, before);
  }
  get textContent(): string {
    return super.textContent ?? "";
  }
  // Solid فهرست خالی را با textContent = "" پاک می‌کند؛ ساختار خود عنصر نباید با آن برود
  set textContent(v: string | null) {
    const s = outside(this);
    if (!s) { super.textContent = v; return; }
    for (const n of [...s.kids]) this.removeChild(n);
    if (v) this.appendChild(document.createTextNode(v));
  }
}
// بیرون کلاس، تا تایپ رویدادها (KeyboardEvent و …) همان تایپ مرورگر بماند
const listen = NativeBase.prototype.addEventListener;
if (listen) HTMLBase.prototype.addEventListener = function (this: HTMLElement, ...args: Listener) {
  const s = sources.get(this);
  if (s?.busy) s.listeners.push(args);
  listen.apply(this, args);
} as typeof listen;
let simulated = false;
// jsdom و happy-dom (تست پروژهٔ کاربر) append و innerHTML را با همین appendChild و insertBefore می‌سازند؛ مرورگر نه
if (typeof document !== "undefined") {
  const probe = document.createElement("div");
  let emulated = false;
  probe.appendChild = probe.insertBefore = ((n: Node) => { emulated = true; return n; }) as never;
  probe.append(document.createElement("i"));
  probe.innerHTML = "<i></i>";
  simulated = emulated;
  if (emulated) {
    const quiet = <T>(el: HTMLElement, run: () => T): T => {
      const s = sources.get(el), was = s?.busy;
      if (s) s.busy = true;
      try { return run(); } finally { if (s) s.busy = !!was; }
    };
    for (const k of ["append", "prepend", "replaceChildren", "insertAdjacentHTML", "insertAdjacentElement", "innerHTML"]) {
      let p: object | null = NativeBase.prototype;
      while (p && !Object.getOwnPropertyDescriptor(p, k)) p = Object.getPrototypeOf(p);
      const d = p && Object.getOwnPropertyDescriptor(p, k);
      if (!d) continue;
      Object.defineProperty(HTMLBase.prototype, k, d.set
        ? { ...d, set(this: HTMLElement, v: unknown) { quiet(this, () => d.set!.call(this, v)); } }
        : { ...d, value(this: HTMLElement, ...args: unknown[]) { return quiet(this, () => d.value.apply(this, args)); } });
    }
  }
}

// ---------- فرزندانی که کاربر گذاشته است ----------
/*
 * عنصرها هنگام ساخته شدن فرزندان خود را می‌خوانند (<option> در kashi-select) یا به بخش‌های داخلی می‌برند (متن دیالوگ). فریمورک از
 * این خبر ندارد: v-for، {#each}، *ngFor و map در React هر وقت داده از سرور برسد، روی همان گره‌ها کار می‌کنند.
 * اینجا فهرست منطقی فرزندان نگه داشته می‌شود؛ گرهٔ تازه کنار همسایه‌اش می‌نشیند و عنصری که فرزندانش را یک بار می‌خواند از نو ساخته
 * می‌شود، با همان مقدار، فوکوس و شنونده‌ها. عنصری که فرزندانش را فقط جابه‌جا می‌کند (static live = true) ساخته نمی‌شود.
 */
/** getter خود مرورگر؛ پدر و همسایهٔ گره‌های کاربر پایین‌تر پوشانده می‌شود */
const getter = (key: "parentNode" | "nextSibling") => {
  let p: object | null = typeof document === "undefined" ? null : document.createComment("");
  while (p) {
    const get = Object.getOwnPropertyDescriptor(p, key)?.get as ((this: Node) => ChildNode | null) | undefined;
    if (get) return (n: Node) => get.call(n);
    p = Object.getPrototypeOf(p);
  }
  return (n: Node) => n[key] as ChildNode | null;
};
const up = getter("parentNode") as (n: Node) => ParentNode | null;
const beside = getter("nextSibling");
/*
 * Angular، Lit، Solid، Alpine و Preact هنگام تغییر از خود گره می‌پرسند پدر و همسایه‌ات کیست. گره شاید در بخش داخلی عنصر یا کنار گذاشته
 * شده باشد؛ جواب باید همان ترتیبی باشد که کاربر نوشته است، وگرنه فهرست جابه‌جا نمی‌شود یا ساختار عنصر پاک می‌شود.
 */
const homes = new WeakMap<Node, HTMLElement>();
/** یک عنصر دارد خودش را می‌سازد (شاید درونِ دیگری: منوی دکمهٔ دوبخشی)؛ گره‌ها در این مدت جواب واقعی مرورگر را می‌دهند */
let working = 0;
const homeOf = (n: Node, beside = false) => {
  if (working) return null;
  const el = homes.get(n), s = el && outside(el);
  // جای فرزند عنصر live همان است که در صفحه دیده می‌شود (پدرش داخل دیالوگ است)؛ فقط ترتیبش را از فهرست کاربر می‌گیرد
  return el && s && s.kids.includes(n as ChildNode) && (beside || !s.live || !solid(n)) ? { el, s } : null;
};
const toNode = (list: (Node | string)[]) => {
  if (list.length === 1 && typeof list[0] !== "string") return list[0];
  const f = document.createDocumentFragment();
  for (const n of list) f.appendChild(typeof n === "string" ? document.createTextNode(n) : n);
  return f;
};
const step = (n: Node, by: number) => { const h = homeOf(n, true); return h && (h.s.kids[h.s.kids.indexOf(n as ChildNode) + by] ?? null); };
const find = (n: Node, key: string) => { let p: object | null = Object.getPrototypeOf(n); while (p && !Object.getOwnPropertyDescriptor(p, key)) p = Object.getPrototypeOf(p); return p && Object.getOwnPropertyDescriptor(p, key); };
const seen = (key: string, get: (n: Node) => unknown) => ({ configurable: true, get(this: Node) { return homeOf(this, key !== "parentNode") ? get(this) : find(this, key)?.get?.call(this); } });
const does = (key: string, run: (h: { el: HTMLElement }, n: ChildNode, args: (Node | string)[]) => void) => ({
  configurable: true, writable: true,
  value(this: ChildNode, ...args: (Node | string)[]) { const h = homeOf(this); return h ? run(h, this, args) : find(this, key)?.value.apply(this, args); },
});
const VIEW: PropertyDescriptorMap = {
  parentNode: seen("parentNode", (n) => homes.get(n)),
  nextSibling: seen("nextSibling", (n) => step(n, 1)),
  previousSibling: seen("previousSibling", (n) => step(n, -1)),
  before: does("before", ({ el }, n, args) => { el.insertBefore(toNode(args), n); }),
  after: does("after", ({ el }, n, args) => { const node = toNode(args); let next = step(n, 1); while (next && next === node) next = step(next, 1); el.insertBefore(node, next); }),
  remove: does("remove", ({ el }, n) => { el.removeChild(n); }),
  replaceWith: does("replaceWith", ({ el }, n, args) => { el.insertBefore(toNode(args), n); el.removeChild(n); }),
};
function claim(el: HTMLElement, s: Sources) {
  // happy-dom مسیر رویداد را از همین parentNode می‌سازد؛ آنجا فقط نشانه‌های فریمورک
  for (const n of s.kids) {
    if (homes.get(n) === el || (simulated && solid(n))) continue;
    homes.set(n, el);
    if (!Object.prototype.hasOwnProperty.call(n, "replaceWith")) Object.defineProperties(n, VIEW);
  }
}

type Listener = Parameters<HTMLElement["addEventListener"]>;
interface Look { nodes: ChildNode[]; attrs: Map<string, string>; built?: ChildNode[]; builtAttrs?: Map<string, string> }
interface Sources {
  kids: ChildNode[];
  live: boolean;
  busy: boolean;
  /** شکل هر گره پیش و پس از ساخته شدن، تا تزیین‌های عنصر پیش از خواندن دوباره برداشته شود */
  looks: Map<Element, Look>;
  stash: DocumentFragment | null;
  fields: Record<string, unknown>;
  listeners: Listener[];
  /** propertyهایی که پس از ساخته شدن داده شده‌اند */
  sets: Map<string, unknown>;
  first: Record<string, unknown>;
  watch: MutationObserver | null;
  heard: MutationCallback;
  queued: boolean;
  remake: () => void;
}
const sources = new WeakMap<Node, Sources>();
const looks = new WeakMap<Element, Look>();
const STATE = ["value", "open", "page", "checked"];
/** تغییر از بیرون آمده است، نه از ساخته شدن خود عنصر */
const outside = (el: HTMLElement) => {
  const s = sources.get(el);
  return s && !s.busy && (el.constructor as { slotted?: boolean }).slotted ? s : null;
};
/** <template x-for> در Alpine؛ خودش فرزند نیست، دستور ساختن فرزند است */
const recipe = (n: Element) => n.localName === "template" && (n.hasAttribute("x-for") || n.hasAttribute("x-if"));
/** عنصر یا متن؛ نشانه‌های فریمورک (توضیح، متن خالی) و فاصلهٔ میان تگ‌ها چیزی نمی‌گویند */
const solid = (n: Node) => (n.nodeType === 1 && !recipe(n as Element)) || (n.nodeType === 3 && !!n.nodeValue?.trim());
/** نشانه‌ای که Svelte و Vue گرهٔ تازه را پیش از آن می‌گذارند؛ فاصلهٔ میان تگ‌های HTML نشانه نیست */
const mark = (n: Node) => n.nodeType === 8 || (n.nodeType === 3 && !n.nodeValue);
const same = (a: unknown, b: unknown) => a === b || (typeof a === "object" && JSON.stringify(a) === JSON.stringify(b));
const attrsOf = (el: Element) => new Map([...el.attributes].map((a) => [a.name, a.value]));
const later = (el: HTMLElement, s: Sources) => {
  if (s.queued) return;
  s.queued = true;
  queueMicrotask(() => { if (el.isConnected && sources.get(el) === s) s.remake(); });
};

function place(el: HTMLElement, s: Sources, node: Node, before: Node | null, native: (n: Node, b: Node | null) => void) {
  const nodes = (node.nodeType === 11 ? [...node.childNodes] : [node]) as ChildNode[];
  const empty = !s.kids.some(solid);
  // insertBefore(node, node) در مرورگر یعنی سر جای خودش
  while (before && nodes.includes(before as ChildNode)) before = s.kids[s.kids.indexOf(before as ChildNode) + 1] ?? null;
  s.kids = s.kids.filter((k) => !nodes.includes(k));
  const at = before ? s.kids.indexOf(before as ChildNode) : -1;
  const last = s.kids[s.kids.length - 1];
  const near = before ?? (last ? beside(last) : null), home = (before ?? last) && up((before ?? last)!);
  s.kids.splice(at < 0 ? s.kids.length : at, 0, ...nodes);
  if (home && home !== el) home.insertBefore(node, near);
  else native(node, home ? near : null);
  claim(el, s);
  if (nodes.some(solid) && (!s.live || empty || nodes.some((n) => (n as Element).hasAttribute?.("slot")))) later(el, s);
}

/**
 * کار خود عنصر پس از ساخته شدن (ویژگی یا property تازه، تغییر زبان). گره‌هایی که اینجا می‌سازد فرزند کاربر نیستند؛
 * بدون این، فیلد تازه‌ای که کنار نشانهٔ Vue و Svelte می‌نشیند فرزند شمرده می‌شد و با ساخته شدن بعدی دو تا می‌شد.
 */
function quiet<T>(el: HTMLElement, work: () => T): T {
  const s = sources.get(el);
  if (!s || s.busy) return work();
  const before = s.watch?.takeRecords();
  if (before?.length) s.heard(before, s.watch!);
  s.busy = true;
  working++;
  try { return work(); } finally { working--; s.busy = false; s.watch?.takeRecords(); }
}

/** connectedCallback را اجرا می‌کند و به یاد می‌سپارد عنصر با فرزندانش چه کرده است */
function building(el: HTMLElement, build: () => void) {
  const known = sources.get(el);
  if (known) {
    if (known.queued) return known.remake();
    return quiet(el, build);
  }
  const ctor = el.constructor as { slotted?: boolean; live?: boolean };
  const me = el as unknown as Record<string, unknown>;
  const kids = [...el.childNodes], live = !!ctor.live;
  const s: Sources = { kids, live, busy: true, looks: new Map(), stash: null, fields: {}, listeners: [], sets: new Map(), first: {}, watch: null, heard: () => {}, queued: false, remake: () => {} };
  sources.set(el, s);
  if (!ctor.slotted) { working++; try { return build(); } finally { working--; s.busy = false; } }
  const copy = (v: unknown) => (Array.isArray(v) ? [...v] : v instanceof Set ? new Set(v) : v instanceof Map ? new Map(v) : v);
  for (const [k, v] of Object.entries(el)) s.fields[k] = copy(v);
  // درون عنصرهای دیگر کاشی به خودشان مربوط است
  const all: ChildNode[] = [];
  const collect = (list: Iterable<ChildNode>, deep: boolean) => {
    for (const n of list) {
      all.push(n);
      if (n.nodeType !== 1) continue;
      // عنصر تودرتو (منوی داخل دکمهٔ دوبخشی) همان گره را می‌آراید؛ شکل اصلی گره یکی است و هر دو همان را می‌بینند
      const e = n as Element, look: Look = looks.get(e) ?? { nodes: [], attrs: new Map() };
      const built = look.built ?? [];
      const dressed = built.length === n.childNodes.length && built.some((c) => !look.nodes.includes(c)) && built.every((c, i) => c === n.childNodes[i]);
      if (!dressed) { look.nodes = [...n.childNodes]; look.attrs = attrsOf(e); }
      looks.set(e, look);
      s.looks.set(e, look);
      if (deep && !n.nodeName.includes("-")) collect(n.childNodes, deep);
    }
  };
  collect(kids, !live);
  // شنونده‌ای که عنصر روی فرزند کاربر می‌گذارد (دکمهٔ بازکنندهٔ منو) با ساخته شدن دوباره نباید دو تا شود
  let proto = Object.getPrototypeOf(NativeBase.prototype) as EventTarget;
  while (!Object.prototype.hasOwnProperty.call(proto, "addEventListener")) proto = Object.getPrototypeOf(proto);
  const add = proto.addEventListener, onKids: [EventTarget, Listener][] = [];
  if (s.looks.size) proto.addEventListener = function (this: EventTarget, ...args: Listener) {
    if (s.looks.has(this as Element)) onKids.push([this, args]);
    return add.apply(this, args as Parameters<typeof add>);
  } as typeof add;
  const recipes = kids.filter((n) => n.nodeType === 1 && recipe(n as Element));
  for (const n of recipes) (n as Element).remove();
  working++;
  try { build(); } finally { working--; s.busy = false; if (s.looks.size) proto.addEventListener = add; }
  // Alpine قالبی را که از صفحه برود تمام‌شده می‌داند
  if (recipes.length) { s.busy = true; el.append(...recipes); s.busy = false; }
  claim(el, s);

  const targets = new Set<Node>(), roots = new Set<ChildNode>();
  for (const n of all) {
    if (el.contains(n)) continue;
    let top: Node = n;
    for (let p = up(top); p; p = up(top)) top = p;
    // عنصر کاشیِ درونی (منوی دکمهٔ دوبخشی) همین گره را پیش خودش نگه داشته است
    if (top.nodeType === 11) { if (solid(n)) targets.add(top); }
    else if (top.nodeType !== 9) roots.add(top as ChildNode);
  }
  if (roots.size) {
    s.stash = document.createDocumentFragment();
    s.stash.append(...roots);
    targets.add(s.stash);
  }
  const dressed: Element[] = [];
  for (const [n, look] of s.looks) {
    look.built = [...n.childNodes];
    look.builtAttrs = attrsOf(n);
    if (!live && el.contains(n) && (look.built.length !== look.nodes.length || look.built.some((c, i) => c !== look.nodes[i]))) dressed.push(n);
  }
  for (const k of STATE) if (k in el) s.first[k] = me[k];

  s.remake = () => {
    const now: Record<string, unknown> = {};
    // ترتیب kashi-sortable خود فرزندان‌اند، نه حالتی جدا
    for (const k of STATE) if (k in el && !(k === "value" && (ctor as { ordered?: boolean }).ordered) && (s.sets.has(k) || !same(me[k], s.first[k]))) now[k] = me[k];
    // جایی که کاربر هست ولی مقدار نیست، مثل اسلاید فعلی carousel
    const back = (el as { carry?: () => () => void }).carry?.();
    holdFocus(el, "", () => {
      s.busy = true;
      s.watch?.disconnect();
      (el as { disconnectedCallback?: () => void }).disconnectedCallback?.();
      for (const l of s.listeners) el.removeEventListener(...l);
      for (const [n, l] of onKids) n.removeEventListener(...(l as Parameters<typeof add>));
      for (const k of Object.keys(el)) if (k in s.fields) me[k] = copy(s.fields[k]); else delete me[k];
      for (const [n, look] of s.looks) undress(n, look);
      // Vue و Svelte گره را از پدر واقعی‌اش برمی‌دارند؛ گرهٔ بی‌پدر دیگر فرزند این عنصر نیست
      el.replaceChildren(...s.kids.filter((n) => up(n)));
      sources.delete(el);
      building(el, build);
      for (const [k, v] of s.sets) if (!STATE.includes(k)) me[k] = v;
      for (const [k, v] of Object.entries(now)) {
        if (same(me[k], v)) continue;
        if (settable(el, k)) me[k] = v;
        // open منو فقط خواندنی است؛ منوی باز پس از رسیدن گزینهٔ تازه باز می‌ماند
        else if (k === "open" && v && typeof me.show === "function") (me.show as () => void)();
      }
      back?.();
      const next = sources.get(el)!;
      for (const [k, v] of s.sets) next.sets.set(k, v);
    });
  };
  if (typeof MutationObserver === "undefined") return;
  s.heard = (list) => {
    let changed = false;
    for (const m of list) {
      if (m.type !== "childList") continue;
      if ([...m.removedNodes].some((n) => !up(n) && solid(n) && s.kids.includes(n as ChildNode))) changed = true;
      const next = m.nextSibling as ChildNode | null;
      if (!next || !s.kids.includes(next)) continue;
      // Svelte گرهٔ تازه را پیش از نشانهٔ خودش می‌گذارد، هر جا که آن نشانه باشد
      const nodes = ([...m.addedNodes] as ChildNode[]).filter((n) => up(n) && (s.kids.includes(n) || mark(next)));
      if (!nodes.length) continue;
      const was = s.kids.filter(solid);
      if (nodes.some((n) => solid(n) && !s.kids.includes(n) && (!live || !s.kids.some(solid) || (n as Element).hasAttribute?.("slot")))) changed = true;
      s.kids = s.kids.filter((k) => !nodes.includes(k));
      s.kids.splice(s.kids.indexOf(next), 0, ...nodes);
      claim(el, s);
      if (!live && mark(next) && s.kids.filter(solid).some((k, i) => k !== was[i])) changed = true;
    }
    if (changed || (!live && list.some((m) => {
      if (m.target !== s.stash && !dressed.includes(m.target as Element) && el.contains(m.target)) return false;
      if (dressed.includes(m.target as Element)) {
        // متن تازه‌ای که فریمورک با textContent گذاشته، قالب عنصر را هم پاک کرده است
        const { built } = s.looks.get(m.target as Element)!;
        return built!.length > 0 && !built!.some((n) => up(n) === m.target);
      }
      // عنصری که گره را از کنار دوباره به صفحه می‌آورد (آیکون ذخیره‌شده) چیزی را عوض نکرده است
      return m.type !== "childList" || m.addedNodes.length > 0 || [...m.removedNodes].some((n) => !el.contains(n));
    }))) later(el, s);
  };
  s.watch = new MutationObserver(s.heard);
  for (const t of targets) s.watch.observe(t, { childList: true, subtree: true, characterData: true, attributes: true });
  s.watch.observe(el, { childList: true, subtree: true });
}

function settable(el: object, key: string): boolean {
  for (let p = el; p; p = Object.getPrototypeOf(p)) {
    const d = Object.getOwnPropertyDescriptor(p, key);
    if (d) return Boolean(d.set || d.writable);
  }
  return true;
}

/** گره را به شکل پیش از ساخته شدن برمی‌گرداند، ولی آنچه فریمورک پس از آن عوض کرده می‌ماند */
function undress(n: Element, { nodes, attrs, built = [], builtAttrs = new Map() }: Look) {
  for (const k of new Set([...attrs.keys(), ...builtAttrs.keys()])) {
    if (attrs.get(k) === builtAttrs.get(k) || (n.getAttribute(k) ?? undefined) !== builtAttrs.get(k)) continue;
    if (attrs.has(k)) n.setAttribute(k, attrs.get(k)!);
    else n.removeAttribute(k);
  }
  if (n.nodeName.includes("-") || (built.length === nodes.length && built.every((c, i) => c === nodes[i]))) return;
  const now = [...n.childNodes], fresh = now.filter((c) => !built.includes(c));
  // textContent تازه روی گره‌ای که متنش را عنصر به جای دیگری برده بود
  if (fresh.length === now.length && (built.length || (fresh.length && nodes.every((c) => c.nodeType === 3)))) return;
  n.replaceChildren(...nodes, ...fresh.filter((c) => !nodes.includes(c)));
}

const BLOCK_TAGS: string[] = [];
const CONTENTS_TAGS: string[] = [];
const ALL_TAGS: string[] = [];
let sheet: CSSStyleSheet | null = null;
let style: HTMLStyleElement | null = null;

const FOCUS_EVENTS = ["blur", "focusout", "focus", "focusin", "change"] as const;
const swallow = (e: Event) => e.stopImmediatePropagation();
/** با این ویژگی‌ها متن فیلد عمداً عوض می‌شود؛ نوشتهٔ نیمه‌کارهٔ کاربر برگردانده نمی‌شود */
const SETS_TEXT = new Set(["value", "province", "digits"]);

/**
 * بیشتر عنصرها با عوض شدن یک ویژگی خودشان را از نو می‌سازند. اگر کاربر همان لحظه داخل عنصر باشد (فرمی که هنگام تایپ error را
 * عوض می‌کند، یا :hint در Vue)، فوکوس و نشانگر و نوشته‌اش باید بماند؛ بدون این با هر پیام خطا از فیلد بیرون می‌افتاد.
 */
function keepFocus(ctor: CustomElementConstructor) {
  const proto = ctor.prototype as { attributeChangedCallback?: (this: HTMLElement, name: string, old: string | null, next: string | null) => void };
  const changed = proto.attributeChangedCallback;
  if (!changed) return;
  proto.attributeChangedCallback = function (name, old, next) {
    // اسکریپت معمولاً پس از HTML می‌رسد: مرورگر اول برای هر ویژگی این تابع و بعد connectedCallback را صدا می‌زند. عنصری که اینجا
    // خودش را بسازد فرزندانش را نخوانده پاک می‌کند؛ connectedCallback همهٔ ویژگی‌ها را می‌خواند.
    if (held(this) || (this.isConnected && !sources.has(this) && (ctor as { slotted?: boolean }).slotted)) return;
    holdFocus(this, name, () => quiet(this, () => changed.call(this, name, old, next)));
  };
}

function holdFocus(el: HTMLElement, name: string, change: () => void) {
  const before = el.isConnected ? (document.activeElement as HTMLInputElement | null) : null;
  if (!before || before === (el as HTMLElement) || !el.contains(before)) return change();
  const tag = before.tagName;
  const cls = before.classList[0];
  const at = [...el.getElementsByTagName(tag)].indexOf(before);
  const text = /^(INPUT|TEXTAREA)$/.test(tag) && !/^(checkbox|radio|range|color|file|button|submit)$/.test(before.type);
  const typed = before.value;
  let caret: [number | null, number | null] | null = null;
  if (text) try { caret = [before.selectionStart, before.selectionEnd]; } catch { /* email و number نشانگر ندارند */ }
  // برداشتن فیلد از صفحه blur می‌فرستد؛ کاربر جایی نرفته است، پس نه فیلد و نه فرم نباید آن را ببینند
  for (const e of FOCUS_EVENTS) document.addEventListener(e, swallow, true);
  try {
    change();
    if (document.activeElement === before) return;
    const now = before.isConnected ? before : ((before.id && el.querySelector<HTMLInputElement>(`[id="${sel(before.id)}"]`)) || (el.getElementsByTagName(tag)[at] as HTMLInputElement | undefined));
    if (!now || !el.contains(now) || now.tagName !== tag || now.classList[0] !== cls) return;
    if (text && now !== before && now.value !== typed && !SETS_TEXT.has(name)) now.value = typed;
    now.focus({ preventScroll: true });
    if (caret && caret[0] !== null) try { now.setSelectionRange(caret[0], caret[1]); } catch { /* همان */ }
  } finally {
    for (const e of FOCUS_EVENTS) document.removeEventListener(e, swallow, true);
  }
}

/** ثبت عنصر، فقط در مرورگر و فقط یک بار (اگر پکیج دو بار بارگذاری شود خطا نمی‌دهد) */
export function define(tag: string, ctor: CustomElementConstructor, display: "block" | "inline" | "contents" = "inline") {
  if (typeof customElements === "undefined" || customElements.get(tag)) return;
  ALL_TAGS.push(tag);
  if (display === "block") BLOCK_TAGS.push(tag);
  if (display === "contents") CONTENTS_TAGS.push(tag);
  textProperties(ctor);
  upgradeProperties(ctor);
  keepFocus(ctor);
  customElements.define(tag, ctor);
  if (typeof document === "undefined") return;
  // در Cascade Layer و با :where تا CSS خود کاربر همیشه برنده باشد
  const rules = [
    BLOCK_TAGS.length && `:where(${BLOCK_TAGS.join(",")}) { display: block; }`,
    CONTENTS_TAGS.length && `:where(${CONTENTS_TAGS.join(",")}) { display: contents; }`,
    // display بالا قاعدهٔ hidden مرورگر را از کار می‌اندازد؛ عنصر پنهان‌شده باید پنهان بماند
    `:where(${[...BLOCK_TAGS, ...CONTENTS_TAGS].join(",")})[hidden] { display: none; }`,
    // بخش‌های داخلی که با hidden پنهان می‌شوند، حتی اگر کلاس k-* آن‌ها display داشته باشد (important داخل لایه بر CSS بیرون لایه می‌چربد)
    `:where(${ALL_TAGS.join(",")}) [hidden]:not([hidden="until-found"]) { display: none !important; }`,
  ].filter(Boolean);
  const css = `@layer kashi.elements { ${rules.join(" ")} }`;
  // ترتیب لایه‌ها را اولین جایی تعیین می‌کند که نامشان می‌آید. این استایل باید بعد از CSS صفحه خوانده شود، وگرنه لایهٔ kashi
  // را جلوتر از «@layer reset, kashi;» خود کاربر ثبت می‌کند و رنگ لینک سایت روی دکمه‌های کاشی می‌نشیند.
  // adoptedStyleSheets همیشه پس از همهٔ <style> و <link>ها حساب می‌شود، هر وقت هم که آن‌ها برسند.
  if (!sheet && !style) {
    try {
      sheet = new CSSStyleSheet();
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    } catch {
      sheet = null;
      style = document.createElement("style");
      style.dataset.kashiElements = "";
      document.head.append(style);
    }
  }
  if (sheet) sheet.replaceSync(css);
  else style!.textContent = css;
}

/**
 * React 19، Vue، Svelte و Angular هر ویژگی‌ای را که عنصر setter دارد property می‌دهند، حتی وقتی کاربر آن را مثل HTML نوشته است:
 * data='{"تهران":1200}' یا open="". متنی که به property فهرست، شیء یا بولی برسد همان معنای ویژگی HTML را دارد.
 */
/** ویژگی‌هایی که پیش‌فرضشان روشن است: false باید "false" بنویسد، برداشتن ویژگی خاموششان نمی‌کند. نام‌های دوپهلو با static on در خود کلاس */
const ON = new Set("allow-custom allow-typed area auto-scroll bank-logo closed collapsible cursor dismissible divided dots fix-digits fixed-size gregorian highlight holidays icon label-max line-numbers logo manual multiple percent photo presets preview print-button reschedule-menu revealable rotatable rounded searchable selectable-parents show-capital show-contrast show-count show-meta show-rules show-text show-value show-words signatures skip-invalid sticky template thumbnails totals words".split(" "));

function textProperties(ctor: CustomElementConstructor) {
  const observed = (ctor as { observedAttributes?: string[] }).observedAttributes ?? [];
  /*
   * React 19، Angular و Preact هر نامی را که در عنصر باشد مستقیم مقدار می‌دهند: slider.min = 0 روی getter بدون setter خطا می‌دهد و
   * sortable.label = "…" متد داخلی هم‌نام را پاک می‌کند. این نام‌ها همان ویژگی HTML را می‌گذارند. نامی هم که در عنصر نبود
   * ([label]="title" در Angular و Solid) بی‌صدا گم می‌شد؛ حالا هر ویژگی HTML یک property هم هست.
   */
  const on = (ctor as { on?: string[] }).on ?? [];
  for (const attr of observed) {
    const k = attr.replace(/-(.)/g, (_, c: string) => c.toUpperCase());
    // title، dir و ariaLabel را خود مرورگر دارد
    if (k in NativeBase.prototype) continue;
    let p = ctor.prototype;
    while (p && p !== HTMLBase.prototype && !Object.prototype.hasOwnProperty.call(p, k)) p = Object.getPrototypeOf(p);
    const d = p && p !== HTMLBase.prototype && Object.getOwnPropertyDescriptor(p, k);
    if (d && (d.set || (!d.get && typeof d.value !== "function"))) continue;
    const set = function (this: HTMLElement, v: unknown) {
      if (v === false && (ON.has(attr) || on.includes(attr))) this.setAttribute(attr, "false");
      else if (v === null || v === undefined || v === false) this.removeAttribute(attr);
      else this.setAttribute(attr, v === true ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
    };
    textWrapped.add(set);
    attributeOnly.add(set);
    Object.defineProperty(ctor.prototype, k, { configurable: true, enumerable: false, get: d ? (d.get ?? (() => d.value)) : function (this: HTMLElement) { return this.getAttribute(attr); }, set });
    // Angular نام‌های readonly و for را مثل عنصرهای خود مرورگر به readOnly و htmlFor برمی‌گرداند
    const alias = attr === "readonly" ? "readOnly" : attr === "for" ? "htmlFor" : null;
    if (alias && !(alias in ctor.prototype)) Object.defineProperty(ctor.prototype, alias, Object.getOwnPropertyDescriptor(ctor.prototype, k)!);
  }
  for (let p = ctor.prototype; p && p !== HTMLBase.prototype; p = Object.getPrototypeOf(p)) {
    for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) {
      const attr = k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), set = d.set;
      if (!set || textWrapped.has(set)) continue;
      const wrapped = function (this: HTMLElement, v: unknown) {
        outside(this)?.sets.set(k, v);
        if (typeof v === "string" && observed.includes(attr)) {
          const now = d.get?.call(this) as unknown;
          if (typeof now === "boolean" || (typeof now === "object" && now !== null) || (now == null && /^\s*[[{]/.test(v))) {
            if (attr === "value" && this.isConnected && !firstValue.has(this)) firstValue.set(this, this.getAttribute(attr));
            if (this.getAttribute(attr) === v) this.removeAttribute(attr);
            return this.setAttribute(attr, v);
          }
        }
        quiet(this, () => set.call(this, v));
      };
      textWrapped.add(wrapped);
      Object.defineProperty(p, k, { ...d, set: wrapped });
    }
  }
}
const textWrapped = new WeakSet<object>();
/** setterهایی که فقط ویژگی HTML را می‌گذارند؛ در فهرست propertyها نمی‌آیند */
export const attributeOnly = new WeakSet<object>();

/*
 * رندر سمت سرور (Nuxt، SvelteKit): اسکریپت عنصرها زودتر از hydration اجرا می‌شود و عنصرِ ساخته‌شده با HTML سرور فرق دارد.
 * پوشش Vue و Svelte روی سرور این نشانه را می‌گذارند و پس از سوار شدن کامپوننت release را صدا می‌زنند؛ ساختن تا آن لحظه صبر می‌کند.
 */
const HOLD = "data-kashi-ssr";
let holding = false;
/** پوشش فریمورک، پیش از ثبت اولین عنصر */
export function holdForHydration() {
  if (holding || typeof document === "undefined") return;
  holding = true;
  // جزیره‌ای که هیچ‌وقت hydrate نمی‌شود (Astro بدون client:*) هم باید زنده شود
  const rest = () => setTimeout(() => document.querySelectorAll<HTMLElement>(`[${HOLD}]`).forEach(release), 5000);
  if (document.readyState === "complete") rest();
  else addEventListener("load", rest, { once: true });
}
/** کامپوننت سوار شد؛ عنصر از HTML سرور ساخته می‌شود */
export function release(el: HTMLElement) {
  if (!el.hasAttribute?.(HOLD)) return;
  el.removeAttribute(HOLD);
  if (el.isConnected) (el as { connectedCallback?: () => void }).connectedCallback?.();
}
const held = (el: HTMLElement) => holding && el.hasAttribute(HOLD);

/**
 * ویژگی‌هایی که پیش از ثبت عنصر با JavaScript گذاشته شده‌اند (مثلاً Vue، یا element.data پیش از بارگذاری تنبل)
 * روی خود نمونه می‌نشینند و setter کلاس را می‌پوشانند؛ پیش از اولین اتصال، از نمونه برداشته و دوباره از setter گذاشته می‌شوند.
 */
function upgradeProperties(ctor: CustomElementConstructor) {
  const setters = new Set<string>();
  for (let p = ctor.prototype; p && p !== HTMLBase.prototype; p = Object.getPrototypeOf(p)) {
    for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) if (d.set) setters.add(k);
  }
  const connected = ctor.prototype.connectedCallback as (() => void) | undefined;
  const original = connected && function (this: HTMLElement) { building(this, () => connected.call(this)); };
  ctor.prototype.connectedCallback = function (this: HTMLElement & Record<string, unknown>) {
    if (held(this)) return;
    for (const k of setters) {
      if (!Object.prototype.hasOwnProperty.call(this, k)) continue;
      const v = this[k];
      delete this[k];
      this[k] = v;
    }
    if (!original) return;
    if (waiting.has(this)) return flush(this);
    if (!(ctor as { slotted?: boolean }).slotted || complete.has(this) || this.childNodes.length || document.readyState === "loading") {
      complete.add(this);
      return original.call(this);
    }
    complete.add(this);
    waitForChildren(this, ctor, original);
  };
}

/** عنصرهایی که منتظر فرزندانشان‌اند، با کاری که باید انجام شود */
const waiting = new WeakMap<HTMLElement, () => void>();
const flush = (el: HTMLElement) => waiting.get(el)?.();

/**
 * Angular (و هر کدی که اول عنصر خالی را به صفحه وصل می‌کند) فرزندان را پس از connectedCallback می‌گذارد؛
 * اگر همان لحظه ساخته شود، متن و بخش‌ها بیرون قالب می‌مانند. ساختن تا پایان همین کار (microtask) عقب می‌افتد، پیش از نقاشی صفحه.
 * فقط عنصرهایی که فرزند می‌گیرند (static slotted = true) صبر می‌کنند؛ بقیه مثل فیلدها همان لحظه ساخته می‌شوند.
 * اگر پیش از آن متد یا ویژگی عنصر خوانده شود (مثل dialog.show() یا querySelector)، همان موقع ساخته می‌شود.
 */
function waitForChildren(el: HTMLElement & Record<string, unknown>, ctor: CustomElementConstructor, build: () => void) {
  const shims: string[] = [];
  const run = () => {
    if (!waiting.delete(el)) return;
    for (const k of shims) delete el[k];
    if (el.isConnected) build.call(el);
    else complete.delete(el);
  };
  waiting.set(el, run);
  const shim = (k: string, set?: (v: unknown) => void) => {
    if (Object.prototype.hasOwnProperty.call(el, k)) return;
    shims.push(k);
    Object.defineProperty(el, k, {
      configurable: true,
      get() {
        run();
        return el[k];
      },
      set: set && ((v) => set.call(el, v)),
    });
  };
  for (let p = ctor.prototype; p && p !== HTMLBase.prototype; p = Object.getPrototypeOf(p)) {
    for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) {
      if (k !== "constructor" && !k.endsWith("Callback") && (typeof d.value === "function" || d.get)) shim(k, d.set);
    }
  }
  // کدی که بلافاصله پس از append داخل عنصر را می‌خواند، مثل قبل قالب کامل را می‌بیند
  shim("querySelector");
  shim("querySelectorAll");
  queueMicrotask(run);
}

/**
 * فرزندان عنصر را پس از خوانده شدن کامل HTML در اختیار cb می‌گذارد.
 * اگر اسکریپت بدون type="module" در <head> باشد، عنصر پیش از فرزندانش به صفحه وصل می‌شود.
 */
export function afterParse(cb: () => void) {
  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", cb, { once: true });
  else cb();
}

// ---------- زبان ----------
type Digits = "fa" | "latin";
const LOCALE: { locale: KashiLocale; messages: KashiMessages; digits: Digits } = { locale: "fa", messages: faMessages, digits: "fa" };

/**
 * زبان متن‌های داخلی همهٔ عنصرها: setLocale("en") برچسب دکمه‌ها، متن صفحه‌خوان، پیام‌های خطا، نام ماه‌ها و ارقام را انگلیسی می‌کند.
 * بالای صفحه و بعد از import صدا بزنید؛ عنصرهایی که ساخته شده‌اند هم به‌روز می‌شوند. با messages هر متنی را عوض کنید.
 */
export function setLocale(locale: KashiLocale, { messages, digits }: { messages?: KashiMessagesInput; digits?: Digits } = {}) {
  const before = { ...LOCALE };
  LOCALE.locale = locale;
  LOCALE.messages = getMessages(locale, messages);
  LOCALE.digits = digits ?? (locale === "en" ? "latin" : "fa");
  if (messages || before.locale !== locale || before.digits !== LOCALE.digits) relocalize();
}
/** import پیش از setLocale اجرا می‌شود و عنصرهای داخل HTML همان لحظه ساخته شده‌اند؛ با زبان تازه دوباره ساخته می‌شوند */
function relocalize() {
  if (typeof document === "undefined" || !ALL_TAGS.length) return;
  for (const el of document.querySelectorAll<HTMLElement>(ALL_TAGS.join(","))) {
    const s = sources.get(el);
    // نوشتهٔ نیمه‌کارهٔ کاربر از زبان برچسب‌ها مهم‌تر است
    if (!s || !el.isConnected || typed.has(el) || el.contains(document.activeElement)) continue;
    const own = (el as { relocale?: () => void }).relocale;
    if (own) own.call(el);
    else if ((el.constructor as { slotted?: boolean }).slotted) s.remake();
    else {
      const me = el as unknown as Record<string, unknown>;
      const now = STATE.filter((k) => k in el && settable(el, k)).map((k) => [k, me[k]] as const);
      (el as { disconnectedCallback?: () => void }).disconnectedCallback?.();
      (el as { connectedCallback?: () => void }).connectedCallback?.();
      for (const [k, v] of now) if (!same(me[k], v)) me[k] = v;
    }
  }
}
/** عنصرهایی که کاربر در آن‌ها چیزی نوشته یا انتخاب کرده است */
const typed = new WeakSet<Element>();
if (typeof document !== "undefined") document.addEventListener("input", (e) => {
  for (let n = e.target as Element | null; n; n = n.parentElement) if (sources.has(n as HTMLElement)) typed.add(n);
}, true);
/** ارقام پیش‌فرض زبان فعلی */
export const localeDigits = () => LOCALE.digits;
/** فرهنگ متن‌های فعلی */
export const msg = () => LOCALE.messages;
/** زبان فعلی */
export const lang = () => LOCALE.locale;
/** ارقام عنصر: ویژگی digits، وگرنه پیش‌فرض زبان */
export const digitsOf = (el: Element): Digits => {
  const a = el.getAttribute("digits");
  return a === "latin" || a === "fa" ? a : LOCALE.digits;
};
/** عدد با ارقام همان عنصر */
export const num = (el: Element, v: number | string) => (digitsOf(el) === "fa" ? toFaDigits(String(v)) : String(v));
/** نام ماه‌ها و روزهای شمسی به زبان فعلی */
export const calendarNames = () => {
  const en = LOCALE.locale === "en";
  return { months: en ? JALALI_MONTHS_EN : JALALI_MONTHS, weekdays: en ? WEEKDAYS_EN : WEEKDAYS, weekdaysShort: en ? WEEKDAYS_SHORT_EN : WEEKDAYS_SHORT, friday: en ? "Friday" : "جمعه" };
};

let counter = 0;
/** شناسهٔ یکتا برای اتصال برچسب، راهنما و خطا */
export const uid = (prefix: string) => `${prefix}-${(++counter).toString(36)}`;

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
/** متن امن برای قرار دادن در HTML */
export const esc = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]);
/** مقدار امن داخل انتخاب‌گر ویژگی ["..."]؛ CSS.escape در محیط‌های بدون CSS (SSR، happy-dom قدیمی) نیست */
export const sel = (value: unknown) => String(value ?? "").replace(/["\\]/g, "\\$&");

/** ویژگی بولی: حضورش یعنی true، مگر «false» */
export const bool = (el: Element, name: string, fallback = false) => {
  const v = el.getAttribute(name);
  return v === null ? fallback : v !== "false";
};

/**
 * فوکوس واقعاً از box بیرون رفته است؟ کلیک روی دکمه در Safari به خود دکمه فوکوس نمی‌دهد و relatedTarget نزدیک‌ترین والد فوکوس‌پذیر می‌شود
 * (مثل <main tabindex="-1">)؛ آن بیرون رفتن نیست، وگرنه پنجره پیش از رسیدن کلیک بسته می‌شود و انتخاب کاربر گم می‌شود.
 */
export const focusLeft = (box: Node | null | undefined, next: EventTarget | null) =>
  !!next && !box?.contains(next as Node) && !(box && (next as Node).contains(box));

/** پس از ساختن دوبارهٔ محتوا، فوکوس را به اولین عنصر فعالِ این انتخابگرها برمی‌گرداند تا کاربر صفحه‌کلید به اول صفحه پرت نشود */
export function returnFocus(root: Element, ...selectors: string[]) {
  for (const s of selectors) {
    const el = root.querySelector<HTMLElement>(s);
    if (el && !(el as HTMLButtonElement).disabled) return el.focus();
  }
}

/** رویداد سفارشی که بالا می‌رود و از مرز عناصر هم رد می‌شود */
export function emit<T>(el: Element, type: string, detail: T) {
  el.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
}

export const svg = (body: string, strokeWidth = 1.7, mirror = false) =>
  `<svg${mirror ? ' data-k-mirror=""' : ""} viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  close: svg('<path d="m5 5 10 10M15 5 5 15"/>'),
  info: svg('<circle cx="10" cy="10" r="7.5"/><path d="M10 13.5V9.5M10 6.5h.01"/>'),
  success: svg('<circle cx="10" cy="10" r="7.5"/><path d="m6.75 10 2.25 2.25 4.25-4.5"/>'),
  warning: svg('<path d="M8.6 3.4 2.4 14a1.6 1.6 0 0 0 1.4 2.4h12.4a1.6 1.6 0 0 0 1.4-2.4L11.4 3.4a1.6 1.6 0 0 0-2.8 0Z"/><path d="M10 7.5v3.25M10 13.5h.01"/>'),
  error: svg('<circle cx="10" cy="10" r="7.5"/><path d="M10 6.5v4M10 13.5h.01"/>'),
  copy: svg('<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/>'),
  check: svg('<path d="m5 10.5 3.2 3L15 7"/>', 2),
  calendar: svg('<rect x="3" y="4.5" width="14" height="12.5" rx="2"/><path d="M3 8.5h14M7 3v3M13 3v3"/>'),
  prev: svg('<path d="m12 5-5 5 5 5"/>', 1.7, true),
  next: svg('<path d="m8 5 5 5-5 5"/>', 1.7, true),
};

export interface FieldOptions {
  id: string;
  label?: string | null;
  required?: boolean;
  optional?: string | null;
  /** کادر کنترل، مثل <div class="k-input">…</div> */
  control: string;
}

/** قالب مشترک برچسب + کنترل؛ ردیف راهنما و خطا را setMessages می‌سازد */
export function fieldHTML({ id, label, required, optional, control }: FieldOptions): string {
  const labelRow = label
    ? `<div class="k-field__label-row"><label class="k-label" for="${id}">${esc(label)}${required ? '<span class="k-label__required" aria-hidden="true">*</span>' : ""}${optional ? `<span class="k-label__optional">${esc(optional)}</span>` : ""}</label></div>`
    : "";
  return `<div class="k-field">${labelRow}${control}</div>`;
}

/**
 * خطا و راهنمای زیر فیلد را به‌روز می‌کند و aria-invalid و aria-describedby کنترل را با آن‌ها همگام نگه می‌دارد.
 * extra شناسه‌های دیگری است که کنترل را توصیف می‌کنند، مثل نام بانک.
 */
export function setMessages(field: Element, control: HTMLElement, id: string, error: string | null, hint: string | null, extra?: string | null) {
  field.querySelector(":scope > .k-field__hint-row")?.remove();
  if (error) field.setAttribute("data-invalid", "");
  else field.removeAttribute("data-invalid");
  if (error || hint) {
    const row = document.createElement("div");
    row.className = "k-field__hint-row";
    row.innerHTML = `<div class="k-field__hints">${error ? `<p class="k-hint k-hint--error" id="${id}-error">${esc(error)}</p>` : ""}${hint ? `<p class="k-hint" id="${id}-hint">${esc(hint)}</p>` : ""}</div>`;
    field.append(row);
  }
  const by = [extra, error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ");
  if (by) control.setAttribute("aria-describedby", by);
  else control.removeAttribute("aria-describedby");
  if (error) control.setAttribute("aria-invalid", "true");
  else control.removeAttribute("aria-invalid");
  const box = control.closest(".k-input, .k-select, .k-otp");
  if (box?.classList.contains("k-input")) {
    if (error) box.setAttribute("data-state", "invalid");
    else if (box.getAttribute("data-state") === "invalid") box.removeAttribute("data-state");
  }
}

/** فیلد پنهان برای ارسال مقدار خام در فرم HTML معمولی */
/** ویژگی value در آغاز؛ بعضی عنصرها مقدار تازه را در همان ویژگی می‌نویسند و با reset فرم باید مقدار آغازین برگردد */
const firstValue = new WeakMap<Element, string | null>();
export function syncHidden(host: Element, name: string | null, value: string) {
  if (!firstValue.has(host)) firstValue.set(host, host.getAttribute("value"));
  let hidden = host.querySelector<HTMLInputElement>(":scope > input[type=hidden][data-kashi-value]");
  if (!name) {
    hidden?.remove();
    return;
  }
  if (!hidden) {
    hidden = document.createElement("input");
    hidden.type = "hidden";
    hidden.dataset.kashiValue = "";
    host.append(hidden);
  }
  hidden.name = name;
  hidden.value = value;
}

/** پنجره واقعاً modal است؛ dialog بازی که در صفحه جابه‌جا شده open می‌ماند ولی دیگر روی صفحه نیست */
export function isModal(d: HTMLDialogElement) {
  if (!d.open) return false;
  try {
    return d.matches(":modal");
  } catch {
    return true;
  }
}
/** showModal که پس از جابه‌جا شدن عنصر در صفحه هم کار می‌کند (پیش‌تر InvalidStateError می‌داد و پنجره دیگر باز نمی‌شد) */
export function showModal(d: HTMLDialogElement) {
  if (isModal(d) || !d.isConnected) return;
  d.removeAttribute("open");
  d.showModal?.();
}

/**
 * پنجرهٔ باز (منو، پاپ‌اور، تقویم) را افقی داخل صفحه نگه می‌دارد: در گوشی، پنجره‌ای که از لبهٔ دکمه‌اش شروع شود ممکن است
 * از آن سوی صفحه بیرون بزند. پیش از فوکوس صدا زده شود تا مرورگر صفحه را افقی اسکرول نکند.
 */
export function keepInView(el: HTMLElement | null | undefined) {
  if (!el) return;
  // در صفحهٔ باریک برگهٔ پایین صفحه می‌شود و جابه‌جایی افقی لازم نیست
  if (openAsSheet(el)) return;
  el.style.translate = "";
  const w = el.offsetWidth, W = document.documentElement.clientWidth || innerWidth, m = 8;
  if (!w || w > W) return;
  // وسط کادر و offsetWidth، چون انیمیشن باز شدن کادر را لحظه‌ای کوچک‌تر نشان می‌دهد
  const r = el.getBoundingClientRect(), left = (r.left + r.right - w) / 2;
  const dx = Math.max(Math.min(left, W - w - m), Math.min(m, (W - w) / 2)) - left;
  // اگر خود دکمه بیرون از دید است (داخل بخش اسکرول‌شونده)، پنجره هم با آن بیرون می‌ماند
  if (Math.abs(dx) >= 1 && Math.abs(dx) < w) el.style.translate = `${Math.round(dx)}px`;
}

export type TipPlacement = "top" | "bottom" | "start" | "end";

/**
 * راهنما را در لایهٔ بالایی مرورگر (Popover API) و با position: fixed کنار عنصر می‌گذارد تا overflow: hidden
 * هیچ والدی آن را نبرد. اگر سمت خواسته‌شده جا نداشته باشد، به سمت مقابل می‌رود و داخل صفحه می‌ماند.
 * در RTL «start» سمت راست است. مرورگر بدون Popover API همان position: fixed را می‌گیرد.
 */
export function placeTip(anchor: HTMLElement, tip: HTMLElement, placement: TipPlacement = "top") {
  const pop = tip as HTMLElement & { showPopover?: () => void };
  tip.setAttribute("data-placed", "");
  try {
    if (pop.showPopover && !tip.matches(":popover-open")) pop.showPopover();
  } catch { /* بدون پشتیبانی کامل Popover */ }
  const a = anchor.getBoundingClientRect();
  const t = tip.getBoundingClientRect();
  const rtl = getComputedStyle(anchor).direction === "rtl";
  const gap = 8, m = 8, W = document.documentElement.clientWidth || innerWidth, H = innerHeight;
  type Side = "top" | "bottom" | "left" | "right";
  let side: Side = placement === "top" || placement === "bottom" ? placement : (placement === "start") !== rtl ? "left" : "right";
  const room: Record<Side, number> = { top: a.top - gap - m, bottom: H - a.bottom - gap - m, left: a.left - gap - m, right: W - a.right - gap - m };
  const opposite: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };
  const need = side === "top" || side === "bottom" ? t.height : t.width;
  if (room[side] < need && room[opposite[side]] > room[side]) side = opposite[side];
  let x: number, y: number;
  if (side === "top" || side === "bottom") {
    x = Math.min(Math.max(a.left + a.width / 2 - t.width / 2, m), W - t.width - m);
    y = side === "top" ? a.top - gap - t.height : a.bottom + gap;
  } else {
    y = Math.min(Math.max(a.top + a.height / 2 - t.height / 2, m), H - t.height - m);
    x = side === "left" ? a.left - gap - t.width : a.right + gap;
  }
  tip.dataset.side = side;
  const px = (v: number) => `${Math.round(v)}px`;
  tip.style.setProperty("--_x", px(x));
  tip.style.setProperty("--_y", px(y));
  // پیکان رو به وسط عنصر، حتی وقتی راهنما برای ماندن در صفحه جابه‌جا شده است
  tip.style.setProperty("--_ax", px(Math.min(Math.max(a.left + a.width / 2 - x, 10), t.width - 10)));
  tip.style.setProperty("--_ay", px(Math.min(Math.max(a.top + a.height / 2 - y, 10), t.height - 10)));
}

/** زیرمنو کنار گزینه‌اش: سمت انتها (در RTL چپ)، اگر جا نبود سمت دیگر، و در گوشی روی منوی پدر و داخل صفحه */
export function placeSubmenu(item: HTMLElement, menu: HTMLElement) {
  const pop = menu as HTMLElement & { showPopover?: () => void };
  try {
    if (pop.showPopover && !menu.matches(":popover-open")) pop.showPopover();
  } catch { /* بدون پشتیبانی کامل Popover */ }
  const a = item.getBoundingClientRect();
  const w = menu.offsetWidth, h = menu.offsetHeight, m = 8;
  const W = document.documentElement.clientWidth || innerWidth, H = innerHeight;
  const left = a.left - w, right = a.right;
  const rtl = getComputedStyle(item).direction === "rtl";
  const fits = (x: number) => x >= m && x + w <= W - m;
  const [first, second] = rtl ? [left, right] : [right, left];
  const x = fits(first) ? first : fits(second) ? second : Math.min(Math.max(first, m), Math.max(m, W - w - m));
  // کنار منوی پدر، اولین گزینه هم‌تراز گزینهٔ بازکننده است؛ روی منوی پدر، زیر همان گزینه
  const y = fits(first) || fits(second) ? a.top - 7 : a.bottom + 2;
  menu.style.setProperty("--_x", `${Math.round(x)}px`);
  menu.style.setProperty("--_y", `${Math.round(Math.min(Math.max(y, m), Math.max(m, H - h - m)))}px`);
}

/**
 * سرریز یک ردیف (نوار ابزار یا زبانه‌ها): فرزندهایی که جا نمی‌شوند data-overflow می‌گیرند و CSS پنهانشان می‌کند.
 * keep همیشه دیده می‌شود (زبانهٔ فعال). خروجی، فرزندهای پنهان به ترتیب صفحه است.
 */
export function fitRow<T extends HTMLElement>(kids: T[], room: number, gap: number, moreWidth: number, keep?: Element | null): T[] {
  for (const k of kids) k.removeAttribute("data-overflow");
  const widths = kids.map((k) => {
    if (k.classList.contains("k-toolbar__spacer")) return 0;
    const s = getComputedStyle(k);
    return k.offsetWidth + (parseFloat(s.marginLeft) || 0) + (parseFloat(s.marginRight) || 0);
  });
  const total = widths.reduce((a, w) => a + w + gap, -gap);
  if (!kids.length || total <= room + 0.5) return [];
  const at = keep ? kids.indexOf(keep as T) : -1;
  let left = room - moreWidth - gap - (at >= 0 ? widths[at] + gap : 0);
  let full = false;
  const out: T[] = [];
  kids.forEach((k, i) => {
    if (i === at) return;
    if (!full && widths[i] <= left) left -= widths[i] + gap;
    else {
      full = true;
      out.push(k);
    }
  });
  // جداکنندهٔ بی‌همسایه در انتهای نوار نماند
  for (let i = kids.indexOf(out[0]) - 1; i >= 0 && kids[i].getAttribute("role") === "separator"; i--) out.unshift(kids[i]);
  for (const k of out) k.setAttribute("data-overflow", "");
  return out;
}

export function unplaceTip(tip: HTMLElement) {
  const pop = tip as HTMLElement & { hidePopover?: () => void };
  try {
    if (pop.hidePopover && tip.matches(":popover-open")) pop.hidePopover();
  } catch { /* */ }
}

/** عرضی که پنجره‌های بازشونده در آن به‌شکل برگهٔ پایین صفحه باز می‌شوند */
export const SHEET_QUERY = "(max-width: 40rem)";

/** آیا این پنجره باید برگه شود؟ data-k-sheet="never" یا "always" روی هر والد، وگرنه عرض صفحه */
export function sheetMode(el: Element): boolean {
  const pref = el.closest("[data-k-sheet]")?.getAttribute("data-k-sheet");
  if (pref === "never") return false;
  if (pref === "always") return true;
  return typeof matchMedia === "function" && matchMedia(SHEET_QUERY).matches;
}

type PopEl = HTMLElement & { showPopover?: () => void; hidePopover?: () => void };
const sheetWatch = new WeakMap<HTMLElement, MutationObserver>();
const sheetDismiss = new WeakMap<HTMLElement, (() => void) | undefined>();

// پردهٔ پشت برگه: عنصری واقعی در لایهٔ بالا که لمس را می‌گیرد. ::backdrop پاپ‌اور لمس را به صفحهٔ زیر رد می‌کند
// و ممکن بود دکمه یا پیوندی را زیرش بزند. لمس پرده برگه را می‌بندد و فوکوس به فیلد برمی‌گردد
let scrim: PopEl | null = null;
let scrimFor: HTMLElement | null = null;
let scrimWatch: MutationObserver | null = null;

function dismissSheet(el: HTMLElement) {
  const dismiss = sheetDismiss.get(el);
  if (dismiss) dismiss();
  else el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
}

function hideScrim() {
  scrimWatch?.disconnect();
  scrimWatch = null;
  scrimFor = null;
  try { if (scrim?.matches(":popover-open")) scrim.hidePopover?.(); } catch { /* */ }
}

function showScrim(el: PopEl) {
  if (typeof HTMLElement.prototype.showPopover !== "function") return;
  if (!scrim) {
    scrim = document.createElement("div") as PopEl;
    scrim.className = "k-popup-sheet-scrim";
    scrim.setAttribute("popover", "manual");
    scrim.setAttribute("aria-hidden", "true");
    // فوکوس جابه‌جا نشود و بستن «کلیک بیرون» خود کامپوننت‌ها (که فوکوس را برنمی‌گرداند) اجرا نشود
    scrim.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); });
    scrim.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (scrimFor) dismissSheet(scrimFor);
    });
  }
  if (!scrim.isConnected) document.body.append(scrim);
  scrimFor = el;
  try {
    if (!scrim.matches(":popover-open")) scrim.showPopover?.();
    // برگه باید بالای پرده باشد و لایهٔ بالا به ترتیب باز شدن است
    if (el.matches(":popover-open")) el.hidePopover?.();
    el.showPopover?.();
  } catch { /* */ }
  // برگه‌ای که از صفحه برداشته شود (پنجرهٔ شرطی React) رویدادی نمی‌دهد؛ تا باز است صفحه را می‌پاییم
  scrimWatch?.disconnect();
  scrimWatch = new MutationObserver(() => {
    if (scrimFor && (!scrimFor.isConnected || scrimFor.hidden || !scrimFor.matches(":popover-open"))) hideScrim();
  });
  scrimWatch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "popover"] });
}

function syncSheet(el: PopEl) {
  try {
    if (el.hidden) {
      if (el.matches(":popover-open")) el.hidePopover?.();
      if (scrimFor === el) hideScrim();
    } else if (typeof el.showPopover === "function") showScrim(el);
  } catch { /* مرورگر بدون Popover API: همان position: fixed */ }
}

/**
 * در صفحهٔ باریک، پنجرهٔ بازشونده (فهرست Select، تقویم، ساعت، منو…) را برگهٔ پایین صفحه می‌کند: لایهٔ بالا، پهنای کامل،
 * پردهٔ تیره که با لمس می‌بندد و گزینه‌های بلندتر برای انگشت. اگر برگه شد true برمی‌گرداند.
 * onDismiss برای لمس پرده؛ پیش‌فرض یک Escape روی خود پنجره است که پنجره‌های کاشی با آن بسته می‌شوند و فوکوس برمی‌گردد.
 */
export function openAsSheet(el: HTMLElement | null | undefined, onDismiss?: () => void): boolean {
  if (!el || !el.isConnected) return false;
  if (!sheetMode(el)) { closeSheet(el); return false; }
  if (!el.hasAttribute("data-kashi-sheet")) {
    el.setAttribute("data-kashi-sheet", "");
    if (!el.hasAttribute("popover")) { el.setAttribute("popover", "manual"); el.setAttribute("data-kashi-sheet-popover", ""); }
    // پنجره‌هایی که با hidden باز و بسته می‌شوند
    const mo = new MutationObserver(() => syncSheet(el));
    mo.observe(el, { attributes: true, attributeFilter: ["hidden"] });
    sheetWatch.set(el, mo);
  }
  sheetDismiss.set(el, onDismiss);
  syncSheet(el);
  return true;
}

/** حالت برگه را برمی‌دارد (مثلاً وقتی صفحه پهن شد) */
export function closeSheet(el: HTMLElement | null | undefined) {
  if (!el?.hasAttribute("data-kashi-sheet")) return;
  sheetWatch.get(el)?.disconnect();
  sheetWatch.delete(el);
  if (scrimFor === el) hideScrim();
  el.removeAttribute("data-kashi-sheet");
  if (el.hasAttribute("data-kashi-sheet-popover")) {
    try { if (el.matches(":popover-open")) (el as PopEl).hidePopover?.(); } catch { /* */ }
    el.removeAttribute("popover");
    el.removeAttribute("data-kashi-sheet-popover");
  }
}

/** تگ عنوان از ویژگی heading-level (۱ تا ۶) یا پیش‌فرض، به‌اضافهٔ عمق برای زیرعنوان‌ها (WCAG 1.3.1) */
export const headingTag = (el: Element, fallback: number, depth = 0) => {
  const v = parseInt(el.getAttribute("heading-level") ?? "", 10);
  return `h${Math.min(6, Math.max(1, (Number.isFinite(v) ? v : fallback) + depth))}`;
};

const unnamedWarned = new WeakSet<Element>();
/**
 * دکمهٔ فقط‌آیکون بدون نام برای صفحه‌خوان بی‌نام است (WCAG 1.1.1 و 4.1.2)؛ یک بار برای هر عنصر هشدار می‌دهد،
 * مثل هشدار <Button iconOnly> در React. نام از label، aria-label، aria-labelledby، title، متن (حتی k-sr-only) یا alt تصویر می‌آید.
 */
export function warnIfUnnamed(host: Element, inner: Element) {
  if (!host.hasAttribute("icon-only") || unnamedWarned.has(host)) return;
  if (["aria-label", "aria-labelledby", "title"].some((a) => inner.getAttribute(a)?.trim())) return;
  const text = (n: Node): string =>
    n.nodeType === 3 ? n.textContent ?? "" : n.nodeType === 1 && (n as Element).getAttribute("aria-hidden") !== "true" ? [...n.childNodes].map(text).join("") : "";
  if (text(inner).trim() || inner.querySelector('img[alt]:not([alt=""]), [role="img"][aria-label]')) return;
  unnamedWarned.add(host);
  console.warn(`[kashi] <${host.tagName.toLowerCase()} icon-only> بدون label برای صفحه‌خوان‌ها بی‌نام است؛ ویژگی label="…" بگذارید.`);
}

/** برای عنصرهایی که عنوان را یک بار می‌سازند: با تغییر heading-level، تگ عنوان‌ها را با همان ویژگی‌ها و فرزندان عوض می‌کند */
export function retagHeadings(host: Element, selector: string, fallback: number, depth = 0) {
  const t = headingTag(host, fallback, depth);
  for (const h of host.querySelectorAll(selector)) {
    if (h.tagName.toLowerCase() === t) continue;
    const n = document.createElement(t);
    for (const a of h.attributes) n.setAttribute(a.name, a.value);
    n.append(...h.childNodes);
    h.replaceWith(n);
  }
}

/**
 * فلش چپ و راست رادیو در راست‌به‌چپ: Safari برخلاف Chrome همیشه «چپ = قبلی» می‌گیرد و انتخاب برعکسِ چشم حرکت می‌کند.
 * در همهٔ مرورگرها چپ در راست‌به‌چپ یعنی گزینهٔ بعد.
 */
export function radioArrows(e: { key: string; target: EventTarget | null; defaultPrevented: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean; preventDefault(): void }) {
  const t = e.target as HTMLInputElement;
  if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (t.type !== "radio" || getComputedStyle(t).direction !== "rtl") return;
  const all = [...(t.closest("[role=radiogroup], fieldset") ?? document).querySelectorAll<HTMLInputElement>("input[type=radio]")].filter((r) => r.name === t.name && !r.disabled);
  const next = all[(all.indexOf(t) + (e.key === "ArrowLeft" ? 1 : -1) + all.length) % all.length];
  e.preventDefault();
  if (!next || next === t) return;
  next.focus();
  next.click();
}

/** عنصری که پنجره را باز کرد. Safari دکمهٔ کلیک‌شده را فوکوس نمی‌کند، پس خود کلیک هم نگاه می‌شود */
export function openerOf(): HTMLElement | null {
  const at = document.activeElement as HTMLElement | null, ev = window.event;
  const hit = ev?.type === "click" && ev.target instanceof Element ? ev.target.closest<HTMLElement>("button, a[href], [tabindex]") : null;
  return hit && (!at || at === document.body || (at !== hit && at.contains(hit))) ? hit : at;
}

const hostClasses = new WeakMap<Element, string[]>();
/** کلاس‌های کاشی روی خود عنصر؛ کلاس‌هایی که کاربر نوشته (class="mt-4") دست نمی‌خورند */
export function hostClass(el: Element, names: string) {
  const next = names.split(/\s+/).filter(Boolean);
  for (const c of hostClasses.get(el) ?? []) if (!next.includes(c)) el.classList.remove(c);
  el.classList.add(...next);
  hostClasses.set(el, next);
}

// دکمهٔ «پاک کردن فرم» (type="reset") فقط فیلدهای بومی را برمی‌گرداند؛ مقدار پنهان عنصرهای کاشی می‌ماند و فرم مقدار قدیمی را می‌فرستاد
if (typeof document !== "undefined") {
  document.addEventListener("reset", (e) => {
    if (e.defaultPrevented) return;
    const form = e.target as HTMLFormElement;
    // پس از پاک شدن فیلدهای بومی
    queueMicrotask(() => setTimeout(() => {
      const hosts = new Set<HTMLElement>();
      for (const c of [...form.elements]) {
        let host: HTMLElement | null = null;
        for (let n: HTMLElement | null = c as HTMLElement; n && n !== form; n = n.parentElement) {
          if (n instanceof HTMLBase && ((n.constructor as { observedAttributes?: string[] }).observedAttributes ?? []).includes("value")) host = n;
        }
        if (host) hosts.add(host);
      }
      for (const h of hosts as Set<HTMLElement & { value?: unknown; startValue?: () => string; attributeChangedCallback(n: string, o: string | null, v: string | null): void }>) {
        const now = h.getAttribute("value"), first = firstValue.has(h) ? firstValue.get(h)! : now;
        if (h.startValue && first === null) h.value = h.startValue();
        else if (now === first) h.attributeChangedCallback("value", "\u0000", first);
        else if (first === null) h.removeAttribute("value");
        else h.setAttribute("value", first);
      }
    }));
  });
}
