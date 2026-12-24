// گزارش، فایل و صدا: ورود از اکسل، جدول محوری، چارت سازمانی، بارکد، اسکنر، پخش و ضبط صدا

/** خانه‌های جدول این صفحه */
const recordCell = (w, kids, o = {}) => F(Object.assign({ name: "Cell", dir: "H", gap: "space/1.5", w, px: "space/5", py: "space/2", minH: 41, cross: "center" }, o), kids);

/** ستون‌های موج صدا، همان wavePath در React؛ part سهم پخش‌شده */
function waveBars(levels, part, h = 32, off = "border-input") {
  return F({ name: "Wave", dir: "H", gap: 2, h, cross: "center" }, levels.map((l, i) => R({ name: "Bar", w: 2, h: Math.max(2, Math.round(l * 28)), radius: 1, fill: i / levels.length < part ? "bg-brand" : off })).reverse());
}
const WAVE_SAMPLE = [0.2, 0.35, 0.6, 0.45, 0.8, 1, 0.7, 0.4, 0.25, 0.5, 0.75, 0.9, 0.55, 0.3, 0.2, 0.45, 0.65, 0.85, 0.6, 0.4, 0.7, 0.95, 0.8, 0.5, 0.3, 0.2, 0.4, 0.6, 0.5, 0.35, 0.55, 0.75, 0.45, 0.25, 0.15, 0.3];

function buildRecords() {
  const root = kitPage("🧾", "Records", "گزارش، فایل و صدا", "ورود داده از اکسل، جدول محوری، چارت سازمانی، بارکد و اسکنر، پخش و ضبط صدا.");

  safe("DataImport", () => section(root, "Data import · ورود داده از اکسل", "سه گام: فایل، وصل کردن ستون‌ها و درست کردن خطاها در همان جدول.", (h) => {
    componentSet(h, "Data import", {
      axes: { Step: ["File", "Columns", "Review", "Done"] },
      build: (p) => {
        const at = ["File", "Columns", "Review", "Done"].indexOf(p.Step);
        const steps = F({ name: "Steps", dir: "H", gap: "space/6", w: "fill", cross: "center" }, ["فایل", "ستون‌ها", "بررسی"].map((t, i) => F({ name: "Step", dir: "H", gap: "space/2", cross: "center" }, [
          F({ name: "Marker", dir: "H", w: 28, h: 28, align: "center", cross: "center", radius: "radius/full", fill: i < at ? "bg-brand" : "bg-elevated", stroke: i <= at ? "border-brand" : "border-primary" }, [i < at ? I("check", 14, "text-on-brand") : T(fa(i + 1), { style: "Text xs/Semibold", color: i === at ? "text-brand" : "text-tertiary" })]),
          T(t, { style: "Text sm/Medium", color: i <= at ? "text-primary" : "text-tertiary" }),
        ])));
        const select = (text, bad) => inputBox({ size: "sm", text, state: bad ? "Error" : "Default", end: [I("chevron-down", 16, "text-tertiary")] });
        const views = {
          File: () => [F({ name: "Drop zone", dir: "V", gap: "space/2", w: "fill", py: "space/8", cross: "center", radius: "radius/xl", stroke: "border-primary", dash: [6, 4], fill: "bg-secondary" }, [
            I("file", 28, "text-tertiary"), T("انتخاب فایل یا رها کردن آن در این‌جا", { style: "Text sm/Medium", color: "text-primary" }),
            T("اکسل (xlsx) یا CSV؛ یا جدول را از اکسل کپی کنید و این‌جا بچسبانید.", { style: "Text xs/Regular", color: "text-tertiary" }), button({ size: "sm", label: "فایل نمونه" }),
          ])],
          Columns: () => [
            ...[["نام", "نام و نام خانوادگی", "نرگس رستگار"], ["کد ملی", "کدملی", "۰۰۱۳۵۴۲۴۱۹"], ["موبایل", "تلفن همراه", "۰۹۱۲۱۲۳۴۵۶۷"]].map(([label, col, sample]) => F({ name: "Field", dir: "H", gap: "space/4", w: "fill", cross: "center" }, [
              T(label, { style: "Text sm/Medium", color: "text-secondary", w: 110 }), F({ dir: "V", w: 220 }, [select(col)]), T(sample, { style: "Text xs/Regular", color: "text-tertiary" }),
            ])),
            F({ name: "Actions", dir: "H", gap: "space/3" }, [button({ variant: "Primary", label: "بررسی ردیف‌ها" }), button({ label: "فایل دیگر" })]),
          ],
          Review: () => [
            F({ name: "Counts", dir: "H", gap: "space/2", w: "fill", cross: "center" }, [badge({ tone: "Success", label: "۴ ردیف درست", dot: false }), badge({ tone: "Error", label: "۱ ردیف با خطا", dot: false }), F({ name: "Gap", grow: true, w: 1, h: 1 }), button({ size: "sm", label: "دانلود خطاها" })]),
            F({ name: "Table", dir: "V", gap: 0, w: "fill", radius: "radius/xl", stroke: "border-secondary", fill: "bg-elevated", clip: true }, [
              F({ name: "Header", dir: "H", gap: 0, w: "fill", fill: "bg-secondary", stroke: "border-secondary", sides: [0, 0, 1, 0] }, [["ردیف", 70], ["نام", 220], ["کد ملی", 260]].map(([t, w]) => recordCell(w, [T(t, { style: "Text xs/Semibold", color: "text-tertiary" })]))),
              F({ name: "Row", dir: "H", gap: 0, w: "fill" }, [
                recordCell(70, [T("۳", { style: "Text sm/Regular", color: "text-tertiary" })]), recordCell(220, [inputBox({ size: "sm", text: "مینا امیری" })]),
                recordCell(260, [F({ dir: "V", gap: "space/1", w: "fill" }, [inputBox({ size: "sm", text: "۰۴۹۹۳۷۰۸۹۸", state: "Error" }), T("کد ملی معتبر نیست.", { style: "Text xs/Regular", color: "text-error" })])]),
              ]),
            ]),
            F({ name: "Actions", dir: "H", gap: "space/3" }, [button({ variant: "Primary", label: "ثبت ۴ ردیف" }), button({ label: "برگشت" })]),
          ],
          Done: () => [F({ name: "Done", dir: "V", gap: "space/4", w: "fill", py: "space/8", cross: "center" }, [
            F({ name: "Tick", dir: "H", w: 56, h: 56, align: "center", cross: "center", radius: "radius/full", fill: "bg-success-subtle" }, [I("check", 28, "text-success")]), T("۵ ردیف ثبت شد.", { style: "Text md/Medium", color: "text-primary" }), button({ label: "ورود فایل دیگر" }),
          ])],
        };
        return F({ name: "Data import", dir: "V", gap: "space/5", w: 600 }, [steps, ...views[p.Step]()]);
      },
      cols: 2,
      docs: "data-import",
    });
  }));

  safe("PivotTable", () => section(root, "Pivot table · جدول محوری", "سطر و ستون دلخواه با جمع هر گروه؛ کاربر چینش را عوض می‌کند.", (h) => {
    const data = [["ادویه", "۴۰", "۶۵", "۱۰۵", 0], ["زعفران", "۳۰", "۴۵", "۷۵", 1], ["هل", "۱۰", "۲۰", "۳۰", 1], ["چای", "۱۲", "۱۸", "۳۰", 0]];
    componentSet(h, "Pivot table", {
      axes: { Groups: ["Open", "Closed"], Layout: ["Hidden", "Shown"] },
      build: (p) => {
        const row = (cells, o = {}) => F({ name: o.name || "Row", dir: "H", gap: 0, w: "fill", fill: o.fill, stroke: "border-secondary", sides: [0, 0, o.last ? 0 : 1, 0] }, cells.map((c, i) => recordCell(i ? 110 : 200, [
          i === 0 && o.toggle && I(o.toggle, 16, "text-tertiary"), T(c, { style: o.strong ? "Text sm/Semibold" : "Text sm/Regular", color: o.head ? "text-tertiary" : o.strong ? "text-primary" : "text-secondary" }),
        ], { align: i ? "end" : "start", ps: i === 0 && o.level ? 66 : undefined, fill: i === 3 && !o.head ? "bg-muted" : undefined })));
        const shown = data.filter((d) => p.Groups === "Open" || !d[4]);
        const pick = (label, text) => F({ name: "Pick", dir: "V", gap: "space/1", w: 124 }, [T(label, { style: "Text xs/Regular", color: "text-tertiary" }), inputBox({ size: "sm", text, end: [I("chevron-down", 16, "text-tertiary")] })]);
        return F({ name: "Pivot table", dir: "V", gap: "space/4", w: 530 }, [
          p.Layout === "Shown" && F({ name: "Layout", dir: "H", gap: "space/3" }, [pick("سطرها", "دسته"), pick("سطر دوم", "کالا"), pick("ستون‌ها", "فصل"), pick("محاسبه", "جمع")]),
          F({ name: "Table", dir: "V", gap: 0, w: "fill", radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", shadow: "Surface", clip: true, css: "k-table-wrap" }, [
            row(["دسته، کالا", "بهار", "تابستان", "جمع کل"], { name: "Header", head: true, strong: true, fill: "bg-secondary" }),
            ...shown.map((d) => row(d.slice(0, 4), { strong: !d[4], level: d[4], toggle: d[4] ? undefined : p.Groups === "Open" ? "chevron-down" : "chevron-left" })),
            row(["جمع کل", "۵۲", "۸۳", "۱۳۵"], { name: "Total", strong: true, fill: "bg-muted", last: true }),
          ]),
        ]);
      },
      cols: 2,
      docs: "pivot-table",
    });
  }));

  safe("OrgChart", () => section(root, "Org chart · چارت سازمانی", "کارت آدم‌ها با شمار زیرمجموعه؛ در گوشی فهرست تودرتو می‌شود.", (h) => {
    const card = (name, title, o = {}) => F({ name: "Card", dir: "H", gap: "space/3", w: 200, p: "space/3", cross: "center", radius: "radius/lg", fill: o.selected ? "bg-brand-subtle" : "bg-elevated", stroke: o.selected ? "border-brand" : o.hover ? "border-primary" : "border-secondary", shadow: "Surface", x: o.x, y: o.y }, [
      avatar({ tone: o.tone || "Brand", initials: name.slice(0, 2) }),
      F({ name: "Text", dir: "V", gap: 0, grow: true }, [T(name, { style: "Text sm/Semibold", color: "text-primary", name: "Name" }), T(title, { style: "Text xs/Regular", color: "text-tertiary", name: "Title" })]),
    ]);
    componentSet(h, "Org card", {
      axes: { State: ["Default", "Hover", "Selected"] },
      build: (p) => card("نرگس رستگار", "مدیرعامل", { selected: p.State === "Selected", hover: p.State === "Hover" }),
      text: { Name: ["Name", "نرگس رستگار"], Title: ["Title", "مدیرعامل"] },
      docs: "org-chart",
    });
    componentSet(h, "Org chart", {
      build: () => {
        const line = (x, y, w, hh) => R({ name: "Line", w, h: hh, fill: "border-primary", x, y });
        const count = (n, x, y) => F({ name: "Toggle", dir: "H", w: 24, h: 24, align: "center", cross: "center", radius: "radius/full", fill: "bg-elevated", stroke: "border-primary", x, y }, [T(n, { style: "Text xs/Semibold", color: "text-secondary", leading: 1 })]);
        return F({ name: "Org chart", dir: "none", w: 632, h: 190 }, [
          line(316, 66, 1, 40), line(100, 106, 433, 1), line(100, 106, 1, 16), line(316, 106, 1, 16), line(532, 106, 1, 16),
          card("نرگس رستگار", "مدیرعامل", { x: 216, y: 0 }), count("۹", 304, 56),
          card("سامان کاویانی", "مدیر فنی", { x: 0, y: 122, tone: "Info" }), card("مینا امیری", "مدیر فروش", { x: 216, y: 122, tone: "Success" }), card("رضا نیک‌پور", "مدیر مالی", { x: 432, y: 122, tone: "Warning" }),
        ]);
      },
      docs: "org-chart",
    });
  }));

  safe("Barcode", () => section(root, "Barcode · بارکد", "EAN-13، EAN-8 و Code 128؛ همیشه تیره روی سفید، با حاشیهٔ سفید لازم برای اسکنر.", (h) => {
    componentSet(h, "Barcode", {
      axes: { Format: ["EAN-13", "EAN-8", "Code 128"], Text: ["Shown", "Hidden"] },
      build: (p) => {
        const s = TOKENS.barcodeSamples[p.Format], u = 2, foot = p.Text === "Shown" ? 20 : 0, w = s.width * u, hh = 64 + foot;
        const bars = figma.createNodeFromSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}"><rect width="${w}" height="${hh}" fill="#ffffff"/><path fill="#0d0e11" d="${s.bars.map((b) => `M${b.x * u} 0h${b.w * u}v${64 + (b.tall && foot ? 10 : 0)}h-${b.w * u}z`).join("")}"/></svg>`);
        bars.name = "Bars";
        SIZING.set(bars, { x: 0, y: 0 });
        return F({ name: "Barcode", dir: "none", w, h: hh }, [bars, ...(foot ? s.texts.map((t) => {
          const box = F({ name: "Digits", dir: "H", w: t.w * u, h: 18, align: "center", cross: "center", x: w - (t.x + t.w / 2) * u, y: 66 }, [T(t.text, { size: 14, weight: "regular", leading: 1.2, color: "#0d0e11", ltr: true, align: "center", letterSpacing: t.text.length > 1 ? 18 : 0 })]);
          return box;
        }) : [])]);
      },
      cols: 2,
      docs: "barcode",
    });
  }));

  safe("BarcodeScanner", () => section(root, "Barcode scanner · اسکن بارکد", "با دوربین، از عکس یا با نوشتن دستی کد.", (h) => {
    componentSet(h, "Barcode scanner", {
      axes: { State: ["Idle", "Live"] },
      build: (p) => {
        const live = p.State === "Live", bar = button({ size: "sm", label: "خاموش کردن دوربین" });
        const frame = F({ name: "Frame", dir: "V", w: 320, h: 141, align: "center", cross: "center", radius: "radius/lg", stroke: "#ffffff", sw: 2, x: 40, y: 65 }, [R({ name: "Scan line", w: 282, h: 2, radius: 1, fill: "#ffffff" })]);
        SIZING.set(bar, { x: 136, y: 224 });
        return F({ name: "Barcode scanner", dir: "V", gap: "space/3", w: 400 }, [
          live
            ? F({ name: "Stage", dir: "none", w: 400, h: 272, radius: "radius/xl", fill: "#2a2d33", clip: true }, [frame, bar])
            : F({ name: "Stage", dir: "V", gap: "space/4", w: 400, h: 272, align: "center", cross: "center", radius: "radius/xl", fill: "bg-secondary", stroke: "border-secondary" }, [I("camera", 48, "text-tertiary"), button({ variant: "Primary", label: "روشن کردن دوربین" })]),
          live && T("بارکد را داخل کادر بگیرید.", { style: "Text sm/Regular", color: "text-tertiary", name: "Status" }),
          F({ name: "More", dir: "H", gap: "space/2", w: "fill" }, [F({ dir: "V", grow: true }, [inputBox({ placeholder: "وارد کردن دستی کد" })]), button({ label: "ثبت" }), button({ label: "خواندن از عکس" })]),
        ]);
      },
      cols: 2,
      docs: "barcode-scanner",
    });
  }));

  safe("AudioPlayer", () => section(root, "Audio player · پخش صدا", "نوار ساده یا موج صدا؛ زمان از چپ به راست، مثل همهٔ پخش‌کننده‌ها.", (h) => {
    componentSet(h, "Audio player", {
      axes: { Track: ["Bar", "Wave"], State: ["Paused", "Playing"] },
      build: (p) => {
        const on = p.State === "Playing", part = on ? 0.42 : 0;
        return F({ name: "Audio player", dir: "H", gap: "space/3", w: 400, p: "space/3", cross: "center", radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", shadow: "Surface" }, [
          F({ name: "Play", dir: "H", w: 40, h: 40, align: "center", cross: "center", radius: "radius/full", fill: "bg-brand" }, [I(on ? "pause" : "play", 20, "text-on-brand")]),
          F({ name: "Body", dir: "V", gap: "space/1", w: 220 }, [
            T("پیام صوتی مشتری", { style: "Text sm/Medium", color: "text-primary", name: "Title" }),
            p.Track === "Wave" ? waveBars(WAVE_SAMPLE.concat(WAVE_SAMPLE.slice(0, 19)), part) : F({ name: "Rail", dir: "none", w: 220, h: 24 }, [R({ name: "Track", w: 220, h: 4, radius: 2, fill: "border-primary", x: 0, y: 10 }), on && R({ name: "Fill", w: 92, h: 4, radius: 2, fill: "bg-brand", x: 128, y: 10 }), R({ name: "Thumb", ellipse: true, w: 12, h: 12, fill: "bg-brand", x: on ? 122 : 208, y: 6 })]),
          ]),
          T(on ? "۰:۳۱" : "۱:۱۵", { style: "Text xs/Regular", color: "text-tertiary", w: 44, align: "center", name: "Time" }),
          F({ name: "Rate", dir: "H", minW: 40, h: 28, px: "space/2", align: "center", cross: "center", radius: "radius/full", fill: "bg-muted" }, [T("۱×", { style: "Text xs/Semibold", color: "text-secondary" })]),
        ]);
      },
      text: { Title: ["Title", "پیام صوتی مشتری"] },
      cols: 2,
      docs: "audio-player",
    });
  }));

  safe("AudioRecorder", () => section(root, "Audio recorder · ضبط صدا", "ضبط با موج زنده، مکث، پیش‌شنیدن و حذف.", (h) => {
    componentSet(h, "Audio recorder", {
      axes: { State: ["Idle", "Recording", "Paused"] },
      build: (p) => {
        const rec = p.State === "Recording";
        return F({ name: "Audio recorder", dir: "H", gap: "space/3", w: 440, minH: 64, p: "space/3", cross: "center", radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", shadow: "Surface" }, p.State === "Idle" ? [
          button({ label: "شروع ضبط", iconStart: "microphone" }), T("تا ۵:۰۰", { style: "Text xs/Regular", color: "text-tertiary" }),
        ] : [
          button({ variant: "Tertiary", size: "sm", iconOnly: "close" }), R({ name: "Dot", ellipse: true, w: 10, h: 10, fill: rec ? "bg-error" : "text-quaternary" }), T("۰:۱۸", { style: "Text sm/Regular", color: "text-primary", w: 40 }),
          waveBars(WAVE_SAMPLE, rec ? 1 : 0), button({ size: "sm", label: rec ? "مکث" : "ادامه" }), button({ variant: "Primary", size: "sm", label: "پایان" }),
        ]);
      },
      cols: 1,
      docs: "audio-recorder",
    });
  }));
}
