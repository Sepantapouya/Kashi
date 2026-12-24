"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { faApproval } from "@kashi-ui/persian";
import { Button } from "./Button.js";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";
import { StepMark } from "./StepMark.js";
import { arr, headingTag, type HeadingLevel } from "./utils.js";

export type ApprovalStatus = "pending" | "approved" | "rejected" | "expired";

export interface ApprovalCardProps {
  /** کاری که دستیار می‌خواهد بکند، مثل «ارسال ایمیل به ۳ مشتری» */
  title: ReactNode;
  description?: ReactNode;
  /** جزئیاتی که کاربر باید پیش از اجازه ببیند: [["گیرنده", "…"], ["مبلغ", "…"]] */
  details?: [ReactNode, ReactNode][];
  /** «danger» برای کار برگشت‌ناپذیر: پرداخت، حذف @default "neutral" */
  tone?: "neutral" | "danger";
  /** کنترل‌شده؛ بدون آن کارت پس از پاسخ کاربر خودش نتیجه را نشان می‌دهد */
  status?: ApprovalStatus;
  /** remember یعنی کاربر «دیگر نپرس» را زده است. Promise ناموفق، کارت را به حالت پرسش برمی‌گرداند */
  onApprove?: (remember: boolean) => unknown;
  onReject?: () => unknown;
  /** تیک «برای این گفتگو دیگر نپرس»؛ برای tone="danger" نشان داده نمی‌شود @default false */
  rememberable?: boolean;
  approveLabel?: string;
  rejectLabel?: string;
  rememberLabel?: string;
  /** «compact» عنوان و دکمه‌ها در یک ردیف، برای کارهای کوچک @default "card" */
  variant?: "card" | "compact";
  /** سطح عنوان، ۲ تا ۶ @default 3 */
  headingLevel?: HeadingLevel;
  className?: string;
  /** پیش‌نمایش: متن ایمیل، تغییر فایل و… */
  children?: ReactNode;
}

/** کارت تأیید پیش از کاری که دستیار به نام کاربر می‌کند؛ پس از پاسخ، دکمه‌ها جای خود را به نتیجه می‌دهند */
export function ApprovalCard({
  title, description, details, tone = "neutral", status, onApprove, onReject, rememberable, approveLabel, rejectLabel, rememberLabel, variant = "card", headingLevel, className, children,
}: ApprovalCardProps) {
  const M = useMessages({ approval: faApproval }).approval;
  const id = useId();
  const Title = headingTag(headingLevel, 3);
  const [inner, setInner] = useState<ApprovalStatus>("pending");
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [failed, setFailed] = useState(false);
  const [remember, setRemember] = useState(false);
  const result = useRef<HTMLParagraphElement>(null);
  const answered = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  const now = status ?? inner;
  // دکمه‌ای که کاربر زده بود می‌رود؛ فوکوس به نتیجه می‌رسد تا صفحه‌خوان هم همان را بخواند
  useEffect(() => {
    if (now === "pending" || !answered.current) return;
    answered.current = false;
    result.current?.focus({ preventScroll: true });
  }, [now]);

  const answer = async (kind: "approve" | "reject") => {
    if (busy) return;
    setFailed(false);
    setBusy(kind);
    answered.current = true;
    try {
      await (kind === "approve" ? onApprove?.(rememberable && tone !== "danger" ? remember : false) : onReject?.());
      if (alive.current && status === undefined) setInner(kind === "approve" ? "approved" : "rejected");
    } catch {
      answered.current = false;
      if (alive.current) setFailed(true);
    } finally {
      if (alive.current) setBusy(null);
    }
  };
  const rows = arr(details);
  return (
    <section className={cx("k-approval", tone === "danger" && "k-approval--danger", className)} data-status={now} data-variant={variant} aria-labelledby={`${id}-t`}>
      <div className="k-approval__head">
        <span className="k-approval__icon" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d={tone === "danger" ? "M8.7 3.6 2.5 14.2a1.5 1.5 0 0 0 1.3 2.3h12.4a1.5 1.5 0 0 0 1.3-2.3L11.3 3.6a1.5 1.5 0 0 0-2.6 0ZM10 8v3M10 13.7h.01" : "M10 2.8 4 5v4.6c0 3.7 2.5 6.4 6 7.6 3.5-1.2 6-3.9 6-7.6V5zM7.5 10l1.8 1.8L12.7 8.4"} /></svg>
        </span>
        <div className="k-approval__text">
          <Title className="k-approval__title" id={`${id}-t`}>{title}</Title>
          {description && <p className="k-approval__description">{description}</p>}
        </div>
      </div>
      {rows.length > 0 && <dl className="k-approval__details">{rows.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      {children && <div className="k-approval__body">{children}</div>}
      {now === "pending" ? (
        <div className="k-approval__foot">
          {rememberable && tone !== "danger" && <label className="k-approval__remember"><input type="checkbox" className="k-checkbox" checked={remember} disabled={!!busy} onChange={(e) => setRemember(e.target.checked)} />{rememberLabel ?? M.remember}</label>}
          <div className="k-approval__actions">
            <Button size="sm" loading={busy === "reject"} disabled={busy === "approve"} onClick={() => answer("reject")}>{rejectLabel ?? M.reject}</Button>
            <Button size="sm" variant={tone === "danger" ? "danger" : "primary"} loading={busy === "approve"} disabled={busy === "reject"} onClick={() => answer("approve")}>{approveLabel ?? M.approve}</Button>
          </div>
          {failed && <p className="k-hint k-hint--error k-approval__failed" role="alert">{M.failed}</p>}
        </div>
      ) : (
        <p ref={result} className="k-approval__result" tabIndex={-1}><StepMark status={now === "approved" ? "done" : now === "rejected" ? "error" : "pending"} />{M[now]}</p>
      )}
    </section>
  );
}
