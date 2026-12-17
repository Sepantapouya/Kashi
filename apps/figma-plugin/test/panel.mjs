// پنل پلاگین (plugin/ui.html) در DOM واقعی، وصل به خود کد پلاگین: پرسش پلن، انتخاب حالت و رد شدن mode
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { createFigma } from "./mock-figma.mjs";
import { open, FREE, PROFESSIONAL } from "./plans.mjs";

const html = readFileSync(new URL("../plugin/ui.html", import.meta.url), "utf8");
const script = /<script>([\s\S]*)<\/script>/.exec(html)[1];

/** پنل را باز و پیام‌ها را در هر دو جهت وصل می‌کند */
async function panel(env) {
  const window = new Window({ width: 380, height: 720 });
  const { document } = window;
  document.write(html.replace(/<style>[\s\S]*?<\/style>/, "").replace(/<script>[\s\S]*<\/script>/, ""));
  const figma = env.figma || createFigma(env);
  const sent = [];
  const parent = { postMessage: (m) => { sent.push(m.pluginMessage); } };
  // onmessage سراسری است؛ در این تابع متغیر محلی می‌شود و برگردانده می‌شود
  const receive = new Function("document", "parent", "scrollTo", `let onmessage;\n${script}\nreturn (m) => onmessage({ data: { pluginMessage: m } });`)(document, parent, () => {});
  const opened = await open({ ...env, figma });
  const flush = () => { for (const m of opened._messages.splice(0)) receive(m); };
  flush();
  const $ = (id) => document.getElementById(id);
  return {
    figma, $, sent, document,
    pick(name, value) {
      const el = document.querySelector(`input[name="${name}"][value="${value}"]`);
      el.checked = true;
      el.dispatchEvent(new window.Event("change", { bubbles: true }));
    },
    checked: (name) => document.querySelector(`input[name="${name}"]:checked`)?.value,
    async build() { $("build").click(); await figma.ui.onmessage(sent[sent.length - 1]); flush(); },
  };
}

export async function testPanel(env) {
  // فایل تازه: اول توضیح و پرسش؛ بدون جواب جلو نمی‌رود
  const p = await panel({ ...env, maxModes: FREE });
  assert.ok(!p.$("planStep").hidden && p.$("kitStep").hidden, "starts with the plan question");
  assert.equal(p.$("explainTitle").textContent, "عملکرد کاشی در پلن رایگان و پروفشنال فیگما");
  assert.ok(p.$("explainTitle").compareDocumentPosition(p.$("planSet")) & 4, "explanation comes before the question");
  assert.equal(p.checked("plan"), undefined, "no plan assumed");
  p.$("next").click();
  assert.ok(p.$("planProblem").textContent && p.$("kitStep").hidden);
  assert.equal(p.document.activeElement.name, "plan", "focus goes to the missing answer");

  // پروفشنال در فایلی که فیگما اجازه نمی‌دهد ← توضیح و انتخاب یک حالت
  p.pick("plan", "pro");
  assert.ok(p.$("modeSet").hidden, "one-mode question only on the free plan");
  p.$("next").click();
  assert.ok(!p.$("kitStep").hidden && !p.$("themeSet").hidden);
  p.$("components").checked = false;
  await p.build();
  assert.ok(!p.$("planStep").hidden && !p.$("refused").hidden, "refusal brings the choice back");
  assert.match(p.$("refused").textContent, /حداکثر ۱ حالت/);
  assert.equal(p.checked("plan"), "free");
  assert.ok(!p.$("modeSet").hidden && !p.$("build").disabled);
  assert.equal(p.document.activeElement.name, "freeMode");
  p.$("next").click();
  assert.ok(p.$("modeProblem").textContent, "exactly one mode is required");
  assert.equal(p.document.querySelectorAll('input[name="freeMode"]').length, 4);

  p.pick("freeMode", "light-contrast");
  p.$("next").click();
  assert.ok(p.$("themeSet").hidden, "no default-theme question with a single mode");
  assert.match(p.$("planSummary").textContent, /روشن با کنتراست بالا/);
  await p.build();
  assert.deepEqual([p.sent.at(-1).plan, p.sent.at(-1).theme], ["free", "light-contrast"]);
  assert.match(p.$("status").textContent, /انجام شد/);
  assert.equal(p.$("status").className, "");

  // باز کردن دوباره در همان فایل: مستقیم به تنظیمات، با امکان تغییر؛ ارتقا به پروفشنال
  p.figma._maxModes = PROFESSIONAL;
  const q = await panel({ ...env, figma: p.figma });
  assert.ok(q.$("planStep").hidden && !q.$("kitStep").hidden, "known file skips the question");
  q.$("changePlan").click();
  assert.deepEqual([q.checked("plan"), q.checked("freeMode")], ["free", "light-contrast"]);
  q.pick("freeMode", "dark");
  assert.match(q.$("freeNote").textContent, /الان «روشن با کنتراست بالا» است/);
  q.pick("plan", "pro");
  assert.equal(q.checked("theme"), "light-contrast", "upgrade keeps the file's default theme");
  q.$("next").click();
  q.$("components").checked = false;
  await q.build();
  assert.match(q.$("status").textContent, /تم‌های این فایل: .*؛ پیش‌فرض: روشن با کنتراست بالا/);
  q.pick("theme", "dark");
  assert.match(q.$("proNote").textContent, /جابه‌جا/, "changing the default of an existing kit is explained");
  console.log("  panel: plan question, refusal, re-open and upgrade flows OK");
}
