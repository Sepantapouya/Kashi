// نمونه‌های زندهٔ فروشگاه و معرفی. کالا، قیمت و آدم‌ها ساختگی‌اند.
import { useEffect, useState } from "react";
import {
  AnnouncementBar, Badge, Button, PricingCard, PricingGrid, ProductCard, ProductGrid, SegmentedControl, SiteFooter, Testimonial,
  type FooterColumn, type PricingCardProps,
} from "@kashi-ui/react";

const stack = { display: "grid", gap: "1rem", inlineSize: "100%", minInlineSize: 0 } as const;
const later = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function ProductDemo() {
  return (
    <div style={stack}>
      <ProductGrid>
        <ProductCard title="کاشی هفت‌رنگ، طرح شمسه" href="#product" image="/demo/tile-1.svg" price={480000} oldPrice={640000} rating={4.7} reviews={128} subtitle="۲۰ × ۲۰ سانتی‌متر" onAdd={() => later(700)} onFavoriteChange={() => {}} />
        <ProductCard title="کاشی لعاب فیروزه‌ای" href="#product" image="/demo/tile-2.svg" price={320000} rating={4.2} reviews={36} badge="تازه" stock={2} onAdd={() => later(700)} onFavoriteChange={() => {}} />
        <ProductCard title="پنل دیواری سفارشی" href="#product" image="/demo/tile-3.svg" price={null} note="ساخت در ۳ هفته" onFavoriteChange={() => {}} />
        <ProductCard title="کاشی حاشیهٔ اسلیمی" href="#product" image="/demo/tile-4.svg" price={210000} stock={0} onAdd={() => later(700)} />
      </ProductGrid>
    </div>
  );
}
export const ProductRowDemo = () => (
  <div style={{ ...stack, maxInlineSize: "26rem" }}>
    <ProductCard layout="horizontal" title="کاشی هفت‌رنگ، طرح شمسه" href="#product" image="/demo/tile-1.svg" price={480000} oldPrice={640000} subtitle="۲ عدد" />
    <ProductCard layout="horizontal" title="کاشی لعاب فیروزه‌ای" href="#product" image="/demo/tile-2.svg" price={320000} subtitle="۱ عدد" />
  </div>
);

export const PLANS: Omit<PricingCardProps, "price" | "oldPrice">[] = [
  { name: "پایه", description: "برای شروع و کارهای شخصی", features: ["۱ پروژه", "۱۰۰ سفارش در ماه", { text: "پشتیبانی تلفنی", included: false }], actionLabel: "رایگان شروع کنید" },
  { name: "حرفه‌ای", description: "برای فروشگاه‌های رو به رشد", featured: true, features: ["پروژهٔ نامحدود", "سفارش نامحدود", "پشتیبانی تلفنی"] },
  { name: "سازمانی", description: "برای تیم‌های بزرگ", features: ["همهٔ امکانات حرفه‌ای", "نصب روی سرور شما", "قرارداد سطح خدمات"] },
];
export function PricingDemo() {
  const [cycle, setCycle] = useState("month");
  const year = cycle === "year", period = year ? "برای هر ماه، پرداخت سالانه" : "ماهانه";
  return (
    <div style={{ ...stack, justifyItems: "center" }}>
      <SegmentedControl aria-label="دورهٔ پرداخت" value={cycle} onChange={setCycle} options={[{ value: "month", label: "ماهانه" }, { value: "year", label: "سالانه" }]} />
      <PricingGrid style={{ inlineSize: "100%" }}>
        <PricingCard {...PLANS[0]} price={0} onSelect={() => {}} />
        <PricingCard {...PLANS[1]} price={year ? 240000 : 300000} oldPrice={year ? 300000 : undefined} period={period} onSelect={() => {}} />
        <PricingCard {...PLANS[2]} price={null} onSelect={() => {}} />
      </PricingGrid>
    </div>
  );
}

export const TestimonialDemo = () => (
  <div style={{ display: "grid", gap: "1rem", inlineSize: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 15rem), 1fr))" }}>
    <Testimonial name="نرگس کریمی" role="مدیر یک فروشگاه پوشاک" rating={5}>ثبت سفارش از ده دقیقه به دو دقیقه رسید. دیگر کسی برای پیگیری زنگ نمی‌زند.</Testimonial>
    <Testimonial name="سامان راد" role="طراح محصول" rating={4.5}>فرم‌ها در گوشی همان‌طور کار می‌کنند که در کامپیوتر.</Testimonial>
  </div>
);
export const TestimonialLargeDemo = () => <Testimonial variant="large" name="مینا صدر" role="بنیان‌گذار یک کارگاه سفال">اولین بار بود که مشتری‌ها بدون راهنمایی ما خرید کردند.</Testimonial>;

export function AnnouncementDemo() {
  const [until, setUntil] = useState<Date>();
  const [key, setKey] = useState(0);
  useEffect(() => setUntil(new Date(Date.now() + 26 * 3600e3)), [key]);
  return (
    <div style={stack}>
      <AnnouncementBar key={`a${key}`} items={["ارسال رایگان برای خرید بالای ۵۰۰ هزار تومان", <>مجموعهٔ زمستان رسید، <a href="#new">ببینید</a></>]} />
      <AnnouncementBar key={`b${key}`} tone="dark" until={until} items="تخفیف یلدا تا پایان فردا" action={<a href="#sale">خرید</a>} />
      <AnnouncementBar key={`c${key}`} tone="subtle" dismissible={false} items="پشتیبانی روزهای تعطیل از ۱۰ تا ۱۴ پاسخ می‌دهد." />
      <div><Button size="sm" variant="tertiary" onClick={() => setKey(key + 1)}>نوارهای بسته را برگردان</Button></div>
    </div>
  );
}

export const COLUMNS: FooterColumn[] = [
  { title: "خرید", links: [{ label: "همهٔ کالاها", href: "#all" }, { label: "تخفیف‌ها", href: "#sale" }, { label: "پیگیری سفارش", href: "#track" }] },
  { title: "راهنما", links: [{ label: "شرایط بازگشت", href: "#returns" }, { label: "پرسش‌های رایج", href: "#faq" }, { label: "وبلاگ", href: "https://example.ir", external: true }] },
];
const SEND = <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d="m3 9.5 14-6-3 13-4.5-4L8 16v-4.5z" /></svg>;
const CAMERA = <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="3" width="14" height="14" rx="4" /><circle cx="10" cy="10" r="3.2" /></svg>;
export const FooterDemo = () => (
  <SiteFooter brand="کارگاه کاشی" description="کاشی دست‌ساز از سال ۱۳۷۲؛ ارسال به همهٔ ایران." columns={COLUMNS} phone="021-91001234" email="hello@example.ir" address="تهران، خیابان ولی‌عصر، پلاک ۱۲"
    social={[{ label: "تلگرام", href: "#telegram", icon: SEND }, { label: "اینستاگرام", href: "#instagram", icon: CAMERA }]} trust={<Badge variant="outline">جای نماد اعتماد</Badge>}
    copyright="© ۱۴۰۵ کارگاه کاشی" legal={[{ label: "قوانین", href: "#terms" }, { label: "حریم خصوصی", href: "#privacy" }]} />
);
