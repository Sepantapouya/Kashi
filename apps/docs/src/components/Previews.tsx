// پیش‌نمایش کوچک هر کامپوننت در صفحهٔ فهرست؛ فقط نمایشی (inert)، بدون hydrate
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./LiteIcon";
import type { IconName } from "@kashi-ui/icons";
import { toFaDigits } from "@kashi-ui/persian";
import {
  Accordion, AccordionItem, Alert, Avatar, AvatarGroup, Badge, Banner, Breadcrumb, Button, ButtonGroup, Calendar, Card, CardBody, CardDescription,
  CardHeader, CardTitle, CardNumberInput, BarChart, ActivityHeatmap, IranMap, Meter, Checkbox, ChipGroup, Countdown, Divider, EmptyState, IbanInput, Input, Kbd, MobileInput, NationalIdInput,
  PersianInput, BankCard, DateTile, KeyboardFixInput, LegalIdInput, Money, PaymentReceipt, PersianTextarea,
  NumberInput, OtpInput, Pagination, PasswordStrength, PlateInput, PostalCodeInput, PriceInput, Progress, Radio, RadioGroup, Rating,
  SegmentedControl, Select, Skeleton, Slider, StatCard, Stepper, Switch, Tab, TabList, Tabs, TagInput, Textarea, Timeline,
  PriceRange, SwatchGroup, QRCode, WeekdayPicker, TimeClock,
  AnnouncementBar, ApprovalCard, MessageFeedback, PricingCard, ProductCard, Reasoning, SiteFooter, Sources, Testimonial, ToolCall,
  AudioPlayer, Barcode, OrgChart, ActivityRings, Fab, Gauge, Link, List, ListItem, NavigationBar, Persona, Result, Toggle, ToggleGroup, DiffViewer, JsonViewer, TableOfContents,
} from "@kashi-ui/react";

const I = ({ d }: { d: IconName }) => <Icon name={d} />;
const folder = "folder";
const PEAKS = [0.2, 0.35, 0.6, 0.45, 0.8, 1, 0.7, 0.4, 0.25, 0.5, 0.75, 0.9, 0.55, 0.3, 0.2, 0.45, 0.65, 0.85, 0.6, 0.4];
const wavePath = (p: number[]) => p.map((v, i) => `M${i * 3 + 1} ${16 - v * 14}v${(v * 28).toFixed(1)}`).join("");
const Box = ({ children, cls = "" }: { children: ReactNode; cls?: string }) => <div className={`pv ${cls}`}>{children}</div>;

const menu = (
  <div className="k-menu pv-menu" role="presentation">
    <div className="k-menu__item">ویرایش <Kbd>E</Kbd></div>
    <div className="k-menu__item" data-active="">کپی <Kbd>D</Kbd></div>
    <div className="k-menu__separator" />
    <div className="k-menu__item k-menu__item--danger">حذف</div>
  </div>
);

export const previews: Record<string, ReactNode> = {
  chat: (
    <Box cls="pv-chat">
      <div className="k-msg" data-from="user"><div className="k-msg__main"><div className="k-msg__bubble">سلام، سفارشم کجاست؟</div></div></div>
      <div className="k-msg" data-from="assistant"><div className="k-msg__main"><div className="k-msg__bubble">در راه است؛ فردا می‌رسد.</div></div></div>
      <div className="k-typing"><span className="k-typing__dots"><i /><i /><i /></span></div>
    </Box>
  ),
  "chat-composer": (
    <Box cls="pv--field">
      <div className="k-composer">
        <div className="k-composer__input" style={{ color: "var(--k-text-quaternary)" }}>پیامتان را بنویسید…</div>
        <div className="k-composer__bar"><span className="k-composer__tool"><I d="paperclip" /></span><span className="k-composer__send"><I d="arrow-up" /></span></div>
      </div>
    </Box>
  ),
  "streaming-text": (
    <Box cls="pv--field"><p className="k-stream">کاشی برای فارسی ساخته شده است، نه ترجمه<span className="k-stream__cursor" /></p></Box>
  ),
  "code-block": (
    <Box cls="pv--field">
      <figure className="k-code"><figcaption className="k-code__head"><span className="k-code__lang">tsx</span><span className="k-code__btn"><I d="copy" /></span></figcaption>
        <pre className="k-code__pre" dir="ltr"><code><span className="k-code__line"><span className="k-code__text"><span className="k-code__t-keyword">import</span> {"{ Chat }"} <span className="k-code__t-keyword">from</span> <span className="k-code__t-string">"@kashi-ui/react"</span></span></span></code></pre>
      </figure>
    </Box>
  ),
  sortable: (
    <Box cls="pv--field pv-sort">
      {["طراحی صفحهٔ ورود", "اتصال درگاه", "تست روی گوشی"].map((t, i) => (
        <div key={t} className="k-sortable__item" data-dragging={i === 1 ? "" : undefined}><span className="k-sortable__handle"><I d="drag-handle" /></span>{t}</div>
      ))}
    </Box>
  ),
  kanban: (
    <Box cls="pv-kanban">
      {[["برای انجام", 2], ["در حال انجام", 1]].map(([t, n]) => (
        <div key={t as string} className="k-kanban__col"><div className="k-kanban__head"><span className="k-kanban__title">{t}</span><span className="k-kanban__count">{toFaDigits(n)}</span></div>
          {Array.from({ length: n as number }, (_, i) => <div key={i} className="k-kanban__card"><span className="k-kanban__label">{["طراحی", "پرداخت", "ترجمه"][i + (n === 1 ? 2 : 0)]}</span></div>)}
        </div>
      ))}
    </Box>
  ),
  gallery: (
    <Box cls="pv-gallery">
      {[1, 2, 3, 4].map((i) => <span key={i} className="k-gallery__item"><img src={`/demo/tile-${i}.svg`} alt="" /></span>)}
    </Box>
  ),
  "rich-text": (
    <Box cls="pv--field">
      <div className="k-rte__box">
        <div className="k-rte__bar">{(["bold", "italic", "list", "link"] as IconName[]).map((n, i) => <span key={n} className="k-rte__tool" aria-pressed={i === 0}><I d={n} /></span>)}</div>
        <div className="k-rte__area" style={{ minBlockSize: 0 }}><p><strong>کاشی</strong> برای متن فارسی</p></div>
      </div>
    </Box>
  ),
  notifications: (
    <Box cls="pv--field pv-notif">
      {[["سارا نظر گذاشت", true], ["سفارش ارسال شد", true], ["پرداخت انجام شد", false]].map(([t, u]) => (
        <div key={t as string} className="k-notif__item" data-unread={u ? "" : undefined}><span className="k-notif__main"><span className="k-notif__text"><span className="k-notif__item-title">{t}</span><span className="k-notif__time">۵ دقیقه پیش</span></span></span>{u && <span className="k-notif__dot"><span /></span>}</div>
      ))}
    </Box>
  ),
  "signature-pad": (
    <Box cls="pv--field">
      <div className="k-signature" style={{ inlineSize: "100%" }}>
        <div className="k-signature__pad" style={{ blockSize: "6.5rem" }}>
          <svg viewBox="0 0 200 70" style={{ position: "absolute", inset: "0.75rem 1.5rem", color: "var(--k-text-primary)" }} aria-hidden="true"><path d="M10 48c12-30 22-34 24-20s-6 22 4 10 14-30 20-16-4 26 8 14 10-12 18-8 6 10 18 2 16-8 30-6 20 2 40-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          <span className="k-signature__line" aria-hidden="true">×</span>
        </div>
      </div>
    </Box>
  ),
  "image-cropper": (
    <Box>
      <div className="k-cropper" data-shape="circle" style={{ inlineSize: "11rem" }}>
        <div className="k-cropper__stage" style={{ blockSize: "7.5rem", background: "linear-gradient(135deg, var(--k-firoozeh-400), var(--k-lajvard-600))" }}>
          <div className="k-cropper__frame" style={{ inlineSize: "5.5rem", blockSize: "5.5rem" }}><span className="k-cropper__grid" style={{ opacity: 1 }} /></div>
        </div>
      </div>
    </Box>
  ),
  gantt: (
    <Box cls="pv--field pv-gantt">
      {[["پژوهش", 0, 3, 100, 1], ["طراحی", 2, 4, 60, 2], ["ساخت", 5, 5, 10, 3]].map(([n, s, l, p, c]) => (
        <div key={n as string} className="pv-gantt__row">
          <span className="pv-gantt__name">{n}</span>
          <span className="pv-gantt__track"><span className="k-gantt__bar" style={{ position: "absolute", insetBlock: "0.3rem", insetInlineStart: `${(s as number) * 10}%`, inlineSize: `${(l as number) * 10}%`, animation: "none", "--progress": `${p}%`, "--k-gantt-color": `var(--k-nemoodar-${c})` } as CSSProperties}><span className="k-gantt__fill" /></span></span>
        </div>
      ))}
    </Box>
  ),
  "virtual-list": (
    <Box cls="pv--field">
      <div className="k-vlist" style={{ blockSize: "7.5rem", contain: "none" }}>
        {["سارا ۱", "علی ۲", "مریم ۳", "رضا ۴"].map((n, i) => <div key={n} style={{ padding: "0.45rem 0.75rem", borderBlockEnd: "1px solid var(--k-border-secondary)", fontSize: "var(--k-text-sm)" }}>{n}<span className="pv-muted"> · {["تهران", "شیراز", "تبریز", "رشت"][i]}</span></div>)}
      </div>
      <span className="pv-muted">۱۰٬۰۰۰ مورد، ۱۲ مورد ساخته‌شده</span>
    </Box>
  ),
  "infinite-scroll": (
    <Box cls="pv--field">
      <div className="k-infinite" style={{ gap: "0.4rem" }}>
        {["خبر ۱", "خبر ۲"].map((n) => <div key={n} className="k-card" style={{ padding: "0.5rem 0.75rem", fontSize: "var(--k-text-sm)" }}>{n}</div>)}
        <span className="k-skeleton k-infinite__sk" style={{ blockSize: "1.9rem" }} />
      </div>
    </Box>
  ),
  invoice: (
    <Box cls="pv--field">
      <div className="k-invoice" style={{ padding: "0.75rem", gap: "0.5rem", fontSize: "0.6875rem" }}>
        <div className="k-invoice__head" style={{ paddingBlockEnd: "0.4rem" }}><b>صورتحساب فروش</b><span className="pv-muted" style={{ marginInlineStart: "auto" }}>۱۴۰۵/۰۹/۰۹</span></div>
        {[["طراحی رابط", "۱۸۰٬۰۰۰٬۰۰۰"], ["پیاده‌سازی", "۲۸۵٬۰۰۰٬۰۰۰"]].map(([a, b]) => <div key={a} style={{ display: "flex", justifyContent: "space-between" }}><span>{a}</span><span>{b}</span></div>)}
        <div className="k-invoice__words" style={{ padding: "0.25rem 0.5rem" }}>جمع: ۵۶۴٬۳۰۰٬۰۰۰ ریال</div>
      </div>
    </Box>
  ),
  "qr-code": <Box><QRCode value="https://kashi.sepantapouya.com" size={104} /></Box>,
  scheduler: (
    <Box cls="pv-sched">
      {["ش", "ی", "د", "س"].map((d, i) => (
        <div key={d} className="pv-sched__col"><span className="pv-sched__day">{d}</span>
          {i % 2 === 0 && <span className="k-sched__event" style={{ position: "static", inlineSize: "auto", blockSize: `${2 + i}rem`, "--k-sched-color": `var(--k-chart-${i + 1})` } as CSSProperties}><span className="k-sched__event-title">جلسه</span></span>}
          {i === 1 && <span className="k-sched__event" style={{ position: "static", inlineSize: "auto", blockSize: "3rem", marginBlockStart: "1rem", "--k-sched-color": "var(--k-chart-3)" } as CSSProperties}><span className="k-sched__event-title">مشاوره</span></span>}
        </div>
      ))}
    </Box>
  ),
  "business-hours": <Box><WeekdayPicker defaultValue={[0, 1, 2, 3, 4]} /></Box>,
  button: <Box><Button variant="primary">ذخیره</Button><Button>انصراف</Button></Box>,
  input: <Box cls="pv--field"><Input label="ایمیل" placeholder="you@example.com" /></Box>,
  select: <Box cls="pv--field"><Select label="شهر" options={[{ value: "t", label: "تهران" }]} defaultValue="t" /></Box>,
  checkbox: <Box cls="pv--col"><Checkbox label="مرا به خاطر بسپار" defaultChecked /><Checkbox label="خبرنامه" /></Box>,
  radio: <Box cls="pv--col"><RadioGroup label="ارسال" name="pv-r" defaultValue="a"><Radio value="a" label="پیک" /><Radio value="b" label="پست" /></RadioGroup></Box>,
  switch: <Box cls="pv--col"><Switch label="اعلان‌ها" defaultChecked /><Switch label="حالت تیره" /></Box>,
  badge: <Box><Badge tone="success" dot>فعال</Badge><Badge tone="brand">جدید</Badge><Badge tone="warning">در انتظار</Badge></Box>,
  card: <Box cls="pv--field"><Card><CardHeader><CardTitle as="p">پلن حرفه‌ای</CardTitle><CardDescription>برای تیم‌ها</CardDescription></CardHeader></Card></Box>,
  alert: <Box cls="pv--field"><Alert tone="success" title="ذخیره شد">تغییرات اعمال شد.</Alert></Box>,
  avatar: <Box><AvatarGroup max={4} size="md" aria-label="تیم"><Avatar name="عطیه عبائیان" brand /><Avatar name="سپنتا پویا" /><Avatar name="مریم کریمی" color="auto" /><Avatar name="رضا نوری" /><Avatar name="نگار صادقی" /></AvatarGroup></Box>,
  tabs: <Box cls="pv--field"><Tabs defaultValue="a"><TabList aria-label="نمونه"><Tab value="a">حساب</Tab><Tab value="b">امنیت</Tab><Tab value="c">پرداخت</Tab></TabList></Tabs></Box>,
  tooltip: <Box><span className="pv-tip"><span className="k-tooltip pv-tip__bubble" role="presentation">کپی شد</span><Button size="sm">کپی</Button></span></Box>,
  dialog: <Box><div className="pv-dialog"><p className="pv-dialog__title">حذف پروژه؟</p><p className="pv-dialog__text">این کار برگشت‌پذیر نیست.</p><div className="pv-dialog__actions"><Button size="sm">انصراف</Button><Button size="sm" variant="danger">حذف</Button></div></div></Box>,
  toast: <Box><div className="k-toast pv-static" data-tone="success"><span className="k-toast__body"><span className="k-toast__title">پیام ارسال شد</span></span></div></Box>,
  "dropdown-menu": <Box>{menu}</Box>,
  table: <Box cls="pv--field"><table className="k-table pv-table"><thead><tr><th>مشتری</th><th className="k-table__num">مبلغ</th></tr></thead><tbody><tr><td>مریم کریمی</td><td className="k-table__num">۳٬۹۰۰٬۰۰۰</td></tr><tr><td>سپنتا پویا</td><td className="k-table__num">۱٬۲۵۰٬۰۰۰</td></tr></tbody></table></Box>,
  pagination: <Box cls="pv-pag"><Pagination page={3} total={5} /></Box>,
  breadcrumb: <Box><Breadcrumb items={[{ label: "خانه", href: "#" }, { label: "تنظیمات", href: "#" }, { label: "امنیت" }]} /></Box>,
  accordion: <Box cls="pv--field"><Accordion type="single"><AccordionItem title="رایگان است؟" defaultOpen>بله، با MIT.</AccordionItem><AccordionItem title="با Next.js؟">بله.</AccordionItem></Accordion></Box>,
  stepper: <Box cls="pv--field"><Stepper current={1} steps={[{ title: "سبد" }, { title: "ارسال" }, { title: "پرداخت" }]} /></Box>,
  progress: <Box cls="pv--col pv--field"><Progress value={64} aria-label="بارگذاری" /><Progress value={30} size="sm" aria-label="فضا" /></Box>,
  skeleton: <Box cls="pv--row"><Skeleton circle width="2.5rem" height="2.5rem" /><div className="pv--col pv--grow"><Skeleton width="70%" /><Skeleton width="45%" /></div></Box>,
  "empty-state": <Box><EmptyState icon={<I d={folder} />} title="هنوز پروژه‌ای ندارید" className="pv-empty" /></Box>,
  divider: <Box cls="pv--col pv--field"><span className="pv-muted">بخش اول</span><Divider label="یا" /><span className="pv-muted">بخش دوم</span></Box>,
  combobox: <Box cls="pv--field"><div className="k-input"><input className="k-input__control" defaultValue="اصف" readOnly /></div><ul className="k-listbox k-listbox--inline pv-list"><li className="k-option" data-active=""><span className="k-option__body"><span><mark>اصف</mark>هان</span></span></li></ul></Box>,
  "command-palette": <Box cls="pv--field"><div className="pv-cmd"><div className="pv-cmd__search"><I d="search" /><span>جستجوی دستور…</span><Kbd>⌘K</Kbd></div><div className="pv-cmd__item" data-active="">داشبورد</div><div className="pv-cmd__item">تنظیمات</div></div></Box>,
  "tag-input": <Box cls="pv--field"><TagInput aria-label="برچسب" defaultValue={["طراحی", "React"]} /></Box>,
  "file-upload": <Box cls="pv--field"><div className="k-dropzone pv-drop"><span className="k-dropzone__icon"><I d="upload" /></span><span className="k-dropzone__title">فایل را اینجا رها کنید</span></div></Box>,
  slider: <Box cls="pv--field"><Slider label="قیمت" defaultValue={[20, 70]} /></Box>,
  "number-input": <Box cls="pv--field"><NumberInput aria-label="تعداد" defaultValue={2} min={1} unit="نفر" /></Box>,
  popover: <Box><div className="pv-pop"><Button size="sm">فیلتر</Button><div className="k-popover pv-static"><p className="k-popover__title">فیلترها</p><Checkbox label="پرداخت‌شده" defaultChecked /></div></div></Box>,
  "stat-card": <Box cls="pv--field"><StatCard label="فروش" value="۱۸۴٫۵" unit="میلیون" change={12.4} /></Box>,
  timeline: <Box cls="pv--field"><Timeline items={[{ title: "سفارش تأیید شد", time: "۵ دقیقه پیش", tone: "success" }, { title: "پرداخت انجام شد", time: "دیروز" }]} /></Box>,
  drawer: <Box><div className="pv-drawer" aria-hidden="true"><span className="pv-drawer__page" /><div className="pv-drawer__panel"><p className="pv-dialog__title">فیلترها</p><Checkbox label="فقط موجود" defaultChecked /><Switch label="ارسال رایگان" /><Button size="sm" variant="primary">اعمال</Button></div></div></Box>,
  "bottom-sheet": <Box><div className="pv-phone" aria-hidden="true"><div className="pv-sheet"><span className="pv-sheet__handle" /><p className="pv-dialog__title">مرتب‌سازی</p><span className="pv-sheet__row" data-on="">جدیدترین</span><span className="pv-sheet__row">ارزان‌ترین</span></div></div></Box>,
  navbar: <Box cls="pv--field"><div className="pv-navbar" aria-hidden="true"><b>کاشی</b><span data-on="">محصولات</span><span>قیمت‌ها</span><span>وبلاگ</span><Button size="sm" variant="primary">ورود</Button></div></Box>,
  form: <Box cls="pv--field pv--col"><Input label="کد ملی" defaultValue="۱۲۳۴۵۶۷۸۹۰" error="کد ملی معتبر نیست." dir="ltr" /><Button size="sm" variant="primary">ثبت</Button></Box>,
  "side-nav": <Box cls="pv--field"><nav className="k-sidenav pv-sidenav" aria-hidden="true"><ul className="k-sidenav__group"><li><span className="k-sidenav__item" aria-current="page"><I d="home" /><span className="k-sidenav__text">داشبورد</span></span></li><li><span className="k-sidenav__item"><I d="chart" /><span className="k-sidenav__text">گزارش‌ها</span></span></li></ul></nav></Box>,
  "segmented-control": <Box><SegmentedControl aria-label="نما" defaultValue="b" options={[{ value: "a", label: "روز" }, { value: "b", label: "هفته" }, { value: "c", label: "ماه" }]} /></Box>,
  "copy-button": <Box><Button size="sm" iconStart={<I d="copy" />}>کپی</Button><Badge tone="success">کپی شد</Badge></Box>,
  banner: <Box cls="pv--field"><Banner tone="brand">نسخهٔ تازه منتشر شد.</Banner></Box>,
  rating: <Box><Rating value={4.5} readOnly showValue /></Box>,
  "tree-view": <Box cls="pv--field"><ul className="k-tree" role="presentation"><li className="k-tree__item" aria-expanded="true"><div className="k-tree__row"><span className="k-tree__toggle"><I d="chevron-right" /></span><span className="k-tree__icon"><I d={folder} /></span><span className="k-tree__label">اسناد</span></div><ul role="presentation" className="pv-tree-sub"><li className="k-tree__item" aria-selected="true"><div className="k-tree__row"><span className="k-tree__spacer" /><span className="k-tree__label">قرارداد.pdf</span></div></li></ul></li></ul></Box>,
  "button-group": <Box><ButtonGroup aria-label="نما"><Button aria-pressed>روز</Button><Button>هفته</Button><Button>ماه</Button></ButtonGroup></Box>,
  chips: <Box><ChipGroup aria-label="وضعیت" defaultValue={["a"]} options={[{ value: "a", label: "پرداخت‌شده", count: 12 }, { value: "b", label: "لغوشده" }]} /></Box>,
  "password-strength": <Box cls="pv--field"><PasswordStrength password="Kashi20" showRules={false} /></Box>,
  // فارسی
  "date-picker": <Box><Calendar value={new Date(2026, 9, 27)} className="pv-cal" /></Box>,
  "time-picker": <Box><TimeClock defaultValue="09:30" className="pv-clock" /></Box>,
  "date-range": <Box><Calendar range={{ start: new Date(2026, 9, 23), end: new Date(2026, 9, 27) }} value={new Date(2026, 9, 27)} className="pv-cal" /></Box>,
  "national-id": <Box cls="pv--field"><NationalIdInput aria-label="کد ملی" defaultValue="0013542419" /></Box>,
  "card-number": <Box cls="pv--field"><CardNumberInput aria-label="شماره کارت" defaultValue="6104337812345678" /></Box>,
  iban: <Box cls="pv--field"><IbanInput aria-label="شبا" defaultValue="IR820540102680020817909002" /></Box>,
  mobile: <Box cls="pv--field"><MobileInput aria-label="موبایل" defaultValue="09123456789" /></Box>,
  otp: <Box><OtpInput aria-label="کد" length={5} defaultValue="۴۸۲" /></Box>,
  price: <Box cls="pv--field"><PriceInput aria-label="مبلغ" defaultValue={2500000} /></Box>,
  input: <Box cls="pv--col"><PersianInput kind="iban" aria-label="شبا" defaultValue="IR820540102680020817909002" /><PersianInput kind="price" aria-label="مبلغ" defaultValue={2500000} showWords={false} /></Box>,
  "legal-id": <Box cls="pv--field"><LegalIdInput aria-label="شناسهٔ ملی" defaultValue="10380284790" /></Box>,
  "keyboard-fix": <Box cls="pv--field"><KeyboardFixInput aria-label="جستجو" defaultValue="sghl o,fd" /></Box>,
  // eslint-disable-next-line kashi/no-arabic-chars, kashi/zwnj -- متن عمداً غلط: پیش‌نمایش اصلاح خودکار
  "text-fix": <Box cls="pv--field"><PersianTextarea aria-label="متن" defaultValue="كتاب ها را مي خوانم" rows={1} /></Box>,
  money: <Box cls="pv--col"><Money value={1250000} size="lg" /><Money value={3_400_000_000} compact /><Money value={-85000} signed size="sm" /></Box>,
  "bank-card": <Box><BankCard number="6104337712345678" holder="سپنتا پویا" expiry="08/05" masked style={{ ["--k-bankcard-width" as string]: "15rem" }} /></Box>,
  receipt: <Box><PaymentReceipt status="success" amount={250000} style={{ scale: "0.7", maxInlineSize: "17rem" }} /></Box>,
  "date-tile": <Box><DateTile date={new Date(2026, 2, 21)} size="sm" /><DateTile date={new Date(2026, 9, 27)} size="sm" /></Box>,
  time: <Box cls="pv--field"><Input aria-label="ساعت" defaultValue="۰۹:۳۰" dir="ltr" /></Box>,
  "postal-code": <Box cls="pv--field"><PostalCodeInput aria-label="کد پستی" defaultValue="1193653471" /></Box>,
  plate: <Box><PlateInput aria-label="پلاک" defaultValue={{ first: "12", letter: "ب", middle: "345", region: "67" }} /></Box>,
  "month-picker": <Box><div className="pv-months">{["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور"].map((m, i) => <span key={m} className="k-monthpicker__month pv-month" aria-pressed={i === 4}>{m}</span>)}</div></Box>,
  countdown: <Box><Countdown seconds={154} variant="blocks" /></Box>,
  "activity-heatmap": <Box cls="pv-heat"><ActivityHeatmap year={1405} data={Object.fromEntries(Array.from({ length: 200 }, (_, i) => [new Date(2026, 2, 21 + i * 1.7).toISOString().slice(0, 10), (i * 7) % 9]))} /></Box>,
  "iran-map": <Box cls="pv-map"><IranMap legend={false} data={{ "تهران": 9, "خراسان رضوی": 7, "اصفهان": 7, "فارس": 6, "آذربایجان شرقی": 5, "خوزستان": 5, "مازندران": 4, "البرز": 4, "گیلان": 3, "کرمان": 3, "یزد": 2, "قم": 2, "کرمانشاه": 2, "همدان": 1, "سمنان": 1 }} /></Box>,
  appointment: (
    <Box cls="pv--field pv-appt">
      <div className="pv-appt__days">
        {[["امروز", "۱۲"], ["فردا", "۱۳"], ["سه‌شنبه", "۱۴"]].map(([w, d], i) => (
          <span key={d} className="k-appt__day" aria-checked={i === 1 ? "true" : "false"}><span className="k-appt__weekday">{w}</span><span className="k-appt__date">{d}</span></span>
        ))}
      </div>
      <div className="k-appt__times">
        {["۰۹:۰۰", "۰۹:۳۰", "۱۰:۰۰", "۱۰:۳۰", "۱۱:۰۰", "۱۱:۳۰"].map((t, i) => (
          <span key={t} className="k-appt__time" aria-checked={i === 2 ? "true" : "false"} style={{ display: "grid", placeItems: "center", ...(i === 1 ? { background: "transparent", color: "var(--k-text-quaternary)", textDecoration: "line-through" } : {}) }}>{t}</span>
        ))}
      </div>
    </Box>
  ),
  address: (
    <Box cls="pv--field pv-address">
      <div className="pv-address__row">
        <div className="k-input"><input className="k-input__control" defaultValue="اصفهان" readOnly /></div>
        <div className="k-input"><input className="k-input__control" defaultValue="کاشان" readOnly /></div>
      </div>
      <div className="k-input"><input className="k-input__control" defaultValue="خیابان امیرکبیر، پلاک ۱۲" readOnly /></div>
      <div className="k-input"><input className="k-input__control" dir="ltr" defaultValue="۸۷۱۳۷-۱۴۵۶۸" readOnly /></div>
    </Box>
  ),
  province: <Box cls="pv--field"><div className="k-input"><input className="k-input__control" defaultValue="مشه" readOnly /></div><ul className="k-listbox k-listbox--inline pv-list"><li className="k-option" data-active=""><span className="k-option__body"><span>خراسان رضوی</span><span className="k-option__desc">مرکز: <mark>مشه</mark>د</span></span></li></ul></Box>,
  charts: <Box cls="pv--field"><BarChart title="فروش" data={[3, 5, 4, 7, 6, 9, 8].map((v, i) => ({ label: String(i + 1), value: v }))} labelMax={false} height="6rem" /></Box>,
  "context-menu": <Box><div className="pv-ctx"><span className="pv-muted">راست‌کلیک</span><div className="k-menu pv-menu" role="presentation"><div className="k-menu__item">باز کردن</div><div className="k-menu__item" data-active="">تغییر نام</div><div className="k-menu__separator" /><div className="k-menu__item k-menu__item--danger">حذف</div></div></div></Box>,
  "navigation-bar": <Box cls="pv--field"><NavigationBar value="home" items={[{ value: "home", label: "خانه", icon: <I d="home" /> }, { value: "search", label: "جستجو", icon: <I d="search" /> }, { value: "me", label: "من", icon: <I d="user" />, badge: true }]} /></Box>,
  list: <Box cls="pv--field"><List variant="card" size="sm" aria-label="تنظیمات"><ListItem title="حساب" leading={<I d="user" />} href="#" /><ListItem title="اعلان‌ها" leading={<I d="bell" />} trailing="روشن" /></List></Box>,
  "split-button": <Box><span className="k-split"><span className="k-btn k-btn--primary">انتشار</span><span className="k-menu-anchor"><span className="k-btn k-btn--primary k-btn--icon"><Icon name="chevron-down" size={18} /></span></span></span></Box>,
  fab: <Box><Fab size="sm" variant="surface" icon={<I d="edit" />} label="نوشتن" /><Fab icon={<I d="plus" />} label="سفارش تازه" /></Box>,
  link: <Box cls="pv--col"><span>متن <Link href="#">شرایط استفاده</Link></span><Link variant="standalone" href="#">همهٔ سفارش‌ها</Link></Box>,
  "info-label": <Box><span className="k-info-label"><span className="k-label">نرخ سود</span><span className="k-info-label__button"><Icon name="info" size={18} /></span></span></Box>,
  "data-import": <Box cls="pv--field pv--col"><div className="pv-row"><span className="k-badge k-badge--success">۴ ردیف درست</span><span className="k-badge k-badge--error">۱ خطا</span></div><div className="k-input" data-invalid=""><input className="k-input__control" dir="ltr" defaultValue="0499370898" aria-invalid="true" readOnly /></div><span className="k-hint k-hint--error">کد ملی معتبر نیست.</span></Box>,
  "pivot-table": <Box cls="pv--field"><table className="k-table k-table--compact pv-pivot" role="presentation"><tbody>{[["ادویه", "۴۰", "۶۵"], ["نوشیدنی", "۲۸", "۳۱"], ["جمع کل", "۶۸", "۹۶"]].map((r, i) => <tr key={r[0]}>{r.map((c, k) => <td key={k} className={i === 2 || k === 2 ? "k-pivot__total" : undefined}>{c}</td>)}</tr>)}</tbody></table></Box>,
  "org-chart": <Box cls="pv-org"><OrgChart collapsible={false} items={[{ id: "a", name: "نرگس", title: "مدیرعامل", children: [{ id: "b", name: "سامان", title: "فنی" }, { id: "c", name: "رضا", title: "مالی" }] }]} layout="list" /></Box>,
  barcode: <Box><Barcode value="626000000001" format="ean13" moduleWidth={1.5} height={56} /></Box>,
  "barcode-scanner": <Box cls="pv-scan"><div className="k-scanner__stage" style={{ background: "#4b5058" }}><span style={{ placeSelf: "center", opacity: 0.8 }}><Barcode value="9638507" format="ean8" moduleWidth={1} height={36} showText={false} /></span><span className="k-scanner__frame" /></div></Box>,
  reasoning: <Box cls="pv--field"><Reasoning defaultOpen seconds={6} steps={[{ title: "خواندن سفارش" }, { title: "پیدا کردن قانون بازگشت" }, { title: "نوشتن پاسخ", status: "pending" }]} /></Box>,
  sources: <Box cls="pv--field"><Sources items={[{ title: "شرایط بازگشت", url: "https://shop.ir" }, { title: "زمان برگشت پول", url: "https://help.ir" }]} /></Box>,
  "tool-call": <Box cls="pv--field pv--col"><ToolCall name="جستجوی سفارش" seconds={0.8} /><ToolCall name="ثبت بازگشت" status="running" /></Box>,
  "approval-card": <Box cls="pv--field"><ApprovalCard title="ارسال ایمیل به سارا" description="پاسخ سفارش ۱۲۴۸" /></Box>,
  "message-feedback": <Box><MessageFeedback defaultValue="up" /></Box>,
  "product-card": <Box cls="pv--field"><ProductCard layout="horizontal" title="کاشی هفت‌رنگ" image="/demo/tile-1.svg" price={480000} oldPrice={640000} rating={4.7} /></Box>,
  "pricing-card": <Box cls="pv--field"><div style={{ zoom: 0.72 }}><PricingCard featured name="حرفه‌ای" price={300000} period="ماهانه" /></div></Box>,
  testimonial: <Box cls="pv--field"><Testimonial variant="plain" name="نرگس کریمی" role="مدیر فروشگاه">ثبت سفارش به دو دقیقه رسید.</Testimonial></Box>,
  "announcement-bar": <Box cls="pv--field pv--col"><AnnouncementBar items="ارسال رایگان تا جمعه" /><AnnouncementBar tone="subtle" items="مجموعهٔ زمستان رسید" /></Box>,
  "site-footer": <Box cls="pv--field"><div style={{ zoom: 0.62 }}><SiteFooter brand="کارگاه کاشی" columns={[{ title: "خرید", links: [{ label: "کالاها", href: "#" }, { label: "تخفیف‌ها", href: "#" }] }, { title: "راهنما", links: [{ label: "بازگشت", href: "#" }, { label: "پرسش‌ها", href: "#" }] }]} copyright="© ۱۴۰۵" /></div></Box>,
  "audio-player": <Box cls="pv--field"><AudioPlayer src="" title="پیام صوتی" duration={75} rates={[]} preload="none" peaks={PEAKS} /></Box>,
  "audio-recorder": <Box cls="pv--field"><div className="k-recorder" data-state="recording"><span className="k-recorder__dot" /><bdi className="k-recorder__time" dir="ltr">۰:۱۸</bdi><svg className="k-recorder__wave" viewBox={`0 0 ${PEAKS.length * 3 - 1} 32`} preserveAspectRatio="none" aria-hidden="true"><path d={wavePath(PEAKS)} /></svg></div></Box>,
  gauge: <Box><Gauge label="امتیاز" value={72} size="sm" /></Box>,
  "activity-rings": <Box><ActivityRings size="6rem" legend="hidden" rings={[{ label: "قدم", value: 74 }, { label: "ورزش", value: 83 }, { label: "آب", value: 50 }]} /></Box>,
  persona: <Box><Persona name="عطیه عبائیان" secondary="مدیر محصول" status="online" /></Box>,
  "wheel-picker": <Box><div className="k-wheels" style={{ "--k-wheel-visible": 3 } as CSSProperties}>{[["۱۷", "۱۸", "۱۹"], ["خرداد", "تیر", "مرداد"], ["۱۳۷۴", "۱۳۷۵", "۱۳۷۶"]].map((c) => <div key={c[1]} className="k-wheel">{c.map((x, i) => <div key={x} className="k-wheel__option" data-selected={i === 1 ? "" : undefined}>{x}</div>)}</div>)}</div></Box>,
  meter: <Box cls="pv--field"><Meter label="فضای ذخیره" value={8.6} max={10} format={(n) => `${n.toLocaleString("fa")} گیگ`} /></Box>,
  carousel: <Box cls="pv--col pv--field"><div className="pv-car">{["#0b8077", "#2740ed", "#dd5e02"].map((c) => <span key={c} style={{ background: c }} />)}</div><div className="k-carousel__dots" style={{ justifyContent: "center" }}><span className="k-carousel__dot" aria-current="true" /><span className="k-carousel__dot" /><span className="k-carousel__dot" /></div></Box>,
  "search-suggest": <Box cls="pv--field"><div className="k-search-suggest__box"><Icon name="search" size={18} /><span className="pv-muted">جستجو در همهٔ کالاها</span></div><ul className="k-search-suggest__chips">{["باتری", "کمد", "میز آرایش"].map((t) => <li key={t}><span className="k-search-suggest__chip"><Icon name="history" size={14} />{t}</span></li>)}</ul></Box>,
  "swatch-group": <Box><SwatchGroup size="sm" defaultValue={["blue"]} options={[{ value: "blue", label: "آبی", color: "linear-gradient(90deg,#3b6fd4 25%,#6b93e0 25% 50%,#9db7ec 50% 75%,#cfdcf6 75%)" }, { value: "white", label: "سفید", color: "#fff" }, { value: "black", label: "مشکی", color: "#111" }, { value: "pink", label: "صورتی", color: "linear-gradient(90deg,#b8305a 25%,#cb6385 25% 50%,#de96ae 50% 75%,#f0c9d6 75%)" }]} /></Box>,
  "price-range": <Box cls="pv--field"><PriceRange min={0} max={20_000_000} step={100_000} defaultValue={[1_500_000, 12_000_000]} /></Box>,
  "color-picker": <Box cls="pv--col"><div className="k-color__swatches">{["#0b8077", "#2740ed", "#7c3aed", "#e51d2a", "#dd5e02"].map((c, i) => <span key={c} className="k-color__swatch" style={{ "--_sw": c, boxShadow: i === 0 ? `0 0 0 2px var(--k-bg-primary), 0 0 0 4px ${c}` : undefined } as CSSProperties} />)}</div><span className="pv-muted" dir="ltr">#0b8077</span></Box>,
  tour: <Box><div className="pv-tour"><span className="pv-tour__spot"><Button size="sm">خروجی اکسل</Button></span><div className="k-tour__card pv-static"><span className="k-tour__step">مرحلهٔ ۲ از ۳</span><p className="k-tour__title">خروجی اکسل</p></div></div></Box>,
  splitter: <Box cls="pv--field"><div className="k-splitter" style={{ blockSize: "6rem" }}><div className="k-splitter__pane" style={{ inlineSize: "40%", padding: 8 }}><span className="pv-muted">فهرست</span></div><div className="k-splitter__handle" /><div className="k-splitter__pane" style={{ padding: 8 }}><span className="pv-muted">پیش‌نمایش</span></div></div></Box>,
  "description-list": <Box cls="pv--field"><section className="k-dl k-dl--bordered k-dl--sm" style={{ "--k-dl-columns": 2, inlineSize: "100%" } as CSSProperties}><dl className="k-dl__list"><div className="k-dl__item"><dt className="k-dl__label">مشتری</dt><dd className="k-dl__value">عطیه عبائیان</dd></div><div className="k-dl__item"><dt className="k-dl__label">وضعیت</dt><dd className="k-dl__value"><span className="k-badge k-badge--success">پرداخت‌شده</span></dd></div><div className="k-dl__item"><dt className="k-dl__label">مبلغ</dt><dd className="k-dl__value">۱۲٬۵۰۰٬۰۰۰</dd></div><div className="k-dl__item"><dt className="k-dl__label">کد تخفیف</dt><dd className="k-dl__value"><span className="k-dl__empty">—</span></dd></div></dl></section></Box>,
  cascader: <Box cls="pv--field"><div className="k-cascader__columns" style={{ position: "static" }} aria-hidden="true"><ul className="k-cascader__column"><li className="k-option k-cascader__option" data-expanded=""><span className="k-option__body"><span>تهران</span></span><span className="k-cascader__arrow"><I d="chevron-right" /></span></li><li className="k-option k-cascader__option"><span className="k-option__body"><span>اصفهان</span></span><span className="k-cascader__arrow"><I d="chevron-right" /></span></li></ul><ul className="k-cascader__column"><li className="k-option k-cascader__option" data-active=""><span className="k-option__body"><span>شمیرانات</span></span></li><li className="k-option k-cascader__option"><span className="k-option__body"><span>ری</span></span></li></ul></div></Box>,
  "tree-select": <Box cls="pv--field"><ul className="k-tree k-tree-select--multiple" role="presentation" aria-hidden="true"><li className="k-tree__item" aria-expanded="true" aria-checked="mixed"><div className="k-tree__row"><span className="k-tree__toggle"><I d="chevron-right" /></span><span className="k-tree-select__box"><I d="minus" /></span><span className="k-tree__label">فروش</span></div><ul role="presentation" className="pv-tree-sub"><li className="k-tree__item" aria-checked="true"><div className="k-tree__row"><span className="k-tree__spacer" /><span className="k-tree-select__box"><I d="check" /></span><span className="k-tree__label">شرق کشور</span></div></li></ul></li></ul></Box>,
  "transfer-list": <Box cls="pv--field"><div className="pv-transfer" aria-hidden="true"><ul className="k-listbox k-listbox--inline pv-list k-multiselect"><li className="k-option" data-active=""><span className="k-multiselect__box" /><span className="k-option__body"><span>ویرایش کالا</span></span></li><li className="k-option"><span className="k-multiselect__box" /><span className="k-option__body"><span>گزارش‌ها</span></span></li></ul><span className="pv-transfer__arrows"><I d="chevron-left" /></span><ul className="k-listbox k-listbox--inline pv-list k-multiselect"><li className="k-option"><span className="k-multiselect__box" /><span className="k-option__body"><span>دیدن سفارش</span></span></li></ul></div></Box>,
  "filter-builder": <Box cls="pv--field pv--col"><div className="pv-filter" aria-hidden="true"><span className="k-badge">وضعیت = فعال</span><span className="pv-filter__join">و</span><span className="k-badge">مبلغ &gt; ۱۰ میلیون</span></div><Button size="sm" variant="tertiary" iconStart={<I d="plus" />}>افزودن شرط</Button></Box>,
  "multi-select": <Box cls="pv--field"><div className="k-tag-input"><span className="k-badge k-badge--brand">عطیه عبائیان</span><span className="k-badge k-badge--brand">سپنتا پویا</span></div><ul className="k-listbox k-listbox--inline pv-list k-multiselect"><li className="k-option" data-active=""><span className="k-multiselect__box" /><span className="k-option__body"><span>مینا احمدی</span></span></li></ul></Box>,
  "inline-edit": <Box><span className="k-inline-edit"><span className="k-inline-edit__view pv-ie"><strong>بازطراحی فروشگاه</strong><I d="edit" /></span></span></Box>,
  landline: <Box cls="pv--field"><Input aria-label="تلفن" defaultValue="۰۲۱ ۸۸۷۷ ۶۶۵۵" dir="ltr" addonEnd={<span className="k-input__meta">تهران</span>} /></Box>,
  "toggle-group": (
    <Box>
      <ToggleGroup type="multiple" defaultValue={["b"]} aria-label="قالب‌بندی">
        <Toggle value="b" iconOnly aria-label="پررنگ"><b>ب</b></Toggle>
        <Toggle value="i" iconOnly aria-label="کج">ک</Toggle>
        <Toggle value="u" iconOnly aria-label="زیرخط"><u>ز</u></Toggle>
      </ToggleGroup>
    </Box>
  ),
  toolbar: (
    <Box>
      <div className="k-menubar" role="presentation">
        {["فایل", "ویرایش", "نما"].map((m, i) => <span key={m} className="k-menubar__item"><span className="k-menubar__trigger" aria-expanded={i === 1}>{m}</span></span>)}
      </div>
    </Box>
  ),
  "hover-card": (
    <Box>
      <div className="k-hovercard pv-static" style={{ inlineSize: "13rem" }}>
        <div className="k-hovercard__header"><Avatar name="عطیه عبائیان" size="md" /><div><p className="k-hovercard__title">عطیه عبائیان</p><p className="k-hovercard__meta">طراح محصول</p></div></div>
      </div>
    </Box>
  ),
  result: <Box><Result status="payment-success" size="sm" description={null} headingLevel={3} /></Box>,
  "table-of-contents": <Box><TableOfContents title={null} items={[{ id: "pv-a", label: "معرفی" }, { id: "pv-b", label: "نصب" }, { id: "pv-c", label: "با npm", level: 2 }]} /></Box>,
  "mention-input": (
    <Box cls="pv--field">
      <div className="k-mention" style={{ inlineSize: "14rem" }}>
        <div className="k-input k-input--textarea"><span className="k-input__control" style={{ minBlockSize: "auto" }}>سلام @عطی</span></div>
        <ul className="k-listbox k-mention__list" role="presentation" style={{ position: "static", marginBlockStart: 4 }}>
          <li className="k-option" data-active=""><span className="k-option__body"><span>عطیه_عبائیان</span><span className="k-option__desc">طراح محصول</span></span></li>
        </ul>
      </div>
    </Box>
  ),
  "emoji-picker": (
    <Box>
      <div className="k-emoji k-emoji--inline" style={{ inlineSize: "13rem" }}>
        <ul className="k-emoji__grid" style={{ padding: 8, margin: 0 }}>
          {["😀", "😂", "😍", "🙏", "❤️", "🔥", "🍉", "🎉", "👍", "🌹", "☕", "✨"].map((e, i) => <li key={e}><span className="k-emoji__cell" data-active={i === 4 ? "" : undefined}>{e}</span></li>)}
        </ul>
        <div className="k-emoji__preview"><span className="k-emoji__preview-glyph">❤️</span><span>قلب قرمز</span></div>
      </div>
    </Box>
  ),
  "date-time-picker": (
    <Box cls="pv--field">
      <div className="k-datetime__row" style={{ inlineSize: "16rem" }}>
        <div className="k-input"><span className="k-input__control">۱۴۰۵/۰۹/۲۵</span></div>
        <div className="k-input"><span className="k-input__control">۱۰:۳۰</span></div>
      </div>
    </Box>
  ),
  "event-calendar": (
    <Box>
      <div className="k-evcal" style={{ inlineSize: "15rem" }}>
        <div className="k-evcal__grid">
          {[0, 1].map((w) => (
            <div key={w} className="k-evcal__week">
              {Array.from({ length: 7 }, (_, d) => {
                const day = w * 7 + d + 22;
                return (
                  <div key={d} className="k-evcal__day" style={{ minBlockSize: "3rem" }} data-today={day === 25 ? "" : undefined} data-holiday={d === 6 ? "" : undefined}>
                    <span className="k-evcal__date">{toFaDigits(String(day))}</span>
                    {(day === 25 || day === 30) && <span className="k-evcal__event" data-tone={day === 30 ? "success" : undefined} style={{ blockSize: 6, padding: 0 }} />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </Box>
  ),
  "diff-viewer": <Box><DiffViewer before={'"version": "1.4.0",\n"currency": "IRR"'} after={'"version": "1.5.0",\n"currency": "IRR"'} lineNumbers={false} /></Box>,
  "json-viewer": <Box><JsonViewer data={{ id: 12, name: "کاشی", tags: ["rtl", "fa"] }} showControls={false} copyPath={false} /></Box>,
};

const BankIcon = () => <I d="bank" />;

/** پیش‌نمایش با نام صفحه؛ Astro عنصر React داخل شیء را رندر نمی‌کند، پس از این کامپوننت استفاده می‌شود */
export default function Preview({ slug, title }: { slug: string; title: string }) {
  if (previews[slug]) return <>{previews[slug]}</>;
  if (slug === "bank-logos") return <span className="pv-bank"><BankIcon /></span>;
  return <span className="pv-muted">{title}</span>;
}
