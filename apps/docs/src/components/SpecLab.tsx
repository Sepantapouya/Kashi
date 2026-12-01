// نمونه‌های صفحهٔ آزمایشگاه /test/spec/<slug>/ که scripts/spec-media.mjs از آن‌ها عکس، ویدیو و اندازه می‌گیرد.
// هر کامپوننت: anatomy (یک نمونهٔ کامل با همهٔ اجزا)، states (هر حالت یک خانه) و motion (صحنهٔ هر ویدیو).
// [data-target] عنصری است که اسکریپت روی آن hover/فوکوس/کلیک می‌کند. خروجی باید قطعی باشد (بدون Date.now و تصادف).
import { useEffect, useState, type ReactNode } from "react";
import { Accordion, AccordionItem, Button, Checkbox, Dialog, Input, NumberInput, Radio, RadioGroup, SegmentedControl, Select, Slider, Switch, Tab, TabList, TabPanel, Tabs, Tooltip } from "@kashi-ui/react";
import { InboxIcon, MailIcon, PlusIcon, TrashIcon, UserIcon, WalletIcon } from "./icons";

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
