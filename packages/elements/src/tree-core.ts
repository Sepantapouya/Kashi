// تیک‌های درخت، مشترک بین kashi-tree-view و kashi-tree-select: مقدار همیشه از روی برگ‌های تیک‌خورده ساخته می‌شود
import { svg } from "./base.js";

interface Node<N> {
  id: string;
  disabled?: boolean;
  children?: N[];
}
type Kids<N> = (n: N) => N[] | undefined;

const CHECK = svg('<path d="m5 10.5 3.2 3L15 7"/>', 2);
const DASH = svg('<path d="M5.5 10h9"/>', 2.2);

/** نشانهٔ داخل جعبهٔ گره */
export const checkMark = (state: boolean | "mixed") => (state === true ? CHECK : state === "mixed" ? DASH : "");

/** برگ‌های یک گره (گرهٔ بدون زیرشاخهٔ شناخته‌شده خودش برگ است) */
export function leavesOf<N extends Node<N>>(n: N, kids: Kids<N>): N[] {
  const c = kids(n);
  return c?.length ? c.flatMap((x) => leavesOf(x, kids)) : [n];
}

/** برگ‌های تیک‌خورده؛ گره‌ای که در مقدار است همهٔ برگ‌هایش را تیک می‌زند */
export function checkedLeaves<N extends Node<N>>(items: N[], value: readonly string[], kids: Kids<N>): Set<string> {
  const out = new Set<string>();
  const want = new Set(value);
  const walk = (ns: N[], inh: boolean) => {
    for (const n of ns) {
      const on = inh || want.has(n.id);
      const c = kids(n);
      if (c?.length) walk(c, on);
      else if (on) out.add(n.id);
    }
  };
  walk(items, false);
  return out;
}

export function checkState<N extends Node<N>>(n: N, leaves: ReadonlySet<string>, kids: Kids<N>): boolean | "mixed" {
  const all = leavesOf(n, kids);
  const on = all.filter((l) => leaves.has(l.id)).length;
  return on === 0 ? false : on === all.length ? true : "mixed";
}

/** مقدار از روی برگ‌ها؛ strategy: child | parent | all */
export function checkedValue<N extends Node<N>>(items: N[], leaves: ReadonlySet<string>, strategy: string | null, kids: Kids<N>): string[] {
  const out: string[] = [];
  const walk = (ns: N[]) => {
    for (const n of ns) {
      const c = kids(n);
      if (!c?.length) {
        if (leaves.has(n.id)) out.push(n.id);
        continue;
      }
      const s = checkState(n, leaves, kids);
      if (s === true && (strategy === "parent" || strategy === "all")) out.push(n.id);
      if (s !== false && !(s === true && strategy === "parent")) walk(c);
    }
  };
  walk(items);
  return out;
}

/** تیک گره را روی همان مجموعه عوض می‌کند و می‌گوید برداشته شد یا نه. برگ غیرفعال دست نمی‌خورد */
export function toggleLeaves<N extends Node<N>>(n: N, leaves: Set<string>, kids: Kids<N>): boolean {
  const enabled = leavesOf(n, kids).filter((l) => !l.disabled);
  const off = enabled.length > 0 && enabled.every((l) => leaves.has(l.id));
  for (const l of enabled) off ? leaves.delete(l.id) : leaves.add(l.id);
  return off;
}
