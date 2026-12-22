"use client";

import { arr } from "./utils.js";
import { useState, type ElementType, type ReactNode } from "react";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { faNavigationBar } from "@kashi-ui/persian";

export interface NavigationBarItem {
  /** شناسهٔ مقصد */
  value: string;
  /** یک کلمهٔ کوتاه، مثل «خانه» */
  label: string;
  icon: ReactNode;
  /** آیکون حالت فعال، مثل نسخهٔ توپر همان آیکون */
  activeIcon?: ReactNode;
  /** نشانی؛ بدون آن، مقصد دکمه است و فقط onChange صدا زده می‌شود */
  href?: string;
  /** شمارندهٔ روی آیکون؛ true فقط نقطه. بالای ۹۹، «۹۹+» */
  badge?: number | boolean;
  disabled?: boolean;
}

export interface NavigationBarProps {
  /** سه تا پنج مقصد */
  items: NavigationBarItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** «selected» فقط متن مقصد فعال، «never» بدون متن (صفحه‌خوان همچنان می‌خواند) @default "always" */
  labels?: "always" | "selected" | "never";
  /** چسبیده به پایین صفحه، با فاصلهٔ امن آیفون @default false */
  fixed?: boolean;
  /** از پهنای ۴۸rem به بالا پنهان شود؛ در دسکتاپ Navbar یا SideNav بگذارید */
  mobileOnly?: boolean;
  /** کامپوننت پیوند مسیریاب، مثل Link در Next.js @default "a" */
  linkAs?: ElementType;
  /** نام نوار برای صفحه‌خوان @default "پیمایش اصلی" */
  "aria-label"?: string;
  className?: string;
}

/**
 * نوار پیمایش پایین برای گوشی: سه تا پنج مقصد اصلی اپ، همیشه در دسترس شست.
 * مقصد فعال aria-current="page" دارد؛ با href پیوند واقعی است و بدون آن دکمه.
 */
export function NavigationBar({ items: itemsProp, value, defaultValue, onChange, labels = "always", fixed, mobileOnly, linkAs, "aria-label": ariaLabel, className }: NavigationBarProps) {
  const items = arr(itemsProp);
  const M = useMessages({ navigationBar: faNavigationBar });
  const { n } = useKashiLocale();
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value);
  const active = value !== undefined ? value : inner;
  const pick = (it: NavigationBarItem) => {
    if (it.disabled) return;
    if (value === undefined) setInner(it.value);
    onChange?.(it.value);
  };
  return (
    <nav
      aria-label={ariaLabel ?? M.navigationBar.label}
      className={cx("k-navigation", fixed && "k-navigation--fixed", mobileOnly && "k-navigation--mobile", labels === "selected" && "k-navigation--labels-selected", labels === "never" && "k-navigation--labels-none", className)}
    >
      <ul className="k-navigation__list">
        {items.map((it) => {
          const on = it.value === active;
          const count = typeof it.badge === "number" && it.badge > 0 ? it.badge : 0;
          const body = (
            <>
              <span className="k-navigation__icon" aria-hidden="true">
                {on && it.activeIcon ? it.activeIcon : it.icon}
                {count > 0 && <span className="k-navigation__badge">{count > 99 ? `${n(99)}+` : n(count)}</span>}
                {it.badge === true && <span className="k-navigation__badge k-navigation__badge--dot" />}
              </span>
              <span className="k-navigation__label">{it.label}</span>
              {(count > 0 || it.badge === true) && <span className="k-sr-only">{count ? M.navigationBar.badge(n(count)) : M.navigationBar.dot}</span>}
            </>
          );
          const A = linkAs ?? "a";
          return (
            <li key={it.value}>
              {it.href && !it.disabled ? (
                <A href={it.href} className="k-navigation__item" aria-current={on ? "page" : undefined} onClick={() => pick(it)}>{body}</A>
              ) : (
                <button type="button" className="k-navigation__item" aria-current={on ? "page" : undefined} aria-disabled={it.disabled || undefined} onClick={() => pick(it)}>{body}</button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
