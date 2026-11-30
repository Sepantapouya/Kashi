// گالری و کد QR
import { test } from "node:test";
import assert from "node:assert/strict";
import { mount } from "./setup.mjs";

test("kashi-gallery: شبکه از img، «+n» و نمایش تمام‌صفحه", () => {
  const g = mount('<kashi-gallery max="2" columns="3"><img src="a.jpg" alt="الف" data-caption="یک"><img src="b.jpg" alt="ب"><img src="c.jpg" alt="پ"></kashi-gallery>');
  const items = g.querySelectorAll(".k-gallery__item");
  assert.equal(items.length, 2);
  assert.equal(g.querySelector(".k-gallery__more").textContent, "+۱");
  assert.equal(g.querySelector(".k-gallery").style.getPropertyValue("--k-gallery-cols"), "3");
  items[0].click();
  const d = g.querySelector("dialog.k-lightbox");
  assert.ok(d);
  assert.equal(d.querySelector(".k-lightbox__caption").textContent, "یک");
  assert.equal(d.querySelectorAll(".k-lightbox__thumb").length, 3);
  d.querySelector('[data-act="next"]').click();
  assert.equal(d.querySelector(".k-lightbox__img").getAttribute("src"), "b.jpg");
  assert.equal(d.querySelector('[data-thumb="1"]').getAttribute("aria-current"), "true");
  assert.ok(d.querySelector('[data-act="prev"]').disabled === false);
});

test("kashi-qr-code: SVG با نام دسترس‌پذیر و متن خیلی بلند", () => {
  const q = mount('<kashi-qr-code value="سلام کاشی" size="120"></kashi-qr-code>');
  const svg = q.querySelector("svg");
  assert.equal(svg.getAttribute("role"), "img");
  assert.match(svg.getAttribute("aria-label"), /سلام کاشی/);
  assert.equal(svg.getAttribute("width"), "120");
  assert.ok(q.querySelector(".k-qr__fg path").getAttribute("d").length > 100);
  q.setAttribute("value", "x".repeat(4000));
  assert.ok(q.querySelector(".k-hint--error"));
});
