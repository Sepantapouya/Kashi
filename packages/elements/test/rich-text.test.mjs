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
