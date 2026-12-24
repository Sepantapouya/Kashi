"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { faFeedback } from "@kashi-ui/persian";
import { Button } from "./Button.js";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";

export interface FeedbackResult {
  value: "up" | "down";
  reasons: string[];
  comment: string;
}

export interface MessageFeedbackProps {
  /** پرسش کنار دکمه‌ها؛ رشتهٔ خالی آن را فقط برای صفحه‌خوان نگه می‌دارد @default "این پاسخ به کارتان آمد؟" */
  label?: string;
  defaultValue?: "up" | "down" | null;
  /** بلافاصله با زدن هر دکمه؛ null یعنی کاربر رأیش را پس گرفت */
  onChange?: (value: "up" | "down" | null) => void;
  /** فرم «پاسخ خوب نبود». Promise ناموفق پیام خطا می‌دهد و نوشتهٔ کاربر می‌ماند. بدون onSubmit فرم باز نمی‌شود */
  onSubmit?: (feedback: FeedbackResult) => unknown;
  /** دلیل‌های آماده؛ فهرست خالی بخش دلیل را برمی‌دارد */
  reasons?: readonly string[];
  /** کادر توضیح @default true */
  comment?: boolean;
  /** «labels» کنار آیکون متن هم می‌نویسد @default "icons" */
  variant?: "icons" | "labels";
  className?: string;
}

const UP = "M6.5 9 9.5 3.5a1.6 1.6 0 0 1 2.9 1.2L11.5 8h3.8a1.5 1.5 0 0 1 1.5 1.8l-1.2 5.5a1.5 1.5 0 0 1-1.5 1.2H6.5M6.5 9v7.5M6.5 9H4v7.5h2.5";
const DOWN = "M13.5 11 10.5 16.5a1.6 1.6 0 0 1-2.9-1.2L8.5 12H4.7a1.5 1.5 0 0 1-1.5-1.8l1.2-5.5A1.5 1.5 0 0 1 5.9 3.5h7.6M13.5 11V3.5m0 7.5H16V3.5h-2.5";

/** بازخورد پیام دستیار: پسند یا نپسند، و پس از نپسندیدن دلیل و توضیح کوتاه */
export function MessageFeedback({ label, defaultValue = null, onChange, onSubmit, reasons, comment = true, variant = "icons", className }: MessageFeedbackProps) {
  const M = useMessages({ feedback: faFeedback }).feedback;
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [form, setForm] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const down = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLParagraphElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  // فقط وقتی کاربر همین حالا بازش کرده، فوکوس به عنوان فرم می‌رود
  useEffect(() => { if (form) title.current?.focus({ preventScroll: true }); }, [form]);
  const list = reasons ?? M.reasons;
  const question = label ?? M.question;

  const vote = (v: "up" | "down") => {
    const next = value === v ? null : v;
    const ask = next === "down" && !!onSubmit && (list.length > 0 || comment);
    setValue(next);
    setState(next && !ask ? "sent" : "idle");
    setForm(ask);
    onChange?.(next);
  };
  const close = () => { setForm(false); down.current?.focus({ preventScroll: true }); };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      await onSubmit?.({ value: "down", reasons: picked, comment: text.trim() });
      if (!alive.current) return;
      setState("sent");
      setPicked([]);
      setText("");
      close();
    } catch {
      if (alive.current) setState("failed");
    }
  };
  const button = (v: "up" | "down", d: string) => (
    <button ref={v === "down" ? down : undefined} type="button" className="k-feedback__vote" data-vote={v} aria-pressed={value === v} aria-label={M[v]} aria-expanded={v === "down" && onSubmit ? form : undefined} onClick={() => vote(v)}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
      {variant === "labels" && <span aria-hidden="true">{M.short[v]}</span>}
    </button>
  );
  return (
    <div className={cx("k-feedback", className)} data-variant={variant}>
      <div className="k-feedback__bar" role="group" aria-label={question || M.question}>
        {question && <span className="k-feedback__question" aria-hidden="true">{question}</span>}
        {button("up", UP)}{button("down", DOWN)}
        <span className="k-feedback__thanks" role="status">{state === "sent" ? M.thanks : ""}</span>
      </div>
      {form && (
        <form className="k-feedback__form" aria-labelledby={`${id}-w`} onSubmit={submit} onKeyDown={(e) => { if (e.key === "Escape" && !e.nativeEvent.isComposing) { e.stopPropagation(); close(); } }}>
          <p ref={title} className="k-feedback__why" id={`${id}-w`} tabIndex={-1}>{M.why}</p>
          {list.length > 0 && (
            <div className="k-chips" role="group" aria-labelledby={`${id}-w`}>
              {list.map((r) => <button key={r} type="button" className="k-chip" aria-pressed={picked.includes(r)} onClick={() => setPicked((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]))}>{r}</button>)}
            </div>
          )}
          {comment && <div className="k-input k-input--textarea k-feedback__comment"><textarea className="k-input__control" rows={2} aria-label={M.comment} placeholder={M.comment} dir="auto" value={text} onChange={(e) => setText(e.target.value)} /></div>}
          <div className="k-feedback__actions">
            <Button size="sm" variant="primary" type="submit" loading={state === "sending"} disabled={!picked.length && !text.trim()}>{M.submit}</Button>
            <Button size="sm" variant="tertiary" onClick={close}>{M.skip}</Button>
          </div>
          {state === "failed" && <p className="k-hint k-hint--error" role="alert">{M.failed}</p>}
        </form>
      )}
    </div>
  );
}
