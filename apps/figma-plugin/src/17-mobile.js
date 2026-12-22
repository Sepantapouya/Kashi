// اجزای اپ موبایل و کنترل‌های تازه: نوار پیمایش، فهرست، دکمهٔ شناور، دکمهٔ دوبخشی، چرخ انتخاب، سنجه، حلقه‌ها، شخص، برچسب با توضیح و پیوند

function buildMobile() {
  const root = kitPage("📱", "Mobile", "گوشی", "نوار پیمایش پایین، فهرست با کشیدن، دکمهٔ شناور، چرخ تاریخ و سنجه‌ها؛ برای اپ‌های گوشی و صفحه‌های باریک.");

  safe("NavigationBar", () => section(root, "Navigation bar · نوار پیمایش پایین", "سه تا پنج مقصد اصلی اپ؛ شمارنده تا ۹۹+، و سه حالت متن.", (h) => {
    const items = [["home", "خانه"], ["messages", "پیام‌ها", "۱۲"], ["calendar", "تقویم", ""], ["user", "پروفایل"]];
    componentSet(h, "Navigation bar", {
      axes: { Active: ["1", "2", "3", "4"], Labels: ["Always", "Selected", "Never"] },
      build: (p) => F({ name: "Navigation bar", dir: "H", gap: 0, w: 375, fill: "bg-elevated", stroke: "border-secondary", sides: [1, 0, 0, 0], css: "k-navigation", cssCheck: ["bg"] }, items.map(([icon, label, count], i) => {
        const on = String(i + 1) === p.Active, c = on ? "text-brand" : "text-tertiary";
        const text = p.Labels === "Always" || (p.Labels === "Selected" && on);
        return F({ name: "Destination", dir: "V", gap: "space/1", h: 64, py: "space/1.5", px: "space/1", w: "fill", align: "center", cross: "center", css: "k-navigation__item", cssCheck: ["padx", "gap"] }, [
          F({ name: "Icon", dir: "H", w: 56, h: 30, align: "center", cross: "center", radius: "radius/full", fill: on ? "bg-brand-subtle" : undefined, css: "k-navigation__icon", cssCheck: ["radius", "h", "w"] }, [
            I(icon, 22, c),
            count && F({ name: "Badge", dir: "H", minW: 18, h: 18, px: "space/1", align: "center", cross: "center", radius: "radius/full", fill: "bg-error", absolute: true, x: 32, y: -2 }, [T(count, { style: "Text xs/Semibold", size: 11, leading: 1, weight: "semibold", color: "text-on-error" })]),
            count === "" && R({ ellipse: true, w: 8, h: 8, fill: "bg-error", name: "Dot", absolute: true, x: 36, y: 2 }),
          ]),
          text && T(label, { style: on ? "Tight xs/Semibold" : "Tight xs/Medium", color: c, name: "Label" }),
        ]);
      })),
      colAxis: "Labels",
      docs: "navigation-bar",
    });
  }));

  safe("List", () => section(root, "List · فهرست", "ردیف یک تا سه‌خطی با آیکون، متن و کنترل انتها؛ کشیدن ردیف دکمه‌های پشتش را نشان می‌دهد و «⋯» همان کار را بدون کشیدن می‌کند.", (h) => {
    const row = ({ title = "پشتیبانی", desc, lead, trail, state, chevron, divided, more, w = "fill" } = {}) => {
      const on = state === "Selected", off = state === "Disabled";
      return F({ name: "List item", dir: "H", gap: "space/3", px: "space/4", py: "space/2.5", w, minH: 48, cross: "center", fill: on ? "bg-brand-subtle" : state === "Hover" ? "bg-hover" : undefined, stroke: divided ? "border-secondary" : undefined, sides: [0, 0, 1, 0] }, [
        lead,
        F({ name: "Text", dir: "V", gap: "space/0.5", grow: true, css: "k-list__text", cssCheck: ["gap"] }, [
          T(title, { style: "Text md/Medium", leading: 1.5, color: off ? "text-quaternary" : on ? "text-brand" : "text-primary", name: "Title", w: "fill" }),
          desc && T(desc, { style: "Text sm/Regular", leading: 1.6, color: off ? "text-quaternary" : "text-tertiary", name: "Description", w: "fill" }),
        ]),
        trail && T(trail, { style: "Text sm/Regular", color: "text-tertiary", name: "Trailing" }),
        chevron && I("chevron-left", 18, "text-quaternary"),
        more && F({ name: "More", dir: "H", w: 32, h: 32, align: "center", cross: "center", radius: "radius/md" }, [I("more", 18, "text-tertiary")]),
      ]);
    };
    componentSet(h, "List item", {
      axes: { State: ["Default", "Hover", "Selected", "Disabled"], Lines: ["1", "2"] },
      build: (p) => row({ state: p.State, desc: p.Lines === "2" && "سفارش شما رسید", lead: I("message-circle", 22, p.State === "Disabled" ? "text-quaternary" : p.State === "Selected" ? "text-brand" : "text-tertiary"), trail: "۲", chevron: true, w: 360 }),
      text: { Title: ["Title", "پشتیبانی"] },
      docs: "list",
    });
    componentSet(h, "List", {
      axes: { Variant: ["Plain", "Card"], Swipe: ["Closed", "Open"] },
      build: (p) => {
        const card = p.Variant === "Card";
        const first = row({ title: "عطیه عبائیان", desc: "فایل را فرستادم", lead: avatar({ size: "md", tone: "Brand", initials: "عع" }), more: true, divided: true });
        const act = (label, icon, bg, fg) => F({ name: "Action", dir: "V", gap: "space/0.5", w: 72, h: "fill", align: "center", cross: "center", fill: bg }, [I(icon, 20, fg), T(label, { style: "Tight xs/Semibold", color: fg })]);
        return F({ name: "List", dir: "V", gap: 0, w: 360, clip: true, radius: card ? "radius/lg" : undefined, fill: card ? "bg-elevated" : undefined, stroke: card ? "border-secondary" : undefined, css: card ? "k-list k-list--card" : undefined, cssCheck: ["radius", "bg", "border"] }, [
          p.Swipe === "Open"
            ? F({ name: "Swiped row", dir: "H", gap: 0, w: "fill", stroke: "border-secondary", sides: [0, 0, 1, 0] }, [
              F({ name: "Row", dir: "H", w: "fill", gap: "space/3", px: "space/4", py: "space/2.5", cross: "center" }, [F({ name: "Text", dir: "V", gap: "space/0.5", grow: true }, [T("عطیه عبائیان", { style: "Text md/Medium", leading: 1.5, color: "text-primary", maxLines: 1, w: "fill" }), T("فایل را فرستادم", { style: "Text sm/Regular", leading: 1.6, color: "text-tertiary", maxLines: 1, w: "fill" })]), F({ name: "More", dir: "H", w: 32, h: 32, align: "center", cross: "center", radius: "radius/md" }, [I("more", 18, "text-tertiary")])]),
              act("بایگانی", "archive", "bg-tertiary", "text-primary"), act("حذف", "trash", "bg-error", "text-on-error"),
            ])
            : first,
          row({ title: "پشتیبانی", desc: "سفارش رسید", lead: avatar({ size: "md", type: "Icon" }), trail: "۲", more: true, divided: true }),
          row({ title: "تیم طراحی", desc: "جلسه ساعت ۱۰", lead: avatar({ size: "md", initials: "تط" }), more: true }),
        ]);
      },
      cols: 2,
      docs: "list",
    });
  }));

  const fab = ({ size = "md", variant = "Primary", state = "Default", icon = "plus", label } = {}) => {
    const px = { sm: 40, md: 56, lg: 72 }[size];
    const [bg, fg] = { Primary: ["bg-brand", "text-on-brand"], Secondary: ["bg-brand-subtle", "text-brand"], Surface: ["bg-elevated", "text-primary"] }[variant];
    const off = state === "Disabled";
    const f = F({ name: "FAB", dir: "H", gap: "space/2", h: px, w: label ? undefined : px, px: label ? "space/5" : undefined, align: "center", cross: "center", radius: { sm: "radius/md", md: "radius/lg", lg: "radius/2xl" }[size], fill: off ? "bg-secondary" : "bg-elevated", stroke: variant === "Surface" && !off ? "border-primary" : undefined, shadow: off ? undefined : state === "Focus" ? "Focus ring/brand" : state === "Hover" ? "Shadow/xl" : "Shadow/lg" }, [
      I(icon, { sm: 20, md: 24, lg: 30 }[size], off ? "text-quaternary" : fg),
      label && T(label, { style: { sm: "Text sm/Semibold", md: "Text md/Semibold", lg: "Text lg/Semibold" }[size], color: off ? "text-quaternary" : fg, name: "Label" }),
    ]);
    if (!off) f.fills = [...(variant === "Primary" ? [paint(state === "Hover" ? "bg-brand-hover" : bg)] : [paint("bg-elevated"), ...(variant === "Secondary" ? [paint(bg)] : []), ...(state === "Hover" ? [variant === "Secondary" ? paint("bg-brand", 0.1) : paint("bg-hover")] : [])])];
    if (state === "Default" && variant === "Primary" && !label) tagCss(f, { css: size === "md" ? "k-fab" : `k-fab k-fab--${size}`, cssCheck: ["radius", "bg", "h"] });
    return f;
  };
  safe("Fab", () => section(root, "FAB · دکمهٔ شناور", "مهم‌ترین کار صفحه؛ با متن یا بدون متن، و با منوی دو تا شش کار.", (h) => {
    componentSet(h, "FAB", {
      axes: { Variant: ["Primary", "Secondary", "Surface"], Size: ["sm", "md", "lg"], State: ["Default", "Hover", "Focus", "Disabled"] },
      build: (p) => fab({ size: p.Size, variant: p.Variant, state: p.State }),
      docs: "fab",
    });
    componentSet(h, "FAB extended", {
      axes: { Variant: ["Primary", "Secondary", "Surface"], Size: ["sm", "md", "lg"] },
      build: (p) => fab({ size: p.Size, variant: p.Variant, label: "سفارش تازه" }),
      text: { Label: ["Label", "سفارش تازه"] },
      docs: "fab",
    });
    componentSet(h, "FAB menu", {
      axes: { Open: ["No", "Yes"] },
      build: (p) => F({ name: "FAB menu", dir: "V", gap: "space/2", cross: "end" }, [
        ...(p.Open === "Yes" ? [["image", "عکس"], ["file", "فایل"], ["user", "مخاطب"]].map(([icon, label]) =>
          F({ name: "Action", dir: "H", gap: "space/2", h: "control/height/xl", ps: "space/4", pe: "space/5", cross: "center", radius: "radius/full", fill: "bg-elevated", stroke: "border-primary", shadow: "Shadow/md" }, [I(icon, 18, "text-brand"), T(label, { style: "Text sm/Medium", color: "text-primary" })])) : []),
        fab({ icon: p.Open === "Yes" ? "close" : "plus" }),
      ]),
      docs: "fab",
    });
  }));

  safe("SplitButton", () => section(root, "Split button · دکمهٔ دوبخشی", "کار اصلی با یک کلیک و حالت‌های دیگرش در منوی کناری؛ زیرمنو هم دارد.", (h) => {
    const split = (variant, size) => {
      const a = button({ variant, size, label: "انتشار" }), b = button({ variant, size, iconOnly: "chevron-down" });
      a.name = "Action"; b.name = "Menu";
      // دو بخش به هم چسبیده: در راست‌به‌چپ کار اصلی سمت راست است
      const flat = (n, sides) => { for (const k of sides) { try { n.setBoundVariable(k, null); } catch (e) { /* */ } n[k] = 0; } };
      flat(a, ["topLeftRadius", "bottomLeftRadius"]);
      flat(b, ["topRightRadius", "bottomRightRadius"]);
      for (const n of [a, b]) n.setPluginData("css", "");
      const solid = variant === "Primary" || variant === "Danger";
      return F({ name: "Split button", dir: "H", gap: solid ? 1 : 0 }, [a, b]);
    };
    componentSet(h, "Split button", {
      axes: { Variant: ["Primary", "Secondary", "Danger"], Size: ["sm", "md", "lg"] },
      build: (p) => split(p.Variant, p.Size),
      text: { Label: ["Label", "انتشار"] },
      docs: "split-button",
    });
    componentSet(h, "Split button open", {
      build: () => F({ name: "Split button open", dir: "V", gap: "space/1.5", cross: "start" }, [
        split("Primary", "md"),
        F({ name: "Menus", dir: "H", gap: "space/1", cross: "start" }, [
          menuPanel([{ label: "زمان‌بندی انتشار", icon: "clock" }, { label: "اشتراک", icon: "share", sub: true, active: true }, "-", { label: "حذف پیش‌نویس", icon: "trash", danger: true }], { w: 220 }),
          menuPanel([{ label: "ایمیل" }, { label: "لینک" }], { w: 160 }),
        ]),
      ]),
      docs: "split-button",
    });
  }));

  safe("WheelPicker", () => section(root, "Wheel picker · چرخ انتخاب", "ستون‌هایی که با انگشت می‌چرخند؛ تاریخ شمسی و ساعت در گوشی.", (h) => {
    const months = ["آبان", "آذر", "دی", "بهمن", "اسفند"];
    const col = (list, visible) => {
      const mid = (list.length - 1) / 2, half = (visible - 1) / 2;
      return F({ name: "Wheel", dir: "V", gap: 0, w: 72, cross: "center" }, list.slice(mid - half, mid + half + 1).map((t, i) => {
        const away = Math.abs(i - half);
        return F({ name: "Option", dir: "H", h: 40, px: "space/2", align: "center", cross: "center", opacity: [1, 0.85, 0.35][away] }, [T(t, { style: away ? "Text lg/Regular" : "Text lg/Semibold", color: away ? "text-tertiary" : "text-primary" })]);
      }));
    };
    componentSet(h, "Wheel picker", {
      axes: { Type: ["Date", "Time"], Visible: ["3", "5"] },
      build: (p) => {
        const n = Number(p.Visible);
        // ساعت همیشه چپ‌به‌راست است؛ اولین فرزند در کیت سمت راست می‌نشیند
        const cols = p.Type === "Date"
          ? [col(["۲۹", "۳۰", "۱", "۲", "۳"], n), col(months, n), col(["۱۴۰۳", "۱۴۰۴", "۱۴۰۵", "۱۴۰۶", "۱۴۰۷"], n)]
          : [col(["۲۸", "۲۹", "۳۰", "۳۱", "۳۲"], n), T(":", { style: "Text md/Semibold", color: "text-primary", w: 8, align: "center" }), col(["۰۷", "۰۸", "۰۹", "۱۰", "۱۱"], n)];
        const inner = F({ name: "Wheels", x: 0, y: 0, dir: "H", w: p.Type === "Date" ? 240 : 176, h: 40 * n, gap: "space/1", px: "space/2", cross: "center" }, cols);
        const w = p.Type === "Date" ? 240 : 176; // ستون‌های ۷۲ با فاصلهٔ ۴ و حاشیهٔ ۸
        return F({ name: "Wheel picker", dir: "none", w, h: 40 * n }, [
          R({ w, h: 40, radius: "radius/md", fill: "bg-tertiary", name: "Band", x: 0, y: 40 * (n - 1) / 2 }),
          inner,
        ]);
      },
      cols: 2,
      docs: "wheel-picker",
    });
  }));

  const RAD = Math.PI / 180;
  safe("Gauge", () => section(root, "Gauge · گیج عقربه‌ای", "یک عدد روی کمان، مثل امتیاز اعتباری یا مصرف پردازنده؛ وضعیت با آیکون و متن هم گفته می‌شود.", (h) => {
    componentSet(h, "Gauge", {
      axes: { Shape: ["Arc", "Half"], Size: ["sm", "md", "lg"], Status: ["None", "Warning", "Critical"] },
      build: (p) => {
        const w = { sm: 112, md: 176, lg: 240 }[p.Size], u = w / 100, half = p.Shape === "Half";
        const v = { None: 0.64, Warning: 0.76, Critical: 0.92 }[p.Status];
        const c = { None: "bg-brand", Warning: "text-warning", Critical: "text-error" }[p.Status];
        // کمان وب: مرکز ۵۰٬۵۰، شعاع ۴۴ و ضخامت ۹؛ در راست‌به‌چپ از راست پر می‌شود
        const d = 97 * u, off = 1.5 * u, inner = 39.5 / 48.5;
        const [from, to] = half ? [180, 360] : [135, 405];
        const ring = (a, b, fill, name) => R({ ellipse: true, w: d, h: d, fill, arc: { startingAngle: a * RAD, endingAngle: b * RAD, innerRadius: inner }, name, x: off, y: off });
        const H = Math.round(w * (half ? 0.55 : 0.86));
        const num = F({ name: "Center", dir: "V", gap: 0, w, h: H, align: half ? "end" : "center", cross: "center", x: 0, y: 0 }, [
          T({ None: "۶۴", Warning: "۷۶", Critical: "۹۲" }[p.Status], { style: { sm: "Text xl/Bold", md: "Display 3xl/Bold", lg: "Display 4xl/Bold" }[p.Size], leading: 1.35, color: "text-primary", name: "Value" }),
          T("درصد", { style: "Text xs/Regular", color: "text-tertiary", name: "Unit" }),
        ]);
        const status = { Warning: "هشدار", Critical: "بحرانی" }[p.Status];
        return F({ name: "Gauge", dir: "V", gap: "space/1", w, cross: "center" }, [
          F({ name: "Dial", dir: "none", w, h: H }, [ring(from, to, "bg-tertiary", "Track"), ring(to - (to - from) * v, to, c, "Fill"), num]),
          T("مصرف پردازنده", { style: "Text sm/Medium", color: "text-secondary", name: "Label" }),
          status && F({ name: "Status", dir: "H", gap: "space/1", cross: "center" }, [I("warning", 14, c), T(status, { style: "Text xs/Regular", color: c })]),
        ]);
      },
      text: { Label: ["Label", "مصرف پردازنده"] },
      docs: "gauge",
    });
  }));

  safe("ActivityRings", () => section(root, "Activity rings · حلقه‌های فعالیت", "پیشرفت دو تا چهار هدف هم‌زمان؛ عددها در راهنما به‌صورت متن هم هستند.", (h) => {
    const goals = [["قدم", "۶٬۲۰۰ از ۸٬۰۰۰", 0.775], ["خواب", "۷ از ۸", 0.875], ["آب", "۳ از ۸", 0.375], ["ورزش", "۲۰ از ۳۰", 0.667]];
    componentSet(h, "Activity rings", {
      axes: { Rings: ["2", "3", "4"], Legend: ["Side", "Bottom", "Hidden"] },
      build: (p) => {
        const n = Number(p.Rings), size = 160, u = size / 100, bw = n > 3 ? 8 : 10;
        const chart = F({ name: "Chart", dir: "none", w: size, h: size }, goals.slice(0, n).flatMap(([, , v], i) => {
          const r = 50 - i * (bw + 2), d = r * 2 * u, at = (50 - r) * u, inner = (r - bw) / r;
          const ring = (end, name, opacity) => R({ ellipse: true, w: d, h: d, fill: `chart-${i + 1}`, fillOpacity: opacity, arc: { startingAngle: -90 * RAD, endingAngle: (-90 + 360 * end) * RAD, innerRadius: inner }, name, x: at, y: at });
          return [ring(1, "Track", 0.18), ring(v, "Fill")];
        }));
        if (p.Legend === "Hidden") return chart;
        const side = p.Legend === "Side";
        return F({ name: "Activity rings", dir: side ? "H" : "V", gap: side ? "space/5" : "space/4", cross: "center" }, [
          chart,
          F({ name: "Legend", dir: side ? "V" : "H", gap: "space/3" }, goals.slice(0, n).map(([label, value], i) =>
            F({ name: "Item", dir: "H", gap: "space/2", cross: "start" }, [
              F({ name: "Dot", dir: "H", h: 25, cross: "center" }, [R({ ellipse: true, w: 10, h: 10, fill: `chart-${i + 1}` })]),
              F({ name: "Text", dir: "V", gap: 0 }, [T(label, { style: "Text sm/Medium", color: "text-secondary" }), T(value, { style: "Text sm/Semibold", color: "text-primary" })]),
            ]))),
        ]);
      },
      colAxis: "Legend",
      docs: "activity-rings",
    });
  }));

  safe("Persona", () => section(root, "Persona · معرفی شخص", "آواتار کنار نام، سمت و وضعیت؛ افقی یا ستونی.", (h) => {
    componentSet(h, "Persona", {
      axes: { Size: ["sm", "md", "lg"], Layout: ["Horizontal", "Vertical"] },
      build: (p) => {
        const v = p.Layout === "Vertical", lg = p.Size === "lg", sm = p.Size === "sm";
        return F({ name: "Persona", dir: v ? "V" : "H", gap: sm ? "space/2" : lg ? "space/4" : "space/3", cross: "center", css: v || !(!sm && !lg) ? undefined : "k-persona", cssCheck: ["gap"] }, [
          avatar({ size: sm ? "sm" : lg ? "xl" : "md", tone: "Brand", initials: "عع", status: "Online" }),
          F({ name: "Text", dir: "V", gap: 0, cross: v ? "center" : "start" }, [
            T("عطیه عبائیان", { style: sm ? "Text sm/Semibold" : lg ? "Text xl/Bold" : "Text md/Semibold", leading: 1.5, color: "text-primary", name: "Name" }),
            T("مدیر محصول", { style: sm ? "Text xs/Regular" : "Text sm/Regular", leading: 1.6, color: "text-secondary", name: "Secondary" }),
          ]),
        ]);
      },
      text: { Name: ["Name", "عطیه عبائیان"], Secondary: ["Secondary", "مدیر محصول"] },
      colAxis: "Layout",
      docs: "persona",
    });
  }));

  safe("InfoLabel", () => section(root, "Info label · برچسب با توضیح", "برچسب فیلد با دکمهٔ «i»؛ توضیح با کلیک باز می‌شود، پس در گوشی هم خوانده می‌شود.", (h) => {
    componentSet(h, "Info label", {
      axes: { State: ["Default", "Hover", "Open"] },
      build: (p) => F({ name: "Info label", dir: "V", gap: "space/2", cross: "start" }, [
        F({ name: "Row", dir: "H", gap: "space/1", cross: "center", css: "k-info-label", cssCheck: ["gap"] }, [
          T("نرخ سود", { style: "Tight sm/Medium", color: "text-secondary", name: "Label" }),
          F({ name: "Button", dir: "H", w: 24, h: 24, align: "center", cross: "center", radius: "radius/full", fill: p.State === "Default" ? undefined : "bg-hover" }, [I("info", 16, p.State === "Default" ? "text-tertiary" : "text-primary")]),
        ]),
        p.State === "Open" && F({ name: "Popover", dir: "V", p: "space/4", w: 260, radius: "radius/xl", fill: "bg-elevated", stroke: "border-secondary", shadow: "Popover" }, [T("سالانه و روی ماندهٔ وام حساب می‌شود.", { style: "Text sm/Regular", color: "text-tertiary", w: 228 })]),
      ]),
      text: { Label: ["Label", "نرخ سود"] },
      docs: "info-label",
    });
  }));

  safe("Link", () => section(root, "Link · پیوند", "داخل متن همیشه زیرخط دارد؛ تنها، تا hover بی‌زیرخط است.", (h) => {
    componentSet(h, "Link", {
      axes: { Variant: ["Inline", "Subtle", "Standalone"], State: ["Default", "Hover", "Disabled"], External: ["No", "Yes"] },
      build: (p) => {
        const off = p.State === "Disabled", hover = p.State === "Hover", alone = p.Variant === "Standalone";
        const c = off ? "text-quaternary" : p.Variant === "Subtle" && !hover ? "text-primary" : "text-brand";
        return F({ name: "Link", dir: "H", gap: "space/1", minH: alone ? 24 : undefined, cross: "center" }, [
          T("شرایط استفاده", { style: p.Variant === "Subtle" ? "Text md/Regular" : "Text md/Medium", color: c, name: "Label", decoration: !off && (!alone || hover) ? "UNDERLINE" : undefined }),
          p.External === "Yes" && I("external-link", 15, c),
        ]);
      },
      text: { Label: ["Label", "شرایط استفاده"] },
      docs: "link",
    });
  }));
}
