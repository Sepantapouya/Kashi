"use client";

import { createContext, useContext, useId, useRef, useState, type DetailsHTMLAttributes, type HTMLAttributes, type MouseEvent, type ReactNode, type SyntheticEvent } from "react";
import { cx } from "./cx.js";

interface AccState {
  name?: string;
  /** بخش‌های باز در حالت کنترل‌شده یا کنترل‌نشده با value؛ undefined یعنی هر بخش خودش تصمیم می‌گیرد */
  open?: string[];
  toggle?: (value: string, open: boolean) => void;
}
const AccCtx = createContext<AccState>({});

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** «single»: باز شدن هر بخش بقیه را می‌بندد (با name مشترک روی details) @default "multiple" */
  type?: "single" | "multiple";
  /** بدون حاشیه و پس‌زمینه */
  flush?: boolean;
  /** «soft» هر بخش یک کارت نرم، «outlined» همه در یک قاب با خط جداکننده @default "soft" */
  variant?: "soft" | "outlined";
  /** نشانهٔ باز و بسته: فلش یا به‌علاوه و منها @default "chevron" */
  indicator?: "chevron" | "plus";
  /** فشرده‌تر برای پنل‌های کناری و فیلترها @default "md" */
  size?: "sm" | "md";
  /** بخش‌های باز (value هر AccordionItem)؛ حالت کنترل‌شده، همراه با onValueChange */
  value?: string[];
  /** بخش‌های باز اولیه در حالت کنترل‌نشده */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

/** آکاردئون روی <details> بومی: بدون JavaScript، با کیبورد و صفحه‌خوان کامل */
export function Accordion({
  type = "multiple", flush, variant = "soft", indicator = "chevron", size = "md", value, defaultValue, onValueChange, className, children, ...rest
}: AccordionProps) {
  const id = useId();
  const [inner, setInner] = useState<string[] | undefined>(defaultValue);
  const open = value ?? inner;
  const tracked = value !== undefined || defaultValue !== undefined || onValueChange !== undefined;
  // رویدادهای toggle پشت سر هم می‌رسند (در single، باز شدن یکی و بسته شدن قبلی)؛ آخرین مقدار در ref نگه داشته می‌شود
  const latest = useRef(open ?? []);
  latest.current = open ?? [];
  const toggle = (v: string, isOpen: boolean) => {
    const current = latest.current;
    if (current.includes(v) === isOpen) return;
    const next = isOpen ? (type === "single" ? [v] : [...current, v]) : current.filter((x) => x !== v);
    latest.current = next;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  return (
    <AccCtx.Provider value={{ name: type === "single" ? `k-acc-${id}` : undefined, open: tracked ? (open ?? []) : undefined, toggle: tracked ? toggle : undefined }}>
      <div className={cx("k-accordion", flush && "k-accordion--flush", variant === "outlined" && "k-accordion--outlined", indicator === "plus" && "k-accordion--plus", size === "sm" && "k-accordion--sm", className)} {...rest}>{children}</div>
    </AccCtx.Provider>
  );
}

export interface AccordionItemProps extends Omit<DetailsHTMLAttributes<HTMLDetailsElement>, "title"> {
  title: ReactNode;
  /** شناسهٔ بخش برای value و onValueChange آکاردئون؛ پیش‌فرض: یک شناسهٔ خودکار */
  value?: string;
  defaultOpen?: boolean;
  /** باز و بسته نمی‌شود، از ترتیب Tab خارج است و aria-disabled می‌گیرد */
  disabled?: boolean;
  /** آیکون ابتدای سرتیتر */
  icon?: ReactNode;
  /** یک خط توضیح زیر عنوان */
  description?: ReactNode;
  children: ReactNode;
}

export function AccordionItem({ title, value, defaultOpen, disabled, icon, description, className, children, onToggle, ...rest }: AccordionItemProps) {
  const { name, open, toggle } = useContext(AccCtx);
  const auto = useId();
  const key = value ?? auto;
  const isOpen = open ? open.includes(key) : defaultOpen;
  const onSummary = (e: MouseEvent<HTMLElement>) => {
    if (disabled) e.preventDefault();
  };
  const handleToggle = (e: SyntheticEvent<HTMLDetailsElement>) => {
    toggle?.(key, e.currentTarget.open);
    onToggle?.(e as never);
  };
  const rich = icon != null || description != null;
  return (
    <details
      className={cx("k-accordion__item", disabled && "k-accordion__item--disabled", className)}
      name={name}
      open={isOpen}
      onToggle={handleToggle}
      data-value={value}
      {...rest}
    >
      <summary className="k-accordion__trigger" onClick={onSummary} aria-disabled={disabled || undefined} tabIndex={disabled ? -1 : undefined}>
        {rich ? (
          <span className="k-accordion__head">
            {icon != null && <span className="k-accordion__icon" aria-hidden="true">{icon}</span>}
            <span className="k-accordion__titles">
              <span className="k-accordion__title">{title}</span>
              {description != null && <span className="k-accordion__description">{description}</span>}
            </span>
          </span>
        ) : title}
      </summary>
      <div className="k-accordion__content">{children}</div>
    </details>
  );
}
