// نمونه‌های صفحهٔ آزمایشگاه /test/spec/<slug>/ که scripts/spec-media.mjs از آن‌ها عکس، ویدیو و اندازه می‌گیرد.
// هر کامپوننت: anatomy (یک نمونهٔ کامل با همهٔ اجزا)، states (هر حالت یک خانه) و motion (صحنهٔ هر ویدیو).
// [data-target] عنصری است که اسکریپت روی آن hover/فوکوس/کلیک می‌کند. خروجی باید قطعی باشد (بدون Date.now و تصادف).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Cascader, DateTimePicker, DescriptionList, DiffViewer, EmojiPicker, EventCalendar, FilterBuilder, Gantt, HoverCard, ImageCropper, InfiniteScroll, Invoice, JsonViewer, MentionInput, Menubar, Result, SignaturePad, TableOfContents, Toggle, ToggleGroup, Toolbar, ToolbarSeparator, TransferList, TreeSelect, VirtualList, type FilterField, type GanttTask } from "@kashi-ui/react";
import { ActivityHeatmap, AddressForm, AppointmentPicker, BusinessHours, DateRangePicker, IranMap, KeyboardFixInput, MobileInput, NationalIdInput, PaymentReceipt, ProvinceSelect, BankCard, Countdown, DatePicker, DateTile, MonthPicker, Money, OtpInput, PriceRange, TimePicker, ChatComposer, ChatMessage, ChatThread, CodeBlock, ColorPicker, DataTable, NotificationList, QRCode, StreamingText, TypingIndicator, ContextMenu, FileUpload, InlineEdit, Navbar, PasswordStrength, SearchSuggest, SideNav, SwatchGroup, Combobox, MultiSelect, Splitter, TagInput, TreeView, Accordion, AccordionItem, Alert, Avatar, AvatarGroup, Badge, Banner, ButtonGroup, Card, CardBody, CardDescription, CardHeader, CardMedia, CardTitle, Divider, Drawer, Meter, StatCard, Timeline, Toaster, toast, Breadcrumb, ChipGroup, CopyButton, EmptyState, Rating, Skeleton, Stepper, DropdownMenu, MenuItem, MenuSeparator, Pagination, Popover, Progress, Button, Checkbox, Dialog, Input, NumberInput, Radio, RadioGroup, SegmentedControl, Select, Slider, Switch, Tab, TabList, TabPanel, Tabs, Tooltip } from "@kashi-ui/react";
import { HomeIcon, InboxIcon, MailIcon, PlusIcon, SettingsIcon, TrashIcon, UserIcon, UsersIcon, WalletIcon } from "./icons";
import { Icon } from "./LiteIcon";
import { formatNumber, toFaDigits, toGregorian, toXlsx } from "@kashi-ui/persian";
import { BarChartDemo, BarListDemo, BottomSheetDemo, CarouselDemo, CommandDemo, FormDemo, LineChartDemo, PieDemo, TourDemo } from "./demos";
import { ic, P } from "./demos-mobile";
import { AudioPlayer, AudioRecorder, Barcode, BarcodeScanner, DataImport, OrgChart, PivotTable, type AudioPlayerProps, type ImportField, type OrgNode } from "@kashi-ui/react";
import { SALES, useMelody, WAVE, wavePath } from "./demos-records";
import { AnnouncementBar, ApprovalCard, Citation, MessageFeedback, PricingCard, ProductCard, Reasoning, SiteFooter, Sources, Testimonial, ToolCall, type ProductCardProps } from "@kashi-ui/react";
import { SOURCES, STEPS as THOUGHTS } from "./demos-ai";
import { COLUMNS, FooterDemo, PLANS } from "./demos-shop";
import { ActivityRings, DateWheelPicker, Fab, FabMenu, Gauge, InfoLabel, Link, List, ListItem, NavigationBar, Persona, SplitButton, SubMenu, TimeWheelPicker, WheelPicker } from "@kashi-ui/react";
import { GalleryDemo, GalleryMaxDemo, KanbanDemo, RichTextDemo, SchedulerDemo, SortableDemo } from "./demos-extra";

interface Fixture {
  anatomy: ReactNode;
  states: Record<string, ReactNode>;
  motion: Record<string, ReactNode>;
}

function SaveFlow() {
  const [busy, setBusy] = useState(false);
  const run = () => {
    setBusy(true);
    setTimeout(() => setBusy(false), 1200);
  };
  return (
    <div style={{ display: "flex", gap: "var(--k-space-3)" }}>
      <Button variant="primary" loading={busy} onClick={run} iconStart={<PlusIcon />}>ذخیره</Button>
      <Button variant="tertiary">انصراف</Button>
    </div>
  );
}

const save = (props: Record<string, unknown> = {}) => (
  <Button variant="primary" data-target="" iconStart={<PlusIcon />} {...props}><span data-part="label">پروژهٔ جدید</span></Button>
);

export const FIXTURES: Record<string, Fixture> = {
  button: {
    anatomy: save(),
    states: {
      default: save(),
      hover: save(),
      focus: save(),
      pressed: save(),
      loading: save({ loading: true }),
      disabled: save({ disabled: true }),
    },
    motion: {
      press: <div style={{ display: "flex", gap: "var(--k-space-3)" }}>{save()}<Button>پیش‌نمایش</Button></div>,
      keyboard: <SaveFlow />,
    },
  },
};

const sw = (props: Record<string, unknown> = {}) => (
  <Switch label="اعلان‌های ایمیلی" description="هفته‌ای یک خلاصه" data-target="" {...props} />
);
const cb = (props: Record<string, unknown> = {}) => (
  <Checkbox label="شرایط را می‌پذیرم" description="نسخهٔ آذر ۱۴۰۵" data-target="" {...props} />
);
const tip = (props: Record<string, unknown> = {}) => (
  <div style={{ display: "flex", justifyContent: "center", inlineSize: "20rem", paddingBlockStart: "var(--k-space-20)" }}>
    <Tooltip content="فایل‌های حذف‌شده تا ۳۰ روز می‌مانند" open {...props}>
      <Button variant="secondary" iconOnly aria-label="سطل زباله" data-target=""><TrashIcon /></Button>
    </Tooltip>
  </div>
);
const acc = (props: { open?: boolean; disabled?: boolean } = {}) => (
  <div style={{ inlineSize: "26rem" }}>
    <Accordion defaultValue={props.open ? ["ship"] : []}>
      <AccordionItem value="ship" icon={<InboxIcon />} title="ارسال" description="۱ تا ۴ روز کاری" disabled={props.disabled}>
        تهران یک روز کاری، شهرستان دو تا چهار روز.
      </AccordionItem>
    </Accordion>
  </div>
);

FIXTURES.switch = {
  anatomy: sw({ defaultChecked: true }),
  states: { off: sw(), on: sw({ defaultChecked: true }), hover: sw(), focus: sw({ defaultChecked: true }), pressed: sw(), disabled: sw({ disabled: true }) },
  motion: {
    toggle: sw(),
    keyboard: <div style={{ display: "grid", gap: "var(--k-space-4)" }}>{sw({ "data-target": undefined })}<Switch label="پیامک" /></div>,
  },
};
FIXTURES.checkbox = {
  anatomy: cb({ defaultChecked: true }),
  states: { off: cb(), on: cb({ defaultChecked: true }), mixed: cb({ indeterminate: true }), hover: cb(), focus: cb({ defaultChecked: true }), invalid: cb({ invalid: true }), disabled: cb({ disabled: true }) },
  motion: {
    check: (
      <div style={{ display: "grid", gap: "var(--k-space-4)" }}>
        {cb()}
        <Checkbox label={<span data-part="label2">خبرنامه را می‌خواهم</span>} />
      </div>
    ),
  },
};
FIXTURES.tooltip = {
  anatomy: tip({ shortcut: "Del" }),
  states: {
    short: tip({ content: "حذف" }),
    shortcut: tip({ content: "حذف", shortcut: "Del" }),
    rich: tip({ title: "سطل زباله", content: "فایل‌های حذف‌شده تا ۳۰ روز می‌مانند و بعد برای همیشه پاک می‌شوند." }),
  },
  motion: {
    hover: (
      <div style={{ display: "flex", gap: "var(--k-space-10)", alignItems: "center", paddingBlockStart: "var(--k-space-10)" }}>
        <span data-part="away" style={{ color: "var(--k-text-tertiary)" }}>فایل‌ها</span>
        <Tooltip content="حذف" shortcut="Del"><Button variant="secondary" iconOnly aria-label="حذف" data-target=""><TrashIcon /></Button></Tooltip>
      </div>
    ),
  },
};
FIXTURES.accordion = {
  anatomy: acc({ open: true }),
  states: { closed: acc(), open: acc({ open: true }), hover: acc(), focus: acc(), disabled: acc({ disabled: true }) },
  motion: {
    expand: (
      <div style={{ inlineSize: "26rem", alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>
        <Accordion type="single" size="sm">
          <AccordionItem value="a" icon={<InboxIcon />} title={<span data-target="">ارسال</span>} description="۱ تا ۴ روز کاری">تهران یک روز کاری، شهرستان دو تا چهار روز.</AccordionItem>
          <AccordionItem value="b" icon={<WalletIcon />} title={<span data-part="second">بازگشت کالا</span>} description="تا ۷ روز">از صفحهٔ سفارش‌ها درخواست بدهید.</AccordionItem>
        </Accordion>
      </div>
    ),
  },
};

const W = (w: string, node: ReactNode) => <div style={{ inlineSize: w }}>{node}</div>;

const inp = (props: Record<string, unknown> = {}) => W("20rem",
  <Input label="ایمیل" type="email" placeholder="name@company.com" hint="رسید پرداخت به این نشانی می‌رود." addonStart={<MailIcon />} clearable data-target="" {...props} />);
FIXTURES.input = {
  anatomy: inp({ defaultValue: "sara@kashi.ir" }),
  states: {
    empty: inp(), filled: inp({ defaultValue: "sara@kashi.ir" }), hover: inp({ defaultValue: "sara@kashi.ir" }), focus: inp({ defaultValue: "sara@kashi.ir" }),
    error: inp({ defaultValue: "sara@", error: "نشانی ایمیل کامل نیست." }), disabled: inp({ defaultValue: "sara@kashi.ir", disabled: true }), readonly: inp({ defaultValue: "sara@kashi.ir", readOnly: true }),
  },
  motion: { type: W("20rem", <Input label="ایمیل" type="email" placeholder="name@company.com" addonStart={<MailIcon />} clearable />) },
};

const SHIP = (props: Record<string, unknown> = {}, opts: { error?: boolean; disabled?: boolean } = {}) => (
  <RadioGroup label="روش ارسال" error={opts.error ? "یک روش ارسال انتخاب کنید." : undefined} {...props}>
    <Radio value="post" label="پست پیشتاز" description="۳ تا ۵ روز کاری" data-target="" disabled={opts.disabled} />
    <Radio value="courier" label="پیک" description="همان روز، فقط تهران" disabled={opts.disabled} />
  </RadioGroup>
);
FIXTURES.radio = {
  anatomy: SHIP({ defaultValue: "courier" }),
  states: {
    default: SHIP(), selected: SHIP({ defaultValue: "post" }), hover: SHIP(), focus: SHIP({ defaultValue: "post" }),
    error: SHIP({}, { error: true }), disabled: SHIP({ defaultValue: "post" }, { disabled: true }),
    cards: W("22rem", <RadioGroup label="پلن" variant="cards" defaultValue="pro"><Radio value="basic" label="پایه" description="۱ کاربر" /><Radio value="pro" label="حرفه‌ای" description="تا ۲۰ کاربر" /></RadioGroup>),
  },
  motion: { keyboard: <RadioGroup label="روش ارسال" defaultValue="post"><Radio value="post" label="پست پیشتاز" /><Radio value="courier" label="پیک" /><Radio value="pickup" label="تحویل حضوری" /></RadioGroup> },
};

const PROV = [{ value: "thr", label: "تهران" }, { value: "isf", label: "اصفهان" }, { value: "frs", label: "فارس" }, { value: "krm", label: "کرمان" }];
const sel = (props: Record<string, unknown> = {}) => W("18rem", <Select label="استان" placeholder="انتخاب کنید" options={PROV} data-target="" {...props} />);
/** فهرست باز برای آناتومی: بعد از hydrate دکمه را کلیک می‌کند */
function OpenSelect() {
  useEffect(() => { document.querySelector<HTMLButtonElement>("[data-lab=anatomy] .k-select__control")?.click(); }, []);
  return <div style={{ paddingBlockEnd: "12rem" }}>{sel({ defaultValue: "isf" })}</div>;
}
FIXTURES.select = {
  anatomy: <OpenSelect />,
  states: { placeholder: sel(), value: sel({ defaultValue: "isf" }), focus: sel({ defaultValue: "isf" }), error: sel({ error: "یک استان انتخاب کنید.", required: true }), disabled: sel({ defaultValue: "isf", disabled: true }) },
  motion: { pick: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>{sel()}</div> },
};

const sld = (props: Record<string, unknown> = {}) => W("20rem", <Slider label="روشنایی" defaultValue={60} marks={[0, 50, 100]} format={(n: number) => `${n.toLocaleString("fa")}٪`} {...props} />);
FIXTURES.slider = {
  anatomy: sld(),
  states: { default: sld(), hover: sld(), focus: sld(), disabled: sld({ disabled: true }) },
  motion: { keyboard: sld({ defaultValue: 50 }) },
};

const RANGE = [{ value: "1", label: "امروز" }, { value: "7", label: "۷ روز" }, { value: "30", label: "۳۰ روز" }, { value: "365", label: "یک سال" }];
const seg = (props: Record<string, unknown> = {}) => <SegmentedControl aria-label="بازهٔ زمانی" defaultValue="7" options={RANGE} {...props} />;
FIXTURES["segmented-control"] = {
  anatomy: seg(),
  states: { default: seg(), hover: seg(), focus: seg(), sm: seg({ size: "sm" }) },
  motion: { switch: seg() },
};

const num = (props: Record<string, unknown> = {}) => W("14rem", <NumberInput label="تعداد مسافر" min={1} max={9} defaultValue={2} unit="نفر" {...props} />);
FIXTURES["number-input"] = {
  anatomy: num(),
  states: { default: num(), focus: num(), min: num({ defaultValue: 1 }), error: num({ defaultValue: 0, min: 0, error: "حداقل یک نفر." }), disabled: num({ disabled: true }) },
  motion: { step: num({ max: 99 }) },
};

const tabs = (props: Record<string, unknown> = {}, dis = false) => W("24rem",
  <Tabs defaultValue="account" {...props}>
    <TabList aria-label="تنظیمات"><Tab value="account">حساب</Tab><Tab value="security">امنیت</Tab><Tab value="billing" disabled={dis}>پرداخت</Tab></TabList>
    <TabPanel value="account"><p style={{ margin: 0, paddingBlock: "var(--k-space-4)", color: "var(--k-text-secondary)" }}>نام، ایمیل و عکس پروفایل.</p></TabPanel>
    <TabPanel value="security"><p style={{ margin: 0, paddingBlock: "var(--k-space-4)", color: "var(--k-text-secondary)" }}>رمز عبور و ورود دو مرحله‌ای.</p></TabPanel>
    <TabPanel value="billing"><p style={{ margin: 0, paddingBlock: "var(--k-space-4)", color: "var(--k-text-secondary)" }}>فاکتورها.</p></TabPanel>
  </Tabs>);
FIXTURES.tabs = {
  anatomy: tabs(),
  states: { line: tabs(), pill: tabs({ variant: "pill" }), segmented: tabs({ variant: "segmented" }), focus: tabs(), disabled: tabs({}, true) },
  motion: { switch: tabs() },
};

const dlg = (props: Record<string, unknown> = {}, body: ReactNode = <Input label="ایمیل" type="email" placeholder="name@company.com" />) => (
  <Dialog open onOpenChange={() => {}} title="دعوت به تیم" description="ایمیل هم‌تیمی را وارد کنید تا دعوت‌نامه برایش ارسال شود." icon={<UserIcon />}
    footer={<><Button variant="secondary">انصراف</Button><Button variant="primary">ارسال دعوت</Button></>} {...props}>
    {body}
  </Dialog>
);
function DialogFlow() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" data-target="" onClick={() => setOpen(true)} iconStart={<PlusIcon />}>دعوت هم‌تیمی</Button>
      <Dialog open={open} onOpenChange={setOpen} title="دعوت به تیم" description="ایمیل هم‌تیمی را وارد کنید." icon={<UserIcon />}
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>انصراف</Button><Button variant="primary" onClick={() => setOpen(false)}>ارسال دعوت</Button></>}>
        <Input label="ایمیل" placeholder="name@company.com" />
      </Dialog>
    </>
  );
}
FIXTURES.dialog = {
  anatomy: dlg(),
  states: {
    default: dlg(),
    danger: dlg({ tone: "danger", size: "sm", title: "پروژه حذف شود؟", description: "همهٔ فایل‌ها برای همیشه حذف می‌شوند.", icon: <TrashIcon />, footer: <><Button variant="secondary">انصراف</Button><Button variant="danger">حذف</Button></> }, null),
  },
  motion: { open: <DialogFlow /> },
};


const alertX = (tone: string, title: string, body: string, extra: Record<string, unknown> = {}) => W("24rem",
  <Alert tone={tone as "info"} title={title} onClose={() => {}} {...extra}>{body}</Alert>);
FIXTURES.alert = {
  anatomy: alertX("success", "پرداخت انجام شد", "رسید به ایمیل شما ارسال شد.", { actions: <Button size="sm">دیدن رسید</Button> }),
  states: {
    info: alertX("info", "نسخهٔ تازه آماده است", "صفحه را دوباره بارگذاری کنید."),
    success: alertX("success", "ذخیره شد", "تغییرات اعمال شد."),
    warning: alertX("warning", "فضای ذخیره رو به پایان است", "۹۰٪ فضا پر شده."),
    error: alertX("error", "پرداخت ناموفق بود", "مبلغ تا ۷۲ ساعت برمی‌گردد."),
    neutral: alertX("neutral", "یادداشت", "این پروژه بایگانی شده است."),
  },
  motion: { close: <ClosableAlert /> },
};
function ClosableAlert() {
  const [open, setOpen] = useState(true);
  return W("24rem", open ? <Alert tone="info" title="نسخهٔ تازه آماده است" onClose={() => setOpen(false)}>صفحه را دوباره بارگذاری کنید.</Alert> : <span style={{ color: "var(--k-text-tertiary)" }}>بسته شد.</span>);
}

const row = (node: ReactNode) => <div style={{ display: "flex", gap: "var(--k-space-2)", flexWrap: "wrap", alignItems: "center", justifyContent: "center", maxInlineSize: "26rem" }}>{node}</div>;
const TONES = ["neutral", "brand", "success", "warning", "error", "info"] as const;
FIXTURES.badge = {
  anatomy: <Badge tone="brand" dot>جدید</Badge>,
  states: {
    tones: row(TONES.map((t) => <Badge key={t} tone={t}>{t}</Badge>)),
    variants: row((["soft", "solid", "outline"] as const).map((v) => <Badge key={v} tone="brand" variant={v}>{v}</Badge>)),
    sizes: row((["sm", "md", "lg"] as const).map((z) => <Badge key={z} tone="brand" size={z}>{z}</Badge>)),
    remove: row(<Badge tone="neutral" onRemove={() => {}}>طراحی</Badge>),
  },
  motion: {},
};

FIXTURES.avatar = {
  anatomy: <Avatar name="عطیه عبائیان" size="xl" status="online" />,
  states: {
    sizes: row((["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((z) => <Avatar key={z} name="عطیه عبائیان" size={z} />)),
    status: row((["online", "busy", "away", "offline"] as const).map((st) => <Avatar key={st} name="عطیه عبائیان" size="lg" status={st} />)),
    square: row(<Avatar name="کاشی" size="lg" square brand />),
    group: <AvatarGroup max={3}><Avatar name="سارا" /><Avatar name="علی" /><Avatar name="مریم" /><Avatar name="رضا" /><Avatar name="نگار" /></AvatarGroup>,
  },
  motion: {},
};

function ProgressFlow() {
  const [v, setV] = useState(20);
  return (
    <div style={{ display: "grid", gap: "var(--k-space-4)", inlineSize: "20rem" }}>
      <Progress label="آپلود فایل" value={v} showValue />
      <Button size="sm" data-target="" onClick={() => setV((x) => (x >= 100 ? 20 : x + 40))}>ادامه</Button>
    </div>
  );
}
FIXTURES.progress = {
  anatomy: W("20rem", <Progress label="آپلود فایل" value={40} showValue />),
  states: {
    value: W("20rem", <Progress label="آپلود فایل" value={40} showValue />),
    indeterminate: W("20rem", <Progress label="در حال آماده‌سازی" />),
    tones: <div style={{ display: "grid", gap: "var(--k-space-3)", inlineSize: "20rem" }}>{(["brand", "success", "warning", "error"] as const).map((t) => <Progress key={t} label={t} value={60} tone={t} />)}</div>,
    circular: row(<><Progress variant="circular" label="آپلود" value={65} showValue /><Progress variant="circular" label="در حال بارگذاری" /></>),
  },
  motion: { fill: <ProgressFlow /> },
};

function PagerFlow({ start = 5 }: { start?: number }) {
  const [p, setP] = useState(start);
  return <Pagination page={p} total={20} onChange={setP} />;
}
FIXTURES.pagination = {
  anatomy: <Pagination page={5} total={20} onChange={() => {}} />,
  states: { middle: <Pagination page={5} total={20} onChange={() => {}} />, first: <Pagination page={1} total={20} onChange={() => {}} />, focus: <PagerFlow /> },
  motion: { go: <PagerFlow start={1} /> },
};

/** پنل‌هایی که از ابتدای دکمه به سمت انتها (چپ در RTL) باز می‌شوند جا لازم دارند */
const ROOM = { display: "flex", justifyContent: "flex-start", inlineSize: "24rem" } as const;
const pop = (open?: boolean) => (
  <div style={{ ...ROOM, paddingBlockEnd: open ? "12rem" : 0 }}>
    <Popover open={open} onOpenChange={() => {}} title="اشتراک‌گذاری" trigger={<Button data-target="" iconStart={<UsersIcon />}>اشتراک‌گذاری</Button>}>
      <Input label="ایمیل" type="email" placeholder="name@company.com" />
    </Popover>
  </div>
);
function PopFlow() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ ...ROOM, alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>
      <Popover open={open} onOpenChange={setOpen} title="اشتراک‌گذاری" trigger={<Button data-target="" iconStart={<UsersIcon />}>اشتراک‌گذاری</Button>}>
        <Input label="ایمیل" type="email" placeholder="name@company.com" />
      </Popover>
    </div>
  );
}
FIXTURES.popover = { anatomy: pop(true), states: { open: pop(true) }, motion: { open: <PopFlow /> } };

const menuItems = (
  <>
    <MenuItem icon={<Icon name="edit" />} shortcut="Ctrl+E">ویرایش</MenuItem>
    <MenuItem icon={<Icon name="copy" />} shortcut="Ctrl+D">تکثیر</MenuItem>
    <MenuItem icon={<Icon name="share" />}>اشتراک‌گذاری</MenuItem>
    <MenuSeparator />
    <MenuItem icon={<TrashIcon />} tone="danger">حذف</MenuItem>
  </>
);
function OpenMenu() {
  useEffect(() => { document.querySelector<HTMLButtonElement>("[data-lab] [aria-haspopup=menu]")?.click(); }, []);
  return <div style={{ ...ROOM, paddingBlockEnd: "14rem" }}><DropdownMenu trigger={<Button>گزینه‌ها</Button>}>{menuItems}</DropdownMenu></div>;
}
FIXTURES["dropdown-menu"] = {
  anatomy: <OpenMenu />,
  states: { open: <OpenMenu /> },
  motion: { keyboard: <div style={{ ...ROOM, alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}><DropdownMenu trigger={<Button>گزینه‌ها</Button>}>{menuItems}</DropdownMenu></div> },
};

const CRUMBS = [{ label: "خانه", href: "#" }, { label: "سفارش‌ها", href: "#" }, { label: "سفارش ۱۲۴۵" }];
FIXTURES.breadcrumb = {
  anatomy: <Breadcrumb items={CRUMBS} />,
  states: {
    default: <Breadcrumb items={CRUMBS} />,
    collapsed: <Breadcrumb maxItems={3} items={[{ label: "خانه", href: "#" }, { label: "فروشگاه", href: "#" }, { label: "پوشاک", href: "#" }, { label: "مردانه", href: "#" }, { label: "پیراهن" }]} />,
    focus: <Breadcrumb items={CRUMBS} />,
  },
  motion: {},
};

const STEPS = [{ title: "سبد خرید", description: "۳ کالا" }, { title: "ارسال" }, { title: "پرداخت" }];
function StepFlow() {
  const [c, setC] = useState(0);
  return (
    <div style={{ display: "grid", gap: "var(--k-space-6)", inlineSize: "26rem", justifyItems: "center" }}>
      <Stepper current={c} steps={STEPS} />
      <Button size="sm" variant="primary" data-target="" onClick={() => setC((x) => (x + 1) % 3)}>مرحلهٔ بعد</Button>
    </div>
  );
}
FIXTURES.stepper = {
  anatomy: W("26rem", <Stepper current={1} steps={STEPS} />),
  states: { horizontal: W("26rem", <Stepper current={1} steps={STEPS} />), vertical: W("16rem", <Stepper current={1} orientation="vertical" steps={STEPS} />) },
  motion: { advance: <StepFlow /> },
};

const skel = () => (
  <div style={{ display: "flex", gap: "var(--k-space-3)", alignItems: "center", inlineSize: "18rem" }}>
    <Skeleton circle width={40} height={40} />
    <div style={{ flex: 1 }}><Skeleton lines={2} /></div>
  </div>
);
FIXTURES.skeleton = { anatomy: skel(), states: { card: skel() }, motion: {} };

const empty = (preset?: "noData" | "noResults" | "error") => W("22rem",
  <EmptyState icon={preset ? undefined : <InboxIcon />} preset={preset} title={preset ? undefined : "هنوز سفارشی ندارید"} description={preset ? undefined : "اولین سفارش که ثبت شود، این‌جا می‌آید."} actions={<Button size="sm" variant="primary">رفتن به فروشگاه</Button>} />);
FIXTURES["empty-state"] = { anatomy: empty(), states: { noData: empty("noData"), noResults: empty("noResults"), error: empty("error") }, motion: {} };

const banner = (tone: string) => W("30rem", <Banner tone={tone as "brand"} onClose={() => {}} actions={<Button size="sm" variant="secondary">جزئیات</Button>}>نسخهٔ ۳ کاشی منتشر شد.</Banner>);
FIXTURES.banner = { anatomy: banner("brand"), states: { brand: banner("brand"), neutral: banner("neutral"), warning: banner("warning") }, motion: {} };

const CHIPS = [{ value: "all", label: "همه", count: 24 }, { value: "new", label: "جدید", count: 6 }, { value: "sale", label: "حراج", count: 3 }, { value: "used", label: "دست دوم" }];
const chips = (extra: Record<string, unknown> = {}, opts = CHIPS) => <ChipGroup aria-label="فیلتر" options={opts} defaultValue={["all"]} {...extra} />;
FIXTURES.chips = {
  anatomy: chips(),
  states: { default: chips(), hover: chips(), focus: chips(), disabled: chips({}, CHIPS.map((o) => (o.value === "used" ? { ...o, disabled: true } : o))) },
  motion: { toggle: chips({ defaultValue: [] }) },
};

FIXTURES.rating = {
  anatomy: <Rating label="امتیاز شما" defaultValue={3} size="lg" />,
  states: { default: <Rating label="امتیاز شما" defaultValue={3} size="lg" />, hover: <Rating label="امتیاز شما" defaultValue={3} size="lg" />, focus: <Rating label="امتیاز شما" defaultValue={3} size="lg" />, readonly: <Rating label="امتیاز" value={4.5} readOnly showValue /> },
  motion: { rate: <Rating label="امتیاز شما" size="lg" /> },
};

/** «کپی شد» برای عکس: پس از hydrate دکمه را کلیک می‌کند (کلیپ‌بورد در آزمایشگاه شاید اجازه نداشته باشد) */
function CopiedOnce() {
  useEffect(() => { document.querySelector<HTMLButtonElement>("[data-lab-state=copied] .k-btn")?.click(); }, []);
  return <CopyButton value="KASHI-2026" timeout={60_000} />;
}
FIXTURES["copy-button"] = {
  anatomy: <CopyButton value="KASHI-2026" />,
  states: { idle: <CopyButton value="KASHI-2026" />, copied: <CopiedOnce />, icon: <CopyButton value="KASHI-2026" iconOnly /> },
  motion: { copy: <CopyButton value="KASHI-2026" /> },
};

/** تصویر ثابت برای رسانهٔ کارت: گرادیان SVG، بدون درخواست شبکه */
const IMG = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b8077"/><stop offset="1" stop-color="#f4b740"/></linearGradient></defs><rect width="16" height="9" fill="url(#g)"/></svg>');
const card = (extra: Record<string, unknown> = {}) => W("18rem",
  <Card {...extra}>
    <CardMedia src={IMG} alt="" />
    <CardHeader><CardTitle>کارگاه تایپوگرافی فارسی</CardTitle><CardDescription>۵ جلسه · آنلاین</CardDescription></CardHeader>
    <CardBody>ثبت‌نام تا پایان آذر باز است.</CardBody>
  </Card>);
FIXTURES.card = {
  anatomy: card(),
  states: { outlined: card(), elevated: card({ variant: "elevated" }), filled: card({ variant: "filled" }), hover: card({ interactive: true, "data-target": "" }) },
  motion: {},
};

FIXTURES.divider = {
  anatomy: W("20rem", <Divider label="یا" />),
  states: {
    plain: W("20rem", <Divider />),
    vertical: <div style={{ display: "flex", alignItems: "center", gap: "var(--k-space-3)", blockSize: "2rem" }}><Button size="sm">برش</Button><Divider vertical /><Button size="sm">کپی</Button></div>,
  },
  motion: {},
};

const bg = () => <ButtonGroup aria-label="قالب متن"><Button>پررنگ</Button><Button>کج</Button><Button>زیرخط</Button></ButtonGroup>;
FIXTURES["button-group"] = { anatomy: bg(), states: { default: bg(), hover: bg(), focus: bg() }, motion: {} };

const meter = (v: number) => W("20rem", <Meter label="فضای ذخیره" value={v} warning={70} critical={90} />);
FIXTURES.meter = { anatomy: meter(76), states: { ok: meter(40), warning: meter(76), critical: meter(95) }, motion: {} };

const stat = (extra: Record<string, unknown> = {}) => W("18rem", <StatCard label="فروش این ماه" value="۱۸۴٬۵۰۰٬۰۰۰" unit="تومان" icon={<WalletIcon />} change={12} caption="نسبت به ماه قبل" {...extra} />);
FIXTURES["stat-card"] = { anatomy: stat(), states: { up: stat(), down: stat({ change: -4 }), loading: stat({ loading: true }) }, motion: {} };

const tl = () => W("20rem", <Timeline items={[
  { title: "سفارش ثبت شد", time: "۱۰:۱۲", content: "پرداخت با کارت ملت.", tone: "success" },
  { title: "بسته‌بندی", time: "۱۴:۳۰", tone: "brand" },
  { title: "تحویل به پست", time: "فردا" },
]} />);
FIXTURES.timeline = { anatomy: tl(), states: { order: tl() }, motion: {} };

const drawerBody = <div style={{ display: "grid", gap: "var(--k-space-3)" }}><Checkbox label="فقط موجود" defaultChecked /><Checkbox label="ارسال رایگان" /><Checkbox label="تخفیف‌دار" /></div>;
const drw = (side?: "start" | "end") => (
  <Drawer open onOpenChange={() => {}} side={side} title="فیلترها" description="نتیجه‌ها با هر تغییر به‌روز می‌شوند."
    footer={<><Button variant="secondary">پاک کردن</Button><Button variant="primary">نمایش ۲۴ نتیجه</Button></>}>{drawerBody}</Drawer>
);
function DrawerFlow() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button data-target="" onClick={() => setOpen(true)}>فیلترها</Button>
      <Drawer open={open} onOpenChange={setOpen} title="فیلترها" description="نتیجه‌ها با هر تغییر به‌روز می‌شوند."
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>پاک کردن</Button><Button variant="primary" onClick={() => setOpen(false)}>نمایش ۲۴ نتیجه</Button></>}>{drawerBody}</Drawer>
    </>
  );
}
FIXTURES.drawer = { anatomy: drw(), states: { end: drw(), start: drw("start") }, motion: { open: <DrawerFlow /> } };

/** اعلان‌های ثابت برای عکس: بی‌نهایت می‌مانند */
function ToastShots({ many = false }: { many?: boolean }) {
  useEffect(() => {
    if (many) {
      toast.info("نسخهٔ تازه آماده است", { duration: Infinity });
      toast.error("پرداخت ناموفق بود", { description: "مبلغ تا ۷۲ ساعت برمی‌گردد.", duration: Infinity });
    }
    toast.success("فایل حذف شد", { description: "گزارش-آذر.pdf", action: { label: "بازگرداندن", onClick: () => {} }, duration: Infinity });
  }, [many]);
  return <Toaster />;
}
function ToastFlow() {
  return (
    <>
      <Button data-target="" onClick={() => toast.success("ذخیره شد", { description: "تغییرات اعمال شد.", duration: 4000 })}>ذخیره</Button>
      <Toaster />
    </>
  );
}
FIXTURES.toast = { anatomy: <ToastShots />, states: { tones: <ToastShots many /> }, motion: { show: <ToastFlow /> } };

const CITIES = [{ value: "thr", label: "تهران" }, { value: "isf", label: "اصفهان" }, { value: "shz", label: "شیراز" }, { value: "tbz", label: "تبریز" }, { value: "msh", label: "مشهد" }];
/** فهرست باز برای آناتومی: پس از hydrate فیلد را فوکوس و ↓ می‌زند */
function OpenList({ sel, children }: { sel: string; children: ReactNode }) {
  useEffect(() => {
    const el = document.querySelector<HTMLInputElement>(`[data-lab=anatomy] ${sel}`);
    el?.focus();
    el?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  }, [sel]);
  return <div style={{ paddingBlockEnd: "14rem" }}>{children}</div>;
}
const combo = (extra: Record<string, unknown> = {}) => W("18rem", <Combobox label="شهر" placeholder="جستجو…" options={CITIES} {...extra} />);
FIXTURES.combobox = {
  anatomy: <OpenList sel="input">{combo()}</OpenList>,
  states: { empty: combo(), value: combo({ defaultValue: "isf" }), focus: combo({ defaultValue: "isf" }), error: combo({ error: "یک شهر انتخاب کنید." }) },
  motion: { filter: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>{combo()}</div> },
};

const TAGS = [{ value: "ui", label: "رابط کاربری" }, { value: "type", label: "تایپوگرافی" }, { value: "color", label: "رنگ" }, { value: "motion", label: "حرکت" }];
const multi = (extra: Record<string, unknown> = {}) => W("20rem", <MultiSelect label="مهارت‌ها" options={TAGS} defaultValue={["ui", "type"]} {...extra} />);
FIXTURES["multi-select"] = {
  anatomy: <OpenList sel="input">{multi()}</OpenList>,
  states: { value: multi(), focus: multi(), error: multi({ defaultValue: [], error: "دست‌کم یک مهارت." }) },
  motion: { pick: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>{multi({ defaultValue: ["ui"] })}</div> },
};

const tags = (extra: Record<string, unknown> = {}) => W("20rem", <TagInput label="برچسب‌ها" placeholder="بنویسید و Enter بزنید" defaultValue={["طراحی", "فارسی", "RTL"]} {...extra} />);
FIXTURES["tag-input"] = {
  anatomy: tags(),
  states: { value: tags(), focus: tags(), error: tags({ error: "«طراحی» تکراری است." }) },
  motion: { type: tags({ defaultValue: ["طراحی"] }) },
};

const TREE = [
  { id: "src", label: "src", children: [{ id: "cmp", label: "components", children: [{ id: "btn", label: "Button.tsx" }, { id: "inp", label: "Input.tsx" }] }, { id: "idx", label: "index.ts" }] },
  { id: "pkg", label: "package.json" },
];
const tree = () => W("16rem", <TreeView label="فایل‌ها" items={TREE} defaultExpanded={["src"]} defaultSelected="idx" />);
FIXTURES["tree-view"] = { anatomy: tree(), states: { default: tree(), focus: tree() }, motion: { keyboard: tree() } };

const tg = (extra: Record<string, unknown> = {}) => (
  <ToggleGroup type="multiple" aria-label="قالب‌بندی متن" defaultValue={["b"]} {...extra}>
    <Toggle value="b" iconOnly aria-label="پررنگ" data-target><b>ب</b></Toggle>
    <Toggle value="i" iconOnly aria-label="کج">ک</Toggle>
    <Toggle value="u" iconOnly aria-label="زیرخط"><u>ز</u></Toggle>
  </ToggleGroup>
);
FIXTURES["toggle-group"] = {
  anatomy: tg(),
  states: { default: tg(), hover: tg(), focus: tg(), attached: tg({ variant: "attached", type: "single", defaultValue: "b" }) },
  motion: { keyboard: tg() },
};

const tb = () => (
  <Toolbar aria-label="قالب‌بندی متن">
    <Button variant="tertiary" size="sm">برگرداندن</Button>
    <ToolbarSeparator />
    {tg({ size: "sm" })}
    <ToolbarSeparator />
    <Button variant="primary" size="sm">انتشار</Button>
  </Toolbar>
);
const MENUS = [
  { label: "فایل", items: [{ label: "سند تازه", shortcut: "Ctrl+N" }, { label: "ذخیره", shortcut: "Ctrl+S" }] },
  { label: "ویرایش", items: [{ label: "برگرداندن", shortcut: "Ctrl+Z" }, { label: "دوباره", shortcut: "Ctrl+Y", disabled: true }, "separator" as const, { label: "پیدا کردن", shortcut: "Ctrl+F" }] },
  { label: "نما", items: [{ label: "تمام‌صفحه", shortcut: "F11" }] },
];
function OpenMenubar() {
  useEffect(() => document.querySelectorAll<HTMLElement>("[data-lab-state=menubar] .k-menubar__trigger")[1]?.click(), []);
  return <div style={{ alignSelf: "start", minBlockSize: "13rem", inlineSize: "22rem", display: "flex", justifyContent: "center", alignItems: "flex-start" }}><Menubar aria-label="منوی ویرایشگر" menus={MENUS} /></div>;
}
FIXTURES.toolbar = { anatomy: tb(), states: { default: tb(), focus: tb(), menubar: <OpenMenubar /> }, motion: { keyboard: tb() } };

const hcContent = (
  <>
    <span className="k-hovercard__header"><Avatar name="عطیه عبائیان" size="lg" /><span><span className="k-hovercard__title">عطیه عبائیان</span><span className="k-hovercard__meta" dir="ltr">@atiyeh</span></span></span>
    <span className="k-hovercard__body">طراح محصول. عضو تیم از مهر ۱۴۰۲.</span>
  </>
);
const hc = (open?: boolean) => (
  <div style={{ alignSelf: "start", minBlockSize: "14rem", inlineSize: "26rem", display: "flex", justifyContent: "center", alignItems: "flex-start", paddingBlockStart: "var(--k-space-4)" }}>
    <HoverCard aria-label="پروفایل عطیه عبائیان" defaultOpen={open} content={hcContent}><a href="#atiyeh" data-target>عطیه عبائیان</a></HoverCard>
  </div>
);
FIXTURES["hover-card"] = { anatomy: hc(true), states: { open: hc(true), focus: hc() }, motion: { focus: hc() } };

const res = (status: "payment-success" | "payment-failed" | "404") => W("26rem", <Result status={status} size="sm" actions={<Button variant="primary" size="sm" data-target>{status === "payment-success" ? "مشاهدهٔ سفارش" : status === "404" ? "صفحهٔ اصلی" : "تلاش دوباره"}</Button>} />);
FIXTURES.result = { anatomy: res("payment-success"), states: { paymentSuccess: res("payment-success"), paymentFailed: res("payment-failed"), notFound: res("404") }, motion: {} };

const TOC_ITEMS = [{ id: "lab-a", label: "معرفی" }, { id: "lab-b", label: "نصب" }, { id: "lab-c", label: "با npm", level: 2 as const }, { id: "lab-d", label: "استفاده" }];
function TocLab() {
  // بخش فعال در عکس ثابت است: «نصب»
  useEffect(() => {
    const t = setTimeout(() => document.querySelectorAll<HTMLElement>(".k-toc__link").forEach((a) => (a.textContent === "نصب" ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"))), 50);
    return () => clearTimeout(t);
  }, []);
  return W("14rem", <TableOfContents items={TOC_ITEMS} />);
}
FIXTURES["table-of-contents"] = { anatomy: <TocLab />, states: { default: <TocLab />, focus: <TocLab /> }, motion: {} };

const PEOPLE_LAB = [
  { id: "u1", label: "عطیه_عبائیان", description: "طراح محصول" },
  { id: "u2", label: "سپنتا_پویا", description: "توسعه‌دهندهٔ ارشد" },
];
const mention = () => W("22rem", <MentionInput label="نظر" options={PEOPLE_LAB} rows={2} />);
function MentionOpen() {
  useEffect(() => {
    const t = document.querySelector<HTMLTextAreaElement>("[data-lab-state=open] textarea, [data-lab=anatomy] textarea");
    if (!t) return;
    const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!;
    set.call(t, "سلام @");
    t.setSelectionRange(6, 6);
    t.dispatchEvent(new Event("input", { bubbles: true }));
  }, []);
  return <div style={{ alignSelf: "start", minBlockSize: "14rem" }}>{mention()}</div>;
}
FIXTURES["mention-input"] = { anatomy: <MentionOpen />, states: { open: <MentionOpen />, focus: mention() }, motion: { mention: <div style={{ alignSelf: "start", minBlockSize: "14rem" }}>{mention()}</div> } };

const emoji = () => <EmojiPicker inline recentKey={false} onSelect={() => {}} />;
function EmojiSearch() {
  useEffect(() => {
    const i = document.querySelector<HTMLInputElement>("[data-lab-state=search] input");
    if (!i) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(i, "قلب");
    i.dispatchEvent(new Event("input", { bubbles: true }));
  }, []);
  return emoji();
}
FIXTURES["emoji-picker"] = { anatomy: emoji(), states: { default: emoji(), search: <EmojiSearch />, focus: emoji() }, motion: { search: emoji() } };

const LAB_DATE = new Date(2026, 11, 15, 10, 30);
const dtp = (value?: Date) => W("30rem", <DateTimePicker label="زمان نوبت" defaultValue={value ?? null} step={30} />);
FIXTURES["date-time-picker"] = { anatomy: dtp(LAB_DATE), states: { empty: dtp(), value: dtp(LAB_DATE), focus: dtp() }, motion: {} };

const at = (d: number, h: number, m = 0) => new Date(2026, 11, 15 + d, h, m);
const LAB_EVENTS = [
  { id: "e1", title: "جلسهٔ هفتگی تیم", start: at(0, 10), end: at(0, 11) },
  { id: "e2", title: "دمو برای مشتری", start: at(1, 14), end: at(1, 15), tone: "success" as const },
  { id: "e3", title: "سفر کاری شیراز", start: at(3, 0), end: at(5, 0), allDay: true, tone: "info" as const },
  { id: "e4", title: "مهلت گزارش", start: at(-2, 0), allDay: true, tone: "error" as const },
];
// ۴۴rem: پهن‌تر از نقطهٔ شکست ۴۰rem (عنوان رویدادها دیده شود) و کوچک‌تر از قاب ۹۰۰ پیکسلی اندازه‌گیری
const evcal = (view: "month" | "week" = "month") => W("44rem", <EventCalendar events={LAB_EVENTS} defaultView={view} now={new Date(2026, 11, 15, 9)} defaultDate={new Date(2026, 11, 15)} hours={[9, 16]} />);
FIXTURES["event-calendar"] = { anatomy: evcal(), states: { month: evcal(), week: evcal("week"), focus: evcal() }, motion: { keyboard: evcal() } };

const OLD = '"version": "1.4.0",\n"currency": "IRR",\n"timeout": 30,\n"locale": "fa"';
const NEW = '"version": "1.5.0",\n"currency": "IRR",\n"timeout": 45,\n"retry": 2,\n"locale": "fa"';
const diff = (layout: "unified" | "split" = "unified") => W("34rem", <DiffViewer title="settings.json" before={OLD} after={NEW} layout={layout} />);
FIXTURES["diff-viewer"] = { anatomy: diff(), states: { unified: diff(), split: diff("split") }, motion: {} };

const LAB_JSON = { id: 12, status: "paid", customer: { name: "عطیه عبائیان", vip: true }, items: [{ sku: "KSH-101", qty: 2 }], coupon: null };
const json = () => W("26rem", <JsonViewer title="GET /api/orders/12" data={LAB_JSON} defaultExpandDepth={2} />);
FIXTURES["json-viewer"] = { anatomy: json(), states: { default: json(), invalid: W("26rem", <JsonViewer json="{ bad" title="ورودی" />), focus: json() }, motion: { keyboard: json() } };
const DL_ITEMS = [
  { label: "مشتری", value: "عطیه عبائیان" },
  { label: "وضعیت", value: <Badge tone="success" dot>پرداخت‌شده</Badge> },
  { label: "کد رهگیری", value: "۵۸۳۹۲۰۱۷", copyable: "58392017" },
  { label: "کد تخفیف", value: null },
];
const dl = (extra: Record<string, unknown> = {}) => W("26rem", <DescriptionList title="سفارش ۱۴۰۵-۰۹۸۱" columns={2} variant="bordered" items={DL_ITEMS} {...extra} />);
FIXTURES["description-list"] = {
  anatomy: dl(),
  states: { bordered: dl(), plain: dl({ variant: "plain" }), vertical: dl({ layout: "vertical" }), focus: dl() },
  motion: { copy: dl() },
};

const PLACES = [
  { value: "teh", label: "تهران", children: [{ value: "teh-c", label: "تهران", children: [{ value: "d1", label: "منطقهٔ ۱" }, { value: "d2", label: "منطقهٔ ۲" }, { value: "d3", label: "منطقهٔ ۳" }] }, { value: "shem", label: "شمیرانات" }, { value: "rey", label: "ری" }] },
  { value: "isf", label: "اصفهان", children: [{ value: "isf-c", label: "اصفهان" }, { value: "kash", label: "کاشان" }] },
  { value: "fars", label: "فارس", children: [{ value: "shiraz", label: "شیراز" }] },
];
const casc = (extra: Record<string, unknown> = {}) => W("20rem", <Cascader label="محل تحویل" options={PLACES} levelLabels={["استان", "شهر", "منطقه"]} {...extra} />);
FIXTURES.cascader = {
  anatomy: <OpenList sel="input">{casc({ defaultValue: ["teh", "shem"] })}</OpenList>,
  states: { empty: casc(), value: casc({ defaultValue: ["isf", "kash"] }), focus: casc({ defaultValue: ["isf", "kash"] }), error: casc({ error: "محل تحویل را انتخاب کنید." }) },
  motion: {
    keyboard: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>{casc()}</div>,
    search: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>{casc()}</div>,
  },
};

const ORG = [
  { id: "sales", label: "فروش", children: [{ id: "east", label: "شرق کشور" }, { id: "west", label: "غرب کشور" }, { id: "online", label: "فروش آنلاین" }] },
  { id: "eng", label: "فنی", children: [{ id: "web", label: "وب" }, { id: "mobile", label: "موبایل" }] },
  { id: "hr", label: "منابع انسانی" },
];
const tsel = (extra: Record<string, unknown> = {}) => W("20rem", <TreeSelect label="واحدها" items={ORG} multiple defaultValue={["east", "west"]} defaultExpanded={["sales"]} {...extra} />);
FIXTURES["tree-select"] = {
  anatomy: <OpenList sel="input">{tsel()}</OpenList>,
  states: { single: tsel({ multiple: false, defaultValue: "web", label: "واحد" }), multiple: tsel(), focus: tsel(), error: tsel({ defaultValue: [], error: "دست‌کم یک واحد." }) },
  motion: { check: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>{tsel({ defaultValue: [] })}</div> },
};

const PERMS = [
  { key: "o.read", label: "دیدن سفارش‌ها" }, { key: "o.edit", label: "ویرایش سفارش‌ها" }, { key: "o.refund", label: "بازپرداخت", description: "با تأیید مدیر مالی" },
  { key: "p.read", label: "دیدن کالاها" }, { key: "p.edit", label: "ویرایش کالاها" }, { key: "u.manage", label: "مدیریت کاربران", disabled: true },
];
function TransferSelected() {
  useEffect(() => {
    const ul = document.querySelector<HTMLElement>("[data-lab-state=selected] [role=listbox]");
    if (!ul) return;
    ul.querySelectorAll<HTMLElement>("[role=option]").forEach((li, i) => i < 2 && li.click());
  }, []);
  return xfer();
}
const xfer = (extra: Record<string, unknown> = {}) => W("34rem", <TransferList aria-label="دسترسی‌های نقش" items={PERMS} defaultValue={["o.read", "p.read"]} titles={["همهٔ دسترسی‌ها", "دسترسی‌های نقش"]} height="11rem" {...extra} />);
FIXTURES["transfer-list"] = {
  anatomy: xfer(),
  states: { default: xfer(), selected: <TransferSelected />, focus: xfer(), disabled: xfer({ disabled: true }) },
  motion: { move: xfer() },
};

const FFIELDS: FilterField[] = [
  { name: "status", label: "وضعیت", type: "select", options: [{ value: "active", label: "فعال" }, { value: "pending", label: "در انتظار" }] },
  { name: "amount", label: "مبلغ", type: "money" },
  { name: "date", label: "تاریخ", type: "date" },
  { name: "city", label: "شهر", type: "text" },
];
const TWO = { combinator: "and" as const, rules: [{ field: "status", operator: "eq" as const, value: "active" }, { field: "amount", operator: "gt" as const, value: 10_000_000 }] };
const NESTED = { combinator: "and" as const, rules: [{ field: "amount", operator: "gt" as const, value: 10_000_000 }, { combinator: "or" as const, rules: [{ field: "city", operator: "eq" as const, value: "تهران" }, { field: "status", operator: "eq" as const, value: "pending" }] }] };
const fb = (extra: Record<string, unknown> = {}) => W("40rem", <FilterBuilder aria-label="فیلتر سفارش‌ها" fields={FFIELDS} {...extra} />);
FIXTURES["filter-builder"] = {
  anatomy: fb({ defaultValue: NESTED }),
  states: { empty: fb(), rules: fb({ defaultValue: TWO }), groups: fb({ defaultValue: NESTED }), focus: fb({ defaultValue: TWO }) },
  motion: { add: fb({ defaultValue: { combinator: "and", rules: [TWO.rules[0]] } }) },
};

const pane = (t: string) => <div style={{ display: "grid", placeItems: "center", blockSize: "100%", color: "var(--k-text-secondary)" }}>{t}</div>;
const split = () => <div style={{ inlineSize: "26rem", border: "1px solid var(--k-border-secondary)", borderRadius: "var(--k-radius-lg)", overflow: "hidden" }}><Splitter label="تقسیم فهرست و پیش‌نمایش" height="9rem">{pane("فهرست")}{pane("پیش‌نمایش")}</Splitter></div>;
FIXTURES.splitter = { anatomy: split(), states: { default: split(), focus: split() }, motion: { keyboard: split() } };

const sideItems = (current = "dash") => [
  { label: "داشبورد", href: "#", icon: <HomeIcon />, current: current === "dash" },
  { label: "صندوق ورودی", href: "#", icon: <InboxIcon />, badge: <Badge size="sm" tone="brand">۱۲</Badge> },
  { label: "مشتری‌ها", href: "#", icon: <UsersIcon /> },
  { label: "تنظیمات", href: "#", icon: <SettingsIcon /> },
];
const side = (collapsed = false) => W(collapsed ? "4rem" : "15rem", <SideNav collapsed={collapsed} sections={[{ label: "کار روزانه", items: sideItems() }]} />);
FIXTURES["side-nav"] = { anatomy: side(), states: { default: side(), collapsed: side(true), hover: side(), focus: side() }, motion: {} };

const NAV_LINKS = [{ label: "محصول", href: "#", current: true }, { label: "قیمت‌ها", href: "#" }, { label: "مستندات", href: "#" }];
const nav = (extra: Record<string, unknown> = {}) => W("46rem", <Navbar brand="کاشی" sticky={false} collapseBelow="sm" links={NAV_LINKS} actions={<Button size="sm" variant="primary">شروع</Button>} {...extra} />);
FIXTURES.navbar = { anatomy: nav(), states: { line: nav(), pill: nav({ variant: "pill" }) }, motion: { hover: nav() } };

function PasswordField({ initial = "" }: { initial?: string }) {
  const [v, setV] = useState(initial);
  return (
    <div style={{ display: "grid", gap: "var(--k-space-3)", inlineSize: "20rem" }}>
      <Input label="رمز عبور" type="password" value={v} onChange={(e) => setV(e.currentTarget.value)} />
      <PasswordStrength password={v} />
    </div>
  );
}
FIXTURES["password-strength"] = {
  anatomy: W("20rem", <PasswordStrength password="kashi2026" />),
  states: { weak: W("20rem", <PasswordStrength password="kashi" />), medium: W("20rem", <PasswordStrength password="kashi2026" />), strong: W("20rem", <PasswordStrength password="KashiUI2026!" />), persian: W("20rem", <PasswordStrength password="لشساه۲۰۲۶" />) },
  motion: { type: <PasswordField /> },
};

const ctxMenu = (
  <>
    <MenuItem icon={<Icon name="copy" />}>کپی</MenuItem>
    <MenuItem icon={<Icon name="edit" />}>تغییر نام</MenuItem>
    <MenuSeparator />
    <MenuItem icon={<TrashIcon />} tone="danger">حذف</MenuItem>
  </>
);
const area = <div style={{ display: "grid", placeItems: "center", inlineSize: "16rem", blockSize: "6rem", border: "1px dashed var(--k-border-primary)", borderRadius: "var(--k-radius-lg)", color: "var(--k-text-tertiary)" }} tabIndex={0}>گزارش-آذر.pdf</div>;
function OpenContext() {
  useEffect(() => {
    const a = document.querySelector<HTMLElement>("[data-lab=anatomy] .k-context-area");
    const r = a?.getBoundingClientRect();
    if (a && r) a.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: r.left + r.width * 0.7, clientY: r.top + r.height * 0.5 }));
  }, []);
  return <div style={{ ...ROOM, paddingBlockEnd: "10rem" }}><ContextMenu label="کارهای فایل" menu={ctxMenu}>{area}</ContextMenu></div>;
}
FIXTURES["context-menu"] = { anatomy: <OpenContext />, states: { open: <OpenContext /> }, motion: { keyboard: <div style={{ ...ROOM, alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}><ContextMenu label="کارهای فایل" menu={ctxMenu}>{area}</ContextMenu></div> } };

FIXTURES["file-upload"] = { anatomy: W("24rem", <FileUpload label="مدارک" />), states: { empty: W("24rem", <FileUpload label="مدارک" />) }, motion: {} };

const ie = () => <span style={{ fontSize: "var(--k-text-md)" }}>نام نمایشی: <InlineEdit label="نام نمایشی" defaultValue="سارا" /></span>;
FIXTURES["inline-edit"] = { anatomy: ie(), states: { view: ie(), hover: ie(), focus: ie() }, motion: { edit: ie() } };

const SUGG = ["کفش ورزشی", "کفش مجلسی", "کفش کوهنوردی", "کفی طبی"];
function Suggest() {
  const [q, setQ] = useState("");
  return W("22rem", <SearchSuggest label="جستجو در فروشگاه" placeholder="جستجو…" value={q} onChange={setQ} suggestions={q ? SUGG.filter((x) => x.startsWith(q)) : []} />);
}
FIXTURES["search-suggest"] = { anatomy: <Suggest />, states: { empty: <Suggest />, focus: <Suggest /> }, motion: { type: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}><Suggest /></div> } };

const SW = [{ value: "teal", label: "سبز کاشی", color: "#0b8077" }, { value: "saffron", label: "زعفرانی", color: "#f4b740" }, { value: "pom", label: "اناری", color: "#c0392b" }, { value: "ink", label: "مشکی", color: "#1f2430" }];
const sw2 = () => <SwatchGroup label="رنگ" options={SW} defaultValue={["teal"]} single />;
FIXTURES["swatch-group"] = { anatomy: sw2(), states: { default: sw2(), focus: sw2() }, motion: {} };

const ORDERS = [
  { id: "۱۲۴۵", customer: "عطیه عبائیان", total: 1_850_000, status: "ارسال شد" },
  { id: "۱۲۴۴", customer: "سپنتا پویا", total: 420_000, status: "در انتظار" },
  { id: "۱۲۴۳", customer: "مریم کریمی", total: 3_100_000, status: "تحویل شد" },
];
const ORDER_COLS = [
  { key: "id", header: "سفارش", sortable: true },
  { key: "customer", header: "مشتری", sortable: true },
  { key: "total", header: "مبلغ (تومان)", numeric: true, sortable: true, render: (r: (typeof ORDERS)[number]) => formatNumber(r.total) },
  { key: "status", header: "وضعیت" },
];
const table = (extra: Record<string, unknown> = {}) => W("34rem", <DataTable caption="سفارش‌های اخیر" columns={ORDER_COLS as never} rows={ORDERS} getRowId={(r: { id: string }) => r.id} {...extra} />);
FIXTURES.table = {
  anatomy: table(),
  states: { default: table(), selectable: table({ selectable: true, selected: ["۱۲۴۴"], onSelectedChange: () => {} }), empty: table({ rows: [], empty: "سفارشی پیدا نشد." }) },
  motion: { sort: table() },
};

const CODE = `npm i @kashi-ui/react @kashi-ui/css\nnpx kashi init --rtl`;
FIXTURES["code-block"] = { anatomy: W("26rem", <CodeBlock code={CODE} language="bash" />), states: { default: W("26rem", <CodeBlock code={CODE} language="bash" />) }, motion: {} };

FIXTURES["qr-code"] = {
  anatomy: <QRCode value="https://kashi.sepantapouya.com/pay/1245" aria-label="پرداخت سفارش ۱۲۴۵" />,
  states: { default: <QRCode value="https://kashi.sepantapouya.com/pay/1245" aria-label="پرداخت سفارش ۱۲۴۵" />, logo: <QRCode value="https://kashi.sepantapouya.com/pay/1245" aria-label="پرداخت سفارش ۱۲۴۵" logo={<WalletIcon />} /> },
  motion: {},
};

const thread = () => W("26rem",
  <ChatThread label="گفتگو با پشتیبانی">
    <ChatMessage from="user" time="۱۰:۱۲" status="read">سفارش ۱۲۴۵ کی می‌رسد؟</ChatMessage>
    <ChatMessage from="assistant" name="دستیار کاشی" copyText="فردا تحویل پست می‌شود." onFeedback={() => {}}>فردا تحویل پست می‌شود و کد رهگیری پیامک می‌شود.</ChatMessage>
    <TypingIndicator />
  </ChatThread>);
FIXTURES.chat = { anatomy: thread(), states: { thread: thread() }, motion: {} };

const composer = () => W("26rem", <ChatComposer onSend={() => {}} />);
FIXTURES["chat-composer"] = { anatomy: composer(), states: { empty: composer(), focus: composer() }, motion: { send: composer() } };

const NOW = new Date("2026-11-07T10:00:00+03:30");
const NOTES = [
  { id: "a", title: "سفارش ۱۲۴۵ ارسال شد", body: "کد رهگیری: ۷۷۱۲۰۴", time: new Date("2026-11-07T09:40:00+03:30"), tone: "success" as const, icon: <InboxIcon /> },
  { id: "b", title: "پرداخت تأیید شد", time: new Date("2026-11-07T08:10:00+03:30"), read: true, tone: "brand" as const, icon: <WalletIcon /> },
  { id: "c", title: "دعوت به پروژهٔ «فروشگاه»", time: new Date("2026-11-05T18:00:00+03:30"), read: true, icon: <UsersIcon /> },
];
const notes = () => W("24rem", <NotificationList items={NOTES} now={NOW} onReadAll={() => {}} />);
FIXTURES.notifications = { anatomy: notes(), states: { list: notes() }, motion: {} };

const LONG = "کاشی دیزاین‌سیستمی فارسی و راست‌به‌چپ است؛ هر کامپوننت در React، HTML و فیگما یکسان کار می‌کند.";
function StreamFlow() {
  const [go, setGo] = useState(false);
  return (
    <div style={{ display: "grid", gap: "var(--k-space-4)", inlineSize: "26rem" }}>
      <Button size="sm" data-target="" onClick={() => setGo(true)}>بنویس</Button>
      {go && <StreamingText text={LONG} speed={40} />}
    </div>
  );
}
FIXTURES["streaming-text"] = { anatomy: W("26rem", <StreamingText text={LONG} />), states: { done: W("26rem", <StreamingText text={LONG} />) }, motion: { stream: <StreamFlow /> } };

const color = () => W("20rem", <ColorPicker label="رنگ برند" defaultValue="#0b8077" />);
FIXTURES["color-picker"] = { anatomy: color(), states: { default: color(), focus: color() }, motion: {} };

/** تاریخ‌ها ثابت‌اند و ساعت آزمایشگاه روی ۱۶ آبان ۱۴۰۵ (۷ نوامبر ۲۰۲۶) قفل است */
const DAY = new Date("2026-11-07T12:00:00+03:30");
/** تقویم باز برای آناتومی */
function OpenPicker({ children }: { children: ReactNode }) {
  useEffect(() => { document.querySelector<HTMLButtonElement>("[data-lab=anatomy] .k-datepicker__toggle")?.click(); }, []);
  return <div style={{ paddingBlockEnd: "22rem" }}>{children}</div>;
}
const dp = (extra: Record<string, unknown> = {}) => W("18rem", <DatePicker label="تاریخ تحویل" defaultValue={DAY} holidays {...extra} />);
FIXTURES["fa-date-picker"] = {
  anatomy: <OpenPicker>{dp()}</OpenPicker>,
  states: { closed: dp(), focus: dp(), error: dp({ error: "تاریخ تحویل باید بعد از امروز باشد." }) },
  motion: { keyboard: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-4)" }}>{dp()}</div> },
};

const tp = () => W("14rem", <TimePicker label="ساعت جلسه" defaultValue="14:30" />);
FIXTURES["fa-time-picker"] = { anatomy: tp(), states: { value: tp(), focus: tp() }, motion: { clock: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-4)" }}>{tp()}</div> } };

const mp = () => W("18rem", <MonthPicker aria-label="ماه گزارش" defaultValue={{ year: 1405, month: 8 }} />);
FIXTURES["fa-month-picker"] = { anatomy: mp(), states: { default: mp(), focus: mp() }, motion: {} };

const otp = (extra: Record<string, unknown> = {}) => <OtpInput label="کد تأیید" length={5} {...extra} />;
FIXTURES["fa-otp"] = { anatomy: otp({ defaultValue: "48" }), states: { empty: otp(), filled: otp({ defaultValue: "48217" }), error: otp({ defaultValue: "48210", error: "کد درست نیست." }) }, motion: { type: otp() } };

FIXTURES["fa-money"] = {
  anatomy: <Money value={1_850_000} size="lg" />,
  states: { sizes: <div style={{ display: "grid", gap: "var(--k-space-3)", justifyItems: "start" }}><Money value={1_850_000} size="sm" /><Money value={1_850_000} /><Money value={1_850_000} size="lg" /></div> },
  motion: {},
};

FIXTURES["fa-bank-card"] = {
  anatomy: <BankCard number="6037991234567890" holder="عطیه عبائیان" />,
  states: { banks: <div style={{ display: "grid", gap: "var(--k-space-3)" }}><BankCard number="6104337912345678" holder="سپنتا پویا" /><BankCard number="6219861012345678" holder="مریم کریمی" /></div>, iban: <BankCard number="6037991234567890" iban="IR270170000000100324200001" holder="عطیه عبائیان" />, variants: <div style={{ display: "grid", gap: "var(--k-space-3)" }}><BankCard variant="damavand" number="6274121234567890" holder="سپنتا پویا" /><BankCard variant="banknote" number="6280231234567890" holder="مریم کریمی" /></div> },
  motion: {},
};

const pr = () => W("24rem", <PriceRange label="بازهٔ قیمت" min={0} max={10_000_000} step={100_000} defaultValue={[1_000_000, 5_000_000]} />);
FIXTURES["fa-price-range"] = { anatomy: pr(), states: { default: pr(), focus: pr() }, motion: {} };

FIXTURES["fa-countdown"] = {
  anatomy: <Countdown seconds={2 * 3600 + 15 * 60 + 42} />,
  states: { clock: <Countdown seconds={15 * 60 + 42} />, blocks: <Countdown seconds={2 * 86400 + 5 * 3600 + 30 * 60} variant="blocks" /> },
  motion: {},
};

FIXTURES["fa-date-tile"] = {
  anatomy: <DateTile date={DAY} holidays size="lg" />,
  states: { sizes: <div style={{ display: "flex", gap: "var(--k-space-3)", alignItems: "end" }}><DateTile date={DAY} size="sm" /><DateTile date={DAY} /><DateTile date={DAY} size="lg" /></div> },
  motion: {},
};

const receipt = (status: "success" | "failed") => W("22rem",
  <PaymentReceipt status={status} amount={1_850_000} merchant="فروشگاه نارون" trackingCode="771204551" cardNumber="6037991234567890" date={DAY} />);
FIXTURES["fa-receipt"] = { anatomy: receipt("success"), states: { success: receipt("success"), failed: receipt("failed") }, motion: {} };

const hours = () => W("26rem", <BusinessHours label="ساعت کاری" />);
FIXTURES["fa-business-hours"] = { anatomy: hours(), states: { week: hours() }, motion: {} };

const appt = () => W("26rem", <AppointmentPicker label="نوبت مشاوره" start={DAY} />);
FIXTURES["fa-appointment"] = { anatomy: appt(), states: { default: appt(), focus: appt() }, motion: { keyboard: appt() } };

FIXTURES["fa-address"] = { anatomy: W("26rem", <AddressForm />), states: { empty: W("26rem", <AddressForm />) }, motion: {} };

/** داده‌ی ثابت: الگوی تکرارشونده، بدون تصادف */
const HEAT = Object.fromEntries(Array.from({ length: 365 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 2, 21 + i));
  return [d.toISOString().slice(0, 10), (i * 7 + (i % 5) * 3) % 9];
}));
FIXTURES["fa-activity-heatmap"] = { anatomy: W("40rem", <ActivityHeatmap year={1405} data={HEAT} />), states: { year: W("40rem", <ActivityHeatmap year={1405} data={HEAT} />) }, motion: {} };

const range = (extra: Record<string, unknown> = {}) => W("20rem", <DateRangePicker label="بازهٔ گزارش" {...extra} />);
FIXTURES["fa-date-range"] = {
  anatomy: range({ defaultValue: { start: DAY, end: new Date("2026-11-14T12:00:00+03:30") } }),
  states: { empty: range(), value: range({ defaultValue: { start: DAY, end: new Date("2026-11-14T12:00:00+03:30") } }), focus: range() },
  motion: {},
};

const prov = () => W("18rem", <ProvinceSelect label="استان یا شهر" />);
FIXTURES["fa-province"] = { anatomy: prov(), states: { empty: prov(), focus: prov() }, motion: { search: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-4)" }}>{prov()}</div> } };

FIXTURES["fa-input"] = {
  anatomy: W("18rem", <NationalIdInput label="کد ملی" defaultValue="0084575948" />),
  states: {
    national: W("18rem", <NationalIdInput label="کد ملی" defaultValue="0084575948" />),
    error: W("18rem", <NationalIdInput label="کد ملی" defaultValue="0084575949" error="کد ملی درست نیست." />),
    mobile: W("18rem", <MobileInput label="شمارهٔ موبایل" defaultValue="09121234567" />),
  },
  motion: {},
};

FIXTURES["fa-text-fix"] = { anatomy: W("20rem", <KeyboardFixInput label="جستجو" defaultValue="sghl" />), states: { suggest: W("20rem", <KeyboardFixInput label="جستجو" defaultValue="sghl" />) }, motion: {} };

const MAP = { "تهران": 92, "اصفهان": 71, "فارس": 64, "خراسان رضوی": 80, "آذربایجان شرقی": 55, "خوزستان": 47, "گیلان": 38, "مازندران": 44, "کرمان": 33 };
FIXTURES["fa-iran-map"] = { anatomy: W("24rem", <IranMap label="فروش به تفکیک استان" data={MAP} />), states: { data: W("24rem", <IranMap label="فروش به تفکیک استان" data={MAP} />) }, motion: {} };

/** پس از hydrate روی اولین «sel» داخل بخش نمایش‌داده‌شده کلیک می‌کند (برای باز بودن پنجره در عکس) */
function Clicked({ sel, children }: { sel: string; children: ReactNode }) {
  useEffect(() => {
    const t = setTimeout(() => document.querySelector<HTMLElement>(`[data-lab] ${sel}`)?.click(), 50);
    return () => clearTimeout(t);
  }, [sel]);
  return <>{children}</>;
}

FIXTURES["bottom-sheet"] = {
  anatomy: <Clicked sel="button"><BottomSheetDemo /></Clicked>,
  states: { open: <Clicked sel="button"><BottomSheetDemo /></Clicked> },
  motion: { open: <BottomSheetDemo /> },
};
FIXTURES.carousel = { anatomy: W("26rem", <CarouselDemo />), states: { default: W("26rem", <CarouselDemo />) }, motion: { keyboard: W("26rem", <CarouselDemo />) } };
FIXTURES.charts = {
  anatomy: W("28rem", <BarChartDemo />),
  states: { bars: W("28rem", <BarChartDemo />), line: W("28rem", <LineChartDemo />), pie: W("28rem", <PieDemo />), list: W("28rem", <BarListDemo />) },
  motion: {},
};
FIXTURES["command-palette"] = {
  anatomy: <Clicked sel="button"><CommandDemo /></Clicked>,
  states: { open: <Clicked sel="button"><CommandDemo /></Clicked> },
  motion: { search: <CommandDemo /> },
};
FIXTURES.form = { anatomy: W("24rem", <Clicked sel="button[type=submit]"><FormDemo /></Clicked>), states: { errors: W("24rem", <Clicked sel="button[type=submit]"><FormDemo /></Clicked>) }, motion: {} };
FIXTURES.gallery = { anatomy: W("26rem", <GalleryMaxDemo />), states: { grid: W("26rem", <GalleryDemo />) }, motion: {} };
FIXTURES.kanban = { anatomy: W("46rem", <KanbanDemo />), states: { board: W("46rem", <KanbanDemo />) }, motion: { keyboard: W("46rem", <KanbanDemo />) } };
FIXTURES["rich-text"] = { anatomy: W("30rem", <RichTextDemo />), states: { default: W("30rem", <RichTextDemo />) }, motion: {} };
FIXTURES.scheduler = { anatomy: W("46rem", <SchedulerDemo />), states: { week: W("46rem", <SchedulerDemo />) }, motion: {} };
FIXTURES.sortable = { anatomy: W("22rem", <SortableDemo />), states: { list: W("22rem", <SortableDemo />), focus: W("22rem", <SortableDemo />) }, motion: { keyboard: W("22rem", <SortableDemo />) } };
FIXTURES.tour = {
  anatomy: <Clicked sel=".k-btn--primary"><TourDemo /></Clicked>,
  states: { step: <Clicked sel=".k-btn--primary"><TourDemo /></Clicked> },
  motion: { steps: <TourDemo /> },
};

// ———————————————— ابزارهای ایرانی و کامپوننت‌های حرفه‌ای (۲.۲۵)
/** data-target را بعد از رندر روی یک بخش داخلی می‌گذارد (کامپوننت خودش این ویژگی را به آن بخش نمی‌دهد) */
let markN = 0;
function Mark({ sel, children }: { sel: string; children: ReactNode }) {
  const [id] = useState(() => `mark-${++markN}`);
  useEffect(() => {
    const set = () => document.querySelector(`[data-mark="${id}"] ${sel}`)?.setAttribute("data-target", "");
    set();
    const t = setTimeout(set, 30);
    return () => clearTimeout(t);
  }, [id, sel]);
  return <div data-mark={id}>{children}</div>;
}
const gd = (m: number, d: number) => new Date(2026, m - 1, d);
const GANTT: GanttTask[] = [
  { id: "a", name: "پژوهش کاربر", start: gd(11, 2), end: gd(11, 5), progress: 100, color: "var(--k-nemoodar-1)" },
  { id: "b", name: "طراحی رابط", start: gd(11, 6), end: gd(11, 11), progress: 60, color: "var(--k-nemoodar-2)", dependsOn: ["a"] },
  { id: "c", name: "پیاده‌سازی", start: gd(11, 12), end: gd(11, 18), progress: 10, color: "var(--k-nemoodar-3)", dependsOn: ["b"] },
  { id: "d", name: "انتشار", start: gd(11, 20), end: gd(11, 20), milestone: true, color: "var(--k-nemoodar-5)", dependsOn: ["c"] },
];
function GanttLab({ editable = true }: { editable?: boolean }) {
  const [tasks, setTasks] = useState(GANTT);
  // پهنای روز کوچک‌تر تا همهٔ کارها در قاب ۴۴rem جا شوند
  return (
    <div style={{ "--k-gantt-day": "1.55rem", "--k-gantt-label-width": "9rem" } as CSSProperties}>
      <Gantt tasks={tasks} today={gd(11, 7)} from={gd(11, 1)} to={gd(11, 21)} label="برنامهٔ پروژه"
        onTaskChange={editable ? (t, c) => setTasks((l) => l.map((x) => (x.id === t.id ? { ...x, ...c } : x))) : undefined} />
    </div>
  );
}
FIXTURES.gantt = {
  anatomy: W("44rem", <GanttLab />),
  states: { default: W("44rem", <GanttLab />), readonly: W("44rem", <GanttLab editable={false} />), focus: W("44rem", <Mark sel=".k-gantt__bar"><GanttLab /></Mark>) },
  motion: { keyboard: W("44rem", <GanttLab />) },
};

const sig = (props: Record<string, unknown> = {}) => W("26rem", <SignaturePad label="امضای قرارداد" required {...props} />);
function TypedSignature() {
  useEffect(() => {
    const t = setTimeout(() => {
      document.querySelector<HTMLElement>("[data-lab-state=typed] [role=radio]:last-child")?.click();
      setTimeout(() => {
        const input = document.querySelector<HTMLInputElement>("[data-lab-state=typed] .k-signature__typed-input");
        if (!input) return;
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "عطیه عبائیان");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }, 60);
    }, 50);
    return () => clearTimeout(t);
  }, []);
  return sig();
}
FIXTURES["signature-pad"] = {
  anatomy: sig({ defaultStrokes: [[[0.12, 0.6, 0.5], [0.2, 0.35, 0.5], [0.28, 0.62, 0.4], [0.36, 0.3, 0.5], [0.46, 0.6, 0.45], [0.56, 0.4, 0.5], [0.68, 0.58, 0.4], [0.82, 0.45, 0.5]]] }),
  states: { empty: sig(), typed: <TypedSignature />, error: sig({ error: "برای ثبت قرارداد امضا لازم است." }), disabled: sig({ disabled: true }) },
  motion: { type: W("26rem", <Mark sel=".k-signature__mode:last-child"><SignaturePad label="امضای قرارداد" /></Mark>) },
};
const CROP_SRC = "/og.png";
FIXTURES["image-cropper"] = {
  anatomy: W("24rem", <ImageCropper src={CROP_SRC} alt="تصویر نمونه" shape="circle" defaultValue={{ zoom: 1.3 }} />),
  states: {
    circle: W("24rem", <ImageCropper src={CROP_SRC} alt="تصویر نمونه" shape="circle" />),
    wide: W("24rem", <ImageCropper src={CROP_SRC} alt="تصویر نمونه" aspect={16 / 9} />),
    focus: W("24rem", <div><ImageCropper src={CROP_SRC} alt="تصویر نمونه" shape="circle" /></div>),
  },
  motion: { keyboard: W("24rem", <ImageCropper src={CROP_SRC} alt="تصویر نمونه" shape="circle" />) },
};

const VL_ITEMS = Array.from({ length: 10000 }, (_, i) => `مخاطب ${formatNumber(i + 1)}`);
const vlist = () => W("22rem", (
  <VirtualList items={VL_ITEMS} estimateSize={44} fixedSize height="15rem" label="۱۰٬۰۰۰ مخاطب"
    renderItem={(t) => <div style={{ padding: "0.625rem 1rem", borderBlockEnd: "1px solid var(--k-border-secondary)" }}>{t}</div>} />
));
FIXTURES["virtual-list"] = { anatomy: vlist(), states: { default: vlist() }, motion: { scroll: vlist() } };

const post = (n: number) => <div key={n} className="k-card" style={{ padding: "0.75rem 1rem" }}>خبر شمارهٔ {formatNumber(n)}</div>;
const inf = (props: Record<string, unknown>) => W("22rem", <InfiniteScroll hasMore onLoadMore={() => {}} label="خبرها" {...props}>{[1, 2].map(post)}</InfiniteScroll>);
FIXTURES["infinite-scroll"] = {
  anatomy: W("22rem", <div style={{ display: "grid", gap: "0.75rem" }}>{inf({ loading: true })}{inf({ error: true })}</div>),
  states: { loading: inf({ loading: true }), error: inf({ error: true }), end: inf({ hasMore: false }), button: inf({ mode: "button" }) },
  motion: {},
};

const INV = {
  number: "۱۴۰۵-۰۴۷", date: gd(11, 30),
  seller: { name: "شرکت کاشی", economicCode: "10380284790" },
  buyer: { name: "فروشگاه آفتاب", economicCode: "10103265743" },
  items: [{ description: "طراحی رابط کاربری", quantity: 40, unitPrice: 4_500_000, discount: 5_000_000 }],
};
FIXTURES["fa-invoice"] = {
  anatomy: W("34rem", <Invoice {...INV} buyer={{ name: "فروشگاه آفتاب" }} />),
  states: {
    official: W("34rem", <Invoice {...INV} taxId="A11B22C33D44E55F66G777" printButton={false} />),
    proforma: W("34rem", <Invoice {...INV} variant="proforma" validUntil={gd(12, 15)} signatures={false} printButton={false} />),
  },
  motion: {},
};

/* ---------- نوار پیمایش، فهرست، دکمه‌های دوبخشی و شناور، گیج، حلقه‌ها، چرخ، معرفی شخص، برچسب و پیوند ---------- */

/** منو یا پنجره را پس از ساخته شدن باز می‌کند تا در عکس دیده شود */
function Opened({ sel, children, style }: { sel: string; children: ReactNode; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>(sel)?.click();
  }, [sel]);
  return <div ref={ref} style={style}>{children}</div>;
}

/** جای شماره‌های آناتومی بالا و پایین نمونه‌های کوتاه و پهن */
const air = (node: ReactNode, pad = "3rem") => <div style={{ paddingBlock: pad }}>{node}</div>;

const navItems = (off = false) => [
  { value: "home", label: "خانه", icon: ic(P.home), activeIcon: ic(P.home, true) },
  { value: "search", label: "جستجو", icon: ic(P.search) },
  { value: "cart", label: "سبد خرید", icon: ic(P.cart), badge: 3 },
  { value: "me", label: "حساب من", icon: ic(P.user), activeIcon: ic(P.user, true), badge: true as const, disabled: off },
];
const bar = (props: Record<string, unknown> = {}, off = false) => W("24rem", <NavigationBar defaultValue="home" items={navItems(off)} {...props} />);
FIXTURES["navigation-bar"] = {
  anatomy: air(bar()),
  states: { always: bar(), selected: bar({ labels: "selected" }), never: bar({ labels: "never" }), focus: bar(), disabled: bar({}, true) },
  motion: { switch: bar(), label: bar({ labels: "selected" }) },
};

const PEOPLE = [["عطیه عبائیان", "فایل نهایی را فرستادم.", "۱۰:۲۴"], ["سپنتا پویا", "جلسه به ساعت ۱۶ منتقل شد.", "۹:۴۰"], ["پشتیبانی کاشی", "درخواست شما ثبت شد.", "دیروز"]];
const chatRow = ([name, text, time]: string[], props: Record<string, unknown> = {}) => (
  <ListItem key={name} leading={<Avatar name={name} color="auto" aria-hidden="true" />} title={name} description={text} trailing={time} onClick={() => {}}
    actions={[{ label: "بایگانی", icon: ic(P.archive), onSelect: () => {} }]} onDelete={() => {}} {...props} />
);
const chats = (n = 1, props: Record<string, unknown> = {}) => W("24rem", <List variant="card" header={n > 1 ? "پیام‌ها" : undefined} aria-label="پیام‌ها">{PEOPLE.slice(0, n).map((c) => chatRow(c, props))}</List>);
function ChatFlow() {
  const [rows, setRows] = useState(PEOPLE);
  return W("24rem", <List variant="card" aria-label="پیام‌ها">{rows.map((c) => chatRow(c, { onDelete: () => setRows((r) => r.filter((x) => x !== c)) }))}</List>);
}
FIXTURES.list = {
  anatomy: air(chats(2)),
  states: { default: chats(), hover: chats(), focus: chats(), open: <Opened sel=".k-list__more">{chats()}</Opened>, selected: chats(1, { selected: true }), disabled: chats(1, { disabled: true, actions: undefined, onDelete: undefined }) },
  motion: { swipe: <ChatFlow />, keyboard: <ChatFlow /> },
};

const publishMenu = (
  <>
    <MenuItem>انتشار زمان‌بندی‌شده…</MenuItem>
    <MenuItem>ذخیرهٔ پیش‌نویس</MenuItem>
    <SubMenu label="انتشار در"><MenuItem>وبلاگ</MenuItem><MenuItem>کانال تلگرام</MenuItem></SubMenu>
  </>
);
const publish = (props: Record<string, unknown> = {}) => <SplitButton menu={publishMenu} menuLabel="گزینه‌های انتشار" {...props}>انتشار</SplitButton>;
FIXTURES["split-button"] = {
  anatomy: <Opened sel="[aria-haspopup=menu]" style={{ ...ROOM, justifyContent: "center", paddingBlock: "3rem 12rem" }}>{publish()}</Opened>,
  states: { primary: publish(), secondary: publish({ variant: "secondary" }), outline: publish({ variant: "outline" }), hover: publish(), focus: publish(), loading: publish({ loading: true }), disabled: publish({ disabled: true }) },
  motion: { menu: <div style={{ ...ROOM, alignSelf: "start", paddingBlockStart: "var(--k-space-6)" }}>{publish()}</div> },
};

const fabMenu = <FabMenu icon={ic(P.plus)} label="افزودن"><MenuItem icon={ic(P.card)}>فاکتور تازه</MenuItem><MenuItem icon={ic(P.box)}>کالای تازه</MenuItem></FabMenu>;
const fab = (props: Record<string, unknown> = {}) => <Fab icon={ic(P.plus)} label="سفارش تازه" {...props} />;
const fabRoom = { display: "flex", justifyContent: "flex-end", inlineSize: "14rem", paddingBlockStart: "8rem" } as const;
FIXTURES.fab = {
  anatomy: fab({ extended: true }),
  states: { primary: fab(), hover: fab(), focus: fab(), pressed: fab(), secondary: fab({ variant: "secondary" }), surface: fab({ variant: "surface", size: "sm" }), disabled: fab({ disabled: true }), menu: <Opened sel=".k-fab" style={fabRoom}>{fabMenu}</Opened> },
  motion: { menu: <div style={{ ...fabRoom, inlineSize: "18rem", alignSelf: "end", paddingBlockEnd: "var(--k-space-6)" }}>{fabMenu}</div> },
};

// ---- ورود اکسل، گزارش، بارکد و صدا
const IMPORT_FIELDS: ImportField[] = [{ key: "name", label: "نام", required: true }, { key: "nid", label: "کد ملی", type: "nationalId", required: true, unique: true }, { key: "unit", label: "واحد", type: "select", options: ["فروش", "فنی"] }];
/** ورود داده در یک گام مشخص؛ فایل همان‌جا ساخته و به ورودی داده می‌شود */
function ImportAt({ step, bad = true }: { step: 1 | 2; bad?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const input = ref.current?.querySelector<HTMLInputElement>("input[type=file]");
    if (!input) return;
    const box = new DataTransfer();
    box.items.add(new File([toXlsx(["نام", "کدملی", "واحد"], [["نرگس کریمی", "0013542419", "فروش"], ["سامان راد", bad ? "0499370898" : "0499370899", "فنی"]]) as BlobPart], "کارکنان.xlsx"));
    input.files = box.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    if (step === 1) return;
    const id = setInterval(() => { const next = ref.current?.querySelector<HTMLElement>(".k-import__map ~ .k-import__actions .k-btn--primary"); if (next) { next.click(); clearInterval(id); setTimeout(() => (document.activeElement as HTMLElement | null)?.blur(), 60); } }, 30);
    return () => clearInterval(id);
  }, [step, bad]);
  return <div ref={ref} data-target="" style={{ inlineSize: "38rem" }}><DataImport fields={IMPORT_FIELDS} onImport={() => {}} /></div>;
}
FIXTURES["data-import"] = {
  anatomy: <ImportAt step={2} />,
  states: { file: <div style={{ inlineSize: "34rem" }}><DataImport fields={IMPORT_FIELDS} onImport={() => {}} /></div>, columns: <ImportAt step={1} />, good: <ImportAt step={2} bad={false} /> },
  motion: { fix: <ImportAt step={2} /> },
};

const PIVOT = { data: SALES, fields: [{ key: "category", label: "دسته" }, { key: "product", label: "کالا" }, { key: "city", label: "شهر" }, { key: "month", label: "ماه", order: ["فروردین", "اردیبهشت", "خرداد"] }, { key: "qty", label: "تعداد", kind: "measure" as const }], caption: "تعداد فروش بهار", defaultLayout: { rows: ["category", "product"], columns: ["month"], values: ["qty"] } };
const wide = (node: ReactNode, w = "36rem") => <div style={{ inlineSize: w }}>{node}</div>;
FIXTURES["pivot-table"] = {
  anatomy: wide(<PivotTable {...PIVOT} />),
  states: {
    default: wide(<PivotTable {...PIVOT} />), collapsed: wide(<PivotTable {...PIVOT} defaultExpanded={false} />),
    multi: wide(<PivotTable {...PIVOT} defaultLayout={{ rows: ["city"], values: [{ key: "qty" }, { key: "product", aggregate: "distinct", label: "کالای متفاوت" }] }} />), empty: wide(<PivotTable {...PIVOT} data={[]} />),
  },
  motion: { toggle: wide(<PivotTable {...PIVOT} />, "40rem") },
};

const TEAM: OrgNode[] = [{ id: "ceo", name: "نرگس کریمی", title: "مدیرعامل", children: [{ id: "cto", name: "سامان راد", title: "مدیر فنی", children: [{ id: "fe", name: "مینا صدر", title: "فرانت‌اند" }, { id: "be", name: "کیان نوری", title: "بک‌اند" }] }, { id: "cfo", name: "رضا فرهمند", title: "مدیر مالی" }] }];
FIXTURES["org-chart"] = {
  anatomy: wide(<OrgChart items={TEAM} />, "43rem"),
  states: {
    collapsed: wide(<OrgChart items={TEAM} defaultCollapsed={["cto"]} />, "41rem"), selected: wide(<OrgChart items={TEAM} defaultCollapsed={["cto"]} onSelect={() => {}} defaultSelected="cfo" />, "41rem"),
    list: wide(<OrgChart items={TEAM} layout="list" />, "20rem"), focus: wide(<OrgChart items={TEAM} defaultCollapsed={["ceo"]} />, "20rem"),
  },
  motion: { toggle: wide(<OrgChart items={TEAM} />, "43rem") },
};

FIXTURES.barcode = {
  anatomy: <Barcode value="626000000001" format="ean13" />,
  states: { ean13: <Barcode value="626000000001" format="ean13" />, ean8: <Barcode value="9638507" format="ean8" />, code128: <Barcode value="KSH-1405-0231" />, bare: <Barcode value="KSH-1405-0231" showText={false} />, invalid: <Barcode value="6260000000018" format="ean13" /> },
  motion: {},
};

const scanner = (state: "live" | "error") => (
  <div className="k-scanner" data-state={state === "live" ? "live" : "idle"} style={{ inlineSize: "24rem" }}>
    <div className="k-scanner__stage" style={state === "live" ? { background: "#4b5058" } : undefined}>
      {state === "live" ? <><span style={{ placeSelf: "center", opacity: 0.85 }}><Barcode value="626000000001" format="ean13" /></span><span className="k-scanner__frame" /></> : <div className="k-scanner__start"><Button variant="primary">روشن کردن دوربین</Button></div>}
    </div>
    <p className={`k-hint k-scanner__status${state === "error" ? " k-hint--error" : ""}`}>{state === "live" ? "بارکد را داخل کادر بگیرید." : "اجازهٔ دوربین داده نشد. در تنظیمات مرورگر برای این سایت روشنش کنید."}</p>
  </div>
);
FIXTURES["barcode-scanner"] = {
  anatomy: wide(<BarcodeScanner onScan={() => {}} />, "28rem"),
  states: { idle: wide(<BarcodeScanner onScan={() => {}} />, "24rem"), live: scanner("live"), error: scanner("error") },
  motion: {},
};

function Player(props: Partial<AudioPlayerProps>) {
  const src = useMelody();
  return wide(<AudioPlayer src={src} title="پیام صوتی نرگس" duration={8} {...props} />, "24rem");
}
FIXTURES["audio-player"] = {
  anatomy: <Player peaks={WAVE} />,
  states: { bar: <Player />, wave: <Player peaks={WAVE} />, bare: <Player title={undefined} aria-label="پیام صوتی" rates={[]} peaks={WAVE.slice(0, 32)} />, focus: <Player peaks={WAVE} /> },
  motion: { play: <Player peaks={WAVE} /> },
};

/** میکروفن در دستگاه عکس‌برداری نیست؛ همان نشانه‌گذاری حالت ضبط */
const recorder = (paused: boolean) => wide(
  <div className="k-recorder" data-state={paused ? "paused" : "recording"}>
    <Button size="sm" variant="tertiary" iconOnly aria-label="لغو ضبط">{ic("m5 5 10 10M15 5 5 15")}</Button><span className="k-recorder__dot" style={{ animation: "none" }} /><bdi className="k-recorder__time" dir="ltr">۰:۱۸</bdi>
    <svg className="k-recorder__wave" viewBox="0 0 119 32" preserveAspectRatio="none" aria-hidden="true"><path d={wavePath(WAVE.slice(0, 40))} /></svg>
    <Button size="sm">{paused ? "ادامه" : "مکث"}</Button><Button size="sm" variant="primary">پایان</Button>
  </div>, "28rem");
FIXTURES["audio-recorder"] = {
  anatomy: wide(<AudioRecorder label="توضیح صوتی" maxDuration={120} />, "26rem"),
  states: { idle: wide(<AudioRecorder label="توضیح صوتی" maxDuration={120} />, "22rem"), recording: recorder(false), paused: recorder(true), error: wide(<AudioRecorder label="توضیح صوتی" error="اجازهٔ میکروفن داده نشد." />, "22rem"), disabled: wide(<AudioRecorder label="توضیح صوتی" disabled />, "22rem") },
  motion: {},
};

const gauge = (value: number, props: Record<string, unknown> = {}) => <Gauge label="مصرف پردازنده" value={value} unit="درصد" warning={70} critical={90} {...props} />;
function GaugeFlow() {
  const [i, setI] = useState(0);
  return <div style={{ display: "grid", justifyItems: "center", gap: "var(--k-space-4)" }}>{gauge([42, 76, 94, 42][i])}<Button size="sm" data-target="" onClick={() => setI((x) => (x + 1) % 4)}>اندازه‌گیری دوباره</Button></div>;
}
FIXTURES.gauge = {
  anatomy: gauge(68, { size: "lg" }),
  states: { ok: gauge(42), warning: gauge(76), critical: gauge(94), low: gauge(15, { label: "شارژ باتری", warning: 40, critical: 20 }), half: gauge(58, { shape: "half" }) },
  motion: { change: <GaugeFlow /> },
};

const goals = (a: number, b: number, c: number) => [
  { label: "قدم", value: a, max: 10000 },
  { label: "ورزش", value: b, max: 30, format: (n: number) => `${toFaDigits(n)} دقیقه` },
  { label: "آب", value: c, max: 8, format: (n: number) => `${toFaDigits(n)} لیوان` },
];
function RingsFlow() {
  const [i, setI] = useState(0);
  return <div style={{ display: "grid", justifyItems: "center", gap: "var(--k-space-4)" }}><ActivityRings aria-label="فعالیت امروز" rings={[goals(900, 4, 1), goals(6200, 18, 5), goals(10000, 30, 8)][i]} /><Button size="sm" data-target="" onClick={() => setI((x) => (x + 1) % 3)}>چند ساعت بعد</Button></div>;
}
FIXTURES["activity-rings"] = {
  anatomy: air(<ActivityRings rings={goals(7400, 25, 4)} />),
  states: {
    side: <ActivityRings rings={goals(7400, 25, 4)} />,
    bottom: <ActivityRings legend="bottom" rings={goals(7400, 25, 4)} />,
    center: <ActivityRings legend="hidden" rings={goals(7400, 25, 4)}>۷۴٪</ActivityRings>,
    done: <ActivityRings rings={goals(12400, 45, 8)} />,
    empty: <ActivityRings rings={goals(0, 0, 0)} />,
  },
  motion: { progress: <RingsFlow /> },
};

const kilo = Array.from({ length: 60 }, (_, i) => ({ value: String(i + 40), label: toFaDigits(i + 40) }));
const tenth = Array.from({ length: 10 }, (_, i) => ({ value: String(i), label: toFaDigits(i) }));
const dateWheel = (props: Record<string, unknown> = {}) => <DateWheelPicker aria-label="تاریخ تولد" defaultValue={toGregorian(1375, 4, 18)} min={toGregorian(1310, 1, 1)} max={toGregorian(1405, 12, 29)} {...props} />;
FIXTURES["wheel-picker"] = {
  anatomy: air(dateWheel(), "1.5rem"),
  states: {
    date: dateWheel({ visible: 3 }),
    time: <TimeWheelPicker aria-label="ساعت" defaultValue="14:30" step={5} visible={3} />,
    decimal: <WheelPicker aria-label="وزن" dir="ltr" separator="٫" visible={3} value={{ kg: "68", g: "5" }} onChange={() => {}} columns={[{ key: "kg", label: "کیلوگرم", options: kilo }, { key: "g", label: "دهم کیلوگرم", options: tenth }]} />,
    focus: dateWheel({ visible: 3 }),
    disabled: dateWheel({ visible: 3, disabled: true }),
  },
  motion: { spin: dateWheel(), keyboard: dateWheel() },
};

const who = (props: Record<string, unknown> = {}) => <Persona name="عطیه عبائیان" secondary="مدیر محصول" status="online" {...props} />;
FIXTURES.persona = {
  anatomy: who({ size: "lg" }),
  states: { sm: who({ size: "sm" }), md: who(), lg: who({ size: "lg", vertical: true, tertiary: "تهران، از ۱۴۰۲" }), hover: who({ href: "#" }), focus: who({ href: "#" }) },
  motion: {},
};

const owner = (props: Record<string, unknown> = {}) => (
  <div style={{ display: "grid", gap: "var(--k-space-2)", inlineSize: "20rem" }}>
    <InfoLabel htmlFor="spec-owner" info={<>نامی که بانک برای این شبا ثبت کرده است. <Link href="#">راهنما</Link></>} {...props}>نام صاحب حساب</InfoLabel>
  </div>
);
FIXTURES["info-label"] = {
  anatomy: <Opened sel=".k-info-label__button" style={{ inlineSize: "30rem", paddingInlineStart: "3rem", paddingBlock: "3rem 8rem" }}>{owner()}</Opened>,
  states: { default: owner(), required: owner({ required: true }), hover: owner(), focus: owner() },
  motion: { open: <div style={{ alignSelf: "start", paddingBlockStart: "var(--k-space-8)" }}>{owner({ required: true })}</div> },
};

const alone = (props: Record<string, unknown> = {}) => <Link href="#" variant="standalone" {...props}>همهٔ سفارش‌ها</Link>;
FIXTURES.link = {
  anatomy: (
    <div style={{ display: "grid", gap: "var(--k-space-8)", justifyItems: "center", paddingBlock: "3rem" }}>
      <p style={{ margin: 0 }}>با ثبت سفارش، <Link href="#">شرایط استفاده</Link> و <Link variant="subtle" href="#">حریم خصوصی</Link> را می‌پذیرید.</p>
      <Link variant="standalone" external href="#">نماد اعتماد</Link>
    </div>
  ),
  states: {
    inline: <p style={{ margin: 0 }}>متن <Link href="#">شرایط استفاده</Link> را بخوانید.</p>,
    standalone: alone(), hover: alone(), focus: alone(), external: alone({ external: true }), disabled: alone({ disabled: true }),
  },
  motion: {},
};

// ---- دستیار هوش مصنوعی و فروشگاه
const later = (ms: number) => () => new Promise<void>((r) => setTimeout(r, ms));
FIXTURES.reasoning = {
  anatomy: wide(<Reasoning steps={THOUGHTS} seconds={6} defaultOpen />, "24rem"),
  states: {
    thinking: wide(<Reasoning thinking steps={[THOUGHTS[0], { ...THOUGHTS[1], status: "running" }, { ...THOUGHTS[2], status: "pending" }]} />, "20rem"), done: wide(<Reasoning steps={THOUGHTS} seconds={6} />, "20rem"),
    open: wide(<Reasoning steps={THOUGHTS} seconds={6} defaultOpen />, "20rem"), error: wide(<Reasoning defaultOpen seconds={72} steps={[THOUGHTS[0], { title: "پیدا کردن قانون بازگشت", status: "error", detail: "صفحه باز نشد." }]} />, "20rem"), focus: wide(<Reasoning steps={THOUGHTS} seconds={6} />, "20rem"),
  },
  motion: { toggle: wide(<Reasoning steps={THOUGHTS} seconds={6} />, "24rem") },
};
const six = [...SOURCES, ...SOURCES];
FIXTURES.sources = {
  anatomy: wide(<><p style={{ margin: "0 0 1rem" }}>تا ۷ روز می‌توانید برگردانید<Citation index={1} source={SOURCES[0]} />.</p><Sources items={SOURCES} /></>, "34rem"),
  states: { cards: wide(<Sources items={SOURCES} />, "30rem"), list: wide(<Sources items={SOURCES} layout="list" />, "26rem"), more: wide(<Sources items={six} max={3} />, "30rem"), focus: wide(<Sources items={SOURCES.slice(0, 2)} />, "22rem") },
  motion: {},
};
const TOOL = { name: "جستجوی سفارش", tool: "find_order", input: { order: 1248 }, output: { status: "delivered", items: 3 }, seconds: 0.8 };
FIXTURES["tool-call"] = {
  anatomy: wide(<ToolCall {...TOOL} defaultOpen />, "30rem"),
  states: {
    waiting: wide(<ToolCall name="ثبت بازگشت" status="waiting" />, "24rem"), running: wide(<ToolCall name="ثبت بازگشت" status="running" onCancel={() => {}} />, "24rem"), done: wide(<ToolCall {...TOOL} />, "26rem"),
    error: wide(<ToolCall name="ثبت بازگشت" status="error" error="سرویس انبار جواب نداد." onRetry={() => {}} />, "26rem"), focus: wide(<ToolCall {...TOOL} />, "26rem"),
  },
  motion: { toggle: wide(<ToolCall {...TOOL} />, "30rem") },
};
const ASK = { title: "ارسال ایمیل به سارا امینی", details: [["گیرنده", "sara@example.ir"], ["موضوع", "بازگشت سفارش ۱۲۴۸"]] as [string, string][] };
FIXTURES["approval-card"] = {
  anatomy: wide(<ApprovalCard {...ASK} description="پاسخ درخواست بازگشت" rememberable />, "30rem"),
  states: {
    pending: wide(<ApprovalCard {...ASK} />, "24rem"), danger: wide(<ApprovalCard tone="danger" title="حذف پروندهٔ مشتری" description="برگشت‌پذیر نیست." approveLabel="حذف شود" />, "24rem"), approved: wide(<ApprovalCard {...ASK} status="approved" />, "24rem"),
    rejected: wide(<ApprovalCard {...ASK} status="rejected" />, "24rem"), expired: wide(<ApprovalCard {...ASK} status="expired" />, "24rem"), focus: wide(<ApprovalCard title={ASK.title} />, "24rem"),
  },
  motion: { approve: wide(<ApprovalCard {...ASK} onApprove={later(700)} />, "30rem") },
};
function FeedbackOpen() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector<HTMLElement>("[data-vote=down]")?.click(); setTimeout(() => (document.activeElement as HTMLElement | null)?.blur(), 60); }, []);
  return <div ref={ref} style={{ inlineSize: "26rem" }}><MessageFeedback onSubmit={() => {}} /></div>;
}
FIXTURES["message-feedback"] = {
  anatomy: <MessageFeedback />,
  states: { default: <MessageFeedback />, up: <MessageFeedback defaultValue="up" />, form: <FeedbackOpen />, focus: <MessageFeedback /> },
  motion: { reason: wide(<MessageFeedback onSubmit={later(500)} />, "28rem") },
};
const TILE: ProductCardProps = { title: "کاشی هفت‌رنگ، طرح شمسه", href: "#p", image: "/demo/tile-1.svg", price: 480000 };
FIXTURES["product-card"] = {
  anatomy: wide(<ProductCard {...TILE} oldPrice={640000} rating={4.7} reviews={128} onAdd={() => {}} onFavoriteChange={() => {}} />, "16rem"),
  states: {
    sale: wide(<ProductCard {...TILE} oldPrice={640000} onAdd={() => {}} />, "14rem"), low: wide(<ProductCard {...TILE} stock={2} onAdd={() => {}} />, "14rem"), out: wide(<ProductCard {...TILE} stock={0} onAdd={() => {}} />, "14rem"),
    ask: wide(<ProductCard {...TILE} price={null} note="ساخت در ۳ هفته" />, "14rem"), row: wide(<ProductCard {...TILE} layout="horizontal" oldPrice={640000} subtitle="۲ عدد" />, "24rem"), focus: wide(<ProductCard {...TILE} />, "14rem"),
  },
  motion: { add: wide(<ProductCard {...TILE} oldPrice={640000} onAdd={later(800)} />, "15rem") },
};
FIXTURES["pricing-card"] = {
  anatomy: wide(<PricingCard onSelect={() => {}} {...PLANS[1]} price={300000} period="ماهانه" />, "20rem"),
  states: {
    default: wide(<PricingCard onSelect={() => {}} {...PLANS[1]} featured={false} price={300000} period="ماهانه" />, "17rem"), featured: wide(<PricingCard onSelect={() => {}} {...PLANS[1]} price={240000} oldPrice={300000} period="ماهانه" />, "17rem"), free: wide(<PricingCard onSelect={() => {}} {...PLANS[0]} price={0} />, "17rem"),
    ask: wide(<PricingCard onSelect={() => {}} {...PLANS[2]} price={null} />, "17rem"), current: wide(<PricingCard onSelect={() => {}} {...PLANS[1]} featured={false} current price={300000} period="ماهانه" />, "17rem"), focus: wide(<PricingCard onSelect={() => {}} {...PLANS[1]} featured={false} price={300000} period="ماهانه" />, "17rem"),
  },
  motion: {},
};
const quote = (p: object) => <Testimonial name="نرگس کریمی" role="مدیر یک فروشگاه پوشاک" {...p}>ثبت سفارش از ده دقیقه به دو دقیقه رسید.</Testimonial>;
FIXTURES.testimonial = {
  anatomy: wide(quote({ rating: 5 }), "24rem"),
  states: { card: wide(quote({ rating: 4.5 }), "20rem"), plain: wide(quote({ variant: "plain" }), "20rem"), large: wide(quote({ variant: "large" }), "30rem") },
  motion: {},
};
const NEWS = ["ارسال رایگان برای خرید بالای ۵۰۰ هزار تومان", "مجموعهٔ زمستان رسید"];
FIXTURES["announcement-bar"] = {
  anatomy: wide(<AnnouncementBar items={NEWS} interval={0} />, "40rem"),
  states: {
    brand: wide(<AnnouncementBar items={NEWS[1]} />, "28rem"), dark: wide(<AnnouncementBar tone="dark" items="تخفیف یلدا" action={<a href="#sale">خرید</a>} />, "28rem"), subtle: wide(<AnnouncementBar tone="subtle" items={NEWS[1]} />, "28rem"),
    many: wide(<AnnouncementBar items={NEWS} />, "38rem"), focus: wide(<AnnouncementBar items={NEWS[1]} />, "28rem"),
  },
  motion: { turn: wide(<AnnouncementBar items={NEWS} />, "34rem") },
};
FIXTURES["site-footer"] = {
  anatomy: wide(<FooterDemo />, "44rem"),
  states: { full: wide(<FooterDemo />, "44rem"), simple: wide(<SiteFooter brand="کارگاه کاشی" copyright="© ۱۴۰۵" legal={[{ label: "قوانین", href: "#t" }]} />, "28rem"), narrow: wide(<SiteFooter brand="کارگاه کاشی" columns={COLUMNS} phone="021-91001234" copyright="© ۱۴۰۵" />, "20rem") },
  motion: {},
};

export default function SpecLab({ slug }: { slug: string }) {
  const f = FIXTURES[slug];
  // اسکریپت رسانه پیش از عکس و ویدیو منتظر این علامت می‌ماند (رابط باید hydrate شده باشد)
  useEffect(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = "1"; }));
  }, []);
  if (!f) return <p>نمونه‌ای برای {slug} نیست.</p>;
  // فقط بخش خواسته‌شده رندر می‌شود؛ پنجره‌های باز بخش‌های پنهان در لایهٔ بالا نمی‌مانند
  const show = document.documentElement.dataset.show ?? "";
  const one = show.match(/^state:(.+)$/)?.[1];
  const want = (part: string) => !show || show === part;
  return (
    <>
      {want("anatomy") && <section data-lab="anatomy"><div className="lab-stage" data-stage>{f.anatomy}</div></section>}
      {(want("states") || one) && (
        <section data-lab="states">
          {Object.entries(f.states).filter(([k]) => !one || k === one).map(([k, node]) => (
            <div key={k} className="lab-stage lab-stage--cell" data-lab-state={k}>{node}</div>
          ))}
        </section>
      )}
      {Object.entries(f.motion).filter(([k]) => want(`motion:${k}`)).map(([k, node]) => (
        <section key={k} data-lab={`motion:${k}`} style={show ? { display: "block" } : undefined}><div className="lab-stage lab-stage--motion" data-stage>{node}</div></section>
      ))}
    </>
  );
}
