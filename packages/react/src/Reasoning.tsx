"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { faReasoning } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { StepMark } from "./StepMark.js";
import { arr, finite } from "./utils.js";

export type ReasoningStatus = "pending" | "running" | "done" | "error";

export interface ReasoningStep {
  id?: string;
  title: ReactNode;
  /** توضیح کوتاه زیر عنوان */
  detail?: ReactNode;
  /** @default "done" */
  status?: ReasoningStatus;
}

export interface ReasoningProps {
  steps?: ReasoningStep[];
  /** هنوز در حال فکر کردن است؛ بخش باز می‌ماند و پس از پایان خودش بسته می‌شود @default false */
  thinking?: boolean;
  /** زمان فکر کردن به ثانیه؛ پس از پایان در عنوان می‌آید */
  seconds?: number;
  /** عنوان دلخواه به‌جای «در حال فکر کردن» و «۶ ثانیه فکر کرد» */
  title?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  /** متن آزاد، پیش از مراحل */
  children?: ReactNode;
}

/**
 * مراحل فکر کردن دستیار: هنگام کار باز است و مرحلهٔ جاری را نشان می‌دهد، پس از پایان خودش جمع می‌شود (مگر کاربر بازش کرده باشد).
 * صفحه‌خوان فقط شروع و پایان را می‌شنود، نه هر مرحله را.
 */
export function Reasoning({ steps: stepsProp, thinking = false, seconds, title, open, defaultOpen, onOpenChange, className, children }: ReasoningProps) {
  const M = useMessages({ reasoning: faReasoning }).reasoning;
  const { n } = useKashiLocale();
  const id = useId();
  const steps = arr(stepsProp);
  // تا کاربر دست نزده، باز بودن از thinking پیروی می‌کند
  const [chosen, setChosen] = useState(defaultOpen);
  const shown = open ?? chosen ?? thinking;
  const total = Math.round(finite(seconds));
  const time = total > 0 ? M.time(total >= 60 ? n(Math.floor(total / 60)) : "", total % 60 ? n(total % 60) : "") : "";
  const heading = title ?? (thinking ? M.thinking : time ? M.thought(time) : M.label);
  const was = useRef(thinking);
  const [said, setSaid] = useState("");
  useEffect(() => {
    if (was.current !== thinking) setSaid(thinking ? M.thinking : M.ready);
    was.current = thinking;
  }, [thinking, M]);
  const body = steps.length > 0 || !!children;

  const toggle = () => {
    setChosen(!shown);
    onOpenChange?.(!shown);
  };
  return (
    <div className={cx("k-reasoning", className)} data-thinking={thinking ? "" : undefined}>
      <button type="button" className="k-reasoning__toggle" aria-expanded={body ? shown : undefined} aria-controls={body && shown ? `${id}-body` : undefined} disabled={!body} onClick={toggle}>
        <svg className="k-reasoning__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3.2 11.7 8l4.8 1.8-4.8 1.8L10 16.4l-1.7-4.8-4.8-1.8L8.3 8z" /></svg>
        <span className="k-reasoning__title">{heading}</span>
        {body && <svg className="k-reasoning__chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 8 4 4 4-4" /></svg>}
      </button>
      {body && shown && (
        <div className="k-reasoning__body" id={`${id}-body`}>
          {children && <div className="k-reasoning__text" dir="auto">{children}</div>}
          {steps.length > 0 && (
            <ol className="k-reasoning__steps" role="list" aria-label={M.label}>
              {steps.map((s, i) => {
                const status = s.status ?? "done";
                return (
                  <li key={s.id ?? i} className="k-reasoning__step" data-status={status}>
                    <StepMark status={status} />
                    <div className="k-reasoning__main">
                      <span className="k-reasoning__name">{s.title}</span>
                      {status !== "done" && <span className="k-sr-only"> ({M[status]})</span>}
                      {s.detail && <div className="k-reasoning__detail">{s.detail}</div>}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
      <span className="k-sr-only" role="status">{said}</span>
    </div>
  );
}
