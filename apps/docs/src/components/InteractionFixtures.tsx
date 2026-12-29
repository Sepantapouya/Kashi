// نمونه‌های ثابت برای تست تعامل (tests/interaction): صفحه‌کلید، تلهٔ فوکوس و بازگشت فوکوس.
// متن‌ها و گزینه‌ها عمداً ساده و پایدارند تا تست به محتوای مستندات وابسته نباشد. در فهرست سایت نیست.
import { useRef, useState } from "react";
import {
  Accordion, AccordionItem, Button, Card, Combobox, Dialog, Drawer, DropdownMenu, Input, MenuItem,
  Radio, RadioGroup, Select, Tab, TabList, TabPanel, Tabs,
  ChatComposer, Gallery, Gantt, ImageCropper, Kanban, Scheduler, SortableList, Splitter, type GanttTask, type KanbanColumn,
  CardNumberInput, CommandPalette, DatePicker, NationalIdInput, NumberInput, OtpInput, PlateInput, Popover, PriceInput, Rating, SegmentedControl,
  Slider, TagInput, TaxIdInput, Tooltip, TreeView,
} from "@kashi-ui/react";

const CITIES = [
  { value: "tehran", label: "تهران" },
  { value: "tabriz", label: "تبریز" },
  { value: "shiraz", label: "شیراز" },
  { value: "mashhad", label: "مشهد" },
];

export default function InteractionFixtures() {
  const [dialog, setDialog] = useState(false);
  const [alertDialog, setAlertDialog] = useState(false);
  const [focusDialog, setFocusDialog] = useState(false);
  const [hits, setHits] = useState(0);
  const [days, setDays] = useState<string[]>([]);
  const [ticks, setTicks] = useState("");
  const [fold, setFold] = useState(30);
  const loads = useRef(0);
  const nameField = useRef<HTMLInputElement>(null);
  const [drawer, setDrawer] = useState(false);
  const [city, setCity] = useState<string | null>(null);
  const [picked, setPicked] = useState("");
  const [order, setOrder] = useState([{ id: "a", t: "الف" }, { id: "b", t: "ب" }, { id: "c", t: "پ" }]);
  const [cols, setCols] = useState<KanbanColumn<{ id: string; t: string }>[]>([
    { id: "todo", title: "انجام", items: [{ id: "k1", t: "کارت یک" }] },
    { id: "done", title: "تمام", items: [] },
  ]);
  const [task, setTask] = useState<GanttTask>({ id: "g1", name: "طراحی", start: new Date(2026, 10, 3), end: new Date(2026, 10, 5) });
  const [split, setSplit] = useState(40);
  const [sent, setSent] = useState("");
  const [slot, setSlot] = useState("");
  const [date, setDate] = useState<Date | null>(new Date(2026, 10, 7));
  const [range, setRange] = useState<[number, number]>([20, 30]);
  const [otp, setOtp] = useState("");
  const [otpDone, setOtpDone] = useState(0);
  const [nid, setNid] = useState("");
  const [card, setCard] = useState("");
  const [qty, setQty] = useState<number | null>(5);
  const [tags, setTags] = useState<string[]>(["تهران"]);
  const [node, setNode] = useState("");
  const [palette, setPalette] = useState(false);
  const [command, setCommand] = useState("");
  const [stars, setStars] = useState(0);

  return (
    <main style={{ display: "grid", gap: "32px", padding: "24px", maxInlineSize: "40rem" }}>
      <section data-fixture="sortable">
        <SortableList aria-label="ترتیب" items={order} getId={(x) => x.id} getLabel={(x) => x.t} onReorder={setOrder} />
        <output id="sortable-value">{order.map((x) => x.id).join("")}</output>
      </section>
      <section data-fixture="kanban">
        <Kanban columns={cols} onChange={setCols} getId={(x) => x.id} getLabel={(x) => x.t} />
        <output id="kanban-value">{cols.map((c) => c.items.map((x) => x.id).join(",")).join("|")}</output>
      </section>
      <section data-fixture="gantt">
        <Gantt tasks={[task]} today={new Date(2026, 10, 1)} from={new Date(2026, 9, 30)} to={new Date(2026, 10, 12)} onTaskChange={(t, c) => setTask({ ...t, ...c })} />
        <output id="gantt-value">{`${task.start.getDate()}-${task.end.getDate()}`}</output>
      </section>
      <section data-fixture="splitter">
        <Splitter size={split} onSizeChange={setSplit} height="120px">{[<div key="a">یک</div>, <div key="b">دو</div>]}</Splitter>
        <output id="splitter-value">{split}</output>
      </section>
      <section data-fixture="cropper">
        <ImageCropper src="/og.png" alt="نمونه" aspect={1} />
      </section>
      <section data-fixture="composer">
        <ChatComposer onSend={({ text }) => setSent(text)} />
        <output id="composer-value">{sent}</output>
      </section>
      <section data-fixture="gallery">
        <Gallery images={[{ src: "/demo/tile-1.svg", alt: "یک" }, { src: "/demo/tile-2.svg", alt: "دو" }]} />
      </section>
      <section data-fixture="scheduler">
        <Scheduler events={[]} date={new Date(2026, 10, 7)} now={new Date(2026, 10, 7, 9)} startHour={8} endHour={10} onSlotClick={(d) => setSlot(`${d.getDate()}-${d.getHours()}:${d.getMinutes()}`)} />
        <output id="scheduler-value">{slot}</output>
      </section>
      <section data-fixture="dialog">
        <Button id="dialog-trigger" onClick={() => setDialog(true)}>باز کردن پنجره</Button>
        <button type="button" id="outside">دکمهٔ بیرون</button>
        <Dialog
          open={dialog}
          onOpenChange={setDialog}
          title="حذف فایل"
          description="این کار برگشت‌پذیر نیست."
          footer={<><Button onClick={() => setDialog(false)}>انصراف</Button><Button variant="primary" onClick={() => setDialog(false)}>حذف</Button></>}
        >
          <Input label="نام فایل" defaultValue="گزارش" />
        </Dialog>
      </section>

      <section data-fixture="alertdialog">
        <Button id="alert-trigger" onClick={() => setAlertDialog(true)}>حذف پروژه</Button>
        <Dialog role="alertdialog" tone="danger" open={alertDialog} onOpenChange={setAlertDialog} title="پروژه حذف شود؟"
          footer={<><Button onClick={() => setAlertDialog(false)}>انصراف</Button><Button variant="danger" onClick={() => setAlertDialog(false)}>حذف</Button></>} />
        <Button id="focus-trigger" onClick={() => setFocusDialog(true)}>تغییر نام</Button>
        <Dialog open={focusDialog} onOpenChange={setFocusDialog} initialFocus={nameField} title="تغییر نام"><Input label="نام تازه" ref={nameField} /></Dialog>
      </section>

      <section data-fixture="drawer">
        <Button id="drawer-trigger" onClick={() => setDrawer(true)}>فیلترها</Button>
        <Drawer open={drawer} onOpenChange={setDrawer} title="فیلترها" footer={<Button onClick={() => setDrawer(false)}>اعمال</Button>}>
          <Input label="جستجو" />
        </Drawer>
      </section>

      <section data-fixture="combobox">
        <Combobox label="شهر" options={CITIES} value={city} onChange={setCity} placeholder="انتخاب شهر" />
        <output id="combobox-value">{city ?? ""}</output>
      </section>

      <section data-fixture="select">
        <Select label="مرتب‌سازی" options={[{ value: "new", label: "جدیدترین" }, { value: "cheap", label: "ارزان‌ترین" }, { value: "popular", label: "پربازدیدترین" }]} defaultValue="new" />
      </section>

      <section data-fixture="tabs">
        <Tabs defaultValue="a">
          <TabList aria-label="بخش‌ها">
            <Tab value="a">مشخصات</Tab>
            <Tab value="b">نظرها</Tab>
            <Tab value="c">پرسش‌ها</Tab>
          </TabList>
          <TabPanel value="a">پنل مشخصات</TabPanel>
          <TabPanel value="b">پنل نظرها</TabPanel>
          <TabPanel value="c">پنل پرسش‌ها</TabPanel>
        </Tabs>
      </section>

      <section data-fixture="radio">
        <RadioGroup label="ارسال" defaultValue="post">
          <Radio value="post" label="پست" />
          <Radio value="courier" label="پیک" />
          <Radio value="pickup" label="تحویل حضوری" />
        </RadioGroup>
      </section>

      <section data-fixture="menu">
        <DropdownMenu trigger={<Button>گزینه‌ها</Button>} label="گزینه‌ها">
          <MenuItem onSelect={() => setPicked("edit")}>ویرایش</MenuItem>
          <MenuItem onSelect={() => setPicked("copy")}>رونوشت</MenuItem>
          <MenuItem onSelect={() => setPicked("delete")} tone="danger">حذف</MenuItem>
        </DropdownMenu>
        <output id="menu-value">{picked}</output>
      </section>

      <section data-fixture="accordion">
        <Accordion type="single">
          <AccordionItem title="ارسال چقدر طول می‌کشد؟">دو تا چهار روز کاری.</AccordionItem>
          <AccordionItem title="امکان مرجوعی هست؟">تا هفت روز.</AccordionItem>
        </Accordion>
      </section>
      <section data-fixture="datepicker">
        <DatePicker label="تاریخ تحویل" name="delivery" value={date} onChange={setDate} />
        <output id="datepicker-value">{date ? `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}` : ""}</output>
      </section>

      <section data-fixture="slider">
        <Slider label="بازهٔ قیمت" value={range} onChange={setRange} min={0} max={100} />
        <output id="slider-value">{range.join("-")}</output>
      </section>

      <section data-fixture="otp">
        <OtpInput label="کد تأیید" value={otp} onChange={setOtp} onComplete={() => setOtpDone((n) => n + 1)} />
        <output id="otp-value">{otp}</output>
        <output id="otp-done">{otpDone}</output>
      </section>

      <section data-fixture="digits">
        <NationalIdInput label="کد ملی" onValueChange={(v, ok) => setNid(`${v}:${ok}`)} />
        <output id="nid-value">{nid}</output>
        <CardNumberInput label="شماره کارت" onValueChange={(v, ok, bank) => setCard(`${v}:${ok}:${bank ?? ""}`)} />
        <output id="card-value">{card}</output>
        <PlateInput label="پلاک" />
        <TaxIdInput label="شمارهٔ مالیاتی" />
        <PriceInput label="مبلغ" />
      </section>

      <section data-fixture="number">
        <NumberInput label="تعداد" value={qty} onChange={setQty} min={1} max={20} />
        <output id="number-value">{qty ?? ""}</output>
      </section>

      <section data-fixture="tags">
        <TagInput label="شهرها" value={tags} onChange={setTags} />
        <output id="tags-value">{tags.join("|")}</output>
      </section>

      <section data-fixture="tree">
        <TreeView
          aria-label="پوشه‌ها"
          onSelect={(id) => setNode(id)}
          items={[
            { id: "docs", label: "اسناد", children: [{ id: "cv", label: "رزومه" }, { id: "tax", label: "مالیات" }] },
            { id: "pics", label: "تصاویر" },
          ]}
        />
        <output id="tree-value">{node}</output>
      </section>

      <section data-fixture="rating">
        <Rating label="امتیاز" value={stars} onChange={setStars} />
        <output id="rating-value">{stars}</output>
      </section>

      <section data-fixture="tooltip">
        <Tooltip content="ذخیرهٔ پیش‌نویس" delay={0}>
          <Button id="tooltip-trigger">ذخیره</Button>
        </Tooltip>
      </section>

      <section data-fixture="popover">
        <Popover trigger={<Button id="popover-trigger">فیلتر</Button>} title="فیلتر قیمت">
          <Input label="حداکثر" />
        </Popover>
      </section>

      <section data-fixture="popover-modal">
        <Popover modal trigger={<Button id="modal-pop-trigger">نام تازه</Button>} title="تغییر نام">
          <Input label="نام" />
          <Button>ذخیره</Button>
        </Popover>
        <Button id="modal-pop-behind" onClick={() => setHits((x) => x + 1)}>پشت پنجره</Button>
      </section>

      <section data-fixture="card-disabled">
        <Card interactive disabled><Button id="card-off" onClick={() => setHits((x) => x + 1)}>انتخاب</Button></Card>
        <output id="hits">{hits}</output>
      </section>

      <section data-fixture="segmented-multiple">
        <SegmentedControl multiple aria-label="روزها" value={days} onChange={setDays} options={[{ value: "a", label: "شنبه" }, { value: "b", label: "یکشنبه" }, { value: "c", label: "دوشنبه" }]} />
        <output id="days">{days.join("+")}</output>
      </section>

      <section data-fixture="tree-check">
        <TreeView
          checkable
          aria-label="استان‌ها"
          items={[{ id: "n", label: "شمال", children: [{ id: "g", label: "گیلان" }, { id: "m", label: "مازندران" }] }, { id: "s", label: "جنوب" }, { id: "bad", label: "خراب" }]}
          loadChildren={async (x) => { loads.current++; if (x.id === "bad") throw new Error("offline"); return [{ id: "b", label: "بوشهر", isLeaf: true }]; }}
          onCheckedChange={(ids) => setTicks(ids.join("+"))}
        />
        <output id="ticks">{ticks}</output>
      </section>

      <section data-fixture="splitter-collapsible">
        <Splitter collapsible label="فهرست" defaultSize={30} onSizeChange={setFold} height="120px">{[<button key="a" id="fold-inner">داخل پنل</button>, <div key="b">دو</div>]}</Splitter>
        <output id="fold">{fold}</output>
      </section>

      <section data-fixture="command">
        <Button id="command-trigger" onClick={() => setPalette(true)}>جستجوی فرمان</Button>
        <CommandPalette
          open={palette}
          onOpenChange={setPalette}
          items={[
            { id: "new", label: "سفارش تازه", onSelect: () => setCommand("new") },
            { id: "report", label: "گزارش فروش", onSelect: () => setCommand("report") },
            { id: "settings", label: "تنظیمات", onSelect: () => setCommand("settings") },
          ]}
        />
        <output id="command-value">{command}</output>
      </section>
    </main>
  );
}
