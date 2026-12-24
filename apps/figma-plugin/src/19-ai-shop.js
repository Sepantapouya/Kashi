// دستیار هوش مصنوعی و فروشگاه: مراحل فکر کردن، منابع، اجرای ابزار، کارت تأیید، بازخورد؛ کارت محصول و قیمت، نظر مشتری، نوار اعلان، پایین سایت

/** نشانهٔ وضعیت مرحله و ابزار، همان k-step-mark */
function stepMark(status) {
  const look = { done: ["bg-success-subtle", "check", "text-success"], error: ["bg-error-subtle", "close", "text-error"] }[status];
  return F({ name: "Mark", dir: "H", w: 18, h: 18, align: "center", cross: "center", radius: "radius/full", fill: look && look[0], stroke: look ? undefined : status === "running" ? "border-brand" : "border-primary", sw: 1.5 }, look ? [I(look[1], 12, look[2])] : []);
}
const surface = (o, kids) => F(Object.assign({ dir: "V", gap: "space/3", p: "space/4", radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary" }, o), kids);
const small = (text, color = "text-tertiary", o = {}) => T(text, Object.assign({ style: "Text xs/Regular", color }, o));
const stars = (n) => F({ name: "Stars", dir: "H", gap: 2 }, [1, 2, 3, 4, 5].map((i) => I("star", 16, i <= n ? "text-warning" : "text-quaternary")));

function buildAiShop() {
  const root = kitPage("✨", "Assistant & Shop", "دستیار و فروشگاه", "قطعه‌های رابط هوش مصنوعی، و کارت‌های فروشگاه و صفحهٔ معرفی.");

  safe("Reasoning", () => section(root, "Reasoning · مراحل فکر کردن", "هنگام کار باز است و پس از پاسخ یک خط می‌شود.", (h) => {
    componentSet(h, "Reasoning", {
      axes: { State: ["Thinking", "Done", "Open"] },
      build: (p) => {
        const live = p.State === "Thinking", open = p.State !== "Done";
        const steps = [["خواندن سفارش ۱۲۴۸", "سه کالا، ارسال به شیراز", "done"], ["پیدا کردن قانون بازگشت", null, live ? "running" : "done"], ["نوشتن پاسخ", null, live ? "pending" : "done"]];
        return F({ name: "Reasoning", dir: "V", gap: "space/2", w: 360 }, [
          F({ name: "Toggle", dir: "H", gap: "space/1.5", h: 32, cross: "center" }, [I("persian-star", 18, "text-brand"), T(live ? "در حال فکر کردن" : "۶ ثانیه فکر کرد", { style: "Text sm/Medium", color: live ? "text-primary" : "text-tertiary", name: "Title" }), I(open ? "chevron-up" : "chevron-down", 16, "text-tertiary")]),
          open && F({ name: "Steps", dir: "V", gap: "space/3", w: "fill" }, steps.map(([title, detail, status]) => F({ name: "Step", dir: "H", gap: "space/2.5", w: "fill" }, [
            stepMark(status), F({ name: "Text", dir: "V", gap: 0, grow: true }, [T(title, { style: "Text sm/Regular", color: status === "pending" ? "text-tertiary" : "text-secondary" }), detail && small(detail)]),
          ]))),
        ]);
      },
      docs: "reasoning",
    });
  }));

  safe("Sources", () => section(root, "Sources · منابع پاسخ", "کارت‌های منبع زیر پاسخ و شمارهٔ منبع داخل متن.", (h) => {
    componentSet(h, "Source card", {
      axes: { State: ["Default", "Hover"] },
      build: (p) => surface({ name: "Source card", w: 200, gap: "space/1", p: "space/3", radius: "radius/lg", stroke: p.State === "Hover" ? "border-primary" : "border-secondary" }, [
        F({ name: "Meta", dir: "H", gap: "space/1.5", w: "fill", cross: "center" }, [F({ name: "Number", dir: "H", minW: 20, h: 20, align: "center", cross: "center", radius: "radius/sm", fill: "bg-muted" }, [small("۱", "text-secondary")]), small("shop.example.ir", "text-tertiary", { name: "Site", ltr: true })]),
        T("شرایط بازگشت کالا", { style: "Text sm/Medium", color: "text-primary", name: "Title" }),
      ]),
      text: { Title: ["Title", "شرایط بازگشت کالا"], Site: ["Site", "shop.example.ir"] },
      docs: "sources",
    });
  }));

  safe("ToolCall", () => section(root, "Tool call · اجرای ابزار", "نام، وضعیت و زمان در یک خط؛ خطا همیشه دیده می‌شود.", (h) => {
    componentSet(h, "Tool call", {
      axes: { Status: ["Queued", "Running", "Done", "Error"] },
      build: (p) => {
        const s = { Queued: ["pending", "در صف"], Running: ["running", "در حال اجرا"], Done: ["done", "انجام شد  ۰٫۸ ثانیه"], Error: ["error", "ناموفق  ۱٫۴ ثانیه"] }[p.Status], bad = p.Status === "Error";
        return surface({ name: "Tool call", w: 440, gap: 0, p: 0, radius: "radius/lg", stroke: bad ? "border-error" : "border-secondary" }, [
          F({ name: "Bar", dir: "H", gap: "space/2", w: "fill", px: "space/3", py: "space/2", minH: 40, cross: "center" }, [
            stepMark(s[0]), T("جستجوی سفارش", { style: "Text sm/Medium", color: "text-primary", name: "Name" }), F({ name: "Gap", grow: true, w: 1, h: 1 }), small(s[1], bad ? "text-error" : "text-tertiary", { name: "State" }),
            p.Status === "Running" ? button({ variant: "Tertiary", size: "sm", label: "توقف" }) : bad && button({ size: "sm", label: "اجرای دوباره" }),
          ]),
          bad && F({ name: "Error", dir: "V", w: "fill", px: "space/3", pb: "space/3" }, [small("سرویس انبار جواب نداد.", "text-error")]),
        ]);
      },
      text: { Name: ["Name", "جستجوی سفارش"] },
      cols: 2,
      docs: "tool-call",
    });
  }));

  safe("ApprovalCard", () => section(root, "Approval card · کارت تأیید", "پیش از کاری که بیرون از گفتگو اثر دارد.", (h) => {
    componentSet(h, "Approval card", {
      axes: { Tone: ["Default", "Danger"], Status: ["Asking", "Approved", "Rejected"] },
      build: (p) => {
        const danger = p.Tone === "Danger", rows = danger ? [["به کارت", "۶۰۳۷ •••• •••• ۱۲۳۴"]] : [["گیرنده", "sara@example.ir"], ["موضوع", "بازگشت سفارش ۱۲۴۸"]];
        return surface({ name: "Approval card", w: 400, stroke: "border-primary" }, [
          F({ name: "Head", dir: "H", gap: "space/3", w: "fill" }, [
            F({ name: "Icon", dir: "H", w: 36, h: 36, align: "center", cross: "center", radius: "radius/lg", fill: danger ? "bg-error-subtle" : "bg-brand-subtle" }, [I(danger ? "warning" : "shield-check", 20, danger ? "text-error" : "text-brand")]),
            F({ name: "Text", dir: "V", gap: "space/0.5", grow: true }, [T(danger ? "برگرداندن ۱٬۲۵۰٬۰۰۰ تومان" : "ارسال ایمیل به سارا امینی", { style: "Text sm/Semibold", color: "text-primary", name: "Title" }), small(danger ? "پس از تأیید نمی‌شود آن را لغو کرد." : "پاسخ درخواست بازگشت سفارش ۱۲۴۸")]),
          ]),
          F({ name: "Details", dir: "V", gap: "space/2", w: "fill", p: "space/3", radius: "radius/lg", fill: "bg-secondary" }, rows.map(([k, v]) => F({ name: "Row", dir: "H", gap: "space/3", w: "fill" }, [small(k, "text-tertiary", { w: 72 }), small(v, "text-primary", { ltr: v.includes("@") })]))),
          p.Status === "Asking"
            ? F({ name: "Actions", dir: "H", gap: "space/2", w: "fill" }, [button({ variant: danger ? "Danger" : "Primary", size: "sm", label: danger ? "پول را برگردان" : "اجازه می‌دهم" }), button({ size: "sm", label: "اجازه نمی‌دهم" })])
            : F({ name: "Result", dir: "H", gap: "space/2", cross: "center" }, [stepMark(p.Status === "Approved" ? "done" : "error"), T(p.Status === "Approved" ? "اجازه دادید" : "اجازه ندادید", { style: "Text sm/Medium", color: "text-secondary" })]),
        ]);
      },
      cols: 3,
      docs: "approval-card",
    });
  }));

  safe("MessageFeedback", () => section(root, "Message feedback · بازخورد پیام", "پسند و نپسند، با فرم دلیل فقط برای نپسندیدن.", (h) => {
    componentSet(h, "Message feedback", {
      axes: { Vote: ["None", "Up", "Down"] },
      build: (p) => {
        const vote = (name, on) => F({ name: "Vote", dir: "H", w: 32, h: 32, align: "center", cross: "center", radius: "radius/md", fill: on ? "bg-brand-subtle" : undefined }, [I(name, 18, on ? "text-brand" : "text-tertiary")]);
        const reasons = ["نادرست است", "ناقص است", "به‌روز نیست"];
        return F({ name: "Message feedback", dir: "V", gap: "space/3", w: 360 }, [
          F({ name: "Bar", dir: "H", gap: "space/2", cross: "center" }, [small("این پاسخ به کارتان آمد؟", "text-tertiary", { name: "Question" }), vote("thumbs-up", p.Vote === "Up"), vote("thumbs-down", p.Vote === "Down")]),
          p.Vote === "Down" && surface({ name: "Form", w: "fill", radius: "radius/lg" }, [
            T("چه چیزی درست نبود؟", { style: "Text sm/Medium", color: "text-primary" }),
            F({ name: "Reasons", dir: "H", gap: "space/2" }, reasons.map((r) => badge({ variant: "Outline", label: r, dot: false }))),
            inputBox({ placeholder: "توضیح بیشتر (اختیاری)" }), button({ variant: "Primary", size: "sm", label: "ارسال" }),
          ]),
        ]);
      },
      docs: "message-feedback",
    });
  }));

  safe("ProductCard", () => section(root, "Product card · کارت محصول", "قیمت، تخفیف، موجودی، امتیاز و افزودن به سبد.", (h) => {
    componentSet(h, "Product card", {
      axes: { State: ["Default", "Discount", "Low stock", "Out of stock"] },
      build: (p) => {
        const out = p.State === "Out of stock", off = p.State === "Discount";
        const media = F({ name: "Media", dir: "none", w: 256, h: 256, fill: out ? "bg-muted" : "bg-brand-subtle" }, []);
        const star = I("persian-star", 96, out ? "text-quaternary" : "text-brand");
        SIZING.set(star, { x: 80, y: 80 });
        media.appendChild(star);
        if (off) { const b = badge({ tone: "Error", variant: "Solid", size: "sm", label: "۲۵٪", dot: false }); SIZING.set(b, { x: 200, y: 12 }); media.appendChild(b); }
        return surface({ name: "Product card", w: 256, gap: 0, p: 0, clip: true }, [
          media,
          F({ name: "Body", dir: "V", gap: "space/2", w: "fill", p: "space/4" }, [
            T("کاشی هفت‌رنگ، طرح شمسه", { style: "Text sm/Semibold", color: "text-primary", name: "Title" }),
            F({ name: "Rating", dir: "H", gap: "space/1", cross: "center" }, [I("star", 16, "text-warning"), small("۴٫۷", "text-primary"), small("۱۲۸ نظر")]),
            F({ name: "Price", dir: "H", gap: "space/2", cross: "center" }, [off && small("۶۴۰٬۰۰۰", "text-tertiary", { decoration: "STRIKETHROUGH" }), T("۴۸۰٬۰۰۰ تومان", { style: "Text md/Semibold", color: "text-primary", name: "Amount" })]),
            p.State === "Low stock" && small("فقط ۲ عدد مانده", "text-warning"),
            out ? small("ناموجود") : button({ variant: "Primary", size: "sm", label: "افزودن به سبد", w: 224 }),
          ]),
        ]);
      },
      text: { Title: ["Title", "کاشی هفت‌رنگ، طرح شمسه"] },
      cols: 4,
      docs: "product-card",
    });
  }));

  safe("PricingCard", () => section(root, "Pricing card · کارت قیمت", "طرح اشتراک با امکانات؛ فقط یکی پیشنهادی است.", (h) => {
    componentSet(h, "Pricing card", {
      axes: { Plan: ["Default", "Featured", "Current"] },
      build: (p) => {
        const star = p.Plan === "Featured", now = p.Plan === "Current";
        return surface({ name: "Pricing card", w: 288, gap: "space/4", p: "space/6", stroke: star ? "border-brand" : "border-secondary", sw: star ? 2 : 1 }, [
          F({ name: "Head", dir: "H", w: "fill", cross: "center" }, [T("حرفه‌ای", { style: "Text md/Semibold", color: "text-primary", name: "Name", grow: true }), star && badge({ tone: "Brand", size: "sm", label: "پیشنهاد ما", dot: false })]),
          F({ name: "Price", dir: "H", gap: "space/2", cross: "center" }, [T("۳۰۰٬۰۰۰", { style: "Display xs/Bold", color: "text-primary", name: "Amount" }), small("تومان، ماهانه")]),
          button({ variant: star ? "Primary" : "Secondary", state: now ? "Disabled" : "Default", label: now ? "طرح فعلی شما" : "انتخاب این طرح", w: 240 }),
          F({ name: "Features", dir: "V", gap: "space/2", w: "fill" }, ["پروژهٔ نامحدود", "سفارش نامحدود", "پشتیبانی تلفنی"].map((t) => F({ name: "Feature", dir: "H", gap: "space/2", cross: "center" }, [I("check", 16, "text-brand"), T(t, { style: "Text sm/Regular", color: "text-secondary" })]))),
        ]);
      },
      text: { Name: ["Name", "حرفه‌ای"], Amount: ["Amount", "۳۰۰٬۰۰۰"] },
      docs: "pricing-card",
    });
  }));

  safe("Testimonial", () => section(root, "Testimonial · نظر مشتری", "نقل‌قول واقعی با نام و سمت.", (h) => {
    componentSet(h, "Testimonial", {
      axes: { Variant: ["Card", "Plain", "Large"] },
      build: (p) => {
        const big = p.Variant === "Large", kids = [
          !big && stars(5), T("ثبت سفارش از ده دقیقه به دو دقیقه رسید.", { style: big ? "Text xl/Medium" : "Text md/Regular", color: "text-primary", name: "Quote", w: "fill", align: big ? "center" : undefined }),
          F({ name: "Author", dir: "H", gap: "space/3", cross: "center" }, [avatar({ tone: "Success", initials: "نک" }), F({ dir: "V", gap: 0 }, [T("نرگس کریمی", { style: "Text sm/Semibold", color: "text-primary", name: "Name" }), small("مدیر یک فروشگاه پوشاک")])]),
        ];
        return p.Variant === "Card" ? surface({ name: "Testimonial", w: 340, gap: "space/4", p: "space/6" }, kids) : F({ name: "Testimonial", dir: "V", gap: "space/4", w: big ? 480 : 340, cross: big ? "center" : undefined }, kids);
      },
      text: { Quote: ["Quote", "ثبت سفارش از ده دقیقه به دو دقیقه رسید."], Name: ["Name", "نرگس کریمی"] },
      docs: "testimonial",
    });
  }));

  safe("AnnouncementBar", () => section(root, "Announcement bar · نوار اعلان", "یک خبر کوتاه بالای سایت.", (h) => {
    componentSet(h, "Announcement bar", {
      axes: { Tone: ["Brand", "Dark", "Subtle"] },
      build: (p) => {
        const [bg, fg] = { Brand: ["bg-brand", "text-on-brand"], Dark: ["text-primary", "bg-primary"], Subtle: ["bg-brand-subtle", "text-primary"] }[p.Tone];
        return F({ name: "Announcement bar", dir: "H", gap: "space/3", w: 960, minH: 44, px: "space/4", py: "space/2", cross: "center", fill: bg }, [
          F({ name: "Message", dir: "H", grow: true, align: "center" }, [T("ارسال رایگان برای خرید بالای ۵۰۰ هزار تومان", { style: "Text sm/Medium", color: fg, name: "Text" })]), I("close", 16, fg),
        ]);
      },
      text: { Text: ["Text", "ارسال رایگان برای خرید بالای ۵۰۰ هزار تومان"] },
      cols: 1,
      docs: "announcement-bar",
    });
  }));

  safe("SiteFooter", () => section(root, "Site footer · پایین سایت", "ستون پیوند، راه تماس، نماد اعتماد و خط قوانین.", (h) => {
    componentSet(h, "Site footer", {
      axes: { Layout: ["Full", "Minimal"] },
      build: (p) => {
        const col = (title, items) => F({ name: "Column", dir: "V", gap: "space/3", w: 140 }, [T(title, { style: "Text sm/Semibold", color: "text-primary" }), ...items.map((t) => T(t, { style: "Text sm/Regular", color: "text-tertiary", ltr: /[@a-z]/.test(t) }))]);
        return F({ name: "Site footer", dir: "V", gap: "space/8", w: 960, px: "space/8", py: "space/8", fill: "bg-secondary", stroke: "border-secondary", sides: [1, 0, 0, 0] }, [
          p.Layout === "Full" && F({ name: "Columns", dir: "H", gap: "space/8", w: "fill" }, [
            F({ name: "Brand", dir: "V", gap: "space/2", grow: true }, [T("کارگاه کاشی", { style: "Text lg/Semibold", color: "text-primary", name: "Name" }), T("کاشی دست‌ساز از سال ۱۳۷۲؛ ارسال به همهٔ ایران.", { style: "Text sm/Regular", color: "text-tertiary", w: 240 })]),
            col("خرید", ["همهٔ کالاها", "تخفیف‌ها", "پیگیری سفارش"]), col("راهنما", ["شرایط بازگشت", "پرسش‌های رایج", "وبلاگ"]), col("تماس", ["۰۲۱-۹۱۰۰۱۲۳۴", "hello@example.ir"]),
          ]),
          F({ name: "Legal", dir: "H", gap: "space/6", w: "fill" }, [small("© ۱۴۰۵ کارگاه کاشی", "text-tertiary", { grow: true }), small("قوانین"), small("حریم خصوصی")]),
        ]);
      },
      cols: 1,
      docs: "site-footer",
    });
  }));
}
