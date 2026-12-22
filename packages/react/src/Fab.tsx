"use client";

import { forwardRef, type ButtonHTMLAttributes, type ElementType, type ReactNode } from "react";
import { cx } from "./cx.js";
import { DropdownMenu } from "./DropdownMenu.js";

export interface FabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "children"> {
  icon: ReactNode;
  /** کار دکمه، مثل «سفارش تازه»؛ همیشه برای صفحه‌خوان، و با extended روی دکمه */
  label: string;
  /** متن کنار آیکون دیده شود */
  extended?: boolean;
  /** @default "primary" */
  variant?: "primary" | "secondary" | "surface";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** ثابت در گوشهٔ پایین صفحه: «end» (در RTL چپ) یا «start»؛ بالای NavigationBar می‌نشیند */
  fixed?: "start" | "end";
  href?: string;
  as?: ElementType;
}

/** دکمهٔ شناور برای مهم‌ترین کار صفحه در گوشی؛ در هر صفحه فقط یکی */
export const Fab = forwardRef<HTMLElement, FabProps>(function Fab({ icon, label, extended, variant = "primary", size = "md", fixed, href, as, className, ...rest }, ref) {
  const Tag: ElementType = as ?? (href ? "a" : "button");
  return (
    <Tag
      ref={ref}
      type={Tag === "button" ? "button" : undefined}
      href={href}
      aria-label={extended ? undefined : label}
      className={cx("k-fab", variant !== "primary" && `k-fab--${variant}`, size !== "md" && `k-fab--${size}`, extended && "k-fab--extended", fixed && "k-fab--fixed", fixed === "start" && "k-fab--start", className)}
      {...rest}
    >
      {icon}
      {extended && <span className="k-fab__label">{label}</span>}
    </Tag>
  );
});

export interface FabMenuProps extends Omit<FabProps, "href" | "as" | "onClick"> {
  /** دو تا شش MenuItem با icon */
  children: ReactNode;
  /** با باز شدن، آیکون «+» می‌چرخد و «×» می‌شود @default true */
  rotateIcon?: boolean;
}

/** دکمهٔ شناوری که چند کار مرتبط را بالای خودش باز می‌کند؛ همان الگوی منو: ↑↓، حرف اول و Esc */
export function FabMenu({ children, rotateIcon = true, fixed, label, ...fab }: FabMenuProps) {
  return (
    <DropdownMenu
      side="top"
      align={fixed === "start" ? "start" : "end"}
      label={label}
      className="k-fab-menu"
      trigger={<Fab label={label} fixed={fixed} data-rotate={rotateIcon ? "" : undefined} {...fab} />}
    >
      {children}
    </DropdownMenu>
  );
}
