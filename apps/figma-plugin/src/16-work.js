// گفتگو و هوش مصنوعی، کار و همکاری، ویرایشگر، گالری، کد QR و برنامهٔ زمانی؛ هم‌اندازه با CSSهای chat.css، code.css، sortable.css و…

/** حباب پیام (k-msg): کاربر با رنگ برند سمت پایان، دستیار خاکستری سمت شروع؛ گوشهٔ پایین سمت فرستنده تیزتر */
function chatBubble(text, { from = "assistant", time, status, w } = {}) {
  const user = from === "user";
  const bubble = F({ name: "Bubble", dir: "H", px: "space/4", py: 10, radius: "radius/xl", fill: user ? "bg-brand" : "bg-secondary", maxW: 300 }, [
    T(text, { style: "Text sm/Regular", color: user ? "text-on-brand" : "text-primary", w: w || undefined, leading: 1.9 }),
  ]);
  const meta = time || status ? F({ name: "Meta", dir: "H", gap: "space/1.5", px: "space/1", cross: "center" }, [
    time && T(time, { style: "Text xs/Regular", color: "text-quaternary" }),
    status && I(status === "failed" ? "alert-circle" : "check", 16, status === "read" ? "text-brand" : status === "failed" ? "text-error" : "text-tertiary"),
  ]) : null;
  return F({ name: user ? "Message · user" : "Message · assistant", dir: "V", gap: "space/1", cross: user ? "end" : "start", w: "fill" }, [bubble, meta]);
}

/** «در حال نوشتن» با ستارهٔ هشت‌پر (k-typing) */
function typingDots() {
  return F({ name: "Typing", dir: "H", gap: "space/2", px: "space/4", py: "space/2.5", radius: "radius/xl", fill: "bg-secondary", cross: "center" }, [I("persian-star", 18, "text-brand"), T("در حال نوشتن", { style: "Text sm/Medium", color: "text-tertiary" })]);
}

function buildWork() {
  const root = kitPage("🗂️", "Chat & work", "گفتگو و کار گروهی", "رابط گفتگو و دستیار هوش مصنوعی، کانبان و فهرست کشیدنی، ویرایشگر متن، گالری، اعلان‌ها، کد QR و برنامهٔ زمانی شمسی.");

  safe("Chat", () => section(root, "Chat · گفتگو", "حباب پیام کاربر و دستیار، جداکنندهٔ روز، وضعیت پیام و «در حال نوشتن».", (h) => {
    componentSet(h, "Chat", {
      axes: { State: ["Conversation", "Typing", "Failed"] },
      build: (p) => F({ name: "Chat", dir: "V", gap: "space/4", p: "space/4", w: 380, radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary" }, [
        F({ name: "Divider", dir: "H", gap: "space/3", w: "fill", cross: "center" }, [R({ h: 1, w: 120, fill: "border-secondary", grow: true }), T("امروز", { style: "Text xs/Regular", color: "text-tertiary" }), R({ h: 1, w: 120, fill: "border-secondary", grow: true })]),
        chatBubble("کاشی را چطور در Next.js نصب کنم؟", { from: "user", time: "۶ دقیقه پیش", status: p.State === "Failed" ? "failed" : "read" }),
        chatBubble("پکیج React را نصب کنید و فایل CSS را یک بار در ریشهٔ برنامه وارد کنید.", { time: "۵ دقیقه پیش", w: 260 }),
        p.State !== "Failed" && F({ name: "Actions", dir: "H", gap: 2 }, ["copy", "refresh", "thumbs-up", "thumbs-down"].map((n) => F({ name: n, dir: "H", w: 28, h: 28, align: "center", cross: "center", radius: "radius/md" }, [I(n, 16, "text-tertiary")]))),
        p.State === "Typing" && typingDots(),
      ]),
      cols: 3,
      docs: "chat",
    });
  }));

  safe("ChatComposer", () => section(root, "Chat composer · کادر پیام", "Enter برای ارسال، پیوست و دکمهٔ توقف هنگام پاسخ.", (h) => {
    componentSet(h, "Chat composer", {
      axes: { State: ["Empty", "Typed", "Attachment", "Streaming"] },
      build: (p) => {
        const sendOn = p.State === "Typed" || p.State === "Attachment";
        return F({ name: "Composer", dir: "V", gap: "space/2", p: "space/2", w: 420, radius: "radius/2xl", fill: "bg-elevated", stroke: p.State === "Typed" ? "border-brand" : "border-primary", shadow: "Shadow/sm" }, [
          p.State === "Attachment" && F({ name: "File", dir: "H", gap: "space/2", p: "space/1", radius: "radius/lg", fill: "bg-secondary", stroke: "border-secondary", cross: "center" }, [
            F({ name: "Thumb", dir: "H", w: 36, h: 36, align: "center", cross: "center", radius: "radius/md", fill: "bg-tertiary" }, [I("file", 18, "text-tertiary")]),
            F({ name: "Text", dir: "V", gap: 0 }, [T("فاکتور-آبان.pdf", { style: "Text xs/Medium", color: "text-primary" }), T("۲۴۰ کیلوبایت", { style: "Text xs/Regular", color: "text-tertiary" })]),
            I("close", 14, "text-tertiary"),
          ]),
          F({ name: "Input", dir: "H", px: "space/3", py: "space/2", w: "fill", minH: 44 }, [
            T(p.State === "Empty" || p.State === "Attachment" ? "پیامتان را بنویسید…" : "یک نمونه کد برای نصب بده", { style: "Text sm/Regular", color: p.State === "Empty" || p.State === "Attachment" ? "text-quaternary" : "text-primary" }),
          ]),
          F({ name: "Bar", dir: "H", gap: "space/1", w: "fill", cross: "center" }, [
            F({ name: "Attach", dir: "H", w: 36, h: 36, align: "center", cross: "center", radius: "radius/full" }, [I("paperclip", 20, "text-tertiary")]),
            Spacer(),
            F({ name: p.State === "Streaming" ? "Stop" : "Send", dir: "H", w: 36, h: 36, align: "center", cross: "center", radius: "radius/full", fill: p.State === "Streaming" ? "text-primary" : sendOn ? "bg-brand" : "bg-tertiary" }, [
              p.State === "Streaming" ? R({ w: 8, h: 8, radius: 2, fill: "bg-primary", name: "Square" }) : I("arrow-up", 20, sendOn ? "text-on-brand" : "text-quaternary"),
            ]),
          ]),
        ]);
      },
      cols: 2,
      docs: "chat-composer",
    });
  }));

  safe("StreamingText", () => section(root, "Streaming text · متن کلمه‌به‌کلمه", "کلمه‌های تازه نرم ظاهر می‌شوند و نشانگر تا پایان پاسخ چشمک می‌زند.", (h) => {
    componentSet(h, "Streaming text", {
      axes: { State: ["Streaming", "Done"] },
      build: (p) => F({ name: "Streaming text", dir: "H", gap: 2, w: 340, cross: "end", wrap: true }, [
        T(p.State === "Done" ? "کاشی برای فارسی ساخته شده است، نه ترجمه شده." : "کاشی برای فارسی ساخته شده است، نه", { style: "Text sm/Regular", color: "text-primary" }),
        p.State === "Streaming" && R({ w: 7, h: 14, radius: 2, fill: "text-brand", name: "Cursor" }),
      ]),
      docs: "streaming-text",
    });
  }));

  safe("CodeBlock", () => section(root, "Code block · بلوک کد", "همیشه چپ‌به‌راست، با نام زبان، کپی و شمارهٔ خط.", (h) => {
    const line = (n, parts, marked) => F({ name: `Line ${n}`, dir: "H", gap: "space/4", px: "space/4", w: "fill", fill: marked ? "brand/500" : undefined, fillOpacity: marked ? 0.12 : undefined }, [
      LTR({ name: "Code", dir: "H", gap: 0, grow: true }, parts.map(([t, c]) => T(t, { style: "Text xs/Regular", color: c, ltr: true }))),
      T(String(n), { style: "Text xs/Regular", color: "text-quaternary", ltr: true }),
    ]);
    componentSet(h, "Code block", {
      axes: { Copy: ["Default", "Copied"] },
      build: (p) => F({ name: "Code block", dir: "V", gap: 0, w: 420, radius: "radius/lg", fill: "bg-secondary", stroke: "border-secondary", clip: true }, [
        F({ name: "Head", dir: "H", py: "space/1", ps: "space/3", pe: "space/1", w: "fill", cross: "center", sides: [0, 0, 1, 0], stroke: "border-secondary" }, [
          T("App.tsx", { style: "Text xs/Regular", color: "text-tertiary", ltr: true }),
          Spacer(),
          F({ name: "Copy", dir: "H", gap: "space/1", px: "space/2", h: 28, cross: "center", radius: "radius/md" }, [I(p.Copy === "Copied" ? "check" : "copy", 15, p.Copy === "Copied" ? "text-brand" : "text-tertiary"), T(p.Copy === "Copied" ? "کپی شد" : "کپی کد", { style: "Text xs/Regular", color: p.Copy === "Copied" ? "text-brand" : "text-tertiary" })]),
        ]),
        F({ name: "Pre", dir: "V", gap: 0, py: "space/3", w: "fill" }, [
          line(1, [["import", "chart-7"], [" { PersianInput } ", "text-primary"], ["from", "chart-7"], [' "@kashi-ui/react"', "chart-3"]]),
          line(2, [["export function ", "chart-7"], ["Form", "chart-1"], ["() {", "text-primary"]], true),
          line(3, [['  return <PersianInput kind="national-id" />;', "text-primary"]]),
          line(4, [["}", "text-primary"]]),
        ]),
      ]),
      docs: "code-block",
    });
  }));

  safe("Sortable", () => section(root, "Sortable list · فهرست کشیدنی", "از دستگیره بکشید یا با فاصله و کلیدهای جهت جابه‌جا کنید.", (h) => {
    componentSet(h, "Sortable list", {
      axes: { State: ["Default", "Dragging"] },
      build: (p) => F({ name: "Sortable", dir: "V", gap: "space/2", w: 300 }, ["طراحی صفحهٔ ورود", "اتصال درگاه پرداخت", "تست روی گوشی"].map((t, i) => {
        const drag = p.State === "Dragging" && i === 1;
        return F({ name: "Item", dir: "H", gap: "space/2", h: 48, ps: "space/1", pe: "space/3", w: "fill", cross: "center", radius: "radius/lg", fill: "bg-elevated", stroke: drag ? "border-brand" : "border-secondary", shadow: drag ? "Shadow/lg" : undefined }, [
          F({ name: "Handle", dir: "H", w: 28, h: 32, align: "center", cross: "center", radius: "radius/md", fill: drag ? "bg-brand-subtle" : undefined }, [I("drag-handle", 18, drag ? "text-brand" : "text-quaternary")]),
          T(t, { style: "Text sm/Regular", color: "text-primary" }),
        ]);
      })),
      docs: "sortable",
    });
  }));

  safe("Kanban", () => section(root, "Kanban · کانبان", "ستون‌های کار با شمار کارت و سقف؛ کارت‌ها بین ستون‌ها کشیده می‌شوند.", (h) => {
    const card = (t, tag, who, drag) => F({ name: "Card", dir: "H", gap: "space/1", p: "space/3", ps: "space/1", w: "fill", cross: "start", radius: "radius/lg", fill: "bg-elevated", stroke: drag ? "border-brand" : "border-secondary", shadow: drag ? "Shadow/lg" : "Shadow/xs" }, [
      F({ name: "Handle", dir: "H", w: 28, h: 32, align: "center", cross: "center" }, [I("drag-handle", 18, "text-quaternary")]),
      F({ name: "Body", dir: "V", gap: "space/2", grow: true, pt: 4 }, [T(t, { style: "Text sm/Regular", color: "text-primary" }), F({ name: "Meta", dir: "H", w: "fill", align: "between", cross: "center" }, [badge({ label: tag, dot: false, size: "sm" }), avatar({ size: "xs", initials: who })])]),
    ]);
    const col = (title, color, count, cards, limit) => F({ name: "Column", dir: "V", gap: "space/2", p: "space/3", w: 230, radius: "radius/xl", fill: "bg-secondary" }, [
      F({ name: "Head", dir: "H", gap: "space/2", px: "space/1", w: "fill", cross: "center" }, [R({ ellipse: true, w: 8, h: 8, fill: color }), T(title, { style: "Text sm/Semibold", color: "text-primary" }), Spacer(), F({ name: "Count", dir: "H", px: "space/2", h: 24, cross: "center", radius: "radius/full", fill: "bg-tertiary" }, [T(limit ? `${fa(count)}/${fa(limit)}` : fa(count), { style: "Text xs/Regular", color: "text-tertiary" })])]),
      ...cards,
      F({ name: "Add", dir: "H", gap: "space/1.5", px: "space/2", h: 36, cross: "center", radius: "radius/md" }, [I("plus", 16, "text-tertiary"), T("افزودن کارت", { style: "Text sm/Regular", color: "text-tertiary" })]),
    ]);
    componentSet(h, "Kanban", {
      axes: { State: ["Default", "Dragging"] },
      build: (p) => F({ name: "Kanban", dir: "H", gap: "space/3", cross: "start" }, [
        col("برای انجام", "chart-1", 2, [card("طراحی صفحهٔ ورود", "طراحی", "سم"), card("اتصال درگاه پرداخت", "فنی", "رک", p.State === "Dragging")]),
        col("در حال انجام", "chart-4", 1, [card("ترجمهٔ پیام‌های خطا", "محتوا", "ما")], 2),
        col("انجام شد", "chart-3", 1, [card("نصب کاشی", "فنی", "عر")]),
      ]),
      cols: 1,
      docs: "kanban",
    });
  }));

  safe("Gallery", () => section(root, "Gallery · گالری تصاویر", "شبکهٔ تصویرها و نمایش تمام‌صفحه با شمارنده، فلش‌ها و تصویرهای کوچک.", (h) => {
    const tile = (i, w, hgt) => R({ w, h: hgt, radius: "radius/lg", fill: ["firoozeh/700", "lajvard/700", "zafaran/600", "anar/700", "pesteh/700", "shab/700"][i % 6], name: "Image" });
    componentSet(h, "Gallery", {
      axes: { View: ["Grid", "Lightbox"] },
      build: (p) => p.View === "Grid"
        ? F({ name: "Gallery", dir: "H", gap: "space/2", w: 360, wrap: true, rowGap: "space/2" }, [0, 1, 2, 3, 4, 5].map((i) => tile(i, 114, 86)))
        : F({ name: "Lightbox", dir: "V", gap: "space/3", p: "space/4", w: 520, cross: "center", fill: "shab/1000", radius: "radius/lg" }, [
          F({ name: "Bar", dir: "H", w: "fill", cross: "center", gap: "space/1" }, [
            F({ name: "Close", dir: "H", w: 44, h: 44, align: "center", cross: "center", radius: "radius/full", fill: "shab/800" }, [I("close", 20, "shab/100")]),
            F({ name: "Zoom", dir: "H", w: 44, h: 44, align: "center", cross: "center", radius: "radius/full", fill: "shab/800" }, [I("search", 20, "shab/100")]),
            Spacer(),
            T("۲ از ۶", { style: "Text sm/Regular", color: "shab/300" }),
          ]),
          tile(1, 400, 280),
          T("شمسهٔ لاجوردی، از پالت رنگ‌های کاشی", { style: "Text sm/Regular", color: "shab/300" }),
          F({ name: "Thumbs", dir: "H", gap: "space/2" }, [0, 1, 2, 3, 4, 5].map((i) => { const t = tile(i, 48, 48); if (i !== 1) t.opacity = 0.5; return t; })),
        ]),
      cols: 2,
      docs: "gallery",
    });
  }));

  safe("RichText", () => section(root, "Rich text editor · ویرایشگر متن", "نوار ابزار با کیبورد، جهت هر بند، نیم‌فاصله با Shift+Space و شمار کلمه.", (h) => {
    componentSet(h, "Rich text editor", {
      axes: { State: ["Default", "Focus"] },
      build: (p) => field({
        label: "توضیحات محصول", w: 420,
        control: F({ name: "Editor", dir: "V", gap: 0, w: "fill", radius: "radius/lg", fill: "bg-elevated", stroke: p.State === "Focus" ? "border-brand" : "border-primary", shadow: p.State === "Focus" ? "Focus ring/brand" : "Shadow/xs", clip: true }, [
          F({ name: "Toolbar", dir: "H", gap: 2, p: "space/1", w: "fill", fill: "bg-secondary", sides: [0, 0, 1, 0], stroke: "border-secondary" },
            ["bold", "italic", "underline", null, "heading", "quote", "list", null, "link"].map((n, i) => n ? F({ name: n, dir: "H", w: 32, h: 32, align: "center", cross: "center", radius: "radius/md", fill: i === 0 ? "bg-brand-subtle" : undefined }, [I(n, 18, i === 0 ? "text-brand" : "text-tertiary")]) : R({ w: 1, h: 20, fill: "border-secondary", name: "Separator" }))),
          F({ name: "Area", dir: "V", gap: "space/2", px: "space/4", py: "space/3", w: "fill", minH: 110 }, [
            T("این کتاب دربارهٔ طراحی رابط فارسی است.", { style: "Text sm/Regular", color: "text-primary", w: "fill" }),
            T("• نیم‌فاصله با Shift+Space", { style: "Text sm/Regular", color: "text-primary", w: "fill" }),
          ]),
          F({ name: "Foot", dir: "H", gap: "space/1.5", px: "space/4", py: "space/1.5", w: "fill", sides: [1, 0, 0, 0], stroke: "border-secondary" }, [
            T("۱۲ کلمه · ۶۴ نویسه", { style: "Text xs/Regular", color: "text-quaternary" }), Spacer(), T("Shift+Space نیم‌فاصله می‌گذارد", { style: "Text xs/Regular", color: "text-quaternary" }),
          ]),
        ]),
      }),
      docs: "rich-text",
    });
  }));

  safe("Notifications", () => section(root, "Notification center · مرکز اعلان‌ها", "زنگ با شمار خوانده‌نشده و فهرست گروه‌بندی‌شده با زبانه‌ها.", (h) => {
    const item = (title, time, unread, icon) => F({ name: "Notification", dir: "H", gap: "space/3", p: "space/3", w: "fill", cross: "start", radius: "radius/lg", fill: unread ? "brand/500" : undefined, fillOpacity: unread ? 0.06 : undefined }, [
      icon,
      F({ name: "Text", dir: "V", gap: 2, grow: true }, [T(title, { style: "Text sm/Regular", color: unread ? "text-primary" : "text-secondary", w: "fill" }), T(time, { style: "Text xs/Regular", color: "text-quaternary" })]),
      unread && R({ ellipse: true, w: 8, h: 8, fill: "bg-brand", name: "Unread" }),
    ]);
    componentSet(h, "Notification center", {
      axes: { State: ["List", "Empty", "Bell"] },
      build: (p) => {
        if (p.State === "Bell") return F({ name: "Bell", dir: "none", w: 40, h: 40 }, [
          (() => { const b = F({ name: "Button", dir: "H", w: 40, h: 40, align: "center", cross: "center", radius: "radius/md" }, [I("bell", 20, "text-secondary")]); SIZING.set(b, { x: 0, y: 0 }); return b; })(),
          F({ name: "Badge", dir: "H", px: 4, h: 18, minW: 18, align: "center", cross: "center", radius: "radius/full", fill: "bg-error", stroke: "bg-primary", sw: 2, x: 0, y: 2 }, [T("۳", { style: "Text xs/Bold", color: "#ffffff", size: 11, weight: "bold" })]),
        ]);
        return F({ name: "Notifications", dir: "V", gap: 0, w: 360, radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", shadow: "Shadow/lg", clip: true }, [
          F({ name: "Head", dir: "H", gap: "space/2", pt: "space/3", pb: "space/2", px: "space/4", w: "fill", cross: "center" }, [T("اعلان‌ها", { style: "Text md/Semibold", color: "text-primary" }), Spacer(), T("خواندن همه", { style: "Text xs/Medium", color: "text-brand" })]),
          F({ name: "Tabs", dir: "H", gap: "space/1", px: "space/4", pb: "space/2", w: "fill", sides: [0, 0, 1, 0], stroke: "border-secondary" }, [
            F({ name: "All", dir: "H", px: "space/3", h: 32, cross: "center", radius: "radius/full", fill: "bg-tertiary" }, [T("همه", { style: "Text sm/Medium", color: "text-primary" })]),
            F({ name: "Unread", dir: "H", gap: "space/1.5", px: "space/3", h: 32, cross: "center" }, [T("خوانده‌نشده", { style: "Text sm/Medium", color: "text-tertiary" }), p.State === "List" && F({ name: "Count", dir: "H", px: 5, h: 20, cross: "center", radius: "radius/full", fill: "bg-error" }, [T("۲", { style: "Text xs/Regular", color: "#ffffff" })])]),
          ]),
          p.State === "Empty"
            ? F({ name: "Empty", dir: "V", gap: "space/2", py: "space/8", w: "fill", cross: "center" }, [F({ name: "Icon", dir: "H", w: 48, h: 48, align: "center", cross: "center", radius: "radius/full", fill: "bg-tertiary" }, [I("bell", 24, "text-tertiary")]), T("اعلانی ندارید.", { style: "Text sm/Regular", color: "text-tertiary" })])
            : F({ name: "List", dir: "V", gap: 0, px: "space/2", pb: "space/2", w: "fill" }, [
              T("امروز", { style: "Text xs/Medium", color: "text-tertiary", name: "Group" }),
              item("سارا محمدی روی طرح شما نظر گذاشت", "۴ دقیقه پیش", true, avatar({ size: "sm", initials: "سم", tone: "Brand" })),
              item("سفارش #۱۲۸۴ ارسال شد", "۱ ساعت پیش", true, featuredIcon("package", "Brand", 36)),
              item("پرداخت با موفقیت انجام شد", "دیروز", false, featuredIcon("check", "Success", 36)),
            ]),
        ]);
      },
      cols: 3,
      docs: "notifications",
    });
  }));

  safe("QRCode", () => section(root, "QR code · کد QR", "همیشه تیره روی روشن تا همهٔ دوربین‌ها بخوانند؛ با لوگو سطح H.", (h) => {
    componentSet(h, "QR code", {
      axes: { Logo: ["None", "Logo"] },
      build: (p) => {
        const m = TOKENS.qrSample;
        const n = m.length, s = 4, q = 4, size = (n + q * 2) * s;
        let d = "";
        const hole = p.Logo === "Logo" ? Math.ceil(n * 0.22) | 1 : 0;
        const h0 = (n - hole) / 2;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          if (!m[y][x]) continue;
          if (hole && x >= h0 - 0.5 && x < h0 + hole - 0.5 && y >= h0 - 0.5 && y < h0 + hole - 0.5) continue;
          d += `M${(x + q) * s} ${(y + q) * s}h${s}v${s}h-${s}z`;
        }
        const svg = figma.createNodeFromSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="8" fill="#ffffff"/><path d="${d}" fill="#0d0e11"/></svg>`);
        svg.name = "QR";
        if (!hole) return svg;
        const logo = F({ name: "Logo", dir: "H", w: hole * s, h: hole * s, align: "center", cross: "center", radius: 8, fill: "#ffffff" }, [I("star", hole * s * 0.7, "text-brand")]);
        return F({ name: "QR code", dir: "none", w: size, h: size }, [
          (() => { SIZING.set(svg, { x: 0, y: 0 }); return svg; })(),
          (() => { SIZING.set(logo, { x: (size - hole * s) / 2, y: (size - hole * s) / 2 }); return logo; })(),
        ]);
      },
      cols: 2,
      docs: "qr-code",
    });
  }));

  safe("Scheduler", () => section(root, "Scheduler · برنامهٔ زمانی", "هفته از شنبه، رویدادهای هم‌پوشان کنار هم، خط «اکنون» و تعطیلی جمعه.", (h) => {
    const days = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
    const ev = (title, time, color, top, len, col = 0, cols = 1) => ({ title, time, color, top, len, col, cols });
    const events = { 0: [ev("جلسهٔ تیم", "۰۹:۰۰ تا ۱۰:۳۰", "chart-1", 1, 1.5)], 1: [ev("مشاوره", "۱۱:۰۰", "chart-3", 3, 1, 0, 2), ev("بازبینی", "۱۱:۳۰", "chart-7", 3.5, 1.5, 1, 2)], 2: [ev("ناهار", "۱۳:۰۰", "chart-4", 5, 1)], 3: [ev("دمو", "۱۵:۰۰", "chart-5", 7, 1.5)] };
    const HOUR = 44, COL = 70, HOURS = 9;
    componentSet(h, "Scheduler", {
      axes: { View: ["Week"] },
      build: () => F({ name: "Scheduler", dir: "V", gap: "space/3", w: 56 + COL * 7 + 2 }, [
        F({ name: "Bar", dir: "H", gap: "space/2", w: "fill", cross: "center" }, [
          I("chevron-right", 18, "text-secondary"), button({ label: "امروز", size: "sm" }), I("chevron-left", 18, "text-secondary"),
          T("آبان ۱۴۰۵", { style: "Text md/Semibold", color: "text-primary" }), Spacer(),
          F({ name: "Views", dir: "H", gap: 2, p: 3, radius: "radius/md", fill: "bg-muted" }, [F({ name: "Week", dir: "H", px: "space/3", h: 30, cross: "center", radius: "radius/sm", fill: "bg-elevated" }, [T("هفته", { style: "Text sm/Medium", color: "text-primary" })]), F({ name: "Day", dir: "H", px: "space/3", h: 30, cross: "center" }, [T("روز", { style: "Text sm/Medium", color: "text-tertiary" })])]),
        ]),
        F({ name: "Grid", dir: "H", gap: 0, radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", clip: true, cross: "start" }, [
          F({ name: "Times", dir: "V", gap: 0, w: 56, pt: 52 }, Array.from({ length: HOURS }, (_, i) => F({ name: "Hour", dir: "H", w: 56, h: HOUR, pe: 8, align: "end" }, [T(i ? fa(`${String(8 + i).padStart(2, "0")}:۰۰`) : "", { style: "Text xs/Regular", color: "text-quaternary", size: 11 })]))),
          ...days.map((d, i) => F({ name: `Day ${d}`, dir: "V", gap: 0, w: COL, sides: [0, 0, 0, 1], stroke: "border-secondary", fill: i === 0 ? "brand/500" : undefined, fillOpacity: i === 0 ? 0.04 : undefined }, [
            F({ name: "Head", dir: "V", gap: 2, h: 52, w: "fill", cross: "center", align: "center", sides: [0, 0, 1, 0], stroke: "border-secondary" }, [
              T(d, { style: "Text xs/Regular", color: i === 6 ? "text-error" : "text-tertiary" }),
              F({ name: "Date", dir: "H", w: 28, h: 28, align: "center", cross: "center", radius: "radius/full", fill: i === 0 ? "bg-brand" : undefined }, [T(fa(16 + i), { style: "Text sm/Semibold", color: i === 0 ? "text-on-brand" : i === 6 ? "text-error" : "text-primary" })]),
            ]),
            F({ name: "Body", dir: "none", w: COL, h: HOUR * HOURS }, [
              ...Array.from({ length: HOURS }, (_, k) => R({ w: COL, h: 1, fill: "border-secondary", name: "Line", x: 0, y: k * HOUR })),
              ...(events[i] || []).map((e) => F({ name: "Event", dir: "V", gap: 1, px: 6, py: 4, w: (COL - 6) / e.cols - 2, h: e.len * HOUR - 2, radius: "radius/md", fill: e.color, fillOpacity: 0.18, sides: [0, 3, 0, 0], stroke: e.color, x: 3 + e.col * ((COL - 6) / e.cols), y: e.top * HOUR + 1 }, [
                T(e.title, { style: "Text xs/Semibold", color: "text-primary", size: 11, weight: "semibold", maxLines: 1, w: "fill" }),
                T(e.time, { style: "Text xs/Regular", color: "text-secondary", size: 10 }),
              ])),
              i === 0 && R({ w: COL, h: 2, fill: "text-error", name: "Now", x: 0, y: 2.3 * HOUR }),
            ].filter(Boolean)),
          ])),
        ]),
      ]),
      cols: 1,
      docs: "scheduler",
    });
  }));

  safe("Gantt", () => section(root, "Gantt · نمودار گانت", "ماه و روز شمسی، جمعه و تعطیلات هاشورخورده، خط امروز، پیشرفت، وابستگی و نقطهٔ عطف.", (h) => {
    const DAY = 26, ROW = 40, LABEL = 132, N = 16;
    const tasks = [["پژوهش کاربر", 0, 4, 100, "chart-1"], ["طراحی رابط", 4, 6, 60, "chart-2"], ["پیاده‌سازی", 9, 6, 10, "chart-3"], ["انتشار", 15, 1, 0, "chart-5"]];
    componentSet(h, "Gantt", {
      axes: { State: ["Default"] },
      build: () => F({ name: "Gantt", dir: "V", gap: 0, w: LABEL + DAY * N, radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", clip: true }, [
        F({ name: "Head", dir: "H", gap: 0, w: "fill", sides: [0, 0, 1, 0], stroke: "border-secondary" }, [
          F({ name: "Corner", dir: "H", w: LABEL, h: 52, px: "space/4", cross: "end", pb: 8, sides: [0, 1, 0, 0], stroke: "border-secondary" }, [T("کار", { style: "Text sm/Medium", color: "text-tertiary" })]),
          F({ name: "Time", dir: "V", gap: 0, w: DAY * N }, [
            F({ name: "Months", dir: "H", w: "fill", h: 24, px: 8, cross: "center" }, [T("آذر ۱۴۰۵", { style: "Text sm/Semibold", color: "text-primary" })]),
            F({ name: "Days", dir: "H", gap: 0, w: "fill", h: 28 }, Array.from({ length: N }, (_, i) => F({ name: "Day", dir: "H", w: DAY, h: 28, align: "center", cross: "center", radius: i === 8 ? "radius/full" : undefined, fill: i === 8 ? "bg-brand" : undefined }, [T(fa(i + 1), { style: "Text xs/Regular", color: i === 8 ? "text-on-brand" : (i + 2) % 7 === 0 ? "text-error" : "text-tertiary", size: 11 })]))),
          ]),
        ]),
        ...tasks.map(([name, s, len, p, c]) => F({ name: "Row", dir: "H", gap: 0, w: "fill", sides: [0, 0, 1, 0], stroke: "border-secondary" }, [
          F({ name: "Name", dir: "H", gap: 8, w: LABEL, h: ROW, px: "space/4", cross: "center", sides: [0, 1, 0, 0], stroke: "border-secondary" }, [R({ ellipse: true, w: 8, h: 8, fill: c, name: "Dot" }), T(name, { style: "Text sm/Medium", color: "text-primary", w: "fill", maxLines: 1 })]),
          F({ name: "Track", dir: "none", w: DAY * N, h: ROW }, [
            ...Array.from({ length: N }, (_, i) => (i + 2) % 7 === 0 && R({ w: DAY, h: ROW, fill: "text-error", opacity: 0.05, name: "Off", x: i * DAY, y: 0 })).filter(Boolean),
            len === 1
              ? R({ w: 14, h: 14, radius: 3, fill: c, name: "Milestone", x: s * DAY + 6, y: ROW / 2 - 7 })
              : F({ name: "Bar", dir: "none", w: len * DAY - 4, h: ROW - 16, radius: "radius/sm", fill: c, fillOpacity: 0.22, stroke: c, strokeOpacity: 0.45, clip: true, x: s * DAY + 2, y: 8 }, [
                R({ w: Math.max(0, ((len * DAY - 4) * p) / 100), h: ROW - 16, fill: c, name: "Progress", x: 0, y: 0 }),
                T(name, { style: "Text xs/Semibold", color: p >= 100 ? "text-on-brand" : "text-primary", size: 11, name: "Label", x: 8, y: 5 }),
              ]),
          ]),
        ])),
      ]),
      cols: 1,
      docs: "gantt",
    });
  }));

  safe("VirtualList", () => section(root, "Virtual list & infinite scroll · فهرست مجازی و بارگذاری پیوسته", "فقط موردهای دیده‌شده ساخته می‌شوند؛ اسکلت هنگام بارگذاری، خطا با «تلاش دوباره» و پیام پایان.", (h) => {
    const item = (t, sub) => F({ name: "Item", dir: "H", gap: "space/3", w: "fill", px: "space/4", py: 10, sides: [0, 0, 1, 0], stroke: "border-secondary", cross: "center" }, [
      R({ ellipse: true, w: 32, h: 32, fill: "bg-muted", name: "Avatar" }),
      F({ name: "Text", dir: "V", gap: 2, w: "fill" }, [T(t, { style: "Text sm/Medium", color: "text-primary" }), T(sub, { style: "Text xs/Regular", color: "text-tertiary" })]),
    ]);
    componentSet(h, "Virtual list", {
      axes: { State: ["Default"] },
      build: () => F({ name: "Virtual list", dir: "V", gap: 0, w: 320, h: 260, radius: "radius/lg", fill: "bg-elevated", stroke: "border-secondary", clip: true }, [
        item("سارا ۱", "تهران"), item("علی ۲", "شیراز"), item("مریم ۳", "تبریز"), item("رضا ۴", "اصفهان"), item("زهرا ۵", "مشهد"),
      ]),
      docs: "virtual-list",
    });
    componentSet(h, "Infinite scroll", {
      axes: { State: ["Loading", "Error", "End", "Button"] },
      build: (p) => F({ name: "Infinite scroll", dir: "V", gap: "space/3", w: 320 }, [
        ...["خبر ۱", "خبر ۲"].map((t) => F({ name: "Card", dir: "H", w: "fill", px: "space/4", py: "space/3", radius: "radius/lg", fill: "bg-elevated", stroke: "border-secondary" }, [T(t, { style: "Text sm/Medium", color: "text-primary" })])),
        p.State === "Loading" && F({ name: "Loader", dir: "V", gap: "space/3", w: "fill" }, [1, 0.7, 0.4].map((o) => R({ w: 320, h: 48, radius: 10, fill: "bg-muted", opacity: o, name: "Skeleton" }))),
        p.State === "Error" && F({ name: "Error", dir: "H", gap: "space/3", w: "fill", p: "space/4", radius: "radius/lg", fill: "bg-error-subtle", align: "center", cross: "center" }, [T("موارد بیشتر بارگذاری نشد.", { style: "Text sm/Regular", color: "text-error" }), button({ label: "تلاش دوباره", size: "sm" })]),
        p.State === "End" && F({ name: "End", dir: "H", gap: "space/3", w: "fill", cross: "center" }, [R({ h: 1, w: 60, fill: "border-secondary", grow: true }), T("همهٔ موارد نمایش داده شد.", { style: "Text sm/Regular", color: "text-tertiary" }), R({ h: 1, w: 60, fill: "border-secondary", grow: true })]),
        p.State === "Button" && F({ name: "More", dir: "H", w: "fill", align: "center" }, [button({ label: "نمایش موارد بیشتر" })]),
      ].filter(Boolean)),
      cols: 4,
      docs: "infinite-scroll",
    });
  }));

  safe("EventCalendar", () => section(root, "Event calendar · تقویم رویدادها", "نمای ماه و هفتهٔ شمسی با رویدادهای رنگی، امروز و تعطیلی‌ها؛ جدا از برنامهٔ زمانی.", (h) => {
    const TONE = { brand: ["bg-brand-subtle", "text-brand"], success: ["bg-success-subtle", "text-success"], info: ["bg-info-subtle", "text-info"], error: ["bg-error-subtle", "text-error"] };
    const ev = (title, tone = "brand", w = "fill") => F({ name: "Event", dir: "H", h: 22, px: 6, w, cross: "center", radius: "radius/sm", fill: TONE[tone][0], stroke: TONE[tone][1], sides: [0, 3, 0, 0] }, [T(title, { style: "Text xs/Medium", color: "text-primary" })]);
    componentSet(h, "Event calendar", {
      axes: { View: ["Month", "Week"] },
      build: (p) => {
        const head = F({ name: "Header", dir: "H", gap: "space/2", w: "fill", cross: "center" }, [
          T(p.View === "Month" ? "آذر ۱۴۰۵" : "۲۱ تا ۲۷ آذر ۱۴۰۵", { style: "Text lg/Semibold", color: "text-primary", grow: true, w: "fill" }),
          button({ variant: "Tertiary", size: "sm", iconOnly: "chevron-right" }), button({ size: "sm", label: "امروز" }), button({ variant: "Tertiary", size: "sm", iconOnly: "chevron-left" }),
        ]);
        const wd = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
        if (p.View === "Month") {
          const day = (n, { today, holiday, outside, events = [] } = {}) => F({ name: "Day", dir: "V", gap: 2, w: 96, h: 80, p: 4, fill: outside ? "bg-secondary" : undefined, stroke: "border-secondary", sides: [0, 1, 1, 0] }, [
            F({ name: "Date", dir: "H", w: 24, h: 24, align: "center", cross: "center", radius: "radius/full", fill: today ? "bg-brand" : undefined }, [T(n, { style: "Text xs/Semibold", color: today ? "text-on-brand" : holiday ? "text-error" : outside ? "text-quaternary" : "text-secondary" })]),
            ...events,
          ]);
          const nums = ["۲۱", "۲۲", "۲۳", "۲۴", "۲۵", "۲۶", "۲۷"];
          return F({ name: "Event calendar", dir: "V", gap: "space/3", w: 672 }, [head,
            F({ name: "Grid", dir: "V", gap: 0, radius: "radius/lg", stroke: "border-secondary", clip: true }, [
              F({ name: "Weekdays", dir: "H", gap: 0, fill: "bg-secondary" }, wd.map((d, i) => F({ name: "Weekday", dir: "H", w: 96, h: 32, align: "center", cross: "center" }, [T(d, { style: "Text xs/Semibold", color: i === 6 ? "text-error" : "text-tertiary" })]))),
              F({ name: "Week", dir: "H", gap: 0 }, nums.map((n, i) => day(n, { today: i === 3, holiday: i === 6, events: i === 1 ? [ev("مهلت گزارش", "error")] : i === 3 ? [ev("۱۰:۰۰ جلسهٔ تیم")] : i === 4 ? [ev("۱۴:۰۰ دمو", "success")] : i === 6 ? [ev("سفر کاری", "info")] : [] }))),
              F({ name: "Week", dir: "H", gap: 0 }, ["۲۸", "۲۹", "۳۰", "۱", "۲", "۳", "۴"].map((n, i) => day(n, { outside: i > 2, holiday: i === 6, events: i < 2 ? [ev("سفر کاری", "info")] : [] }))),
            ]),
          ]);
        }
        const hours = ["۰۹:۰۰", "۱۰:۰۰", "۱۱:۰۰", "۱۲:۰۰"];
        return F({ name: "Event calendar", dir: "V", gap: "space/3", w: 672 }, [head,
          F({ name: "Week", dir: "H", gap: 0, radius: "radius/lg", stroke: "border-secondary", clip: true }, [
            F({ name: "Hours", dir: "V", gap: 0, w: 56 }, [F({ name: "Corner", dir: "H", h: 48, w: "fill" }, []), ...hours.map((t) => F({ name: "Hour", dir: "H", h: 48, w: "fill", px: 4 }, [T(t, { style: "Text xs/Regular", color: "text-tertiary", ltr: true })]))]),
            ...wd.map((d, i) => F({ name: "Day", dir: "V", gap: 0, w: 88, stroke: "border-secondary", sides: [0, 1, 0, 0] }, [
              F({ name: "Head", dir: "V", h: 48, w: "fill", align: "center", cross: "center", fill: "bg-secondary" }, [T(d, { style: "Text xs/Semibold", color: i === 3 ? "text-brand" : "text-tertiary" }), T(["۲۱", "۲۲", "۲۳", "۲۴", "۲۵", "۲۶", "۲۷"][i], { style: "Text sm/Semibold", color: i === 3 ? "text-brand" : "text-secondary" })]),
              ...hours.map((_, k) => F({ name: "Slot", dir: "V", h: 48, w: "fill", p: 2, stroke: "border-secondary", sides: [1, 0, 0, 0] }, i === 3 && k === 1 ? [ev("جلسهٔ تیم")] : i === 4 && k === 3 ? [ev("دمو", "success")] : [])),
            ])),
          ]),
        ]);
      },
      cols: 1,
      docs: "event-calendar",
    });
  }));

  safe("DiffViewer", () => section(root, "Diff viewer · نمایش تفاوت", "تفاوت خط‌به‌خط دو متن، یکپارچه یا کنار هم؛ «افزوده» و «حذف‌شده» برای صفحه‌خوان.", (h) => {
    const line = (no, sign, text, kind, w = "fill") => F({ name: "Line", dir: "H", gap: "space/2", h: 26, px: "space/2", w, cross: "center", fill: kind === "add" ? "bg-success-subtle" : kind === "del" ? "bg-error-subtle" : undefined, ltr: true }, [
      T(no, { style: "Text xs/Regular", color: "text-quaternary", w: 24, ltr: true }),
      T(sign, { style: "Text sm/Semibold", color: kind === "add" ? "text-success" : "text-error", w: 12, ltr: true }),
      T(text, { style: "Text xs/Regular", color: "text-primary", ltr: true }),
    ]);
    componentSet(h, "Diff viewer", {
      axes: { Layout: ["Unified", "Split"] },
      build: (p) => F({ name: "Diff viewer", dir: "V", gap: 0, w: p.Layout === "Split" ? 720 : 480, radius: "radius/lg", stroke: "border-secondary", clip: true }, [
        F({ name: "Header", dir: "H", gap: "space/2", px: "space/3", h: 40, w: "fill", cross: "center", fill: "bg-secondary", stroke: "border-secondary", sides: [0, 0, 1, 0] }, [
          T("settings.json", { style: "Text sm/Semibold", color: "text-primary", grow: true, w: "fill", ltr: true }),
          T("+۲", { style: "Text xs/Semibold", color: "text-success", ltr: true }), T("−۱", { style: "Text xs/Semibold", color: "text-error", ltr: true }),
        ]),
        ...(p.Layout === "Unified"
          ? [line("1", "−", "\"version\": \"1.4.0\",", "del"), line("1", "+", "\"version\": \"1.5.0\",", "add"), line("2", "", "\"currency\": \"IRR\",", "same"), line("3", "+", "\"retry\": 2,", "add")]
          : [[["1", "−", "\"version\": \"1.4.0\",", "del"], ["1", "+", "\"version\": \"1.5.0\",", "add"]], [["2", "", "\"currency\": \"IRR\",", "same"], ["2", "", "\"currency\": \"IRR\",", "same"]], [["", "", "", "same"], ["3", "+", "\"retry\": 2,", "add"]]].map(([a, b]) => F({ name: "Row", dir: "H", gap: 0, w: "fill" }, [line(...a, 360), line(...b, 360)]))),
      ]),
      cols: 1,
      docs: "diff-viewer",
    });
  }));

  safe("JsonViewer", () => section(root, "JSON viewer · نمایش JSON", "درخت باز و بسته‌شونده برای پاسخ API؛ رنگ هر نوع مقدار و پیمایش کامل صفحه‌کلید.", (h) => {
    const row = (depth, twisty, parts, active) => F({ name: "Row", dir: "H", gap: 4, h: 26, ps: 8 + depth * 16, pe: 8, w: "fill", cross: "center", radius: "radius/sm", fill: active ? "bg-hover" : undefined, ltr: true }, [
      F({ name: "Twisty", dir: "H", w: 16, h: 16, align: "center", cross: "center" }, [twisty ? I(twisty === "open" ? "chevron-down" : "chevron-right", 14, "text-tertiary") : null]),
      ...parts.map(([t, c]) => T(t, { style: "Text xs/Regular", color: c, ltr: true })),
    ]);
    componentSet(h, "JSON viewer", {
      axes: { State: ["Expanded", "Invalid"] },
      build: (p) => F({ name: "JSON viewer", dir: "V", gap: 0, w: 400, radius: "radius/lg", stroke: "border-secondary", clip: true }, [
        F({ name: "Toolbar", dir: "H", gap: "space/2", px: "space/3", h: 40, w: "fill", cross: "center", fill: "bg-secondary", stroke: "border-secondary", sides: [0, 0, 1, 0] }, [
          T("GET /api/orders/12", { style: "Text sm/Semibold", color: "text-primary", grow: true, w: "fill", ltr: true }),
          p.State === "Expanded" && button({ variant: "Tertiary", size: "sm", label: "باز کردن همه" }),
        ].filter(Boolean)),
        p.State === "Expanded"
          ? F({ name: "Tree", dir: "V", gap: 0, p: "space/2", w: "fill" }, [
            row(0, "open", [["{", "text-tertiary"]]),
            row(1, null, [["\"status\":", "text-brand"], ["\"paid\"", "text-success"]], true),
            row(1, null, [["\"total\":", "text-brand"], ["12500000", "text-info"]]),
            row(1, "open", [["\"customer\":", "text-brand"], ["{", "text-tertiary"]]),
            row(2, null, [["\"name\":", "text-brand"], ["\"عطیه عبائیان\"", "text-success"]]),
            row(2, null, [["\"vip\":", "text-brand"], ["true", "text-warning"]]),
            row(1, "closed", [["\"items\":", "text-brand"], ["[۲ مورد]", "text-tertiary"]]),
            row(1, null, [["\"coupon\":", "text-brand"], ["null", "text-quaternary"]]),
          ])
          : F({ name: "Error", dir: "H", gap: "space/2", p: "space/3", w: "fill", fill: "bg-error-subtle", cross: "center" }, [I("alert-circle", 18, "text-error"), T("JSON نامعتبر است: خط ۱، ستون ۳", { style: "Text sm/Regular", color: "text-error" })]),
      ]),
      cols: 2,
      docs: "json-viewer",
    });
  }));
}
