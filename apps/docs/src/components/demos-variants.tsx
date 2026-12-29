import { useState, type CSSProperties } from "react";
import {
  Accordion, AccordionItem, Avatar, Badge, Button, Breadcrumb, Card, CardBody, CardDescription, CardHeader, CardMedia, CardTitle, Checkbox, ChipGroup, Countdown, Divider, Pagination, Popover, Splitter, TreeView, type TreeNode,
  Progress, Rating, SegmentedControl, Skeleton, Spinner, StatCard, Stepper, Switch, Tab, TabList, TabPanel, Tabs, Timeline,
} from "@kashi-ui/react";
import { Icon } from "./LiteIcon";

const stack: CSSProperties = { display: "grid", gap: "1.25rem", inlineSize: "100%" };
const row: CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" };

export const AccordionVariants = () => (
  <Accordion variant="outlined" indicator="plus" type="single">
    <AccordionItem title="هزینهٔ ارسال چقدر است؟" defaultOpen>خرید بالای یک میلیون تومان ارسال رایگان دارد.</AccordionItem>
    <AccordionItem title="تا کی می‌توانم کالا را پس بدهم؟">تا ۷ روز پس از تحویل.</AccordionItem>
    <AccordionItem title="پول کی برمی‌گردد؟">تا ۷۲ ساعت کاری به همان کارت.</AccordionItem>
  </Accordion>
);
export const SkeletonVariants = () => (
  <div style={{ ...stack, gridTemplateColumns: "repeat(auto-fit, minmax(9rem, 1fr))" }} aria-busy="true">
    {(["wave", "pulse", "none"] as const).map((a) => <Skeleton key={a} lines={3} animation={a} />)}
  </div>
);
export function PaginationVariants() {
  const [page, setPage] = useState(3);
  return <Pagination variant="simple" page={page} total={12} onChange={setPage} />;
}
export function StepperVariants() {
  const [step, setStep] = useState(2);
  return (
    <div style={{ ...stack, gap: "2rem" }}>
      <Stepper variant="bar" current={1} steps={[{ title: "سبد خرید" }, { title: "نشانی" }, { title: "پرداخت" }]} />
      <Stepper current={step} onStepClick={setStep} steps={[{ title: "حساب" }, { title: "مدارک", error: true, description: "عکس کارت ملی خوانا نیست" }, { title: "پرداخت" }, { title: "کد معرف", optional: true }]} />
    </div>
  );
}
export const TimelineVariants = () => (
  <div style={{ ...stack, gap: "2rem" }}>
    <Timeline variant="alternate" items={[
      { title: "سفارش ثبت شد", time: "شنبه ۱۰:۲۰", tone: "success" },
      { title: "از انبار بیرون رفت", time: "یکشنبه ۰۹:۰۰", tone: "success" },
      { title: "پیک در راه است", time: "امروز", tone: "brand" },
      { title: "تحویل", time: "فردا، ۱۰ تا ۱۴", pending: true },
    ]} />
    <Timeline variant="compact" items={[
      { title: "سارا فایل را بارگذاری کرد", time: "۱۰:۲۰", tone: "brand" },
      { title: "مهلت بازبینی نزدیک است", time: "۱۱:۰۵", tone: "warning" },
      { title: "بازبینی نهایی", pending: true },
    ]} />
  </div>
);
export function CardVariants() {
  const [on, setOn] = useState(true);
  return (
    <div style={{ ...stack, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 15rem), 1fr))" }}>
      <Card selected={on} interactive>
        <CardHeader><CardTitle><button type="button" className="k-card__link" aria-pressed={on} onClick={() => setOn(!on)} style={{ padding: 0, border: 0, background: "none", color: "inherit", font: "inherit", cursor: "pointer" }}>ارسال با پیک</button></CardTitle><CardDescription>امروز، ۱۰ تا ۱۴</CardDescription></CardHeader>
      </Card>
      <Card loading><CardHeader><CardTitle>گزارش فروش</CardTitle><CardDescription>در حال به‌روز شدن…</CardDescription></CardHeader></Card>
      <Card orientation="horizontal" style={{ gridColumn: "1 / -1" }}>
        <CardMedia src="/og.png" alt="" />
        <CardHeader><CardTitle>کاشی روی همهٔ صفحه‌ها</CardTitle><CardDescription>تصویر کنار متن می‌نشیند و در موبایل بالای آن می‌رود.</CardDescription></CardHeader>
        <CardBody>برای فهرست خبر، دوره و کالا.</CardBody>
      </Card>
    </div>
  );
}
const PATH = [{ label: "خانه", href: "#" }, { label: "کالاها", href: "#" }, { label: "کفش مردانه" }];
export const BreadcrumbVariants = () => <div style={stack}><Breadcrumb items={PATH} separator="dot" /><Breadcrumb items={PATH} variant="contained" label="مسیر در نوار" /></div>;
export const ProgressVariants = () => (
  <div style={stack}>
    <Progress label="بارگذاری ویدیو" value={62} showValue striped size="lg" />
    <Progress label="تکمیل پروفایل، ۳ از ۵" value={3} max={5} segments={5} />
    <div style={row}><Spinner size="lg" /><Spinner size="lg" variant="dots" /><Spinner size="lg" variant="star" /></div>
  </div>
);
export const StatVariants = () => (
  <div style={{ ...stack, gridTemplateColumns: "repeat(auto-fit, minmax(11rem, 1fr))", alignItems: "start" }}>
    <StatCard variant="tinted" label="فروش امروز" value="۱۲٬۴۸۰٬۰۰۰" unit="تومان" change={12} />
    <StatCard size="sm" label="سفارش‌ها" value="۳۴۸" change={-3} />
    <StatCard variant="plain" label="بازدید" value="۵٬۲۱۰" change={4.5} />
  </div>
);
export const BadgeVariants = () => <div style={row}><Badge tone="success" pulse>آنلاین</Badge><Badge tone="error" pulse>پخش زنده</Badge></div>;
const VIEWS = [{ value: "list", label: "فهرست", icon: <Icon name="list" /> }, { value: "search", label: "جستجو", icon: <Icon name="search" /> }, { value: "bell", label: "اعلان‌ها", icon: <Icon name="bell" /> }];
export const SegmentedVariants = () => (
  <div style={row}>
    <SegmentedControl aria-label="دوره" variant="brand" options={[{ value: "m", label: "ماهانه" }, { value: "y", label: "سالانه" }]} />
    <SegmentedControl aria-label="نما" variant="outline" options={VIEWS.map(({ value, label }) => ({ value, label }))} />
    <SegmentedControl aria-label="ابزار" iconOnly options={VIEWS} />
    <SegmentedControl aria-label="اندازه" size="lg" options={[{ value: "a", label: "روز" }, { value: "b", label: "هفته" }]} />
  </div>
);
const CATS = [{ value: "all", label: "همه", count: 48 }, { value: "new", label: "تازه", count: 12 }, { value: "sale", label: "تخفیف‌دار", count: 7 }];
export const ChipsVariants = () => <div style={stack}><ChipGroup aria-label="دسته" variant="solid" single defaultValue={["all"]} options={CATS} /><ChipGroup aria-label="دستهٔ فشرده" size="sm" defaultValue={["new"]} options={CATS} /></div>;
export const RatingVariants = () => <div style={row}><Rating icon="heart" clearable defaultValue={3} size="lg" label="علاقه" /><Rating icon="heart" readOnly value={3.5} label="میانگین علاقه" /></div>;
export const DividerVariants = () => <div style={{ inlineSize: "100%" }}><Divider variant="star" /><Divider variant="dashed" /><Divider label="گزینه‌های بیشتر" align="start" /></div>;
export function TabsVariants() {
  const [files, setFiles] = useState(["گزارش فروش", "نامهٔ همکاری", "یادداشت جلسه"]);
  const [on, setOn] = useState("گزارش فروش");
  const close = (f: string) => {
    const next = files.filter((x) => x !== f);
    setFiles(next);
    if (on === f) setOn(next[0] ?? "");
  };
  return (
    <Tabs value={on} onChange={setOn} variant="enclosed">
      <TabList aria-label="فایل‌های باز">{files.map((f, i) => <Tab key={f} value={f} count={i === 1 ? 3 : undefined} onClose={files.length > 1 ? () => close(f) : undefined}>{f}</Tab>)}</TabList>
      {files.map((f) => <TabPanel key={f} value={f}>محتوای {f}</TabPanel>)}
    </Tabs>
  );
}
export function SwitchVariants() {
  const [on, setOn] = useState(true);
  const [saving, setSaving] = useState(false);
  const save = () => { setSaving(true); setTimeout(() => { setOn((x) => !x); setSaving(false); }, 1200); };
  return (
    <div style={stack}>
      <Switch label="با تیک و ضربدر" icons defaultChecked size="lg" />
      <Switch label="ذخیره روی سرور" description="تا پاسخ سرور صبر می‌کند" checked={on} loading={saving} onChange={save} size="lg" />
      <Switch variant="card" labelPosition="start" label="ورود دومرحله‌ای" description="هر بار کد پیامکی می‌خواهد" defaultChecked />
    </div>
  );
}
export const CheckboxVariants = () => (
  <div style={{ ...stack, gap: "0.75rem", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))" }}>
    <Checkbox variant="card" label="بسته‌بندی هدیه" description="۵۰٬۰۰۰ تومان" defaultChecked />
    <Checkbox variant="card" label="بیمهٔ مرسوله" description="۲۰٬۰۰۰ تومان" />
  </div>
);
export const CountdownVariants = () => <div style={row}><Countdown seconds={45} warnAt={60} aria-label="مهلت پرداخت" /><Countdown seconds={45} warnAt={60} variant="blocks" aria-label="مهلت پرداخت، کادری" /></div>;

export const BadgeCountDemo = () => (
  <div style={row}>
    <Badge tone="error" variant="solid" size="sm" count={120} aria-label="۱۲۰ پیام خوانده‌نشده" />
    <Badge tone="brand" count={7}>پیام تازه</Badge>
    <Badge count={1284} max={999}>سفارش</Badge>
  </div>
);
export const AvatarFallbackDemo = () => (
  <div style={row}>
    <Avatar size="sm" />
    <Avatar size="lg" />
    <Avatar size="lg" brand status="online" />
    <Avatar size="lg" square name="" icon={<Icon name="building" />} aria-label="سازمان بی‌نام" />
  </div>
);
export const CardDisabledDemo = () => (
  <div style={{ ...stack, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 15rem), 1fr))" }}>
    <Card interactive>
      <CardHeader><CardTitle><a className="k-card__link" href="#card-disabled" style={{ color: "inherit", textDecoration: "none" }}>ارسال با پیک</a></CardTitle><CardDescription>امروز، ۱۰ تا ۱۴</CardDescription></CardHeader>
    </Card>
    <Card interactive disabled>
      <CardHeader><CardTitle><a className="k-card__link" href="#card-disabled" style={{ color: "inherit", textDecoration: "none" }}>تحویل حضوری</a></CardTitle><CardDescription>این شعبه امروز تعطیل است</CardDescription></CardHeader>
    </Card>
  </div>
);
export const PopoverModalDemo = () => (
  <div style={row}>
    <Popover modal title="تغییر نام پوشه" trigger={<Button>تغییر نام</Button>}>
      <div style={stack}>
        <span>تا این پنجره باز است، بقیهٔ صفحه در دسترس نیست.</span>
        <Checkbox label="زیرپوشه‌ها هم عوض شوند" />
      </div>
    </Popover>
    <Popover offset={20} placement="bottom-end" aria-label="راهنما" trigger={<Button variant="tertiary">با فاصلهٔ بیشتر</Button>}>
      این پنجره ۲۰ پیکسل از دکمه فاصله دارد.
    </Popover>
  </div>
);
export function SegmentedMultipleDemo() {
  const [days, setDays] = useState(["sat", "mon"]);
  return (
    <SegmentedControl
      multiple aria-label="روزهای کاری" value={days} onChange={setDays}
      options={[["sat", "شنبه"], ["sun", "یکشنبه"], ["mon", "دوشنبه"], ["tue", "سه‌شنبه"]].map(([value, label]) => ({ value, label }))}
    />
  );
}
const REGIONS: TreeNode[] = [
  { id: "north", label: "شمال", children: [{ id: "gilan", label: "گیلان" }, { id: "mazandaran", label: "مازندران" }, { id: "golestan", label: "گلستان" }] },
  { id: "south", label: "جنوب", children: [{ id: "bushehr", label: "بوشهر" }, { id: "hormozgan", label: "هرمزگان", disabled: true }] },
];
export function TreeCheckDemo() {
  const [checked, setChecked] = useState(["gilan", "bushehr"]);
  return (
    <div style={{ ...stack, inlineSize: "min(100%, 22rem)" }}>
      <TreeView checkable aria-label="استان‌های زیر پوشش" items={REGIONS} checked={checked} onCheckedChange={setChecked} defaultExpanded={["north"]} />
    </div>
  );
}
const loadFolder = (n: TreeNode) =>
  new Promise<TreeNode[]>((done) => setTimeout(() => done([{ id: `${n.id}-1`, label: `${n.label}، بخش اول`, isLeaf: true }, { id: `${n.id}-2`, label: `${n.label}، بخش دوم`, isLeaf: true }]), 700));
export const TreeLazyDemo = () => (
  <div style={{ ...stack, inlineSize: "min(100%, 22rem)" }}>
    <TreeView aria-label="بایگانی" items={[{ id: "y1404", label: "سال ۱۴۰۴" }, { id: "y1405", label: "سال ۱۴۰۵" }, { id: "help", label: "راهنما", isLeaf: true }]} loadChildren={loadFolder} />
  </div>
);
const pane: CSSProperties = { padding: "var(--k-space-4)", color: "var(--k-text-secondary)", fontSize: "var(--k-text-sm)", whiteSpace: "nowrap" };
export const SplitterCollapsibleDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <Splitter collapsible label="اندازهٔ فهرست پوشه‌ها" defaultSize={35} height="12rem">
      <div style={pane}>پوشه‌ها</div>
      <div style={pane}>نامه‌ها</div>
    </Splitter>
  </div>
);
