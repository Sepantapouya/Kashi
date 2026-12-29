"use client";

import { faPassword, toFaDigits, type KashiMessages } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";

export interface PasswordRule {
  label: string;
  test: (password: string) => boolean;
}

/** شرط‌های پیش‌فرض با متن‌های زبان فعلی */
const rulesFor = (m: KashiMessages["password"], n: (v: number) => string): PasswordRule[] => [
  { label: m.length(n(8)), test: (p) => p.length >= 8 },
  { label: m.cases, test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { label: m.digit, test: (p) => /\d/.test(p) },
  { label: m.symbol, test: (p) => /[^A-Za-z0-9\s؀-ۿ]/.test(p) },
];

/** شرط‌های پیش‌فرض به فارسی؛ بدون rules، کامپوننت همین‌ها را به زبان KashiProvider نشان می‌دهد */
export const defaultPasswordRules: PasswordRule[] = rulesFor(faPassword, (v) => toFaDigits(v));

export interface PasswordStrengthProps {
  password: string;
  rules?: PasswordRule[];
  /** نمایش فهرست شرط‌ها @default true */
  showRules?: boolean;
  /** هشدار وقتی رمز حروف فارسی دارد (صفحه‌کلید فارسی مانده) @default true */
  warnPersian?: boolean;
  /** شناسهٔ این بخش، برای aria-describedby فیلد رمز */
  id?: string;
  className?: string;
  labels?: { title?: string; levels?: [string, string, string, string]; persian?: string };
}

const Check = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 7" /></svg>;
const Dot = () => <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="2.5" fill="currentColor" /></svg>;

/** قدرت رمز عبور با نوار چهارقسمتی و فهرست شرط‌ها؛ زیر فیلد رمز بگذارید و با id به آن وصل کنید */
export function PasswordStrength({ password: passwordProp, rules, showRules = true, warnPersian = true, id, className, labels = {} }: PasswordStrengthProps) {
  const password = passwordProp ?? "";
  const M = useMessages({ password: faPassword });
  const { n: N } = useKashiLocale();
  rules ??= rulesFor(M.password, N);
  const { title = M.password.title, levels = M.password.levels, persian = M.password.persian } = labels;
  const met = rules.map((r) => r.test(password));
  const n = met.filter(Boolean).length;
  // امتیاز ۰ تا ۴ به نسبت شرط‌های برآورده‌شده
  const score = password ? Math.max(1, rules.length ? Math.round((n / rules.length) * 4) : 1) : 0;
  const persianTyped = warnPersian && /[؀-ۿ]/.test(password);
  return (
    <div id={id} className={cx("k-strength", className)} data-score={score}>
      <div className="k-strength__bars" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <span key={i} className="k-strength__bar" />)}
      </div>
      <p className="k-strength__label" aria-live="polite" style={{ margin: 0 }}>
        {score > 0 && <>{title}: <strong>{levels[score - 1]}</strong></>}
      </p>
      {persianTyped && <p className="k-hint k-hint--error" role="alert">{persian}</p>}
      {showRules && (
        <ul className="k-strength__rules">
          {rules.map((r, i) => (
            <li key={r.label} className="k-strength__rule" data-met={met[i] ? "" : undefined}>
              {met[i] ? <Check /> : <Dot />}
              <span>{r.label}<span className="k-sr-only">{met[i] ? M.password.met : M.password.unmet}</span></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
