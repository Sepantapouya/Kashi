import { frame, table, tiles } from "../kit.mjs";
import { toGregorian, toISODate, formatJalali } from "../../../../../packages/persian/dist/index.js";

const ltr = (s) => `<code class="fx-mono" dir="ltr">${s}</code>`;
const row = (y, m, d) => { const g = toGregorian(y, m, d); return [formatJalali(g, { style: "long" }), formatJalali(g), ltr(toISODate(g))]; };

export const figures = [
  frame(table(["شمسی", "عددی", "میلادی"], [row(1405, 1, 1), row(1405, 6, 31), row(1405, 12, 29)])),
  tiles([
    { big: "۳۱ روز", title: "فروردین تا شهریور" },
    { big: "۳۰ روز", title: "مهر تا بهمن" },
    { big: "۲۹ روز", title: "اسفند", text: "در سال کبیسه ۳۰ روز" },
  ]),
];
