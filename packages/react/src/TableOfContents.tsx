"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { faToc } from "@kashi-ui/persian";
import { arr } from "./utils.js";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";

export interface TocItem {
  /** id بخش در صفحه (بدون #) */
  id: string;
  label: ReactNode;
  /** ۱ بخش اصلی، ۲ و ۳ زیربخش */
  level?: 1 | 2 | 3;
}

export interface TableOfContentsProps {
  /** بخش‌ها؛ اگر ندهید از headingهای container ساخته می‌شود */
  items?: TocItem[];
  /** جایی که headingها از آن خوانده می‌شوند (selector یا عنصر)؛ پیش‌فرض main */
  container?: string | HTMLElement | null;
  /** headingهایی که خوانده می‌شوند */
  headings?: string;
  /** عنوان فهرست؛ پیش‌فرض «در این صفحه». null یعنی بدون عنوان */
  title?: ReactNode | null;
  /** فاصلهٔ بالای صفحه (مثلاً ارتفاع سرتیتر ثابت) به پیکسل، هم برای پرش و هم برای تشخیص بخش فعلی */
  offset?: number;
  /** جعبهٔ اسکرول‌شونده‌ای که بخش‌ها داخل آن هستند (selector یا عنصر)؛ پیش‌فرض خود صفحه */
  scrollRoot?: string | HTMLElement | null;
  /** کنار مقاله ثابت بماند */
  sticky?: boolean;
  /** بدون خط کنار فهرست */
  plain?: boolean;
  /** بخش فعال عوض شد */
  onActiveChange?: (id: string | null) => void;
  className?: string;
}

const slug = (s: string) => s.trim().toLowerCase().replace(/[\s‌]+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "") || "section";

/** متن سرتیتر بدون بخش‌های تزئینی (شماره، نشانهٔ پیوند) که از صفحه‌خوان هم پنهان‌اند */
const headingText = (h: Element) => {
  if (!h.querySelector('[aria-hidden="true"]')) return h.textContent?.trim() ?? "";
  const c = h.cloneNode(true) as Element;
  c.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
  return c.textContent?.trim() ?? "";
};

/**
 * فهرست مطالب برای صفحه‌های بلند و مستندات: پیوندهای واقعی به بخش‌ها (بدون JavaScript هم کار می‌کنند)
 * که با اسکرول جلو می‌روند؛ بخش دیده‌شده aria-current="location" می‌گیرد. پرش نرم است، مگر کاربر حرکت را کم کرده باشد،
 * و فوکوس به خود بخش می‌رود تا Tab بعدی از همان‌جا ادامه دهد.
 */
export function TableOfContents({
  items: given, container, headings = "h2, h3", title, offset = 0, scrollRoot, sticky, plain, onActiveChange, className,
}: TableOfContentsProps) {
  const M = useMessages({ toc: faToc });
  const [found, setFound] = useState<TocItem[]>([]);
  const items = given ? arr(given) : found;
  const [active, setActive] = useState<string | null>(null);
  const report = useRef(onActiveChange);
  report.current = onActiveChange;

  const root = () => (typeof container === "string" ? document.querySelector<HTMLElement>(container) : container) ?? document.querySelector("main") ?? document.body;

  // خواندن headingها از صفحه
  useEffect(() => {
    if (given) return;
    const list: TocItem[] = [];
    const seen = new Set<string>();
    root().querySelectorAll<HTMLElement>(headings).forEach((h) => {
      if (h.closest("[data-toc-skip]")) return;
      if (!h.id) {
        let id = slug(h.textContent ?? "");
        for (let i = 2; seen.has(id) || document.getElementById(id); i++) id = `${slug(h.textContent ?? "")}-${i}`;
        h.id = id;
      }
      seen.add(h.id);
      const level = Number(h.tagName[1]) - Number(headings.trim()[1] ?? 2) + 1;
      list.push({ id: h.id, label: headingText(h), level: Math.min(3, Math.max(1, level)) as 1 | 2 | 3 });
    });
    setFound(list);
  }, [given, container, headings]);

  // بخش فعلی: آخرین بخشی که بالایش از خط offset گذشته است
  useEffect(() => {
    if (!items.length) return;
    let frame = 0;
    const box = () => (typeof scrollRoot === "string" ? document.querySelector<HTMLElement>(scrollRoot) : scrollRoot) ?? null;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const b = box();
        const line = (b ? b.getBoundingClientRect().top : 0) + offset + 8;
        let current: string | null = null;
        for (const it of items) {
          const el = document.getElementById(it.id);
          if (el && el.getBoundingClientRect().top - line <= 0) current = it.id;
        }
        // پایین صفحه (یا جعبه): آخرین بخش
        const atEnd = b ? b.scrollTop + b.clientHeight >= b.scrollHeight - 2 : innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
        if (atEnd && (b ? b.scrollTop > 0 : scrollY > 0)) current = items[items.length - 1].id;
        current ??= items[0].id;
        setActive((prev) => {
          if (prev !== current) report.current?.(current);
          return current;
        });
      });
    };
    update();
    addEventListener("scroll", update, { passive: true, capture: true });
    addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", update, { capture: true });
      removeEventListener("resize", update);
    };
  }, [items, offset, scrollRoot]);

  const jump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const b = typeof scrollRoot === "string" ? document.querySelector<HTMLElement>(scrollRoot) : scrollRoot;
    if (b) b.scrollTo({ top: el.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - offset, behavior: reduce ? "auto" : "smooth" });
    else scrollTo({ top: el.getBoundingClientRect().top + scrollY - offset, behavior: reduce ? "auto" : "smooth" });
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    history.replaceState(null, "", `#${id}`);
    setActive(id);
  };

  if (!items.length) return null;
  const heading = title === undefined ? M.toc.label : title;
  return (
    <nav className={cx("k-toc", sticky && "k-toc--sticky", plain && "k-toc--plain", className)} aria-label={typeof heading === "string" ? heading : M.toc.label} style={sticky && offset ? ({ "--k-toc-top": `${offset + 16}px` } as CSSProperties) : undefined}>
      {heading !== null && <p className="k-toc__title" aria-hidden="true">{heading}</p>}
      <ul className="k-toc__list">
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className="k-toc__link" data-level={it.level ?? 1} aria-current={active === it.id ? "location" : undefined} onClick={(e) => jump(e, it.id)}>
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
