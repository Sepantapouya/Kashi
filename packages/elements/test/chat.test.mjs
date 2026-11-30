// گفتگو، پیام، کادر نوشتن، متن کلمه‌به‌کلمه و بلوک کد
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount, type } from "./setup.mjs";

const key = (el, k, extra = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));

test("kashi-chat و kashi-chat-message: log، پیام کاربر، وضعیت و پسند", () => {
  const c = mount('<kashi-chat><kashi-chat-message from="user" status="read" time="۱۰:۲۰">سلام</kashi-chat-message><kashi-chat-message feedback retry copyable>درود</kashi-chat-message><kashi-chat-message from="system">امروز</kashi-chat-message></kashi-chat>');
  const log = c.querySelector('[role="log"]');
  assert.equal(log.getAttribute("aria-label"), "گفتگو");
  const [u, a, sys] = c.querySelectorAll("kashi-chat-message");
  assert.equal(u.querySelector(".k-msg").dataset.from, "user");
  assert.equal(u.querySelector(".k-msg__bubble").textContent, "سلام");
  assert.equal(u.querySelector(".k-msg__status").getAttribute("aria-label").length > 0, true);
  assert.ok(sys.querySelector(".k-chat__system"));
  let fb;
  a.addEventListener("kashi-feedback", (e) => (fb = e.detail.value));
  a.querySelector('[data-act="up"]').click();
  assert.equal(fb, "up");
  assert.equal(a.querySelector('[data-act="up"]').getAttribute("aria-pressed"), "true");
  let retried = false;
  a.addEventListener("kashi-retry", () => (retried = true));
  a.querySelector('[data-act="retry"]').click();
  assert.ok(retried);
  assert.equal(a.querySelector(".k-msg__bubble").textContent, "درود", "متن پس از به‌روزرسانی می‌ماند");
});

test("kashi-chat-composer: Enter ارسال، Shift+Enter خط تازه، شمارنده و توقف", () => {
  const c = mount('<kashi-chat-composer max-length="10"></kashi-chat-composer>');
  const area = c.querySelector("textarea");
  const send = c.querySelector(".k-composer__send");
  assert.ok(send.disabled);
  type(area, "سلام");
  assert.ok(!send.disabled);
  let sent;
  c.addEventListener("kashi-send", (e) => (sent = e.detail));
  key(area, "Enter", { shiftKey: true });
  assert.equal(sent, undefined);
  key(area, "Enter");
  assert.equal(sent.text, "سلام");
  assert.equal(area.value, "");
  type(area, "خیلی خیلی طولانی");
  assert.ok(!c.querySelector(".k-composer__count").hidden);
  assert.ok(c.querySelector(".k-composer__count").hasAttribute("data-over"));
  assert.ok(send.disabled);
  c.setAttribute("streaming", "");
  let stopped = false;
  c.addEventListener("kashi-stop", () => (stopped = true));
  c.querySelector(".k-composer__send").click();
  assert.ok(stopped);
});

test("kashi-streaming-text: کلمه‌های تازه، aria-busy و پایان", () => {
  const s = mount('<kashi-streaming-text text="یک دو" streaming></kashi-streaming-text>');
  const p = s.querySelector(".k-stream");
  assert.equal(p.getAttribute("aria-busy"), "true");
  assert.ok(p.querySelector(".k-stream__cursor"));
  s.appendText(" سه");
  assert.equal(p.querySelectorAll(".k-stream__word").length, 1, "فقط کلمهٔ تازه انیمیشن می‌گیرد");
  let done = false;
  s.addEventListener("kashi-done", () => (done = true));
  s.removeAttribute("streaming");
  assert.ok(done);
  assert.equal(p.hasAttribute("aria-busy"), false);
  assert.match(p.textContent, /یک دو سه/);
});

test("kashi-code-block: کد از template، شمارهٔ خط، برجسته و شکستن خط", () => {
  const b = mount('<kashi-code-block language="js" line-numbers highlight-lines="2"><template>const a = 1;\nreturn a;</template></kashi-code-block>');
  const lines = b.querySelectorAll(".k-code__line");
  assert.equal(lines.length, 2);
  assert.ok(lines[1].hasAttribute("data-marked"));
  assert.equal(lines[0].querySelector(".k-code__num").textContent, "1");
  assert.ok(b.querySelector(".k-code__t-keyword"));
  assert.equal(b.querySelector(".k-code__lang").textContent, "js");
  assert.equal(b.code, "const a = 1;\nreturn a;");
  const wrap = b.querySelector('[data-act="wrap"]');
  wrap.click();
  assert.ok(b.querySelector(".k-code").hasAttribute("data-wrap"));
  assert.equal(wrap.getAttribute("aria-pressed"), "true");
});
