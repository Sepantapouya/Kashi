import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { connect, detect, themeVars } from "../dist/index.js";
import { InitDataError, signInitData, validateInitData } from "../dist/server.js";

/** ریشهٔ ساختگی: فقط setAttribute و style که connect لازم دارد */
function fakeRoot() {
  const attrs = new Map(), vars = new Map();
  return {
    attrs, vars,
    setAttribute: (k, v) => attrs.set(k, v),
    removeAttribute: (k) => attrs.delete(k),
    style: { setProperty: (k, v) => vars.set(k, v), removeProperty: (k) => vars.delete(k) },
  };
}

/** Telegram.WebApp یا Bale.WebApp ساختگی که هر صدا زدن را ثبت می‌کند */
function fakeApp(extra = {}) {
  const calls = [], handlers = new Map();
  const btn = (name) => {
    const clicks = new Set();
    return {
      clicks,
      show: () => calls.push(`${name}.show`),
      hide: () => calls.push(`${name}.hide`),
      onClick: (f) => clicks.add(f),
      offClick: (f) => clicks.delete(f),
      setParams: (p) => calls.push(`${name}.setParams:${JSON.stringify(p)}`),
      showProgress: () => calls.push(`${name}.progress`),
      hideProgress: () => {},
    };
  };
  const app = {
    initData: "query_id=1&hash=x",
    initDataUnsafe: { user: { id: 7, first_name: "سارا" }, start_param: "ref42" },
    colorScheme: "dark",
    themeParams: { bg_color: "#17212b", text_color: "#f5f5f5", button_color: "#5288c1", button_text_color: "#ffffff", hint_color: "javascript:alert(1)" },
    viewportStableHeight: 640,
    safeAreaInset: { top: 20, bottom: 30, left: 0, right: 0 },
    contentSafeAreaInset: { top: 46 },
    ready: () => calls.push("ready"),
    expand: () => calls.push("expand"),
    onEvent: (e, f) => handlers.set(e, f),
    offEvent: (e) => handlers.delete(e),
    MainButton: btn("main"),
    BackButton: btn("back"),
    HapticFeedback: { impactOccurred: (s) => calls.push(`impact:${s}`), notificationOccurred: (t) => calls.push(`notify:${t}`), selectionChanged: () => calls.push("select") },
    showConfirm: (m, cb) => cb(true),
    ...extra,
  };
  return { app, calls, handlers };
}

test("detect: initData خالی یعنی بیرون از پیام‌رسان؛ بله پیش از تلگرام", () => {
  assert.equal(detect({}).platform, "web");
  assert.equal(detect({ Telegram: { WebApp: { initData: "" } } }).platform, "web");
  assert.equal(detect({ Telegram: { WebApp: { initData: "a=1" } } }).platform, "telegram");
  assert.equal(detect({ Bale: { WebApp: { initData: "a=1" } }, Telegram: { WebApp: { initData: "" } } }).platform, "bale");
});

test("themeVars: فقط رنگ #hex معتبر وارد CSS می‌شود", () => {
  const v = themeVars({ bg_color: "#fff", text_color: "red; background: url(x)", hint_color: "#123456", button_color: "#5288c1" });
  assert.equal(v["--k-bg-primary"], "#fff");
  assert.equal(v["--k-text-primary"], undefined);
  assert.equal(v["--k-text-tertiary"], "#123456");
  assert.equal(v["--k-bg-brand"], "#5288c1");
  assert.match(v["--k-bg-brand-hover"], /color-mix/);
  // brand: false رنگ برند خود برنامه را نگه می‌دارد
  assert.equal(themeVars({ button_color: "#5288c1" }, { brand: false })["--k-bg-brand"], undefined);
  assert.deepEqual(themeVars(undefined), {});
});

test("connect: ready و expand، تم، فاصلهٔ امن و ارتفاع روی ریشه", () => {
  const { app, calls } = fakeApp();
  const root = fakeRoot();
  const m = connect({ window: { Telegram: { WebApp: app } }, root });
  assert.equal(m.platform, "telegram");
  assert.deepEqual(calls.slice(0, 2), ["ready", "expand"]);
  assert.equal(root.attrs.get("data-miniapp"), "telegram");
  assert.equal(root.attrs.get("data-theme"), "dark");
  assert.equal(root.vars.get("--k-bg-primary"), "#17212b");
  assert.equal(root.vars.get("--k-text-tertiary"), undefined, "رنگ نامعتبر رد شد");
  assert.equal(root.vars.get("--k-miniapp-safe-top"), "66px", "فاصلهٔ دستگاه + نوار پیام‌رسان");
  assert.equal(root.vars.get("--k-miniapp-safe-bottom"), "30px");
  assert.equal(root.vars.get("--k-miniapp-height"), "640px");
  assert.equal(m.user.first_name, "سارا");
  assert.equal(m.startParam, "ref42");
  m.disconnect();
  assert.equal(root.vars.size, 0);
  assert.equal(root.attrs.has("data-miniapp"), false);
});

test("connect: با themeChanged تم دوباره نوشته می‌شود و شنونده‌ها خبر می‌گیرند", () => {
  const { app, handlers } = fakeApp();
  const root = fakeRoot();
  const m = connect({ window: { Telegram: { WebApp: app } }, root });
  let n = 0;
  m.subscribe(() => n++);
  app.colorScheme = "light";
  app.themeParams = { bg_color: "#ffffff" };
  handlers.get("themeChanged")();
  assert.equal(root.attrs.get("data-theme"), "light");
  assert.equal(root.vars.get("--k-bg-primary"), "#ffffff");
  assert.equal(root.vars.has("--k-bg-brand"), false, "متغیری که دیگر نیست پاک می‌شود");
  assert.equal(n, 1);
});

test("دکمهٔ اصلی و بازگشت: نمایش، کلیک و برداشتن", () => {
  const { app, calls } = fakeApp();
  const m = connect({ window: { Telegram: { WebApp: app } }, root: fakeRoot() });
  let clicked = 0;
  const h = m.mainButton({ text: "پرداخت", onClick: () => clicked++ });
  assert.ok(calls.some((c) => c.startsWith('main.setParams:{"text":"پرداخت","is_active":true')));
  [...app.MainButton.clicks][0]();
  assert.equal(clicked, 1);
  h.update({ loading: true });
  assert.ok(calls.includes("main.progress"));
  h.remove();
  assert.equal(app.MainButton.clicks.size, 0);
  assert.ok(calls.includes("main.hide"));
  let back = 0;
  const off = m.backButton(() => back++);
  [...app.BackButton.clicks][0]();
  off();
  assert.equal(back, 1);
  assert.equal(app.BackButton.clicks.size, 0);
});

test("بله بدون MainButton: mainButton null می‌دهد تا دکمهٔ کاشی نشان داده شود", () => {
  const { app } = fakeApp({ MainButton: undefined });
  const m = connect({ window: { Bale: { WebApp: app } }, root: fakeRoot() });
  assert.equal(m.platform, "bale");
  assert.equal(m.supports("mainButton"), false);
  assert.equal(m.mainButton({ text: "ثبت", onClick() {} }), null);
  assert.equal(m.supports("backButton"), true);
});

test("لرزش و تأیید: پیام‌رسان، و در مرورگر جایگزین", async () => {
  const { app, calls } = fakeApp();
  const m = connect({ window: { Telegram: { WebApp: app } }, root: fakeRoot() });
  m.haptic.impact("heavy");
  m.haptic.notify("success");
  m.haptic.select();
  assert.deepEqual(calls.filter((c) => /impact|notify|select/.test(c)), ["impact:heavy", "notify:success", "select"]);
  assert.equal(await m.confirm("حذف شود؟"), true);
  const vib = [];
  const web = connect({ window: { navigator: { vibrate: (p) => vib.push(p) }, confirm: () => false }, root: fakeRoot() });
  assert.equal(web.platform, "web");
  web.haptic.impact();
  assert.deepEqual(vib, [10]);
  assert.equal(await web.confirm("؟"), false);
  assert.equal(web.mainButton({ text: "x", onClick() {} }), null);
});

// ---------- سرور ----------
const TOKEN = "123456:TEST-token";
/** همان الگوریتم مستندات تلگرام، مستقل با node:crypto، تا signInitData را با چیزی جز خودش بسنجیم */
function reference(fields) {
  const check = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join("\n");
  const secret = createHmac("sha256", "WebAppData").update(TOKEN).digest();
  return createHmac("sha256", secret).update(check).digest("hex");
}
const NOW = 1_766_000_000_000;
const sample = () => ({ auth_date: String(NOW / 1000 - 60), query_id: "AAH", user: JSON.stringify({ id: 7, first_name: "سارا" }), start_param: "ref42" });
const encode = (f, hash) => new URLSearchParams({ ...f, hash }).toString();

test("server: امضا با پیاده‌سازی مرجع node:crypto یکی است", async () => {
  const f = sample();
  assert.equal(await signInitData(f, TOKEN), reference(f));
});

test("server: initData درست پذیرفته و تجزیه می‌شود", async () => {
  const f = sample();
  const d = await validateInitData(encode(f, reference(f)), TOKEN, { now: NOW });
  assert.equal(d.user.first_name, "سارا");
  assert.equal(d.startParam, "ref42");
  assert.equal(d.queryId, "AAH");
  assert.equal(d.fields.hash, undefined);
});

test("server: دست‌کاری، توکن دیگر، قدیمی بودن و نبودن hash رد می‌شوند", async () => {
  const f = sample();
  const good = reference(f);
  const code = (p) => p.then(() => "ok", (e) => (e instanceof InitDataError ? e.code : String(e)));
  assert.equal(await code(validateInitData(encode({ ...f, start_param: "admin" }, good), TOKEN, { now: NOW })), "bad-hash");
  assert.equal(await code(validateInitData(encode(f, good), "999:other", { now: NOW })), "bad-hash");
  assert.equal(await code(validateInitData(encode(f, good), TOKEN, { now: NOW + 2 * 86400_000 })), "expired");
  assert.equal(await code(validateInitData(encode(f, good), TOKEN, { now: NOW + 2 * 86400_000, maxAge: 0 })), "ok");
  assert.equal(await code(validateInitData(new URLSearchParams(f).toString(), TOKEN, { now: NOW })), "no-hash");
  assert.equal(await code(validateInitData("", TOKEN)), "missing");
});

test("waitForMiniApp: تا بار شدن اسکریپت async صبر می‌کند", async () => {
  const { waitForMiniApp } = await import("../dist/index.js");
  const listeners = {};
  const script = { src: "https://telegram.org/js/telegram-web-app.js", addEventListener: (e, f) => (listeners[e] = f) };
  const { app } = fakeApp();
  const win = { document: { readyState: "interactive", documentElement: fakeRoot(), querySelectorAll: () => [script] }, addEventListener() {}, removeEventListener() {} };
  const p = waitForMiniApp({ window: win, timeout: 5000 });
  setTimeout(() => { win.Telegram = { WebApp: app }; listeners.load(); }, 20);
  const m = await p;
  assert.equal(m.platform, "telegram");
});

test("waitForMiniApp: پس از load پنجره (اسکریپت خطا داده) بی‌معطلی مرورگر", async () => {
  const { connect: _c, ...mod } = await import("../dist/index.js?fresh");
  const script = { src: "https://tapi.bale.ai/miniapp.js", addEventListener() {}, removeEventListener() {} };
  const win = { document: { readyState: "complete", documentElement: fakeRoot(), querySelectorAll: () => [script] } };
  const t0 = Date.now();
  const m = await mod.waitForMiniApp({ window: win, timeout: 5000 });
  assert.equal(m.platform, "web");
  assert.ok(Date.now() - t0 < 100);
});

test("mainButton غیرفعال بعد از hideProgress هم غیرفعال می‌ماند و خطای تلگرام برنامه را نمی‌اندازد", () => {
  const { app } = fakeApp();
  let active = null;
  app.MainButton.hideProgress = () => { active = true; }; // تلگرام دکمه را فعال می‌کند
  app.MainButton.setParams = (p) => {
    if (!p.text) throw new Error("WebAppBottonParamInvalid");
    active = p.is_active;
  };
  const m = connect({ window: { Telegram: { WebApp: app } }, root: fakeRoot() });
  m.mainButton({ text: "پرداخت", disabled: true, onClick() {} });
  assert.equal(active, false);
  assert.doesNotThrow(() => m.mainButton({ text: "", onClick() {} }));
});
