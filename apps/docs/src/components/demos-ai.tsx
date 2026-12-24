// نمونه‌های زندهٔ رابط دستیار هوش مصنوعی. هیچ مدلی پشتش نیست؛ متن‌ها و زمان‌ها ثابت‌اند.
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ApprovalCard, Button, ChatMessage, ChatThread, Citation, MessageFeedback, Reasoning, Sources, StreamingText, ToolCall,
  type ReasoningStep, type Source,
} from "@kashi-ui/react";

const stack = { display: "grid", gap: "1rem", inlineSize: "100%", minInlineSize: 0 } as const;
const note = { margin: 0, color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" } as const;

export const STEPS: ReasoningStep[] = [
  { title: "خواندن سفارش ۱۲۴۸", detail: "سه کالا، ارسال به شیراز" },
  { title: "پیدا کردن قانون بازگشت", detail: "بازگشت تا ۷ روز پس از تحویل" },
  { title: "نوشتن پاسخ" },
];
export const SOURCES: Source[] = [
  { title: "شرایط بازگشت کالا", url: "https://shop.example.ir/returns", snippet: "کالای باز نشده تا ۷ روز پس از تحویل پس گرفته می‌شود.", meta: "به‌روزشده در ۱۲ آذر ۱۴۰۵" },
  { title: "هزینهٔ ارسال مرجوعی", url: "https://shop.example.ir/shipping", snippet: "اگر کالا ایراد داشته باشد هزینهٔ ارسال با فروشگاه است." },
  { title: "زمان برگشت پول", url: "https://help.example.com/refund", snippet: "پول تا ۷۲ ساعت کاری به همان کارت برمی‌گردد." },
];

/** مراحل یکی‌یکی جلو می‌روند و در پایان جمع می‌شود */
export function useRun(total = STEPS.length, each = 1100) {
  const [at, setAt] = useState(total);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    if (at >= total) { setOn(false); return; }
    const id = setTimeout(() => setAt(at + 1), each);
    return () => clearTimeout(id);
  }, [on, at, total, each]);
  return { at, thinking: on, start: () => { setAt(0); setOn(true); } };
}
export function ReasoningDemo() {
  const run = useRun();
  const [ran, setRan] = useState(false);
  const steps = STEPS.map((s, i) => ({ ...s, status: i < run.at ? "done" : i === run.at ? "running" : "pending" }) as ReasoningStep);
  return (
    <div style={stack}>
      <Reasoning key={String(ran)} defaultOpen={ran ? undefined : true} steps={steps} thinking={run.thinking} seconds={6} />
      <div><Button size="sm" onClick={() => { setRan(true); run.start(); }} disabled={run.thinking}>دوباره فکر کن</Button></div>
    </div>
  );
}

export function SourcesDemo() {
  return (
    <div style={stack}>
      <p style={{ margin: 0, lineHeight: 2 }}>
        کالای باز نشده را تا ۷ روز می‌توانید برگردانید<Citation index={1} source={SOURCES[0]} href="#src-1" /> و پول تا ۷۲ ساعت کاری به همان کارت برمی‌گردد<Citation index={3} source={SOURCES[2]} href="#src-3" />.
      </p>
      <Sources items={SOURCES} idPrefix="src" />
    </div>
  );
}
export const SourcesListDemo = () => <Sources items={SOURCES} layout="list" label="از این صفحه‌ها" />;

export function ToolCallDemo() {
  const [status, setStatus] = useState<"error" | "running" | "done">("error");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const retry = () => { setStatus("running"); timer.current = setTimeout(() => setStatus("done"), 1600); };
  return (
    <div style={stack}>
      <ToolCall name="جستجوی سفارش" tool="find_order" input={{ order: 1248 }} output={{ status: "delivered", city: "شیراز", items: 3 }} seconds={0.8} />
      <ToolCall name="ثبت درخواست بازگشت" tool="create_return" status={status} error="سرویس انبار جواب نداد." seconds={1.4} input={{ order: 1248, reason: "سایز" }} output={status === "done" ? "درخواست ۷۷۱ ثبت شد." : undefined}
        onRetry={retry} onCancel={() => { clearTimeout(timer.current); setStatus("error"); }} />
    </div>
  );
}

export function ApprovalDemo() {
  const [key, setKey] = useState(0);
  return (
    <div style={stack}>
      <ApprovalCard key={`a${key}`} title="ارسال ایمیل به سارا امینی" description="پاسخ درخواست بازگشت سفارش ۱۲۴۸" rememberable
        details={[["گیرنده", "sara@example.ir"], ["موضوع", "بازگشت سفارش ۱۲۴۸"]]} onApprove={() => new Promise((r) => setTimeout(r, 900))}>
        <p style={{ margin: 0 }}>سلام سارا، درخواست شما ثبت شد. پیک فردا بین ۱۰ تا ۱۴ برای گرفتن بسته می‌آید.</p>
      </ApprovalCard>
      <ApprovalCard key={`b${key}`} tone="danger" title="برگرداندن ۱٬۲۵۰٬۰۰۰ تومان" description="پس از تأیید نمی‌شود آن را لغو کرد." details={[["به کارت", "۶۰۳۷ •••• •••• ۱۲۳۴"]]} approveLabel="پول را برگردان" />
      <div><Button size="sm" variant="tertiary" onClick={() => setKey(key + 1)}>از اول</Button></div>
    </div>
  );
}

export function FeedbackDemo() {
  const [text, setText] = useState("");
  return (
    <div style={stack}>
      <MessageFeedback onSubmit={async (f) => { await new Promise((r) => setTimeout(r, 700)); setText([...f.reasons, f.comment].filter(Boolean).join("، ")); }} />
      {text && <p style={note}>ثبت شد: {text}</p>}
    </div>
  );
}

export const ReasoningCardDemo = () => (
  <div style={stack}>
    <Reasoning variant="card" thinking steps={STEPS.map((s, i) => ({ ...s, status: (["done", "running", "pending"] as const)[i] }))} />
    <Reasoning variant="card" steps={STEPS} seconds={6} />
  </div>
);
export const ToolPlainDemo = () => (
  <div style={{ ...stack, gap: "0.25rem" }}>
    <ToolCall variant="plain" name="خواندن شرایط بازگشت" input={{ page: "returns" }} output="بازگشت تا ۷ روز پس از تحویل" seconds={0.3} />
    <ToolCall variant="plain" name="جستجوی سفارش" input={{ order: 1248 }} output={{ status: "delivered" }} seconds={0.8} />
    <ToolCall variant="plain" name="ثبت درخواست بازگشت" status="running" />
  </div>
);
export const ApprovalCompactDemo = () => (
  <div style={{ ...stack, gap: "0.5rem" }}>
    <ApprovalCard variant="compact" title="خواندن تقویم" description="فقط رویدادهای این هفته" />
    <ApprovalCard variant="compact" tone="danger" title="حذف ۳ پیش‌نویس" approveLabel="حذف کن" />
  </div>
);
export const SourcesChipsDemo = () => <Sources items={SOURCES} layout="chips" />;
export const FeedbackLabelsDemo = () => <MessageFeedback variant="labels" label="" defaultValue="up" />;

/** همه کنار هم، داخل یک گفتگو */
export function AssistantDemo(): ReactNode {
  const [ok, setOk] = useState(false);
  return (
    <ChatThread style={{ blockSize: "auto", inlineSize: "100%" }} aria-label="گفتگو با دستیار">
      <ChatMessage from="user">سفارش ۱۲۴۸ را پس بدهم؟ سایزش بزرگ است.</ChatMessage>
      <ChatMessage name="دستیار" variant="plain">
        <div style={{ ...stack, gap: "0.75rem" }}>
          <Reasoning steps={STEPS} seconds={6} />
          <ToolCall name="جستجوی سفارش" tool="find_order" input={{ order: 1248 }} output={{ status: "delivered" }} seconds={0.8} />
          <p style={{ margin: 0 }}>بله. چهار روز از تحویل گذشته و تا ۷ روز فرصت دارید<Citation index={1} source={SOURCES[0]} />.</p>
          <Sources items={SOURCES.slice(0, 2)} />
          <ApprovalCard title="ثبت درخواست بازگشت" details={[["سفارش", "۱۲۴۸"], ["دلیل", "سایز"]]} onApprove={() => setOk(true)} />
          {ok && <StreamingText text="درخواست ثبت شد. پیک فردا بین ۱۰ تا ۱۴ می‌آید." />}
          <MessageFeedback />
        </div>
      </ChatMessage>
    </ChatThread>
  );
}
