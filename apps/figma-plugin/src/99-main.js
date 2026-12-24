// اجرای پلاگین: پنل تنظیمات، ساخت یا به‌روزرسانی صفحه‌به‌صفحه و گزارش

// نام صفحه‌های نسخهٔ اول پلاگین (پیش از «هر کامپوننت یک صفحه»)
const LEGACY_PAGES = ["📕 Kashi UI Kit", "🎨 Foundations", "🧩 Assets", "🔘 Actions", "📝 Forms", "🇮🇷 Persian", "💬 Feedback", "📊 Data display", "🧭 Navigation"];
const DIVIDER = "———————————";

const progress = (text, pct) => figma.ui.postMessage({ type: "progress", text, pct });
const tick = () => new Promise((r) => setTimeout(r, 0));

const kitPages = () => {
  const map = {};
  for (const p of figma.root.children) {
    const id = p.getPluginData(KEY.page);
    if (id) map[id] = p;
  }
  return map;
};

/** صفحهٔ کیت با شناسهٔ ثابت؛ اگر نبود ساخته می‌شود */
function ensurePage(pages, id, name) {
  let p = pages[id];
  if (!p) {
    p = figma.createPage();
    p.setPluginData(KEY.page, id);
    pages[id] = p;
    S.stats.pages++;
  }
  p.name = name;
  return p;
}

// ---------- پلن رایگان: حداکثر سه صفحه ----------
// Starter در هر فایل سه صفحه می‌دهد و createPage چهارمی خطا می‌دهد. کیت در دو صفحه جا می‌گیرد تا یکی برای طرح کاربر بماند؛
// اگر جا کمتر باشد، در یک صفحه. هر بخش همان محتوای صفحهٔ اختصاصی‌اش را دارد، پس با ارتقای پلن به صفحهٔ خودش می‌رود.
const STARTER_PAGES = 3;
const FREE_PAGES = [{ id: "cover", name: "📕 Kashi UI Kit" }, { id: "icons", name: "🧩 Kashi Icons" }];

/** صفحه‌های کیت در پلن رایگان، یا null اگر جایی نباشد. پیش از ساختن هر چیز دیگری صدا زده می‌شود. */
async function freePages() {
  for (const p of figma.root.children) if (p.loadAsync) await p.loadAsync();
  const pages = kitPages();
  const picked = {};
  for (const { id } of FREE_PAGES) if (pages[id]) picked[id] = pages[id];
  // صفحه‌های دیگر کیت (مثلاً از اجرای نیمه‌کارهٔ قبلی) دوباره به کار می‌روند؛ اول خالی‌ها
  const spare = Object.values(pages).filter((p) => !Object.values(picked).includes(p)).sort((a, b) => a.children.length - b.children.length);
  const empty = figma.root.children.filter((p) => !p.getPluginData(KEY.page) && !p.children.length);
  const users = figma.root.children.filter((p) => !p.getPluginData(KEY.page)).length;
  let taken = 0;
  for (const { id, name } of FREE_PAGES) {
    if (picked[id]) continue;
    let p = spare.find((x) => !x.children.length);
    if (p) spare.splice(spare.indexOf(p), 1);
    if (!p && figma.root.children.length < STARTER_PAGES) {
      try { p = figma.createPage(); S.stats.pages++; } catch (e) { /* سقف فایل کمتر است؛ با صفحه‌های موجود ادامه می‌دهیم */ }
    }
    // صفحهٔ خالی کاربر: برای صفحهٔ اول کیت همیشه، برای آیکون‌ها فقط اگر صفحهٔ دیگری برای طرح خودش بماند
    if (!p && empty.length && (id === "cover" || users - taken > 1)) { p = empty.shift(); taken++; }
    if (!p && id === "cover") p = spare.shift();
    if (!p) continue;
    // بخش‌های نسخه‌های قبلی شناسه ندارند و از روی صفحه‌شان شناخته می‌شوند
    for (const n of p.children) if (n.getPluginData(KEY.root) && !n.getPluginData(KEY.item)) n.setPluginData(KEY.item, p.getPluginData(KEY.page));
    p.setPluginData(KEY.page, id);
    p.name = name;
    picked[id] = p;
  }
  return picked.cover ? picked : null;
}

/** بخش‌های صفحهٔ مشترک: هر گروه یک ستون، جلد بالای ستون اول */
function arrangeShared(page, rootsByGroup) {
  let x = 0;
  for (const roots of rootsByGroup) {
    const here = roots.filter((r) => r.parent === page);
    if (!here.length) continue;
    let y = 0;
    for (const r of here) { r.x = x; r.y = y; y += r.height + 160; }
    x += Math.max(...here.map((r) => r.width)) + 320;
  }
}

/** بخش‌هایی که در صفحهٔ دیگری ساخته شده‌اند (پیش از عوض شدن پلن) به صفحهٔ مقصد می‌روند تا کامپوننت‌ها و instance ها بمانند */
function moveRoots(target) {
  for (const page of Object.values(kitPages())) {
    for (const n of page.children.slice()) {
      // نسخه‌های تا ۲٫۳۴ تکه‌های راهنمای رنگ نقشه را روی صفحه جا می‌گذاشتند
      if (n.type === "RECTANGLE" && n.name === "Step" && n.width === 24 && n.height === 10) { n.remove(); continue; }
      if (!n.getPluginData(KEY.root)) continue;
      const id = n.getPluginData(KEY.item) || page.getPluginData(KEY.page);
      n.setPluginData(KEY.item, id);
      if (target[id] && target[id] !== page) target[id].appendChild(n);
    }
  }
}

/** صفحهٔ کیتی که دیگر لازم نیست؛ اگر کاربر چیزی در آن گذاشته، صفحه می‌ماند و فقط بخش‌های کیت برداشته می‌شوند */
function dropPage(p) {
  for (const n of p.children.slice()) if (n.getPluginData(KEY.root)) n.remove();
  if (p.children.length) p.setPluginData(KEY.page, ""); else p.remove();
}

async function removeLegacyPages() {
  const old = figma.root.children.filter((p) => LEGACY_PAGES.includes(p.name) && !p.getPluginData(KEY.page));
  if (!old.length) return 0;
  const keep = figma.root.children.find((p) => old.indexOf(p) < 0) || figma.createPage();
  await figma.setCurrentPageAsync(keep);
  for (const p of old) p.remove();
  return old.length;
}

async function run(opts) {
  const started = Date.now();
  S.theme = TOKENS.themes[opts.theme] ? opts.theme : "dark";
  S.plan = opts.plan === "free" ? "free" : "pro";
  S.opts = opts;
  S.errors = [];
  S.stats = { variables: 0, components: 0, sets: 0, pages: 0, added: 0, updated: 0 };

  // پیش از دست زدن به فایل: اگر فیگما حالت‌های بیشتر را اجازه ندهد، چیزی ساخته نمی‌شود و پنل می‌خواهد یک حالت انتخاب شود
  if (S.plan === "pro") {
    progress("بررسی پلن فیگما…", 1);
    const refused = await checkModeLimit();
    if (refused) {
      figma.ui.postMessage({ type: "plan-refused", limit: refused.limit, message: refused.message });
      return;
    }
  }

  let free = null;
  if (S.plan === "free" && opts.components) {
    progress("بررسی صفحه‌های فایل…", 1);
    free = await freePages();
    if (!free) throw new Error("پلن رایگان فیگما در هر فایل سه صفحه می‌دهد و هر سه صفحهٔ این فایل پر است. یک صفحه را خالی یا حذف کنید، یا پلاگین را در یک فایل تازه اجرا کنید. چیزی در این فایل عوض نشد.");
  }

  progress("بارگذاری فونت…", 3);
  const family = await loadFonts((opts.font || "").trim() || TOKENS.font.family);
  if (family !== (opts.font || TOKENS.font.family)) figma.notify(`فونت «${opts.font}» پیدا نشد؛ از ${family} استفاده شد.`);

  progress("ساخت و به‌روزرسانی متغیرها (Variables)…", 8);
  await buildVariables();
  const removedStyles = await removeLegacyStyles();
  await tick();

  if (opts.components) {
    await removeLegacyPages();
    // ثبت همهٔ صفحه‌ها؛ ترتیب ثبت = ترتیب ساخت (آیکون‌ها قبل از کامپوننت‌ها)
    S.groups = [];
    S.queue = [];
    buildFoundations();
    buildAssets();
    buildActions();
    buildForms();
    buildPersian();
    buildFeedback();
    buildData();
    buildNavigation();
    buildWork();
    buildMobile();
    buildRecords();
    buildAiShop();

    for (const p of Object.values(kitPages())) if (p.loadAsync) await p.loadAsync();
    const order = [];
    const target = {};
    if (free) {
      order.push(...FREE_PAGES.map(({ id }) => free[id]).filter(Boolean));
      target.cover = free.cover;
      for (const item of S.queue) target[item.id] = item.group.key === "assets" ? free.icons || free.cover : free.cover;
    } else {
      const pages = kitPages();
      order.push((target.cover = ensurePage(pages, "cover", "📕 Kashi UI Kit")));
      for (const g of S.groups) {
        order.push(ensurePage(pages, `divider/${g.key}`, DIVIDER));
        for (const item of S.queue.filter((q) => q.group === g)) order.push((target[item.id] = ensurePage(pages, item.id, `${g.emoji} ${item.en}`)));
      }
    }
    moveRoots(target);

    let i = 0;
    const built = {};
    for (const item of S.queue) {
      progress(`${item.group.title} · ${item.en}`, 12 + Math.round((i++ / S.queue.length) * 82));
      const page = target[item.id];
      await figma.setCurrentPageAsync(page);
      try {
        const root = (built[item.id] = renderSection(item, page));
        // در صفحهٔ مشترک نام صفحه‌ای نیست؛ نام لایه همان کار را می‌کند
        if (free) root.name = `${item.group.emoji} ${item.en}`;
      } catch (e) { S.errors.push(`${item.en}: ${e && e.message ? e.message : e}`); }
      await tick();
    }

    progress("صفحهٔ جلد…", 96);
    const cover = target.cover;
    await figma.setCurrentPageAsync(cover);
    try { built.cover = buildCover(cover); } catch (e) { S.errors.push(`cover: ${e.message || e}`); }

    // صفحه‌ای که در این نسخه یا این پلن دیگر وجود ندارد، و بخش‌هایی که دیگر ساخته نمی‌شوند
    for (const p of Object.values(kitPages())) if (!order.includes(p)) dropPage(p);
    if (free) {
      for (const p of order) for (const n of p.children.slice()) if (n.getPluginData(KEY.root) && !target[n.getPluginData(KEY.item)]) n.remove();
      const groups = S.groups.map((g) => S.queue.filter((q) => q.group === g).map((q) => built[q.id]).filter(Boolean));
      for (const p of order) arrangeShared(p, [[built.cover].filter(Boolean), ...groups]);
    }

    // ترتیب صفحه‌ها؛ صفحه‌های خود کاربر بعد از کیت می‌مانند
    order.forEach((p, idx) => figma.root.insertChild(idx, p));
    figma.viewport.scrollAndZoomIntoView(built.cover ? [built.cover] : cover.children);
  }

  const secs = Math.round((Date.now() - started) / 1000);
  const summary = Object.assign({}, S.stats, { seconds: secs, family, errors: S.errors, removedStyles, plan: S.plan, theme: S.theme, themes: fileThemes(S.collections["Kashi · Theme"].node), version: TOKENS.version });
  figma.root.setPluginData("kashi-version", TOKENS.version);
  await rememberChoice({ plan: S.plan, theme: S.theme });
  figma.ui.postMessage({ type: "done", summary });
  figma.notify(`کاشی ${TOKENS.version}: ${S.stats.added} مورد جدید، ${S.stats.updated} مورد به‌روز شد`);
}

// ---------- انتخاب پلن و حالت ----------
// در خود فایل می‌ماند (پلن به تیم فایل بستگی دارد) و در clientStorage، تا فایل بعدی هم از همان انتخاب شروع شود
const CHOICE = "kashi-plan";

async function rememberChoice(choice) {
  figma.root.setPluginData(CHOICE, JSON.stringify(choice));
  try { await figma.clientStorage.setAsync(CHOICE, choice); } catch (e) { /* بدون حافظهٔ محلی هم کار می‌کند */ }
}

/** تم‌های مجموعه به ترتیب ستون‌ها؛ اولی پیش‌فرض فایل است */
const fileThemes = (c) => c.modes.map((m) => THEME_MODES.find((t) => t[0] === m.name)).filter(Boolean).map((t) => t[1]);

/** { plan, theme, themes, fromFile }؛ themes = تم‌هایی که الان در فایل هست و theme = پیش‌فرض واقعی فایل */
async function lastChoice() {
  const theme = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === "Kashi · Theme");
  if (theme) {
    const themes = fileThemes(theme);
    let saved = {};
    try { saved = JSON.parse(figma.root.getPluginData(CHOICE) || "{}"); } catch (e) { /* دادهٔ خراب: از روی خود فایل */ }
    return { plan: saved.plan || (themes.length > 1 ? "pro" : "free"), theme: themes[0] || null, themes, fromFile: true };
  }
  let mine = null;
  try { mine = await figma.clientStorage.getAsync(CHOICE); } catch (e) { /* همان بالا */ }
  return { plan: (mine && mine.plan) || null, theme: (mine && mine.theme) || null, themes: [], fromFile: false };
}

async function init() {
  const choice = await lastChoice();
  figma.ui.postMessage({ type: "init", version: TOKENS.version, font: TOKENS.font.family, installed: figma.root.getPluginData("kashi-version"), choice });
}

figma.showUI(__html__, { width: 380, height: 720, themeColors: true, title: "Kashi UI Kit" });
figma.ui.onmessage = async (msg) => {
  if (msg.type === "build") {
    try { await run(msg); } catch (e) {
      figma.ui.postMessage({ type: "error", message: String(e && e.message ? e.message : e) });
    }
  }
  if (msg.type === "close") figma.closePlugin();
};
init().catch((e) => figma.ui.postMessage({ type: "error", message: String(e && e.message ? e.message : e) }));
