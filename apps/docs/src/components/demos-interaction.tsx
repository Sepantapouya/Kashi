// نمونه‌های زندهٔ دکمهٔ تغییر وضعیت، نوار ابزار، نوار منو، کارت پیش‌نمایش، صفحهٔ نتیجه، فهرست مطالب،
// اشاره، اموجی، تاریخ و ساعت، تقویم رویدادها و نمایش تفاوت و JSON
import { useState } from "react";
import {
  Avatar, Badge, Button, DateTimePicker, DiffViewer, EmojiPicker, EventCalendar, HoverCard, JsonViewer, MentionInput, Menubar, Money, Result,
  SegmentedControl, TableOfContents, Toggle, ToggleGroup, Toolbar, ToolbarGroup, ToolbarSeparator, ToolbarSpacer,
  type CalendarEvent, type Mention, type MentionOption,
} from "@kashi-ui/react";
import { toFaDigits } from "@kashi-ui/persian";

const stack = { display: "grid", gap: "0.75rem", inlineSize: "100%" } as const;
const note = { margin: 0, color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" } as const;
const ic = (d: string) => <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const I = {
  bold: ic("M6 4h5a3 3 0 0 1 0 6H6zM6 10h6a3 3 0 0 1 0 6H6z"),
  italic: ic("M12 4H8m4 12H8m3-12-2 12"),
  underline: ic("M6 4v5a4 4 0 0 0 8 0V4M5 16h10"),
  right: ic("M4 5h12M8 10h8M4 15h12"),
  center: ic("M4 5h12M6 10h8M4 15h12"),
  left: ic("M4 5h12M4 10h8M4 15h12"),
  link: ic("M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1-1"),
  undo: ic("M8 5 4 9l4 4M4 9h8a4 4 0 0 1 0 8h-1"),
};

/* ---------- دکمهٔ تغییر وضعیت ---------- */
export function ToggleDemo() {
  const [marks, setMarks] = useState<string[]>(["bold"]);
  const [align, setAlign] = useState<string | null>("right");
  const [pinned, setPinned] = useState(false);
  return (
    <div style={stack}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
        <ToggleGroup type="multiple" aria-label="قالب‌بندی متن" value={marks} onChange={setMarks}>
          <Toggle value="bold" iconOnly aria-label="پررنگ">{I.bold}</Toggle>
          <Toggle value="italic" iconOnly aria-label="کج">{I.italic}</Toggle>
          <Toggle value="underline" iconOnly aria-label="زیرخط">{I.underline}</Toggle>
        </ToggleGroup>
        <ToggleGroup type="single" required variant="attached" aria-label="چیدمان متن" value={align} onChange={setAlign}>
          <Toggle value="right" iconOnly aria-label="راست‌چین">{I.right}</Toggle>
          <Toggle value="center" iconOnly aria-label="وسط‌چین">{I.center}</Toggle>
          <Toggle value="left" iconOnly aria-label="چپ‌چین">{I.left}</Toggle>
        </ToggleGroup>
        <Toggle variant="outline" pressed={pinned} onPressedChange={setPinned}>سنجاق به بالای فهرست</Toggle>
      </div>
      <p style={note} aria-live="polite">قالب: {marks.length ? marks.map((m) => ({ bold: "پررنگ", italic: "کج", underline: "زیرخط" })[m]).join("، ") : "ساده"} · چیدمان: {{ right: "راست", center: "وسط", left: "چپ" }[align ?? "right"]}</p>
    </div>
  );
}

/* ---------- نوار ابزار و نوار منو ---------- */
export function ToolbarDemo() {
  const [marks, setMarks] = useState<string[]>([]);
  const [size, setSize] = useState("14");
  return (
    <Toolbar aria-label="قالب‌بندی متن">
      <ToolbarGroup aria-label="تاریخچه">
        <Button variant="tertiary" size="sm" iconOnly aria-label="برگرداندن">{I.undo}</Button>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToggleGroup type="multiple" size="sm" aria-label="سبک متن" value={marks} onChange={setMarks}>
        <Toggle value="bold" iconOnly aria-label="پررنگ">{I.bold}</Toggle>
        <Toggle value="italic" iconOnly aria-label="کج">{I.italic}</Toggle>
        <Toggle value="underline" iconOnly aria-label="زیرخط">{I.underline}</Toggle>
      </ToggleGroup>
      <ToolbarSeparator />
      <div className="k-select k-select--sm" style={{ inlineSize: "7rem" }}>
        <select className="k-select__control" aria-label="اندازهٔ قلم" value={size} onChange={(e) => setSize(e.target.value)}>
          {["12", "14", "16", "20"].map((s) => <option key={s} value={s}>{toFaDigits(s)} پیکسل</option>)}
        </select>
      </div>
      <Toggle size="sm" iconOnly aria-label="پیوند">{I.link}</Toggle>
      <ToolbarSpacer />
      <Button variant="primary" size="sm">انتشار</Button>
    </Toolbar>
  );
}

export function MenubarDemo() {
  const [wrap, setWrap] = useState(true);
  const [last, setLast] = useState("—");
  const act = (s: string) => () => setLast(s);
  return (
    <div style={stack}>
      <Menubar
        aria-label="منوی ویرایشگر"
        menus={[
          { label: "فایل", items: [
            { label: "سند تازه", shortcut: "Ctrl+N", onSelect: act("سند تازه") },
            { label: "باز کردن…", shortcut: "Ctrl+O", onSelect: act("باز کردن") },
            "separator",
            { label: "ذخیره", shortcut: "Ctrl+S", onSelect: act("ذخیره") },
            { label: "خروجی PDF", onSelect: act("خروجی PDF") },
          ] },
          { label: "ویرایش", items: [
            { label: "برگرداندن", shortcut: "Ctrl+Z", onSelect: act("برگرداندن") },
            { label: "دوباره", shortcut: "Ctrl+Y", disabled: true },
            "separator",
            { label: "پیدا کردن", shortcut: "Ctrl+F", onSelect: act("پیدا کردن") },
          ] },
          { label: "نما", items: [
            { label: "شکستن خط‌های بلند", checked: wrap, onSelect: () => setWrap(!wrap) },
            { label: "تمام‌صفحه", shortcut: "F11", onSelect: act("تمام‌صفحه") },
          ] },
          { label: "راهنما", items: [{ label: "میان‌برهای صفحه‌کلید", onSelect: act("میان‌برها") }] },
        ]}
      />
      <p style={note} aria-live="polite">آخرین فرمان: {last}</p>
    </div>
  );
}

/* ---------- کارت پیش‌نمایش ---------- */
function ProfileCard({ name, role, handle }: { name: string; role: string; handle: string }) {
  // کارت داخل پاراگراف است؛ پس محتوا با span ساخته می‌شود
  return (
    <>
      <span className="k-hovercard__header">
        <Avatar name={name} size="lg" />
        <span>
          <span className="k-hovercard__title">{name}</span>
          <span className="k-hovercard__meta" dir="ltr">@{handle}</span>
        </span>
      </span>
      <span className="k-hovercard__body">{role}. عضو تیم از مهر ۱۴۰۲؛ ۴۸ مشارکت در ماه گذشته.</span>
      <span className="k-hovercard__footer"><Badge tone="success" dot>آنلاین</Badge></span>
    </>
  );
}
export function HoverCardDemo() {
  return (
    <p style={{ margin: 0, lineHeight: 2 }}>
      این تغییر را{" "}
      <HoverCard aria-label="پروفایل عطیه عبائیان" content={<ProfileCard name="عطیه عبائیان" role="طراح محصول" handle="atiyeh" />}>
        <a href="#atiyeh">عطیه عبائیان</a>
      </HoverCard>{" "}
      بازبینی کرد و{" "}
      <HoverCard aria-label="پروفایل سپنتا پویا" content={<ProfileCard name="سپنتا پویا" role="توسعه‌دهندهٔ ارشد" handle="sepanta" />}>
        <a href="#sepanta">سپنتا پویا</a>
      </HoverCard>{" "}
      آن را منتشر کرد.
    </p>
  );
}

/* ---------- صفحهٔ نتیجه ---------- */
export function ResultPaymentDemo() {
  return (
    <Result
      status="payment-success"
      card
      details={
        <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "0.5rem 1rem", margin: 0 }}>
          <dt>مبلغ</dt><dd style={{ margin: 0 }}><Money value={1_250_000} /></dd>
          <dt>کد رهگیری</dt><dd style={{ margin: 0 }}>۵۸۳۹۲۰۱۷</dd>
          <dt>تاریخ</dt><dd style={{ margin: 0 }}>۲۵ آذر ۱۴۰۵، ۱۰:۳۲</dd>
        </dl>
      }
      actions={<><Button variant="primary">مشاهدهٔ سفارش</Button><Button variant="secondary">بازگشت به فروشگاه</Button></>}
    />
  );
}
export function ResultStatusesDemo() {
  const [status, setStatus] = useState<"payment-failed" | "404" | "403" | "500" | "success">("payment-failed");
  return (
    <div style={stack}>
      <SegmentedControl
        size="sm"
        aria-label="وضعیت نمونه"
        value={status}
        onChange={(v) => setStatus(v as typeof status)}
        options={[
          { value: "payment-failed", label: "پرداخت ناموفق" },
          { value: "404", label: "۴۰۴" },
          { value: "403", label: "۴۰۳" },
          { value: "500", label: "۵۰۰" },
          { value: "success", label: "موفق" },
        ]}
      />
      <Result status={status} size="sm" actions={<Button variant="secondary">{status === "payment-failed" ? "تلاش دوباره" : "صفحهٔ اصلی"}</Button>} />
    </div>
  );
}

/* ---------- فهرست مطالب ---------- */
const SECTIONS = [
  { id: "toc-demo-intro", label: "معرفی" },
  { id: "toc-demo-install", label: "نصب" },
  { id: "toc-demo-npm", label: "با npm", level: 2 as const },
  { id: "toc-demo-cdn", label: "با CDN", level: 2 as const },
  { id: "toc-demo-usage", label: "استفاده" },
  { id: "toc-demo-faq", label: "پرسش‌های رایج" },
];
export function TocDemo() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 12rem", gap: "1.5rem", blockSize: "18rem", inlineSize: "100%" }}>
      {/* جعبهٔ اسکرول‌شونده باید با صفحه‌کلید هم اسکرول شود (WCAG 2.1.1) */}
      <div id="toc-demo-article" tabIndex={0} role="region" aria-label="متن نمونه" style={{ overflowY: "auto", paddingInlineEnd: "0.5rem" }} data-toc-skip>
        {SECTIONS.map((s) => (
          <section key={s.id} style={{ minBlockSize: "9rem" }}>
            {s.level === 2 ? <h4 id={s.id} style={{ margin: "0 0 0.5rem" }}>{s.label}</h4> : <h3 id={s.id} style={{ margin: "0 0 0.5rem" }}>{s.label}</h3>}
            <p style={note}>متن نمونهٔ بخش «{s.label}». با اسکرول این ستون، فهرست کنار آن بخش دیده‌شده را نشان می‌دهد.</p>
          </section>
        ))}
      </div>
      <TableOfContents items={SECTIONS} scrollRoot="#toc-demo-article" />
    </div>
  );
}

/* ---------- اشاره ---------- */
const PEOPLE: MentionOption[] = [
  { id: "u1", label: "عطیه_عبائیان", description: "طراح محصول", keywords: ["atiyeh"], avatar: <Avatar name="عطیه عبائیان" size="xs" /> },
  { id: "u2", label: "سپنتا_پویا", description: "توسعه‌دهندهٔ ارشد", keywords: ["sepanta"], avatar: <Avatar name="سپنتا پویا" size="xs" /> },
  { id: "u3", label: "تیم_پشتیبانی", description: "گروه · ۶ نفر", keywords: ["support"] },
  { id: "u4", label: "مدیر_فروش", description: "گروه · ۳ نفر", keywords: ["sales"] },
];
export function MentionDemo() {
  const [mentions, setMentions] = useState<Mention[]>([]);
  return (
    <div style={stack}>
      <MentionInput label="نظر" placeholder="بنویسید؛ با @ کسی را خبر کنید" options={PEOPLE} onChange={(_, m) => setMentions(m)} />
      <p style={note} aria-live="polite">خبر می‌شوند: {mentions.length ? mentions.map((m) => m.label.replace(/_/g, " ")).join("، ") : "هیچ‌کس"}</p>
    </div>
  );
}

/* ---------- اموجی ---------- */
export function EmojiDemo() {
  const [text, setText] = useState("ممنون از همراهی‌تون ");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "flex-start" }}>
      <EmojiPicker inline recentKey="kashi-docs-emoji" onSelect={(e) => setText((t) => t + e.emoji)} />
      <div style={{ ...stack, flex: "1 1 14rem", inlineSize: "auto" }}>
        <label className="k-label" htmlFor="emoji-demo-out">پیام</label>
        <div className="k-input"><input id="emoji-demo-out" className="k-input__control" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <p style={note}>«قلب»، «هندوانه»، «تشکر» یا «fire» را جستجو کنید.</p>
      </div>
    </div>
  );
}

/* ---------- تاریخ و ساعت ---------- */
export function DateTimeDemo() {
  const [value, setValue] = useState<Date | null>(null);
  return (
    <div style={{ ...stack, maxInlineSize: "34rem" }}>
      <DateTimePicker label="زمان نوبت" minTime="08:00" maxTime="20:00" step={30} hint="ساعت کاری مطب ۸ تا ۲۰ است." value={value} onChange={setValue} />
      <p style={note} dir="auto">مقدار: <code dir="ltr">{value ? value.toISOString() : "null"}</code></p>
    </div>
  );
}

/* ---------- تقویم رویدادها ---------- */
const at = (dayOffset: number, h: number, m = 0) => {
  const d = new Date(2026, 11, 15 + dayOffset, h, m);
  return d;
};
export const CAL_EVENTS: CalendarEvent[] = [
  { id: "e1", title: "جلسهٔ هفتگی تیم", start: at(0, 10), end: at(0, 11) },
  { id: "e2", title: "دمو برای مشتری", start: at(1, 14), end: at(1, 15, 30), tone: "success" },
  { id: "e3", title: "سفر کاری شیراز", start: at(3, 0), end: at(5, 0), allDay: true, tone: "info" },
  { id: "e4", title: "مهلت گزارش مالی", start: at(-2, 0), allDay: true, tone: "error" },
  { id: "e5", title: "مصاحبهٔ استخدام", start: at(0, 15), end: at(0, 16), tone: "warning" },
  { id: "e6", title: "بازبینی طراحی", start: at(0, 16, 30), end: at(0, 17, 30) },
  { id: "e7", title: "تولد عطیه 🎂", start: at(-8, 0), allDay: true, tone: "neutral" },
  { id: "e8", title: "انتشار نسخهٔ ۲", start: at(9, 11), end: at(9, 12), tone: "success" },
];
export function EventCalendarDemo() {
  const [picked, setPicked] = useState<string>("—");
  return (
    <div style={stack}>
      <EventCalendar
        events={CAL_EVENTS}
        now={new Date(2026, 11, 15, 9)}
        defaultDate={new Date(2026, 11, 15)}
        onEventClick={(e) => setPicked(e.title)}
        onDateClick={(d) => setPicked(new Intl.DateTimeFormat("fa-IR-u-ca-persian", { dateStyle: "full" }).format(d))}
      />
      <p style={note} aria-live="polite">انتخاب: {picked}</p>
    </div>
  );
}
export function EventCalendarWeekDemo() {
  return <EventCalendar events={CAL_EVENTS} defaultView="week" now={new Date(2026, 11, 15, 9)} defaultDate={new Date(2026, 11, 15)} hours={[8, 19]} />;
}

/* ---------- نمایش تفاوت و JSON ---------- */
const BEFORE = `{
  "name": "kashi-shop",
  "version": "1.4.0",
  "currency": "IRR",
  "payment": {
    "gateway": "zarinpal",
    "timeout": 30
  },
  "features": ["cart", "wishlist"],
  "locale": "fa",
  "digits": "fa",
  "theme": "light",
  "analytics": true
}`;
const AFTER = `{
  "name": "kashi-shop",
  "version": "1.5.0",
  "currency": "IRT",
  "payment": {
    "gateway": "zarinpal",
    "timeout": 45,
    "retry": 2
  },
  "features": ["cart", "wishlist"],
  "locale": "fa",
  "digits": "fa",
  "theme": "light",
  "analytics": true
}`;
export function DiffDemo() {
  return <DiffViewer title="settings.json" before={BEFORE} after={AFTER} showLayoutToggle />;
}
export function DiffContextDemo() {
  return <DiffViewer title="settings.json" before={BEFORE} after={AFTER} context={1} layout="split" />;
}

const ORDER = {
  id: 140509812,
  status: "paid",
  customer: { name: "عطیه عبائیان", phone: "09121234567", vip: true },
  items: [
    { sku: "KSH-101", title: "ماگ سرامیکی", qty: 2, price: 450000 },
    { sku: "KSH-207", title: "دفتر یادداشت", qty: 1, price: 350000 },
  ],
  coupon: null,
  shipping: { method: "پست پیشتاز", trackingCode: "583920170100" },
};
export function JsonDemo() {
  return <JsonViewer title="GET /api/orders/140509812" data={ORDER} defaultExpandDepth={2} />;
}
export function JsonInvalidDemo() {
  return <JsonViewer json={'{ "name": "kashi", }'} title="ورودی کاربر" />;
}
