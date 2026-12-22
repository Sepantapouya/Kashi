"use client";

import { arr } from "./utils.js";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { faDescriptionList } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";

export interface DescriptionItem {
  /** کلید یکتا؛ پیش‌فرض اندیس */
  key?: string;
  label: ReactNode;
  /** مقدار؛ null، undefined یا رشتهٔ خالی ← «—» (و «ثبت نشده» برای صفحه‌خوان) */
  value?: ReactNode;
  /** چند ستون را بگیرد؛ "full" یعنی کل ردیف @default 1 */
  span?: number | "full";
  /** دکمهٔ کپی کنار مقدار؛ true متن خود مقدار را کپی می‌کند، رشته همان رشته را (مثل شماره شبا بدون فاصله) */
  copyable?: boolean | string;
  /** متن کوچک زیر مقدار */
  hint?: ReactNode;
}

export type DescriptionListCollapse = "sm" | "md" | "lg" | "none";

export interface DescriptionListProps {
  items: DescriptionItem[];
  /** عنوان بالای فهرست (h3)؛ نام بخش برای صفحه‌خوان هم هست */
  title?: ReactNode;
  /** سطح عنوان در ساختار صفحه @default 3 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** محتوای کنار عنوان، مثل دکمهٔ «ویرایش» */
  extra?: ReactNode;
  /** تعداد ستون‌ها @default 2 */
  columns?: number;
  /** horizontal: برچسب کنار مقدار؛ vertical: برچسب بالای مقدار @default "horizontal" */
  layout?: "horizontal" | "vertical";
  /** plain: ردیف‌ها با خط جداکننده؛ bordered: کادر جدول‌مانند @default "plain" */
  variant?: "plain" | "bordered";
  size?: "sm" | "md" | "lg";
  /** پهنای ستون برچسب در چیدمان افقی، مثل "8rem" @default --k-dl-label-width (۹rem) */
  labelWidth?: string;
  /** وقتی ظرف از این اندازه باریک‌تر شد همه یک‌ستونه می‌شوند (sm: ۳۰rem، md: ۴۸rem، lg: ۶۴rem) @default "md" */
  collapseBelow?: DescriptionListCollapse;
  /** جای مقدار خالی @default "—" */
  empty?: ReactNode;
  /** پس از کپی موفق */
  onCopy?: (text: string, item: DescriptionItem) => void;
  labels?: { copy?: (label: string) => string; copied?: (label: string) => string; emptyLabel?: string };
  className?: string;
  style?: CSSProperties;
  id?: string;
}

const CopyIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="7" y="7" width="10" height="10" rx="2" /><path d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
  </svg>
);
const CheckIcon = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 10.5 3.2 3L15 7" /></svg>;

/** متن ساده‌ی یک ReactNode برای کپی و نام دکمه */
export function nodeText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  const props = (node as { props?: { children?: ReactNode } }).props;
  return props ? nodeText(props.children) : "";
}

const isEmpty = (v: ReactNode) => v === null || v === undefined || v === "" || v === false;

/**
 * فهرست مشخصات برای صفحه‌های جزئیات: جفت‌های «برچسب: مقدار» با <dl> واقعی، در یک یا چند ستون.
 * در ظرف باریک خودکار یک‌ستونه می‌شود؛ مقدار خالی «—» نشان داده و «ثبت نشده» خوانده می‌شود؛ مقدار قابل کپی دکمهٔ کپی دارد.
 */
export function DescriptionList({
  items: itemsProp, title, headingLevel = 3, extra, columns = 2, layout = "horizontal", variant = "plain", size = "md", labelWidth,
  collapseBelow = "md", empty, onCopy, labels = {}, className, style, id,
}: DescriptionListProps) {
  const items = arr(itemsProp);
  const M = useMessages({ descriptionList: faDescriptionList });
  const { copy = M.descriptionList.copy, copied = M.descriptionList.copied, emptyLabel = M.descriptionList.emptyLabel } = labels;
  empty ??= M.descriptionList.empty;
  const [done, setDone] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const cols = Math.max(1, Math.floor(columns));

  const runCopy = async (key: string, item: DescriptionItem) => {
    const text = typeof item.copyable === "string" ? item.copyable : nodeText(item.value);
    try {
      await navigator.clipboard.writeText(text);
      setDone(key);
      setAnnounce(copied(nodeText(item.label)));
      onCopy?.(text, item);
    } catch {
      setDone(null);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setDone(null);
      setAnnounce("");
    }, 2000);
  };

  const Heading = `h${Math.min(6, Math.max(2, headingLevel))}` as "h3";
  const vars = { "--k-dl-columns": cols, ...(labelWidth ? { "--k-dl-label-width": labelWidth } : {}), ...style } as CSSProperties;
  const auto = useId();
  const titleId = `${id ?? auto}-title`;
  return (
    <section
      id={id}
      className={cx("k-dl", variant === "bordered" && "k-dl--bordered", layout === "vertical" && "k-dl--vertical", size !== "md" && `k-dl--${size}`, className)}
      data-collapse={collapseBelow}
      style={vars}
      aria-labelledby={title ? titleId : undefined}
    >
      {(title || extra) && (
        <header className="k-dl__header">
          {title && <Heading id={titleId} className="k-dl__title">{title}</Heading>}
          {extra && <div className="k-dl__extra">{extra}</div>}
        </header>
      )}
      <dl className="k-dl__list">
        {items.map((item, i) => {
          const key = item.key ?? String(i);
          const blank = isEmpty(item.value);
          const span = item.span === "full" ? cols : Math.max(1, Math.min(cols, item.span ?? 1));
          const name = nodeText(item.label);
          return (
            <div key={key} className="k-dl__item" style={span > 1 ? ({ "--k-dl-span": span } as CSSProperties) : undefined}>
              <dt className="k-dl__label">{item.label}</dt>
              <dd className="k-dl__value">
                {blank ? (
                  <span className="k-dl__empty"><span aria-hidden="true">{empty}</span><span className="k-sr-only">{emptyLabel}</span></span>
                ) : (
                  <span className="k-dl__text">
                    {item.value}
                    {item.hint && <span className="k-dl__hint">{item.hint}</span>}
                  </span>
                )}
                {item.copyable && !blank && (
                  <button type="button" className="k-dl__copy" aria-label={copy(name)} data-copied={done === key ? "" : undefined} onClick={() => runCopy(key, item)}>
                    {done === key ? <CheckIcon /> : <CopyIcon />}
                  </button>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <span className="k-sr-only" aria-live="polite">{announce}</span>
    </section>
  );
}
