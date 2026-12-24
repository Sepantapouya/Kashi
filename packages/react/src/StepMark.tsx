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
