"use client";

import type { MouseEvent, ReactNode } from "react";
import { Button, type ButtonProps } from "./Button.js";
import { cx } from "./cx.js";
import { DropdownMenu } from "./DropdownMenu.js";
import { useMessages } from "./KashiProvider.js";
import { faSplitButton } from "@kashi-ui/persian";

export interface SplitButtonProps {
  /** متن کار اصلی، مثل «انتشار» */
  children: ReactNode;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  /** MenuItem ها (و SubMenu)، مثل «انتشار زمان‌بندی‌شده» */
  menu: ReactNode;
  /** نام دکمهٔ منو برای صفحه‌خوان @default "گزینه‌های بیشتر" */
  menuLabel?: string;
  /** @default "primary" */
  variant?: Extract<ButtonProps["variant"], "primary" | "secondary" | "outline" | "danger" | "danger-secondary">;
  size?: ButtonProps["size"];
  iconStart?: ReactNode;
  loading?: boolean;
  /** هر دو بخش غیرفعال می‌شوند */
  disabled?: boolean;
  block?: boolean;
  /** جهت باز شدن منو @default "bottom" */
  side?: "bottom" | "top";
  type?: "button" | "submit";
  className?: string;
}

/** کار اصلی با یک کلیک، و حالت‌های دیگر همان کار در منوی کنارش؛ دو دکمهٔ جدا با دو نام برای صفحه‌خوان */
export function SplitButton({ children, onClick, menu, menuLabel, variant = "primary", size = "md", iconStart, loading, disabled, block, side, type, className }: SplitButtonProps) {
  const M = useMessages({ splitButton: faSplitButton });
  return (
    <span className={cx("k-split", block && "k-split--block", className)} role="group">
      <Button variant={variant} size={size} iconStart={iconStart} loading={loading} disabled={disabled} type={type} onClick={onClick}>{children}</Button>
      <DropdownMenu
        align="end"
        side={side}
        label={menuLabel ?? M.splitButton.more}
        trigger={
          <Button variant={variant} size={size} iconOnly disabled={disabled || loading} aria-label={menuLabel ?? M.splitButton.more}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 8 5 5 5-5" /></svg>
          </Button>
        }
      >
        {menu}
      </DropdownMenu>
    </span>
  );
}
