// نمونه‌هایی که JSX را به‌عنوان prop می‌دهند باید در فایل React باشند؛
// در MDX، JSX داخل prop به عنصر React تبدیل نمی‌شود.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Accordion, AccordionItem, Alert, Avatar, AvatarGroup, Badge, Breadcrumb, Card, CardBody, CardDescription, CardHeader, CardMedia, CardTitle, Checkbox, Divider, Switch, Textarea, DataTable, DropdownMenu, EmptyState, Kbd, MenuItem, MenuLabel, MenuSeparator, OtpInput, Pagination, Progress, Skeleton, Spinner, Stepper, Button, Calendar, CardNumberInput, DatePicker, Dialog, IbanInput, Input, MobileInput, NationalIdInput, PriceInput, Radio, RadioGroup, Tab, TabList, TabPanel, Tabs, Toaster, Tooltip, toast } from "@kashi-ui/react";
import { formatJalali, formatNumber, toISODate, toJalali } from "@kashi-ui/persian";
import { ArrowIcon, MailIcon, PlusIcon, SearchIcon, TrashIcon, UserIcon } from "./icons";
import { Combobox, CommandPalette, DateRangePicker, FileUpload, NumberInput, Popover, SideNav, Slider, StatCard, StatGrid, TagInput, Timeline, type CommandItem, type DateRange } from "@kashi-ui/react";
import { ChartIcon, CheckIcon, FilterIcon, HomeIcon, InboxIcon, SettingsIcon, UsersIcon, WalletIcon } from "./icons";
import { Banner, CopyButton, PlateInput, PostalCodeInput, Rating, SegmentedControl, TimeInput } from "@kashi-ui/react";
import { formatPlate, type Plate } from "@kashi-ui/persian";
import { ButtonGroup, ChipGroup, Countdown, LandlineInput, MonthPicker, PasswordStrength, TreeView, type JalaliMonth, type TreeNode } from "@kashi-ui/react";
import { JALALI_MONTHS } from "@kashi-ui/persian";
import { ActivityHeatmap, BarChart, BarList, ContextMenu, InlineEdit, LineChart, PieChart, ProportionBar, ProvinceSelect, Sparkline } from "@kashi-ui/react";
import { toISODate as isoDate } from "@kashi-ui/persian";
import { Carousel, ColorPicker, Meter, MultiSelect, Splitter, Tour } from "@kashi-ui/react";
import { AddressForm, CitySelect, IranMap } from "@kashi-ui/react";
import { AppointmentPicker, type AppointmentValue } from "@kashi-ui/react";
import { EMPTY_ADDRESS, formatAddress, type IranAddress } from "@kashi-ui/persian";
import { getIranHoliday } from "@kashi-ui/persian";
import { Icon as KashiIcon } from "./LiteIcon";
import type { IconName } from "@kashi-ui/icons";

export const ButtonIcons = () => (
  <>
    <Button variant="primary" iconStart={<PlusIcon />}>پروژهٔ جدید</Button>
    <Button iconEnd={<ArrowIcon />}>ادامه</Button>
    <Button iconOnly aria-label="جستجو"><SearchIcon /></Button>
    <Button variant="danger-secondary" iconOnly aria-label="حذف"><TrashIcon /></Button>
  </>
);

export const InputAddons = () => (
  <>
    <Input label="ایمیل" type="email" placeholder="you@example.com" addonStart={<MailIcon />} />
    <Input label="مبلغ" inputMode="numeric" placeholder="۰" addonEnd="تومان" />
    <Input aria-label="جستجو" placeholder="جستجو…" addonStart={<SearchIcon />} size="sm" />
  </>
);

export const AlertActions = () => (
  <Alert
    tone="info"
    title="به‌روزرسانی در دسترس است"
    actions={<><Button variant="link">به‌روزرسانی</Button><Button variant="link">بعداً</Button></>}
    onClose={() => {}}
  >
    نسخهٔ جدید بهبودهای امنیتی دارد.
  </Alert>
);

// ───── نمونه‌های تعاملی فارسی (در صفحه hydrate می‌شوند) ─────

const Out = ({ children }: { children: ReactNode }) => (
  <p className="demo-out" aria-live="polite">{children}</p>
);

export const BirthDateDemo = () => {
  const [d, setD] = useState<Date | null>(null);
  const thisYear = toJalali(new Date()).jy;
  return (
    <div className="demo-stack">
      <DatePicker label="تاریخ تولد" hint="مثلاً ۱۳۷۵/۰۶/۲۰" name="birth" max={new Date()} yearRange={[1300, thisYear]} onChange={setD} />
      <Out>{d ? `مقدار ارسالی فرم: ${toISODate(d)} (${formatJalali(d, { style: "full" })})` : "هنوز تاریخی انتخاب نشده."}</Out>
    </div>
  );
};

export const AppointmentDemo = () => (
  <DatePicker
    label="تاریخ نوبت"
    hint="جمعه‌ها و روزهای گذشته قابل‌انتخاب نیستند."
    min={new Date()}
    isDateDisabled={(d) => d.getDay() === 5}
  />
);

export const InlineCalendarDemo = () => {
  const [d, setD] = useState<Date | null>(new Date());
  return (
    <div className="demo-stack demo-stack--center">
      <Calendar value={d} onChange={setD} />
      <Out>{d ? formatJalali(d, { style: "full" }) : ""}</Out>
    </div>
  );
};

export const NationalIdDemo = () => {
  const [state, setState] = useState({ value: "", valid: false });
  return (
    <div className="demo-stack">
      <NationalIdInput label="کد ملی" hint="۱۰ رقم؛ ارقام فارسی و انگلیسی هر دو پذیرفته می‌شوند." name="nationalId" onValueChange={(value, valid) => setState({ value, valid })} />
      <Out>{state.value.length === 10 ? (state.valid ? "✓ کد ملی معتبر است." : "✗ رقم کنترل درست نیست.") : `${state.value.length} از ۱۰ رقم`}</Out>
    </div>
  );
};

export const CardNumberDemo = () => {
  const [state, setState] = useState<{ value: string; valid: boolean; bank: string | null }>({ value: "", valid: false, bank: null });
  return (
    <div className="demo-stack">
      <CardNumberInput label="شماره کارت" name="card" onValueChange={(value, valid, bank) => setState({ value, valid, bank })} />
      <Out>{state.value.length === 16 ? (state.valid ? `✓ شماره کارت معتبر است${state.bank ? ` (${state.bank})` : ""}.` : "✗ شماره کارت معتبر نیست.") : "با تایپ شش رقم اول، نام بانک نمایش داده می‌شود."}</Out>
    </div>
  );
};

export const IbanDemo = () => {
  const [s, set] = useState<{ value: string; valid: boolean; bank: string | null }>({ value: "", valid: false, bank: null });
  return (
    <div className="demo-stack">
      <IbanInput label="شماره شبا" name="iban" onValueChange={(value, valid, bank) => set({ value, valid, bank })} />
      <Out>{s.value.length === 26 ? (s.valid ? `✓ شبا معتبر است${s.bank ? ` (${s.bank})` : ""}.` : "✗ رقم‌های کنترل شبا درست نیست.") : "بعد از ۵ رقم اول، بانک تشخیص داده می‌شود."}</Out>
    </div>
  );
};

export const MobileDemo = () => {
  const [s, set] = useState<{ value: string; valid: boolean; op: string | null }>({ value: "", valid: false, op: null });
  return (
    <div className="demo-stack">
      <MobileInput label="شماره موبایل" name="mobile" onValueChange={(value, valid, op) => set({ value, valid, op })} />
      <Out>{s.valid ? `✓ مقدار ارسالی: ${s.value}${s.op ? ` (${s.op})` : ""}` : "+98 و 0098 هم پذیرفته می‌شود."}</Out>
    </div>
  );
};

export const PriceDemo = () => {
  const [v, setV] = useState<number | null>(1250000);
  return (
    <div className="demo-stack">
      <PriceInput label="مبلغ پرداخت" name="amount" defaultValue={1250000} max={500000000} onValueChange={setV} />
      <Out>{v === null ? "مبلغی وارد نشده." : `مقدار عددی: ${formatNumber(v, { digits: "latin" })}`}</Out>
    </div>
  );
};

// ───── کامپوننت‌های تعاملی

export const RadioCardsDemo = () => {
  const [plan, setPlan] = useState("pro");
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 28rem)" }}>
      <RadioGroup label="پلن اشتراک" variant="cards" value={plan} onChange={setPlan}>
        <Radio value="basic" label="پایه" description="۱ کاربر · ۹۰ هزار تومان در ماه" />
        <Radio value="pro" label="حرفه‌ای" description="تا ۲۰ کاربر · ۴۹۰ هزار تومان در ماه" />
        <Radio value="org" label="سازمانی" description="کاربر نامحدود · تماس بگیرید" />
      </RadioGroup>
      <Out>{`انتخاب: ${plan}`}</Out>
    </div>
  );
};

export const TabsDemo = ({ variant = "line" }: { variant?: "line" | "pill" | "segmented" }) => (
  <Tabs defaultValue="account" variant={variant} style={{ inlineSize: "min(100%, 30rem)" }}>
    <TabList aria-label="تنظیمات">
      <Tab value="account">حساب کاربری</Tab>
      <Tab value="security">امنیت</Tab>
      <Tab value="billing">پرداخت <Badge tone="brand" size="sm">۲</Badge></Tab>
      <Tab value="api" disabled>API</Tab>
    </TabList>
    <TabPanel value="account"><p className="demo-panel">نام، ایمیل و عکس پروفایل خود را ویرایش کنید.</p></TabPanel>
    <TabPanel value="security"><p className="demo-panel">رمز عبور و ورود دو مرحله‌ای را مدیریت کنید.</p></TabPanel>
    <TabPanel value="billing"><p className="demo-panel">۲ فاکتور پرداخت‌نشده دارید.</p></TabPanel>
    <TabPanel value="api"><p className="demo-panel">به‌زودی.</p></TabPanel>
  </Tabs>
);

export const DialogDemo = () => {
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState(false);
  const email = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button onClick={() => setOpen(true)}>دعوت هم‌تیمی</Button>
      <Button variant="danger" onClick={() => setDel(true)}>حذف پروژه</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        initialFocus={email}
        title="دعوت به تیم"
        description="ایمیل هم‌تیمی را وارد کنید تا دعوت‌نامه برایش ارسال شود."
        icon={<UserIcon />}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>انصراف</Button><Button variant="primary" onClick={() => { setOpen(false); toast.success("دعوت‌نامه ارسال شد"); }}>ارسال دعوت</Button></>}
      >
        <Input label="ایمیل" type="email" placeholder="name@company.com" ref={email} />
      </Dialog>
      <Dialog
        open={del}
        onOpenChange={setDel}
        role="alertdialog"
        tone="danger"
        size="sm"
        title="پروژه حذف شود؟"
        description="همهٔ فایل‌ها و تاریخچهٔ این پروژه برای همیشه حذف می‌شوند. این کار قابل بازگشت نیست."
        icon={<TrashIcon />}
        footer={<><Button variant="secondary" onClick={() => setDel(false)}>انصراف</Button><Button variant="danger" onClick={() => { setDel(false); toast.error("پروژه حذف شد"); }}>حذف</Button></>}
      />
      <Toaster />
    </>
  );
};

export const ToastDemo = () => (
  <>
    <Button onClick={() => toast.success("تغییرات ذخیره شد", { description: "نسخهٔ جدید برای همهٔ اعضا قابل‌مشاهده است." })}>موفقیت</Button>
    <Button onClick={() => toast.error("پرداخت ناموفق بود", { description: "موجودی کارت کافی نیست." })}>خطا</Button>
    <Button onClick={() => toast({ title: "پیام بایگانی شد", action: { label: "واگرد", onClick: () => toast.info("پیام برگردانده شد") } })}>با عمل</Button>
    <Button onClick={() => toast.warning("اتصال اینترنت ناپایدار است")}>هشدار</Button>
    <Toaster />
  </>
);

export const TooltipDemo = () => (
  <>
    <Tooltip content="جستجو در همهٔ پروژه‌ها">
      <Button iconOnly aria-label="جستجو"><SearchIcon /></Button>
    </Tooltip>
    <Tooltip content="ایجاد پروژهٔ جدید (Ctrl+N)">
      <Button variant="primary" iconStart={<PlusIcon />}>پروژهٔ جدید</Button>
    </Tooltip>
    <Tooltip content="ایمیل برای همه قابل‌مشاهده نیست" placement="bottom">
      <Button variant="tertiary" iconOnly aria-label="ایمیل"><MailIcon /></Button>
    </Tooltip>
  </>
);

// در MDX، فرزندان یک کامپوننت React جداگانه رندر می‌شوند و context به آن‌ها نمی‌رسد؛
// پس گروه‌ها (RadioGroup، AvatarGroup) باید کامل اینجا ساخته شوند.
export const RadioListDemo = () => (
  <RadioGroup label="روش ارسال" name="shipping" defaultValue="post">
    <Radio value="post" label="پست پیشتاز" description="۳ تا ۵ روز کاری" />
    <Radio value="courier" label="پیک" description="همان روز، فقط تهران" />
    <Radio value="pickup" label="تحویل حضوری" disabled />
  </RadioGroup>
);

export const RadioInlineDemo = () => (
  <RadioGroup label="اندازه" variant="inline" name="size" defaultValue="m">
    <Radio value="s" label="کوچک" />
    <Radio value="m" label="متوسط" />
    <Radio value="l" label="بزرگ" />
  </RadioGroup>
);

export const AvatarGroupDemo = () => (
  <AvatarGroup max={4} aria-label="اعضای تیم">
    <Avatar name="سپنتا پویا" src="/images/sepanta-pouya.jpg" />
    <Avatar name="عطیه عبائیان" brand />
    <Avatar name="سپنتا پویا" />
    <Avatar name="مریم کریمی" brand />
    <Avatar name="رضا نوری" />
    <Avatar name="نگار صادقی" />
  </AvatarGroup>
);

// ───── دستهٔ سوم کامپوننت‌ها

const Icon = ({ d }: { d: IconName }) => <KashiIcon name={d} />;
const I = {
  edit: "edit",
  copy: "copy",
  archive: "inbox",
  trash: "trash",
  dots: "more",
  folder: "folder",
  home: "home",
} as const;

export const MenuDemo = () => (
  <>
    <DropdownMenu trigger={<Button iconEnd={<Icon d="chevron-down" />}>گزینه‌ها</Button>}>
      <MenuLabel>پروژه</MenuLabel>
      <MenuItem icon={<Icon d={I.edit} />} shortcut="Ctrl+E" onSelect={() => toast("ویرایش")}>ویرایش</MenuItem>
      <MenuItem icon={<Icon d={I.copy} />} shortcut="Ctrl+D" onSelect={() => toast("کپی شد")}>کپی</MenuItem>
      <MenuItem icon={<Icon d={I.archive} />} disabled>بایگانی</MenuItem>
      <MenuSeparator />
      <MenuItem icon={<Icon d={I.trash} />} tone="danger" onSelect={() => toast.error("حذف شد")}>حذف</MenuItem>
    </DropdownMenu>
    <DropdownMenu align="end" label="عملیات ردیف" trigger={<Button variant="tertiary" iconOnly aria-label="عملیات بیشتر"><Icon d={I.dots} /></Button>}>
      <MenuItem onSelect={() => toast("مشاهده")}>مشاهده</MenuItem>
      <MenuItem onSelect={() => toast("اشتراک‌گذاری")}>اشتراک‌گذاری</MenuItem>
    </DropdownMenu>
    <Toaster />
  </>
);

type Tx = { id: string; customer: string; date: string; status: "paid" | "pending" | "failed"; amount: number };
const TX: Tx[] = [
  { id: "1", customer: "عطیه عبائیان", date: "۱۴۰۵/۰۸/۰۴", status: "paid", amount: 1250000 },
  { id: "2", customer: "سپنتا پویا", date: "۱۴۰۵/۰۸/۰۳", status: "pending", amount: 480000 },
  { id: "3", customer: "مریم کریمی", date: "۱۴۰۵/۰۸/۰۳", status: "paid", amount: 3900000 },
  { id: "4", customer: "رضا نوری", date: "۱۴۰۵/۰۸/۰۱", status: "failed", amount: 75000 },
  { id: "5", customer: "نگار صادقی", date: "۱۴۰۵/۰۷/۲۹", status: "paid", amount: 620000 },
];
const STATUS = { paid: ["success", "پرداخت‌شده"], pending: ["warning", "در انتظار"], failed: ["error", "ناموفق"] } as const;

export const TableDemo = () => {
  const [sel, setSel] = useState<string[]>([]);
  return (
    <div className="demo-stack" style={{ inlineSize: "100%" }}>
      <DataTable<Tx>
        caption="تراکنش‌های اخیر"
        description="آخرین پرداخت‌های مشتریان در این ماه"
        rows={TX}
        getRowId={(r) => r.id}
        selectable
        selected={sel}
        onSelectedChange={setSel}
        defaultSort={{ key: "amount", direction: "descending" }}
        labels={{ selectRow: (r) => `انتخاب تراکنش ${r.customer}` }}
        columns={[
          { key: "customer", header: "مشتری", sortable: true, render: (r) => <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}><Avatar name={r.customer} size="sm" />{r.customer}</span> },
          { key: "date", header: "تاریخ" },
          { key: "status", header: "وضعیت", render: (r) => <Badge tone={STATUS[r.status][0]} dot size="sm">{STATUS[r.status][1]}</Badge> },
          { key: "amount", header: "مبلغ (تومان)", sortable: true, numeric: true, render: (r) => formatNumber(r.amount) },
        ]}
      />
      <Out>{sel.length ? `${formatNumber(sel.length)} ردیف انتخاب شده` : "هیچ ردیفی انتخاب نشده"}</Out>
    </div>
  );
};

export const PaginationDemo = () => {
  const [page, setPage] = useState(4);
  return (
    <div style={{ inlineSize: "100%" }}>
      <Pagination page={page} total={12} onChange={setPage} summary={`صفحهٔ ${formatNumber(page)} از ${formatNumber(12)}`} />
    </div>
  );
};

export const OtpDemo = () => {
  const [state, setState] = useState<"idle" | "ok" | "bad">("idle");
  return (
    <div className="demo-stack demo-stack--center">
      <OtpInput
        label="کد ارسال‌شده به ۰۹۱۲ ••• ۶۷۸۹"
        hint="کد آزمایشی: ۱۲۳۴۵۶"
        error={state === "bad" ? "کد وارد شده درست نیست." : undefined}
        groupAfter={3}
        onChange={() => setState("idle")}
        onComplete={(c) => setState(c === "123456" ? "ok" : "bad")}
      />
      <Out>{state === "ok" ? "✓ ورود موفق" : "کد را تایپ یا بچسبانید؛ در گوشی، کد پیامکی خودکار پیشنهاد می‌شود."}</Out>
    </div>
  );
};

export const ProgressDemo = () => {
  const [v, setV] = useState(35);
  return (
    <div className="demo-stack">
      <Progress value={v} label="آپلود گزارش.pdf" showValue />
      <Progress value={100} tone="success" label="پشتیبان‌گیری" showValue size="sm" />
      <Progress aria-label="در حال پردازش" size="sm" />
      <div className="demo-row" style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <Button size="sm" onClick={() => setV((x) => Math.max(0, x - 15))}>کمتر</Button>
        <Button size="sm" onClick={() => setV((x) => Math.min(100, x + 15))}>بیشتر</Button>
        <Spinner size="sm" />
      </div>
    </div>
  );
};

export const AccordionDemo = () => (
  <Accordion type="single" style={{ inlineSize: "min(100%, 34rem)" }}>
    <AccordionItem title="کاشی رایگان است؟" defaultOpen>بله. کاشی متن‌باز و با مجوز MIT است و برای پروژه‌های تجاری هم رایگان است.</AccordionItem>
    <AccordionItem title="با Next.js کار می‌کند؟">بله؛ کامپوننت‌ها در رندر سمت سرور هم بدون هشدار کار می‌کنند.</AccordionItem>
    <AccordionItem title="می‌توانم فونت خودم را استفاده کنم؟">بله، هر فونت رایگان یا خریداری‌شده؛ راهنمای فونت و تایپوگرافی را ببینید.</AccordionItem>
  </Accordion>
);

export const EmptyDemo = () => (
  <EmptyState
    icon={<Icon d={I.folder} />}
    title="هنوز پروژه‌ای ندارید"
    description="اولین پروژه را بسازید یا از یکی از قالب‌های آماده شروع کنید."
    actions={<><Button variant="secondary">مشاهدهٔ قالب‌ها</Button><Button variant="primary" iconStart={<PlusIcon />}>پروژهٔ جدید</Button></>}
  />
);

export const BreadcrumbDemo = ({ variant = "default" }: { variant?: "default" | "long" | "slash" }) => {
  const home = { label: "خانه", href: "#", icon: <Icon d={I.home} />, hideLabel: true };
  if (variant === "long")
    return <Breadcrumb maxItems={3} items={[home, { label: "پروژه‌ها", href: "#" }, { label: "فروشگاه آنلاین", href: "#" }, { label: "تنظیمات", href: "#" }, { label: "امنیت و ورود دو مرحله‌ای" }]} />;
  if (variant === "slash")
    return <Breadcrumb separator="slash" items={[{ label: "داشبورد", href: "#" }, { label: "گزارش‌ها", href: "#" }, { label: "فروش آبان" }]} />;
  return <Breadcrumb items={[home, { label: "تنظیمات", href: "#" }, { label: "امنیت" }]} />;
};

export const KbdDemo = () => (
  <p style={{ margin: 0, color: "var(--k-text-secondary)" }}>برای جستجو <Kbd keys={["Ctrl", "K"]} /> و برای بستن <Kbd>Esc</Kbd> را بزنید.</p>
);

export const SkeletonDemo = () => (
  <div role="status" aria-busy="true" aria-label="در حال بارگذاری" className="k-card" style={{ inlineSize: "min(100%, 24rem)", padding: "1.5rem", display: "grid", gap: "1rem" }}>
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Skeleton circle width={40} />
      <div style={{ flex: 1 }}><Skeleton lines={2} /></div>
    </div>
    <Skeleton height={120} />
    <Skeleton lines={3} />
  </div>
);

// ───── قابلیت‌های شخصی‌سازی (نسخهٔ ۰.۸)

export const ButtonExtrasDemo = () => (
  <>
    <Button variant="primary" shape="pill">کاملاً گرد</Button>
    <Button shape="square">گوشهٔ کم</Button>
    <Button size="xs">خیلی کوچک</Button>
    <Button href="#" variant="link">دکمهٔ لینکی</Button>
    <Button href="#" variant="secondary" iconEnd={<ArrowIcon />}>لینک با ظاهر دکمه</Button>
  </>
);

export const InputExtrasDemo = () => (
  <div className="demo-stack">
    <Input label="رمز عبور" type="password" defaultValue="kashi-1405" labelEnd={<a href="#">فراموشی رمز؟</a>} />
    <Input aria-label="جستجو" placeholder="جستجو در پروژه‌ها…" addonStart={<SearchIcon />} clearable defaultValue="فروشگاه" />
    <Input label="نام کاربری" defaultValue="atiyeh" loading dir="ltr" hint="در حال بررسی در دسترس بودن…" />
    <Input label="نام شرکت" optional placeholder="مثلاً کاشی" />
    <Textarea label="دربارهٔ شما" autoResize showCount maxLength={280} placeholder="بنویسید؛ فیلد با متن بزرگ می‌شود…" />
  </div>
);

export const BadgeExtrasDemo = () => {
  const [tags, setTags] = useState(["تهران", "اصفهان", "شیراز", "تبریز"]);
  return (
    <div className="demo-stack" style={{ inlineSize: "auto" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Badge tone="success" variant="solid">پرداخت‌شده</Badge>
        <Badge tone="error" variant="solid">ناموفق</Badge>
        <Badge tone="brand" variant="outline">بتا</Badge>
        <Badge variant="outline" icon={<UserIcon />}>۱۲ عضو</Badge>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} aria-label="فیلترهای فعال" role="group">
        {tags.map((t) => <Badge key={t} tone="brand" onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Badge>)}
        {tags.length === 0 && <Button size="xs" onClick={() => setTags(["تهران", "اصفهان", "شیراز", "تبریز"])}>بازگرداندن فیلترها</Button>}
      </div>
    </div>
  );
};

export const AvatarAutoDemo = () => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
    {["عطیه عبائیان", "سپنتا پویا", "مریم کریمی", "رضا نوری", "نگار صادقی", "امیر حسینی", "زهرا موسوی"].map((n) => <Avatar key={n} name={n} color="auto" size="lg" />)}
  </div>
);

export const CardExtrasDemo = () => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(15rem, 1fr))", gap: 16, inlineSize: "100%" }}>
    <Card variant="elevated" padding="sm">
      <CardMedia src="/images/sepanta-pouya.jpg" alt="" ratio="16 / 9" />
      <CardHeader actions={<DropdownMenu align="end" trigger={<Button variant="tertiary" size="sm" iconOnly aria-label="گزینه‌های کارت"><Icon d={I.dots} /></Button>}><MenuItem>ویرایش</MenuItem><MenuItem tone="danger">حذف</MenuItem></DropdownMenu>}>
        <CardTitle>سبک برجسته</CardTitle>
        <CardDescription>با تصویر و منوی سربرگ</CardDescription>
      </CardHeader>
    </Card>
    <Card variant="filled">
      <CardHeader><CardTitle>سبک پرشده</CardTitle><CardDescription>بدون سایه، برای بخش‌های تودرتو</CardDescription></CardHeader>
      <CardBody>مناسب داخل صفحه‌هایی که خودشان کارت دارند.</CardBody>
    </Card>
  </div>
);

export const AlertExtrasDemo = () => (
  <div className="demo-stack" style={{ inlineSize: "100%" }}>
    <Alert tone="brand" layout="banner" title="نسخهٔ ۰.۸ منتشر شد" actions={<Button variant="link" size="sm">تغییرات</Button>} onClose={() => {}}>همهٔ کامپوننت‌ها قابل‌شخصی‌سازی‌تر شدند.</Alert>
    <Alert tone="warning" size="sm" title="این ایمیل قبلاً ثبت شده است." />
  </div>
);

export const TabsVerticalDemo = () => (
  <Tabs defaultValue="profile" orientation="vertical" style={{ inlineSize: "100%" }}>
    <TabList aria-label="تنظیمات حساب">
      <Tab value="profile">پروفایل</Tab>
      <Tab value="security">امنیت</Tab>
      <Tab value="notifications">اعلان‌ها</Tab>
      <Tab value="billing">صورت‌حساب</Tab>
    </TabList>
    <TabPanel value="profile"><p className="demo-panel">نام، عکس و اطلاعات تماس.</p></TabPanel>
    <TabPanel value="security"><p className="demo-panel">رمز عبور و ورود دو مرحله‌ای.</p></TabPanel>
    <TabPanel value="notifications"><p className="demo-panel">ایمیل، پیامک و اعلان‌های درون‌برنامه.</p></TabPanel>
    <TabPanel value="billing"><p className="demo-panel">روش پرداخت و فاکتورها.</p></TabPanel>
  </Tabs>
);

export const DrawerDemo = () => {
  const [side, setSide] = useState<null | "end" | "start" | "bottom">(null);
  return (
    <>
      <Button onClick={() => setSide("end")}>کشوی فیلترها</Button>
      <Button onClick={() => setSide("start")}>کشوی سمت دیگر</Button>
      <Button onClick={() => setSide("bottom")}>برگهٔ پایین</Button>
      <Dialog
        open={side !== null}
        onOpenChange={(o) => !o && setSide(null)}
        placement={side ?? "end"}
        title="فیلترها"
        description="نتایج را محدود کنید."
        footer={<><Button variant="secondary" onClick={() => setSide(null)}>پاک کردن</Button><Button variant="primary" onClick={() => setSide(null)}>اعمال فیلترها</Button></>}
      >
        <div className="demo-stack" style={{ inlineSize: "100%" }}>
          <RadioGroup label="وضعیت" name="drawer-status" defaultValue="all">
            <Radio value="all" label="همه" /><Radio value="paid" label="پرداخت‌شده" /><Radio value="failed" label="ناموفق" />
          </RadioGroup>
          <Checkbox label="فقط مشتریان جدید" />
        </div>
      </Dialog>
    </>
  );
};

export const ToastExtrasDemo = () => {
  const [place, setPlace] = useState<"bottom-end" | "top-center" | "bottom-start">("bottom-end");
  const save = () => new Promise<number>((res, rej) => setTimeout(() => (Math.random() > 0.25 ? res(3) : rej(new Error("اتصال قطع شد"))), 1500));
  return (
    <>
      <Button variant="primary" onClick={() => toast.promise(save(), { loading: "در حال ذخیره…", success: (n) => `${formatNumber(n)} فایل ذخیره شد`, error: (e) => `ذخیره نشد: ${(e as Error).message}` })}>ذخیره (با promise)</Button>
      <Button onClick={() => setPlace(place === "bottom-end" ? "top-center" : place === "top-center" ? "bottom-start" : "bottom-end")}>جایگاه: {place}</Button>
      <Button onClick={() => toast.success("ذخیره شد")}>اعلان ساده</Button>
      <Toaster placement={place} max={3} />
    </>
  );
};

export const TooltipSidesDemo = () => (
  <>
    {(["top", "bottom", "start", "end"] as const).map((p) => (
      <Tooltip key={p} content={`راهنما در «${p}»`} placement={p}>
        <Button size="sm">{p}</Button>
      </Tooltip>
    ))}
  </>
);

/** آکاردئون کنترل‌شده با آیکون، توضیح و بخش غیرفعال */
export const AccordionMoreDemo = () => {
  const [open, setOpen] = useState<string[]>(["ship"]);
  const all = ["ship", "return"];
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 26rem)" }}>
      <div style={{ display: "flex", gap: 8 }}>
        <Button size="sm" onClick={() => setOpen(all)}>باز کردن همه</Button>
        <Button size="sm" variant="tertiary" onClick={() => setOpen([])}>بستن همه</Button>
      </div>
      <Accordion size="sm" value={open} onValueChange={setOpen}>
        <AccordionItem value="ship" icon={<InboxIcon />} title="ارسال" description="۱ تا ۴ روز کاری">تهران یک روز کاری، شهرستان دو تا چهار روز.</AccordionItem>
        <AccordionItem value="return" icon={<WalletIcon />} title="بازگشت کالا" description="تا ۷ روز پس از تحویل">از صفحهٔ سفارش‌ها درخواست بدهید؛ هزینهٔ ارسال برگشت با ماست.</AccordionItem>
        <AccordionItem value="pay" icon={<SettingsIcon />} title="پرداخت در محل" description="به‌زودی" disabled>هنوز فعال نیست.</AccordionItem>
      </Accordion>
    </div>
  );
};

/** راهنمای غنی، میان‌بر، کنترل‌شده و غیرفعال */
export const TooltipMoreDemo = () => {
  const [pinned, setPinned] = useState(false);
  const [off, setOff] = useState(false);
  return (
    <div className="demo-stack" style={{ alignItems: "center" }}>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <Tooltip content="ذخیرهٔ پیش‌نویس" shortcut="Ctrl+S" disabled={off}>
          <Button>ذخیره</Button>
        </Tooltip>
        <Tooltip title="سطل زباله" content="فایل‌های حذف‌شده تا ۳۰ روز این‌جا می‌مانند و بعد برای همیشه پاک می‌شوند." open={pinned || undefined} disabled={off}>
          <Button variant="tertiary" iconOnly aria-label="سطل زباله"><TrashIcon /></Button>
        </Tooltip>
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
        <Switch label="باز نگه داشتن (open)" checked={pinned} onChange={(e) => setPinned(e.currentTarget.checked)} />
        <Switch label="غیرفعال (disabled)" checked={off} onChange={(e) => setOff(e.currentTarget.checked)} />
      </div>
    </div>
  );
};

export const TableExtrasDemo = () => {
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  return (
    <div className="demo-stack" style={{ inlineSize: "100%" }}>
      <div style={{ display: "flex", gap: 8 }}>
        <Button size="sm" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>بارگذاری دوباره</Button>
      </div>
      <DataTable<Tx>
        caption="سفارش‌ها"
        hideCaption
        rows={TX}
        getRowId={(r) => r.id}
        striped
        stickyHeader
        maxHeight="16rem"
        loading={loading ? 4 : false}
        onRowClick={(r) => toast(`سفارش ${r.customer}`)}
        columns={[
          { key: "customer", header: "مشتری", sortable: true },
          { key: "date", header: "تاریخ", hideBelow: "sm" },
          { key: "status", header: "وضعیت", align: "center", render: (r) => <Badge tone={STATUS[r.status][0]} size="sm">{STATUS[r.status][1]}</Badge> },
          { key: "amount", header: "مبلغ", numeric: true, sortable: true, render: (r) => formatNumber(r.amount) },
        ]}
        footer={<Pagination page={page} total={8} onChange={setPage} />}
      />
      <Toaster />
    </div>
  );
};

export const ProgressRingDemo = () => (
  <>
    <Progress variant="circular" value={72} showValue aria-label="پیشرفت پروژه" />
    <Progress variant="circular" value={100} tone="success" showValue size="lg" aria-label="پشتیبان‌گیری" />
    <Progress variant="circular" size="sm" aria-label="در حال پردازش" />
  </>
);

export const MenuCheckDemo = () => {
  const [cols, setCols] = useState({ date: true, status: true, amount: false });
  const toggle = (k: keyof typeof cols) => setCols({ ...cols, [k]: !cols[k] });
  return (
    <DropdownMenu trigger={<Button iconEnd={<Icon d="chevron-down" />}>ستون‌ها</Button>}>
      <MenuLabel>نمایش ستون</MenuLabel>
      <MenuItem checked={cols.date} onSelect={() => toggle("date")}>تاریخ</MenuItem>
      <MenuItem checked={cols.status} onSelect={() => toggle("status")}>وضعیت</MenuItem>
      <MenuItem checked={cols.amount} onSelect={() => toggle("amount")}>مبلغ</MenuItem>
    </DropdownMenu>
  );
};

export const SettingsListDemo = () => (
  <Card style={{ inlineSize: "min(100%, 30rem)" }}>
    <CardBody className="demo-stack" style={{ inlineSize: "100%" }}>
      <Switch labelPosition="start" label="اعلان‌های ایمیلی" description="خلاصهٔ هفتگی فعالیت‌ها" defaultChecked />
      <Divider />
      <Switch labelPosition="start" label="ورود دو مرحله‌ای" description="کد پیامکی هنگام ورود" />
      <Divider />
      <Checkbox labelPosition="start" label="نمایش در فهرست اعضا" defaultChecked />
    </CardBody>
  </Card>
);

// ───── نسخهٔ ۰٫۹ ─────

const provinces = ["تهران", "اصفهان", "فارس", "خراسان رضوی", "آذربایجان شرقی", "گیلان", "مازندران", "خوزستان", "کرمان", "یزد", "همدان", "کردستان"];

export const ComboboxDemo = () => {
  const [v, setV] = useState<string | null>(null);
  return (
    <div className="demo-stack">
      <Combobox
        label="استان"
        placeholder="جستجو کنید…"
        hint="«علي» و «علی» یکی حساب می‌شوند." // eslint-disable-line kashi/no-arabic-chars -- «ي» عربی عمداً: نمونهٔ یکسان‌سازی جستجو
        options={provinces.map((p) => ({ value: p, label: p }))}
        value={v}
        onChange={setV}
      />
      <Out>{v ? `انتخاب: ${v}` : "هنوز انتخابی نشده."}</Out>
    </div>
  );
};

export const ComboboxRichDemo = () => (
  <Combobox
    label="مسئول"
    placeholder="نام همکار"
    options={[
      { value: "sara", label: "عطیه عبائیان", description: "طراح محصول", group: "طراحی", icon: <Avatar name="عطیه عبائیان" size="xs" /> },
      { value: "reza", label: "رضا کریمی", description: "طراح رابط", group: "طراحی", icon: <Avatar name="رضا کریمی" size="xs" /> },
      { value: "ali", label: "سپنتا پویا", description: "برنامه‌نویس فرانت‌اند", group: "فنی", icon: <Avatar name="سپنتا پویا" size="xs" />, keywords: ["sepanta"] },
      { value: "mina", label: "مینا احمدی", description: "مرخصی", group: "فنی", icon: <Avatar name="مینا احمدی" size="xs" />, disabled: true },
    ]}
  />
);

export const CommandDemo = () => {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("");
  const run = (label: string) => () => setLast(label);
  const items: CommandItem[] = [
    { id: "home", label: "داشبورد", group: "صفحه‌ها", icon: <HomeIcon />, shortcut: "G D", onSelect: run("داشبورد") },
    { id: "users", label: "کاربران", group: "صفحه‌ها", icon: <UsersIcon />, keywords: ["users"], onSelect: run("کاربران") },
    { id: "reports", label: "گزارش‌ها", group: "صفحه‌ها", icon: <ChartIcon />, onSelect: run("گزارش‌ها") },
    { id: "new", label: "پروژهٔ جدید", group: "عملیات", icon: <PlusIcon />, shortcut: "N", onSelect: run("پروژهٔ جدید") },
    { id: "invite", label: "دعوت همکار", group: "عملیات", icon: <MailIcon />, description: "ارسال لینک دعوت با ایمیل", onSelect: run("دعوت همکار") },
    { id: "settings", label: "تنظیمات", group: "عملیات", icon: <SettingsIcon />, shortcut: "Ctrl+,", onSelect: run("تنظیمات") },
  ];
  return (
    <div className="demo-stack">
      <Button iconStart={<SearchIcon />} onClick={() => setOpen(true)}>جستجوی دستور <Kbd keys={["Ctrl", "K"]} /></Button>
      <CommandPalette open={open} onOpenChange={setOpen} items={items} />
      <Out>{last ? `اجرا شد: ${last}` : "Ctrl+K یا ⌘K را بزنید."}</Out>
    </div>
  );
};

export const TagInputDemo = () => {
  const [tags, setTags] = useState(["طراحی", "React"]);
  return (
    <div className="demo-stack">
      <TagInput label="مهارت‌ها" hint="با Enter یا ویرگول جدا کنید؛ حداکثر ۵ مورد." value={tags} onChange={setTags} max={5} placeholder="افزودن مهارت" />
      <Out>{`${tags.length.toLocaleString("fa")} مورد: ${tags.join("، ")}`}</Out>
    </div>
  );
};

export const TagInputEmailDemo = () => (
  <TagInput
    label="گیرندگان"
    placeholder="ایمیل را بنویسید"
    tone="neutral"
    validate={(t) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t) ? undefined : "این ایمیل معتبر نیست.")}
  />
);

// بارگذاری ساختگی: پیشرفت تصادفی، و خطا برای فایل‌هایی که نامشان «خطا» دارد
const fakeUpload = (file: File, onProgress: (p: number) => void) =>
  new Promise<void>((resolve, reject) => {
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(100, p + 8 + Math.random() * 20);
      onProgress(p);
      if (p >= 100) {
        clearInterval(t);
        file.name.includes("خطا") ? reject(new Error("اتصال قطع شد.")) : resolve();
      }
    }, 250);
  });

export const FileUploadDemo = () => (
  <FileUpload hint="PNG، JPG یا PDF؛ هر فایل تا ۵ مگابایت" accept="image/png,image/jpeg,application/pdf" maxSize={5 * 1024 * 1024} maxFiles={4} uploader={fakeUpload} />
);

export const SliderDemo = () => {
  const [v, setV] = useState(60);
  const [price, setPrice] = useState<[number, number]>([2_000_000, 8_000_000]);
  return (
    <div className="demo-stack">
      <Slider label="روشنایی" value={v} onChange={setV} format={(n) => `${n.toLocaleString("fa")}٪`} />
      <Slider label="قیمت" min={0} max={10_000_000} step={500_000} value={price} onChange={setPrice} format={(n) => `${formatNumber(n)} تومان`} marks={[0, 5_000_000, 10_000_000]} />
    </div>
  );
};

export const NumberInputDemo = () => {
  const [n, setN] = useState<number | null>(2);
  return (
    <div className="demo-stack">
      <NumberInput label="تعداد مسافر" min={1} max={9} value={n} onChange={setN} unit="نفر" hint="۱ تا ۹ نفر" />
      <NumberInput label="بودجه" min={0} step={100_000} defaultValue={1_500_000} thousands unit="تومان" />
    </div>
  );
};

export const PopoverDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="demo-row">
      <Popover open={open} onOpenChange={setOpen} title="فیلتر سفارش‌ها" trigger={<Button iconStart={<FilterIcon />}>فیلتر</Button>}>
        <div className="demo-stack">
          <Checkbox label="پرداخت‌شده" defaultChecked />
          <Checkbox label="در انتظار ارسال" />
          <Checkbox label="لغوشده" />
          <div className="demo-row">
            <Button size="sm" variant="primary" onClick={() => setOpen(false)}>اعمال</Button>
            <Button size="sm" onClick={() => setOpen(false)}>انصراف</Button>
          </div>
        </div>
      </Popover>
      <Popover placement="bottom-end" aria-label="دربارهٔ کارمزد" trigger={<Button variant="tertiary">کارمزد چطور محاسبه می‌شود؟</Button>}>
        کارمزد هر تراکنش ۱٪ مبلغ است و حداکثر ۴۰ هزار تومان.
      </Popover>
    </div>
  );
};

export const DateRangeDemo = () => {
  const [r, setR] = useState<DateRange>({ start: null, end: null });
  return (
    <div className="demo-stack">
      <DateRangePicker label="بازهٔ گزارش" name="period" value={r} onChange={setR} max={new Date()} />
      <Out>{r.start && r.end ? `مقدار ارسالی فرم: period_start=${toISODate(r.start)}، period_end=${toISODate(r.end)}` : "هنوز بازه‌ای انتخاب نشده."}</Out>
    </div>
  );
};

const Spark = ({ points, tone = "brand" }: { points: number[]; tone?: "brand" | "error" }) => {
  const max = Math.max(...points), min = Math.min(...points);
  const d = points.map((p, i) => `${(i / (points.length - 1)) * 100},${28 - ((p - min) / (max - min || 1)) * 24}`).join(" ");
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" style={{ inlineSize: "100%", blockSize: 36, color: `var(--k-text-${tone === "brand" ? "brand" : "error"})` }}>
      <polyline points={d} fill="none" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

export const StatDemo = () => (
  <StatGrid>
    <StatCard label="فروش این ماه" value={formatNumber(184_500_000)} unit="تومان" icon={<WalletIcon />} change={12.4} caption="نسبت به ماه قبل">
      <Spark points={[4, 6, 5, 8, 7, 9, 12]} />
    </StatCard>
    <StatCard label="کاربران فعال" value={formatNumber(3_820)} unit="نفر" icon={<UsersIcon />} change={-2} caption="نسبت به هفتهٔ قبل">
      <Spark points={[9, 8, 9, 7, 8, 7, 6]} tone="error" />
    </StatCard>
    <StatCard label="نرخ خطا" value="۰٫۸٪" icon={<ChartIcon />} change={-35} invertTrend caption="کاهش خطا خوب است" />
  </StatGrid>
);

const ago = (m: number) => new Date(Date.now() - m * 60_000);

export const TimelineDemo = () => (
  <Timeline
    items={[
      { title: <><strong>عطیه عبائیان</strong> سفارش را تأیید کرد</>, time: ago(4), tone: "success", icon: <CheckIcon /> },
      { title: <><strong>رضا کریمی</strong> نظر گذاشت</>, time: ago(52), icon: <Avatar name="رضا کریمی" size="sm" />, content: "بسته‌بندی را دوبل کنید؛ کالا شکستنی است." },
      { title: <>فاکتور <strong>#۱۲۸۴</strong> صادر شد</>, time: ago(60 * 26), tone: "brand", icon: <InboxIcon /> },
      { title: "سفارش ثبت شد", time: ago(60 * 30) },
    ]}
  />
);

export const SideNavDemo = () => {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="demo-stack" style={{ alignItems: "flex-start" }}>
      <Switch label="جمع کردن منو" checked={collapsed} onChange={(e) => setCollapsed(e.currentTarget.checked)} />
      <div style={{ blockSize: 460, display: "flex", border: "1px solid var(--k-border-secondary)", borderRadius: "var(--k-radius-xl)", overflow: "hidden" }}>
        <SideNav
          collapsed={collapsed}
          header={<strong>{collapsed ? "ک" : "پنل کاشی"}</strong>}
          sections={[
            { items: [
              { label: "داشبورد", href: "#", icon: <HomeIcon />, current: true },
              { label: "صندوق ورودی", href: "#", icon: <InboxIcon />, badge: <Badge size="sm" tone="brand">۱۲</Badge> },
              { label: "گزارش‌ها", icon: <ChartIcon />, items: [{ label: "فروش", href: "#" }, { label: "کاربران", href: "#" }] },
            ] },
            { label: "مدیریت", items: [
              { label: "تیم", href: "#", icon: <UsersIcon /> },
              { label: "تنظیمات", href: "#", icon: <SettingsIcon /> },
            ] },
          ]}
          footer={<Avatar name="سپنتا پویا" size="sm" />}
        />
      </div>
    </div>
  );
};

// ───── نسخهٔ ۰٫۱۰ ─────

const ListIcon = () => <KashiIcon name="list" />;
const GridIcon = () => <KashiIcon name="grid" />;

export const SegmentedDemo = () => {
  const [view, setView] = useState("list");
  const [range, setRange] = useState("30");
  return (
    <div className="demo-stack" style={{ justifyItems: "start" }}>
      <SegmentedControl aria-label="نمایش" value={view} onChange={setView} options={[
        { value: "list", label: "فهرست", icon: <ListIcon /> },
        { value: "grid", label: "کارت", icon: <GridIcon /> },
      ]} />
      <SegmentedControl aria-label="بازهٔ زمانی" size="sm" value={range} onChange={setRange} options={[
        { value: "1", label: "امروز" }, { value: "7", label: "۷ روز" }, { value: "30", label: "۳۰ روز" }, { value: "365", label: "یک سال" },
      ]} />
      <Out>{`نمایش: ${view === "list" ? "فهرست" : "کارت"} — بازه: ${toFaDigits(range)} روز`}</Out>
    </div>
  );
};

export const CopyDemo = () => (
  <div className="demo-row">
    <Input aria-label="کلید API" readOnly value="sk_live_4f9a…b21c" fieldClassName="demo-grow" />
    <CopyButton value="sk_live_4f9a2c7e0b21c" />
    <CopyButton value="IR820540102680020817909002" iconOnly labels={{ copy: "کپی شماره شبا" }} />
  </div>
);

export const BannerDemo = () => {
  const [open, setOpen] = useState(true);
  return (
    <div className="demo-stack" style={{ inlineSize: "100%" }}>
      {open ? (
        <Banner tone="brand" icon={<InfoIcon />} onClose={() => setOpen(false)} actions={<Button size="sm" variant="primary">مشاهدهٔ تغییرات</Button>}>
          <strong>نسخهٔ ۰٫۱۰ منتشر شد.</strong> هفت کامپوننت تازه، از جمله پلاک خودرو و کد پستی.
        </Banner>
      ) : (
        <Button size="sm" onClick={() => setOpen(true)}>نمایش دوبارهٔ اطلاعیه</Button>
      )}
      <Banner tone="warning" icon={<WarnIcon />} actions={<Button size="sm">تمدید اشتراک</Button>}>
        <strong>اشتراک شما ۳ روز دیگر تمام می‌شود.</strong> برای جلوگیری از قطع سرویس آن را تمدید کنید.
      </Banner>
    </div>
  );
};
const InfoIcon = () => <KashiIcon name="info" />;
const WarnIcon = () => <KashiIcon name="warning" />;

export const RatingDemo = () => {
  const [v, setV] = useState(0);
  return (
    <div className="demo-stack">
      <Rating label="امتیاز شما به این محصول" value={v} onChange={setV} showValue />
      <div className="demo-row"><Rating value={4.5} readOnly size="sm" showValue /><span style={{ color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" }}>از ۱٬۲۸۴ نظر</span></div>
      <Out>{v ? `امتیاز ثبت‌شده: ${v.toLocaleString("fa")} از ۵` : "هنوز امتیازی نداده‌اید."}</Out>
    </div>
  );
};

export const TimeDemo = () => {
  const [t, setT] = useState<string | null>("09:30");
  return (
    <div className="demo-stack">
      <TimeInput label="ساعت شروع جلسه" hint="بین ۰۸:۰۰ تا ۲۰:۰۰؛ ↑↓ هر ۱۵ دقیقه" min="08:00" max="20:00" value={t} onChange={setT} name="start" />
      <Out>{t ? `مقدار ارسالی فرم: ${t}` : "ساعتی وارد نشده."}</Out>
    </div>
  );
};

export const PostalDemo = () => {
  const [s, setS] = useState({ v: "", ok: false });
  return (
    <div className="demo-stack">
      <PostalCodeInput label="کد پستی" hint="۱۰ رقم، بدون خط تیره هم می‌شود" onValueChange={(v, ok) => setS({ v, ok })} name="postal" />
      <Out>{s.v.length === 10 ? (s.ok ? `معتبر: ${s.v}` : "نامعتبر") : "مثلاً ۱۱۹۳۶۵۳۴۷۱ را امتحان کنید."}</Out>
    </div>
  );
};

export const PlateDemo = () => {
  const [p, setP] = useState<{ plate: Plate; ok: boolean } | null>(null);
  return (
    <div className="demo-stack">
      <PlateInput label="پلاک خودرو" hint="با پر شدن هر بخش، فوکوس به بخش بعد می‌رود." onChange={(plate, ok) => setP({ plate, ok })} name="car" />
      <Out>{p?.ok ? `پلاک: ${formatPlate(p.plate)}` : "پلاک را کامل وارد کنید."}</Out>
    </div>
  );
};

// ───── ادامهٔ ۰٫۱۰ ─────

const FolderIcon = () => <KashiIcon name="folder" />;
const FileIcon = () => <KashiIcon name="file" />;

const files: TreeNode[] = [
  { id: "docs", label: "اسناد", icon: <FolderIcon />, meta: "۳ پوشه", children: [
    { id: "contracts", label: "قراردادها", icon: <FolderIcon />, children: [
      { id: "c1", label: "قرارداد-۱۴۰۵.pdf", icon: <FileIcon />, meta: "۲٫۴ مگابایت" },
      { id: "c2", label: "پیوست-الف.pdf", icon: <FileIcon />, meta: "۸۰۰ کیلوبایت" },
    ] },
    { id: "invoices", label: "فاکتورها", icon: <FolderIcon />, children: [{ id: "i1", label: "فاکتور-۱۲۸۴.xlsx", icon: <FileIcon /> }] },
    { id: "archive", label: "بایگانی", icon: <FolderIcon />, disabled: true },
  ] },
  { id: "images", label: "تصاویر", icon: <FolderIcon />, children: [{ id: "logo", label: "لوگو.svg", icon: <FileIcon /> }] },
  { id: "readme", label: "راهنما.md", icon: <FileIcon /> },
];

export const TreeDemo = () => {
  const [sel, setSel] = useState<string | null>("c1");
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 22rem)" }}>
      <TreeView aria-label="فایل‌ها" items={files} selected={sel} onSelect={setSel} defaultExpanded={["docs", "contracts"]} />
      <Out>{`انتخاب: ${sel ?? "—"}`}</Out>
    </div>
  );
};

export const ButtonGroupDemo = () => {
  const [view, setView] = useState("week");
  return (
    <div className="demo-row">
      <ButtonGroup aria-label="بازهٔ تقویم">
        {[["day", "روز"], ["week", "هفته"], ["month", "ماه"]].map(([v, l]) => (
          <Button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{l}</Button>
        ))}
      </ButtonGroup>
      <ButtonGroup aria-label="پیمایش">
        <Button iconOnly aria-label="قبلی"><span style={{ display: "inline-flex", scale: "-1 1" }}><ArrowIcon /></span></Button>
        <Button>امروز</Button>
        <Button iconOnly aria-label="بعدی"><ArrowIcon /></Button>
      </ButtonGroup>
    </div>
  );
};

export const ChipsDemo = () => {
  const [v, setV] = useState<string[]>(["paid"]);
  return (
    <div className="demo-stack" style={{ inlineSize: "auto" }}>
      <ChipGroup aria-label="وضعیت سفارش" value={v} onChange={setV} options={[
        { value: "paid", label: "پرداخت‌شده", count: 128 },
        { value: "pending", label: "در انتظار", count: 14 },
        { value: "shipped", label: "ارسال‌شده", count: 96 },
        { value: "canceled", label: "لغوشده", count: 3 },
      ]} />
      <Out>{v.length ? `فیلتر: ${v.length.toLocaleString("fa")} وضعیت` : "بدون فیلتر"}</Out>
    </div>
  );
};

export const PasswordDemo = () => {
  const [p, setP] = useState("");
  return (
    <div className="demo-stack">
      <Input label="رمز عبور" type="password" value={p} onChange={(e) => setP(e.target.value)} aria-describedby="pw-strength" autoComplete="new-password" />
      <PasswordStrength id="pw-strength" password={p} />
    </div>
  );
};

export const CountdownDemo = () => {
  const [key, setKey] = useState(0);
  const [done, setDone] = useState(false);
  const launch = new Date(Date.now() + 3 * 86400_000 + 5 * 3600_000);
  return (
    <div className="demo-stack" style={{ inlineSize: "auto", justifyItems: "start" }}>
      <p style={{ margin: 0, color: "var(--k-text-secondary)", fontSize: "var(--k-text-sm)" }}>
        ارسال دوبارهٔ کد تا{" "}
        <Countdown key={key} seconds={30} aria-label="زمان باقی‌مانده تا ارسال دوباره" onComplete={() => setDone(true)} />
      </p>
      <Button size="sm" disabled={!done} onClick={() => { setDone(false); setKey((k) => k + 1); }}>ارسال دوبارهٔ کد</Button>
      <Countdown to={launch} variant="blocks" aria-label="زمان باقی‌مانده تا شروع فروش" />
    </div>
  );
};

export const MonthPickerDemo = () => {
  const [m, setM] = useState<JalaliMonth | null>(null);
  return (
    <div className="demo-stack" style={{ inlineSize: "auto" }}>
      <MonthPicker aria-label="ماه گزارش" value={m} onChange={setM} max={{ year: 1405, month: 12 }} />
      <Out>{m ? `گزارش ${JALALI_MONTHS[m.month - 1]} ${m.year.toLocaleString("fa", { useGrouping: false })}` : "ماهی انتخاب نشده."}</Out>
    </div>
  );
};

export const LandlineDemo = () => {
  const [s, setS] = useState<{ v: string; ok: boolean; p: string | null }>({ v: "", ok: false, p: null });
  return (
    <div className="demo-stack">
      <LandlineInput label="تلفن ثابت" hint="با پیش‌شماره؛ +98 هم پذیرفته می‌شود" name="tel" onValueChange={(v, ok, p) => setS({ v, ok, p })} />
      <Out>{s.v.length === 11 ? (s.ok ? `معتبر: ${s.v} (${s.p})` : "نامعتبر") : "مثلاً ۰۳۱۳۲۲۲۱۱۰۰ را امتحان کنید."}</Out>
    </div>
  );
};

// ───── نسخهٔ ۰٫۱۲ ─────

const sixMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان"];

export const BarChartDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <BarChart
      title="فروش ماهانه (میلیون تومان)"
      data={sixMonths.map((label, i) => ({ label, value: [82, 96, 74, 120, 138, 112, 164, 184][i] }))}
    />
  </div>
);

export const LineChartDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <LineChart
      title="کاربران فعال روزانه"
      labels={sixMonths}
      series={[
        { name: "وب", values: [3200, 3600, 3400, 4100, 4600, 4400, 5200, 5800] },
        { name: "اپ", values: [1800, 2300, 2900, 3300, 3800, 4500, 4900, 5600] },
        { name: "API", values: [600, 700, 900, 1100, 1000, 1300, 1500, 1700] },
      ]}
    />
  </div>
);

// دادهٔ ساختگی ولی ثابت (بدون Math.random تا SSR و کلاینت یکی باشند)
const activity = (() => {
  const out: Record<string, number> = {};
  const start = new Date(2026, 2, 21);
  for (let i = 0; i < 365; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const v = ((i * 37) % 11) - (d.getDay() === 5 ? 9 : 3);
    if (v > 0) out[isoDate(d)] = v;
  }
  return out;
})();

export const HeatmapDemo = () => <ActivityHeatmap year={1405} data={activity} unit="کامیت" label="کامیت‌های تیم در ۱۴۰۵" />;

export const ContextMenuDemo = () => {
  const [last, setLast] = useState("");
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 26rem)" }}>
      <ContextMenu
        label="عملیات فایل"
        menu={
          <>
            <MenuItem onSelect={() => setLast("باز کردن")}>باز کردن</MenuItem>
            <MenuItem shortcut="Ctrl+D" onSelect={() => setLast("کپی")}>کپی</MenuItem>
            <MenuItem onSelect={() => setLast("تغییر نام")}>تغییر نام</MenuItem>
            <MenuSeparator />
            <MenuItem tone="danger" onSelect={() => setLast("حذف")}>حذف</MenuItem>
          </>
        }
      >
        <div tabIndex={0} className="demo-panel" style={{ display: "grid", placeItems: "center", minBlockSize: "8rem", border: "1px dashed var(--k-border-primary)", textAlign: "center" }}>
          روی این کادر راست‌کلیک کنید<br />یا با Tab بیایید و Shift+F10 بزنید
        </div>
      </ContextMenu>
      <Out>{last ? `انتخاب: ${last}` : "هنوز گزینه‌ای انتخاب نشده."}</Out>
    </div>
  );
};

export const InlineEditDemo = () => (
  <div className="demo-stack">
    <InlineEdit label="نام پروژه" defaultValue="بازطراحی فروشگاه" renderView={(v) => <strong style={{ fontSize: "var(--k-text-xl)", color: "var(--k-text-primary)" }}>{v}</strong>} validate={(v) => (v ? undefined : "نام پروژه نمی‌تواند خالی باشد.")} />
    <InlineEdit label="توضیح" placeholder="توضیحی اضافه کنید" onSave={() => new Promise((r) => setTimeout(r, 600))} />
  </div>
);

export const ProvinceDemo = () => {
  const [v, setV] = useState<string | null>(null);
  return (
    <div className="demo-stack">
      <ProvinceSelect value={v} onChange={setV} hint="با نام مرکز استان هم پیدا می‌شود، مثلاً «مشهد»." name="province" />
      <Out>{v ? `استان: ${v}` : "هنوز استانی انتخاب نشده."}</Out>
    </div>
  );
};

export const StackedBarDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <BarChart
      title="سفارش‌ها بر اساس کانال"
      labels={sixMonths}
      series={[
        { name: "وب", values: [420, 460, 410, 520, 580, 540, 640, 700] },
        { name: "اپ", values: [260, 300, 340, 380, 430, 470, 520, 590] },
        { name: "حضوری", values: [120, 110, 130, 140, 120, 150, 160, 170] },
      ]}
    />
  </div>
);

export const BarListDemo = () => (
  <div style={{ inlineSize: "min(100%, 34rem)" }}>
    <BarList
      title="پربازدیدترین صفحه‌ها در هفتهٔ اخیر"
      data={[
        { label: "صفحهٔ اصلی", value: 48210 },
        { label: "محصولات / مبل راحتی", value: 21840 },
        { label: "وبلاگ / راهنمای انتخاب فرش", value: 15390 },
        { label: "سبد خرید", value: 9120 },
        { label: "تماس با ما", value: 3260 },
      ]}
    />
  </div>
);

export const ProportionDemo = () => (
  <div style={{ inlineSize: "min(100%, 34rem)" }}>
    <ProportionBar
      title="منبع ورود کاربران"
      data={[
        { label: "جستجوی گوگل", value: 46200 },
        { label: "ورود مستقیم", value: 21800 },
        { label: "اینستاگرام", value: 15400 },
        { label: "سایر", value: 6100 },
      ]}
    />
  </div>
);

export const SparklineDemo = () => (
  <div className="k-table-wrap" style={{ inlineSize: "min(100%, 34rem)" }} role="region" aria-label="روند فروش محصول‌ها" tabIndex={0}>
  <table className="k-table">
    <thead><tr><th scope="col">محصول</th><th scope="col">۳۰ روز اخیر</th><th scope="col" className="k-table__num">فروش</th></tr></thead>
    <tbody>
      {[
        ["مبل راحتی", [4, 6, 5, 8, 7, 9, 12, 11, 14], "success", "۱۸۴ میلیون"],
        ["فرش ماشینی", [9, 8, 9, 7, 8, 6, 6, 5, 4], "error", "۹۶ میلیون"],
        ["میز ناهارخوری", [5, 5, 6, 5, 6, 6, 5, 6, 6], "neutral", "۵۲ میلیون"],
      ].map(([name, v, tone, sum]) => (
        <tr key={name as string}>
          <td>{name as string}</td>
          <td style={{ inlineSize: "9rem" }}><Sparkline values={v as number[]} tone={tone as "success"} aria-label={`روند ${name}: ${tone === "success" ? "افزایشی" : tone === "error" ? "کاهشی" : "ثابت"}`} /></td>
          <td className="k-table__num">{sum as string}</td>
        </tr>
      ))}
    </tbody>
  </table>
  </div>
);

export const PieDemo = () => {
  const data = [
    { label: "تهران", value: 48200 },
    { label: "اصفهان", value: 18400 },
    { label: "خراسان رضوی", value: 14900 },
    { label: "فارس", value: 11200 },
    { label: "آذربایجان شرقی", value: 7600 },
    { label: "گیلان", value: 4300 },
  ];
  return (
    <div className="demo-row" style={{ inlineSize: "100%", alignItems: "flex-start", gap: "var(--k-space-10)" }}>
      <div style={{ flex: "1 1 22rem" }}><PieChart title="سفارش‌ها بر اساس استان" data={data} /></div>
      <div style={{ flex: "1 1 22rem" }}><PieChart title="روش پرداخت" variant="pie" size={150} data={[{ label: "درگاه بانکی", value: 6200 }, { label: "کیف پول", value: 2100 }, { label: "پرداخت در محل", value: 900 }]} /></div>
    </div>
  );
};

// ───── نسخهٔ ۰٫۱۳ ─────

const products = [
  ["مبل راحتی نارون", "۱۸٬۵۰۰٬۰۰۰ تومان", "#0b8077"],
  ["فرش ماشینی ۱۲۰۰ شانه", "۹٬۲۰۰٬۰۰۰ تومان", "#2740ed"],
  ["میز ناهارخوری چوبی", "۱۲٬۸۰۰٬۰۰۰ تومان", "#dd5e02"],
  ["آباژور برنجی", "۲٬۴۰۰٬۰۰۰ تومان", "#7c3aed"],
  ["کتابخانهٔ دیواری", "۶٬۹۰۰٬۰۰۰ تومان", "#518b25"],
];

export const CarouselDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <Carousel label="محصولات پیشنهادی" perView={2}>
      {products.map(([name, price, c]) => (
        <Card key={name}>
          <div style={{ blockSize: "8rem", background: `linear-gradient(135deg, ${c}, color-mix(in srgb, ${c} 40%, #000))`, borderRadius: "var(--k-radius-lg) var(--k-radius-lg) 0 0" }} />
          <CardBody><strong style={{ color: "var(--k-text-primary)" }}>{name}</strong><p style={{ margin: "var(--k-space-1) 0 0", color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" }}>{price}</p></CardBody>
        </Card>
      ))}
    </Carousel>
  </div>
);

export const ColorPickerDemo = () => {
  const [c, setC] = useState("#0b8077");
  return (
    <div className="demo-stack">
      <ColorPicker label="رنگ برند" hint="یکی را انتخاب کنید یا کد دلخواه بنویسید." value={c} onChange={setC} name="brand" />
      <Button variant="primary" style={{ background: c, borderColor: c }}>دکمه با این رنگ</Button>
    </div>
  );
};

export const MeterDemo = () => (
  <div className="demo-stack" style={{ inlineSize: "min(100%, 28rem)" }}>
    <Meter label="فضای ذخیره‌سازی" value={4.2} max={10} format={(n) => `${n.toLocaleString("fa")} گیگابایت`} />
    <Meter label="سهمیهٔ پیامک این ماه" value={8600} max={10000} />
    <Meter label="کاربران پلن تیمی" value={49} max={50} format={(n) => `${n.toLocaleString("fa")} نفر`} />
  </div>
);

export const SplitterDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <Splitter label="اندازهٔ فهرست فایل‌ها" defaultSize={35} height="16rem">
      <div style={{ padding: "var(--k-space-4)", display: "grid", gap: 6, color: "var(--k-text-secondary)", fontSize: "var(--k-text-sm)" }}>
        <strong style={{ color: "var(--k-text-primary)" }}>فایل‌ها</strong>
        {["قرارداد-۱۴۰۵.pdf", "فاکتور-۱۲۸۴.xlsx", "لوگو.svg", "راهنما.md"].map((f) => <span key={f}>{f}</span>)}
      </div>
      <div style={{ padding: "var(--k-space-4)", color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)", lineHeight: 1.9 }}>
        <strong style={{ color: "var(--k-text-primary)" }}>پیش‌نمایش</strong>
        <p>مرز میان دو پنل را بکشید، یا با Tab روی آن بروید و کلیدهای جهت را بزنید. دوبار کلیک اندازه را به حالت اول برمی‌گرداند.</p>
      </div>
    </Splitter>
  </div>
);

export const TourDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 30rem)" }}>
      <div className="demo-row" style={{ justifyContent: "space-between" }}>
        <Input id="tour-search" aria-label="جستجو" placeholder="جستجوی سفارش" fieldClassName="demo-grow" />
        <Button id="tour-export">خروجی اکسل</Button>
      </div>
      <div className="demo-row">
        <Badge id="tour-status" tone="warning" dot>۱۲ سفارش در انتظار</Badge>
      </div>
      <Button variant="primary" onClick={() => setOpen(true)}>شروع راهنما</Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          { target: "#tour-search", title: "جستجوی سریع", content: "نام مشتری، شمارهٔ سفارش یا کد پستی را بنویسید." },
          { target: "#tour-export", title: "خروجی اکسل", content: "فهرست فیلترشده را با یک کلیک دانلود کنید." },
          { target: "#tour-status", title: "سفارش‌های در انتظار", content: "این‌ها هنوز ارسال نشده‌اند؛ روی آن بزنید تا فقط همین‌ها را ببینید." },
        ]}
      />
    </div>
  );
};

export const HolidayDemo = () => (
  <div className="demo-stack" style={{ inlineSize: "auto" }}>
    <Calendar
      value={new Date(2026, 5, 27)}
      holidays={(d) => getIranHoliday(d, { extra: { "2026-07-01": "تعطیلی شرکت" } })}
    />
  </div>
);

// ───── بهبودها ─────

const team = [
  { value: "sara", label: "عطیه عبائیان", description: "طراح محصول", icon: <Avatar name="عطیه عبائیان" size="xs" color="auto" /> },
  { value: "reza", label: "رضا کریمی", description: "طراح رابط", icon: <Avatar name="رضا کریمی" size="xs" color="auto" /> },
  { value: "ali", label: "سپنتا پویا", description: "فرانت‌اند", icon: <Avatar name="سپنتا پویا" size="xs" color="auto" /> },
  { value: "mina", label: "مینا احمدی", description: "بک‌اند", icon: <Avatar name="مینا احمدی" size="xs" color="auto" /> },
  { value: "nima", label: "نیما صادقی", description: "تست", icon: <Avatar name="نیما صادقی" size="xs" color="auto" /> },
];

export const MultiSelectDemo = () => {
  const [v, setV] = useState(["sara", "ali"]);
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 26rem)" }}>
      <MultiSelect label="مسئولان پروژه" hint="حداکثر سه نفر" options={team} value={v} onChange={setV} max={3} placeholder="جستجوی همکار" name="owners" />
      <Out>{`${v.length.toLocaleString("fa")} نفر: ${v.map((x) => team.find((t) => t.value === x)?.label).join("، ")}`}</Out>
    </div>
  );
};

export const PaginationToolsDemo = () => {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(20);
  const total = Math.ceil(487 / size);
  return (
    <div style={{ inlineSize: "100%" }}>
      <Pagination
        page={Math.min(page, total)}
        total={total}
        onChange={setPage}
        pageSize={size}
        onPageSizeChange={(s) => { setSize(s); setPage(1); }}
        jumper
        summary={`${((Math.min(page, total) - 1) * size + 1).toLocaleString("fa")} تا ${Math.min(page * size, 487).toLocaleString("fa")} از ۴۸۷`}
      />
    </div>
  );
};

import { BankCard, DateTile, KeyboardFixInput, LegalIdInput, Money, PaymentReceipt, PersianTextarea } from "@kashi-ui/react";

export const LegalIdDemo = () => {
  const [s, setS] = useState({ v: "", ok: false });
  return (
    <div className="demo-stack">
      <LegalIdInput label="شناسهٔ ملی شرکت" hint="۱۱ رقم؛ مثلاً ۱۰۳۸۰۲۸۴۷۹۰" onValueChange={(v, ok) => setS({ v, ok })} name="legalId" />
      <Out>{s.v ? `${s.v} · ${s.ok ? "معتبر" : "نامعتبر"}` : "هنوز چیزی وارد نشده."}</Out>
    </div>
  );
};

export const KeyboardFixDemo = () => {
  const [v, setV] = useState("sghl o,fd?");
  return (
    <div className="demo-stack">
      <KeyboardFixInput label="جستجو" value={v} onValueChange={setV} hint="فارسی را با صفحه‌کلید انگلیسی تایپ کنید، مثلاً lpw,g" />
      <Out>{`مقدار: ${v || "—"}`}</Out>
    </div>
  );
};

export const TextFixDemo = () => (
  // eslint-disable-next-line kashi/no-arabic-chars, kashi/zwnj, kashi/persian-digits, kashi/persian-punctuation -- متن عمداً غلط: دموی اصلاح خودکار
  <PersianTextarea label="توضیحات محصول" defaultValue={"اين كتاب ها را مي توانيد با 20 درصد تخفيف بخريد , چرا منتظر بمانيد ?"} rows={3} />
);

export const MoneyDemo = () => (
  <div className="demo-stack" style={{ gap: "var(--k-space-3)" }}>
    <Money value={1250000} size="xl" />
    <Money value={1250000} compact size="lg" />
    <Money value={48_500_000} from="rial" compact />
    <div style={{ display: "flex", gap: "var(--k-space-4)" }}><Money value={320000} signed /><Money value={-85000} signed /></div>
    <Money value={4_200_000_000_000} compact />
  </div>
);

export const BankCardDemo = () => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--k-space-4)", justifyContent: "center" }}>
    <BankCard number="6104337712345678" holder="سپنتا پویا" expiry={{ year: 1408, month: 5 }} masked />
    <BankCard number="6037991234567890" holder="مریم رضایی" expiry="07/11" masked />
    <BankCard number="5022291234567890" holder="علی کریمی" expiry="09/02" />
  </div>
);

export const BankCardIbanDemo = () => (
  <div style={{ display: "flex", justifyContent: "center" }}>
    <BankCard number="6037991234567890" iban="IR270170000000100324200001" holder="مریم رضایی" expiry="07/11" masked />
  </div>
);

const CARD_VARIANTS = [
  ["tile", "کاشی", "6104337712345678"],
  ["aurora", "شفق", "6037991234567890"],
  ["holo", "هولوگرام", "5022291234567890"],
  ["metal", "فلز", "6219861012345678"],
  ["minimal", "مینیمال", "6280231234567890"],
  ["damavand", "دماوند", "6274121234567890"],
  ["shamsa", "شمسه", "6104337712345678"],
  ["geometric", "هندسی", "6037991234567890"],
  ["banknote", "اسکناس", "5022291234567890"],
  ["poster", "پوستر", "6219861012345678"],
  ["night", "شب", "6280231234567890"],
  ["vertical", "ایستاده", "6274121234567890"],
] as const;

export const BankCardVariantsDemo = () => {
  const [iban, setIban] = useState(false);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--k-space-6)", justifyItems: "center" }}>
      <Switch label="با شمارهٔ شبا" checked={iban} onChange={(e) => setIban(e.currentTarget.checked)} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--k-space-6)", justifyContent: "center", alignItems: "center" }}>
        {CARD_VARIANTS.map(([variant, label, number]) => (
          <div key={variant} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--k-space-2)", justifyItems: "center", maxInlineSize: "100%" }}>
            <BankCard variant={variant} number={number} iban={iban ? "IR270170000000100324200001" : undefined} holder="سپنتا پویا" expiry="08/05" masked />
            <span style={{ color: "var(--k-text-secondary)", fontSize: "var(--k-text-sm)" }}>{label} · <code dir="ltr">{variant}</code></span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReceiptDemo = () => {
  const [status, setStatus] = useState<"success" | "failed" | "pending">("success");
  return (
    <div className="demo-stack" style={{ alignItems: "center" }}>
      <SegmentedControl options={[{ value: "success", label: "موفق" }, { value: "pending", label: "در انتظار" }, { value: "failed", label: "ناموفق" }]} value={status} onChange={(v) => setStatus(v as typeof status)} />
      <PaymentReceipt
        status={status}
        amount={1_250_000}
        merchant="فروشگاه کاشی"
        trackingCode="482913"
        referenceId="140508270123"
        cardNumber="6104337712345678"
        date={new Date(2026, 9, 27, 14, 5)}
        description={status === "failed" ? "مبلغ کسرشده تا ۷۲ ساعت دیگر به حسابتان برمی‌گردد." : undefined}
      >
        <Button variant="primary">بازگشت به فروشگاه</Button>
        <Button>دریافت رسید</Button>
      </PaymentReceipt>
    </div>
  );
};

export const DateTileDemo = () => {
  // سایت ایستا روزها پیش ساخته شده؛ «امروز» فقط در مرورگر معلوم است
  const [today, setToday] = useState(() => new Date(2026, 2, 20));
  useEffect(() => setToday(new Date()), []);
  return (
  <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--k-space-4)", alignItems: "start" }}>
    <DateTile date={today} size="lg" />
    <DateTile date={new Date(2026, 2, 21)} />
    <DateTile date={new Date(2027, 1, 11)} />
    <DateTile date={new Date(2026, 9, 30)} size="sm" gregorian={false} />
  </div>
  );
};

import { ChipGroup as Chips, PersianInput, PERSIAN_INPUT_LABELS, type PersianInputKind } from "@kashi-ui/react";

const SAMPLES: Partial<Record<PersianInputKind, string | number>> = { iban: "IR820540102680020817909002", card: "6104337712345678", price: 2500000, text: "sghl o,fd?", "national-id": "0013542419" };

export const PersianInputDemo = () => {
  const [kind, setKind] = useState<PersianInputKind>("iban");
  const [out, setOut] = useState("");
  return (
    <div className="demo-stack" style={{ inlineSize: "100%", maxInlineSize: "28rem" }}>
      <Chips single aria-label="نوع فیلد" options={(Object.keys(PERSIAN_INPUT_LABELS) as PersianInputKind[]).map((k) => ({ value: k, label: PERSIAN_INPUT_LABELS[k] }))} value={[kind]} onChange={(v) => { if (v[0]) { setKind(v[0] as PersianInputKind); setOut(""); } }} />
      <PersianInput
        key={kind}
        {...({ kind, defaultValue: SAMPLES[kind], [kind === "time" || kind === "plate" ? "onChange" : "onValueChange"]: (v: unknown, ok?: boolean) => setOut(`${v ?? ""}${ok === undefined ? "" : ok ? " · معتبر" : " · نامعتبر"}`) } as never)}
      />
      <Out>{out ? `مقدار: ${out}` : `kind="${kind}"`}</Out>
    </div>
  );
};

// ───── نقشهٔ استان‌ها (داده‌ها نمونه‌اند)
const ORDERS: Record<string, number> = {
  "تهران": 18420, "خراسان رضوی": 7310, "اصفهان": 6980, "فارس": 5870, "آذربایجان شرقی": 4620, "البرز": 4410, "خوزستان": 3950,
  "مازندران": 3720, "گیلان": 3180, "کرمان": 2860, "قم": 2210, "یزد": 1980, "آذربایجان غربی": 2740, "همدان": 1560, "مرکزی": 1490,
  "کرمانشاه": 1650, "گلستان": 1530, "قزوین": 1390, "هرمزگان": 1720, "سمنان": 820, "زنجان": 910, "اردبیل": 1080, "لرستان": 1240,
  "بوشهر": 1010, "کردستان": 1120, "سیستان و بلوچستان": 1340, "چهارمحال و بختیاری": 640, "خراسان شمالی": 590, "خراسان جنوبی": 560,
  "ایلام": 410, "کهگیلویه و بویراحمد": 520,
};

export const IranMapDataDemo = () => (
  <div style={{ inlineSize: "min(100%, 34rem)" }}>
    <IranMap data={ORDERS} unit="سفارش" label="سفارش‌های ماه گذشته به تفکیک استان" />
  </div>
);

export const IranMapSelectDemo = () => {
  const [province, setProvince] = useState<string | null>("اصفهان");
  return (
    <div style={{ display: "grid", gap: "var(--k-space-4)", inlineSize: "min(100%, 34rem)" }}>
      <ProvinceSelect value={province} onChange={setProvince} />
      <IranMap value={province} onChange={setProvince} label="استان محل سکونت" />
    </div>
  );
};

export const IranMapMultiDemo = () => {
  const [regions, setRegions] = useState<string[]>(["گیلان", "مازندران", "گلستان"]);
  return (
    <div style={{ display: "grid", gap: "var(--k-space-3)", inlineSize: "min(100%, 34rem)" }}>
      <IranMap multiple value={regions} onChange={setRegions} label="استان‌های تحت پوشش ارسال" />
      <Out>{regions.length ? `ارسال به ${formatNumber(regions.length)} استان: ${regions.join("، ")}` : "هیچ استانی انتخاب نشده"}</Out>
    </div>
  );
};


export const AddressFormDemo = () => {
  const [address, setAddress] = useState<IranAddress>({ ...EMPTY_ADDRESS, province: "اصفهان", city: "کاشان" });
  return (
    <div style={{ display: "grid", gap: "var(--k-space-4)", inlineSize: "min(100%, 36rem)" }}>
      <AddressForm value={address} onChange={setAddress} name="shipping" />
      <Out>{formatAddress(address) || "نشانی هنوز خالی است"}</Out>
    </div>
  );
};

export const AddressMapDemo = () => {
  const [address, setAddress] = useState<IranAddress>(EMPTY_ADDRESS);
  return (
    <div style={{ inlineSize: "min(100%, 52rem)" }}>
      <AddressForm value={address} onChange={setAddress} map legend="نشانی تحویل" />
    </div>
  );
};

export const CitySelectDemo = () => {
  const [city, setCity] = useState<string | null>(null);
  const [province, setProvince] = useState<string | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--k-space-3)", inlineSize: "min(100%, 22rem)" }}>
      <CitySelect value={city} onChange={(c, p) => { setCity(c); setProvince(p); }} hint="بدون استان؛ همهٔ شهرها با نام استانشان" />
      <Out>{city ? `${city}${province ? ` در استان ${province}` : " (خارج از فهرست)"}` : "شهری انتخاب نشده"}</Out>
    </div>
  );
};

/** نوبت‌های پرشدهٔ نمونه برای چند روز آینده، از امروز */
const sampleBooked = () => {
  const out: Record<string, string[]> = {};
  const t = new Date();
  const taken = [["09:30", "10:00", "11:30", "16:00"], ["09:00", "12:00", "12:30"], ["10:30", "14:00", "14:30", "15:00", "16:30"], ["09:00"]];
  taken.forEach((times, i) => { out[isoDate(new Date(t.getFullYear(), t.getMonth(), t.getDate() + i))] = times; });
  return out;
};

export const AppointmentPickerDemo = () => {
  const [value, setValue] = useState<AppointmentValue | null>(null);
  return (
    <div style={{ display: "grid", gap: "var(--k-space-4)", inlineSize: "min(100%, 40rem)" }}>
      <AppointmentPicker value={value} onChange={setValue} from="09:00" to="17:00" step={30} booked={sampleBooked()} name="visit" />
      <Out>{value ? `${isoDate(value.date)} ${value.time}` : "هنوز نوبتی انتخاب نشده"}</Out>
    </div>
  );
};

/** ساعت‌های دلخواه هر روز: پنجشنبه‌ها نیمه‌وقت، بقیهٔ روزها صبح و عصر با استراحت ظهر */
export const AppointmentCustomDemo = () => (
  <div style={{ inlineSize: "min(100%, 40rem)" }}>
    <AppointmentPicker
      label="نوبت مشاوره"
      days={10}
      getSlots={(d) => (d.getDay() === 4 ? ["09:00", "10:00", "11:00"] : ["09:00", "10:00", "11:00", "17:00", "18:00", { time: "19:00", available: false }])}
    />
  </div>
);

// دوزبانه: همان کامپوننت‌ها با KashiProvider فارسی یا انگلیسی
import { DatePicker as LocaleDatePicker, KashiProvider, Pagination as LocalePagination, PriceInput as LocalePriceInput } from "@kashi-ui/react";
export const LocaleDemo = () => {
  const [locale, setLocale] = useState<"fa" | "en">("en");
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 7));
  const [page, setPage] = useState(3);
  return (
    <div style={{ display: "grid", gap: "1rem", inlineSize: "min(100%, 30rem)" }}>
      <SegmentedControl aria-label="زبان" value={locale} onChange={(v) => setLocale(v as "fa" | "en")} options={[{ value: "fa", label: "فارسی" }, { value: "en", label: "English" }]} />
      <div dir={locale === "en" ? "ltr" : "rtl"} lang={locale} style={{ display: "grid", gap: "1rem" }}>
        <KashiProvider locale={locale}>
          <LocaleDatePicker label={locale === "en" ? "Delivery date" : "تاریخ تحویل"} value={date} onChange={setDate} />
          <LocalePriceInput label={locale === "en" ? "Amount" : "مبلغ"} defaultValue={1250000} />
          <LocalePagination page={page} total={12} onChange={setPage} />
        </KashiProvider>
      </div>
    </div>
  );
};

// ---- ۱.۶: گالری عکس، فایل در فرم، فیلد کد، کارت رادیو با قیمت، کنترل تکه‌ای اسکرولی، راهنما داخل کارت

const photos = [
  ["حرم شاه‌چراغ", "#0b8077", "#2740ed"],
  ["پل خواجو", "#dd5e02", "#7c3aed"],
  ["کویر مرنجاب", "#c2410c", "#facc15"],
  ["جنگل ابر", "#166534", "#0ea5e9"],
] as const;
const Photo = ({ name, a, b, small }: { name: string; a: string; b: string; small?: boolean }) => (
  <div role="img" aria-label={name} style={{ display: "grid", placeItems: "end start", aspectRatio: small ? "1" : "16 / 9", inlineSize: "100%", padding: small ? 0 : "var(--k-space-4)", background: `linear-gradient(135deg, ${a}, ${b})`, color: "#fff", fontWeight: 700, fontSize: "var(--k-text-sm)" }}>
    {!small && name}
  </div>
);

export const CarouselGalleryDemo = () => (
  <div style={{ inlineSize: "min(100%, 34rem)" }}>
    <Carousel label="گالری سفر" effect="fade" autoplay={6000} lightbox thumbnails={photos.map(([n, a, b]) => <Photo key={n} name={n} a={a} b={b} small />)}>
      {photos.map(([n, a, b]) => <Photo key={n} name={n} a={a} b={b} />)}
    </Carousel>
  </div>
);

export const FileUploadFormDemo = () => {
  const [sent, setSent] = useState("");
  return (
    <form
      className="demo-stack"
      style={{ inlineSize: "min(100%, 30rem)" }}
      onSubmit={(e) => {
        e.preventDefault();
        const files = new FormData(e.currentTarget).getAll("photo") as File[];
        setSent(files.map((f) => `${f.name} (${Math.round(f.size / 1024).toLocaleString("fa")} کیلوبایت)`).join("، "));
      }}
    >
      <FileUpload name="photo" required multiple={false} accept="image/png,image/jpeg,image/webp" maxSize={2 * 1024 * 1024} resizeImages={{ maxDimension: 1600, quality: 0.85 }} hint="عکس محصول؛ عکس‌های بزرگ پیش از ارسال تا ۱۶۰۰ پیکسل کوچک می‌شوند" />
      <Button type="submit" variant="primary">ارسال فرم</Button>
      <Out>{sent ? `در FormData: ${sent}` : "هنوز ارسال نشده"}</Out>
    </form>
  );
};

export const InputCodeDemo = () => (
  <div className="demo-stack" style={{ inlineSize: "min(100%, 24rem)" }}>
    <Input label="کد تخفیف" variant="code" placeholder="مثلاً NOWRUZ-1405" defaultValue="KASHI-25OFF" />
    <Input label="کلید لایسنس" variant="code" placeholder="کلید ۲۵ نویسه‌ای را وارد کنید" hint="کلید را از ایمیل خرید کپی کنید." />
  </div>
);

export const RadioLicenseDemo = () => {
  const [plan, setPlan] = useState("team");
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 30rem)" }}>
      <RadioGroup label="نوع لایسنس" variant="cards" value={plan} onChange={setPlan}>
        <Radio value="solo" label="شخصی" description="یک نفر، همهٔ پروژه‌های خودتان" meta="۹۰ هزار تومان" />
        <Radio value="team" label="تیمی" badge="پیشنهادی" description="تا ۱۰ نفر، با به‌روزرسانی یک‌ساله" meta="۴۹۰ هزار تومان" />
        <Radio value="org" label="سازمانی" description="بدون محدودیت نفر، فاکتور رسمی" meta="تماس بگیرید" disabled />
      </RadioGroup>
      <Out>{`انتخاب: ${plan}`}</Out>
    </div>
  );
};

export const SegmentedScrollDemo = () => {
  const [v, setV] = useState("week");
  return (
    <div style={{ inlineSize: "min(100%, 18rem)", padding: "var(--k-space-3)", border: "1px dashed var(--k-border-primary)", borderRadius: "var(--k-radius-lg)" }}>
      <SegmentedControl aria-label="بازهٔ گزارش" value={v} onChange={setV} options={[
        { value: "day", label: "امروز" }, { value: "week", label: "این هفته" }, { value: "month", label: "این ماه" }, { value: "season", label: "این فصل" }, { value: "year", label: "امسال" },
      ]} />
    </div>
  );
};

export const TooltipClipDemo = () => (
  <Card style={{ inlineSize: "min(100%, 20rem)", overflow: "hidden" }}>
    <CardBody style={{ display: "flex", alignItems: "center", gap: "var(--k-space-2)" }}>
      <strong>فروشگاه نارون</strong>
      <Tooltip content="هویت فروشنده با مدارک رسمی بررسی شده است" placement="top">
        <Button size="sm" variant="tertiary" iconOnly aria-label="فروشندهٔ تأییدشده"><CheckIcon /></Button>
      </Tooltip>
    </CardBody>
  </Card>
);

/* ───── نسخهٔ ۲: جستجو با پیشنهاد، بازهٔ قیمت، نمونهٔ رنگ ───── */
import { PriceRange, SearchSuggest, SwatchGroup } from "@kashi-ui/react";

const PRODUCTS = ["ساعت مچی زنانه", "ساعت هوشمند", "ساعت دیواری", "گوشی سامسونگ", "گوشی هوشمند", "هدفون بی‌سیم", "هدفون گیمینگ", "میز آرایش", "میز تحریر", "کمد لباس", "اسکوتر برقی", "عروسک", "باتری قلمی"];

export const SearchSuggestDemo = () => {
  const [last, setLast] = useState("");
  const [recent, setRecent] = useState(["باتری", "گریل", "کمد", "میز آرایش", "آینه"]);
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 34rem)" }}>
      <SearchSuggest
        placeholder="جستجو در همهٔ کالاها"
        recent={recent}
        onClearRecent={() => setRecent([])}
        popular={["ساعت مچی زنانه", "عروسک", "اسکوتر برقی", "ساعت هوشمند", "گوشی هوشمند"]}
        suggestions={PRODUCTS}
        onSearch={(q) => { setLast(q); setRecent((r) => [q, ...r.filter((x) => x !== q)].slice(0, 8)); }}
      />
      <Out>{last ? `جستجو: ${last}` : "روی فیلد بزنید"}</Out>
    </div>
  );
};

export const PriceRangeDemo = () => {
  const [v, setV] = useState<[number, number]>([1_500_000, 18_000_000]);
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 26rem)" }}>
      <PriceRange label="قیمت" min={0} max={25_000_000} step={100_000} value={v} onChange={setV} name="price" />
      <Out>{`${formatNumber(v[0])} تا ${formatNumber(v[1])} تومان`}</Out>
    </div>
  );
};

const shades = (...c: string[]) => `linear-gradient(90deg, ${c.map((x, i) => `${x} ${(i * 100) / c.length}% ${((i + 1) * 100) / c.length}%`).join(", ")})`;
export const SWATCHES = [
  { value: "blue", label: "آبی", color: shades("#3b6fd4", "#6b93e0", "#9db7ec", "#cfdcf6") },
  { value: "yellow", label: "زرد", color: shades("#f2c14e", "#f5d17c", "#f8e1a9", "#fcf1d6") },
  { value: "white", label: "سفید", color: "#ffffff" },
  { value: "pink", label: "صورتی", color: shades("#b8305a", "#cb6385", "#de96ae", "#f0c9d6") },
  { value: "gray", label: "طوسی", color: "#9ca3af" },
  { value: "black", label: "مشکی", color: "#111111" },
  { value: "orange", label: "نارنجی", color: shades("#ea7f2b", "#f0a05f", "#f5c193", "#fae1c8") },
  { value: "silver", label: "نقره‌ای", color: "radial-gradient(circle at 35% 30%, #ffffff, #cfd2d6 55%, #a9adb3)" },
];

export const SwatchDemo = () => {
  const [v, setV] = useState(["blue", "black"]);
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 22rem)" }}>
      <SwatchGroup label="رنگ" options={SWATCHES} value={v} onChange={setV} name="color" />
      <Out>{v.length ? v.map((x) => SWATCHES.find((s) => s.value === x)?.label).join("، ") : "بدون فیلتر رنگ"}</Out>
    </div>
  );
};

export const SwatchSingleDemo = () => {
  const [v, setV] = useState(["black"]);
  return <SwatchGroup single size="sm" label="رنگ کالا" options={SWATCHES.slice(4, 8)} value={v} onChange={setV} />;
};

// ---- ۲.۸: کشو، برگهٔ پایین، نوار ناوبری، حالت خالی آماده، جدول مجازی و useForm
import { BottomSheet, Drawer, Navbar, useForm, rules, type EmptyStatePreset } from "@kashi-ui/react";
import { toFaDigits } from "@kashi-ui/persian";

export const DrawerSizesDemo = () => {
  const [open, setOpen] = useState<null | { side: "start" | "end"; size: "sm" | "md" | "lg" }>(null);
  return (
    <>
      <Button onClick={() => setOpen({ side: "end", size: "md" })}>فیلترها</Button>
      <Button onClick={() => setOpen({ side: "start", size: "sm" })}>کشوی باریک، سمت دیگر</Button>
      <Button onClick={() => setOpen({ side: "end", size: "lg" })}>جزئیات سفارش</Button>
      <Drawer
        open={open !== null}
        onOpenChange={(o) => !o && setOpen(null)}
        side={open?.side ?? "end"}
        size={open?.size ?? "md"}
        title={open?.size === "lg" ? "سفارش ۱۴۰۵-۲۸۴۱" : "فیلترها"}
        description={open?.size === "lg" ? "ثبت‌شده در ۱۲ آبان، ساعت ۱۴:۳۰" : "نتایج را محدود کنید."}
        footer={<><Button variant="secondary" onClick={() => setOpen(null)}>پاک کردن</Button><Button variant="primary" onClick={() => setOpen(null)}>اعمال</Button></>}
      >
        <div className="demo-stack" style={{ inlineSize: "100%" }}>
          <RadioGroup label="وضعیت پرداخت" name="drawer2-status" defaultValue="all">
            <Radio value="all" label="همه" /><Radio value="paid" label="پرداخت‌شده" /><Radio value="failed" label="ناموفق" />
          </RadioGroup>
          <Checkbox label="فقط مشتریان جدید" />
          <Switch label="ارسال رایگان" />
        </div>
      </Drawer>
    </>
  );
};

export const BottomSheetDemo = () => {
  const [open, setOpen] = useState<null | "snap" | "auto">(null);
  const [sort, setSort] = useState("new");
  const options = [["new", "جدیدترین"], ["cheap", "ارزان‌ترین"], ["expensive", "گران‌ترین"], ["popular", "پرفروش‌ترین"]];
  return (
    <>
      <Button onClick={() => setOpen("auto")}>مرتب‌سازی</Button>
      <Button onClick={() => setOpen("snap")}>نظرها (دو ارتفاع)</Button>
      <BottomSheet open={open === "auto"} onOpenChange={(o) => !o && setOpen(null)} title="مرتب‌سازی">
        <RadioGroup label="ترتیب نمایش" name="sheet-sort" value={sort} onChange={(v: string) => { setSort(v); setOpen(null); }}>
          {options.map(([v, l]) => <Radio key={v} value={v} label={l} />)}
        </RadioGroup>
      </BottomSheet>
      <BottomSheet
        open={open === "snap"}
        onOpenChange={(o) => !o && setOpen(null)}
        title="نظر خریداران"
        description="دستگیره را بالا بکشید تا همه را ببینید."
        snapPoints={[0.45, 0.9]}
        footer={<Button variant="primary" style={{ inlineSize: "100%" }} onClick={() => setOpen(null)}>نوشتن نظر</Button>}
      >
        <div className="demo-stack" style={{ inlineSize: "100%" }}>
          {["کیفیت عالی، دقیقاً مثل عکس بود.", "ارسال یک روز دیرتر رسید ولی بسته‌بندی خوب بود.", "رنگش کمی روشن‌تر از تصویر است.", "برای هدیه خریدم، خیلی راضی بودند.", "قیمتش نسبت به کیفیت مناسب است.", "دومین بار است که می‌خرم."].map((t, i) => (
            <div key={i} className="k-card" style={{ padding: "0.875rem 1rem" }}>
              <Rating value={5 - (i % 3)} readOnly size="sm" label="امتیاز" />
              <p style={{ margin: "0.375rem 0 0", color: "var(--k-text-secondary)", fontSize: "0.875rem" }}>{t}</p>
            </div>
          ))}
        </div>
      </BottomSheet>
    </>
  );
};

const KashiMark = () => (
  <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 1 11.61 5.39H5.39v6.22L1 16l4.39 4.39v6.22h6.22L16 31l4.39-4.39h6.22v-6.22L31 16l-4.39-4.39V5.39h-6.22Z" fill="var(--k-text-brand)" /></svg>
);
export const NavbarDemo = ({ narrow = false }: { narrow?: boolean }) => {
  const [page, setPage] = useState("/products");
  const links = [["/", "خانه"], ["/products", "محصولات"], ["/pricing", "قیمت‌ها"], ["/blog", "وبلاگ"]].map(([href, label]) => ({
    href, label, current: href === page, badge: href === "/blog" ? "جدید" : undefined,
  }));
  return (
    <div style={{ inlineSize: narrow ? 375 : "100%", border: "1px solid var(--k-border-secondary)", borderRadius: "var(--k-radius-xl)", overflow: "hidden" }}
      onClick={(e) => { const a = (e.target as HTMLElement).closest("a"); if (a) { e.preventDefault(); setPage(a.getAttribute("href") ?? "/"); } }}>
      <Navbar
        sticky={false}
        collapseBelow={narrow ? "lg" : "sm"}
        brand={<><KashiMark />فروشگاه کاشی</>}
        links={links}
        actions={<><Button size="sm" variant="tertiary">ورود</Button><Button size="sm" variant="primary">ثبت‌نام</Button></>}
        menuFooter={<Button variant="primary" style={{ inlineSize: "100%" }}>ثبت‌نام</Button>}
      />
      <div style={{ padding: "1.5rem 1rem", color: "var(--k-text-tertiary)", fontSize: "0.875rem" }}>محتوای صفحه</div>
    </div>
  );
};

export const EmptyPresetsDemo = () => {
  const [preset, setPreset] = useState<EmptyStatePreset>("noResults");
  const list: [EmptyStatePreset, string][] = [["noData", "خالی"], ["noResults", "بی‌نتیجه"], ["error", "خطا"], ["offline", "آفلاین"], ["noAccess", "بدون دسترسی"], ["done", "تمام"]];
  return (
    <div className="demo-stack" style={{ inlineSize: "min(100%, 34rem)" }}>
      <SegmentedControl aria-label="حالت آماده" size="sm" value={preset} onChange={(v: string) => setPreset(v as EmptyStatePreset)} options={list.map(([value, label]) => ({ value, label }))} />
      <EmptyState key={preset} preset={preset} bordered actions={preset === "error" ? <Button size="sm">تلاش دوباره</Button> : preset === "noResults" ? <Button size="sm" variant="secondary">پاک کردن فیلترها</Button> : undefined} />
    </div>
  );
};

export const EmptySizesDemo = () => (
  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))", gap: 16, inlineSize: "100%", alignItems: "start" }}>
    <EmptyState preset="noData" size="sm" bordered />
    <EmptyState preset="noResults" bordered />
  </div>
);

const VROWS = Array.from({ length: 10000 }, (_, i) => ({
  id: String(i + 1),
  order: `#${(14050000 + i * 7).toString()}`,
  customer: ["عطیه عبائیان", "سپنتا پویا", "مریم کریمی", "حسین احمدی", "نگار حسینی", "رضا موسوی"][i % 6],
  city: ["تهران", "اصفهان", "شیراز", "تبریز", "مشهد", "کاشان"][(i * 7) % 6],
  amount: ((i * 7919) % 9000 + 120) * 1000,
}));
export const VirtualTableDemo = () => (
  <div style={{ inlineSize: "100%" }}>
    <DataTable
      caption="۱۰٬۰۰۰ سفارش"
      description="فقط ردیف‌های دیده‌شده ساخته می‌شوند؛ اسکرول کنید."
      rows={VROWS}
      getRowId={(r) => r.id}
      virtual
      maxHeight="22rem"
      compact
      striped
      columns={[
        { key: "order", header: "سفارش", width: "8rem", render: (r) => <bdi dir="ltr">{toFaDigits(r.order)}</bdi> },
        { key: "customer", header: "مشتری", sortable: true },
        { key: "city", header: "شهر", sortable: true, hideBelow: "sm" },
        { key: "amount", header: "مبلغ (تومان)", numeric: true, sortable: true, render: (r) => formatNumber(r.amount) },
      ]}
    />
  </div>
);

export const FormDemo = () => {
  const [done, setDone] = useState<string | null>(null);
  const form = useForm({
    defaultValues: { name: "", nationalId: "", mobile: "", email: "", password: "", repeat: "", agree: false },
    rules: {
      name: [rules.required(), rules.minLength(3)],
      nationalId: [rules.required(), rules.nationalId()],
      mobile: [rules.required(), rules.mobile()],
      email: [rules.email()],
      password: [rules.required(), rules.minLength(8)],
      repeat: [rules.required(), rules.match("password")],
      agree: [rules.required("برای ادامه قوانین را بپذیرید.")],
    },
  });
  return (
    <form noValidate onSubmit={form.handleSubmit(async (v) => { await new Promise((r) => setTimeout(r, 700)); setDone(v.name); })} className="demo-stack" style={{ inlineSize: "min(100%, 30rem)" }}>
      {form.summary && <Alert tone="error" title={form.summary} />}
      {done && <Alert tone="success" title={`ثبت‌نام ${done} انجام شد`} onClose={() => { setDone(null); form.reset(); }} />}
      <Input label="نام و نام خانوادگی" autoComplete="name" {...form.field("name")} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))", gap: 16 }}>
        <NationalIdInput label="کد ملی" {...form.field("nationalId", { type: "value" })} />
        <MobileInput label="موبایل" {...form.field("mobile", { type: "value" })} />
      </div>
      <Input label="ایمیل" type="email" optional dir="ltr" placeholder="name@example.com" autoComplete="email" {...form.field("email")} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))", gap: 16 }}>
        <Input label="رمز عبور" type="password" autoComplete="new-password" {...form.field("password")} />
        <Input label="تکرار رمز عبور" type="password" autoComplete="new-password" {...form.field("repeat")} />
      </div>
      <Checkbox label="قوانین و حریم خصوصی را می‌پذیرم" {...form.field("agree", { type: "checkbox" })} />
      <Button type="submit" variant="primary" loading={form.isSubmitting}>ثبت‌نام</Button>
    </form>
  );
};

export const NavbarVariantsDemo = () => {
  const links = [["#home", "خانه"], ["#products", "محصولات"], ["#pricing", "قیمت‌ها"], ["#blog", "وبلاگ"]].map(([href, label]) => ({ href, label, current: href === "#products" }));
  const actions = <><Button size="sm" variant="tertiary">ورود</Button><Button size="sm" variant="primary">ثبت‌نام</Button></>;
  const brand = <><KashiMark />کاشی</>;
  const frame = (label: ReactNode, node: ReactNode, hero = false) => (
    <figure style={{ margin: 0, display: "grid", gap: 8 }}>
      <figcaption style={{ fontSize: "0.8125rem", color: "var(--k-text-tertiary)", fontWeight: 600 }}>{label}</figcaption>
      <div onClick={(e) => (e.target as HTMLElement).closest("a") && e.preventDefault()} style={{ border: "1px solid var(--k-border-secondary)", borderRadius: "var(--k-radius-xl)", overflow: "hidden", background: hero ? "radial-gradient(120% 140% at 80% 0%, color-mix(in oklab, var(--k-text-brand) 35%, transparent), transparent 60%), linear-gradient(135deg, #0b3b4a, #101423)" : "var(--k-bg-primary)", minBlockSize: hero ? 150 : undefined }}>
        {node}
      </div>
    </figure>
  );
  return (
    <div style={{ display: "grid", gap: 20, inlineSize: "100%" }}>
      {frame("پیش‌فرض · خط زیر صفحهٔ فعلی", <Navbar sticky={false} collapseBelow="sm" brand={brand} links={links} actions={actions} />)}
      {frame(<>قرص · <bdi dir="ltr">variant="pill"</bdi></>, <Navbar sticky={false} collapseBelow="sm" variant="pill" brand={brand} links={links} actions={actions} />)}
      {frame(<>وسط‌چین · <bdi dir="ltr">centered</bdi></>, <Navbar sticky={false} collapseBelow="sm" centered variant="pill" brand={brand} links={links} actions={actions} />)}
      {frame(<>شناور · <bdi dir="ltr">floating</bdi></>, <div style={{ paddingBlockEnd: 12, background: "var(--k-bg-secondary)" }}><Navbar sticky={false} collapseBelow="sm" floating variant="pill" brand={brand} links={links} actions={actions} /></div>)}
      {frame(<>شفاف روی هیرو · <bdi dir="ltr">transparent</bdi></>, <Navbar sticky={false} collapseBelow="sm" transparent brand={<span style={{ color: "#fff", display: "inline-flex", gap: 8, alignItems: "center" }}><KashiMark />کاشی</span>} links={links} actions={<Button size="sm" variant="primary">شروع کنید</Button>} />, true)}
    </div>
  );
};
