// متغیرها (Variables)، استایل‌های متن و افکت — همه از روی توکن‌های @kashi-ui/tokens

let existingVars = null;
let existingCollections = null;

// حالت‌های مجموعهٔ تم ← کلید TOKENS.themes
const THEME_MODES = [["Dark", "dark"], ["Light", "light"], ["Dark · High contrast", "dark-contrast"], ["Light · High contrast", "light-contrast"]];
const themeModeName = (key) => THEME_MODES.find((m) => m[1] === key)[0];

/** همهٔ حالت‌های هر مجموعه؛ اولی پیش‌فرض است و روی پلن رایگان فقط همان ساخته می‌شود */
function kitModes() {
  const order = S.theme.indexOf("light") === 0 ? ["light", "dark", "light-contrast", "dark-contrast"] : ["dark", "light", "dark-contrast", "light-contrast"];
  return {
    "Kashi · Primitives": ["Value"],
    "Kashi · Theme": [S.theme].concat(order.filter((k) => k !== S.theme)).map(themeModeName),
    "Kashi · Radius": ["Default", "Sharp", "Soft", "Round"],
    "Kashi · Spacing": ["Value"],
    "Kashi · Density": ["Default", "Compact", "Comfortable"],
    "Kashi · Typography": ["Default", "Compact", "Large"],
  };
}

/** حالت‌های تمی که در این فایل هست، به نام (در پلن رایگان یکی) */
const builtThemes = () => Object.keys(S.collections["Kashi · Theme"].modes);

const PROBE = "Kashi · plan check";
/**
 * پیش از هر تغییری می‌پرسد فیگما این تعداد mode را اجازه می‌دهد یا نه: یک مجموعهٔ موقت می‌سازد و پاک می‌کند.
 * سقف به پلن تیمی بستگی دارد که فایل در آن است و API راه مستقیمی برای پرسیدنش ندارد.
 * خروجی: null یعنی مشکلی نیست؛ وگرنه { limit, message }
 */
async function checkModeLimit() {
  const all = await figma.variables.getLocalVariableCollectionsAsync();
  for (const c of all) if (c.name === PROBE) c.remove();
  let need = 1;
  for (const [name, modes] of Object.entries(kitModes())) {
    const c = all.find((x) => x.name === name);
    const have = c ? c.modes.map((m) => m.name) : [];
    const missing = modes.filter((m) => have.indexOf(m) < 0);
    // مجموعه‌ای که همهٔ حالت‌ها را دارد (حتی بعد از پایین آمدن پلن) به mode تازه نیاز ندارد
    if (missing.length) need = Math.max(need, (missing.length === modes.length ? 0 : have.length) + missing.length);
  }
  if (need === 1) return null;
  const probe = figma.variables.createVariableCollection(PROBE);
  try {
    for (let i = 2; i <= need; i++) probe.addMode(`Mode ${i}`);
    return null;
  } catch (e) {
    const message = String(e && e.message ? e.message : e);
    const m = /limited to (\d+) mode/i.exec(message);
    return { limit: m ? Number(m[1]) : probe.modes.length, message };
  } finally {
    probe.remove();
  }
}

/** جای دو mode را عوض می‌کند: نام‌ها و مقدار همهٔ متغیرها، تا متغیرهایی که کاربر به مجموعه اضافه کرده هم درست بمانند */
function swapModes(c, a, b) {
  const aName = a.name, bName = b.name;
  for (const v of existingVars) {
    if (v.variableCollectionId !== c.id) continue;
    const va = v.valuesByMode[a.modeId], vb = v.valuesByMode[b.modeId];
    if (vb !== undefined) v.setValueForMode(a.modeId, vb);
    if (va !== undefined) v.setValueForMode(b.modeId, va);
  }
  c.renameMode(a.modeId, `${aName} (swap)`);
  c.renameMode(b.modeId, aName);
  c.renameMode(a.modeId, bName);
}

/**
 * مجموعه و mode هایش را پیدا یا کامل می‌کند. mode ها با نام پیدا می‌شوند، پس شناسه‌شان در اجراهای بعدی می‌ماند
 * و mode هایی که کاربر اضافه کرده دست نمی‌خورند. ستون اول (پیش‌فرض) همیشه حالت انتخابی است.
 */
async function getCollection(name) {
  const modes = kitModes()[name];
  existingCollections = existingCollections || (await figma.variables.getLocalVariableCollectionsAsync());
  existingVars = existingVars || (await figma.variables.getLocalVariablesAsync());
  let c = existingCollections.find((x) => x.name === name);
  if (!c) {
    c = figma.variables.createVariableCollection(name);
    existingCollections.push(c);
  }
  const byName = (m) => c.modes.find((x) => x.name === m);
  const first = c.modes[0];
  // پیش‌فرضی که خود کاربر ساخته (نامی بیرون از کیت) جابه‌جا نمی‌شود
  if (first.name !== modes[0] && (modes.includes(first.name) || !modes.some(byName))) {
    const other = byName(modes[0]);
    if (other) swapModes(c, first, other);
    else c.renameMode(first.modeId, modes[0]);
  }
  const ids = {};
  for (const m of modes) {
    const old = byName(m);
    if (old) ids[m] = old.modeId;
    else if (S.plan === "pro") ids[m] = c.addMode(m);
  }
  S.collections[name] = { node: c, modes: ids };
  return { c, ids };
}

/** مقدار برای mode؛ mode هایی که در این فایل نیستند (پلن رایگان) رد می‌شوند */
function setVal(v, ids, mode, value) {
  if (ids[mode]) v.setValueForMode(ids[mode], value);
}

async function getVariable(c, name, type, scopes) {
  existingVars = existingVars || (await figma.variables.getLocalVariablesAsync());
  let v = existingVars.find((x) => x.name === name && x.variableCollectionId === c.id);
  if (!v) {
    v = figma.variables.createVariable(name, c, type);
    existingVars.push(v);
  }
  if (scopes) v.scopes = scopes;
  S.varById[v.id] = v;
  S.stats.variables++;
  return v;
}

const COLOR_SCOPES = {
  bg: ["FRAME_FILL", "SHAPE_FILL"],
  text: ["TEXT_FILL"],
  border: ["STROKE_COLOR"],
  chart: ["FRAME_FILL", "SHAPE_FILL", "STROKE_COLOR"],
};
const rgbaObj = ([r, g, b, a]) => ({ r, g, b, a });

async function buildVariables() {
  existingVars = null;
  existingCollections = null;

  // ---- پالت
  const prim = await getCollection("Kashi · Primitives");
  for (const [scale, steps] of Object.entries(TOKENS.palette)) {
    for (const [step, hex] of Object.entries(steps)) {
      const v = await getVariable(prim.c, `color/${scale}/${step}`, "COLOR", ["ALL_SCOPES"]);
      v.setValueForMode(prim.ids.Value, rgbaObj(hexToRgba(hex)));
      S.vars[`color/${scale}/${step}`] = v;
    }
  }
  // brand فقط نام مستعار است؛ برای عوض کردن رنگ برند این‌ها را به پالت دیگری وصل کنید
  for (const step of Object.keys(TOKENS.palette[TOKENS.brandScale])) {
    const v = await getVariable(prim.c, `color/brand/${step}`, "COLOR", ["ALL_SCOPES"]);
    v.setValueForMode(prim.ids.Value, figma.variables.createVariableAlias(S.vars[`color/${TOKENS.brandScale}/${step}`]));
    v.description = "رنگ برند — برای تغییر برند، این را به یک رنگ دیگر از پالت وصل کنید";
    S.vars[`color/brand/${step}`] = v;
  }

  // ---- تم: چهار حالت، یا فقط حالت انتخابی روی پلن رایگان
  const theme = await getCollection("Kashi · Theme");
  for (const token of Object.keys(TOKENS.themes.dark)) {
    const scopes = COLOR_SCOPES[token.split("-")[0]] || ["ALL_SCOPES"];
    const v = await getVariable(theme.c, token.replace(/^(bg|text|border|chart)-/, "$1/"), "COLOR", scopes);
    for (const [mode, key] of THEME_MODES) {
      const val = TOKENS.themes[key][token];
      setVal(v, theme.ids, mode, val.alias ? figma.variables.createVariableAlias(S.vars[`color/${val.alias[0]}/${val.alias[1]}`]) : rgbaObj(val.rgba));
    }
    S.vars[token] = v;
  }

  // ---- گردی گوشه‌ها با چهار حالت (همان --k-radius-factor)
  const radius = await getCollection("Kashi · Radius");
  const factors = { Default: 1, Sharp: 0, Soft: 0.5, Round: 1.75 };
  const radii = Object.assign({}, TOKENS.radius, { checkbox: TOKENS.component.checkbox.radius });
  for (const [k, base] of Object.entries(radii)) {
    const v = await getVariable(radius.c, `radius/${k}`, "FLOAT", ["CORNER_RADIUS"]);
    for (const [mode, f] of Object.entries(factors)) setVal(v, radius.ids, mode, k === "full" ? 9999 : base * f);
    S.vars[`radius/${k}`] = v;
    S.numbers[`radius/${k}`] = base;
  }

  // ---- فاصله‌ها
  const space = await getCollection("Kashi · Spacing");
  for (const [k, val] of Object.entries(TOKENS.space)) {
    const v = await getVariable(space.c, `space/${k.replace(".", "_")}`, "FLOAT", ["GAP", "WIDTH_HEIGHT"]);
    v.setValueForMode(space.ids.Value, val);
    S.vars[`space/${k}`] = v;
  }

  // ---- تراکم: ارتفاع و فاصلهٔ داخلی کنترل‌ها (همان --k-density)
  const density = await getCollection("Kashi · Density");
  const dens = { Default: 1, Compact: 0.875, Comfortable: 1.125 };
  // همه از control در @kashi-ui/tokens (همان --k-control-* که CSS می‌خواند)؛ هیچ عددی این‌جا نوشته نمی‌شود
  const C = TOKENS.control;
  const controls = {};
  Object.keys(C.height).forEach((s) => { controls["control/height/" + s] = C.height[s]; });
  Object.keys(C["padding-x"]).forEach((s) => { controls["control/padding/" + s] = C["padding-x"][s]; });
  // .k-input: --k-input-height-* پیش‌فرضش --k-control-height-* است
  ["sm", "md", "lg"].forEach((s) => { controls["input/height/" + s] = C.height[s]; });
  controls["input/padding"] = C["padding-x"].md;
  // .k-card و .k-alert: --k-control-surface-padding-*
  Object.keys(C["surface-padding"]).forEach((s) => { controls["card/padding/" + s] = C["surface-padding"][s]; });
  controls["menu/item-height"] = C.height.sm; // .k-menu__item
  controls["tab/height"] = C.height.md; // .k-tabs__tab
  controls["alert/padding"] = C["surface-padding"].sm;
  for (const [k, base] of Object.entries(controls)) {
    const v = await getVariable(density.c, k, "FLOAT", [k.includes("height") ? "WIDTH_HEIGHT" : "GAP"]);
    for (const [mode, f] of Object.entries(dens)) setVal(v, density.ids, mode, Math.round(base * f));
    S.vars[k] = v;
    S.numbers[k] = base;
  }

  // ---- تایپوگرافی؛ فونت دلخواه (حتی فونت پولی) با عوض کردن یک متغیر
  const typo = await getCollection("Kashi · Typography");
  const scales = { Default: 1, Compact: 0.9375, Large: 1.125 };
  const fam = await getVariable(typo.c, "font/family/sans", "STRING", ["FONT_FAMILY"]);
  const disp = await getVariable(typo.c, "font/family/display", "STRING", ["FONT_FAMILY"]);
  for (const mode of Object.keys(typo.ids)) {
    setVal(fam, typo.ids, mode, S.family);
    setVal(disp, typo.ids, mode, S.family);
  }
  fam.description = "نام فونت متن؛ هر فونتی که روی سیستم نصب است (مثل IRANSans یا Yekan Bakh)";
  S.vars["font/family/sans"] = fam;
  S.vars["font/family/display"] = disp;
  for (const w of WEIGHTS) {
    const v = await getVariable(typo.c, `font/weight/${w}`, "STRING", ["FONT_STYLE"]);
    for (const mode of Object.keys(typo.ids)) setVal(v, typo.ids, mode, S.fonts[w].style);
    S.vars[`font/weight/${w}`] = v;
  }
  for (const [k, size] of Object.entries(TOKENS.font.size)) {
    const v = await getVariable(typo.c, `font/size/${k}`, "FLOAT", ["FONT_SIZE"]);
    for (const [mode, f] of Object.entries(scales)) setVal(v, typo.ids, mode, Math.round(size * f));
    S.vars[`font/size/${k}`] = v;
    for (const [kind, leading] of [["text", TOKENS.font.leading.normal], ["display", TOKENS.font.leading.tight]]) {
      const lh = await getVariable(typo.c, `font/line-height/${kind}-${k}`, "FLOAT", ["LINE_HEIGHT"]);
      for (const [mode, f] of Object.entries(scales)) setVal(lh, typo.ids, mode, Math.round(size * f * leading));
      S.vars[`font/line-height/${kind}-${k}`] = lh;
    }
  }
  // خط ثابت متن کنار چک‌باکس، رادیو و سوییچ (--k-check-line-height-default)
  const ctl = await getVariable(typo.c, "font/line-height/control", "FLOAT", ["LINE_HEIGHT"]);
  for (const [mode, f] of Object.entries(scales)) setVal(ctl, typo.ids, mode, Math.round(TOKENS.component.check["line-height"] * f));
  S.vars["font/line-height/control"] = ctl;

  // نقش‌های متن (text در @kashi-ui/tokens): اندازه، وزن و فونت ارجاع به متغیرهای بالا، ارتفاع خط به پیکسل در هر حالت
  for (const role of Object.keys(TOKENS.text)) {
    const r = TOKENS.text[role];
    const base = TOKENS.font.size[r.size];
    const size = await getVariable(typo.c, `text/${role}/size`, "FLOAT", ["FONT_SIZE"]);
    const lh = await getVariable(typo.c, `text/${role}/line-height`, "FLOAT", ["LINE_HEIGHT"]);
    const weight = await getVariable(typo.c, `text/${role}/weight`, "STRING", ["FONT_STYLE"]);
    for (const [mode, f] of Object.entries(scales)) {
      setVal(size, typo.ids, mode, figma.variables.createVariableAlias(S.vars[`font/size/${r.size}`]));
      setVal(lh, typo.ids, mode, Math.round(base * f * TOKENS.font.leading[r.leading]));
      setVal(weight, typo.ids, mode, figma.variables.createVariableAlias(S.vars[`font/weight/${r.weight}`]));
    }
    S.vars[`text/${role}/size`] = size;
    S.vars[`text/${role}/line-height`] = lh;
    S.vars[`text/${role}/weight`] = weight;
    // کد (mono) فونت سیستم است و در فیگما متغیر فونت ندارد
    if (r.family !== "mono") {
      const fam2 = await getVariable(typo.c, `text/${role}/family`, "STRING", ["FONT_FAMILY"]);
      for (const mode of Object.keys(typo.ids)) setVal(fam2, typo.ids, mode, figma.variables.createVariableAlias(S.vars[`font/family/${r.family}`]));
      S.vars[`text/${role}/family`] = fam2;
    }
  }

  await buildEffectVariables();
}

// ---------- سایه‌ها به شکل متغیر ----------
/**
 * هر لایهٔ سایه پنج متغیر در مجموعهٔ تم دارد (رنگ، x، y، محو، گسترش) تا در تیره و روشن فرق کند.
 * لایه‌ای که در یک تم نیست، با رنگ شفاف پر می‌شود.
 */
async function buildEffectVariables() {
  const theme = S.collections["Kashi · Theme"];
  const tokens = Object.keys(TOKENS.effects.dark);
  for (const token of tokens) {
    const layersOf = (key) => TOKENS.effects[key][token] || [];
    const n = Math.max(...THEME_MODES.map(([, key]) => layersOf(key).length));
    EFFECT_LAYERS[token] = [];
    for (let i = 0; i < n; i++) {
      const pickLayer = (mode) => layersOf(mode)[i] || null;
      const type = THEME_MODES.map(([, key]) => layersOf(key)[i]).find(Boolean).type;
      const base = `effect/${token}/${i + 1}`;
      const vars = {
        color: await getVariable(theme.node, `${base}/color`, "COLOR", ["EFFECT_COLOR"]),
        x: await getVariable(theme.node, `${base}/x`, "FLOAT", ["EFFECT_FLOAT"]),
        y: await getVariable(theme.node, `${base}/y`, "FLOAT", ["EFFECT_FLOAT"]),
        blur: await getVariable(theme.node, `${base}/blur`, "FLOAT", ["EFFECT_FLOAT"]),
        spread: await getVariable(theme.node, `${base}/spread`, "FLOAT", ["EFFECT_FLOAT"]),
      };
      for (const [mode, key] of THEME_MODES) {
        const l = pickLayer(key) || { x: 0, y: 0, blur: 0, spread: 0, rgba: [0, 0, 0, 0] };
        setVal(vars.color, theme.modes, mode, rgbaObj(l.rgba));
        setVal(vars.x, theme.modes, mode, l.x);
        setVal(vars.y, theme.modes, mode, l.y);
        setVal(vars.blur, theme.modes, mode, l.blur);
        setVal(vars.spread, theme.modes, mode, l.spread);
      }
      EFFECT_LAYERS[token].push({
        type,
        vars,
        value: (mode) => {
          const l = pickLayer(mode) || { x: 0, y: 0, blur: 0, spread: 0, rgba: [0, 0, 0, 0] };
          return { color: rgbaObj(l.rgba), x: l.x, y: l.y, blur: l.blur, spread: l.spread };
        },
      });
    }
  }
}

/** استایل‌هایی که نسخه‌های قبلی پلاگین ساخته بودند؛ حالا همه‌چیز Variable است */
async function removeLegacyStyles() {
  let removed = 0;
  for (const st of await figma.getLocalTextStylesAsync()) {
    if (/^(Display|Text) [0-9a-z]+\/(Regular|Medium|Semibold|Bold)$/.test(st.name)) { st.remove(); removed++; }
  }
  for (const st of await figma.getLocalEffectStylesAsync()) {
    if (/^(Dark|Light)\/(Shadow\/|Focus ring\/|Skeuomorphic|Button|Input|Elevated|Popover)/.test(st.name)) { st.remove(); removed++; }
  }
  return removed;
}
