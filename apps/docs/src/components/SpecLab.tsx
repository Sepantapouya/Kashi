// نمونه‌های صفحهٔ آزمایشگاه /test/spec/<slug>/ که scripts/spec-media.mjs از آن‌ها عکس، ویدیو و اندازه می‌گیرد.
// هر کامپوننت: anatomy (یک نمونهٔ کامل با همهٔ اجزا)، states (هر حالت یک خانه) و motion (صحنهٔ هر ویدیو).
// [data-target] عنصری است که اسکریپت روی آن hover/فوکوس/کلیک می‌کند. خروجی باید قطعی باشد (بدون Date.now و تصادف).
import { useEffect, useState, type ReactNode } from "react";
import { Accordion, AccordionItem, Button, Checkbox, Switch, Tooltip } from "@kashi-ui/react";
import { InboxIcon, PlusIcon, TrashIcon, WalletIcon } from "./icons";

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

export default function SpecLab({ slug }: { slug: string }) {
  const f = FIXTURES[slug];
  // اسکریپت رسانه پیش از عکس و ویدیو منتظر این علامت می‌ماند (رابط باید hydrate شده باشد)
  useEffect(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = "1"; }));
  }, []);
  if (!f) return <p>نمونه‌ای برای {slug} نیست.</p>;
  return (
    <>
      <section data-lab="anatomy"><div className="lab-stage" data-stage>{f.anatomy}</div></section>
      <section data-lab="states">
        {Object.entries(f.states).map(([k, node]) => (
          <div key={k} className="lab-stage lab-stage--cell" data-state={k}>{node}</div>
        ))}
      </section>
      {Object.entries(f.motion).map(([k, node]) => (
        <section key={k} data-lab={`motion:${k}`}><div className="lab-stage lab-stage--motion" data-stage>{node}</div></section>
      ))}
    </>
  );
}
