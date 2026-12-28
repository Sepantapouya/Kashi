// نمایش داده: نشان، آواتار، کارت، آمار، جدول، خط زمان، درخت و نمودار

const BADGE_TONES = {
  Neutral: { fg: "text-secondary", bg: "bg-tertiary" },
  Brand: { fg: "text-brand", bg: "bg-brand-subtle" },
  Info: { fg: "text-info", bg: "bg-info-subtle" },
  Success: { fg: "text-success", bg: "bg-success-subtle" },
  Warning: { fg: "text-warning", bg: "bg-warning-subtle" },
  Error: { fg: "text-error", bg: "bg-error-subtle" },
};

function badge({ tone = "Neutral", variant = "Soft", size = "md", label = "فعال", dot = true, count, removable = false } = {}) {
  const t = BADGE_TONES[tone];
  const solid = variant === "Solid";
  const outline = variant === "Outline";
  const fg = solid ? "bg-primary" : t.fg;
  return F({
    name: "Badge", dir: "H", gap: "space/1", px: { sm: 8, md: 10, lg: 12 }[size], pe: removable ? 4 : undefined, h: { sm: 24, md: 27, lg: 31 }[size], cross: "center",
    radius: "radius/full", fill: solid ? t.fg : outline ? undefined : t.bg, stroke: solid ? undefined : t.fg, strokeOpacity: outline ? 0.45 : 0.2,
    css: ["k-badge", tone !== "Neutral" && `k-badge--${tone.toLowerCase()}`, size !== "md" && `k-badge--${size}`, variant !== "Soft" && `k-badge--${variant.toLowerCase()}`, removable && "k-badge--removable"].filter(Boolean).sort().join(" "),
    cssCheck: ["pad", "radius", "gap", "bg", "h"],
  }, [
    (() => { const d = R({ ellipse: true, w: 6, h: 6, fill: fg, name: "Dot" }); d.visible = dot; return d; })(),
    T(label, { style: size === "sm" ? "Text xs/Medium" : "Text sm/Medium", color: fg, name: "Label" }),
    count && (() => { const c = T(count, { style: size === "sm" ? "Text xs/Medium" : "Text sm/Medium", color: fg, name: "Count" }); c.visible = false; return c; })(),
    removable && F({ name: "Remove", dir: "H", w: 18, h: 18, align: "center", cross: "center", radius: "radius/full" }, [I("close", 12, fg)]),
  ]);
}

// --k-avatar-size-*
const AVATAR_SIZES = TOKENS.component.avatar.size;
function avatar({ size = "md", type = "Initials", tone = "Neutral", status, initials = "سپ" } = {}) {
  const s = AVATAR_SIZES[size];
  const t = BADGE_TONES[tone] || BADGE_TONES.Brand;
  const kids = [];
  if (type === "Initials") kids.push(T(initials, { style: "Text sm/Semibold", color: t.fg, align: "center", size: Math.round(s * 0.34), weight: "semibold", leading: 1 }));
  else if (type === "Icon") kids.push(I("user", Math.round(s * 0.5), "text-secondary"));
  else kids.push(R({ w: s, h: s, fill: "firoozeh/700", name: "Photo" }));
  const a = F({ name: "Avatar", dir: "H", w: s, h: s, align: "center", cross: "center", radius: "radius/full", fill: type === "Initials" ? t.bg : "bg-tertiary", stroke: "text-primary", strokeOpacity: 0.08, clip: type === "Image",
    css: type === "Initials" ? ["k-avatar", size !== "md" && `k-avatar--${size}`, tone !== "Neutral" && `k-avatar--${tone.toLowerCase()}`].filter(Boolean).sort().join(" ") : undefined, cssCheck: ["radius", "bg", "h", "w"] }, kids);
  if (!status) return a;
  const dot = Math.max(8, Math.round(s * 0.28));
  return F({ name: "Avatar", dir: "none", w: s, h: s }, [
    (() => { SIZING.set(a, { x: 0, y: 0 }); return a; })(),
    R({ ellipse: true, w: dot, h: dot, fill: { Online: "text-success", Busy: "text-error", Away: "text-warning" }[status], stroke: "bg-primary", sw: 2, name: "Status", x: s - dot, y: s - dot, css: `k-avatar__status k-avatar__status--${status === "Online" ? "online" : status === "Busy" ? "busy" : "away"}`, cssCheck: ["bg", "border"] }),
  ]);
}

function card({ variant = "Default", padding = "md", title = "گزارش ماهانه", description = "خلاصهٔ عملکرد تیم در آبان", media, footer = true, w = 360, disabled = false } = {}) {
  const fill = disabled || variant === "Filled" ? "bg-secondary" : "bg-elevated";
  const stroke = variant === "Default" || variant === "Flat" ? "border-secondary" : variant === "Elevated" ? "border-secondary" : undefined;
  const shadow = disabled ? undefined : variant === "Elevated" ? "Elevated" : variant === "Default" ? "Surface" : variant === "Flat" ? "highlight-only" : undefined;
  const pad = `card/padding/${padding}`;
  const cardCss = { Default: "k-card", Filled: "k-card k-card--filled" }[variant];
  const node = F({ name: "Card", dir: "V", gap: 0, w, radius: "radius/xl", fill, stroke, shadow, clip: true, css: padding === "md" && !disabled ? cardCss : undefined, cssCheck: ["radius", "bg", "border"] }, [
    media && R({ w, h: 160, fill: "bg-tertiary", name: "Media" }),
    F({ name: "Header", dir: "H", gap: "space/4", p: pad, w: "fill", cross: "start" }, [
      F({ name: "Heading", dir: "V", gap: "space/1", grow: true }, [
        T(title, { style: "Display lg/Semibold", color: disabled ? "text-secondary" : "text-primary", name: "Title", css: disabled ? undefined : "k-card__title" }),
        T(description, { style: "Text sm/Regular", color: disabled ? "text-secondary" : "text-tertiary", name: "Description", css: disabled ? undefined : "k-card__description" }),
      ]),
      I("more-vertical", 20, "text-quaternary"),
    ]),
    F({ name: "Body", dir: "V", gap: "space/3", px: pad, pb: pad, w: "fill" }, [
      T("۱۲ پروژه تکمیل شد و رضایت مشتری ۸٪ بیشتر شد. جزئیات کامل در داشبورد تحلیل در دسترس است.", { style: "Text sm/Regular", color: "text-secondary", w: "fill", name: "Content" }),
    ]),
    footer && F({ name: "Footer", dir: "H", gap: "space/3", px: pad, py: Math.round(S.numbers[pad] * 0.66), w: "fill", align: "end", stroke: "border-secondary", sides: [1, 0, 0, 0] }, [
      button({ variant: "Tertiary", size: "sm", label: "بعداً" }),
      button({ variant: "Secondary", size: "sm", label: "مشاهدهٔ گزارش" }),
    ]),
  ]);
  // k-card[aria-disabled]: محتوا با شفافیت ۰٫۷۵ و متن text-secondary
  if (disabled) for (const c of node.children) c.opacity = 0.75;
  return node;
}

function buildData() {
  const root = kitPage("📊", "Data display", "نمایش داده", "نشان، آواتار، کارت، آمار، جدول، خط زمان، درخت، آکاردئون و نمودار.");

  safe("Badge", () => section(root, "Badge · بج", "شش لحن × سه سبک × سه اندازه؛ نقطه و شمارنده روشن و خاموش می‌شوند.", (h) => {
    componentSet(h, "Badge", {
      axes: { Tone: Object.keys(BADGE_TONES), Variant: ["Soft", "Solid", "Outline"], Size: ["sm", "md", "lg"] },
      build: (p) => badge({ tone: p.Tone, variant: p.Variant, size: p.Size, count: "۹۹+", label: { Neutral: "پیش‌نویس", Brand: "جدید", Info: "در حال بررسی", Success: "فعال", Warning: "در انتظار", Error: "لغو شده" }[p.Tone] }),
      text: { Label: ["Label", "فعال"], Count: ["Count", "۹۹+"] },
      bools: { Dot: ["Dot", true], "Show count": ["Count", false] },
      cols: 9,
      gap: 16,
      docs: "badge",
    });
  }));

  safe("Chip", () => section(root, "Chip · چیپ", "فیلترهای قابل انتخاب، با شمارنده.", (h) => {
    componentSet(h, "Chip", {
      axes: { Selected: ["Off", "On"], State: ["Default", "Hover", "Disabled"] },
      build: (p) => {
        const on = p.Selected === "On";
        const dis = p.State === "Disabled";
        const fg = dis ? "text-quaternary" : on ? "text-brand" : p.State === "Hover" ? "text-primary" : "text-secondary";
        const f = F({ name: "Chip", dir: "H", gap: "space/1.5", h: 32, px: "space/3", cross: "center", radius: "radius/full", fill: on ? "bg-brand-subtle" : "bg-elevated", stroke: on ? "border-brand" : "border-primary", shadow: "Shadow/xs" }, [
          on && I("check", 16, fg),
          T("ارسال رایگان", { style: "Text sm/Medium", color: fg, name: "Label" }),
          F({ name: "Count", dir: "H", px: 6, h: 20, cross: "center", radius: "radius/full", fill: on ? "bg-brand-subtle" : "bg-tertiary" }, [T("۱۲", { style: "Text xs/Medium", color: fg })]),
        ]);
        if (p.State === "Hover" && !on) f.fills = [paint("bg-elevated"), paint("bg-hover")];
        return f;
      },
      text: { Label: ["Label", "ارسال رایگان"] },
      bools: { "Show count": ["Count", true] },
      docs: "chip",
    });
  }));

  safe("Avatar", () => section(root, "Avatar · آواتار", "حروف اول با رنگ خودکار، تصویر یا آیکون؛ با نشان وضعیت.", (h) => {
    componentSet(h, "Avatar", {
      axes: { Size: Object.keys(AVATAR_SIZES), Type: ["Initials", "Image", "Icon"], Status: ["None", "Online", "Busy", "Away"] },
      build: (p) => avatar({ size: p.Size, type: p.Type, status: p.Status === "None" ? undefined : p.Status }),
      cols: 12,
      gap: 16,
      docs: "avatar",
    });
    componentSet(h, "Avatar group", {
      axes: { Size: ["sm", "md"] },
      build: (p) => {
        const tones = ["Brand", "Info", "Success", "Warning"];
        const names = ["سپ", "مر", "عل", "زه"];
        const g = F({ name: "Avatar group", dir: "H", gap: p.Size === "sm" ? -8 : -10, cross: "center" }, [
          ...tones.map((t, i) => { const a = avatar({ size: p.Size, tone: t, initials: names[i] }); a.strokes = [paint("bg-primary")]; a.strokeWeight = 2; return a; }),
          F({ name: "More", dir: "H", w: AVATAR_SIZES[p.Size], h: AVATAR_SIZES[p.Size], align: "center", cross: "center", radius: "radius/full", fill: "bg-tertiary", stroke: "bg-primary", sw: 2 }, [T("+۵", { style: "Text xs/Semibold", color: "text-secondary" })]),
        ]);
        return g;
      },
      docs: "avatar",
    });
    componentSet(h, "User", {
      axes: { Size: ["sm", "md", "lg"] },
      build: (p) => F({ name: "User", dir: "H", gap: "space/3", cross: "center" }, [
        avatar({ size: p.Size, status: "Online" }),
        F({ dir: "V", gap: 0 }, [T("سپنتا پویا", { style: p.Size === "lg" ? "Text md/Semibold" : "Text sm/Semibold", color: "text-primary", name: "Name" }), T("طراح محصول", { style: "Text sm/Regular", color: "text-tertiary", name: "Role" })]),
      ]),
      text: { Name: ["Name", "سپنتا پویا"], Role: ["Role", "طراح محصول"] },
      docs: "avatar",
    });
  }));

  safe("Card", () => section(root, "Card · کارت", "چهار گونه، سه فاصلهٔ داخلی و حالت غیرفعال؛ هدر با دکمه‌های عملیات.", (h) => {
    componentSet(h, "Card", {
      axes: { Variant: ["Default", "Flat", "Elevated", "Filled"], Padding: ["sm", "md", "lg"], State: ["Default", "Disabled"] },
      build: (p) => card({ variant: p.Variant, padding: p.Padding, disabled: p.State === "Disabled" }),
      renamed: (n) => (n.includes("State=") ? n : `${n}, State=Default`),
      text: { Title: ["Title", "گزارش ماهانه"], Description: ["Description", "خلاصهٔ عملکرد تیم در آبان"] },
      bools: { "Show footer": ["Footer", true] },
      cols: 3,
      docs: "card",
    });
    componentSet(h, "Media card", { build: () => card({ media: true, title: "سفر به اصفهان", description: "۶ آبان ۱۴۰۵ · ۵ دقیقه مطالعه" }), docs: "card" });
  }));

  safe("Stat", () => section(root, "Stat card · کارت آمار", "عدد کلیدی با تغییر نسبت به دورهٔ قبل و نمودار کوچک.", (h) => {
    componentSet(h, "Stat card", {
      axes: { Trend: ["Up", "Down", "Neutral"] },
      build: (p) => {
        const c = { Up: "text-success", Down: "text-error", Neutral: "text-tertiary" }[p.Trend];
        const pts = { Up: [6, 10, 8, 14, 12, 18, 22], Down: [20, 18, 19, 13, 14, 9, 6], Neutral: [12, 13, 11, 12, 13, 12, 12] }[p.Trend];
        const spark = F({ name: "Sparkline", dir: "H", gap: 4, cross: "end", h: 40 }, pts.map((v) => R({ w: 8, h: v + 4, radius: 2, fill: c, fillOpacity: 0.7, name: "Bar" })));
        // k-stat: فاصلهٔ ۲۰/۲۴؛ سربرگ با آیکون ۴۰، عدد ۳۰ پیکسلی با واحد، نشان روند و نمودار کوچک
        const trendCss = { Up: "k-trend k-trend--up", Down: "k-trend k-trend--down", Neutral: undefined }[p.Trend];
        return F({ name: "Stat card", dir: "V", gap: "space/4", py: "space/5", px: "space/6", w: 300, radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", shadow: "Surface", css: "k-stat" }, [
          F({ name: "Head", dir: "H", gap: "space/3", w: "fill", cross: "center", css: "k-stat__head", cssCheck: ["gap"] }, [
            F({ name: "Icon", dir: "H", w: 40, h: 40, align: "center", cross: "center", radius: "radius/lg", fill: "bg-primary", stroke: "border-primary", shadow: "Button", css: "k-stat__icon", cssCheck: ["radius", "bg", "border"] }, [I("wallet", 20, "text-secondary")]),
            T("درآمد ماهانه", { style: "Text sm/Medium", color: "text-secondary", name: "Label", grow: true }),
            I("more-vertical", 18, "text-quaternary"),
          ]),
          F({ name: "Value", dir: "H", gap: "space/1.5", cross: "baseline", css: "k-stat__value", cssCheck: ["gap"] }, [
            T("۴۸٫۲", { style: "Display 3xl/Semibold", color: "text-primary", name: "Value", css: "k-stat__value" }),
            T("میلیون", { style: "Text sm/Medium", color: "text-tertiary", name: "Unit", css: "k-stat__unit" }),
          ]),
          F({ name: "Foot", dir: "H", gap: "space/2", w: "fill", align: "between", cross: "end" }, [
            F({ dir: "H", gap: "space/2", cross: "center", css: "k-stat__foot", cssCheck: ["gap"] }, [
              F({ name: "Trend", dir: "H", gap: 2, pt: 2, pb: 2, ps: 8, pe: 6, cross: "center", radius: "radius/full", fill: { Up: "bg-success-subtle", Down: "bg-error-subtle", Neutral: "bg-tertiary" }[p.Trend], css: trendCss, cssCheck: ["pad", "radius", "gap", "bg"] }, [
                T({ Up: "↑ ۱۲٪", Down: "↓ ۸٪", Neutral: "۰٪" }[p.Trend], { style: "Text xs/Semibold", color: c, css: trendCss }),
              ]),
              T("نسبت به ماه قبل", { style: "Text sm/Regular", color: "text-tertiary" }),
            ]),
            spark,
          ]),
        ]);
      },
      text: { Label: ["Label", "درآمد ماهانه"], Value: ["Value", "۴۸٫۲"] },
      docs: "stat",
    });
  }));

  safe("Table", () => section(root, "Table · جدول", "سربرگ چسبان، ردیف قابل انتخاب، راه‌راه و پانویس با صفحه‌بندی.", (h) => {
    const cols = [["مشتری", 220], ["وضعیت", 130], ["مبلغ", 140], ["تاریخ", 120], ["", 56]];
    const rows = [
      ["سپنتا پویا", "Success", "۲٬۴۵۰٬۰۰۰", "۱۴۰۵/۰۸/۰۶"],
      ["مریم رضایی", "Warning", "۸۹۰٬۰۰۰", "۱۴۰۵/۰۸/۰۵"],
      ["علی محمدی", "Success", "۱۲٬۰۰۰٬۰۰۰", "۱۴۰۵/۰۸/۰۳"],
      ["زهرا کریمی", "Error", "۳۲۰٬۰۰۰", "۱۴۰۵/۰۸/۰۱"],
    ];
    const statusLabel = { Success: "پرداخت شده", Warning: "در انتظار", Error: "لغو شده" };
    componentSet(h, "Table", {
      axes: { Style: ["Default", "Striped", "Selectable"] },
      build: (p) => {
        const sel = p.Style === "Selectable";
        // k-table: خانه‌ها ۱۲/۲۴؛ سربرگ ۱۲ پیکسلی Semibold روی bg-secondary
        const cell = (w, kids, o = {}) => F(Object.assign({ name: "Cell", dir: "H", gap: "space/3", w, px: "space/6", py: "space/3", h: o.head ? undefined : 57, cross: "center" }, o), kids);
        const header = F({ name: "Header row", dir: "H", gap: 0, w: "fill", fill: "bg-secondary", stroke: "border-secondary", sides: [0, 0, 1, 0] }, [
          sel && cell(56, [checkMark("checkbox", { checked: "Indeterminate" })], { head: true, ps: 24, px: 0 }),
          ...cols.map(([c, w]) => cell(w, [T(c || " ", { style: "Text xs/Semibold", color: "text-tertiary", css: c ? "k-table__num" : undefined })], { head: true })),
        ]);
        const body = rows.map((r, i) => F({ name: "Row", dir: "H", gap: 0, w: "fill", fill: sel && i === 1 ? "bg-brand-subtle" : p.Style === "Striped" && i % 2 ? "bg-secondary" : undefined, stroke: "border-secondary", sides: i < rows.length - 1 ? [0, 0, 1, 0] : [0, 0, 0, 0] }, [
          sel && cell(56, [checkMark("checkbox", { checked: i === 1 ? "On" : "Off" })], { ps: 24, px: 0 }),
          cell(cols[0][1], [avatar({ size: "sm", tone: ["Brand", "Info", "Success", "Warning"][i], initials: r[0].slice(0, 2) }), T(r[0], { style: "Text sm/Medium", color: "text-primary" })]),
          cell(cols[1][1], [badge({ tone: r[1], size: "sm", label: statusLabel[r[1]] })]),
          cell(cols[2][1], [T(r[2], { style: "Text sm/Regular", color: "text-tertiary" })], { align: "end" }),
          cell(cols[3][1], [T(r[3], { style: "Text sm/Regular", color: "text-tertiary" })]),
          cell(cols[4][1], [I("more-vertical", 18, "text-quaternary")], { px: 16 }),
        ]));
        const totalW = cols.reduce((a, [, w]) => a + w, 0) + (sel ? 56 : 0);
        return F({ name: "Table", dir: "V", gap: 0, w: totalW, radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", shadow: "Surface", clip: true, css: "k-table-wrap" }, [
          F({ name: "Caption", dir: "H", gap: "space/4", pt: "space/5", pb: "space/4", px: "space/6", w: "fill", cross: "start" }, [
            F({ dir: "V", gap: "space/1", grow: true }, [
              F({ dir: "H", gap: "space/2", cross: "center" }, [T("تراکنش‌ها", { style: "Text lg/Semibold", color: "text-primary", name: "Title", css: "k-table__caption-title" }), badge({ tone: "Brand", size: "sm", label: "۱۲۸ مورد", dot: false })]),
              T("پرداخت‌های ۳۰ روز گذشته", { style: "Text sm/Regular", color: "text-tertiary", css: "k-table__caption-desc" }),
            ]),
            button({ variant: "Secondary", size: "sm", label: "خروجی اکسل", iconStart: "download" }),
          ]),
          header,
          ...body,
          F({ name: "Footer", dir: "H", py: "space/3", px: "space/6", w: "fill", align: "between", cross: "center", stroke: "border-secondary", sides: [1, 0, 0, 0], css: "k-table__footer", cssCheck: ["pad"] }, [
            button({ variant: "Secondary", size: "sm", label: "قبلی", iconStart: "arrow-right" }),
            T("صفحهٔ ۱ از ۱۰", { style: "Text sm/Medium", color: "text-secondary" }),
            button({ variant: "Secondary", size: "sm", label: "بعدی", iconEnd: "arrow-left" }),
          ]),
        ]);
      },
      cols: 1,
      docs: "data-table",
    });
  }));

  safe("Timeline", () => section(root, "Timeline · تایم‌لاین", "رویدادها به ترتیب زمان با زمان نسبی فارسی («۵ دقیقه پیش»).", (h) => {
    componentSet(h, "Timeline", {
      build: () => {
        const items = [["سفارش ثبت شد", "۲ ساعت پیش", "cart", "Brand"], ["پرداخت تأیید شد", "۱ ساعت پیش", "credit-card", "Success"], ["در حال ارسال", "۱۵ دقیقه پیش", "send", "Info"], ["تحویل", "در انتظار", "home", null]];
        return F({ name: "Timeline", dir: "V", gap: 0, w: 320 }, items.map(([title, time, icon, tone], i) =>
          // k-timeline__item: نشانگر ۳۲، فاصلهٔ ۱۲، بدنه با pt 4 و gap 4، خط اتصال پشت نشانگرها
          F({ name: "Item", dir: "H", gap: "space/3", w: "fill", cross: "start", pb: i < items.length - 1 ? "space/6" : 0 }, [
            F({ name: "Rail", dir: "V", gap: 0, cross: "center", h: "fill" }, [
              tone ? featuredIcon(icon, tone, 32) : F({ dir: "H", w: 32, h: 32, align: "center", cross: "center", radius: "radius/full", fill: "bg-tertiary" }, [I(icon, 16, "text-quaternary")]),
              i < items.length - 1 && R({ w: 2, h: 24, fill: "border-secondary", name: "Line", grow: true }),
            ]),
            F({ name: "Body", dir: "V", gap: "space/1", pt: "space/1", css: "k-timeline__body", cssCheck: ["pad", "gap"] }, [T(title, { style: "Text sm/Regular", color: "text-secondary", css: "k-timeline__title" }), T(time, { style: "Text xs/Regular", color: "text-tertiary", css: "k-timeline__time" })]),
          ]),
        ));
      },
      docs: "timeline",
    });
  }));

  safe("Tree", () => section(root, "Tree view · نمای درختی", "پوشه‌ها و فایل‌ها با کیبورد قابل پیمایش‌اند (الگوی tree در WAI-ARIA).", (h) => {
    componentSet(h, "Tree view", {
      build: () => {
        const items = [[0, "folder", "packages", true], [1, "folder", "react", true], [2, "file", "Button.tsx"], [2, "file", "Input.tsx", false, true], [1, "folder", "persian"], [0, "file", "package.json"]];
        return F({ name: "Tree", dir: "V", gap: 2, p: "space/2", w: 280, radius: "radius/lg", fill: "bg-elevated", stroke: "border-secondary" }, items.map(([lvl, icon, label, open, sel]) =>
          // k-tree__row: ارتفاع ۳۶، فاصلهٔ ۸ و ۶، دکمهٔ باز و بسته ۲۰، آیکون ۱۸
          F({ name: "Node", dir: "H", gap: "space/1.5", h: 36, ps: 8 + lvl * 20, pe: 8, w: "fill", cross: "center", radius: "radius/md", fill: sel ? "bg-brand-subtle" : undefined, css: !sel && lvl === 0 ? "k-tree__row" : undefined, cssCheck: ["radius", "gap", "bg", "h"] }, [
            F({ name: "Toggle", dir: "H", w: 20, h: 20, align: "center", cross: "center" }, [icon === "folder" ? I(open ? "chevron-down" : "chevron-left", 16, "text-tertiary") : null]),
            I(icon, 18, sel ? "text-brand" : "text-tertiary"),
            T(label, { style: "Text sm/Medium", color: sel ? "text-brand" : "text-secondary", ltr: true, css: sel ? undefined : "k-tree__label" }),
          ]),
        ));
      },
      docs: "tree-view",
    });
    componentSet(h, "Tree view checkable", {
      build: () => {
        const rows = [[0, "تهران", true, "mixed"], [1, "شمیرانات", false, "on"], [1, "ری", false, null], [0, "اصفهان", false, "on", true], [0, "فارس", false, null, true]];
        return F({ name: "Tree", dir: "V", gap: 2, p: "space/2", w: 280, radius: "radius/lg", fill: "bg-elevated", stroke: "border-secondary" }, rows.map(([lvl, label, open, state, closed]) =>
          F({ name: "Node", dir: "H", gap: "space/1.5", h: 36, ps: 8 + lvl * 20, pe: 8, w: "fill", cross: "center", radius: "radius/md" }, [
            F({ name: "Toggle", dir: "H", w: 20, h: 20, align: "center", cross: "center" }, [open ? I("chevron-down", 16, "text-tertiary") : closed ? I("chevron-left", 16, "text-tertiary") : null]),
            treeBox(state),
            T(label, { style: "Text sm/Medium", color: "text-secondary", name: "Label" }),
          ]),
        ));
      },
      docs: "tree-view",
    });
  }));

  safe("DescriptionList", () => section(root, "Description list · فهرست توضیحات", "جفت‌های «برچسب: مقدار» برای جزئیات یک رکورد؛ چندستونی، با حاشیه یا ساده، کپی مقدار و «—» برای مقدار خالی.", (h) => {
    const rows = [["مشتری", "سارا احمدی"], ["وضعیت", null, "badge"], ["مبلغ", "۱۲٬۵۰۰٬۰۰۰ تومان"], ["کد رهگیری", "58392017", "copy"], ["تاریخ ثبت", "۱۴۰۵/۰۹/۱۲"], ["کد تخفیف", "—", "empty"]];
    componentSet(h, "Description list", {
      axes: { Variant: ["Bordered", "Plain"], Layout: ["Horizontal", "Vertical"] },
      build: (p) => {
        const bordered = p.Variant === "Bordered";
        const vertical = p.Layout === "Vertical";
        const value = ([, v, kind]) => kind === "badge"
          ? badge({ tone: "Success", label: "پرداخت‌شده", dot: true })
          : F({ name: "Value", dir: "H", gap: "space/2", cross: "center" }, [
            T(v, { style: "Text sm/Regular", color: kind === "empty" ? "text-quaternary" : "text-primary", name: "Text", ltr: kind === "copy" }),
            kind === "copy" && I("copy", 16, "text-tertiary"),
          ]);
        const item = (r) => vertical
          ? F({ name: "Item", dir: "V", gap: "space/1", p: bordered ? "space/3" : 0, w: "fill", stroke: bordered ? "border-secondary" : undefined }, [T(r[0], { style: "Text sm/Medium", color: "text-tertiary", name: "Label" }), value(r)])
          : F({ name: "Item", dir: "H", gap: 0, w: "fill", stroke: bordered ? "border-secondary" : undefined }, [
            F({ name: "Label", dir: "H", w: 144, py: "space/2.5", px: bordered ? "space/3" : 0, fill: bordered ? "bg-secondary" : undefined, cross: "center" }, [T(r[0], { style: "Text sm/Medium", color: "text-tertiary" })]),
            F({ name: "Value cell", dir: "H", grow: true, py: "space/2.5", px: "space/3", cross: "center" }, [value(r)]),
          ]);
        const grid = [0, 2, 4].map((i) => F({ name: "Row", dir: "H", gap: bordered ? 0 : "space/6", w: "fill" }, [item(rows[i]), item(rows[i + 1])]));
        return F({ name: "Description list", dir: "V", gap: "space/3", w: 640 }, [
          T("سفارش ۱۴۰۵-۰۹۸۱", { style: "Text lg/Semibold", color: "text-primary", name: "Title" }),
          F({ name: "List", dir: "V", gap: bordered ? 0 : "space/2", w: "fill", radius: bordered ? "radius/lg" : undefined, clip: bordered }, grid),
        ]);
      },
      cols: 2,
      docs: "description-list",
    });
  }));

  safe("FilterBuilder", () => section(root, "Filter builder · سازندهٔ فیلتر", "«وضعیت = فعال و مبلغ > ۱۰ میلیون»؛ فیلد، عملگر و مقدار در هر شرط، گروه‌های «و» و «یا» و خلاصهٔ فارسی.", (h) => {
    const sel = (text, w) => F({ name: "Select", dir: "H", gap: "space/2", h: 40, px: "input/padding", w, cross: "center", radius: "radius/md", fill: "bg-primary", stroke: "border-input", shadow: "Shadow/xs" }, [
      T(text, { style: "Text md/Regular", color: "text-primary", grow: true, w: "fill", maxLines: 1 }), I("chevron-down", 20, "text-tertiary"),
    ]);
    const rule = (join, field, op, val, first) => F({ name: "Rule", dir: "H", gap: "space/2", w: "fill", cross: "center" }, [
      T(first ? "" : join, { style: "Text sm/Medium", color: "text-tertiary", w: 24, name: "Join" }),
      sel(field, 160), sel(op, 144),
      val,
      I("trash", 18, "text-tertiary"),
    ]);
    const seg = (on) => F({ name: "Combinator", dir: "H", gap: 2, p: 2, radius: "radius/md", fill: "bg-tertiary" }, ["همهٔ شرط‌ها", "دست‌کم یک شرط"].map((t, i) =>
      F({ name: "Segment", dir: "H", px: "space/3", h: 28, cross: "center", radius: "radius/sm", fill: i === on ? "bg-primary" : undefined, shadow: i === on ? "Shadow/xs" : undefined }, [T(t, { style: "Text sm/Medium", color: i === on ? "text-primary" : "text-tertiary" })])));
    componentSet(h, "Filter builder", {
      axes: { State: ["Empty", "Rules", "Groups"] },
      build: (p) => {
        const actions = F({ name: "Actions", dir: "H", gap: "space/2" }, [
          button({ variant: "Tertiary", size: "sm", label: "افزودن شرط", iconStart: "plus" }),
          button({ variant: "Tertiary", size: "sm", label: "افزودن گروه", iconStart: "plus" }),
        ]);
        const kids = [];
        if (p.State === "Empty") kids.push(T("هنوز شرطی نیست؛ «افزودن شرط» را بزنید.", { style: "Text sm/Regular", color: "text-tertiary" }));
        else {
          kids.push(seg(0));
          kids.push(rule("و", "وضعیت", "برابر", sel("فعال", 200), true));
          kids.push(rule("و", "مبلغ", "بیشتر از", inputBox({ text: "۱۰٬۰۰۰٬۰۰۰", w: 200, end: [T("تومان", { style: "Text sm/Regular", color: "text-tertiary" })] }), false));
          if (p.State === "Groups") {
            kids.push(F({ name: "Group", dir: "V", gap: "space/2", p: "space/3", w: "fill", radius: "radius/lg", fill: "bg-secondary", stroke: "border-secondary" }, [
              seg(1),
              rule("یا", "شهر", "برابر", inputBox({ text: "تهران", w: 200 }), true),
              rule("یا", "تاریخ", "بین", F({ name: "Range", dir: "H", gap: "space/2", w: 200, cross: "center" }, [inputBox({ text: "۱۴۰۵/۰۹/۱۰", w: 92, ltr: true }), inputBox({ text: "۱۴۰۵/۱۰/۱۰", w: 92, ltr: true })]), false),
            ]));
          }
        }
        kids.push(actions);
        const summary = p.State === "Empty" ? "بدون فیلتر" : p.State === "Rules" ? "وضعیت برابر فعال و مبلغ بیشتر از ۱۰ میلیون تومان" : "وضعیت برابر فعال و مبلغ بیشتر از ۱۰ میلیون تومان و (شهر برابر «تهران» یا تاریخ بین ۱۴۰۵/۰۹/۱۰ و ۱۴۰۵/۱۰/۱۰)";
        kids.push(T(summary, { style: "Text sm/Regular", color: "text-secondary", w: "fill", name: "Summary" }));
        return F({ name: "Filter builder", dir: "V", gap: "space/3", p: "space/4", w: 680, radius: "radius/xl", fill: "bg-primary", stroke: "border-secondary" }, kids);
      },
      cols: 1,
      docs: "filter-builder",
    });
  }));

  safe("Accordion", () => section(root, "Accordion · آکاردئون", "نسخهٔ ۲: هر پرسش یک کارت نرم و جدا، بدون حاشیه؛ یک یا چند بخش باز. اندازهٔ sm، آیکون و توضیح، بخش غیرفعال.", (h) => {
    const item = (q, a, open, o = {}) => {
      const sm = o.size === "SM";
      const titles = o.desc
        ? F({ name: "Titles", dir: "V", gap: "space/0.5", w: "fill" }, [
            T(q, { style: sm ? "Text sm/Semibold" : "Text md/Semibold", color: o.disabled ? "text-quaternary" : "text-primary", name: "Question" }),
            T(o.desc, { style: "Text sm/Regular", color: "text-tertiary", name: "Description" }),
          ])
        : T(q, { style: sm ? "Text sm/Semibold" : "Text md/Semibold", color: o.disabled ? "text-quaternary" : "text-primary", name: "Question", ...(sm ? {} : { css: "k-accordion__trigger" }) });
      return F({ name: o.disabled ? "Item · disabled" : "Item", dir: "V", gap: 0, w: "fill", radius: "radius/xl", fill: "bg-secondary", clip: true, css: "k-accordion__item", cssCheck: ["radius", "bg"] }, [
        // k-accordion__trigger: فاصلهٔ ۲۰/۲۴ (sm: ۱۲/۱۶)، متن ۱۵ Semibold (sm: ۱۴)
        F({ name: "Trigger", dir: "H", gap: sm ? "space/3" : "space/4", py: sm ? "space/3" : "space/5", px: sm ? "space/4" : "space/6", w: "fill", align: "between", cross: "center", ...(sm ? {} : { css: "k-accordion__trigger", cssCheck: ["pad", "gap"] }) }, [
          o.icon && I(o.icon, 20, "text-tertiary"),
          titles,
          I(open ? "chevron-up" : "chevron-down", 20, o.disabled ? "text-quaternary" : "text-primary"),
        ]),
        open && F({ name: "Content", dir: "V", pt: 0, px: sm ? "space/4" : "space/6", pb: sm ? "space/3" : "space/5", w: "fill", ...(sm ? {} : { css: "k-accordion__content", cssCheck: ["pad"] }) }, [T(a, { style: sm ? "Text sm/Regular" : "Text md/Regular", color: "text-secondary", w: "fill", name: "Answer" })]),
      ]);
    };
    componentSet(h, "Accordion", {
      axes: { State: ["Collapsed", "Expanded"], Size: ["MD", "SM"], Header: ["Title", "Icon + description"] },
      build: (p) => {
        const rich = p.Header !== "Title";
        const o = (icon, desc, disabled) => ({ size: p.Size, icon: rich ? icon : undefined, desc: rich ? desc : undefined, disabled });
        return F({ name: "Accordion", dir: "V", gap: p.Size === "SM" ? "space/2" : "space/3", w: p.Size === "SM" ? 360 : 480, ...(p.Size === "SM" ? {} : { css: "k-accordion", cssCheck: ["gap"] }) }, [
          item("کاشی رایگان است؟", "بله. کاشی متن‌باز و با مجوز MIT است و در پروژه‌های تجاری هم می‌توانید از آن استفاده کنید.", p.State === "Expanded", o("info", "مجوز و هزینه")),
          item("با Vue هم کار می‌کند؟", "", false, o("code", "Vue، Svelte و وب کامپوننت")),
          item("تقویم شمسی دارد؟", "", false, o("calendar", "به‌زودی", rich)),
        ]);
      },
      docs: "accordion",
    });
  }));

  safe("Misc", () => section(root, "Kbd, Divider, Relative time · کلید، جداکننده، زمان نسبی", "اجزای کوچک پرکاربرد.", (h) => {
    componentSet(h, "Kbd", {
      axes: { Key: ["⌘", "Ctrl", "K", "Enter", "Esc"] },
      build: (p) => F({ name: "Kbd", dir: "H", h: 24, px: 6, align: "center", cross: "center", radius: "radius/sm", fill: "bg-secondary", stroke: "border-primary", sides: [1, 1, 2, 1], minW: 24, css: "k-kbd", cssCheck: ["padx", "radius", "bg", "h"] }, [T(p.Key, { style: "Text xs/Medium", color: "text-secondary", ltr: true, align: "center", css: "k-kbd" })]),
      docs: "kbd",
    });
    componentSet(h, "Divider", {
      axes: { Type: ["Line", "Label"] },
      build: (p) => F({ name: "Divider", dir: "H", gap: "space/3", w: 360, cross: "center" }, p.Type === "Line"
        ? [R({ w: 360, h: 1, fill: "border-secondary", name: "Line", grow: true })]
        : [R({ w: 100, h: 1, fill: "border-secondary", name: "Line", grow: true }), T("یا", { style: "Text sm/Medium", color: "text-tertiary", name: "Label" }), R({ w: 100, h: 1, fill: "border-secondary", name: "Line", grow: true })]),
      docs: "divider",
    });
    componentSet(h, "Relative time", {
      axes: { Value: ["Now", "Minutes", "Yesterday", "Date"] },
      build: (p) => F({ name: "Relative time", dir: "H", gap: "space/1", cross: "center" }, [
        I("clock", 16, "text-quaternary"),
        T({ Now: "همین الان", Minutes: "۵ دقیقه پیش", Yesterday: "دیروز ساعت ۱۴:۳۰", Date: "۶ آبان ۱۴۰۵" }[p.Value], { style: "Text sm/Regular", color: "text-tertiary", name: "Time" }),
      ]),
      docs: "relative-time",
    });
  }));

  safe("Heatmap", () => section(root, "Activity heatmap · نقشهٔ فعالیت", "فعالیت روزانه به سبک GitHub با ماه‌های شمسی.", (h) => {
    componentSet(h, "Activity heatmap", {
      build: () => {
        const levels = ["bg-tertiary", "firoozeh/900", "firoozeh/700", "firoozeh/500", "firoozeh/300"];
        let seed = 7;
        const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
        const weeks = Array.from({ length: 26 }, () => F({ name: "Week", dir: "V", gap: 3 }, Array.from({ length: 7 }, () => R({ w: 12, h: 12, radius: 3, fill: levels[Math.floor(rnd() * rnd() * 5)], name: "Day" }))));
        return F({ name: "Heatmap", dir: "V", gap: "space/3", p: "space/5", radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary" }, [
          F({ dir: "H", w: "fill", align: "between" }, [T("۴۸۲ فعالیت در شش ماه گذشته", { style: "Text sm/Semibold", color: "text-primary" }), T("۱۴۰۵", { style: "Text sm/Regular", color: "text-tertiary" })]),
          F({ name: "Weeks", dir: "H", gap: 3 }, weeks),
          F({ dir: "H", gap: 4, cross: "center", w: "fill", align: "end" }, [T("کمتر", { style: "Text xs/Regular", color: "text-tertiary" }), ...levels.map((l) => R({ w: 12, h: 12, radius: 3, fill: l, name: "Level" })), T("بیشتر", { style: "Text xs/Regular", color: "text-tertiary" })]),
        ]);
      },
      docs: "activity-heatmap",
    });
  }));

  safe("Chart", () => section(root, "Chart · نمودار", "نمودار میله‌ای و خطی ساده با ماه‌های شمسی.", (h) => {
    componentSet(h, "Bar chart", {
      build: () => {
        const vals = [42, 58, 51, 74, 66, 88];
        const months = TOKENS.calendar.months.slice(2, 8);
        const H = 160;
        return F({ name: "Bar chart", dir: "V", gap: "space/4", p: "space/6", w: 480, radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary" }, [
          F({ dir: "H", w: "fill", align: "between", cross: "center" }, [T("فروش شش ماه اخیر", { style: "Text md/Semibold", color: "text-primary", name: "Title" }), F({ dir: "H", gap: "space/2", cross: "center" }, [R({ ellipse: true, w: 8, h: 8, fill: "bg-brand" }), T("میلیون تومان", { style: "Text xs/Regular", color: "text-tertiary" })])]),
          F({ name: "Plot", dir: "H", gap: "space/4", w: "fill", h: H + 24, align: "between", cross: "end" }, vals.map((v, i) =>
            F({ name: "Bar", dir: "V", gap: "space/2", cross: "center", grow: true }, [
              T(fa(v), { style: "Text xs/Medium", color: "text-tertiary", align: "center" }),
              R({ w: 40, h: (v / 100) * H, radius: [6, 6, 0, 0], fill: i === vals.length - 1 ? "bg-brand" : "firoozeh/800", name: "Value" }),
              T(months[i], { style: "Text xs/Regular", color: "text-tertiary", align: "center" }),
            ]),
          )),
        ]);
      },
      docs: "chart",
    });
  }));

  safe("Carousel", () => section(root, "Carousel · کاروسل", "با دکمه‌ها و نقطه‌های راهنما؛ با کیبورد هم کار می‌کند. گالری: محو شدن (fade)، نوار پیشرفت پخش خودکار، دکمهٔ توقف و نمای بزرگ، و تصویرهای کوچک.", (h) => {
    componentSet(h, "Carousel", {
      axes: { Type: ["Default", "Gallery"] },
      build: (p) => p.Type === "Gallery" ? F({ name: "Carousel", dir: "V", gap: "space/3", w: 480 }, [
        // effect="fade": عکس‌ها روی هم محو می‌شوند (opacity)، نه جابه‌جایی؛ Safari عکس بزرگِ transform‌دار را تکه‌تکه رسم می‌کند
        R({ w: 480, h: 270, radius: "radius/xl", fill: "firoozeh/700", name: "Photo" }),
        F({ name: "Progress", dir: "H", w: "fill", h: 2, radius: "radius/full", fill: "bg-tertiary", clip: true }, [R({ w: 190, h: 2, fill: "bg-brand", name: "Value" })]),
        F({ name: "Thumbnails", dir: "H", gap: "space/2" }, ["firoozeh/700", "lajvard/600", "zafaran/600", "anar/600"].map((c, i) => R({ w: 64, h: 64, radius: "radius/md", fill: c, stroke: i === 0 ? "border-brand" : "border-secondary", sw: i === 0 ? 2 : 1, name: "Thumb" }))),
        F({ name: "Bar", dir: "H", w: "fill", align: "between", cross: "center" }, [
          F({ name: "Dots", dir: "H", gap: 6 }, [1, 2, 3, 4].map((i) => R({ w: i === 1 ? 24 : 8, h: 8, radius: "radius/full", fill: i === 1 ? "bg-brand" : "border-primary", name: "Dot" }))),
          F({ name: "Nav", dir: "H", gap: "space/1.5" }, [
            button({ variant: "Tertiary", size: "sm", iconOnly: "pause" }),
            button({ variant: "Tertiary", size: "sm", iconOnly: "expand" }),
            button({ variant: "Secondary", size: "sm", iconOnly: "chevron-right" }),
            button({ variant: "Secondary", size: "sm", iconOnly: "chevron-left" }),
          ]),
        ]),
      ]) : F({ name: "Carousel", dir: "V", gap: "space/3", w: 480, cross: "center" }, [
        F({ name: "Viewport", dir: "H", w: "fill", h: 240, radius: "radius/xl", fill: "firoozeh/800", align: "between", cross: "center", px: "space/4" }, [
          button({ variant: "Secondary", size: "sm", iconOnly: "chevron-right", pill: true }),
          T("اسلاید ۲ از ۵", { style: "Text md/Semibold", color: "#ffffff" }),
          button({ variant: "Secondary", size: "sm", iconOnly: "chevron-left", pill: true }),
        ]),
        F({ name: "Dots", dir: "H", gap: 6, css: "k-carousel__dots", cssCheck: ["gap"] }, [1, 2, 3, 4, 5].map((i) => R({ w: i === 2 ? 24 : 8, h: 8, radius: "radius/full", fill: i === 2 ? "bg-brand" : "border-primary", name: "Dot", css: i === 2 ? "k-carousel__dot" : undefined, cssCheck: ["bg", "radius", "h", "w"] }))),
      ]),
      docs: "carousel",
    });
  }));
}
