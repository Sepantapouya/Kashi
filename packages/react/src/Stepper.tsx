"use client";

import { arr } from "./utils.js";
import type { ReactNode } from "react";
import { toFaDigits } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faCommon, faStepper } from "@kashi-ui/persian";

export interface Step {
  title: ReactNode;
  description?: ReactNode;
  /** این مرحله خطا دارد؛ نشانه و متن صفحه‌خوان عوض می‌شود */
  error?: boolean;
  /** برچسب «اختیاری» کنار عنوان */
  optional?: boolean;
}

export interface StepperProps {
  steps: Step[];
  /** شمارهٔ مرحلهٔ فعلی از صفر */
  current: number;
  orientation?: "horizontal" | "vertical";
  /** «bar» نوار باریک به‌جای شماره، برای فرم‌های چندمرحله‌ای کم‌جا @default "numbers" */
  variant?: "numbers" | "bar";
  /** مرحله‌های انجام‌شده دکمه می‌شوند تا کاربر برگردد */
  onStepClick?: (index: number) => void;
  /** @default "مراحل" */
  label?: string;
  labels?: { complete?: string; current?: string };
  className?: string;
}

const Check = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 7" /></svg>
);

/** مراحل یک فرایند؛ مرحلهٔ فعلی با aria-current="step" و وضعیت هر مرحله برای صفحه‌خوان */
export function Stepper({ steps: stepsProp, current, orientation = "horizontal", variant = "numbers", onStepClick, label, labels = {}, className }: StepperProps) {
  const steps = arr(stepsProp);
  const M = useMessages({ common: faCommon, stepper: faStepper });
  const { n } = useKashiLocale();
  label ??= M.stepper.label;
  const { complete = M.stepper.complete, current: currentLabel = M.stepper.current } = labels;
  return (
    <ol className={cx("k-steps", orientation === "vertical" && "k-steps--vertical", variant === "bar" && "k-steps--bar", className)} aria-label={label}>
      {steps.map((s, i) => {
        const status = i < current ? "complete" : i === current ? "current" : "upcoming";
        const state = s.error ? M.stepper.error : status === "complete" ? complete : status === "current" ? currentLabel : "";
        const title = (
          <>
            {s.title}
            {s.optional && <span className="k-steps__optional"> ({M.common.optional})</span>}
            {state && <span className="k-sr-only">{`${M.common.list}${state}`}</span>}
          </>
        );
        return (
          <li key={i} className="k-steps__step" data-status={status} data-error={s.error || undefined} aria-current={status === "current" ? "step" : undefined}>
            <span className="k-steps__marker" aria-hidden="true">{s.error ? "!" : status === "complete" ? <Check /> : n(i + 1)}</span>
            {onStepClick && status === "complete"
              ? <button type="button" className="k-steps__title k-steps__go" onClick={() => onStepClick(i)}>{title}</button>
              : <span className="k-steps__title">{title}</span>}
            {s.description && <span className="k-steps__description">{s.description}</span>}
          </li>
        );
      })}
    </ol>
  );
}
