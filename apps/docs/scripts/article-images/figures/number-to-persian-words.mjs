import { frame, tiles, icon } from "../kit.mjs";

const group = (digits, scale, words, muted) => `<div style="display:grid;justify-items:center;gap:12px;${muted ? "opacity:.4" : ""}">
  <span style="padding:14px 26px;border-radius:16px;font-size:44px;font-weight:800;${muted ? "border:1px dashed var(--k-border-primary)" : "background:var(--k-bg-elevated);border:1px solid var(--k-border-secondary)"}">${digits}</span>
  <b style="font-size:18px;color:var(--k-text-brand)">${scale}</b>
  <small style="font-size:17px;color:var(--k-text-secondary)">${words}</small></div>`;

export const figures = [
  frame(`<div dir="ltr" style="display:flex;justify-content:center;align-items:start;gap:26px">
      ${group("۱", "میلیون", "یک میلیون")}
      <span style="font-size:44px;padding-top:14px;color:var(--k-text-quaternary)">٬</span>
      ${group("۲۵۰", "هزار", "دویست و پنجاه هزار")}
      <span style="font-size:44px;padding-top:14px;color:var(--k-text-quaternary)">٬</span>
      ${group("۰۰۰", "—", "خوانده نمی‌شود", true)}
    </div>
    <p style="margin:0;text-align:center;font-size:26px;font-weight:800;line-height:1.8">یک میلیون <span style="color:var(--k-text-brand)">و</span> دویست و پنجاه هزار</p>`, { label: "۱٬۲۵۰٬۰۰۰" }),
  tiles([
    { icon: "keyboard", title: "ورودی‌ای که هنوز عدد نیست", text: "«۱٬۲۵۰٬۰۰۰» با ارقام فارسی و جداکننده؛ BigInt و Number هر دو شکست می‌خورند", color: "#be123c" },
    { icon: "hash", title: "اعشار", text: "BigInt(12.7) خطا می‌دهد؛ پیش از تبدیل گرد کنید یا بخش اعشاری را جدا بخوانید", color: "#c2410c" },
    { icon: "type", title: "املای یکدست", text: "هجده یا هیجده؟ پانصد یا پونصد؟ یکی را برای کل محصول انتخاب کنید", color: "#7c3aed" },
  ]),
  frame(`<div class="k-field" style="max-width:680px"><label class="k-label">مبلغ انتقال</label>
    <div class="k-input k-input--lg"><input class="k-input__control" value="۱۲۵٬۰۰۰٬۰۰۰" style="font-size:22px;font-weight:700"><span class="k-input__addon">تومان</span></div>
    <p class="k-hint" style="font-size:17px">صد و بیست و پنج میلیون تومان</p></div>
    <p class="fx-note" style="display:flex;align-items:center;gap:8px;margin:0"><span style="color:var(--k-text-warning)">${icon("warning", 18)}</span>کاربر می‌خواست دوازده و نیم میلیون بفرستد؛ صفر اضافه در ارقام دیده نمی‌شد، ولی در حروف فوراً پیداست.</p>`, { label: "فیلد مبلغ" }),
];
