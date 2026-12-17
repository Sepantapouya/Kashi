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

    const pages = kitPages();
    const order = [ensurePage(pages, "cover", "📕 Kashi UI Kit")];
    for (const g of S.groups) {
      order.push(ensurePage(pages, `divider/${g.key}`, DIVIDER));
      for (const item of S.queue.filter((q) => q.group === g)) order.push(ensurePage(pages, item.id, `${g.emoji} ${item.en}`));
    }

    let i = 0;
    for (const item of S.queue) {
      progress(`${item.group.title} · ${item.en}`, 12 + Math.round((i++ / S.queue.length) * 82));
      const page = pages[item.id];
      await figma.setCurrentPageAsync(page);
      if (page.loadAsync) await page.loadAsync();
      try { renderSection(item, page); } catch (e) { S.errors.push(`${item.en}: ${e && e.message ? e.message : e}`); }
      await tick();
    }

    progress("صفحهٔ جلد…", 96);
    const cover = pages.cover;
    await figma.setCurrentPageAsync(cover);
    if (cover.loadAsync) await cover.loadAsync();
    try { buildCover(cover); } catch (e) { S.errors.push(`cover: ${e.message || e}`); }

    // صفحه‌ای که در این نسخه دیگر وجود ندارد
    const wanted = new Set(order);
    for (const p of Object.values(pages)) if (!wanted.has(p)) p.remove();

    // ترتیب صفحه‌ها؛ صفحه‌های خود کاربر بعد از کیت می‌مانند
    order.forEach((p, idx) => figma.root.insertChild(idx, p));
    figma.viewport.scrollAndZoomIntoView(cover.children);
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
