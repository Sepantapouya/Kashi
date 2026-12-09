// متن وابسته به ساعت: سرور (UTC، لحظهٔ ساخت صفحه) با مرورگر فرق دارد و نباید خطای hydrate بدهد
import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createElement as h, act } from "react";
import { renderToString } from "react-dom/server";

const win = new Window({ url: "http://localhost/" });
for (const k of ["window", "document", "navigator", "HTMLElement", "HTMLInputElement", "Node", "Event", "KeyboardEvent", "FocusEvent", "getComputedStyle", "innerWidth", "innerHeight", "requestAnimationFrame", "cancelAnimationFrame"]) {
  Object.defineProperty(globalThis, k, { value: k === "window" ? win : win[k], configurable: true, writable: true });
}
for (const fn of ["addEventListener", "removeEventListener"]) globalThis[fn] = win[fn].bind(win);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { hydrateRoot, createRoot } = await import("react-dom/client");
const K = await import("../dist/index.js");

/** HTML سرور را (با جایگزینی، برای شبیه‌سازی ساعت دیگر) در DOM می‌گذارد و hydrate می‌کند */
async function hydrate(el, stale) {
  const host = document.createElement("div");
  host.innerHTML = stale(renderToString(el));
  document.body.append(host);
  const errors = [];
  const origError = console.error;
  console.error = (...a) => errors.push(a.join(" "));
  let root;
  try {
    await act(async () => {
      root = hydrateRoot(host, el, { onRecoverableError: (e) => errors.push(String(e?.message ?? e)) });
    });
  } finally {
    console.error = origError;
  }
  return { host, errors, unmount: () => act(() => root.unmount()) };
}

test("RelativeTime: متن سرور با ساعت دیگر خطای hydrate نمی‌دهد و با ساعت مرورگر جایگزین می‌شود", async () => {
  const el = h(K.RelativeTime, { date: new Date(Date.now() - 5 * 60_000) });
  // سرور دقیقه‌ای زودتر ساخته شده است
  const { host, errors, unmount } = await hydrate(el, (html) => html.replace("۵ دقیقه پیش", "۴ دقیقه پیش"));
  assert.deepEqual(errors, []);
  assert.equal(host.querySelector("time").textContent, "۵ دقیقه پیش");
  await unmount();
});

test("RelativeTime: refresh صفر، منفی یا Infinity حلقهٔ بی‌وقفهٔ setInterval نمی‌سازد", async () => {
  const delays = [];
  const orig = globalThis.setInterval;
  globalThis.setInterval = (fn, ms, ...rest) => (delays.push(ms), orig(fn, ms, ...rest));
  try {
    for (const refresh of [0, -1, Infinity, NaN, 2 ** 40]) {
      const host = document.createElement("div");
      const root = createRoot(host);
      await act(async () => root.render(h(K.RelativeTime, { date: new Date(), refresh })));
      await act(async () => root.unmount());
    }
  } finally {
    globalThis.setInterval = orig;
  }
  assert.ok(delays.every((ms) => Number.isFinite(ms) && ms > 0 && ms <= 2 ** 31 - 1), `delays: ${delays}`);
});

test("Countdown: چند ثانیه اختلاف سرور و مرورگر خطای hydrate نمی‌دهد", async () => {
  const el = h(K.Countdown, { seconds: 154 });
  const { errors, unmount } = await hydrate(el, (html) => html.replace(/۰۲:۳۴/, "۰۲:۳۷").replace(/۳۴ ثانیه/, "۳۷ ثانیه"));
  assert.deepEqual(errors, []);
  await unmount();
});
