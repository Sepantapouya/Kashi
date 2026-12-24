import { cx } from "./cx.js";
/** نشانهٔ وضعیت مرحله یا ابزار: نقطه، چرخنده، تیک یا خطا؛ متن وضعیت کنارش نوشته می‌شود */
export function StepMark({ status }: { status: "pending" | "waiting" | "running" | "done" | "error" }) {
  return (
    <span className="k-step-mark" data-status={status} aria-hidden="true">
      {(status === "done" || status === "error") && (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d={status === "done" ? "m5 10.5 3.2 3L15 7" : "m6 6 8 8M14 6l-8 8"} /></svg>
      )}
    </span>
  );
}

/** نشان دستیار کاشی: شمسهٔ هشت‌پر از دو مربع؛ درون k-reasoning و k-typing هنگام کار می‌چرخد */
export function Shamse({ className }: { className?: string }) {
  return (
    <svg className={cx("k-shamse", className)} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden="true">
      <rect x="4.75" y="4.75" width="10.5" height="10.5" rx="1.25" />
      <rect x="4.75" y="4.75" width="10.5" height="10.5" rx="1.25" />
    </svg>
  );
}

/** لایهٔ گلیچ روی یک متن؛ از صفحه‌خوان پنهان است و خود متن زیرش دست نمی‌خورد، پس پیوند حروف فارسی نمی‌شکند */
export function Glitch({ text }: { text: string }) {
  return <span className="k-glitch" data-text={text} aria-hidden="true" />;
}
