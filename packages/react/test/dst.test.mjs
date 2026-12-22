// روز تغییر ساعت ۲۵ ساعت دارد؛ «دیروز» نباید از تقویم جا بماند. TZ پیش از هر Date تنظیم می‌شود
process.env.TZ = "America/Los_Angeles";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import * as K from "../dist/index.js";

test("NotificationCenter: فردای روز ۲۵ ساعته، اعلان دیروز در گروه «دیروز» است", () => {
  const now = new Date(2026, 10, 2, 10); // ۱ نوامبر ۲۰۲۶ در لس‌آنجلس ۲۵ ساعت است
  assert.equal(new Date(2026, 10, 2) - new Date(2026, 10, 1), 25 * 3600000, "منطقهٔ زمانی تست");
  const html = render(h(K.NotificationList, { now, items: [{ id: "1", title: "الف", time: new Date(2026, 10, 1, 0, 30), read: true }] }));
  assert.match(html, /دیروز/);
  assert.doesNotMatch(html, /پیش‌تر|قدیمی‌تر/);
});
