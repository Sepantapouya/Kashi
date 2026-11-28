// مرورگر یک دستهٔ آیکون، به‌علاوهٔ نوار مشخصات و اصول طراحی برای صفحهٔ راهنما
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { EmptyState, Input, Kbd, SegmentedControl, Slider } from "@kashi-ui/react";
import { IconGrid } from "./IconCatalog";
import { VariantPicker, fa, useSlash, useVariant } from "./iconShared";
import { categories, coreIcons, icons, isCoreIcon, searchIcons, type IconName } from "@kashi-ui/icons";
import { Icon } from "@kashi-ui/icons/react";
import "../styles/icons.css";

type Category = keyof typeof categories;
const all = Object.keys(icons) as IconName[];
const catKeys = Object.keys(categories) as Category[];

/** نوار مشخصات بالای صفحه: نمونهٔ آیکون‌ها و اعداد کلیدی */
const showcase: IconName[] = ["home", "search", "calendar", "user", "bell", "wallet", "credit-card", "chart", "lock", "mail", "heart", "sparkle", "folder", "settings", "trash", "send"];
export function IconSpecs() {
  const stats = [
    [fa(all.length), "آیکون"],
    [fa(coreIcons.length), "پرکاربرد"],
    [fa(catKeys.length), "دسته"],
    ["۲۰×۲۰", "شبکه"],
    ["۱٫۵", "ضخامت خط"],
    ["MIT", "مجوز"],
  ];
  return (
    <div className="ib-specs">
      <div className="ib-specs__show" aria-hidden="true">
        {showcase.map((n) => <span key={n}><Icon name={n} size={28} /></span>)}
      </div>
      <dl className="ib-specs__stats">
        {stats.map(([v, l]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}
      </dl>
    </div>
  );
}

/** چهار اصل طراحی، هر کدام با یک نمونهٔ واقعی از مجموعه */
export function IconPrinciples() {
  const items: { icon: IconName; title: string; text: string }[] = [
    { icon: "image", title: "گوشهٔ پیوسته", text: "قاب‌ها به‌جای گردی سادهٔ دایره‌ای، انحنای پیوسته (squircle) دارند؛ نرم‌تر و هم‌خانواده با گوشه‌های کامپوننت‌ها." },
    { icon: "user", title: "شکل‌های بسته", text: "آدم‌ها، قلب و ستاره شکل بستهٔ نرم‌اند، نه چند خط جدا؛ در اندازهٔ کوچک هم خوانا می‌مانند." },
    { icon: "calendar", title: "جزئیات با نقطه", text: "جزئیات ریز با نقطه‌های هم‌ضخامت خط نشان داده می‌شوند و خط‌های داخلی از لبهٔ قاب فاصله می‌گیرند." },
    { icon: "warning", title: "خط ۱٫۵ روی شبکهٔ ۲۰", text: "یک ضخامت برای همه، سر و اتصال گرد و حاشیهٔ امن ۲٫۵ واحدی؛ با strokeWidth می‌شود ضخیم‌ترش کرد." },
  ];
  return (
    <ul className="ib-principles" role="list">
      {items.map((p) => (
        <li key={p.title}>
          <span className="ib-principles__art" aria-hidden="true"><Icon name={p.icon} size={40} /></span>
          <strong>{p.title}</strong>
          <p>{p.text}</p>
        </li>
      ))}
    </ul>
  );
}

const sizes = [16, 20, 24, 32];

/** صفحهٔ یک دسته: جستجو در همان دسته و پیش‌نمایش زنده با سبک، اندازه و ضخامت دلخواه */
export function IconBrowser({ category }: { category: Category }) {
  const [query, setQuery] = useState("");
  const [variant, setVariant] = useVariant();
  const [size, setSize] = useState("24");
  const [stroke, setStroke] = useState(1.5);
  const searchRef = useRef<HTMLInputElement>(null);
  useSlash(searchRef);

  const q = useDeferredValue(query.trim());
  // پرکاربردهای دسته اول و به ترتیب اهمیت، بعد بقیه به ترتیب کاتالوگ
  const inCat = useMemo(() => {
    const list = all.filter((n) => icons[n].category === category);
    const rank = new Map(coreIcons.map((n, i) => [n, i]));
    return [...list.filter((n) => rank.has(n)).sort((a, b) => rank.get(a)! - rank.get(b)!), ...list.filter((n) => !rank.has(n))];
  }, [category]);
  const found = useMemo(() => {
    if (!q) return inCat;
    const hits = new Set(searchIcons(q));
    return inCat.filter((n) => hits.has(n));
  }, [q, inCat]);

  return (
    <div className={category === "black-friday" ? "ib ib--black-friday" : "ib"}>
      <div className="ib-bar">
        <div className="ib-bar__search">
          <Input
            ref={searchRef}
            aria-label={`جستجو در ${categories[category]}`}
            placeholder={`جستجو در ${fa(inCat.length)} آیکون «${categories[category]}»…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            clearable
            onClear={() => setQuery("")}
            addonStart={<Icon name="search" />}
            addonEnd={query ? undefined : <Kbd>/</Kbd>}
          />
        </div>
        <div className="ib-bar__controls">
          <VariantPicker value={variant} onChange={setVariant} />
          <SegmentedControl size="sm" aria-label="اندازهٔ پیش‌نمایش" options={sizes.map((s) => ({ value: String(s), label: fa(s) }))} value={size} onChange={setSize} />
          <Slider className="ib-bar__stroke" label="ضخامت" min={1} max={2.25} step={0.25} value={stroke} onChange={setStroke} showValue format={fa} />
        </div>
      </div>

      <p className="ib-count" aria-live="polite">
        {q ? <>{fa(found.length)} نتیجه برای «{q}»</> : <>{fa(found.length)} آیکون</>}
      </p>

      {found.length === 0 ? (
        <EmptyState title="آیکونی پیدا نشد" description={`در این دسته برای «${q}» نتیجه‌ای نبود.`} />
      ) : (
        <CoreSplit names={found} render={(names) => <IconGrid key={q + names.length} names={names} variant={variant} size={Number(size)} stroke={stroke} />} />
      )}
    </div>
  );
}

/** پرکاربردها و بقیه در دو بخش جدا؛ اگر یکی خالی باشد، بی‌عنوان */
function CoreSplit({ names, render }: { names: IconName[]; render: (names: IconName[]) => React.ReactNode }) {
  const core = names.filter((n) => isCoreIcon(n));
  const rest = names.filter((n) => !isCoreIcon(n));
  if (!core.length || !rest.length) return <>{render(names)}</>;
  return (
    <>
      <h2 className="ib-split"><Icon name="star" size={16} />پرکاربرد<span>{fa(core.length)}</span></h2>
      {render(core)}
      <h2 className="ib-split ib-split--rest">بقیهٔ آیکون‌های این دسته<span>{fa(rest.length)}</span></h2>
      {render(rest)}
    </>
  );
}
