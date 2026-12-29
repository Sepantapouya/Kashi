"use client";

import { useId, useRef, type ReactNode, type RefObject } from "react";
import { cx } from "./cx.js";
import { CloseIcon } from "./icons.js";
import { useMessages } from "./KashiProvider.js";
import { faCommon } from "@kashi-ui/persian";
import { useModalDialog } from "./modal.js";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  /** آیکون شاخص بالای عنوان */
  icon?: ReactNode;
  /**
   * «alertdialog» برای تأییدی که کاربر باید جوابش را بدهد (حذف، خروج بدون ذخیره): صفحه‌خوان آن را هشدار می‌خواند،
   * کلیک روی پس‌زمینه نمی‌بندد و فوکوس روی اولین دکمهٔ footer می‌رود @default "dialog"
   */
  role?: "dialog" | "alertdialog";
  /** عنصری که با باز شدن پنجره فوکوس می‌گیرد: ref یا تابعی که عنصر را برمی‌گرداند */
  initialFocus?: RefObject<HTMLElement | null> | (() => HTMLElement | null);
  /** «danger» برای تأیید عملیات مخرب */
  tone?: "default" | "danger";
  /** @default "md" */
  size?: "sm" | "md" | "lg" | "full";
  /** «center» پنجرهٔ وسط، «start»/«end» کشوی کناری، «bottom» برگهٔ پایین (مناسب گوشی) @default "center" */
  placement?: "center" | "start" | "end" | "bottom";
  /** دکمه‌های پایین پنجره */
  footer?: ReactNode;
  /** بستن با کلیک روی پس‌زمینه؛ پیش‌فرض true و در alertdialog برابر false */
  dismissible?: boolean;
  /** @default "بستن" */
  closeLabel?: string;
  className?: string;
  children?: ReactNode;
}

const FOCUSABLE = "button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1'])";

/**
 * پنجرهٔ گفتگو روی <dialog> بومی با showModal:
 * فوکوس داخل پنجره می‌ماند، Esc می‌بندد، بقیهٔ صفحه از دسترس صفحه‌خوان خارج می‌شود
 * و پس از بستن، فوکوس به عنصری که پنجره را باز کرده برمی‌گردد.
 */
export function Dialog({
  open, onOpenChange, title, description, icon, tone = "default", size = "md", footer, role = "dialog", initialFocus,
  dismissible = role !== "alertdialog",
  closeLabel, placement = "center", className, children,
}: DialogProps) {
  const M = useMessages({ common: faCommon });
  closeLabel ??= M.common.close;
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  // باز و بسته با انیمیشن خروج و برگشت فوکوس
  const { restoreFocus } = useModalDialog(ref, open, (d) =>
    (typeof initialFocus === "function" ? initialFocus() : initialFocus?.current)
    ?? (role === "alertdialog" ? d.querySelector<HTMLElement>(":scope > .k-dialog__footer")?.querySelector<HTMLElement>(FOCUSABLE) : null));

  return (
    <dialog
      ref={ref}
      role={role === "alertdialog" ? role : undefined}
      data-placement={placement}
      className={cx("k-dialog", size !== "md" && `k-dialog--${size}`, placement !== "center" && `k-dialog--${placement}`, tone === "danger" && "k-dialog--danger", className)}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      onClose={(e) => {
        // close و cancel فرزندها (پنجرهٔ تودرتو، لغو انتخاب فایل) هم در React بالا می‌آیند
        if (e.target !== e.currentTarget) return;
        if (open) onOpenChange(false);
        restoreFocus();
      }}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        // Esc: بستن از طریق state تا والد همگام بماند
        e.preventDefault();
        onOpenChange(false);
      }}
      onClick={(e) => {
        // کلیک روی خود <dialog> یعنی کلیک روی پس‌زمینه
        if (dismissible && e.target === ref.current) onOpenChange(false);
      }}
    >
      <div className="k-dialog__header">
        {icon && <span className="k-dialog__icon" aria-hidden="true">{icon}</span>}
        <div className="k-dialog__heading">
          <h2 className="k-dialog__title" id={`${id}-title`}>{title}</h2>
          {description && <p className="k-dialog__description" id={`${id}-desc`}>{description}</p>}
        </div>
        <button type="button" className="k-btn k-btn--tertiary k-btn--icon k-btn--sm k-dialog__close" aria-label={closeLabel} onClick={() => onOpenChange(false)}>
          <CloseIcon />
        </button>
      </div>
      {children && <div className="k-dialog__body">{children}</div>}
      {footer && <div className="k-dialog__footer">{footer}</div>}
    </dialog>
  );
}
