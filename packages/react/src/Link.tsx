"use client";

import { forwardRef, type AnchorHTMLAttributes, type ElementType, type MouseEvent } from "react";
import { faLink } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** «inline» داخل متن، «subtle» هم‌رنگ متن، «standalone» تنها و بدون زیرخط تا hover @default "inline" */
  variant?: "inline" | "subtle" | "standalone";
  /** پیش‌فرض هم‌اندازهٔ متن اطراف */
  size?: "sm" | "lg";
  /** در صفحهٔ تازه باز می‌شود؛ آیکون می‌گیرد و صفحه‌خوان هم خبر می‌دهد */
  external?: boolean;
  /** پیوند غیرفعال؛ href برداشته می‌شود */
  disabled?: boolean;
  /** کامپوننت پیوند مسیریاب، مثل Link در Next.js @default "a" */
  as?: ElementType;
}

/** پیوند با سبک کاشی؛ داخل متن همیشه زیرخط دارد تا تشخیصش فقط به رنگ نباشد (WCAG 1.4.1) */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ variant = "inline", size, external, disabled, as, href, target, rel, className, children, ...rest }, ref) {
  const M = useMessages({ link: faLink });
  const Tag: ElementType = disabled ? "a" : (as ?? "a");
  return (
    <Tag
      ref={ref}
      href={disabled ? undefined : href}
      role={disabled ? "link" : undefined}
      aria-disabled={disabled || undefined}
      target={target ?? (external ? "_blank" : undefined)}
      rel={rel ?? (external ? "noopener noreferrer" : undefined)}
      className={cx("k-link", variant !== "inline" && `k-link--${variant}`, size && `k-link--${size}`, className)}
      {...rest}
      onClick={disabled ? (e: MouseEvent) => e.preventDefault() : rest.onClick}
    >
      {children}
      {external && (
        <>
          <svg data-k-mirror="" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 4h5v5M16 4l-7.5 7.5M8 5H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-3" /></svg>
          <span className="k-sr-only"> ({M.link.newTab})</span>
        </>
      )}
    </Tag>
  );
});
