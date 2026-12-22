// نمونه‌های ثابت برای tests/interaction/mobile-essentials.spec.mjs. در فهرست سایت نیست.
import { useState } from "react";
import {
  Button, DateWheelPicker, FabMenu, InfoLabel, Link, List, ListItem, MenuItem, NavigationBar, SplitButton, SubMenu, Tab, TabList, TabPanel, Tabs,
  TimeWheelPicker, Toolbar, WheelPicker,
} from "@kashi-ui/react";

const dot = <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="6" fill="currentColor" /></svg>;
const TABS = ["همهٔ سفارش‌ها", "در انتظار پرداخت", "در حال آماده‌سازی", "ارسال‌شده", "تحویل‌شده", "مرجوعی"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function MobileFixtures() {
  const [date, setDate] = useState<Date>(new Date(1996, 6, 8));
  const [limited, setLimited] = useState<Date>(new Date(2026, 9, 1));
  const [time, setTime] = useState("14:30");
  const [size, setSize] = useState<Record<string, string>>({ size: "m" });
  const [rows, setRows] = useState(["الف", "ب", "پ"]);
  const [log, setLog] = useState("");
  const [nav, setNav] = useState("home");
  return (
    <main style={{ display: "grid", gap: 24, padding: 16, maxInlineSize: 360 }}>
      <output data-log="">{log}</output>
      <section data-fixture="hidden-wheel">
        <Tabs defaultValue="a">
          <TabList aria-label="پنهان"><Tab value="a">یک</Tab><Tab value="b">دو</Tab></TabList>
          <TabPanel value="a">اول</TabPanel>
          <TabPanel value="b"><DateWheelPicker value={date} onChange={setDate} aria-label="تاریخ تولد" /></TabPanel>
        </Tabs>
        <output data-value-of="date">{iso(date)}</output>
      </section>
      <section data-fixture="limited-wheel">
        <DateWheelPicker value={limited} onChange={setLimited} min={new Date(2026, 8, 25)} max={new Date(2026, 9, 5)} aria-label="بازهٔ محدود" />
        <output data-value-of="limited">{iso(limited)}</output>
      </section>
      <section data-fixture="time-wheel"><TimeWheelPicker value={time} onChange={setTime} step={5} /><output data-value-of="time">{time}</output></section>
      <section data-fixture="wheel">
        <WheelPicker aria-label="اندازه" value={size} onChange={setSize} columns={[{ key: "size", label: "اندازه", options: [{ value: "s", label: "کوچک" }, { value: "m", label: "متوسط" }, { value: "l", label: "بزرگ" }] }]} />
        <output data-value-of="size">{size.size}</output>
      </section>
      <section data-fixture="list">
        <List header="پیام‌ها">
          {rows.map((r) => <ListItem key={r} title={r} onClick={() => setLog(`باز ${r}`)} actions={[{ label: "بایگانی", onSelect: () => setLog(`بایگانی ${r}`) }]} onDelete={() => setRows((x) => x.filter((y) => y !== r))} />)}
        </List>
      </section>
      <section data-fixture="split">
        <SplitButton onClick={() => setLog("انتشار")} menu={<><MenuItem onSelect={() => setLog("زمان‌بندی")}>زمان‌بندی</MenuItem><SubMenu label="انتشار در"><MenuItem onSelect={() => setLog("وبلاگ")}>وبلاگ</MenuItem><MenuItem>کانال</MenuItem></SubMenu></>}>انتشار</SplitButton>
      </section>
      <section data-fixture="fab" style={{ paddingBlockStart: 120 }}><FabMenu icon={dot} label="افزودن"><MenuItem onSelect={() => setLog("فاکتور")}>فاکتور</MenuItem><MenuItem>مشتری</MenuItem></FabMenu></section>
      <section data-fixture="tabs">
        <Tabs defaultValue="0"><TabList aria-label="وضعیت" overflow="menu">{TABS.map((t, i) => <Tab key={t} value={String(i)}>{t}</Tab>)}</TabList>{TABS.map((t, i) => <TabPanel key={t} value={String(i)}>محتوای {t}</TabPanel>)}</Tabs>
      </section>
      <section data-fixture="toolbar" style={{ inlineSize: 220 }}><Toolbar aria-label="ویرایش" overflow="menu">{["یک", "دو", "سه", "چهار", "پنج", "شش"].map((t) => <Button key={t} variant="tertiary" size="sm" onClick={() => setLog(`ابزار ${t}`)}>{t}</Button>)}</Toolbar></section>
      <section data-fixture="info"><InfoLabel htmlFor="iban" info="۲۴ رقم پس از IR">شمارهٔ شبا</InfoLabel><input id="iban" /></section>
      <section data-fixture="link"><Link href="#x" disabled onClick={() => setLog("پیوند غیرفعال")}>غیرفعال</Link></section>
      <section data-fixture="nav"><NavigationBar value={nav} onChange={setNav} items={[{ value: "home", label: "خانه", icon: dot }, { value: "cart", label: "سبد", icon: dot, badge: 120 }, { value: "me", label: "من", icon: dot, disabled: true }]} /><output data-value-of="nav">{nav}</output></section>
    </main>
  );
}
