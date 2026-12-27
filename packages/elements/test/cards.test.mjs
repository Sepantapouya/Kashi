// کارت بانکی، رسید، برگ تقویم و ساعت کاری
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

test("kashi-bank-card و kashi-receipt: بانک از شماره، پوشاندن و مبلغ به حروف", () => {
  const c = mount('<kashi-bank-card number="6037991234567893" holder="سارا" expiry="08/05" masked></kashi-bank-card>');
  const fig = c.querySelector(".k-bankcard");
  assert.match(fig.getAttribute("aria-label"), /ملی.*مختوم به ۷۸۹۳/);
  assert.equal(c.querySelector(".k-bankcard__number").textContent, "۶۰۳۷ ۹۹** **** ۷۸۹۳");
  assert.ok(fig.getAttribute("style").includes("--k-bankcard-color"));
  assert.equal(fig.dataset.variant, "tile");
  c.setAttribute("variant", "shamsa");
  assert.equal(c.querySelector(".k-bankcard").dataset.variant, "shamsa");
  const r = mount('<kashi-receipt status="failed" amount="1250000" tracking-code="583920" card-number="6037991234567893" date="2026-11-07T10:24:00" rows=\'[["توضیح","خرید کتاب"]]\'><a href="#">بازگشت</a></kashi-receipt>');
  assert.equal(r.querySelector(".k-receipt").dataset.status, "failed");
  assert.equal(r.querySelector(".k-receipt__title").textContent, "پرداخت ناموفق");
  assert.match(r.querySelector(".k-receipt__words").textContent, /یک میلیون و دویست و پنجاه هزار تومان/);
  assert.equal(r.querySelectorAll(".k-receipt__row").length, 4);
  assert.ok(r.querySelector("[data-copy]"));
  assert.ok(r.querySelector(".k-receipt__actions a"));
});

test("kashi-bank-card: iban زیر شمارهٔ کارت و با تغییر ویژگی (#96)", () => {
  const c = mount('<kashi-bank-card number="6037991234567893" iban="IR270170000000100324200001"></kashi-bank-card>');
  assert.equal(c.querySelector(".k-bankcard__number + .k-bankcard__iban bdi").textContent, "IR۲۷ ۰۱۷۰ ۰۰۰۰ ۰۰۱۰ ۰۳۲۴ ۲۰۰۰ ۰۱");
  assert.equal(c.querySelector(".k-bankcard__iban .k-sr-only").textContent.trim(), "شبا");
  c.removeAttribute("iban");
  assert.equal(c.querySelector(".k-bankcard__iban"), null);
});

test("kashi-date-tile: نوروز، روز هفته و معادل میلادی", () => {
  const t = mount('<kashi-date-tile date="2026-03-21"></kashi-date-tile>');
  assert.equal(t.querySelector(".k-datetile__day").textContent, "۱");
  assert.match(t.querySelector(".k-datetile__head").textContent, /فروردین ۱۴۰۵/);
  assert.ok(t.querySelector(".k-datetile").hasAttribute("data-holiday"));
  assert.ok(t.querySelector(".k-datetile__occasion"));
  assert.ok(t.querySelector(".k-datetile__greg"));
  assert.equal(t.querySelector("time").getAttribute("datetime"), "2026-03-21");
});

test("kashi-business-hours: پیش‌فرض، تعطیل کردن روز، بازهٔ تازه و فیلد فرم", () => {
  const f = mount('<form><kashi-business-hours name="hours" now="2026-11-07T10:00:00"></kashi-business-hours></form>');
  const h = f.querySelector("kashi-business-hours");
  assert.equal(h.querySelectorAll(".k-hours__day").length, 7);
  assert.equal(h.value[6].open, false, "جمعه تعطیل");
  assert.equal(h.querySelectorAll("kashi-time-picker").length, 12);
  assert.ok(h.querySelector(".k-hours__status").hasAttribute("data-open"), "شنبه ساعت ۱۰ باز است");
  let got;
  h.addEventListener("kashi-change", (e) => (got = e.detail));
  const sat = h.querySelector('[data-day="0"] .k-switch');
  sat.click();
  assert.equal(got.value[0].open, false);
  assert.equal(document.activeElement, h.querySelector('[data-day="0"] .k-switch'), "فوکوس روی کلید می‌ماند");
  h.querySelector('[data-day="1"] [data-act="add"]').click();
  assert.equal(h.value[1].ranges.length, 2);
  assert.equal(JSON.parse(new FormData(f).get("hours"))[1].ranges.length, 2);
  h.value = h.value.map((d, i) => (i === 2 ? { open: true, ranges: [{ from: "17:00", to: "09:00" }] } : d));
  assert.equal(h.valid, false);
  assert.ok(h.querySelector('[data-day="2"]').hasAttribute("data-invalid"));
  assert.equal(new FormData(f).get("hours"), "");
});

test("پنجرهٔ ساعت و تاریخ: رفتن فوکوس به والد (Safari) نمی‌بندد، رفتن به فیلد دیگر می‌بندد", async () => {
  for (const tag of ["kashi-time-picker", "kashi-date-picker"]) {
    const el = await mount(`<${tag} label="الف"></${tag}>`);
    const other = document.createElement("button");
    document.body.append(other);
    el.querySelector(".k-datepicker__toggle").click();
    const pop = () => { const p = el.querySelector(".k-datepicker__popover"); return !!p && !p.hidden; };
    assert.ok(pop(), `${tag} باز شد`);
    const inside = el.querySelector(".k-datepicker__popover button, .k-datepicker__popover [tabindex]");
    const blur = (to) => inside.dispatchEvent(new window.FocusEvent("focusout", { bubbles: true, relatedTarget: to }));
    blur(document.body);
    assert.ok(pop(), `${tag} با رفتن فوکوس به والد باز ماند`);
    blur(other);
    assert.ok(!pop(), `${tag} با رفتن فوکوس به بیرون بسته شد`);
    other.remove();
  }
});
