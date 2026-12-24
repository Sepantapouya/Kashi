// ساخت خودکار مشخصات و رسانهٔ صفحه‌های کامپوننت (آناتومی، spec، حالت‌ها، ویدیوی حرکت، دسترس‌پذیری).
//
//   SPEC_PAGES=1 npm run build -w @kashi-ui/docs   اول سایت ساخته شود (صفحهٔ /test/spec/<slug>/ لازم است)
//   node apps/docs/scripts/spec-media.mjs         همهٔ کامپوننت‌های src/data/specs.ts
//   node apps/docs/scripts/spec-media.mjs button  فقط یکی
//
// چه می‌سازد:
//   src/data/spec/<slug>.json   اندازه‌های واقعی هر جزء (getComputedStyle در Chromium)، توکن هر ویژگی (از متن CSS خود
//                                کامپوننت)، کنتراست اندازه‌گیری‌شده و اندازهٔ هدف لمسی
//   public/spec/<slug>/*.webp   آناتومی و حالت‌ها در تم روشن و تیره (۲x)
//   public/spec/<slug>/*.webm|mp4  ویدیوی تعامل با نشانگر ماوس و کلید، در هر دو تم، با پوستر
// عددی دستی در کار نیست: اگر توکن یا CSS عوض شود، اجرای دوبارهٔ همین اسکریپت همه را به‌روز می‌کند.
// به ffmpeg نیاز دارد (برای فشرده‌سازی ویدیو). سقف حجم هر فایل پایین‌تر تعریف شده و بیشتر از آن خطاست.
import { chromium } from "playwright";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SPECS, specSlug } from "../src/data/specs.ts";

const DOCS = join(dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = join(DOCS, "../..");
const PORT = 4431;
// SPEC_BASE=http://127.0.0.1:4471 برای اجرا روی سرور توسعه (بدون ساختن کل سایت)
const BASE = process.env.SPEC_BASE ?? `http://127.0.0.1:${PORT}`;
const THEMES = ["light", "dark"];
/** سقف حجم هر فایل (بایت) */
const BUDGET = { image: 60_000, video: 350_000, poster: 40_000 };
/** اندازهٔ قاب ویدیو (پیکسل CSS) */
const VIDEO = { width: 560, height: 280 };
/** زمان ثابت (مثل tests/visual) تا «امروز» تقویم و زمان نسبی در هر اجرا یکی باشد؛ زمان‌سنج‌ها کار می‌کنند */
const NOW = new Date("2026-11-07T10:00:00+03:30");

if (!process.env.SPEC_BASE && !existsSync(join(DOCS, "dist/test/spec"))) {
  console.error("اول سایت را بسازید: SPEC_PAGES=1 npm run build -w @kashi-ui/docs");
  process.exit(1);
}

// ———————————————— توکن‌ها از متن CSS ————————————————

const TOKEN_CSS = readFileSync(join(ROOT, "packages/css/dist/tokens.css"), "utf8");
const DEFINED = new Set([...TOKEN_CSS.matchAll(/(--k-[\w-]+)\s*:/g)].map((m) => m[1]));
const COMPONENT_CSS = readdirSync(join(ROOT, "packages/css/src/components")).filter((f) => f.endsWith(".css"))
  .map((f) => readFileSync(join(ROOT, "packages/css/src/components", f), "utf8")).join("\n");

/** قاعده‌های سطح بالا (بیرون از @media و @keyframes): [انتخابگرها، بدنه] */
function topRules(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  let depth = 0, start = 0, sel = "", skip = false;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "{") {
      if (depth === 0) { sel = css.slice(start, i).trim(); skip = sel.startsWith("@"); start = i + 1; }
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) { if (!skip) rules.push([sel.split(",").map((s) => s.trim()), css.slice(start, i)]); start = i + 1; }
    }
  }
  return rules;
}
const RULES = topRules(COMPONENT_CSS);

/** اعلان‌های قاعده‌هایی که انتخابگرشان دقیقاً یکی از این کلاس‌هاست؛ بعدی‌ها مقدار قبلی را بازنویسی می‌کنند */
function declsFor(classes) {
  const out = new Map();
  for (const cls of classes) {
    for (const [sels, body] of RULES) {
      if (!sels.includes(cls)) continue;
      for (const d of body.split(";")) {
        const at = d.indexOf(":");
        if (at > 0) out.set(d.slice(0, at).trim(), d.slice(at + 1).trim());
      }
    }
  }
  return out;
}

const PROPS = {
  height: ["block-size", "height"], width: ["inline-size", "width"],
  "padding-inline": ["padding-inline", "padding"], "padding-block": ["padding-block", "padding"],
  gap: ["gap", "column-gap"], radius: ["border-radius"], border: ["border-width", "border"],
  "font-size": ["font-size"], "font-weight": ["font-weight"], "line-height": ["line-height"],
  color: ["color"], bg: ["background-color", "background"], "border-color": ["border-color", "border"], motion: ["transition"],
};

/** توکن‌های یک ویژگی: متغیرهای محلی (--_h) باز می‌شوند تا به --k-* برسیم */
function tokensFor(classes, metric) {
  if (!classes?.length) return { tokens: [], hooks: [] };
  const decls = declsFor(classes);
  const prop = PROPS[metric].find((p) => decls.has(p));
  if (!prop) return { tokens: [], hooks: [] };
  let value = decls.get(prop);
  for (let i = 0; i < 8 && /var\(--_[\w-]+/.test(value); i++) {
    value = value.replace(/var\((--_[\w-]+)(?:,[^()]*)?\)/g, (m, name) => (decls.has(name) ? decls.get(name) : m));
  }
  const names = [...new Set([...value.matchAll(/--k-[\w-]+/g)].map((m) => m[0]))];
  return { tokens: names.filter((n) => DEFINED.has(n)), hooks: names.filter((n) => !DEFINED.has(n)), source: `${prop}: ${value}` };
}

// ———————————————— رنگ و کنتراست ————————————————

const lum = ([r, g, b]) => {
  const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x); return (l1 + 0.05) / (l2 + 0.05); };
const hex = ([r, g, b]) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;

// ———————————————— مرورگر ————————————————

/** اندازه‌گیری در صفحه: جعبهٔ هر جزء نسبت به قاب و ویژگی‌های محاسبه‌شده؛ رنگ‌ها با بوم به RGB تبدیل می‌شوند */
async function measure(page, parts, whole) {
  return page.evaluate(([parts, whole]) => {
    const stage = document.querySelector("[data-lab=anatomy] [data-stage]");
    const s = whole ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : stage.getBoundingClientRect();
    // در حالت کل صفحه، اجزا در لایهٔ بالا هم هستند؛ از کل سند جستجو می‌شود
    const root = whole ? document : stage;
    const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "#000"; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3]]; };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] > 250) return c; } return [255, 255, 255, 255]; };
    return parts.map((p) => {
      const el = root.querySelector(p.sel);
      if (!el) return { missing: true };
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const v = {
        height: r.height, width: r.width, "padding-inline": parseFloat(cs.paddingInlineStart), "padding-block": parseFloat(cs.paddingBlockStart),
        gap: parseFloat(cs.columnGap) || 0, radius: parseFloat(cs.borderStartStartRadius), border: parseFloat(cs.borderTopWidth),
        "font-size": parseFloat(cs.fontSize), "font-weight": Number(cs.fontWeight), "line-height": parseFloat(cs.lineHeight) || null,
        color: rgb(cs.color), bg: bgOf(el), "border-color": rgb(cs.borderTopColor), motion: cs.transitionDuration.split(",")[0].trim(),
      };
      return { box: { x: (r.left - s.left) / s.width, y: (r.top - s.top) / s.height, w: r.width / s.width, h: r.height / s.height }, v };
    });
  }, [parts, whole]);
}

/** PNG → WebP با رمزگذار خود Chromium (بدون وابستگی اضافه) */
async function webp(page, png, quality = 0.88) {
  const b64 = await page.evaluate(async ([data, q]) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
    c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL("image/webp", q).split(",")[1];
  }, [png.toString("base64"), quality]);
  return Buffer.from(b64, "base64");
}

const sizes = [];
function save(file, buf, kind) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, buf);
  const rel = file.slice(join(DOCS, "public").length);
  sizes.push([rel, buf.length, BUDGET[kind]]);
  return rel;
}

async function ready(page) {
  await page.waitForSelector("html[data-ready]");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
}

async function run(page, steps, scope) {
  for (const [op, arg, dx = 0, dy = 0] of steps) {
    if (op === "wait") await page.waitForTimeout(arg);
    else if (op === "move" || op === "click" || op === "press" || op === "drag" || op === "wheel") {
      const b = await page.locator(`${scope} ${arg}`).first().boundingBox();
      if (!b) throw new Error(`سناریوی ویدیو: «${arg}» در ${scope} دیده نمی‌شود`);
      const x = b.x + b.width / 2, y = b.y + b.height / 2;
      await page.mouse.move(x, y, { steps: 18 });
      if (op === "click") { await page.mouse.down(); await page.waitForTimeout(140); await page.mouse.up(); }
      if (op === "press") await page.mouse.down();
      // کشیدن با انگشت (ردیف فهرست، برگهٔ پایین) و چرخاندن (چرخ انتخاب)
      if (op === "drag") { await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 24 }); await page.waitForTimeout(120); await page.mouse.up(); }
// رویداد چرخ ماوس هنگام عکس‌برداری پشت سر هم گاهی به صفحه می‌رسد، نه ستون؛ خود ظرف اسکرول می‌شود
      if (op === "wheel") await page.locator(`${scope} ${arg}`).first().evaluate((el, d) => [el, ...el.querySelectorAll("*")].find((n) => n.scrollHeight > n.clientHeight + 1)?.scrollBy({ top: d, behavior: "smooth" }), dx);
    } else if (op === "key") {
      // کلید روی صفحه نشان داده می‌شود؛ ControlOrMeta روی هر سیستم «Ctrl» نوشته می‌شود
      await page.evaluate((k) => window.__key?.(k === " " ? "Space" : k.replace("ControlOrMeta+", "Ctrl + ").replace("Shift+", "Shift + ")), arg);
      await page.keyboard.press(arg);
    } else if (op === "type") {
      await page.keyboard.type(arg, { delay: 90 });
    }
  }
}

function ffmpeg(args) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
}

const server = process.env.SPEC_BASE ? null : spawn(process.execPath, [join(ROOT, "tests/visual/serve.mjs"), String(PORT)], { cwd: ROOT, stdio: "ignore" });
const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome" }).catch(() => chromium.launch());
const only = process.argv.slice(2);

try {
  await new Promise((r) => setTimeout(r, 500));
  for (const [path, spec] of Object.entries(SPECS)) {
    const slug = specSlug(path);
    if (only.length && !only.includes(slug)) continue;
    const out = join(DOCS, "public/spec", slug);
    rmSync(out, { recursive: true, force: true });
    const data = { generated: "scripts/spec-media.mjs", anatomy: {}, parts: [], states: [], motion: [], a11y: {} };

    for (const theme of THEMES) {
      const whole = !!spec.viewport;
      const ctx = await browser.newContext({ deviceScaleFactor: 2, viewport: spec.viewport ?? { width: 900, height: 700 }, locale: "fa-IR", permissions: ["clipboard-read", "clipboard-write"] });
      await ctx.clock.setFixedTime(NOW);
      const page = await ctx.newPage();
      await page.goto(`${BASE}/test/spec/${slug}/?show=anatomy&theme=${theme}`);
      await ready(page);
      const stage = page.locator("[data-lab=anatomy] [data-stage]");
      const png = whole ? await page.screenshot() : await stage.screenshot();
      const box = whole ? spec.viewport : await stage.boundingBox();
      data.anatomy[theme] = save(join(out, `anatomy-${theme}.webp`), await webp(page, png), "image");
      data.anatomy.ratio = `${Math.round(box.width)} / ${Math.round(box.height)}`;

      const m = await measure(page, spec.parts, whole);
      spec.parts.forEach((p, i) => {
        if (m[i].missing) throw new Error(`${slug}: جزء «${p.name}» با ${p.sel} پیدا نشد`);
        const part = data.parts[i] ??= { name: p.name, box: m[i].box, metrics: [], contrast: {} };
        if (theme === "light") {
          part.metrics = (p.measure ?? []).map((k) => ({ k, value: m[i].v[k], ...tokensFor(p.css, k) }));
        }
        part.colors ??= {};
        part.colors[theme] = { color: hex(m[i].v.color), bg: hex(m[i].v.bg), border: hex(m[i].v["border-color"]) };
        if (p.contrast) part.contrast[theme] = { fg: hex(m[i].v.color), bg: hex(m[i].v.bg), ratio: Math.round(ratio(m[i].v.color, m[i].v.bg) * 100) / 100 };
      });
      if (theme === "light") {
        const t = await page.locator(whole ? spec.a11y.target : `[data-lab=anatomy] [data-stage] ${spec.a11y.target}`).first().boundingBox();
        data.a11y.target = { w: Math.round(t.width * 10) / 10, h: Math.round(t.height * 10) / 10 };
      }

      // حالت‌ها: هر خانه جدا، تا hover و فوکوس یکی روی دیگری اثر نگذارد
      await page.goto(`${BASE}/test/spec/${slug}/?show=states&theme=${theme}`);
      await ready(page);
      for (const [i, st] of spec.states.entries()) {
        if (whole) {
          await page.goto(`${BASE}/test/spec/${slug}/?show=${encodeURIComponent(`state:${st.key}`)}&theme=${theme}`);
          await ready(page);
        }
        const cell = page.locator(`[data-lab-state="${st.key}"]`);
        const target = cell.locator("[data-target]").first();
        const t = (await target.count()) ? target : cell.locator("button, input, summary, a, [tabindex]").first();
        // hover و فشردن روی عنصر دیدنی (رادیوی پنهان گزینه‌ها برچسبش را می‌خواهد)
        const tv = (await target.count()) ? target : cell.locator("button, label, summary, a, input, [tabindex]").filter({ visible: true }).first();
        await page.mouse.move(0, 0);
        if (st.act === "hover") await tv.hover();
        if (st.act === "press") { await tv.hover(); await page.mouse.down(); }
        if (st.act === "focus") {
          // فوکوس با کیبورد تا :focus-visible فعال شود: آخرین تعامل باید کلید باشد، نه ماوس
          // با Tab واقعی تا فوکوس به این خانه برسد (data-target اگر هست؛ وگرنه هر عنصری داخل خانه، مثل رادیوی انتخاب‌شده)
          const hasTarget = (await target.count()) > 0;
          const inside = () => (hasTarget ? target : cell).evaluate((el) => el === document.activeElement || el.contains(document.activeElement));
          for (let n = 0; n < 60 && !(await inside()); n++) await page.keyboard.press("Tab");
        }
        await page.waitForTimeout(80);
        const img = await webp(page, whole ? await page.screenshot({ animations: "disabled" }) : await cell.screenshot({ animations: "disabled" }));
        const s = (data.states[i] ??= { key: st.key, img: {} });
        s.img[theme] = save(join(out, `state-${st.key}-${theme}.webp`), img, "image");
        if (st.act === "press") await page.mouse.up();
        await page.evaluate(() => document.activeElement?.blur());
      }
      await ctx.close();

      // ویدیو: recordVideo در Playwright فقط ۱x ضبط می‌کند و روی رتینا تار است؛ این‌جا فریم‌ها عکس ۲x‌اند و
      // هر کدام زمان خودش را دارد؛ ffmpeg با concat و مدت هر فریم، ویدیوی ۳۰ فریمی یکنواخت می‌سازد
      for (const [i, mo] of spec.motion.entries()) {
        const tmp = mkdtempSync(join(tmpdir(), "kashi-media-"));
        const vctx = await browser.newContext({ viewport: spec.video ?? spec.viewport ?? VIDEO, deviceScaleFactor: 2, locale: "fa-IR", permissions: ["clipboard-read", "clipboard-write"] });
        await vctx.clock.setFixedTime(NOW);
        const vp = await vctx.newPage();
        await vp.goto(`${BASE}/test/spec/${slug}/?show=${encodeURIComponent(`motion:${mo.key}`)}&theme=${theme}`);
        await ready(vp);
        const posterPng = await vp.screenshot();
        // ضبط: عکس‌های پشت سر هم با deviceScaleFactor ۲ هم‌زمان با سناریو (screencast در CDP فقط ۱x می‌دهد)
        const frames = [];
        let recording = true;
        const s0 = Date.now() / 1000;
        const loop = (async () => {
          while (recording) {
            const t = Date.now() / 1000;
            const file = join(tmp, `f${String(frames.length).padStart(5, "0")}.jpg`);
            writeFileSync(file, await vp.screenshot({ type: "jpeg", quality: 92, animations: "allow", caret: "initial" }));
            frames.push({ file, t });
          }
        })();
        try {
          await run(vp, mo.steps, `[data-lab="motion:${mo.key}"]`);
        } finally {
          // خطای سناریو گزارش شود، نه خطای عکس نیمه‌کارهٔ حلقه
          recording = false;
          await loop.catch(() => {});
        }
        const s1 = Date.now() / 1000;
        await vctx.close();
        if (!frames.length) throw new Error(`${slug}/${mo.key}: هیچ فریمی ضبط نشد`);
        // فهرست concat: هر فریم تا فریم بعد (یا پایان سناریو) روی صفحه می‌ماند
        const list = frames.map((f, n) => {
          const end = n + 1 < frames.length ? frames[n + 1].t : s1;
          const start = n === 0 ? Math.min(f.t, s0) : f.t;
          return `file '${f.file}'\nduration ${Math.max(0.001, end - start).toFixed(3)}`;
        }).join("\n") + `\nfile '${frames.at(-1).file}'\n`;
        writeFileSync(join(tmp, "list.txt"), list);
        const dur = s1 - s0;
        console.log(`  ${slug}/${mo.key}/${theme}: ${frames.length} فریم در ${dur.toFixed(1)} ثانیه (${(frames.length / dur).toFixed(0)} فریم بر ثانیه)`);
        const base = join(out, `motion-${mo.key}-${theme}`);
        mkdirSync(out, { recursive: true });
        const input = ["-f", "concat", "-safe", "0", "-i", join(tmp, "list.txt")];
        ffmpeg([...input, "-an", "-vf", "fps=30", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "40", "-row-mt", "1", `${base}.webm`]);
        ffmpeg([...input, "-an", "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-crf", "28", "-preset", "slow", "-movflags", "+faststart", `${base}.mp4`]);
        const page2 = await browser.newPage();
        const poster = await webp(page2, posterPng, 0.8);
        await page2.close();
        const mv = (data.motion[i] ??= { key: mo.key, dur: Math.round(dur * 10) / 10, src: {} });
        mv.src[theme] = {
          webm: save(`${base}.webm`, readFileSync(`${base}.webm`), "video"),
          mp4: save(`${base}.mp4`, readFileSync(`${base}.mp4`), "video"),
          poster: save(`${base}.webp`, poster, "poster"),
        };
        rmSync(tmp, { recursive: true, force: true });
      }
    }

    data.bytes = sizes.filter(([f]) => f.startsWith(`/spec/${slug}/`)).reduce((a, [, n]) => a + n, 0);
    mkdirSync(join(DOCS, "src/data/spec"), { recursive: true });
    writeFileSync(join(DOCS, "src/data/spec", `${slug}.json`), `${JSON.stringify(data, null, 1)}\n`);
    console.log(`✓ ${slug}: ${data.parts.length} جزء، ${data.states.length} حالت، ${data.motion.length} ویدیو، ${(data.bytes / 1024).toFixed(0)} KB رسانه`);
  }
} finally {
  await browser.close();
  server?.kill();
}

const over = sizes.filter(([, n, max]) => max && n > max);
for (const [f, n, max] of sizes) console.log(`  ${(n / 1024).toFixed(1).padStart(6)} KB  ${f}${max && n > max ? `  ✗ بیشتر از ${max / 1000} KB` : ""}`);
if (over.length) {
  console.error(`${over.length} فایل از سقف حجم بزرگ‌تر است`);
  process.exit(1);
}
