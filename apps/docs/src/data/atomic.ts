// لایهٔ هر کامپوننت در دیزاین اتمیک (Brad Frost). لایه انتخاب ماست و دستی نوشته می‌شود؛ ولی «از چه ساخته شده» و
// «کجا به کار رفته» از کد خود پکیج درمی‌آید: import بین فایل‌ها (registry.ts) و کلاس‌های k-* داخل هر فایل.
// صفحهٔ کامپوننت تازه بدون لایه، بیلد را نگه می‌دارد (levelOf).
import { registryItems } from "./registry";
import { nav } from "./nav";

export type Level = "atom" | "molecule" | "organism" | "helper";
export const LEVELS: Record<Level, { label: string; plural: string; text: string }> = {
  atom: { label: "اتم", plural: "اتم‌ها", text: "یک کنترل یا نشانه که اگر بشکنیدش دیگر به کاری نمی‌آید." },
  molecule: { label: "مولکول", plural: "مولکول‌ها", text: "چند اتم که با هم یک کار مشخص انجام می‌دهند." },
  organism: { label: "ارگانیسم", plural: "ارگانیسم‌ها", text: "بخشی کامل از صفحه که به‌تنهایی معنا دارد و وضعیت خودش را نگه می‌دارد." },
  helper: { label: "ابزار", plural: "ابزارها", text: "چیزی دیده نمی‌شود یا فقط رفتار و چیدمان می‌دهد؛ در لایه‌ها جا نمی‌گیرد." },
};

const LIST: Record<Level, string[]> = {
  atom: [
    "components/button", "components/input", "components/checkbox", "components/radio", "components/switch", "components/slider", "components/rating",
    "components/badge", "components/avatar", "components/divider", "components/progress", "components/meter", "components/skeleton", "components/tooltip",
    "components/copy-button", "components/fab", "components/gauge", "components/link", "components/qr-code", "components/barcode", "components/streaming-text",
    "persian/input", "persian/money", "persian/date-tile", "persian/bank-logos",
  ],
  molecule: [
    "components/select", "components/combobox", "components/multi-select", "components/cascader", "components/tree-select", "components/number-input", "components/tag-input",
    "components/search-suggest", "components/mention-input", "components/emoji-picker", "components/color-picker", "components/swatch-group", "components/date-time-picker",
    "components/file-upload", "components/audio-player", "components/audio-recorder", "components/reasoning", "components/sources", "components/tool-call", "components/message-feedback", "components/testimonial", "components/announcement-bar", "components/barcode-scanner", "components/signature-pad", "components/inline-edit", "components/password-strength", "components/segmented-control", "components/toggle-group",
    "components/button-group", "components/split-button", "components/navigation-bar", "components/list", "components/activity-rings", "components/wheel-picker", "components/persona", "components/info-label", "components/chips", "components/toolbar", "components/tabs", "components/accordion", "components/breadcrumb", "components/pagination",
    "components/stepper", "components/table-of-contents", "components/tree-view", "components/dropdown-menu", "components/context-menu", "components/popover",
    "components/hover-card", "components/tour", "components/dialog", "components/drawer", "components/bottom-sheet", "components/alert", "components/banner",
    "components/toast", "components/result", "components/empty-state", "components/card", "components/stat-card", "components/description-list", "components/timeline",
    "components/carousel", "components/sortable", "components/charts", "components/code-block", "components/diff-viewer", "components/json-viewer",
    "persian/otp", "persian/date-picker", "persian/date-range", "persian/time-picker", "persian/month-picker", "persian/province", "persian/price-range",
    "persian/countdown", "persian/business-hours", "persian/bank-card", "persian/text-fix", "persian/activity-heatmap", "persian/iran-map",
  ],
  organism: [
    "components/form", "components/navbar", "components/side-nav", "components/command-palette", "components/table", "components/pivot-table", "components/data-import", "components/org-chart", "components/approval-card", "components/product-card", "components/pricing-card", "components/site-footer", "components/filter-builder", "components/transfer-list",
    "components/kanban", "components/scheduler", "components/event-calendar", "components/gantt", "components/notifications", "components/chat", "components/chat-composer",
    "components/rich-text", "components/image-cropper", "components/gallery",
    "persian/address", "persian/appointment", "persian/invoice", "persian/receipt",
  ],
  helper: ["components/virtual-list", "components/infinite-scroll", "components/splitter", "persian/utilities"],
};
const LEVEL = new Map((Object.keys(LIST) as Level[]).flatMap((l) => LIST[l].map((k) => [k, l] as const)));

/** «components/button» از نشانی صفحه، در هر دو زبان */
export const keyOf = (href: string) => /\/docs\/((?:components|persian)\/[\w-]+)/.exec(href)?.[1];
const pages = new Map(nav.flatMap((g) => g.items).flatMap((i) => { const k = keyOf(i.href); return k ? [[k, { key: k, title: i.title, href: i.href }] as const] : []; }));
export type AtomicPage = { key: string; title: string; href: string };

export function levelOf(href: string): Level | undefined {
  const key = keyOf(href);
  if (!key) return undefined;
  const level = LEVEL.get(key);
  if (!level) throw new Error(`atomic: ${key} has no level; add it to src/data/atomic.ts`);
  return level;
}
export const pagesOf = (level: Level): AtomicPage[] => LIST[level].map((k) => pages.get(k)!).filter(Boolean);

// کلاس‌هایی که یعنی یک کامپوننت دیگر داخل این یکی نشسته. اسپینر و اسکلتون حالتِ بارگذاری‌اند، نه قطعهٔ سازنده.
const CLASS: Record<string, string> = { btn: "components/button", input: "components/input", checkbox: "components/checkbox", switch: "components/switch", slider: "components/slider", badge: "components/badge", select: "components/select", menu: "components/dropdown-menu", avatar: "components/avatar", tag: "components/tag-input" };
const STATES = new Set(["components/progress", "components/skeleton"]);

let links: Map<string, Set<string>> | null = null;
function graph() {
  if (links) return links;
  links = new Map();
  const items = registryItems("").filter((i) => i.name !== "all");
  const page = new Map(items.map((i) => [i.name, i.meta!.helper ? undefined : keyOf(i.meta!.href ?? "")]));
  for (const it of items) {
    const own = page.get(it.name);
    if (!own) continue;
    const set = links.get(own) ?? new Set<string>();
    links.set(own, set);
    const add = (k?: string) => { if (k && k !== own && !STATES.has(k) && pages.has(k)) set.add(k); };
    for (const d of it.registryDependencies ?? []) add(page.get(d.replace(/^.*\/r\/|\.json$/g, "")));
    for (const [, c] of it.files[0].content.matchAll(/["'`\s]k-([a-z]+)(?![a-z])/g)) add(CLASS[c]);
  }
  return links;
}
const rank = { atom: 0, molecule: 1, organism: 2, helper: 3 };
const sorted = (keys: Iterable<string>) => [...keys].sort((a, b) => rank[LEVEL.get(a)!] - rank[LEVEL.get(b)!]).map((k) => pages.get(k)!);

/** کامپوننت‌هایی که این یکی از آن‌ها ساخته شده */
export const partsOf = (href: string) => sorted(graph().get(keyOf(href) ?? "") ?? []);
/** کامپوننت‌هایی که این یکی داخلشان به کار رفته */
export const usedIn = (href: string) => { const key = keyOf(href)!; return sorted([...graph()].filter(([, s]) => s.has(key)).map(([k]) => k)); };
