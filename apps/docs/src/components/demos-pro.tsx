// نمونه‌های زندهٔ ابزارهای ایرانی و کامپوننت‌های حرفه‌ای: قبض، سال مالی، جستجوی فارسی، فاکتور، امضا، برش تصویر، گانت،
// جدول حرفه‌ای، بارگذاری پیوسته و فهرست مجازی. همهٔ تاریخ‌ها ثابت‌اند تا تست تصویری به روز اجرا وابسته نباشد.
import { useId, useRef, useState } from "react";
import {
  BillIdInput, PaymentIdInput, Combobox, DataTable, DateRangePicker, Gantt, ImageCropper, InfiniteScroll, Invoice, SignaturePad, VirtualList,
  type Column, type GanttTask, type ImageCropperHandle, type InvoiceItem,
} from "@kashi-ui/react";
import { formatJalali, formatNumber, toFaDigits } from "@kashi-ui/persian";

const TODAY = new Date(2026, 10, 30); // ۹ آذر ۱۴۰۵
const d = (m: number, day: number) => new Date(2026, m - 1, day);
const muted = { margin: 0, color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" } as const;

/* ---------- شناسهٔ قبض و پرداخت ---------- */
export function BillDemo() {
  const [bill, setBill] = useState("7748317800142");
  return (
    <div style={{ display: "grid", gap: "1rem", inlineSize: "min(100%, 22rem)" }}>
      <BillIdInput label="شناسهٔ قبض" defaultValue={bill} onValueChange={(v) => setBill(v)} name="bill_id" />
      <PaymentIdInput label="شناسهٔ پرداخت" billId={bill} defaultValue="1770160" name="payment_id" />
    </div>
  );
}

/* ---------- سال مالی ---------- */
export const FiscalRangeDemo = () => (
  <div style={{ inlineSize: "min(100%, 22rem)" }}>
    <DateRangePicker label="بازهٔ گزارش" fiscalPresets today={TODAY} />
  </div>
);
export const FiscalTirDemo = () => (
  <div style={{ inlineSize: "min(100%, 22rem)" }}>
    <DateRangePicker label="بازهٔ گزارش (سال مالی از تیر)" fiscalPresets={4} today={TODAY} />
  </div>
);

/* ---------- جستجوی فارسی ---------- */
const PEOPLE = ["محمد حسینی", "ممد رضایی", "علی کریمی", "فاطمه موسوی", "خسرو احمدی", "زهرا قاسمی", "مهسا تهرانی", "یاسمن شیرازی"].map((n) => ({ value: n, label: n }));
export function PersianSearchDemo() {
  return (
    <div style={{ display: "grid", gap: "0.5rem", inlineSize: "min(100%, 22rem)" }}>
      <Combobox label="جستجوی همکار" options={PEOPLE} placeholder="mamad، ali یا hdvhk را امتحان کنید" />
      <p style={muted}>فینگلیش، «ي» و «ك» عربی، نیم‌فاصله و تایپ با صفحه‌کلید انگلیسی همه پیدا می‌شوند.</p>
    </div>
  );
}

/* ---------- فاکتور ---------- */
const SELLER = { name: "شرکت نرم‌افزاری کاشی", economicCode: "10380284790", nationalId: "10380284790", postalCode: "1591634311", phone: "02188776655", address: "تهران، خیابان ولیعصر، کوچهٔ فیروزه، پلاک ۱۲" };
const BUYER = { name: "فروشگاه آفتاب", economicCode: "10103265743", postalCode: "8134678912", phone: "03132221100", address: "اصفهان، خیابان چهارباغ عباسی، پلاک ۴۰" };
const ITEMS: InvoiceItem[] = [
  { description: "طراحی رابط کاربری اپ فروشگاه", quantity: 40, unit: "ساعت", unitPrice: 4_500_000 },
  { description: "پیاده‌سازی با کاشی (React)", quantity: 60, unit: "ساعت", unitPrice: 5_000_000, discount: 15_000_000 },
  { description: "میزبانی و پشتیبانی یک‌ساله", quantity: 1, unit: "سرویس", unitPrice: 48_000_000 },
];
export const InvoiceDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <Invoice number="۱۴۰۵-۰۴۷" date={TODAY} taxId="A11B22C33D44E55F66G777" seller={SELLER} buyer={BUYER} items={ITEMS} notes="پرداخت تا ۱۰ روز پس از صدور، به شمارهٔ شبای فروشنده." />
  </div>
);
export const ProformaDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <Invoice variant="proforma" number="P-۱۲" date={TODAY} validUntil={d(12, 15)} seller={SELLER} buyer={BUYER} items={ITEMS.slice(0, 2)} currency="toman" signatures={false} />
  </div>
);

/* ---------- امضا ---------- */
export function SignatureDemo() {
  const [url, setUrl] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: "1rem", inlineSize: "min(100%, 28rem)" }}>
      <SignaturePad label="امضای قرارداد" name="signature" required onChange={setUrl} />
      <p style={muted} aria-live="polite">{url ? "امضا آماده است؛ تصویر PNG با پس‌زمینهٔ شفاف:" : "هنوز امضا نشده است."}</p>
      {url && <img src={url} alt="پیش‌نمایش امضا" style={{ blockSize: "4rem", inlineSize: "auto", justifySelf: "start", background: "#fff", borderRadius: "var(--k-radius-md)", padding: "0.25rem" }} />}
    </div>
  );
}

/* ---------- برش تصویر ---------- */
export function CropperDemo() {
  const ref = useRef<ImageCropperHandle>(null);
  const [out, setOut] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: "1rem", inlineSize: "min(100%, 26rem)" }}>
      <ImageCropper ref={ref} src="/og.png" alt="تصویر نمونهٔ کاشی" shape="circle" label="عکس پروفایل" />
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <button type="button" className="k-btn k-btn--primary" onClick={async () => { const b = await ref.current?.crop({ width: 256 }); if (b) setOut(URL.createObjectURL(b)); }}>برش و ذخیره</button>
        {out && <img src={out} alt="نتیجهٔ برش" width={64} height={64} style={{ borderRadius: "50%" }} />}
      </div>
    </div>
  );
}

/* ---------- گانت ---------- */
const TASKS: GanttTask[] = [
  { id: "research", name: "پژوهش کاربر", start: d(11, 22), end: d(11, 26), progress: 100, color: "var(--k-nemoodar-1)" },
  { id: "design", name: "طراحی رابط", start: d(11, 27), end: d(12, 4), progress: 60, color: "var(--k-nemoodar-2)", dependsOn: ["research"] },
  { id: "build", name: "پیاده‌سازی", start: d(12, 5), end: d(12, 16), progress: 10, color: "var(--k-nemoodar-3)", dependsOn: ["design"] },
  { id: "qa", name: "آزمون و رفع اشکال", start: d(12, 14), end: d(12, 19), color: "var(--k-nemoodar-4)", dependsOn: ["build"] },
  { id: "launch", name: "انتشار نسخهٔ ۱", start: d(12, 21), end: d(12, 21), milestone: true, color: "var(--k-nemoodar-5)", dependsOn: ["qa"] },
];
export function GanttDemo() {
  const [tasks, setTasks] = useState(TASKS);
  return (
    <div style={{ display: "grid", gap: "0.5rem", inlineSize: "100%" }}>
      <Gantt tasks={tasks} today={TODAY} label="برنامهٔ پروژهٔ اپ فروشگاه" onTaskChange={(t, c) => setTasks((l) => l.map((x) => (x.id === t.id ? { ...x, ...c } : x)))} />
      <p style={muted}>نوارها را بکشید یا با Tab رویشان بروید و با کلیدهای جهت جابه‌جا کنید؛ Shift + جهت طول کار را عوض می‌کند.</p>
    </div>
  );
}

/* ---------- جدول حرفه‌ای ---------- */
type Order = { id: string; customer: string; city: string; date: Date; items: number; total: number; status: string; note: string };
const ORDERS: Order[] = [
  { id: "1045", customer: "عطیه عبائیان", city: "تهران", date: d(11, 28), items: 3, total: 4_850_000, status: "ارسال شد", note: "بسته‌بندی هدیه" },
  { id: "1046", customer: "رضا کریمی", city: "شیراز", date: d(11, 29), items: 1, total: 1_200_000, status: "در حال آماده‌سازی", note: "" },
  { id: "1047", customer: "مریم حسینی", city: "تبریز", date: d(11, 29), items: 5, total: 9_400_000, status: "تحویل شد", note: "تحویل به نگهبانی" },
  { id: "1048", customer: "امیر رضایی", city: "مشهد", date: d(11, 30), items: 2, total: 2_300_000, status: "لغو شد", note: "درخواست مشتری" },
];
export function DataTableProDemo() {
  const [rows, setRows] = useState(ORDERS);
  const columns: Column<Order>[] = [
    { key: "id", header: "شماره", pin: "start", width: "6rem", render: (r) => toFaDigits(r.id) },
    { key: "customer", header: "مشتری", pin: "start", editable: true },
    { key: "city", header: "شهر", editable: true },
    { key: "date", header: "تاریخ", render: (r) => formatJalali(r.date), sortValue: (r) => r.date.getTime(), sortable: true, exportValue: (r) => r.date },
    { key: "items", header: "تعداد", numeric: true, editable: true, render: (r) => formatNumber(r.items) },
    { key: "total", header: "مبلغ (تومان)", numeric: true, render: (r) => formatNumber(r.total), sortable: true, editable: true },
    { key: "status", header: "وضعیت" },
    { key: "note", header: "یادداشت", editable: true, render: (r) => r.note || "—" },
  ];
  return (
    <DataTable
      caption="سفارش‌های آذر"
      description="شماره و مشتری هنگام اسکرول افقی ثابت می‌مانند؛ روی خانه‌های قابل ویرایش دوبار بزنید یا Enter."
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      exportable={{ fileName: "سفارش‌های-آذر" }}
      onCellEdit={(row, key, value) => setRows((l) => l.map((r) => (r.id === row.id ? { ...r, [key]: value } : r)))}
    />
  );
}

/* ---------- بارگذاری پیوسته ---------- */
const POSTS = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, title: `خبر شمارهٔ ${formatNumber(i + 1)}`, text: "کاشی نسخهٔ تازه‌ای منتشر کرد با ابزارهای ایرانی و کامپوننت‌های حرفه‌ای." }));
export function InfiniteDemo({ mode = "auto" as "auto" | "button" }) {
  const base = useId();
  const [count, setCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [failedOnce, setFailedOnce] = useState(false);
  const [error, setError] = useState(false);
  const more = () => {
    setLoading(true);
    setError(false);
    setTimeout(() => {
      setLoading(false);
      // بار سوم یک بار خطا می‌دهد تا «تلاش دوباره» دیده شود
      if (count === 15 && !failedOnce) { setFailedOnce(true); setError(true); return; }
      setCount((c) => Math.min(POSTS.length, c + 5));
    }, 700);
  };
  return (
    <div style={{ inlineSize: "min(100%, 30rem)" }}>
      <InfiniteScroll hasMore={count < POSTS.length} loading={loading} error={error} onLoadMore={more} itemCount={count} maxHeight="22rem" label="خبرها" mode={mode}>
        {POSTS.slice(0, count).map((p) => (
          <article key={p.id} className="k-card" style={{ padding: "0.875rem 1rem" }} aria-labelledby={`${base}-${p.id}`}>
            <h3 id={`${base}-${p.id}`} style={{ margin: 0, fontSize: "var(--k-text-md)" }}>{p.title}</h3>
            <p style={{ ...muted, marginBlockStart: "0.25rem" }}>{p.text}</p>
          </article>
        ))}
      </InfiniteScroll>
    </div>
  );
}
export const InfiniteButtonDemo = () => <InfiniteDemo mode="button" />;

/* ---------- فهرست مجازی ---------- */
const NAMES = ["سارا", "علی", "مریم", "رضا", "زهرا", "امیر", "نگار", "حسین", "یاسمن", "کاوه"];
const CITIES = ["تهران", "شیراز", "تبریز", "اصفهان", "مشهد", "رشت", "کرمان", "یزد"];
const CONTACTS = Array.from({ length: 10000 }, (_, i) => ({ id: i, name: `${NAMES[i % 10]} ${formatNumber(i + 1)}`, city: CITIES[(i * 7) % 8], long: i % 9 === 0 }));
export function VirtualListDemo() {
  return (
    <div style={{ inlineSize: "min(100%, 26rem)" }}>
      <VirtualList
        items={CONTACTS}
        getKey={(c) => c.id}
        estimateSize={78}
        height="22rem"
        label="۱۰٬۰۰۰ مخاطب"
        renderItem={(c) => (
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.625rem 1rem", borderBlockEnd: "1px solid var(--k-border-secondary)" }}>
            <span className="k-avatar k-avatar--sm" aria-hidden="true">{c.name[0]}</span>
            <span style={{ display: "grid", gap: "2px", minInlineSize: 0 }}>
              <span style={{ color: "var(--k-text-primary)", fontWeight: "var(--k-weight-medium)" }}>{c.name}</span>
              <span style={muted}>{c.city}{c.long ? " · مشتری ویژه با سابقهٔ خرید بیش از پنج سال و تخفیف همیشگی" : ""}</span>
            </span>
          </div>
        )}
      />
    </div>
  );
}
