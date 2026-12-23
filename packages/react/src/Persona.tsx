"use client";

import type { ElementType, ReactNode } from "react";
import { faAvatar } from "@kashi-ui/persian";
import { Avatar, type AvatarProps, type AvatarStatus } from "./Avatar.js";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";

export interface PersonaProps {
  name: string;
  /** خط دوم، مثل سمت یا نام کاربری */
  secondary?: ReactNode;
  /** خط سوم؛ فقط در اندازهٔ lg یا چینش ستونی خوانا است */
  tertiary?: ReactNode;
  src?: string;
  status?: AvatarStatus;
  /** رنگ آواتار بدون تصویر @default "auto" */
  color?: AvatarProps["color"];
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** متن زیر آواتار، وسط‌چین */
  vertical?: boolean;
  /** کل معرفی پیوند می‌شود */
  href?: string;
  linkAs?: ElementType;
  className?: string;
}

/** آواتار کنار نام، سمت و وضعیت؛ برای ردیف جدول، سرصفحهٔ پروفایل و انتخاب شخص. صفحه‌خوان نام را یک بار می‌خواند */
export function Persona({ name, secondary, tertiary, src, status, color = "auto", size = "md", vertical, href, linkAs, className }: PersonaProps) {
  name ??= "";
  const M = useMessages({ avatar: faAvatar });
  const Tag: ElementType = href ? (linkAs ?? "a") : "span";
  return (
    <Tag href={href} className={cx("k-persona", size !== "md" && `k-persona--${size}`, vertical && "k-persona--vertical", className)}>
      {/* نام کنارش نوشته شده؛ آواتار دوباره خوانده نشود */}
      <span aria-hidden="true"><Avatar name={name} src={src} status={status} color={color} size={size === "lg" ? "xl" : size === "sm" ? "sm" : "md"} /></span>
      <span className="k-persona__text">
        <span className="k-persona__name">{name}</span>
        {secondary != null && <span className="k-persona__secondary">{secondary}</span>}
        {tertiary != null && <span className="k-persona__tertiary">{tertiary}</span>}
        {status && <span className="k-sr-only">{M.avatar[status]}</span>}
      </span>
    </Tag>
  );
}
