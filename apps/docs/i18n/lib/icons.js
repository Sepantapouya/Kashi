// عنوان انگلیسی آیکون‌ها، دسته‌ها و گروه‌ها از روی شناسهٔ خودشان ساخته می‌شود؛ آیکون تازه ترجمه نمی‌خواهد
import { categories as faCategories, categoryGroups as faGroups, icons as faIcons } from "@kashi-ui/icons";
export * from "@kashi-ui/icons";
const NAMES = { ai: "AI and ideas", "iran-banks": "Iranian banks", persian: "Iranian culture", "persian-letters": "Persian letters", interface: "Interface", documents: "Files, work and tools", money: "Money and shopping", place: "Places and travel", tech: "Technology", media: "Media", world: "Nature and world", culture: "Culture and events", letters: "Letters and digits", "iranian-brands": "Iranian brands", crypto: "Crypto", home: "Home and life", health: "Health" };
const name = (id) => NAMES[id] ?? id.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
const map = (o, fn) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(k, v)]));
export const categories = /* @__PURE__ */ map(faCategories, (id) => name(id));
export const categoryGroups = /* @__PURE__ */ faGroups.map((g) => ({ ...g, title: name(g.id) }));
export const icons = /* @__PURE__ */ map(faIcons, (id, icon) => ({ ...icon, title: name(id) }));
