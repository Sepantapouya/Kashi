"use client";

import type { ReactNode } from "react";
import { faInfoLabel } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";
import { Popover, type PopoverProps } from "./Popover.js";

export interface InfoLabelProps {
  /** متن برچسب */
  children: ReactNode;
  /** توضیح داخل پنجره؛ می‌تواند پیوند داشته باشد (برخلاف Tooltip) */
  info: ReactNode;
  /** id فیلدی که این برچسب مال آن است؛ بدون آن متن ساده است */
  htmlFor?: string;
  required?: boolean;
  /** @default "bottom-start" */
  placement?: PopoverProps["placement"];
  /** نام دکمه برای صفحه‌خوان @default "توضیح {متن برچسب}" */
  infoLabel?: string;
  className?: string;
}

/** برچسب با دکمهٔ «i»؛ توضیح با کلیک باز می‌شود، پس در گوشی و با کیبورد هم خوانده می‌شود */
export function InfoLabel({ children, info, htmlFor, required, placement, infoLabel, className }: InfoLabelProps) {
  const M = useMessages({ infoLabel: faInfoLabel });
  const name = infoLabel ?? (typeof children === "string" ? M.infoLabel.about(children) : M.infoLabel.more);
  const Tag = htmlFor ? "label" : "span";
  return (
    <span className={cx("k-info-label", className)}>
      <Tag className="k-label" htmlFor={htmlFor}>
        {children}
        {required && <span className="k-label__required" aria-hidden="true">*</span>}
      </Tag>
      <Popover
        placement={placement}
        aria-label={name}
        trigger={
          <button type="button" className="k-info-label__button" aria-label={name}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5" /><path d="M10 13.5V9.5M10 6.5h.01" /></svg>
          </button>
        }
      >
        {info}
      </Popover>
    </span>
  );
}
