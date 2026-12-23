// جستجوی سایت با CommandPalette خود کاشی (Ctrl+K / ⌘K)
import { useState } from "react";
import { CommandPalette, type CommandItem } from "@kashi-ui/react";
import { Icon } from "./LiteIcon";
import { nav } from "../data/nav";

const slug = (href: string) => {
  const s = href.split("/").filter(Boolean).pop() ?? "";
  return [s, ...(ALIASES[s] ?? [])];
};

// نام‌های رایج همان کامپوننت در کتابخانه‌های دیگر؛ «modal» و «snackbar» پیش‌تر هیچ نتیجه‌ای نداشتند
const ALIASES: Record<string, string[]> = {
  dialog: ["modal", "popup", "مودال", "پاپ‌آپ"],
  toast: ["snackbar", "اسنک‌بار"],
  drawer: ["sheet", "offcanvas", "side panel"],
  "bottom-sheet": ["action sheet", "drawer"],
  "dropdown-menu": ["menu", "منو"],
  select: ["dropdown", "دراپ‌داون"],
  combobox: ["autocomplete", "typeahead"],
  chips: ["tag", "filter"],
  "tag-input": ["token", "chip input"],
  switch: ["toggle"],
  accordion: ["collapse", "disclosure", "expander"],
  skeleton: ["placeholder", "shimmer"],
  progress: ["spinner", "loader", "loading"],
  table: ["data grid", "datagrid"],
  "file-upload": ["dropzone", "uploader"],
  divider: ["separator", "hr"],
  fab: ["floating action button"],
  "navigation-bar": ["bottom nav", "tab bar"],
  navbar: ["header", "app bar"],
  "side-nav": ["sidebar", "سایدبار"],
  stepper: ["wizard", "steps"],
  carousel: ["slider", "slideshow"],
  "segmented-control": ["button toggle"],
  popover: ["popup"],
  "color-picker": ["colour"],
  otp: ["pin", "کد تأیید"],
  date: ["datepicker", "calendar", "jalali", "shamsi"],
  "description-list": ["key value", "properties"],
  "empty-state": ["no data"],
  "transfer-list": ["dual list"],
};

const items: CommandItem[] = nav.flatMap((g) =>
  g.items.map((i) => ({ id: i.href, label: i.title, group: g.title, href: i.href, keywords: slug(i.href) })),
);

export default function SiteSearch() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="search-btn" aria-label="جستجو در مستندات" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Icon name="search" />
        <span className="search-btn__text">جستجو در مستندات…</span>
        <kbd className="search-btn__kbd" aria-hidden="true">⌘K</kbd>
      </button>
      <CommandPalette open={open} onOpenChange={setOpen} items={items} placeholder="جستجوی کامپوننت یا راهنما…" />
    </>
  );
}
