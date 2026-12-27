// ویرایشگر متن
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

test("kashi-rich-text: پاک‌سازی مقدار، نوار ابزار با کیبورد و فیلد فرم", () => {
  const r = mount('<form><kashi-rich-text label="توضیح" name="bio"><p onclick="x()">سلام <script>bad()</script><a href="javascript:x">بد</a> <b>دنیا</b></p></kashi-rich-text></form>');
  const el = r.querySelector("kashi-rich-text");
  assert.equal(el.value, "<p>سلام بد <b>دنیا</b></p>");
  const area = el.querySelector('[role="textbox"]');
  assert.equal(area.getAttribute("aria-labelledby"), el.querySelector(".k-rte__label").id);
  assert.equal(new FormData(r).get("bio"), el.value);
  const tools = el.querySelectorAll(".k-rte__tool");
  assert.ok(tools.length >= 10);
  assert.equal([...tools].filter((t) => t.tabIndex === 0).length, 1, "یک توقف تب در نوار");
  tools[0].focus();
  tools[0].parentElement.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
  assert.equal(document.activeElement, tools[1], "در راست‌به‌چپ، چپ یعنی ابزار بعد");
  assert.match(el.querySelector(".k-rte__foot").textContent, /۳ کلمه/);
  el.setAttribute("tools", "bold italic");
  assert.equal(el.querySelectorAll(".k-rte__tool").length, 2);
  el.setAttribute("error", "خالی است");
  assert.equal(area.getAttribute("aria-invalid"), "true");
});

test("kashi-rich-text: هر Enter یک «\\n» در متن ساده است (#149)", () => {
  const el = mount('<kashi-rich-text label="متن"></kashi-rich-text>').querySelector?.("kashi-rich-text") ?? document.querySelector("kashi-rich-text");
  const area = el.querySelector(".k-rte__area");
  let got;
  el.addEventListener("kashi-change", (e) => { got = e.detail.text; });
  for (const [html, text] of [
    ["<p>تست</p><p>تست</p>", "تست\nتست"],
    ["<p>الف</p><p><br></p><p>ب</p>", "الف\n\nب"],
    ["<p>الف<br>ب</p>", "الف\nب"],
    ["الف<div>ب</div>", "الف\nب"],
    ["<h2>عنوان</h2>\n<ul>\n<li>یک</li>\n<li><b>دو</b> سه</li>\n</ul>", "عنوان\nیک\nدو سه"],
  ]) {
    area.innerHTML = html;
    area.dispatchEvent(new Event("input", { bubbles: true }));
    assert.equal(got, text, html);
    assert.equal(el.text, text);
  }
});
