// مجموعهٔ «پرکاربرد» کاشی را انتخاب می‌کند و در src/core.js می‌نویسد.
//   node packages/icons/scripts/core.mjs
// از میان ۱۵ هزار آیکون، حدود ۲٬۶۰۰ آیکون که بیشترین تقاضای واقعی را دارند، به ترتیب اهمیت:
//   ۱. محبوبیت Material Symbols (آمار استفادهٔ گوگل فونتز)
//   ۲. هم‌نظری هفت مجموعهٔ رایج (Lucide، Tabler، Phosphor، Heroicons، Iconoir، Font Awesome، Material) روی همان مفهوم
//   ۳. استفادهٔ خود کاشی در سایت، کامپوننت‌ها و playground
//   ۴. وزن دسته (رابط کاربری بیش از دسته‌های تخصصی)، و ترجیح شکل پایه بر حالت‌های ترکیبی
// برندها جدا انتخاب می‌شوند: همهٔ برندهای ایرانی، برندهای جهانیِ مشترک Font Awesome و Tabler، و چند برند هوش مصنوعی و رمزارز.
// منبع‌ها با نسخهٔ ثابت دانلود می‌شوند (curl، تا پراکسی سیستم رعایت شود). خروجی را بازبینی و کامیت کنید؛ build فقط src/core.js را می‌خواند.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { icons } from "../src/icons.js";

const pkgDir = fileURLToPath(new URL("..", import.meta.url));
const repo = join(pkgDir, "../..");
const NON_BRAND = 2200;

const SOURCES = {
  material: "https://fonts.google.com/metadata/icons?incomplete=1&key=material_symbols",
  lucide: "https://unpkg.com/lucide-static@1.82.0/tags.json",
  tabler: "https://unpkg.com/@tabler/icons@3.53.0/icons.json",
  phosphor: "https://unpkg.com/@phosphor-icons/core@2.1.1/assets/regular/?meta",
  hero: "https://unpkg.com/heroicons@2.2.0/24/outline/?meta",
  iconoir: "https://unpkg.com/iconoir@7.12.2/icons/regular/?meta",
  fas: "https://unpkg.com/@fortawesome/fontawesome-free@6.7.2/svgs/solid/?meta",
  fab: "https://unpkg.com/@fortawesome/fontawesome-free@6.7.2/svgs/brands/?meta",
};
const tmp = mkdtempSync(join(tmpdir(), "kashi-core-"));
const get = (key) => {
  const file = join(tmp, key);
  execFileSync("curl", ["-sSLf", "-m", "120", "-o", file, SOURCES[key]]);
  return readFileSync(file, "utf8");
};
const material = JSON.parse(get("material").replace(/^\)\]\}'/, "")).icons;
const lucide = JSON.parse(get("lucide"));
const tablerNames = Object.keys(JSON.parse(get("tabler")));
const fromMeta = (key) => JSON.parse(get(key)).files.map((x) => x.path.split("/").pop().replace(/\.svg$/, ""));
const [phosphor, hero, iconoir, fas, fab] = ["phosphor", "hero", "iconoir", "fas", "fab"].map(fromMeta);
rmSync(tmp, { recursive: true, force: true });

const names = Object.keys(icons);
const has = (n) => Object.hasOwn(icons, n);

// ---- Material: رتبهٔ محبوبیت ← ۰ تا ۱ (لگاریتمی)؛ نام‌های Material به نام کاشی نگاشت می‌شوند
const syn = {
  delete: "trash", "delete-outline": "trash", close: "x", cancel: "x-circle", done: "check", "check-circle-outline": "check-circle",
  person: "user", "person-outline": "user", "account-circle": "user-circle", "manage-accounts": "user-cog", groups: "users", people: "users", group: "users",
  "expand-more": "chevron-down", "expand-less": "chevron-up", "chevron-right": "chevron-right", "chevron-left": "chevron-left",
  "arrow-back": "arrow-left", "arrow-forward": "arrow-right", "arrow-back-ios": "chevron-left", "arrow-forward-ios": "chevron-right",
  "arrow-drop-down": "chevron-down", "arrow-drop-up": "chevron-up", "arrow-upward": "arrow-up", "arrow-downward": "arrow-down",
  favorite: "heart", "favorite-border": "heart", email: "mail", "mail-outline": "mail", notifications: "bell", "notifications-none": "bell",
  "notifications-active": "bell-ring", "notifications-off": "bell-off", schedule: "clock", "access-time": "clock", "location-on": "map-pin", place: "map-pin",
  call: "phone", visibility: "eye", "visibility-off": "eye-off", edit: "pencil", "edit-note": "file-pen", description: "file-text", logout: "log-out", login: "log-in",
  language: "globe", public: "globe", "file-download": "download", "file-upload": "upload", "cloud-upload": "cloud-upload", "more-vert": "more-vertical",
  "more-horiz": "more-horizontal", add: "plus", "add-circle": "plus-circle", "add-circle-outline": "plus-circle", remove: "minus", "help-outline": "help-circle",
  help: "help-circle", "info-outline": "info", warning: "alert-triangle", "warning-amber": "alert-triangle", error: "alert-circle", "error-outline": "alert-circle",
  "shopping-cart": "shopping-cart", "local-shipping": "truck", "filter-alt": "filter", "filter-list": "filter", "content-copy": "copy", "thumb-up": "thumbs-up",
  "thumb-down": "thumbs-down", "play-arrow": "play", event: "calendar", "calendar-today": "calendar", "calendar-month": "calendar", "date-range": "calendar-range",
  dashboard: "layout-dashboard", list: "list", refresh: "refresh-cw", sync: "refresh-cw", autorenew: "refresh-cw", "open-in-new": "external-link",
  "attach-file": "paperclip", link: "link", send: "send", chat: "chat", "chat-bubble": "chat", "chat-bubble-outline": "chat", forum: "chats", "star-border": "star",
  "star-outline": "star", "star-half": "star-half", grade: "star", bookmark: "bookmark", "bookmark-border": "bookmark", "photo-camera": "camera", image: "image",
  photo: "image", collections: "images", "credit-card": "credit-card", payment: "credit-card", "account-balance": "bank", "account-balance-wallet": "wallet",
  store: "store", storefront: "store", "lock-open": "lock-open", "lock-outline": "lock", key: "key", "vpn-key": "key", security: "shield", shield: "shield",
  "verified-user": "shield-check", verified: "badge-check", fingerprint: "fingerprint", face: "smile", mood: "smile", "sentiment-satisfied": "smile",
  "trending-up": "trending-up", "trending-down": "trending-down", "bar-chart": "chart-bar", "show-chart": "chart-line", "pie-chart": "chart-pie", analytics: "chart",
  "insert-chart": "chart-bar", leaderboard: "chart-bar", "attach-money": "dollar-sign", "monetization-on": "coins", sell: "tag", "local-offer": "tag",
  "receipt-long": "receipt", receipt: "receipt", "work": "briefcase", "work-outline": "briefcase", business: "building", apartment: "building", school: "graduation-cap",
  "local-hospital": "hospital", "medical-services": "first-aid", restaurant: "utensils", "local-cafe": "coffee", "directions-car": "car", "directions-bus": "bus",
  flight: "plane", "flight-takeoff": "plane-takeoff", "directions-walk": "walk", map: "map", explore: "compass", "my-location": "locate", "near-me": "navigation",
  wifi: "wifi", bluetooth: "bluetooth", "battery-full": "battery-full", "phone-android": "smartphone", "phone-iphone": "smartphone", smartphone: "smartphone",
  computer: "monitor", laptop: "laptop", tv: "tv", keyboard: "keyboard", mouse: "mouse", print: "printer", "volume-up": "volume-2", "volume-off": "volume-x",
  mic: "mic", "mic-off": "mic-off", videocam: "video", headphones: "headphones", "music-note": "music", pause: "pause", stop: "square", "skip-next": "skip-forward",
  "skip-previous": "skip-back", "fast-forward": "fast-forward", replay: "rotate-ccw", undo: "undo", redo: "redo", "zoom-in": "zoom-in", "zoom-out": "zoom-out",
  fullscreen: "maximize", "fullscreen-exit": "minimize", "drag-indicator": "grip-vertical", "drag-handle": "grip-horizontal", sort: "sort", tune: "sliders",
  "light-mode": "sun", "dark-mode": "moon", "wb-sunny": "sun", cloud: "cloud", "water-drop": "droplet", "local-fire-department": "flame", bolt: "zap", "flash-on": "zap",
  "power-settings-new": "power", lightbulb: "lightbulb", "emoji-objects": "lightbulb", build: "wrench", construction: "hammer", code: "code", terminal: "terminal",
  "bug-report": "bug", storage: "database", dns: "server", folder: "folder", "folder-open": "folder-open", "create-new-folder": "folder-plus", inventory: "package",
  "inventory-2": "package", "card-giftcard": "gift", redeem: "gift", "celebration": "party-popper", pets: "paw", "sports-soccer": "football", "fitness-center": "dumbbell",
  "self-improvement": "yoga", spa: "leaf", eco: "leaf", "park": "tree", "home-work": "building-2", house: "home", "other-houses": "home", cottage: "home",
  "qr-code": "qr-code", "qr-code-scanner": "scan-qr", "document-scanner": "scan", translate: "languages", "format-bold": "bold", "format-italic": "italic",
  "format-underlined": "underline", "format-list-bulleted": "list", "format-list-numbered": "list-ordered", "format-align-left": "align-left",
  "format-align-right": "align-right", "format-align-center": "align-center", "text-fields": "type", "title": "heading", "history": "history", "update": "history",
  "timer": "timer", "hourglass-empty": "hourglass", "alarm": "alarm-clock", "today": "calendar", "push-pin": "pin", "share": "share", "ios-share": "share",
  "save": "save", "save-alt": "download", "archive": "archive", "unarchive": "archive-restore", "block": "ban", "report": "flag", "flag": "flag", "outlined-flag": "flag",
  "label": "tag", "loyalty": "tag", "percent": "percent", "discount": "percent", "contact-support": "help-circle", "support-agent": "headset", "headset-mic": "headset",
  "question-answer": "chats", "feedback": "message-alert", "rate-review": "message-star", "comment": "chat", "textsms": "chat", "sms": "chat", "message": "chat",
  "contact-mail": "contact", "contacts": "contact", "badge": "id-card", "assignment": "clipboard", "assignment-ind": "clipboard-user", "task": "clipboard-check",
  "task-alt": "check-circle", "checklist": "list-checks", "fact-check": "list-checks", "pending": "clock", "pending-actions": "clipboard-clock", "grid-view": "grid",
  "apps": "apps", "view-list": "list", "view-module": "grid", "table-chart": "table", "view-column": "columns", "category": "shapes", "widgets": "apps",
  "extension": "puzzle", "palette": "palette", "brush": "brush", "color-lens": "palette", "photo-library": "images", "slideshow": "presentation",
  "local-grocery-store": "shopping-cart", "add-shopping-cart": "cart-plus", "shopping-bag": "shopping-bag", "local-mall": "shopping-bag", "price-check": "tag-check",
  "currency-exchange": "arrows-exchange", "swap-horiz": "arrows-exchange", "swap-vert": "arrow-up-down", "compare-arrows": "arrows-exchange",
  "trending-flat": "arrow-right", "call-made": "arrow-up-right", "north-east": "arrow-up-right", "south": "arrow-down", "north": "arrow-up", "east": "arrow-right",
  "west": "arrow-left", "keyboard-arrow-down": "chevron-down", "keyboard-arrow-up": "chevron-up", "keyboard-arrow-right": "chevron-right",
  "keyboard-arrow-left": "chevron-left", "first-page": "chevrons-left", "last-page": "chevrons-right", "double-arrow": "chevrons-right",
  "unfold-more": "chevrons-up-down", "menu-open": "menu", "home-filled": "home", "person-add": "user-plus", "person-remove": "user-minus", "group-add": "users-plus",
  "admin-panel-settings": "user-shield", "supervisor-account": "users", "accessibility-new": "accessibility", "accessible": "wheelchair", "elderly": "elderly",
  "child-care": "baby", "family-restroom": "family", "local-library": "library", "menu-book": "book-open", "book": "book", "auto-stories": "book-open",
  "article": "file-text", "newspaper": "newspaper", "feed": "newspaper", "rss-feed": "rss", "podcasts": "podcast", "live-tv": "tv", "movie": "film", "theaters": "film",
  "sports-esports": "gamepad", "casino": "dice", "emoji-events": "trophy", "military-tech": "medal", "workspace-premium": "crown", "diamond": "diamond",
  "auto-awesome": "sparkles", "psychology": "brain", "smart-toy": "bot", "health-and-safety": "shield-heart", "medication": "pill", "vaccines": "syringe",
  "monitor-heart": "heart-pulse", "favorite-outline": "heart", "volunteer-activism": "hand-heart", "handshake": "handshake", "back-hand": "hand",
  "waving-hand": "hand-wave", "gavel": "gavel", "balance": "scale", "policy": "shield-search", "privacy-tip": "shield-alert", "gpp-good": "shield-check",
  "password": "key-round", "pin": "hash", "tag": "hash", "alternate-email": "at-sign", "local-phone": "phone", "phone-in-talk": "phone-call", "phone-callback": "phone-incoming",
  "mark-email-read": "mail-check", "unsubscribe": "mail-x", "drafts": "mail-open", "inbox": "inbox", "outbox": "outbox", "move-to-inbox": "inbox-in",
  "cloud-download": "cloud-download", "cloud-done": "cloud-check", "cloud-off": "cloud-off", "sync-alt": "arrows-exchange", "wifi-off": "wifi-off",
  "signal-cellular-alt": "signal", "network-check": "activity", "router": "router", "devices": "devices", "watch": "watch", "tablet": "tablet",
  "speaker": "speaker", "camera-alt": "camera", "photo-camera-front": "camera", "crop": "crop", "rotate-right": "rotate-cw", "rotate-left": "rotate-ccw",
  "flip": "flip-horizontal", "straighten": "ruler", "architecture": "compass-drafting", "square-foot": "ruler", "local-gas-station": "fuel",
  "ev-station": "ev-charger", "local-parking": "parking", "directions": "signpost", "traffic": "traffic-light", "train": "train", "two-wheeler": "motorcycle",
  "pedal-bike": "bike", "directions-bike": "bike", "hotel": "bed", "bed": "bed", "luggage": "luggage", "beach-access": "umbrella", "umbrella": "umbrella",
  "local-airport": "plane", "public-off": "globe-off", "thermostat": "thermometer", "ac-unit": "snowflake", "air": "wind", "grass": "grass", "nature": "tree",
  "water": "waves", "shower": "shower", "kitchen": "refrigerator", "chair": "chair", "weekend": "sofa", "lightbulb-outline": "lightbulb", "cake": "cake",
  "local-pizza": "pizza", "fastfood": "burger", "lunch-dining": "burger", "local-bar": "wine", "liquor": "wine", "icecream": "ice-cream", "egg": "egg",
};
const sorted = [...material].sort((a, b) => b.popularity - a.popularity);
const mScore = {};
sorted.forEach((x, i) => {
  const mn = x.name.replace(/_/g, "-");
  const s = Math.max(0, 1 - Math.log10(i + 1) / Math.log10(sorted.length + 1));
  for (const cand of [syn[mn], mn, mn.replace(/-(outline|outlined|border|alt|new|none|rounded)$/, "")]) {
    if (cand && has(cand)) mScore[cand] = Math.max(mScore[cand] ?? 0, s);
  }
});

// ---- Lucide: نام دقیق یعنی واژگان رایج رابط کاربری؛ برچسب‌هایش نشانهٔ ضعیف‌تر
const lScore = {};
for (const [ln, tags] of Object.entries(lucide)) {
  if (has(ln)) lScore[ln] = 1;
  for (const t of tags) { const tn = t.toLowerCase().replace(/\s+/g, "-"); if (has(tn)) lScore[tn] = Math.max(lScore[tn] ?? 0, 0.35); }
}

// ---- هم‌نظری: چند مجموعهٔ رایج همین مفهوم را دارند (نام دقیق، یا یکی از کلیدواژه‌های انگلیسی کاشی)
const libs = [Object.keys(lucide), tablerNames, phosphor, hero, iconoir, fas, material.map((x) => x.name.replace(/_/g, "-"))]
  .map((l) => new Set(l.flatMap((n) => [n, n.replace(/-(outline|regular|solid|alt|simple|empty)$/, "")])));
const cons = {};
for (const n of names) {
  const keys = [n, ...icons[n].keywords.filter((w) => /^[a-z][a-z0-9 -]*$/.test(w)).map((w) => w.trim().replace(/\s+/g, "-"))];
  let c = 0;
  for (const L of libs) if (L.has(n)) c += 1; else if (keys.some((x) => L.has(x))) c += 0.5;
  cons[n] = c / libs.length;
}

// ---- استفادهٔ خود کاشی
const uses = {};
const walk = (d) => {
  for (const f of readdirSync(d)) {
    if (["node_modules", "dist", ".astro", ".git", "icons", "public", "figma-icons", "test-results"].includes(f)) continue;
    const p = join(d, f);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (/\.(tsx?|astro|mdx?|jsx?|mjs|vue|svelte|html|css)$/.test(f) && st.size < 3e6) {
      const src = readFileSync(p, "utf8");
      for (const m of src.matchAll(/(?:name|icon)[=:]\s*\{?["']([a-z][a-z0-9-]+)["']|\bIcon([A-Z][A-Za-z0-9]+)\b|["']([a-z][a-z0-9-]+)["']/g)) {
        let n = m[1] ?? m[3];
        if (m[2]) n = m[2].replace(/([a-z0-9])([A-Z0-9])/g, "$1-$2").toLowerCase();
        if (n && has(n)) uses[n] = (uses[n] ?? 0) + (m[3] ? 0.25 : 1);
      }
    }
  }
};
for (const d of ["apps", "packages/react/src", "packages/elements/src", "packages/css/src", "playground"]) { try { walk(join(repo, d)); } catch {} }

// ---- شکل پایه‌ای که کاشی حالت‌های زیادی از آن ساخته (gift ← gift-check، gift-x…) پرکاربرد است؛ خود حالت‌ها کمتر
const family = {};
for (const n of names) { const head = n.split("-")[0]; family[head] = (family[head] ?? 0) + 1; }
const famBoost = (n) => (n.includes("-") ? 0 : Math.min(1, Math.log2(1 + (family[n] ?? 0)) / 4));
const shape = (n) => { const parts = n.split("-").length; return parts <= 2 ? 1 : parts === 3 ? .8 : .55; };

// ---- وزن دسته
const prior = {
  interface: 1, actions: 1, arrows: 1, "arrow-actions": .8, chevrons: 1, navigation: 1, layout: .8, editor: .8, alerts: 1, notifications: .9, tables: .6,
  forms: .7, "editing-controls": .6, "product-actions": .7, accessibility: .5, files: .9, folders: .7, documents: .7, "document-workflows": .5, office: .6,
  business: .6, communication: .9, chat: .8, calls: .7, social: .7, connectivity: .7, support: .7, meetings: .5, media: .8, camera: .6, music: .5, audio: .5,
  "photo-editing": .4, devices: .7, development: .6, infrastructure: .4, security: .8, privacy: .6, banking: .8, billing: .7, checkout: .7, shopping: .8,
  retail: .6, charts: .7, time: .8, calendar: .8, location: .8, transport: .6, travel: .5, weather: .6, people: .8, "home-life": .5, buildings: .5, health: .5,
  education: .5, ratings: .9, emoji: .5, ai: .6, design: .5, "design-tools": .5, tools: .4, energy: .4, nature: .4, food: .3, persian: .6, numbers: .4,
  "smart-home": .3, browser: .6, "network-tools": .3,
};
const P = (c) => prior[c] ?? 0.15;

const score = (n) => {
  const u = Math.min(1, Math.log2(1 + (uses[n] ?? 0)) / 4);
  return (2.2 * (mScore[n] ?? 0) + 1.2 * (lScore[n] ?? 0) + 2.2 * cons[n] + 1.4 * u + 0.8 * famBoost(n) + 1.2 * P(icons[n].category)) * shape(n);
};
const rank = (list) => list.map((n) => [n, score(n)]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([n]) => n);

const plain = rank(names.filter((n) => !icons[n].brand));
const picked = new Set(plain.slice(0, NON_BRAND));
// کاشی دیزاین‌سیستم فارسی است: ۲۵ نماد فرهنگی اول و ۳۲ حرف پایهٔ فارسی هم
for (const n of plain.filter((n) => icons[n].category === "persian").slice(0, 25)) picked.add(n);
for (const n of names.filter((n) => icons[n].category === "persian-letters" && !n.endsWith("-plain"))) picked.add(n);

// ---- برندها
const strip = (n) => n.replace(/^(brand|crypto)-/, "");
const fabSet = new Set(fab), tablerBrands = new Set(tablerNames.filter((n) => n.startsWith("brand-")).map((n) => n.slice(6)));
const brandPicks = names.filter((n) => icons[n].brand && (
  icons[n].category.startsWith("iran-") ||
  (fabSet.has(strip(n)) && tablerBrands.has(strip(n)))
));
const extraBrands = [
  "brand-openai", "brand-claude", "brand-anthropic", "brand-googlegemini", "brand-deepseek", "brand-perplexity", "brand-ollama",
  "brand-cursor", "brand-huggingface", "brand-n8n", "brand-mistralai", "brand-githubcopilot",
  "brand-binance", "brand-tether", "brand-dogecoin", "brand-ripple", "brand-litecoin",
  "crypto-wallet-metamask", "crypto-wallet-trust", "crypto-wallet-coinbase", "crypto-wallet-ledger", "crypto-wallet-phantom",
];
for (const n of extraBrands) if (!has(n)) throw new Error(`core brand ${n} is missing`);
// رمزارزهای اصلی: ۱۵ تای اول دستهٔ crypto-coins به ترتیب خود کاتالوگ
const coins = names.filter((n) => icons[n].category === "crypto-coins").slice(0, 15);

const core = [...plain.filter((n) => picked.has(n)), ...new Set([...brandPicks, ...extraBrands, ...coins])];
writeFileSync(join(pkgDir, "src/core.js"), `// آیکون‌های پرکاربرد کاشی، به ترتیب اهمیت — این فایل را scripts/core.mjs می‌سازد؛ دستی ویرایش نکنید.
// پنل‌ها و سایت این‌ها را جلوتر نشان می‌دهند و @kashi-ui/icons/core فقط همین‌ها را دارد.
export const coreIcons = [
${core.map((n) => `  ${JSON.stringify(n)},`).join("\n")}
];
`);
console.log(`core: ${core.length} icons (${core.length - (core.length - picked.size)} general, ${core.length - picked.size} brands)`);
