// پلن رایگان و پروفشنال فیگما: حالت‌های متغیر، رد شدن mode، اجرای دوباره و به خاطر سپردن انتخاب
import vm from "node:vm";
import assert from "node:assert/strict";
import { themes, contrastThemes, palette } from "../../../packages/tokens/src/tokens.js";
import { createFigma } from "./mock-figma.mjs";

export const FREE = 1;
export const PROFESSIONAL = 10; // سقف رسمی هر مجموعه در پلن پروفشنال
const NAMES = { light: "Light", dark: "Dark", "light-contrast": "Light · High contrast", "dark-contrast": "Dark · High contrast" };
const KEYS = Object.keys(NAMES);

// مقدار مورد انتظار مستقیم از توکن‌ها، نه از خروجی build پلاگین
const tokens = (key) => (key.endsWith("-contrast") ? { ...themes[key.split("-")[0]], ...contrastThemes[key.split("-")[0]] } : themes[key]);
const hexOf = (s) => {
  const m = /^var\(--k-([a-z]+)-([\d_]+)\)$/.exec(s);
  return (m ? palette[m[1] === "brand" ? "firoozeh" : m[1]][m[2].replace("_", ".")] : s).toLowerCase();
};
const SAMPLE = ["bg-primary", "bg-brand", "text-primary", "text-secondary", "text-brand", "border-primary", "border-brand"];

/** پلاگین را در یک فایل (تازه یا موجود) باز می‌کند؛ مثل بستن و دوباره باز کردن پنل */
export async function open({ code, fonts, maxModes, storage, figma = createFigma({ fonts, maxModes, storage }) }) {
  figma._messages.length = 0;
  vm.runInContext(code, vm.createContext({ figma, __html__: "", setTimeout, console, Promise, Math, JSON, Date, Object, Array, String, Number, Error }), { filename: "code.js" });
  while (!figma._messages.some((m) => m.type === "init" || m.type === "error")) await new Promise((r) => setTimeout(r, 0));
  return figma;
}
const last = (figma, type) => figma._messages.filter((m) => m.type === type).pop();
async function build(figma, msg) {
  figma._messages.length = 0;
  await figma.ui.onmessage(Object.assign({ type: "build", components: false, font: "Vazirmatn" }, msg));
  assert.ok(!last(figma, "error"), last(figma, "error")?.message);
  const summary = last(figma, "done")?.summary;
  if (summary) assert.deepEqual([...summary.errors], []);
  return summary;
}
const col = (figma, name) => figma._collections.find((c) => c.name === `Kashi · ${name}`);
const modeNames = (figma, name) => col(figma, name).modes.map((m) => m.name);
const variable = (figma, c, name) => figma._variables.find((v) => v.variableCollectionId === c.id && v.name === name);
function resolve(figma, v, modeId) {
  const val = v.valuesByMode[modeId];
  if (!val || val.type !== "VARIABLE_ALIAS") return val;
  const target = figma._variables.find((x) => x.id === val.id);
  return resolve(figma, target, Object.keys(target.valuesByMode)[0]);
}
const toHex = ({ r, g, b, a }) => "#" + [r, g, b].concat(a < 1 ? [a] : []).map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");

/** هر mode تم همان رنگ‌های توکن خودش را دارد و هیچ متغیری بی‌مقدار نیست */
function checkValues(figma, keys) {
  const c = col(figma, "Theme");
  let checked = 0;
  for (const key of keys) {
    const mode = c.modes.find((m) => m.name === NAMES[key]);
    assert.ok(mode, `${key}: mode missing`);
    for (const t of SAMPLE) {
      const want = hexOf(tokens(key)[t]);
      if (!want.startsWith("#")) continue;
      assert.equal(toHex(resolve(figma, variable(figma, c, t.replace("-", "/")), mode.modeId)), want, `${key}: ${t}`);
      checked++;
    }
  }
  assert.ok(checked >= keys.length * 4, `only ${checked} colors compared`);
  for (const x of figma._collections) for (const v of figma._variables.filter((y) => y.variableCollectionId === x.id))
    for (const m of x.modes) assert.notEqual(v.valuesByMode[m.modeId], undefined, `${x.name}/${v.name} has no value in ${m.name}`);
}
const noDuplicates = (figma) => {
  assert.equal(new Set(figma._collections.map((c) => c.name)).size, figma._collections.length, "no duplicate collections");
  assert.ok(!figma._collections.some((c) => /plan check/.test(c.name)), "the temporary collection is removed");
};

export async function testPlans({ code, fonts }) {
  const env = { code, fonts };

  // ---- پلن رایگان: هر چهار حالت، با همهٔ صفحه‌ها
  for (const key of KEYS) {
    const figma = await open({ ...env, maxModes: FREE });
    assert.equal(last(figma, "init").choice.plan, null, "a new user is asked, not assumed");
    const s = await build(figma, { plan: "free", theme: key, components: true });
    assert.deepEqual([...s.themes], [key]);
    assert.ok(s.sets > 60, `${key}: full kit on the free plan`);
    for (const c of figma._collections) assert.equal(c.modes.length, 1, `${c.name}: one mode`);
    assert.deepEqual(modeNames(figma, "Theme"), [NAMES[key]]);
    assert.deepEqual(modeNames(figma, "Radius"), ["Default"]);
    checkValues(figma, [key]);
    noDuplicates(figma);
    // صفحه‌ها روی همان mode هستند و رنگ پشتیبان هر paint (وقتی متغیر در دسترس نیست) از همان تم است
    const page = figma.root.children.find((p) => p.getPluginData("kashi-page") === "actions/button");
    const frame = page.children.find((n) => n.getPluginData("kashi-root"));
    assert.equal(frame.explicitVariableModes[col(figma, "Theme").id], col(figma, "Theme").modes[0].modeId);
    const { r, g, b } = frame.fills[0].color;
    assert.equal(toHex({ r, g, b, a: 1 }), hexOf(tokens(key)["bg-primary"]), `${key}: page background`);
    // متن‌های کیت وعدهٔ mode های دیگر را نمی‌دهند
    const copy = figma.root.findAll((n) => n.type === "TEXT").map((n) => n.characters).join("\n");
    assert.ok(copy.includes(`تم این فایل: ${NAMES[key]}`), `${key}: cover names the mode`);
    assert.ok(!/Radius چهار mode|چهار mode مقدار/.test(copy), `${key}: no copy about missing modes`);
  }
  console.log("  free plan: light, dark and both high-contrast kits built with their own values");

  // ---- پروفشنال: همهٔ حالت‌ها، با هر پیش‌فرض
  for (const key of KEYS) {
    const figma = await open({ ...env, maxModes: PROFESSIONAL });
    const s = await build(figma, { plan: "pro", theme: key });
    assert.equal(modeNames(figma, "Theme")[0], NAMES[key], "chosen theme is the default column");
    assert.deepEqual([...s.themes].sort(), [...KEYS].sort());
    assert.deepEqual(modeNames(figma, "Radius"), ["Default", "Sharp", "Soft", "Round"]);
    assert.equal(modeNames(figma, "Density").length, 3);
    assert.equal(modeNames(figma, "Typography").length, 3);
    checkValues(figma, KEYS);
    noDuplicates(figma);
  }

  // ---- پروفشنال انتخاب شده ولی فیگما اجازه نمی‌دهد: فایل دست نمی‌خورد
  for (const maxModes of [1, 3]) {
    const figma = await open({ ...env, maxModes });
    const pages = figma.root.children.length;
    const s = await build(figma, { plan: "pro", theme: "dark", components: true });
    assert.equal(s, undefined, "no success report");
    assert.equal(last(figma, "plan-refused").limit, maxModes);
    assert.match(last(figma, "plan-refused").message, /Limited to/);
    assert.equal(figma._collections.length, 0, "no collections left behind");
    assert.equal(figma._variables.length, 0, "no variables left behind");
    assert.equal(figma.root.children.length, pages, "no pages left behind");
    assert.equal(figma.root.getPluginData("kashi-version"), "");
    assert.deepEqual(figma._storage, {}, "a refused choice is not remembered");
    // بعد از انتخاب یک حالت، کیت کامل ساخته می‌شود
    await build(figma, { plan: "free", theme: "dark-contrast" });
    assert.deepEqual(modeNames(figma, "Theme"), [NAMES["dark-contrast"]]);
    checkValues(figma, ["dark-contrast"]);
  }
  // رد شدن روی فایلی که کیت دارد هم چیزی را عوض نمی‌کند
  {
    const figma = await open({ ...env, maxModes: FREE });
    await build(figma, { plan: "free", theme: "light" });
    const before = JSON.stringify([figma._collections.map((c) => [c.name, c.modes]), figma._variables.map((v) => [v.name, v.valuesByMode])]);
    await build(figma, { plan: "pro", theme: "dark" });
    assert.ok(last(figma, "plan-refused"));
    assert.equal(JSON.stringify([figma._collections.map((c) => [c.name, c.modes]), figma._variables.map((v) => [v.name, v.valuesByMode])]), before, "existing kit untouched");
  }
  console.log("  refused modes: nothing built, existing kit untouched, single mode works after");

  // ---- اجرای دوباره: عوض کردن حالت در پلن رایگان، بعد ارتقا به پروفشنال
  {
    const figma = await open({ ...env, maxModes: FREE });
    await build(figma, { plan: "free", theme: "light", components: true });
    const theme = col(figma, "Theme");
    const modeId = theme.modes[0].modeId;
    const ids = figma._variables.map((v) => v.id).join();
    const button = figma.root.findAll((n) => n.type === "COMPONENT_SET" && n.name === "Button")[0];
    for (const key of ["dark-contrast", "dark", "light-contrast", "light"]) {
      await build(figma, { plan: "free", theme: key });
      assert.deepEqual(theme.modes, [{ modeId, name: NAMES[key] }], "same mode, new name");
      assert.equal(figma._variables.map((v) => v.id).join(), ids, "same variables");
      checkValues(figma, [key]);
    }
    // متغیری که خود کاربر به مجموعه اضافه کرده
    const mine = figma.variables.createVariable("my/color", theme, "FLOAT");
    mine.setValueForMode(modeId, 7);

    figma._maxModes = PROFESSIONAL;
    await build(figma, { plan: "pro", theme: "light", components: true });
    assert.equal(theme.modes[0].modeId, modeId, "Free → Professional keeps the mode designs already use");
    assert.deepEqual(modeNames(figma, "Theme"), [NAMES.light, NAMES.dark, NAMES["light-contrast"], NAMES["dark-contrast"]]);
    assert.equal(figma._variables.filter((v) => v !== mine).map((v) => v.id).join(), ids, "upgrade adds no variables");
    assert.equal(figma.root.findAll((n) => n.type === "COMPONENT_SET" && n.name === "Button")[0], button, "components updated in place");
    checkValues(figma, KEYS);
    noDuplicates(figma);

    // عوض کردن پیش‌فرض: فقط دو mode جا عوض می‌کنند؛ بقیه و mode خود کاربر می‌مانند
    const own = theme.addMode("برند من");
    const idOf = (key) => theme.modes.find((m) => m.name === NAMES[key]).modeId;
    const [lc, dc, dark] = [idOf("light-contrast"), idOf("dark-contrast"), idOf("dark")];
    mine.setValueForMode(dark, 9);
    await build(figma, { plan: "pro", theme: "dark" });
    assert.equal(theme.modes[0].name, NAMES.dark);
    assert.equal(idOf("light-contrast"), lc);
    assert.equal(idOf("dark-contrast"), dc);
    assert.equal(theme.modes.find((m) => m.modeId === own).name, "برند من");
    assert.equal(mine.valuesByMode[idOf("dark")], 9, "user variable keeps its dark value");
    assert.equal(mine.valuesByMode[idOf("light")], 7, "user variable keeps its light value");
    assert.equal(theme.modes.length, 5);
    for (const key of KEYS) assert.ok(idOf(key));

    // پایین آمدن به پلن رایگان: mode های موجود پاک نمی‌شوند و اجرای دوباره کار می‌کند
    figma._maxModes = FREE;
    const s = await build(figma, { plan: "free", theme: "dark-contrast" });
    assert.equal(s.themes.length, 4, "existing modes are kept and reported");
    assert.equal(theme.modes[0].name, NAMES["dark-contrast"]);
    assert.ok(await build(figma, { plan: "pro", theme: "dark" }), "nothing to add, so Figma is not asked for more modes");
    assert.ok(!last(figma, "plan-refused"));
  }
  console.log("  re-runs: switch mode, Free → Professional and back, no duplicates");

  // ---- انتخاب قبلی: در خود فایل و برای فایل بعدی
  {
    const storage = {};
    const figma = await open({ ...env, maxModes: FREE, storage });
    await build(figma, { plan: "free", theme: "light-contrast" });
    const again = last(await open({ ...env, figma }), "init").choice;
    assert.deepEqual({ ...again, themes: [...again.themes] }, { plan: "free", theme: "light-contrast", themes: ["light-contrast"], fromFile: true });
    const other = last(await open({ ...env, maxModes: FREE, storage }), "init").choice;
    assert.deepEqual({ ...other, themes: [...other.themes] }, { plan: "free", theme: "light-contrast", themes: [], fromFile: false });
    // فایلی از نسخهٔ قبلی پلاگین انتخاب ذخیره‌شده ندارد؛ از روی mode ها فهمیده می‌شود
    figma.root.setPluginData("kashi-plan", "");
    assert.equal(last(await open({ ...env, figma }), "init").choice.plan, "free");
    // clientStorage خراب جلوی کار را نمی‌گیرد
    const broken = createFigma({ fonts, maxModes: FREE });
    broken.clientStorage = { getAsync: async () => { throw new Error("no storage"); }, setAsync: async () => { throw new Error("no storage"); } };
    await open({ ...env, figma: broken });
    assert.ok(await build(broken, { plan: "free", theme: "dark" }));
  }
  console.log("  last choice remembered per file and per user");
}
