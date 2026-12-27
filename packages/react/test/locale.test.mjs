import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import * as K from "../dist/index.js";

const en = (el, messages) => render(h(K.KashiProvider, { locale: "en", messages }, el));
const PERSIAN = /[؀-ۿ]/;
const day = new Date(2026, 10, 7); // ۱۶ آبان ۱۴۰۵، شنبه

// همهٔ متن‌های داخلی باید با locale="en" انگلیسی شوند؛ هر حرف فارسی یعنی متنی جا مانده است
const CASES = {
  BillId: h(K.BillIdInput, { defaultValue: "7748317800142" }),
  PaymentId: h(K.PaymentIdInput, { billId: "7748317800142", defaultValue: "1770160" }),
  PaymentIdNoBill: h(K.PaymentIdInput, { billId: "" }),
  SignaturePad: h(K.SignaturePad, { label: "Signature" }),
  ImageCropper: h(K.ImageCropper, { src: "/x.jpg", alt: "Photo" }),
  Gantt: h(K.Gantt, { tasks: [{ id: "a", name: "Design", start: new Date(2026, 10, 1), end: new Date(2026, 10, 5), progress: 40 }, { id: "b", name: "Build", start: new Date(2026, 10, 6), end: new Date(2026, 10, 12), dependsOn: ["a"] }], today: new Date(2026, 10, 3), onTaskChange() {} }),
  Invoice: h(K.Invoice, { number: "1001", date: new Date(2026, 10, 7), seller: { name: "Kashi Co.", economicCode: "10380284790" }, buyer: { name: "Sara" }, items: [{ description: "Design work", quantity: 2, unitPrice: 5000000, discount: 100000 }] }),
  InfiniteScroll: h(K.InfiniteScroll, { hasMore: true, loading: true, onLoadMore() {}, mode: "button" }, h("div", null, "Item")),
  InfiniteScrollEnd: h(K.InfiniteScroll, { hasMore: false, onLoadMore() {} }, h("div", null, "Item")),
  InfiniteScrollError: h(K.InfiniteScroll, { hasMore: true, error: true, onLoadMore() {} }, h("div", null, "Item")),
  VirtualList: h(K.VirtualList, { items: ["a", "b", "c"], renderItem: (x) => x }),
  DataTablePro: h(K.DataTable, { caption: "Orders", getRowId: (r) => r.id, exportable: true, onCellEdit() {}, rows: [{ id: "1", name: "A", total: 10 }], columns: [{ key: "name", header: "Name", pin: "start" }, { key: "total", header: "Total", numeric: true, editable: true }] }),
  FiscalRange: h(K.DateRangePicker, { label: "Range", fiscalPresets: true, today: new Date(2026, 10, 7) }),
  Alert: h(K.Alert, { title: "Saved", onClose() {} }, "Done"),
  Drawer: h(K.Drawer, { open: false, onOpenChange() {}, title: "Filters" }, "x"),
  BottomSheet: h(K.BottomSheet, { open: false, onOpenChange() {}, title: "Sort", snapPoints: [0.5, 0.9] }, "x"),
  Navbar: h(K.Navbar, { brand: "Kashi", links: [{ href: "/", label: "Home", current: true }] }),
  EmptyPresets: h("div", null, ...["noData", "noResults", "error", "offline", "noAccess", "done"].map((p) => h(K.EmptyState, { key: p, preset: p }))),
  DataTableVirtual: h(K.DataTable, { caption: "Rows", rows: [], getRowId: (r) => r.id, columns: [{ key: "a", header: "A" }], virtual: true }),
  Banner: h(K.Banner, { onClose() {} }, "Hi"),
  Breadcrumb: h(K.Breadcrumb, { items: [{ label: "Home", href: "/" }, { label: "A", href: "/a" }, { label: "B", href: "/b" }, { label: "C" }], maxItems: 2 }),
  Button: h(K.Button, { loading: true }, "Save"),
  Input: h(K.Input, { label: "Name", optional: true, clearable: true, defaultValue: "x", type: "password" }),
  Spinner: h(K.Spinner),
  Progress: h(K.Progress, { value: 40, showValue: true, label: "Upload" }),
  Avatar: h(K.Avatar, { name: "Sara", status: "online" }),
  AvatarGroup: h(K.AvatarGroup, { max: 1 }, h(K.Avatar, { name: "A" }), h(K.Avatar, { name: "B" }), h(K.Avatar, { name: "C" })),
  Badge: h(K.Badge, { onRemove() {} }, "Tag"),
  Calendar: h(K.Calendar, { value: day, holidays: true }),
  DatePicker: h(K.DatePicker, { label: "Date", value: day }),
  DateRangePicker: h(K.DateRangePicker, { label: "Range" }),
  MonthPicker: h(K.MonthPicker, { value: { year: 1405, month: 8 } }),
  DateTile: h(K.DateTile, { date: new Date(2026, 2, 21) }),
  RelativeTime: h(K.RelativeTime, { date: new Date(Date.now() - 5 * 60000) }),
  Countdown: h(K.Countdown, { seconds: 3725 }),
  Carousel: h(K.Carousel, { label: "Products" }, h("div", null, "1"), h("div", null, "2")),
  CarouselFull: h(K.Carousel, { label: "Photos", effect: "fade", autoplay: 4000, lightbox: true, thumbnails: [h("img", { alt: "" }), h("img", { alt: "" })] }, h("div", null, "1"), h("div", null, "2")),
  Pagination: h(K.Pagination, { page: 2, total: 9, onChange() {}, pageSize: 10, onPageSizeChange() {}, jumper: true }),
  Stepper: h(K.Stepper, { steps: [{ title: "Cart" }, { title: "Pay" }], current: 1 }),
  Rating: h(K.Rating, { value: 3 }),
  Meter: h(K.Meter, { value: 9, max: 10, label: "Disk" }),
  Slider: h(K.Slider, { label: "Price", range: true, defaultValue: [10, 50] }),
  NumberInput: h(K.NumberInput, { label: "Qty", defaultValue: 1200, thousands: true }),
  OtpInput: h(K.OtpInput, { label: "Code" }),
  NationalIdInput: h(K.NationalIdInput, { label: "ID", defaultValue: "0012345678" }),
  CardNumberInput: h(K.CardNumberInput, { label: "Card", defaultValue: "6104337812345678" }),
  IbanInput: h(K.IbanInput, { label: "IBAN" }),
  MobileInput: h(K.MobileInput, { label: "Mobile" }),
  PostalCodeInput: h(K.PostalCodeInput, { label: "Postal" }),
  TimeInput: h(K.TimeInput, { label: "Time" }),
  TimePicker: h(K.TimePicker, { label: "Time", defaultValue: "09:30" }),
  TimeClock: h(K.TimeClock, { defaultValue: "21:40" }),
  TimeClockMinutes: h(K.TimeClock, { defaultValue: "07:05", defaultView: "minute" }),
  PriceInput: h(K.PriceInput, { label: "Amount", defaultValue: 1250000 }),
  Money: h(K.Money, { value: 1250000, signed: true }),
  BankCard: h(K.BankCard, { number: "6104337812345678", iban: "IR270170000000100324200001", expiry: "05/08", masked: true }),
  PaymentReceipt: h(K.PaymentReceipt, { status: "success", amount: 250000, merchant: "Shop", trackingCode: "123", cardNumber: "6104337812345678", date: day }),
  PasswordStrength: h(K.PasswordStrength, { password: "abc" }),
  PersianTextarea: h(K.PersianTextarea, { label: "Text", defaultValue: "two  spaces" }),
  TagInput: h(K.TagInput, { label: "Tags", defaultValue: ["a"] }),
  MultiSelect: h(K.MultiSelect, { label: "Pick", options: [{ value: "a", label: "A" }], defaultValue: ["a"] }),
  Combobox: h(K.Combobox, { label: "Pick", options: [{ value: "a", label: "A" }] }),
  FileUpload: h(K.FileUpload, {}),
  FileUploadForm: h(K.FileUpload, { name: "docs", required: true, resizeImages: { maxDimension: 1600 } }),
  ColorPicker: h(K.ColorPicker, { label: "Color" }),
  CopyButton: h(K.CopyButton, { value: "x" }),
  InlineEdit: h(K.InlineEdit, { label: "Name", defaultValue: "" }),
  DataTable: h(K.DataTable, { columns: [{ key: "a", header: "A" }], rows: [], selectable: true, getRowId: (r) => r.a }),
  Stat: h(K.StatCard, { label: "Sales", value: "10", change: 12.5 }),
  BarChart: h(K.BarChart, { title: "Sales", data: [{ label: "Jan", value: 1500 }, { label: "Feb", value: 2_500_000 }] }),
  PieChart: h(K.PieChart, { title: "Share", data: [1, 2, 3, 4, 5, 6].map((v) => ({ label: `L${v}`, value: v })) }),
  ActivityHeatmap: h(K.ActivityHeatmap, { data: {}, year: 1405 }),
  AppointmentPicker: h(K.AppointmentPicker, { start: day, value: { date: day, time: "10:00" } }),
  Toaster: h(K.Toaster),
  SideNav: h(K.SideNav, { sections: [{ items: [{ label: "Home", href: "/" }] }] }),
  Splitter: h(K.Splitter, {}, h("div", null, "a"), h("div", null, "b")),
  Sayad: h(K.SayadInput, { defaultValue: "1234" }),
  EconomicCode: h(K.EconomicCodeInput, { defaultValue: "10380284790" }),
  TaxId: h(K.TaxIdInput, { defaultValue: "a1123456789012345678" }),
  PersianInputKinds: h("div", null, ...["sayad", "economic-code", "tax-id"].map((k) => h(K.PersianInput, { key: k, kind: k }))),
  BusinessHours: h(K.BusinessHours, { now: day }),
  WeekdayPicker: h(K.WeekdayPicker, { defaultValue: [0, 6] }),
  WeekdayPickerLong: h(K.WeekdayPicker, { format: "long" }),
  Chat: h(K.ChatThread, {}, h(K.ChatDivider, null, "Today"), h(K.ChatMessage, { from: "user", time: new Date(Date.now() - 5 * 60000), status: "read", edited: true }, "Hi"), h(K.ChatMessage, { copyText: "x", onRetry() {}, onFeedback() {} }, "Hello"), h(K.TypingIndicator, { name: "Bot", showLabel: true }), h(K.TypingIndicator)),
  ChatComposer: h(K.ChatComposer, { onSend() {}, attach: true, showHint: true, maxLength: 10, value: "123456789" }),
  ChatComposerStop: h(K.ChatComposer, { onSend() {}, streaming: true }),
  StreamingText: h(K.StreamingText, { text: "Hello world", streaming: true }),
  CodeBlock: h(K.CodeBlock, { code: "const a = 1;" }),
  CodeBlockLang: h(K.CodeBlock, { code: "x", language: "ts" }),
  Sortable: h(K.SortableList, { items: [{ id: "a" }], getId: (x) => x.id, getLabel: () => "Task", onReorder() {} }),
  Kanban: h(K.Kanban, { columns: [{ id: "a", title: "Todo", items: [] }, { id: "b", title: "Done", items: [{ id: "x" }] }], getId: (x) => x.id, getLabel: () => "Card", onChange() {}, onAdd() {} }),
  Gallery: h(K.Gallery, { images: [{ src: "a.png", alt: "Photo" }, { src: "b.png", alt: "Photo 2" }], max: 1 }),
  Lightbox: h(K.Lightbox, { images: [{ src: "a.png", alt: "Photo" }, { src: "b.png", alt: "Photo 2" }], index: 0, onIndexChange() {} }),
  RichText: h(K.RichTextEditor, { defaultValue: "<p>x</p>" }),
  RichTextLabel: h(K.RichTextEditor, { label: "Notes", error: "Required" }),
  Notifications: h(K.NotificationCenter, { items: [{ id: "1", title: "Hi", time: day, read: false }, { id: "2", title: "Old", time: new Date(2026, 9, 1), read: true }], now: day, onReadAll() {}, onSettings() {}, viewAllHref: "#" }),
  NotificationsEmpty: h(K.NotificationList, { items: [] }),
  QRCode: h(K.QRCode, { value: "https://example.com" }),
  QRCodeTooLong: h(K.QRCode, { value: "x".repeat(4000) }),
  Scheduler: h(K.Scheduler, { events: [{ id: "1", title: "Meeting", start: new Date(2026, 10, 7, 9), end: new Date(2026, 10, 7, 10) }], date: day, now: day }),
  SchedulerDay: h(K.Scheduler, { events: [], date: day, now: day, view: "day" }),
  DescriptionList: h(K.DescriptionList, { title: "Order", items: [{ label: "Code", value: "A-12", copyable: true }, { label: "Note", value: null }] }),
  Cascader: h(K.Cascader, { label: "Place", options: [{ value: "a", label: "North", children: [{ value: "a1", label: "Hill" }] }], defaultValue: ["a", "a1"] }),
  TreeSelect: h(K.TreeSelect, { label: "Units", multiple: true, items: [{ id: "a", label: "Sales", children: [{ id: "a1", label: "East" }] }], defaultValue: ["a1"] }),
  TransferList: h(K.TransferList, { items: [{ key: "a", label: "Alpha" }, { key: "b", label: "Beta", disabled: true }], defaultValue: ["a"], showMoveAll: true }),
  TransferEmpty: h(K.TransferList, { items: [] }),
  FilterBuilder: h(K.FilterBuilder, { fields: [{ name: "status", label: "Status", type: "select", options: [{ value: "on", label: "On" }] }, { name: "amount", label: "Amount", type: "money" }, { name: "date", label: "Date", type: "date" }], defaultValue: { combinator: "and", rules: [{ field: "status", operator: "eq", value: "on" }, { field: "amount", operator: "between", value: [1000, null] }, { combinator: "or", rules: [{ field: "date", operator: "after", value: "2026-11-07" }] }] } }),
  FilterEmpty: h(K.FilterBuilder, { fields: [{ name: "n", label: "Name", type: "text" }] }),
  NavigationBar: h(K.NavigationBar, { items: [{ value: "a", label: "Home", icon: h("svg"), badge: 120 }, { value: "b", label: "Inbox", icon: h("svg"), badge: true }] }),
  List: h(K.List, { header: "Messages" }, h(K.ListItem, { title: "Design team", description: "Meeting at 10", onDelete() {}, actions: [{ label: "Archive", onSelect() {} }] })),
  SplitButton: h(K.SplitButton, { menu: h(K.SubMenu, { label: "Share" }, h(K.MenuItem, {}, "Email")) }, "Publish"),
  FabMenu: h(K.FabMenu, { icon: h("svg"), label: "Add" }, h(K.MenuItem, {}, "Photo")),
  DataImport: h(K.DataImport, { fields: [{ key: "nid", label: "National ID", type: "nationalId" }], onImport() {} }),
  PivotTable: h(K.PivotTable, { caption: "Sales", configurable: true, exportable: true, data: [{ city: "Tehran", item: "Tea", month: "", amount: 1200 }], fields: [{ key: "city", label: "City" }, { key: "item", label: "Item" }, { key: "month", label: "Month" }, { key: "amount", label: "Amount", kind: "measure" }], defaultLayout: { rows: ["city", "item"], columns: ["month"], values: ["amount"] } }),
  GroupedTable: h(K.DataTable, { caption: "Sales", selectable: true, groupBy: "city", rows: [{ id: "1", city: "", amount: 1200 }], getRowId: (r) => r.id, columns: [{ key: "city", header: "City" }, { key: "amount", header: "Amount", numeric: true, aggregate: "sum" }] }),
  OrgChart: h(K.OrgChart, { items: [{ id: "a", name: "Sara", title: "CEO", children: [{ id: "b", name: "Ali" }] }] }),
  Barcode: h("div", null, h(K.Barcode, { value: "KSH-1" }), h(K.Barcode, { value: "سلام" })),
  BarcodeScanner: h(K.BarcodeScanner, { onScan() {} }),
  AudioPlayer: h(K.AudioPlayer, { src: "a.mp3", duration: 75 }),
  AudioRecorder: h(K.AudioRecorder, {}),
  Reasoning: h("div", null, h(K.Reasoning, { thinking: true, steps: [{ title: "Read", status: "done" }, { title: "Count", status: "running" }, { title: "Write", status: "pending" }, { title: "Send", status: "error" }] }), h(K.Reasoning, { seconds: 72 })),
  Sources: h(K.Sources, { items: [1, 2, 3, 4, 5, 6].map((n) => ({ title: `Page ${n}`, url: `https://s${n}.com` })) }),
  Citation: h(K.Citation, { index: 1, source: { title: "Returns", url: "https://a.com" } }),
  ToolCall: h("div", null, ...["waiting", "running", "done", "error"].map((status) => h(K.ToolCall, { key: status, name: "Search", status, seconds: 1.2, input: { a: 1 }, output: "ok", error: "Down", defaultOpen: true, onRetry() {}, onCancel() {} }))),
  ApprovalCard: h("div", null, ...["pending", "approved", "rejected", "expired"].map((status) => h(K.ApprovalCard, { key: status, title: "Send email", status, rememberable: true }))),
  MessageFeedback: h(K.MessageFeedback, {}),
  ProductCard: h("div", null, h(K.ProductCard, { title: "Pot", price: 90, oldPrice: 120, stock: 2, rating: 4.5, reviews: 12, onAdd() {}, onFavoriteChange() {} }), h(K.ProductCard, { title: "Cup", price: null, stock: 0 })),
  PricingCard: h("div", null, ...[0, 90, null].map((price) => h(K.PricingCard, { key: String(price), name: "Pro", price, oldPrice: 120, featured: true, current: price === 0, onSelect() {}, features: [{ text: "Support", included: false }] }))),
  Testimonial: h(K.Testimonial, { name: "Sara", rating: 4.5 }, "Great"),
  AnnouncementBar: h(K.AnnouncementBar, { items: ["Sale", "Free shipping"], until: new Date(Date.now() + 9e7) }),
  SiteFooter: h(K.SiteFooter, { columns: [{ title: "Shop", links: [{ label: "Cart", href: "#", external: true }] }], phone: "123", email: "a@b.com", address: "Tehran", social: [{ label: "X", href: "#", icon: h("svg") }], legal: [{ label: "Terms", href: "#" }] }),
  Gauge: h("div", null, ...[50, 80, 95].map((value) => h(K.Gauge, { key: value, label: "CPU", value, unit: "percent", warning: 75, critical: 90 }))),
  ActivityRings: h(K.ActivityRings, { rings: [{ label: "Steps", value: 7400, max: 10000 }] }),
  DateWheelPicker: h(K.DateWheelPicker, { defaultValue: new Date(2026, 10, 7) }),
  TimeWheelPicker: h(K.TimeWheelPicker, { defaultValue: "09:30" }),
  Persona: h(K.Persona, { name: "Sara", secondary: "Product", status: "busy" }),
  InfoLabel: h(K.InfoLabel, { info: "24 digits", required: true, htmlFor: "x" }, "IBAN"),
  Link: h(K.Link, { href: "https://example.com", external: true }, "Terms"),
  ToolbarMenu: h(K.Toolbar, { "aria-label": "Tools", overflow: "menu" }, h("button", null, "Bold")),
  TabsMenu: h(K.Tabs, { defaultValue: "a" }, h(K.TabList, { "aria-label": "Parts", overflow: "menu" }, h(K.Tab, { value: "a" }, "One"))),
};

for (const [name, el] of Object.entries(CASES)) {
  test(`locale="en": ${name} بدون متن فارسی`, () => {
    const html = en(el);
    const hit = html.match(new RegExp(`.{0,40}${PERSIAN.source}+.{0,20}`));
    assert.equal(hit, null, `${name}: ${hit?.[0]}`);
  });
}

test('locale="en": متن‌های انگلیسی، ارقام لاتین و تاریخ شمسی به انگلیسی', () => {
  assert.match(en(CASES.FilterBuilder), /Status is On and Amount between from 1 thousand Toman and Date after 1405\/08\/16/);
  assert.match(en(CASES.FilterEmpty), /No filter/);
  assert.match(en(CASES.DescriptionList), /aria-label="Copy Code"/);
  assert.match(en(CASES.TransferList), /1 item|1 items/);
  assert.match(en(CASES.Calendar), /aria-label="Saturday, 16 Aban 1405"/);
  assert.match(en(CASES.Calendar), /Holiday/);
  assert.match(en(CASES.Money), /1,250,000/);
  assert.match(en(CASES.PriceInput), /one million two hundred fifty thousand Toman/);
  assert.match(en(CASES.Pagination), /aria-label="Go to page, 1 to 9"/);
  assert.match(en(CASES.DateTile), /Nowruz/);
  assert.match(en(CASES.RelativeTime), /5 minutes ago/);
});

test('locale="en": نام شهرها داده است، ولی متن‌های فیلد شهر انگلیسی‌اند', () => {
  const html = en(h(K.CitySelect, {}));
  assert.match(html, /placeholder="City name, e.g. Kashan"/);
  assert.match(html, /aria-label="Show options"/);
});

test('locale="en": نام انگلیسی بانک', async () => {
  assert.match(en(CASES.BankCard), /Bank Mellat/);
  assert.equal(K.KashiProvider && (await import("@kashi-ui/persian")).bankName({ name: "بانک ملت", slug: "mellat" }, "en"), "Bank Mellat");
});

test("messages: عوض کردن یک متن بدون از دست دادن بقیه", () => {
  const html = en(h(K.Alert, { title: "x", onClose() {} }), { alert: { close: "Dismiss" } });
  assert.match(html, /aria-label="Dismiss"/);
  const fa = render(h(K.KashiProvider, { messages: { common: { loading: "صبر کنید" } } }, h(K.Spinner)));
  assert.match(fa, /صبر کنید/);
  assert.equal(K.enMessages.common.close, "Close");
});

test("بدون KashiProvider همه‌چیز مثل قبل فارسی است", () => {
  assert.match(render(CASES.Calendar), /aria-label="شنبه ۱۶ آبان ۱۴۰۵"/);
  assert.match(render(CASES.Money), /۱٬۲۵۰٬۰۰۰/);
});
