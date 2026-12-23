// نمونه‌های زندهٔ ورود اکسل، جدول محوری، گروه‌بندی، چارت سازمانی، بارکد و صدا. داده‌ها ثابت‌اند تا تست تصویری به روز اجرا وابسته نباشد.
import { useEffect, useState } from "react";
import {
  AudioPlayer, AudioRecorder, Barcode, BarcodeScanner, Button, DataImport, DataTable, OrgChart, PivotTable, SegmentedControl,
  type Column, type ImportField, type OrgNode, type PivotColumn, type ScanResult,
} from "@kashi-ui/react";
import { formatDuration, formatMoney, toXlsx } from "@kashi-ui/persian";

const note = { margin: 0, color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" } as const;
const stack = { display: "grid", gap: "1rem", inlineSize: "100%", minInlineSize: 0 } as const;

// ---------------------------------------------------------------- ورود داده
const STAFF: ImportField[] = [
  { key: "name", label: "نام و نام خانوادگی", required: true },
  { key: "nid", label: "کد ملی", type: "nationalId", required: true, unique: true },
  { key: "mobile", label: "موبایل", type: "mobile", required: true },
  { key: "iban", label: "شبا", type: "iban" },
  { key: "start", label: "تاریخ شروع", type: "date" },
  { key: "unit", label: "واحد", type: "select", options: ["فروش", "فنی", "مالی"] },
];
const SHEET_HEAD = ["نام و نام خانوادگی", "کدملی", "تلفن همراه", "شماره شبا", "تاریخ شروع", "واحد"];
// کد ملی‌ها و شباها ساختگی‌اند و فقط رقم کنترلشان درست است
const SHEET_ROWS = [
  ["نرگس کریمی", 13542419, 9121234567, "IR062960000000100324200001", "1403/02/15", "فروش"],
  ["سامان راد", "0499370899", "۰۹۳۵ ۱۱۱ ۲۲۳۳", "IR062960000000100324200001", "1402/11/01", "فنی"],
  ["مینا صدر", "0499370898", "09121112233", "", "1404/06/31", "مالی"],
  ["کیان نوری", "0790419904", "0912111", "IR062960000000100324200009", "1404/12/30", "فروش"],
  ["لیلا امینی", "0084575948", "09901234567", "", "1401/07/10", "انبار"],
];
export function DataImportDemo() {
  const [count, setCount] = useState<number | null>(null);
  const sample = () => {
    // همان فایلی که کاربر می‌دهد؛ برای امتحان بدون فایل واقعی
    const file = new File([toXlsx(SHEET_HEAD, SHEET_ROWS) as BlobPart], "کارکنان.xlsx");
    const input = document.querySelector<HTMLInputElement>("#import-demo input[type=file]");
    if (!input) return;
    const box = new DataTransfer();
    box.items.add(file);
    input.files = box.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };
  return (
    <div id="import-demo" style={stack}>
      <DataImport fields={STAFF} fileName="kashi-staff" onImport={(rows) => setCount(rows.length)} />
      {count === null && <p style={note}>فایلی دم دست ندارید؟ <Button size="sm" variant="link" onClick={sample}>با فایل نمونهٔ خطادار امتحان کنید</Button></p>}
    </div>
  );
}

// ---------------------------------------------------------------- جدول محوری و گروه‌بندی
const MONTHS = ["فروردین", "اردیبهشت", "خرداد"];
interface Sale extends Record<string, unknown> { id: string; product: string; category: string; city: string; month: string; amount: number; qty: number }
const PRODUCTS: [string, string, number][] = [["چای ممتاز", "نوشیدنی", 280_000], ["قهوهٔ ترک", "نوشیدنی", 460_000], ["زعفران", "ادویه", 1_250_000], ["هل سبز", "ادویه", 390_000], ["گز آردی", "شیرینی", 320_000]];
const CITIES = ["تهران", "اصفهان", "مشهد"];
export const SALES: Sale[] = PRODUCTS.flatMap(([product, category, price], p) => CITIES.flatMap((city, c) => MONTHS.map((month, m) => {
  const qty = 4 + ((p * 7 + c * 5 + m * 3) % 11);
  return { id: `${p}-${c}-${m}`, product, category, city, month, qty, amount: qty * price };
})));
const SALE_FIELDS: PivotColumn<Sale>[] = [
  { key: "category", label: "دسته" }, { key: "product", label: "کالا" }, { key: "city", label: "شهر" }, { key: "month", label: "ماه", order: MONTHS },
  { key: "amount", label: "فروش (تومان)", kind: "measure" }, { key: "qty", label: "تعداد", kind: "measure" },
];
export function PivotTableDemo() {
  return <PivotTable data={SALES} fields={SALE_FIELDS} caption="فروش بهار ۱۴۰۵" configurable exportable={{ fileName: "sales" }} defaultLayout={{ rows: ["category", "product"], columns: ["month"], values: ["amount"] }} />;
}
export function PivotStaticDemo() {
  return <PivotTable data={SALES} fields={SALE_FIELDS} caption="میانگین و تعداد به تفکیک شهر" defaultLayout={{ rows: ["city"], values: [{ key: "amount", aggregate: "avg", label: "میانگین فروش" }, { key: "qty", label: "تعداد فروخته‌شده" }, { key: "product", aggregate: "distinct", label: "کالای متفاوت" }] }} />;
}
const SALE_COLUMNS: Column<Sale>[] = [
  { key: "product", header: "کالا", sortable: true }, { key: "month", header: "ماه" },
  { key: "qty", header: "تعداد", numeric: true, sortable: true, aggregate: "sum" },
  { key: "amount", header: "مبلغ", numeric: true, sortable: true, aggregate: "sum", render: (r) => formatMoney(r.amount, { showUnit: false }) },
];
export function GroupedTableDemo() {
  const [by, setBy] = useState("city");
  return (
    <div style={stack}>
      <SegmentedControl aria-label="گروه‌بندی بر اساس" value={by} onChange={setBy} options={[{ value: "city", label: "شهر" }, { value: "category", label: "دسته" }, { value: "", label: "بدون گروه" }]} />
      <DataTable columns={SALE_COLUMNS} rows={SALES} getRowId={(r) => r.id} caption="فروش بهار" selectable groupBy={by || null} defaultGroupsOpen={false} maxHeight="24rem" stickyHeader />
    </div>
  );
}

// ---------------------------------------------------------------- چارت سازمانی
export const COMPANY: OrgNode[] = [{
  id: "ceo", name: "نرگس کریمی", title: "مدیرعامل", children: [
    { id: "cto", name: "سامان راد", title: "مدیر فنی", children: [
      { id: "fe", name: "مینا صدر", title: "فرانت‌اند" }, { id: "be", name: "کیان نوری", title: "بک‌اند" }, { id: "qa", name: "لیلا امینی", title: "آزمون نرم‌افزار", meta: "دورکار" },
    ] },
    { id: "cpo", name: "آرش مهر", title: "مدیر محصول", children: [{ id: "ux", name: "پریا جم", title: "طراح محصول" }, { id: "ur", name: "بهار تاج", title: "پژوهش کاربر" }] },
    { id: "cfo", name: "رضا فرهمند", title: "مدیر مالی" },
  ],
}];
export function OrgChartDemo() {
  const [name, setName] = useState("");
  return (
    <div style={stack}>
      <OrgChart items={COMPANY} onSelect={(_, n) => setName(n.name)} aria-label="ساختار شرکت" />
      <p style={{ ...note, textAlign: "center" }} aria-live="polite">{name ? `انتخاب شد: ${name}` : "روی یک نفر بزنید."}</p>
    </div>
  );
}

// ---------------------------------------------------------------- بارکد
export function BarcodeDemo() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "1.5rem" }}>
      <Barcode value="626000000001" format="ean13" />
      <Barcode value="9638507" format="ean8" />
      <Barcode value="KSH-1405-0231" />
    </div>
  );
}
export function BarcodeScannerDemo() {
  const [items, setItems] = useState<ScanResult[]>([]);
  return (
    <div style={{ ...stack, maxInlineSize: "28rem", marginInline: "auto" }}>
      <BarcodeScanner continuous onScan={(r) => setItems((old) => [r, ...old].slice(0, 4))} />
      {items.length > 0 && <ul style={{ ...note, display: "grid", gap: ".25rem", paddingInlineStart: "1.25rem" }}>{items.map((r, i) => <li key={i}><bdi dir="ltr">{r.value}</bdi></li>)}</ul>}
    </div>
  );
}

// ---------------------------------------------------------------- صدا
/** یک ملودی کوتاه که همان‌جا ساخته می‌شود تا فایلی به سایت اضافه نشود */
function melody(seconds = 8): Blob {
  const rate = 11025, n = rate * seconds, view = new DataView(new ArrayBuffer(44 + n * 2));
  const text = (o: number, s: string) => [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + n * 2, true); text(8, "WAVEfmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, "data"); view.setUint32(40, n * 2, true);
  const notes = [0, 3, 5, 7, 10, 7, 5, 3, 0, -2, 0, 3, 7, 5, 3, 0], len = n / notes.length;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(i / len), t = (i % len) / rate, f = 330 * 2 ** (notes[k] / 12), loud = 0.35 + 0.3 * Math.sin(k * 1.9);
    view.setInt16(44 + i * 2, Math.sin(2 * Math.PI * f * t) * Math.exp(-3.5 * t) * loud * 26000, true);
  }
  return new Blob([view.buffer], { type: "audio/wav" });
}
export function useMelody() {
  const [src, setSrc] = useState("");
  useEffect(() => { const u = URL.createObjectURL(melody()); setSrc(u); return () => URL.revokeObjectURL(u); }, []);
  return src;
}
/** همان مسیر موج AudioPlayer، برای نمونه‌هایی که بدون میکروفن کشیده می‌شوند */
export const wavePath = (peaks: readonly number[]) => peaks.map((p, i) => `M${i * 3 + 1} ${16 - Math.max(2, p * 28) / 2}v${Math.max(2, p * 28).toFixed(1)}`).join("");
export const WAVE = Array.from({ length: 48 }, (_, i) => Math.round((0.25 + 0.75 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23))) * 100) / 100);
export function AudioPlayerDemo() {
  const src = useMelody();
  return (
    <div style={{ ...stack, maxInlineSize: "28rem", marginInline: "auto" }}>
      <AudioPlayer src={src} title="پیام صوتی نرگس" peaks={WAVE} duration={8} />
      <AudioPlayer src={src} title="قسمت اول پادکست" duration={8} />
    </div>
  );
}
export function AudioRecorderDemo() {
  const [text, setText] = useState("");
  return (
    <div style={{ ...stack, maxInlineSize: "32rem", marginInline: "auto" }}>
      <AudioRecorder label="توضیح صوتی" hint="مشکل سفارش را با صدای خودتان بگویید." maxDuration={120} onChange={(r) => setText(r ? `ضبط شد: ${formatDuration(r.duration)}` : "")} />
      {text && <p style={note}>{text}</p>}
    </div>
  );
}
