// نمونه‌های زندهٔ کامپوننت‌های داده: فهرست توضیحات، انتخاب سلسله‌مراتبی، انتخاب درختی، فهرست انتقال و سازندهٔ فیلتر.
// داده‌ها ثابت‌اند تا تست تصویری به روز اجرا وابسته نباشد.
import { useMemo, useState } from "react";
import {
  Badge, Cascader, DataTable, DescriptionList, FilterBuilder, Money, TransferList, TreeSelect,
  matchFilter, type CascaderOption, type Column, type FilterField, type FilterGroup, type TransferItem, type TreeSelectNode,
} from "@kashi-ui/react";
import { PROVINCES, formatJalali, getCities, toFaDigits } from "@kashi-ui/persian";

const muted = { margin: 0, color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" } as const;
/* inlineSize: کامپوننت‌هایی با container-type عرض ذاتی ندارند و در قاب نمایش جمع می‌شوند */
const stack = { display: "grid", gap: "0.75rem", inlineSize: "100%" } as const;

/* ---------- فهرست توضیحات ---------- */
export function DescriptionListDemo() {
  return (
    <DescriptionList
      title="سفارش ۱۴۰۵-۰۹۸۱"
      variant="bordered"
      columns={3}
      items={[
        { label: "مشتری", value: "عطیه عبائیان" },
        { label: "وضعیت", value: <Badge tone="success" dot>پرداخت‌شده</Badge> },
        { label: "مبلغ", value: <Money value={12_500_000} /> },
        { label: "کد رهگیری", value: "۵۸۳۹۲۰۱۷", copyable: "58392017" },
        { label: "تاریخ ثبت", value: "۱۴۰۵/۰۹/۱۲" },
        { label: "کد تخفیف", value: null },
        { label: "نشانی", value: "تهران، خیابان ولیعصر، کوچهٔ نیلوفر، پلاک ۱۲", span: "full" },
      ]}
    />
  );
}

export function DescriptionListVerticalDemo() {
  return (
    <div style={{ inlineSize: "min(100%, 26rem)" }}>
      <DescriptionList
        layout="vertical"
        size="sm"
        columns={2}
        items={[
          { label: "شماره شبا", value: "IR12 0570 0000 0000 1234 5678 01", copyable: "IR120570000000001234567801", span: 2 },
          { label: "بانک", value: "پاسارگاد" },
          { label: "صاحب حساب", value: "شرکت کاشی" },
        ]}
      />
    </div>
  );
}

/* ---------- انتخاب سلسله‌مراتبی ---------- */
// استان و شهر از @kashi-ui/persian؛ منطقه‌های تهران با loadChildren (شبیه درخواست به سرور)
const PLACE_OPTIONS: CascaderOption[] = PROVINCES.map((p) => ({
  value: p.name,
  label: p.name,
  children: getCities(p.name).map((c) => ({ value: c, label: c, isLeaf: !(p.name === "تهران" && c === "تهران") })),
}));
const loadDistricts = (o: CascaderOption) => new Promise<CascaderOption[]>((resolve) => {
  setTimeout(() => resolve(Array.from({ length: 22 }, (_, i) => ({ value: `${o.value}-${i + 1}`, label: `منطقهٔ ${toFaDigits(i + 1)}` }))), 500);
});
export function CascaderDemo() {
  const [value, setValue] = useState<string[] | null>(["اصفهان", "کاشان"]);
  return (
    <div style={{ ...stack, inlineSize: "min(100%, 24rem)" }}>
      <Cascader label="محل تحویل" options={PLACE_OPTIONS} loadChildren={loadDistricts} levelLabels={["استان", "شهر", "منطقه"]}
        value={value} onChange={(v) => setValue(v)} hint="تایپ کنید تا در همهٔ استان‌ها و شهرها جستجو شود" name="place" />
      <p style={muted}>مقدار: <code dir="ltr">{JSON.stringify(value)}</code></p>
    </div>
  );
}

const CATEGORIES: CascaderOption[] = [
  { value: "digital", label: "کالای دیجیتال", children: [
    { value: "mobile", label: "موبایل", children: [{ value: "android", label: "اندروید" }, { value: "ios", label: "آیفون" }] },
    { value: "laptop", label: "لپ‌تاپ" },
  ] },
  { value: "home", label: "خانه و آشپزخانه", children: [{ value: "kitchen", label: "لوازم آشپزخانه" }, { value: "decor", label: "دکوراسیون" }] },
  { value: "books", label: "کتاب", disabled: true },
];
export const CascaderChangeOnSelectDemo = () => (
  <div style={{ inlineSize: "min(100%, 24rem)" }}>
    <Cascader label="دسته‌بندی کالا" options={CATEGORIES} changeOnSelect defaultValue={["digital"]} />
  </div>
);

/* ---------- انتخاب درختی ---------- */
const ORG: TreeSelectNode[] = [
  { id: "ceo", label: "مدیرعامل", children: [
    { id: "sales", label: "فروش", meta: "۴۲ نفر", children: [
      { id: "sales-east", label: "شرق کشور" },
      { id: "sales-west", label: "غرب کشور" },
      { id: "sales-online", label: "فروش آنلاین" },
    ] },
    { id: "eng", label: "فنی", meta: "۳۸ نفر", children: [
      { id: "eng-web", label: "وب" },
      { id: "eng-mobile", label: "موبایل" },
      { id: "eng-infra", label: "زیرساخت", disabled: true },
    ] },
    { id: "hr", label: "منابع انسانی", meta: "۶ نفر" },
  ] },
];
export function TreeSelectDemo() {
  const [unit, setUnit] = useState<string | string[] | null>("eng-web");
  return (
    <div style={{ inlineSize: "min(100%, 24rem)" }}>
      <TreeSelect label="واحد سازمانی" items={ORG} value={unit as string} onChange={(v) => setUnit(v)} defaultExpanded={["ceo", "eng"]} />
    </div>
  );
}
export function TreeSelectMultipleDemo() {
  const [units, setUnits] = useState<string[]>(["sales-east", "sales-west"]);
  return (
    <div style={{ ...stack, inlineSize: "min(100%, 24rem)" }}>
      <TreeSelect label="دسترسی به واحدها" multiple items={ORG} value={units} onChange={(v) => setUnits(v as string[])} defaultExpanded={["ceo", "sales"]} maxTags={3} name="units" />
      <p style={muted}>مقدار: <code dir="ltr">{JSON.stringify(units)}</code></p>
    </div>
  );
}

/* ---------- فهرست انتقال ---------- */
const PERMISSIONS: TransferItem[] = [
  { key: "orders.read", label: "دیدن سفارش‌ها" },
  { key: "orders.edit", label: "ویرایش سفارش‌ها" },
  { key: "orders.refund", label: "بازپرداخت", description: "فقط با تأیید مدیر مالی" },
  { key: "products.read", label: "دیدن کالاها" },
  { key: "products.edit", label: "ویرایش کالاها" },
  { key: "users.manage", label: "مدیریت کاربران", disabled: true, description: "فقط مدیر سیستم" },
  { key: "reports.read", label: "گزارش‌های فروش" },
  { key: "reports.export", label: "خروجی اکسل گزارش‌ها" },
];
export function TransferListDemo() {
  const [value, setValue] = useState<string[]>(["orders.read", "products.read"]);
  return (
    <div style={stack}>
      <TransferList aria-label="دسترسی‌های نقش «پشتیبان»" items={PERMISSIONS} value={value} onChange={setValue}
        titles={["همهٔ دسترسی‌ها", "دسترسی‌های نقش"]} showMoveAll name="permissions" />
      <p style={muted}>{toFaDigits(value.length)} دسترسی برای این نقش</p>
    </div>
  );
}

/* ---------- سازندهٔ فیلتر و جدول ---------- */
interface Order { id: string; customer: string; status: "active" | "pending" | "cancelled"; amount: number; date: string; city: string }
const ORDERS: Order[] = [
  { id: "۱۰۲۱", customer: "عطیه عبائیان", status: "active", amount: 12_500_000, date: "2026-12-03", city: "تهران" },
  { id: "۱۰۲۲", customer: "سپنتا پویا", status: "pending", amount: 4_200_000, date: "2026-12-05", city: "اصفهان" },
  { id: "۱۰۲۳", customer: "مینا کریمی", status: "active", amount: 31_000_000, date: "2026-11-21", city: "شیراز" },
  { id: "۱۰۲۴", customer: "رضا موسوی", status: "cancelled", amount: 18_750_000, date: "2026-11-29", city: "تهران" },
  { id: "۱۰۲۵", customer: "زهرا قاسمی", status: "active", amount: 8_900_000, date: "2026-12-09", city: "تبریز" },
  { id: "۱۰۲۶", customer: "محمد حسینی", status: "active", amount: 54_000_000, date: "2026-12-11", city: "مشهد" },
  { id: "۱۰۲۷", customer: "فاطمه علوی", status: "pending", amount: 15_300_000, date: "2026-12-12", city: "تهران" },
];
const STATUS = { active: ["فعال", "success"], pending: ["در انتظار", "warning"], cancelled: ["لغوشده", "error"] } as const;
export const ORDER_FIELDS: FilterField[] = [
  { name: "status", label: "وضعیت", type: "select", options: [{ value: "active", label: "فعال" }, { value: "pending", label: "در انتظار" }, { value: "cancelled", label: "لغوشده" }] },
  { name: "amount", label: "مبلغ", type: "money" },
  { name: "date", label: "تاریخ", type: "date" },
  { name: "customer", label: "مشتری", type: "text" },
  { name: "city", label: "شهر", type: "text" },
];
const ORDER_COLUMNS: Column<Order>[] = [
  { key: "id", header: "شماره" },
  { key: "customer", header: "مشتری", sortable: true },
  { key: "status", header: "وضعیت", render: (r) => <Badge tone={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge> },
  { key: "amount", header: "مبلغ", numeric: true, sortable: true, render: (r) => <Money value={r.amount} /> },
  { key: "date", header: "تاریخ", sortable: true, render: (r) => formatJalali(new Date(`${r.date}T12:00:00`)), hideBelow: "sm" },
  { key: "city", header: "شهر", hideBelow: "md" },
];
export function FilterBuilderDemo() {
  const [filter, setFilter] = useState<FilterGroup>({
    combinator: "and",
    rules: [{ field: "status", operator: "eq", value: "active" }, { field: "amount", operator: "gt", value: 10_000_000 }],
  });
  const rows = useMemo(() => ORDERS.filter((o) => matchFilter(o, filter, ORDER_FIELDS)), [filter]);
  return (
    <div style={{ display: "grid", gap: "1.25rem", inlineSize: "100%" }}>
      <FilterBuilder aria-label="فیلتر سفارش‌ها" fields={ORDER_FIELDS} value={filter} onChange={setFilter} />
      <DataTable caption={`سفارش‌ها: ${toFaDigits(rows.length)} از ${toFaDigits(ORDERS.length)}`} rows={rows} columns={ORDER_COLUMNS} getRowId={(r) => r.id} />
    </div>
  );
}
export function FilterBuilderGroupsDemo() {
  const [filter, setFilter] = useState<FilterGroup>({
    combinator: "and",
    rules: [
      { field: "date", operator: "between", value: ["2026-12-01", "2026-12-31"] },
      { combinator: "or", rules: [{ field: "city", operator: "eq", value: "تهران" }, { field: "amount", operator: "gte", value: 50_000_000 }] },
    ],
  });
  return (
    <div style={{ ...stack, inlineSize: "100%" }}>
      <FilterBuilder fields={ORDER_FIELDS} value={filter} onChange={setFilter} symbols />
      {/* جعبهٔ اسکرول‌شونده باید با صفحه‌کلید هم اسکرول شود (WCAG 2.1.1) */}
      <pre dir="ltr" tabIndex={0} role="region" aria-label="مقدار فیلتر (JSON)" style={{ margin: 0, fontSize: "var(--k-text-xs)", maxBlockSize: "12rem", overflow: "auto" }}>{JSON.stringify(filter, (k, v) => (k === "id" ? undefined : v), 2)}</pre>
    </div>
  );
}
