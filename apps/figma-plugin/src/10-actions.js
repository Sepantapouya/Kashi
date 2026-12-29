// دکمه‌ها و کنترل‌های عملیاتی

// نسخهٔ ۲: دکمه‌ها تخت‌اند (بی‌سایه)؛ حاشیهٔ ثانویه همان حاشیهٔ کنترل‌هاست
const BTN_VARIANTS = {
  Primary: { bg: "bg-brand", hover: "bg-brand-hover", fg: "text-on-brand" },
  Secondary: { bg: "bg-elevated", overlay: true, fg: "text-secondary", hoverFg: "text-primary", border: "border-control" },
  Outline: { overlay: true, fg: "text-brand", border: "border-brand", ghost: true },
  Ghost: { hover: "bg-brand-subtle", fg: "text-brand", ghost: true },
  Tertiary: { overlay: true, fg: "text-secondary", hoverFg: "text-primary", ghost: true },
  Link: { fg: "text-brand", link: true },
  Danger: { bg: "bg-error", hover: "bg-error-hover", fg: "text-on-error", danger: true },
  "Danger secondary": { bg: "bg-error-subtle", overlay: true, fg: "text-error", danger: true },
};
const BTN_FONT = { xs: "Text xs/Semibold", sm: "Text sm/Semibold", md: "Text sm/Semibold", lg: "Text md/Semibold", xl: "Text md/Semibold" };
const BTN_ICON = { xs: 16, sm: 18, md: 20, lg: 20, xl: 20 };

/** دکمهٔ کاشی؛ در بقیهٔ کامپوننت‌ها هم استفاده می‌شود */
function button({ variant = "Secondary", size = "md", state = "Default", label = "ثبت", iconStart, iconEnd, iconOnly, pill, w } = {}) {
  const v = BTN_VARIANTS[variant];
  const disabled = state === "Disabled";
  const hover = state === "Hover";
  const focus = state === "Focus";
  let fg = v.fg;
  const fills = [];
  if (disabled && !v.link) {
    fg = "text-quaternary";
    if (!v.ghost) fills.push("bg-secondary");
  } else {
    if (hover && v.hover) fills.push(v.hover);
    else if (v.bg) fills.push(v.bg);
    if (hover && v.overlay) fills.push("bg-hover");
    if (hover && v.hoverFg) fg = v.hoverFg;
  }
  if (disabled && v.link) fg = "text-quaternary";
  const iconSize = BTN_ICON[size];
  const kids = [];
  if (iconOnly) kids.push(I(iconOnly, iconSize, fg));
  else {
    const s = I(iconStart || "plus", iconSize, fg); s.name = "Icon start"; s.visible = !!iconStart; kids.push(s);
    kids.push(T(label, { style: BTN_FONT[size], color: fg, name: "Label", decoration: v.link && hover ? "UNDERLINE" : undefined }));
    const e = I(iconEnd || "arrow-left", iconSize, fg); e.name = "Icon end"; e.visible = !!iconEnd; kids.push(e);
  }
  let shadow;
  if (!disabled && v.shadow) shadow = focus ? (v.danger ? "Button danger focus" : "Button focus") : "Button";
  else if (focus && !v.shadow) shadow = v.danger ? "Focus ring/error" : "Focus ring/brand";
  else if (disabled && v.shadow) shadow = "Shadow/xs";
  const f = F({
    name: "Button",
    dir: "H",
    gap: size === "xs" ? "space/1" : "space/1.5",
    // دکمهٔ گرد ۴ پیکسل فاصلهٔ بیشتر دارد (k-btn--pill)
    px: v.link ? 0 : iconOnly ? 0 : pill ? numOf(`control/padding/${size}`) + 4 : `control/padding/${size}`,
    h: v.link ? undefined : `control/height/${size}`,
    w: iconOnly ? `control/height/${size}` : w,
    align: "center",
    cross: "center",
    radius: pill ? "radius/full" : "radius/md",
    stroke: v.border ? (disabled ? "border-secondary" : v.border) : undefined,
    shadow,
  }, kids);
  f.fills = fills.map((c) => paint(c));
  // فقط حالت پیش‌فرض با CSS اندازه‌گیری‌شده مقایسه می‌شود
  if (state === "Default" && !w) {
    const cls = ["k-btn", `k-btn--${variant.toLowerCase().replace(" ", "-")}`, size !== "md" && `k-btn--${size}`, iconOnly && "k-btn--icon", pill && "k-btn--pill"].filter(Boolean).sort().join(" ");
    tagCss(f, { css: cls, cssCheck: iconOnly ? ["radius", "bg", "border", "h", "w"] : v.link ? ["bg"] : ["padx", "radius", "gap", "bg", "border", "h"] });
  }
  return f;
}

function buildActions() {
  const root = kitPage("🔘", "Actions", "دکمه‌ها و عملیات", "دکمه با سایهٔ اسکئومورفیک و حلقهٔ فوکوس نرم به سبک Untitled UI. ارتفاع و فاصلهٔ داخلی به مجموعهٔ Kashi · Density وصل است.");

  safe("Button", () => section(root, "Button · دکمه", "هشت گونه، پنج اندازه و چهار حالت. متن، آیکون ابتدا و انتها از پنل ویژگی‌ها قابل تغییر است.", (h) => {
    componentSet(h, "Button", {
      axes: { Variant: Object.keys(BTN_VARIANTS), Size: ["xs", "sm", "md", "lg", "xl"], State: ["Default", "Hover", "Focus", "Disabled"] },
      build: (p) => button({ variant: p.Variant, size: p.Size, state: p.State }),
      text: { Label: ["Label", "ثبت"] },
      bools: { "Icon start": ["Icon start", false], "Icon end": ["Icon end", false] },
      cols: 20,
      gap: 16,
      description: "دکمهٔ کاشی — <Button variant size>. در React: import { Button } from \"@kashi-ui/react\"",
      docs: "button",
    });
  }));

  safe("IconButton", () => section(root, "Icon button · دکمهٔ آیکونی", "دکمهٔ مربعی فقط با آیکون. حتماً در کد aria-label بدهید.", (h) => {
    componentSet(h, "Icon button", {
      axes: { Variant: ["Primary", "Secondary", "Tertiary"], Size: ["sm", "md", "lg"], State: ["Default", "Hover", "Disabled"], Shape: ["Square", "Pill"] },
      build: (p) => button({ variant: p.Variant, size: p.Size, state: p.State, iconOnly: "plus", pill: p.Shape === "Pill" }),
      cols: 18,
      gap: 16,
      docs: "button",
    });
  }));

  safe("ButtonGroup", () => section(root, "Button group · گروه دکمه", "چند دکمهٔ چسبیده برای انتخاب یا عملیات مرتبط.", (h) => {
    componentSet(h, "Button group", {
      axes: { Size: ["sm", "md"] },
      build: (p) => {
        const items = ["روز", "هفته", "ماه", "سال"];
        const f = F({ name: "Button group", dir: "H", gap: 0, radius: "radius/md", stroke: "border-primary", clip: true, shadow: "Shadow/xs", fill: "bg-elevated" },
          items.map((label, i) =>
            F({ name: "Item", dir: "H", h: `control/height/${p.Size}`, px: `control/padding/${p.Size}`, cross: "center", fill: i === 1 ? "bg-active" : undefined, stroke: i < items.length - 1 ? "border-primary" : undefined, sides: [0, 0, 0, 1] }, [
              T(label, { style: "Text sm/Semibold", color: i === 1 ? "text-primary" : "text-secondary" }),
            ]),
          ));
        return f;
      },
      docs: "button-group",
    });
  }));

  safe("Segmented", () => section(root, "Segmented control · کنترل بخش‌بندی", "انتخاب یکی از چند گزینه؛ مثل تب کوچک. «1+2» حالت چندانتخابی است.", (h) => {
    componentSet(h, "Segmented control", {
      axes: { Size: ["sm", "md"], Selected: ["1", "2", "3", "1+2"] },
      build: (p) => {
        const items = ["فهرست", "جدول", "نقشه"];
        // نسخهٔ ۲ k-segmented: ریل پُرزمینه بدون حاشیه، فاصلهٔ ۳، گوشهٔ ۱۲؛ هر بخش ۳۴ (کوچک ۳۰) با گوشهٔ ۸
        return F({ name: "Segmented", dir: "H", gap: 2, p: 3, radius: "radius/md", fill: "bg-muted", css: p.Size === "sm" ? "k-segmented k-segmented--sm" : "k-segmented" },
          items.map((label, i) => {
            const on = p.Selected.split("+").includes(String(i + 1));
            return F({ name: "Segment", dir: "H", gap: "space/1.5", h: p.Size === "sm" ? 30 : 34, px: "space/3", cross: "center", radius: 8, fill: on ? "bg-raised" : undefined, css: on ? undefined : "k-segmented__item", cssCheck: ["padx", "radius", "gap", "bg"] }, [
              T(label, { style: "Text sm/Semibold", color: on ? "text-primary" : "text-tertiary", css: on ? undefined : "k-segmented__item" }),
            ]);
          }));
      },
      docs: "segmented-control",
    });
  }));

  safe("Copy", () => section(root, "Copy button · دکمهٔ کپی", "کپی در کلیپ‌بورد با بازخورد «کپی شد».", (h) => {
    componentSet(h, "Copy button", {
      axes: { State: ["Idle", "Copied"] },
      build: (p) => {
        const f = button({ variant: "Secondary", size: "sm", label: p.State === "Idle" ? "کپی" : "کپی شد", iconStart: p.State === "Idle" ? "copy" : "check" });
        if (p.State === "Copied") for (const n of f.findAll((x) => x.type === "TEXT")) n.fills = [paint("text-success")];
        return f;
      },
      docs: "copy-button",
    });
  }));

  safe("ToggleGroup", () => section(root, "Toggle group · دکمهٔ تغییر وضعیت", "دکمه‌ای که روشن و خاموش می‌شود (aria-pressed)؛ گروه تک یا چندانتخابی، جدا یا چسبیده.", (h) => {
    // k-toggle: ارتفاع ۴۰ (sm ۳۲)، حالت روشن زمینهٔ bg-active
    const tg = (icon, on, { size = 40, outline } = {}) => F({ name: "Toggle", dir: "H", w: size, h: size, align: "center", cross: "center", radius: "radius/md", fill: on ? "bg-active" : undefined, stroke: outline ? "border-primary" : undefined }, [I(icon, size === 40 ? 20 : 16, on ? "text-primary" : "text-tertiary")]);
    componentSet(h, "Toggle group", {
      axes: { Variant: ["Separate", "Attached"], Size: ["md", "sm"] },
      build: (p) => {
        const size = p.Size === "sm" ? 32 : 40;
        const items = [["bold", true], ["italic", false], ["underline", false]];
        return p.Variant === "Attached"
          ? F({ name: "Toggle group", dir: "H", gap: 2, p: 2, radius: "radius/md", stroke: "border-secondary" }, items.map(([ic, on]) => tg(ic, on, { size: size - 4 })))
          : F({ name: "Toggle group", dir: "H", gap: "space/1" }, items.map(([ic, on]) => tg(ic, on, { size })));
      },
      cols: 2,
      docs: "toggle-group",
    });
  }));

  safe("Toolbar", () => section(root, "Toolbar · نوار ابزار و منو", "یک توقف Tab و کلیدهای جهت بین کنترل‌ها؛ نوار منو با میان‌بر و گزینهٔ غیرفعال.", (h) => {
    const sep = () => R({ w: 1, h: 24, fill: "border-secondary", name: "Separator" });
    const tgl = (icon, on) => F({ name: "Toggle", dir: "H", w: 32, h: 32, align: "center", cross: "center", radius: "radius/md", fill: on ? "bg-active" : undefined }, [I(icon, 16, on ? "text-primary" : "text-tertiary")]);
    componentSet(h, "Toolbar", {
      axes: { Type: ["Toolbar", "Menubar"] },
      build: (p) => p.Type === "Toolbar"
        ? F({ name: "Toolbar", dir: "H", gap: "space/1", p: "space/1", cross: "center", radius: "radius/lg", fill: "bg-primary", stroke: "border-secondary" }, [
          button({ variant: "Tertiary", size: "sm", iconOnly: "undo" }), button({ variant: "Tertiary", size: "sm", iconOnly: "redo" }), sep(),
          tgl("bold", true), tgl("italic"), tgl("underline"), sep(),
          tgl("align-right", true), tgl("align-center"), tgl("align-left"), sep(),
          button({ variant: "Primary", size: "sm", label: "انتشار" }),
        ])
        : F({ name: "Menubar", dir: "V", gap: "space/1" }, [
          F({ name: "Bar", dir: "H", gap: 2, p: "space/1", radius: "radius/lg", fill: "bg-primary", stroke: "border-secondary" }, ["فایل", "ویرایش", "نما"].map((l, i) =>
            F({ name: "Trigger", dir: "H", h: 32, px: 12, cross: "center", radius: "radius/md", fill: i === 1 ? "bg-hover" : undefined }, [T(l, { style: "Text sm/Medium", color: "text-primary" })]))),
          listbox([{ label: "برگرداندن", shortcut: "Ctrl+Z" }, { label: "دوباره", shortcut: "Ctrl+Y", disabled: true }, { label: "پیدا کردن", shortcut: "Ctrl+F" }], { w: 224, active: 0, selected: -1 }),
        ]),
      cols: 2,
      docs: "toolbar",
    });
  }));
}
