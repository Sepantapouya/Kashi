"use client";

import { useId, useState, type ReactNode } from "react";
import { faCommon, faToolCall } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { StepMark } from "./StepMark.js";
import { useHeldFocus } from "./utils.js";

export type ToolStatus = "waiting" | "running" | "done" | "error";

export interface ToolCallProps {
  /** نامی که کاربر می‌فهمد، مثل «جستجوی سفارش» */
  name: string;
  /** نام فنی ابزار، مثل search_orders */
  tool?: string;
  /** @default "done" */
  status?: ToolStatus;
  /** ورودی ابزار؛ شیء به شکل JSON نشان داده می‌شود */
  input?: unknown;
  /** نتیجه: متن، شیء یا هر محتوای React */
  output?: unknown;
  /** پیام خطا؛ بیرون از بخش بسته هم دیده می‌شود */
  error?: ReactNode;
  /** زمان اجرا به ثانیه */
  seconds?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** دکمهٔ «اجرای دوباره» هنگام خطا */
  onRetry?: () => void;
  /** دکمهٔ «توقف» هنگام اجرا */
  onCancel?: () => void;
  /** «plain» بدون قاب، برای چند ابزار پشت سر هم @default "card" */
  variant?: "card" | "plain";
  className?: string;
}

const isNode = (v: unknown): v is ReactNode => typeof v === "object" && v !== null && "$$typeof" in v;
function Value({ value, label }: { value: unknown; label: string }) {
  if (isNode(value)) return <div className="k-tool__node">{value}</div>;
  let text: string;
  try {
    text = typeof value === "string" ? value : JSON.stringify(value, null, 2) ?? String(value);
  } catch {
    text = String(value); // شیء حلقه‌ای
  }
  const plain = typeof value === "string" && !/^\s*[[{]/.test(value);
  return <pre className="k-tool__pre" dir={plain ? "auto" : "ltr"} data-plain={plain ? "" : undefined} role="region" aria-label={label} tabIndex={0}>{text}</pre>;
}

/** اجرای ابزار توسط دستیار: نام، وضعیت و زمان در یک خط؛ ورودی و نتیجه با باز کردن */
export function ToolCall({ name, tool, status = "done", input, output, error, seconds, open, defaultOpen = false, onOpenChange, onRetry, onCancel, variant = "card", className }: ToolCallProps) {
  const { toolCall: M, common } = useMessages({ toolCall: faToolCall, common: faCommon });
  const { n } = useKashiLocale();
  const id = useId();
  const root = useHeldFocus<HTMLDivElement>();
  const [inner, setInner] = useState(defaultOpen);
  const shown = open ?? inner;
  const hasInput = input !== undefined && input !== null, hasOutput = output !== undefined && output !== null;
  const body = hasInput || hasOutput;
  const time = Number.isFinite(seconds) && seconds! >= 0 ? M.time(n(Math.round(seconds! * 10) / 10).replace(".", common.decimal)) : null;
  const head = (
    <>
      <StepMark status={status} />
      <span className="k-tool__name">{name}</span>
      {tool && <code className="k-tool__id" dir="ltr">{tool}</code>}
      <span className="k-tool__state">{M[status]}{time && status !== "running" && status !== "waiting" ? <span className="k-tool__time">{time}</span> : null}</span>
    </>
  );
  return (
    <div ref={root} className={cx("k-tool", className)} data-status={status} data-variant={variant} role="group" aria-label={M.label(name ?? tool ?? "").trim()}>
      <div className="k-tool__bar">
        {body ? (
          <button type="button" className="k-tool__head" aria-expanded={shown} aria-controls={shown ? `${id}-b` : undefined} onClick={() => { setInner(!shown); onOpenChange?.(!shown); }}>
            {head}
            <svg className="k-tool__chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 8 4 4 4-4" /></svg>
          </button>
        ) : <div className="k-tool__head">{head}</div>}
        {status === "running" && onCancel && <button type="button" className="k-btn k-btn--tertiary k-btn--sm" onClick={onCancel}>{M.cancel}</button>}
        {status === "error" && onRetry && <button type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={onRetry}>{M.retry}</button>}
      </div>
      {status === "error" && error && <p className="k-tool__error" role="alert">{error}</p>}
      {body && shown && (
        <div className="k-tool__body" id={`${id}-b`}>
          {hasInput && <div className="k-tool__part"><p className="k-tool__label">{M.input}</p><Value value={input} label={M.input} /></div>}
          {hasOutput && <div className="k-tool__part"><p className="k-tool__label">{M.output}</p><Value value={output} label={M.output} /></div>}
        </div>
      )}
    </div>
  );
}
