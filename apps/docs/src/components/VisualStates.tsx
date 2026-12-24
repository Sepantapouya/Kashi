// حالت‌هایی که نمونه‌های مستندات نشان نمی‌دهند ولی باگ‌های ظاهری معمولاً همان‌جاست:
// خطا کنار فیلد بی‌خطا، برچسب اختیاری، متن بلند، غیرفعال، و همان کامپوننت‌ها به انگلیسی. فقط برای تست تصویری.
import { PriceRange, SearchSuggest, SwatchGroup } from "@kashi-ui/react";
import * as V from "./demos-variants";
import {
  BusinessHours, ChatComposer, ChatMessage, ChatThread, CodeBlock, EconomicCodeInput, Kanban, NotificationList, SayadInput, Scheduler, SortableList,
  TaxIdInput, TypingIndicator, WeekdayPicker,
} from "@kashi-ui/react";
import { DataTable, EmptyState, Navbar } from "@kashi-ui/react";
import { BillIdInput, PaymentIdInput, Gantt, Invoice, SignaturePad, InfiniteScroll, VirtualList } from "@kashi-ui/react";
import {
  AddressForm, Alert, Badge, Button, CardNumberInput, Checkbox, DatePicker, Input, KashiProvider, NationalIdInput,
  Pagination, PriceInput, RadioGroup, Radio, Select, Switch, Tab, TabList, TabPanel, Tabs, Textarea, TimeInput,
  Card, CardBody, Carousel, Kbd, SegmentedControl, SideNav, Tooltip,
} from "@kashi-ui/react";

import { AudioPlayer, AudioRecorder, Barcode, BarcodeScanner, DataImport, OrgChart, PivotTable } from "@kashi-ui/react";
import { COMPANY, SALES, WAVE } from "./demos-records";
import { AnnouncementBar, ApprovalCard, MessageFeedback, Reasoning, Sources, ToolCall } from "@kashi-ui/react";
import { SOURCES, STEPS } from "./demos-ai";
import { FooterDemo, PricingDemo, ProductDemo, ProductRowDemo, TestimonialDemo, TestimonialLargeDemo } from "./demos-shop";
import { ActivityRings, DateWheelPicker, Fab, Gauge, InfoLabel, Link, List, ListItem, NavigationBar, Persona, SplitButton, TimeWheelPicker, Toolbar } from "@kashi-ui/react";

const day = new Date(2026, 10, 7);
const dot = <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7}><circle cx="10" cy="10" r="6" /></svg>;
const noop = () => {};

const tile = (a: string, b: string, label = "") => (
  <div style={{ display: "grid", placeItems: "end start", aspectRatio: "16 / 9", padding: 12, background: `linear-gradient(135deg, ${a}, ${b})`, color: "#fff", fontWeight: 700 }}>{label}</div>
);
const thumb = (a: string, b: string) => <div style={{ aspectRatio: "1", background: `linear-gradient(135deg, ${a}, ${b})` }} />;
const COLORS: [string, string][] = [["#0b8077", "#2740ed"], ["#dd5e02", "#7c3aed"], ["#166534", "#0ea5e9"]];

/** موبایل: کنترل تکه‌ای با پنج گزینه، منوی کناری در ستون ۲۵۰ پیکسلی، تولتیپ داخل کارت بریده، کلید در متن فارسی و دکمهٔ ساده */
const VL_PEOPLE = ["کاوه", "سارا", "علی", "مریم", "رضا", "زهرا", "امیر", "نگار"].map((n, i) => ({ id: i, name: `${n} ${i + 1}`, note: i % 3 === 0 ? "یزد · مشتری ویژه با سابقهٔ خرید بیش از پنج سال و تخفیف همیشگی" : "کرمان" }));

export function MobileExtras() {
  return (
    <>
      <SegmentedControl aria-label="بازه" defaultValue="week" options={[
        { value: "day", label: "امروز" }, { value: "week", label: "این هفته" }, { value: "month", label: "این ماه" }, { value: "season", label: "این فصل" }, { value: "year", label: "امسال" },
      ]} />
      <div data-visual="sidenav-250" style={{ inlineSize: 250, border: "1px dashed var(--k-border-primary)" }}>
        <SideNav sections={[{ label: "فروشگاه", items: [
          { label: "سفارش‌های در انتظار بررسی", href: "#", current: true, badge: <Badge size="sm" tone="brand">۱۲۸</Badge> },
          { label: "اسکیل‌ها", href: "#", badge: <Badge size="sm">۴۲</Badge> },
        ] }]} />
      </div>
      <Card data-visual="tooltip-card" style={{ overflow: "hidden" }}>
        <CardBody style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <strong>فروشگاه نارون</strong>
          <Tooltip content="هویت فروشنده با مدارک رسمی بررسی شده است" delay={0}>
            <button type="button" className="k-btn k-btn--tertiary k-btn--sm" data-tip-trigger="">تأییدشده</button>
          </Tooltip>
        </CardBody>
      </Card>
      <p data-visual="kbd-in-text" style={{ margin: 0 }}>برای جستجو <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd> را بزنید، سپس نام را بنویسید.</p>
      <button type="button" data-plain-button="">دکمهٔ سادهٔ بدون کلاس</button>
    </>
  );
}

const TAB_NAMES = ["اطلاعات حساب", "امنیت و ورود", "اعلان‌ها", "روش‌های پرداخت", "نشانی‌ها", "تاریخچهٔ سفارش"];

/** زبانه‌های بیشتر از عرض و محتوای پهن پنل؛ نباید ظرف ۳۷۵ پیکسلی (یا ستون auto) را پهن کنند */
export function WideTabs({ variant = "line" }: { variant?: "line" | "pill" | "segmented" }) {
  return (
    <Tabs defaultValue="t0" variant={variant}>
      <TabList aria-label="تنظیمات">
        {TAB_NAMES.map((t, i) => <Tab key={t} value={`t${i}`}>{t}</Tab>)}
      </TabList>
      {TAB_NAMES.map((t, i) => (
        <TabPanel key={t} value={`t${i}`}>
          <pre dir="ltr" tabIndex={0} style={{ margin: 0, overflowX: "auto" }}>npm i @kashi-ui/react @kashi-ui/css @kashi-ui/icons @kashi-ui/persian</pre>
        </TabPanel>
      ))}
    </Tabs>
  );
}

function Fields() {
  return (
    <>
      <section data-visual="fields-row-error" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        <Input label="پلاک" required error="پلاک را بنویسید." />
        <Input label="واحد" optional />
        <Input label="کد پستی" hint="ده رقم بدون خط تیره" />
      </section>
      <section data-visual="address-errors">
        <AddressForm
          defaultValue={{ province: "تهران", city: "تهران", street: "ولیعصر" }}
          errors={{ street: "نشانی را کامل‌تر بنویسید.", plaque: "پلاک را بنویسید.", postalCode: "کد پستی معتبر نیست." }}
        />
      </section>
      <section data-visual="inputs-invalid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <NationalIdInput label="کد ملی" defaultValue="0012345679" error="کد ملی معتبر نیست." />
        <CardNumberInput label="شماره کارت" defaultValue="6104337812345678" />
        <PriceInput label="مبلغ" defaultValue={1250000} />
        <TimeInput label="ساعت" defaultValue="09:30" />
        <DatePicker label="تاریخ" value={day} onChange={noop} />
        <Select label="شهر" disabled options={[{ value: "a", label: "تهران" }]} />
      </section>
      <section data-visual="long-text" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Textarea label="توضیحات بسیار طولانی که در یک خط جا نمی‌شود و باید درست بشکند" hint="راهنمای بلندی که دو خط می‌شود تا ببینیم فاصله‌ها و چیدمان زیر فیلد درست می‌ماند" />
        <Alert tone="warning" title="عنوان هشدار">متن هشداری که از یک خط بیشتر است و باید کنار آیکون درست بشکند و از کادر بیرون نزند.</Alert>
      </section>
      <section data-visual="controls" style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <Checkbox label="پذیرش قوانین" defaultChecked />
        <Checkbox label="غیرفعال" disabled />
        <Switch label="اعلان‌ها" defaultChecked />
        <RadioGroup label="روش ارسال" defaultValue="a" variant="inline"><Radio value="a" label="پیک" /><Radio value="b" label="پست" /></RadioGroup>
        <Badge tone="success">پرداخت شد</Badge>
        <Button loading>ثبت</Button>
        <Button variant="primary" disabled>غیرفعال</Button>
        <Pagination page={3} total={12} onChange={noop} />
      </section>
    </>
  );
}

export default function VisualStates() {
  return (
    <div style={{ display: "grid", gap: 32, padding: 24, maxWidth: 960 }}>
      <Fields />
      <div dir="ltr" lang="en" data-visual-group="en" style={{ display: "grid", gap: 32 }}>
        <KashiProvider locale="en">
          <section data-visual="en-fields" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
            <Input label="No." required error="Enter the number." />
            <Input label="Unit" optional />
            <DatePicker label="Date" value={day} onChange={noop} />
          </section>
          <section data-visual="en-address">
            <AddressForm errors={{ plaque: "Enter the number." }} />
          </section>
        </KashiProvider>
      </div>
      {/* آخر صفحه تا ارتفاعش جای بخش‌های دیگر را جابه‌جا نکند. ستون auto: پیش از رفع باگ، زبانه‌ها و پنل این ظرف ۳۴۳ پیکسلی را پهن‌تر می‌کردند */}
      {/* ۱.۶: فیلد کد، کارت رادیو با نشان و قیمت، گالری محو شونده با تصویرهای کوچک */}
      <section data-visual="v16-forms" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 16 }}>
          <Input label="کد تخفیف" variant="code" placeholder="مثلاً NOWRUZ-1405" />
          <Input label="کلید لایسنس" variant="code" defaultValue="KASHI-7F3Q-0O1L" error="این کلید قبلاً استفاده شده است." />
          <div dir="ltr" lang="en"><KashiProvider locale="en"><Input label="Coupon" variant="code" placeholder="e.g. SPRING-25" defaultValue="" /></KashiProvider></div>
        </div>
        <RadioGroup label="نوع لایسنس" variant="cards" defaultValue="team">
          <Radio value="solo" label="شخصی" description="یک نفر" meta="۹۰ هزار تومان" />
          <Radio value="team" label="تیمی" badge="پیشنهادی" description="تا ۱۰ نفر، با به‌روزرسانی یک‌ساله که متنش بلند است" meta="۴۹۰ هزار تومان" />
          <Radio value="org" label="سازمانی" description="بدون محدودیت" meta="تماس بگیرید" disabled />
        </RadioGroup>
      </section>
      <section data-visual="v16-gallery" style={{ inlineSize: 420 }}>
        <Carousel label="گالری" effect="fade" lightbox thumbnails={COLORS.map(([a, b]) => thumb(a, b))}>
          {COLORS.map(([a, b], i) => <div key={i}>{tile(a, b, `عکس ${["۱", "۲", "۳"][i]}`)}</div>)}
        </Carousel>
      </section>
      <section data-visual="v2-commerce" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
        <div style={{ display: "grid", gap: 16 }}>
          <Select label="شهر محل تحویل کالا که برچسبش بلند است" placeholder="انتخاب کنید" options={[{ value: "a", label: "تهران، منطقهٔ یک، شمیران و حومهٔ آن با نام بلند" }, { value: "b", label: "اصفهان" }]} defaultValue="a" />
          <Select label="نقش" error="یک نقش انتخاب کنید." placeholder="انتخاب کنید" required options={[{ value: "x", label: "مدیر" }]} />
          <Select label="غیرفعال" disabled options={[{ value: "x", label: "مدیر" }]} />
          <SearchSuggest placeholder="جستجو در همهٔ کالاها" defaultValue="ساعت مچی زنانهٔ بند فلزی" />
        </div>
        <div style={{ display: "grid", gap: 16, inlineSize: 300 }}>
          <PriceRange label="قیمت" min={0} max={2_500_000_000} step={1_000_000} defaultValue={[125_000_000, 2_480_000_000]} />
          <SwatchGroup label="رنگ" defaultValue={["silver"]} options={[{ value: "white", label: "سفید", color: "#fff" }, { value: "silver", label: "نقره‌ای متالیک براق", color: "radial-gradient(#fff, #a9adb3)" }, { value: "x", label: "ناموجود", color: "#111", disabled: true }]} />
        </div>
      </section>
      <section data-visual="v28-navbar" style={{ display: "grid", gap: 16 }}>
        <Navbar sticky={false} collapseBelow="sm" brand="فروشگاه کاشی با نام بلند" links={[{ href: "#", label: "خانه" }, { href: "#", label: "محصولات و خدمات", current: true }, { href: "#", label: "وبلاگ", badge: "جدید" }]} actions={<Button size="sm" variant="primary">ثبت‌نام</Button>} />
        <div style={{ inlineSize: 375 }}><Navbar sticky={false} collapseBelow="lg" brand="کاشی" links={[{ href: "#", label: "خانه", current: true }]} actions={<Button size="sm">ورود</Button>} /></div>
        <KashiProvider locale="en"><Navbar sticky={false} brand="Kashi" links={[{ href: "#", label: "Home", current: true }, { href: "#", label: "Docs" }]} /></KashiProvider>
        <Navbar sticky={false} collapseBelow="sm" variant="pill" centered brand="کاشی" links={[{ href: "#", label: "خانه" }, { href: "#", label: "محصولات", current: true }, { href: "#", label: "وبلاگ" }]} actions={<Button size="sm">ورود</Button>} />
        <div style={{ padding: 12, background: "var(--k-bg-secondary)" }}><Navbar sticky={false} collapseBelow="sm" floating variant="pill" brand="کاشی" links={[{ href: "#", label: "خانه", current: true }, { href: "#", label: "قیمت‌ها" }]} actions={<Button size="sm" variant="primary">ثبت‌نام</Button>} /></div>
      </section>
      <section data-visual="v28-empty" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, alignItems: "start" }}>
        <EmptyState preset="noResults" size="sm" bordered actions={<Button size="sm" variant="secondary">پاک کردن فیلترها</Button>} />
        <EmptyState preset="error" bordered title="بارگذاری سفارش‌ها با یک عنوان خیلی بلند انجام نشد" />
        <KashiProvider locale="en"><EmptyState preset="offline" size="lg" /></KashiProvider>
      </section>
      <section data-visual="v28-virtual-table" style={{ inlineSize: 520 }}>
        <DataTable caption="۲۰۰۰ ردیف" virtual maxHeight="12rem" striped compact selectable getRowId={(r) => r.id}
          rows={Array.from({ length: 2000 }, (_, i) => ({ id: String(i), name: `مشتری شمارهٔ ${i + 1}`, amount: (i * 7919) % 100000 }))}
          columns={[{ key: "name", header: "نام" }, { key: "amount", header: "مبلغ", numeric: true }]} />
      </section>
      {/* ردیف‌های دوخطی در فهرست مجازی باریک: هیچ ردیفی روی ردیف بعدی نمی‌افتد (هم حالت اندازه‌گیری، هم fixedSize که خودش برمی‌گردد) */}
      <section data-visual="vlist-wrap" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, inlineSize: 560 }}>
        {[false, true].map((fixed) => (
          <VirtualList key={String(fixed)} fixedSize={fixed} estimateSize={44} height="15rem" label="مخاطبان" items={VL_PEOPLE} getKey={(p) => p.id}
            renderItem={(p) => (
              <div style={{ padding: "0.5rem 0.75rem", borderBlockEnd: "1px solid var(--k-border-secondary)" }}>
                <div style={{ fontWeight: 500 }}>{p.name}</div>
                <div style={{ color: "var(--k-text-secondary)", fontSize: "var(--k-text-sm)" }}>{p.note}</div>
              </div>
            )} />
        ))}
      </section>
      <section data-visual="v214-chat" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
        <ChatThread style={{ maxBlockSize: "none" }}>
          <ChatMessage from="user" status="failed" onRetry={noop} edited time="۱۰:۲۲">پیامی که ارسال نشد و متنش آن‌قدر بلند است که به چند خط می‌شکند تا شکستن خط دیده شود.</ChatMessage>
          <ChatMessage from="assistant" copyText="x" onFeedback={noop} feedback="down">Mixed: کاشی supports RTL and English inside one message. https://kashi.sepantapouya.com/docs/components/chat/</ChatMessage>
          <ChatMessage from="system">عطیه عبائیان به گروه پیوست</ChatMessage>
          <TypingIndicator name="دستیار" showLabel />
        </ChatThread>
        <KashiProvider locale="en">
          <div style={{ display: "grid", gap: 16 }} dir="ltr">
            <ChatThread style={{ maxBlockSize: "none" }}>
              <ChatMessage from="user" status="read" time="10:22">Hello in English</ChatMessage>
              <ChatMessage from="assistant" copyText="x" onRetry={noop}>سلام؛ پاسخ فارسی در رابط انگلیسی.</ChatMessage>
            </ChatThread>
            <ChatComposer onSend={noop} attach showHint maxLength={20} value="This message is too long for the limit" />
          </div>
        </KashiProvider>
      </section>
      <section data-visual="v214-composer-code" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
        <ChatComposer onSend={noop} streaming disabled={false} value="در حال پاسخ…" />
        <CodeBlock language="ts" lineNumbers highlightLines={[2]} wrap code={'// توضیح فارسی کنار کد\nconst veryLongVariableNameThatShouldWrapWhenWrapIsOn = "یک رشتهٔ فارسی بلند داخل کد که باید بشکند";\nexport default veryLongVariableNameThatShouldWrapWhenWrapIsOn;'} />
      </section>
      <section data-visual="v214-persian-fields" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, alignItems: "start" }}>
        <SayadInput label="شناسهٔ صیادی" error="شناسهٔ صیادی باید ۱۶ رقم باشد." defaultValue="12345678" />
        <EconomicCodeInput label="کد اقتصادی" defaultValue="10380284790" />
        <TaxIdInput label="شمارهٔ مالیاتی فاکتور" defaultValue="A1123456" error="شمارهٔ مالیاتی فاکتور باید ۲۲ نویسه از ارقام و حروف لاتین باشد." />
      </section>
      <section data-visual="v214-hours" style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24, alignItems: "start" }}>
        <BusinessHours now={new Date(2026, 10, 7, 10)} value={[{ open: true, ranges: [{ from: "17:00", to: "09:00" }] }, { open: true, ranges: [{ from: "09:00", to: "13:00" }, { from: "16:00", to: "20:00" }] }, ...Array.from({ length: 5 }, () => ({ open: false, ranges: [] }))]} />
        <div style={{ display: "grid", gap: 16 }}>
          <WeekdayPicker defaultValue={[0, 6]} />
          <KashiProvider locale="en"><div dir="ltr"><WeekdayPicker defaultValue={[1, 2]} format="long" /></div></KashiProvider>
        </div>
      </section>
      <section data-visual="v214-work" style={{ display: "grid", gap: 24 }}>
        <Kanban aria-label="تابلو" getId={(t: { id: string }) => t.id} getLabel={(t: { id: string; title: string }) => t.title} onChange={noop} onAdd={noop}
          columns={[{ id: "a", title: "ستونی با عنوان خیلی بلند برای آزمایش", limit: 1, items: [{ id: "1", title: "کارت اول با متن طولانی که به چند خط می‌شکند" }, { id: "2", title: "کارت دوم" }] }, { id: "b", title: "خالی", items: [] }, { id: "c", title: "انجام شد", items: [{ id: "3", title: "Done in English" }] }]} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
          <SortableList aria-label="فهرست" items={[{ id: "a", t: "مورد با متن بلند که باید درست کنار دستگیره بشکند و بیرون نزند" }, { id: "b", t: "Second item" }]} getId={(x) => x.id} getLabel={(x) => x.t} onReorder={noop} disabled />
          <div style={{ border: "1px solid var(--k-border-secondary)", borderRadius: 12 }}>
            <NotificationList now={day} items={[{ id: "1", title: "اعلانی با عنوان خیلی بلند که باید به چند خط بشکند و با نقطهٔ خوانده‌نشده هم‌پوشانی نداشته باشد", time: day }, { id: "2", title: "Read one", time: new Date(2026, 9, 1), read: true }]} onReadAll={noop} />
          </div>
        </div>
        <KashiProvider locale="en"><div dir="ltr"><Scheduler events={[{ id: "1", title: "Overlap A", start: new Date(2026, 10, 7, 9), end: new Date(2026, 10, 7, 11) }, { id: "2", title: "Overlap B", start: new Date(2026, 10, 7, 10), end: new Date(2026, 10, 7, 12) }]} date={day} now={new Date(2026, 10, 7, 10, 30)} startHour={8} endHour={13} hourHeight="2.5rem" /></div></KashiProvider>
      </section>
      {/* ۲.۲۵: قبض با خطا کنار قبض معتبر، گانت با نام بلند و انگلیسی، فاکتور باریک، امضای خطادار، جدول با ستون ثابت */}
      <section data-visual="v225-bill" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, alignItems: "start" }}>
        <BillIdInput label="شناسهٔ قبض" defaultValue="7748317800142" />
        <BillIdInput label="شناسهٔ قبض" defaultValue="7748317800143" error="شناسهٔ قبض معتبر نیست؛ آن را از روی قبض دوباره بخوانید." />
        <PaymentIdInput label="شناسهٔ پرداخت" billId="7748317800142" defaultValue="1770160" />
      </section>
      <section data-visual="v225-gantt" style={{ display: "grid", gap: 16 }}>
        <Gantt today={day} from={new Date(2026, 9, 28)} to={new Date(2026, 10, 18)} onTaskChange={noop} tasks={[
          { id: "a", name: "کاری با نام خیلی بلند که در ستون بریده می‌شود", start: new Date(2026, 10, 1), end: new Date(2026, 10, 6), progress: 100 },
          { id: "b", name: "پیاده‌سازی", start: new Date(2026, 10, 7), end: new Date(2026, 10, 12), progress: 35, dependsOn: ["a"], color: "var(--k-nemoodar-3)" },
          { id: "c", name: "تحویل", start: new Date(2026, 10, 14), end: new Date(2026, 10, 14), milestone: true, dependsOn: ["b"] },
        ]} />
        <KashiProvider locale="en"><div dir="ltr"><Gantt today={day} from={new Date(2026, 10, 1)} to={new Date(2026, 10, 14)} tasks={[{ id: "a", name: "Design", start: new Date(2026, 10, 2), end: new Date(2026, 10, 6), progress: 50 }, { id: "b", name: "Build", start: new Date(2026, 10, 7), end: new Date(2026, 10, 11), dependsOn: ["a"] }]} /></div></KashiProvider>
      </section>
      <section data-visual="v225-forms" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, alignItems: "start" }}>
        <SignaturePad label="امضای قرارداد" required error="برای ثبت قرارداد امضا لازم است." />
        <InfiniteScroll hasMore error onLoadMore={noop}><div className="k-card" style={{ padding: 12 }}>مورد اول</div></InfiniteScroll>
      </section>
      <section data-visual="v225-invoice" style={{ inlineSize: 420 }}>
        <Invoice number="۱۲" date={day} printButton={false} seller={{ name: "فروشنده‌ای با نام خیلی بلند برای آزمایش شکستن خط", economicCode: "10380284790", address: "تهران، خیابانی با نام طولانی، کوچهٔ شمارهٔ ۱۲، پلاک ۴۵، واحد ۷" }} buyer={{ name: "Sara" }} items={[{ description: "ردیفی با شرح بلند که باید در ستون شرح بشکند و عددها را جابه‌جا نکند", quantity: 1200, unitPrice: 125000000, discount: 5000000 }]} />
      </section>
      <section data-visual="v225-table-pinned" style={{ inlineSize: 420 }}>
        <DataTable caption="ستون ثابت" getRowId={(r: { id: string }) => r.id} exportable onCellEdit={noop}
          rows={[{ id: "1", name: "سارا", a: "تهران", b: 1200000, c: "ارسال شد" }, { id: "2", name: "علی", a: "شیراز", b: 980000, c: "در انتظار" }]}
          columns={[{ key: "name", header: "نام", pin: "start" }, { key: "a", header: "شهر" }, { key: "b", header: "مبلغ", numeric: true, editable: true }, { key: "c", header: "وضعیت" }]} />
      </section>
      {/* کامپوننت‌های گوشی: پنج مقصد با متن بلند، ردیف با متن بلند، سنجهٔ بحرانی و صفر، حلقه‌های پر و خالی، نوار ابزار باریک */}
      <section data-visual="mobile-nav" style={{ display: "grid", gap: 16, inlineSize: 343 }}>
        {(["always", "selected", "never"] as const).map((labels) => (
          <NavigationBar key={labels} labels={labels} aria-label={labels} defaultValue="b" items={[
            { value: "a", label: "خانه", icon: dot }, { value: "b", label: "سفارش‌های من", icon: dot, badge: 128 }, { value: "c", label: "جستجو", icon: dot, badge: true },
            { value: "d", label: "علاقه‌مندی‌ها", icon: dot, badge: 3 }, { value: "e", label: "حساب", icon: dot, disabled: true },
          ]} />
        ))}
      </section>
      <section data-visual="mobile-list" style={{ display: "grid", gap: 16, inlineSize: 343 }}>
        <List variant="card" header="پیام‌ها">
          <ListItem title="عنوانی خیلی بلند که در یک خط گوشی جا نمی‌شود و باید درست بریده یا شکسته شود" description="توضیح ردیف هم بلند است و نباید زیر دکمهٔ انتهای ردیف برود" trailing="۱۰:۲۴" onDelete={noop} />
          <ListItem title="انتخاب‌شده" selected href="#" />
          <ListItem title="غیرفعال" description="بدون کار" disabled onDelete={noop} />
        </List>
        <Persona name="عطیه عبائیان" secondary="مدیر محصول و مسئول هماهنگی تیم‌های طراحی و توسعه" status="busy" />
        <InfoLabel info="توضیح" required>برچسبی بلند کنار دکمهٔ توضیح</InfoLabel>
        <p>متنی با <Link href="#">پیوند داخل خط</Link> و <Link href="#" external>پیوند بیرونی</Link> و <Link disabled>پیوند غیرفعال</Link>.</p>
      </section>
      <section data-visual="mobile-actions" style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <SplitButton menu={null}>انتشار</SplitButton>
        <SplitButton menu={null} variant="secondary" size="sm">انتشار</SplitButton>
        <SplitButton menu={null} variant="danger" disabled>حذف</SplitButton>
        <Fab icon={dot} label="تازه" /><Fab icon={dot} label="سفارش تازه" extended variant="secondary" /><Fab icon={dot} label="تازه" variant="surface" size="lg" /><Fab icon={dot} label="تازه" disabled />
      </section>
      <section data-visual="ai-parts" style={{ display: "grid", gap: 16, inlineSize: 520 }}>
        <Reasoning steps={STEPS} seconds={72} defaultOpen /><Reasoning steps={[STEPS[0], { ...STEPS[1], status: "running" }, { ...STEPS[2], status: "pending" }]} thinking /><Sources items={SOURCES} /><Sources items={SOURCES} layout="list" />
        <ToolCall name="جستجوی سفارش" tool="find_order" input={{ order: 1248 }} output="پیدا شد" seconds={0.8} defaultOpen /><ToolCall name="ثبت بازگشت" status="error" error="سرویس جواب نداد." onRetry={() => {}} />
        <ApprovalCard title="ارسال ایمیل" details={[["گیرنده", "sara@example.ir"]]} rememberable /><ApprovalCard tone="danger" title="حذف پرونده" /><ApprovalCard title="ارسال ایمیل" status="approved" /><MessageFeedback defaultValue="down" />
      </section>
      <section data-visual="shop-products" style={{ inlineSize: 960 }}><ProductDemo /><ProductRowDemo /></section>
      <section data-visual="shop-pricing" style={{ inlineSize: 900 }}><PricingDemo /></section>
      <section data-visual="shop-page" style={{ display: "grid", gap: 16, inlineSize: 900 }}>
        <AnnouncementBar items={["ارسال رایگان", "مجموعهٔ زمستان"]} interval={0} /><AnnouncementBar tone="dark" items="تخفیف یلدا" /><AnnouncementBar tone="subtle" items="پشتیبانی تعطیلات" dismissible={false} />
        <TestimonialDemo /><TestimonialLargeDemo /><FooterDemo />
      </section>
      <section data-visual="shop-footer-narrow" style={{ inlineSize: 340 }}><FooterDemo /></section>
      <section data-visual="records-pivot" style={{ inlineSize: 720 }}>
        <PivotTable data={SALES} fields={[{ key: "category", label: "دسته" }, { key: "product", label: "کالا" }, { key: "month", label: "ماه", order: ["فروردین", "اردیبهشت", "خرداد"] }, { key: "qty", label: "تعداد", kind: "measure" }]} caption="تعداد فروش" configurable defaultLayout={{ rows: ["category", "product"], columns: ["month"], values: ["qty"] }} />
      </section>
      <section data-visual="records-org" style={{ inlineSize: 900 }}><OrgChart items={COMPANY} onSelect={() => {}} defaultSelected="cto" /></section>
      <section data-visual="records-org-list" style={{ inlineSize: 320 }}><OrgChart items={COMPANY} defaultCollapsed={["cpo"]} /></section>
      <section data-visual="records-media" style={{ display: "grid", gap: 16, inlineSize: 420 }}>
        <Barcode value="626000000001" format="ean13" /><Barcode value="KSH-1405-0231" height={40} />
        <AudioPlayer src="" title="پیام صوتی" duration={75} peaks={WAVE} preload="none" /><AudioPlayer src="" title="پادکست" duration={3725} preload="none" />
        <AudioRecorder label="توضیح صوتی" hint="با صدای خودتان بگویید." /><BarcodeScanner onScan={() => {}} />
      </section>
      <section data-visual="records-import" style={{ inlineSize: 640 }}><DataImport fields={[{ key: "nid", label: "کد ملی", type: "nationalId" }]} onImport={() => {}} /></section>
      <section data-visual="mobile-gauges" style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "end" }}>
        <Gauge label="صفر" value={0} unit="درصد" /><Gauge label="هشدار" value={80} warning={75} critical={90} unit="درصد" /><Gauge label="بحرانی" value={100} warning={75} critical={90} shape="half" />
        <ActivityRings rings={[{ label: "پر", value: 12, max: 10 }, { label: "خالی", value: 0 }, { label: "یک نامِ بلند برای حلقه", value: 25, max: 30 }]} />
      </section>
      <section data-visual="mobile-wheels" style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "start" }}>
        <DateWheelPicker defaultValue={day} /><TimeWheelPicker defaultValue="09:30" visible={3} /><TimeWheelPicker defaultValue="23:55" step={5} disabled />
      </section>
      <section data-visual="tabs-narrow" style={{ display: "grid", gap: 24, inlineSize: 343 }}>
        <WideTabs />
        <WideTabs variant="pill" />
        <WideTabs variant="segmented" />
      </section>
      <section data-visual="v241-variants" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, alignItems: "start" }}>
        <V.AccordionVariants /><V.StepperVariants /><V.TimelineVariants /><V.CardVariants /><V.TabsVariants /><V.SwitchVariants /><V.CheckboxVariants /><V.StatVariants />
        <V.SegmentedVariants /><V.ChipsVariants /><V.BreadcrumbVariants /><V.PaginationVariants /><V.ProgressVariants /><V.BadgeVariants /><V.RatingVariants /><V.DividerVariants />
      </section>
    </div>
  );
}
