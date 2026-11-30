import { frame, tiles, badge, icon } from "../kit.mjs";

const fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const RED = "#f87171";

// یک روز در نوار «روز کاری»
const day = ({ wd, d, m, off, note, n, start }) => `<div style="display:grid;justify-items:center;gap:6px;padding:16px 6px;border-radius:16px;
  ${start ? "border:2px solid var(--k-border-brand, var(--k-text-brand))" : `border:1px solid ${off ? "color-mix(in srgb," + RED + " 40%,transparent)" : "var(--k-border-secondary)"}`};
  background:${off ? `color-mix(in srgb,${RED} 10%,transparent)` : n ? "color-mix(in srgb,var(--k-bg-brand) 14%,transparent)" : "var(--k-bg-primary)"}">
  <small style="font-size:14px;color:var(--k-text-tertiary)">${wd}</small>
  <b style="font-size:30px;color:${off ? RED : "inherit"}">${fa(d)}</b>
  <small style="font-size:14px;color:var(--k-text-tertiary)">${m}</small>
  <span style="min-height:28px;display:grid;place-items:center">${n ? `<span style="display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--k-bg-brand);color:#fff;font-weight:800;font-size:15px">${fa(n)}</span>` : start ? `<small style="font-size:13px;color:var(--k-text-brand);font-weight:800">ثبت سفارش</small>` : off ? `<small style="font-size:12px;color:${RED};text-align:center;line-height:1.4">${note}</small>` : ""}</span>
</div>`;

const strip = [
  { wd: "چهارشنبه", d: 27, m: "اسفند", start: true },
  { wd: "پنجشنبه", d: 28, m: "اسفند", n: 1 },
  { wd: "جمعه", d: 29, m: "اسفند", off: true, note: "جمعه، نفت" },
  { wd: "شنبه", d: 1, m: "فروردین", off: true, note: "نوروز" },
  { wd: "یکشنبه", d: 2, m: "فروردین", off: true, note: "نوروز" },
  { wd: "دوشنبه", d: 3, m: "فروردین", off: true, note: "نوروز" },
  { wd: "سه‌شنبه", d: 4, m: "فروردین", off: true, note: "نوروز" },
  { wd: "چهارشنبه", d: 5, m: "فروردین", n: 2 },
  { wd: "پنجشنبه", d: 6, m: "فروردین", n: 3 },
];

// آذر ۱۴۰۵: ۱ آذر یکشنبه است (یک خانهٔ خالی پس از شنبه)
const month = () => {
  const cells = [`<span></span>`];
  for (let d = 1; d <= 30; d++) {
    const fri = (d + 1) % 7 === 0;
    const sel = d === 18;
    cells.push(`<span style="position:relative;display:grid;place-items:center;height:56px;border-radius:12px;font-size:20px;font-weight:${sel || fri ? 800 : 500};
      ${sel ? "background:var(--k-bg-brand);color:#fff" : fri ? `color:${RED}` : ""}${d === 9 ? ";box-shadow:inset 0 0 0 1px var(--k-border-primary)" : ""}">${fa(d)}${d === 13 ? `<span style="position:absolute;right:calc(100% + 12px);top:50%;translate:0 -50%;white-space:nowrap;padding:8px 14px;border-radius:10px;background:var(--k-bg-raised);color:var(--k-text-primary);font-size:14px;font-weight:600;box-shadow:0 10px 30px -10px #000">جمعه ۱۳ آذر · تعطیل</span>` : ""}</span>`);
  }
  return `<div style="width:520px;margin:0 auto">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px"><span style="color:var(--k-text-tertiary)">${icon("chevron-right", 22)}</span><b style="font-size:22px">آذر ۱۴۰۵</b><span style="color:var(--k-text-tertiary)">${icon("chevron-left", 22)}</span></div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center">
      ${["ش", "ی", "د", "س", "چ", "پ", "ج"].map((w, i) => `<small style="font-size:15px;font-weight:700;color:${i === 6 ? RED : "var(--k-text-tertiary)"};padding-bottom:8px">${w}</small>`).join("")}
      ${cells.join("")}
    </div></div>`;
};

export const figures = [
  tiles([
    { icon: "calendar", title: "جمعه", text: "هر هفته؛ با date.getDay() === 5 تشخیص داده می‌شود", color: RED },
    { icon: "sun", title: "تعطیلات ثابت شمسی", text: "نوروز، ۱۲ و ۱۳ فروردین، ۱۴ و ۱۵ خرداد، ۲۲ بهمن، ۲۹ اسفند؛ یک جدول کافی است", color: "#fb9a52" },
    { icon: "moon", title: "تعطیلات قمری", text: "هر سال حدود یازده روز جلوتر؛ با رؤیت هلال تعیین می‌شوند و باید از تقویم رسمی وارد شوند", color: "#b69cff" },
  ]),
  frame(`<div dir="rtl" style="display:grid;grid-template-columns:repeat(9,1fr);gap:8px">${strip.map(day).join("")}</div>
    <p class="fx-note" style="margin:0;text-align:center">${badge("۳ روز کاری", "brand")} با کنار گذاشتن جمعه، ۲۹ اسفند و نوروز، تحویل به پنجشنبه ۶ فروردین می‌رسد.</p>`, { label: "ارسال در ۳ روز کاری" }),
  frame(month(), { label: "تقویم با تعطیلات" }),
];
