// نمونه‌های زندهٔ نوار پیمایش پایین، فهرست، دکمهٔ دوبخشی، دکمهٔ شناور، گیج عقربه‌ای، حلقه‌های فعالیت، چرخ انتخاب،
// معرفی شخص، برچسب با توضیح و پیوند. داده‌ها و تاریخ‌ها ثابت‌اند تا تست تصویری به روز اجرا وابسته نباشد.
import { useState } from "react";
import {
  ActivityRings, Avatar, Badge, Button, DateWheelPicker, DropdownMenu, Fab, FabMenu, Gauge, InfoLabel, Input, Link, List, ListItem, MenuItem, MenuSeparator,
  NavigationBar, Persona, Slider, SplitButton, SubMenu, Switch, Tab, TabList, TabPanel, Tabs, TimeWheelPicker, Toggle, Toolbar, ToolbarGroup, ToolbarSeparator, WheelPicker,
} from "@kashi-ui/react";
import { formatJalali, toFaDigits, toGregorian } from "@kashi-ui/persian";

const note = { margin: 0, color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" } as const;
const stack = { display: "grid", gap: "1rem", inlineSize: "100%" } as const;
const row = { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "1.25rem" } as const;
export const ic = (d: string, fill = false) => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const P = {
  home: "M3 9.2 10 3.5l7 5.7V16a1 1 0 0 1-1 1h-3.5v-4.5h-5V17H4a1 1 0 0 1-1-1z",
  search: "M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12Zm4.4-1.6L17 17",
  cart: "M3 4h2l1.8 8.5h8.4L17 6.5H5.6M8 16.5h.01M14 16.5h.01",
  user: "M10 10a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM3.8 16.8c.6-3 3-4.6 6.2-4.6s5.6 1.6 6.2 4.6",
  bell: "M5.5 8.5a4.5 4.5 0 0 1 9 0c0 4 1.5 5 1.5 5H4s1.5-1 1.5-5ZM8.5 16.2a1.7 1.7 0 0 0 3 0",
  lock: "M5 9h10v7.5H5zM7 9V6.5a3 3 0 0 1 6 0V9",
  globe: "M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM3 10h14M10 3c2 2 3 4.3 3 7s-1 5-3 7c-2-2-3-4.3-3-7s1-5 3-7Z",
  card: "M3 5.5h14v9H3zM3 8.5h14",
  plus: "M10 4v12M4 10h12",
  box: "M3.5 6.5 10 3l6.5 3.5v7L10 17l-6.5-3.5zM3.5 6.5 10 10l6.5-3.5M10 10v7",
  share: "M10 12V3m0 0L6.8 6M10 3l3.2 3M4 11v5h12v-5",
  archive: "M3 4h14v3.5H3zM4.5 7.5V16h11V7.5M8 11h4",
  edit: "M4 16h3l8.5-8.5-3-3L4 13zM11 6l3 3",
  bold: "M6 4h5a3 3 0 0 1 0 6H6zM6 10h6a3 3 0 0 1 0 6H6z",
  italic: "M12 4H8m4 12H8m3-12-2 12",
  underline: "M6 4v5a4 4 0 0 0 8 0V4M5 16h10",
  list: "M4 5h12M4 10h12M4 15h12",
  quote: "M4 6h12M8 10h8M8 14h8M4 10v4",
  link: "M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1",
  image: "M3 4h14v12H3zM3 13l4-4 4 4 2-2 4 3M12.5 7.5h.01",
  table: "M3 4h14v12H3zM3 8h14M3 12h14M8 4v12",
  code: "m7 6-4 4 4 4M13 6l4 4-4 4",
  undo: "M8 5 4 9l4 4M4 9h8a4 4 0 0 1 0 8h-1",
};

/* ---------- نوار پیمایش پایین ---------- */
export function NavigationBarDemo({ labels }: { labels?: "always" | "selected" | "never" }) {
  const [page, setPage] = useState("home");
  return (
    <div style={{ inlineSize: "min(100%, 24rem)", overflow: "hidden", border: "1px solid var(--k-border-secondary)", borderRadius: "var(--k-radius-xl)" }}>
      <NavigationBar
        labels={labels}
        value={page}
        onChange={setPage}
        items={[
          { value: "home", label: "خانه", icon: ic(P.home), activeIcon: ic(P.home, true) },
          { value: "search", label: "جستجو", icon: ic(P.search) },
          { value: "cart", label: "سبد خرید", icon: ic(P.cart), badge: 3 },
          { value: "me", label: "حساب من", icon: ic(P.user), activeIcon: ic(P.user, true), badge: true },
        ]}
      />
    </div>
  );
}

/* ---------- فهرست ---------- */
export function ListDemo() {
  const [notify, setNotify] = useState(true);
  return (
    <div style={{ inlineSize: "min(100%, 26rem)" }}>
      <List header="تنظیمات" variant="card">
        <ListItem leading={ic(P.user)} title="اطلاعات حساب" description="نام، شمارهٔ موبایل و ایمیل" href="#account" />
        <ListItem leading={ic(P.lock)} title="رمز و ورود دومرحله‌ای" trailing={<Badge tone="success">فعال</Badge>} href="#security" />
        <ListItem leading={ic(P.bell)} title="اعلان‌ها" description="پیشنهادها و وضعیت سفارش" trailing={<Switch label="" aria-label="اعلان‌ها" checked={notify} onChange={(e) => setNotify(e.target.checked)} />} />
        <ListItem leading={ic(P.globe)} title="زبان" trailing="فارسی" href="#lang" />
      </List>
    </div>
  );
}

const CHATS = [
  { id: 1, name: "عطیه عبائیان", text: "فایل نهایی را فرستادم؛ نگاه می‌کنید؟", time: "۱۰:۲۴" },
  { id: 2, name: "سپنتا پویا", text: "جلسه به ساعت ۱۶ منتقل شد.", time: "۹:۴۰" },
  { id: 3, name: "پشتیبانی کاشی", text: "درخواست شما ثبت شد.", time: "دیروز" },
];
export function ListSwipeDemo() {
  const [chats, setChats] = useState(CHATS);
  return (
    <div style={{ ...stack, inlineSize: "min(100%, 26rem)" }}>
      <List variant="card" aria-label="گفت‌وگوها">
        {chats.map((c) => (
          <ListItem
            key={c.id}
            leading={<Avatar name={c.name} color="auto" aria-hidden="true" />}
            title={c.name}
            description={c.text}
            trailing={c.time}
            onClick={() => {}}
            actions={[{ label: "بایگانی", icon: ic(P.archive), onSelect: () => setChats(chats.filter((x) => x.id !== c.id)) }]}
            onDelete={() => setChats(chats.filter((x) => x.id !== c.id))}
          />
        ))}
      </List>
      {chats.length < CHATS.length && <Button size="sm" onClick={() => setChats(CHATS)}>برگرداندن گفت‌وگوها</Button>}
    </div>
  );
}

/* ---------- دکمهٔ دوبخشی ---------- */
export function SplitButtonDemo() {
  const [last, setLast] = useState("هنوز کاری انجام نشده");
  const menu = (
    <>
      <MenuItem onSelect={() => setLast("زمان‌بندی شد")}>انتشار زمان‌بندی‌شده…</MenuItem>
      <MenuItem onSelect={() => setLast("پیش‌نویس ذخیره شد")}>ذخیرهٔ پیش‌نویس</MenuItem>
      <SubMenu label="انتشار در">
        <MenuItem onSelect={() => setLast("در وبلاگ منتشر شد")}>وبلاگ</MenuItem>
        <MenuItem onSelect={() => setLast("در کانال تلگرام منتشر شد")}>کانال تلگرام</MenuItem>
      </SubMenu>
      <MenuSeparator />
      <MenuItem tone="danger" onSelect={() => setLast("دور ریخته شد")}>دور ریختن تغییرها</MenuItem>
    </>
  );
  return (
    <div style={{ ...stack, justifyItems: "center" }}>
      <div style={row}>
        <SplitButton menu={menu} menuLabel="گزینه‌های انتشار" onClick={() => setLast("منتشر شد")}>انتشار</SplitButton>
        <SplitButton variant="secondary" menu={menu} menuLabel="گزینه‌های ذخیره" onClick={() => setLast("ذخیره شد")}>ذخیره</SplitButton>
        <SplitButton variant="outline" size="sm" menu={menu} menuLabel="گزینه‌های خروجی" onClick={() => setLast("خروجی گرفته شد")}>خروجی اکسل</SplitButton>
      </div>
      <p style={note} role="status">{last}</p>
    </div>
  );
}

/* ---------- زیرمنو ---------- */
export function SubMenuDemo() {
  const [last, setLast] = useState("هیچ");
  const to = (x: string) => () => setLast(x);
  return (
    <div style={row}>
      <DropdownMenu trigger={<Button>سند</Button>}>
        <MenuItem icon={ic(P.edit)} onSelect={to("تغییر نام")}>تغییر نام</MenuItem>
        <SubMenu label="هم‌رسانی" icon={ic(P.share)}>
          <MenuItem onSelect={to("رونوشت پیوند")}>رونوشت پیوند</MenuItem>
          <MenuItem onSelect={to("ایمیل")}>ایمیل</MenuItem>
          <SubMenu label="پیام‌رسان‌ها">
            <MenuItem onSelect={to("تلگرام")}>تلگرام</MenuItem>
            <MenuItem onSelect={to("بله")}>بله</MenuItem>
            <MenuItem onSelect={to("ایتا")}>ایتا</MenuItem>
          </SubMenu>
        </SubMenu>
        <SubMenu label="انتقال به" icon={ic(P.archive)}>
          <MenuItem onSelect={to("قراردادها")}>قراردادها</MenuItem>
          <MenuItem onSelect={to("بایگانی")}>بایگانی</MenuItem>
        </SubMenu>
        <MenuSeparator />
        <MenuItem tone="danger" onSelect={to("حذف")}>حذف</MenuItem>
      </DropdownMenu>
      <p style={note} role="status">آخرین انتخاب: {last}</p>
    </div>
  );
}

/* ---------- دکمهٔ شناور ---------- */
export function FabDemo() {
  return (
    <div style={row}>
      <Fab size="sm" icon={ic(P.plus)} label="افزودن" variant="surface" />
      <Fab icon={ic(P.plus)} label="سفارش تازه" />
      <Fab size="lg" icon={ic(P.edit)} label="نوشتن" variant="secondary" />
      <Fab extended icon={ic(P.plus)} label="سفارش تازه" />
    </div>
  );
}
export function FabMenuDemo() {
  const [last, setLast] = useState("دکمه را بزنید");
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", inlineSize: "min(100%, 22rem)", blockSize: "18rem", padding: "1rem", border: "1px solid var(--k-border-secondary)", borderRadius: "var(--k-radius-xl)" }}>
      <p style={note} role="status">{last}</p>
      <FabMenu icon={ic(P.plus)} label="افزودن">
        <MenuItem icon={ic(P.card)} onSelect={() => setLast("فاکتور تازه")}>فاکتور تازه</MenuItem>
        <MenuItem icon={ic(P.box)} onSelect={() => setLast("کالای تازه")}>کالای تازه</MenuItem>
        <MenuItem icon={ic(P.user)} onSelect={() => setLast("مشتری تازه")}>مشتری تازه</MenuItem>
      </FabMenu>
    </div>
  );
}

/* ---------- گیج عقربه‌ای ---------- */
export function GaugeDemo() {
  const [v, setV] = useState(68);
  return (
    <div style={{ ...stack, justifyItems: "center" }}>
      <div style={row}>
        <Gauge label="مصرف پردازنده" value={v} unit="درصد" warning={70} critical={90} />
        <Gauge label="شارژ باتری" value={100 - v} unit="درصد" warning={40} critical={20} shape="half" />
        <Gauge label="امتیاز اعتباری" value={612} max={900} size="sm" />
      </div>
      <div style={{ inlineSize: "min(100%, 20rem)" }}><Slider label="مصرف" value={v} onChange={(x) => setV(Number(x))} /></div>
    </div>
  );
}

/* ---------- حلقه‌های فعالیت ---------- */
export function ActivityRingsDemo() {
  return (
    <ActivityRings
      aria-label="فعالیت امروز"
      rings={[
        { label: "قدم", value: 7400, max: 10000 },
        { label: "ورزش", value: 25, max: 30, format: (n) => `${toFaDigits(n)} دقیقه` },
        { label: "آب", value: 4, max: 8, format: (n) => `${toFaDigits(n)} لیوان` },
      ]}
    />
  );
}

/* ---------- چرخ انتخاب ---------- */
export function DateWheelDemo() {
  const [d, setD] = useState<Date>(() => toGregorian(1375, 4, 18));
  return (
    <div style={{ ...stack, justifyItems: "center" }}>
      <DateWheelPicker aria-label="تاریخ تولد" value={d} onChange={setD} min={toGregorian(1310, 1, 1)} max={toGregorian(1405, 12, 29)} />
      <p style={note} role="status">{formatJalali(d, { style: "long" })}</p>
    </div>
  );
}
export function TimeWheelDemo() {
  const [t, setT] = useState("14:30");
  return (
    <div style={{ ...stack, justifyItems: "center" }}>
      <TimeWheelPicker aria-label="ساعت یادآوری" value={t} onChange={setT} step={5} />
      <p style={note} role="status">یادآوری ساعت {toFaDigits(t)}</p>
    </div>
  );
}
const KG = Array.from({ length: 121 }, (_, i) => ({ value: String(i + 30), label: toFaDigits(i + 30) }));
export function WheelCustomDemo() {
  const [v, setV] = useState<Record<string, string>>({ kg: "68", g: "5" });
  return (
    <div style={{ ...stack, justifyItems: "center" }}>
      <WheelPicker
        aria-label="وزن"
        visible={3}
        value={v}
        onChange={setV}
        dir="ltr"
        separator="٫"
        columns={[
          { key: "kg", label: "کیلوگرم", options: KG },
          { key: "g", label: "دهم کیلوگرم", options: Array.from({ length: 10 }, (_, i) => ({ value: String(i), label: toFaDigits(i) })) },
        ]}
      />
      <p style={note} role="status">{toFaDigits(v.kg)}٫{toFaDigits(v.g)} کیلوگرم</p>
    </div>
  );
}

/* ---------- معرفی شخص ---------- */
export function PersonaDemo() {
  return (
    <div style={{ ...row, gap: "2.5rem" }}>
      <Persona name="عطیه عبائیان" secondary="مدیر محصول" status="online" />
      <Persona size="sm" name="سپنتا پویا" secondary="طراح محصول" href="#sepanta" />
      <Persona size="lg" vertical name="عطیه عبائیان" secondary="مدیر محصول" tertiary="تهران، از ۱۴۰۲" status="away" />
    </div>
  );
}

/* ---------- برچسب با توضیح ---------- */
export function InfoLabelDemo() {
  return (
    <div style={{ display: "grid", gap: "0.5rem", inlineSize: "min(100%, 20rem)", paddingBlockEnd: "6rem" }}>
      <InfoLabel htmlFor="demo-sheba-owner" required info={<>نامی که بانک برای این شبا ثبت کرده است. <Link href="#help">راهنمای پیدا کردن شبا</Link></>}>نام صاحب حساب</InfoLabel>
      <Input id="demo-sheba-owner" placeholder="نام و نام خانوادگی" />
    </div>
  );
}

/* ---------- پیوند ---------- */
export function LinkDemo() {
  return (
    <div style={{ ...stack, justifyItems: "center", textAlign: "center" }}>
      <p style={{ margin: 0 }}>با ثبت سفارش، <Link href="#terms">شرایط استفاده</Link> و <Link variant="subtle" href="#privacy">حریم خصوصی</Link> را می‌پذیرید.</p>
      <div style={row}>
        <Link variant="standalone" href="#all">همهٔ سفارش‌ها</Link>
        <Link variant="standalone" external href="https://enamad.ir">نماد اعتماد</Link>
        <Link disabled href="#soon">به‌زودی</Link>
      </div>
    </div>
  );
}

/* ---------- سرریز نوار ابزار و زبانه‌ها ---------- */
const resizable = { resize: "horizontal", overflow: "hidden", inlineSize: "22rem", minInlineSize: "10rem", maxInlineSize: "100%", padding: "0.5rem", border: "1px dashed var(--k-border-primary)", borderRadius: "var(--k-radius-lg)" } as const;
export function ToolbarOverflowDemo() {
  const t = (label: string, d: string) => <Button key={label} variant="tertiary" size="sm" iconOnly aria-label={label}>{ic(d)}</Button>;
  return (
    <div style={{ ...resizable, blockSize: "9rem" }}>
      <Toolbar aria-label="ویرایش" overflow="menu">
        {t("برگرداندن", P.undo)}
        <ToolbarSeparator />
        <ToolbarGroup aria-label="سبک متن">
          <Toggle iconOnly size="sm" aria-label="پررنگ">{ic(P.bold)}</Toggle>
          <Toggle iconOnly size="sm" aria-label="کج">{ic(P.italic)}</Toggle>
          <Toggle iconOnly size="sm" aria-label="زیرخط">{ic(P.underline)}</Toggle>
        </ToolbarGroup>
        <ToolbarSeparator />
        {t("فهرست", P.list)}
        {t("نقل‌قول", P.quote)}
        {t("پیوند", P.link)}
        {t("تصویر", P.image)}
        {t("جدول", P.table)}
        {t("کد", P.code)}
      </Toolbar>
    </div>
  );
}
const TABS = [["all", "همهٔ سفارش‌ها"], ["new", "تازه"], ["packing", "در حال بسته‌بندی"], ["sent", "ارسال‌شده"], ["done", "تحویل‌شده"], ["back", "مرجوعی"]];
export function TabsOverflowDemo() {
  return (
    <div style={{ ...resizable, inlineSize: "24rem", blockSize: "19rem" }}>
      <Tabs defaultValue="all">
        <TabList aria-label="وضعیت سفارش‌ها" overflow="menu">{TABS.map(([v, l]) => <Tab key={v} value={v}>{l}</Tab>)}</TabList>
        {TABS.map(([v, l]) => <TabPanel key={v} value={v}><p style={note}>{l}</p></TabPanel>)}
      </Tabs>
    </div>
  );
}
