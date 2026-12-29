import { frame, table, field, btn } from "../kit.mjs";
import { nationalId, iranMobile, iban, jalaliDate } from "../../../../../packages/schemas/dist/zod.js";

const ltr = (s) => `<code class="fx-mono" dir="ltr">${s}</code>`;
const row = (name, schema, input) => [name, `<bdi dir="ltr">${input}</bdi>`, ltr(schema.parse(input))];

export const figures = [
  frame(table(["فیلد", "کاربر می‌نویسد", "سرور می‌گیرد"], [
    row("کد ملی", nationalId(), "۰۰۱۳۵۴۲۴۱۹"),
    row("موبایل", iranMobile(), "+98 912 345 6789"),
    row("تاریخ تولد", jalaliDate({ output: "iso" }), "۱۳۷۰/۶/۳۱"),
    row("شبا", iban(), "ir11 0170 0000 0012 3456 7890 01"),
  ])),
  frame(`<div style="width:520px;margin-inline:auto;padding:28px;display:grid;gap:18px">${field("نام و نام خانوادگی", "زهرا کریمی")}${field("کد ملی", "۱۲۳۴۵۶۷۸۹۰", { error: "کد ملی معتبر نیست.", ltr: true })}${field("موبایل", "۰۹۱۲ ۳۴۵ ۶۷۸۹", { ltr: true })}<div>${btn("ثبت‌نام")}</div></div>`),
];
