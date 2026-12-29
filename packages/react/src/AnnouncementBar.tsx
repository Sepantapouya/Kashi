"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { faAnnouncement } from "@kashi-ui/persian";
import { Countdown } from "./Countdown.js";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { arr, reducedMotion, useIsomorphicLayoutEffect } from "./utils.js";

export interface AnnouncementBarProps {
  /** یک اعلان، یا فهرستی که یکی‌یکی عوض می‌شوند */
  items: ReactNode[] | ReactNode;
  /** @default "brand" */
  tone?: "brand" | "dark" | "subtle";
  /** فاصلهٔ عوض شدن به ثانیه؛ ۰ یعنی فقط با دکمه @default 6 */
  interval?: number;
  /** پایان پیشنهاد؛ شمارش معکوس نشان می‌دهد و در پایان نوار می‌رود */
  until?: Date;
  /** دکمه یا پیوند کنار متن */
  action?: ReactNode;
  /** دکمهٔ بستن @default true */
  dismissible?: boolean;
  /** با این نام، بستن در همین مرورگر به یاد می‌ماند؛ برای اعلان بعدی نام تازه بدهید */
  storageKey?: string;
  onClose?: () => void;
  /** بالای صفحه بچسبد */
  sticky?: boolean;
  /** @default "اعلان سایت" */
  label?: string;
  className?: string;
}

const KEY = "kashi-announcement:";
const closedBefore = (key?: string) => {
  try { return !!key && localStorage.getItem(KEY + key) === "1"; } catch { return false; }
};

/** نوار اعلان بالای سایت: تخفیف، ارسال رایگان یا تعطیلی؛ با چند پیام، شمارش معکوس و به یاد ماندن بستن */
export function AnnouncementBar({ items: itemsProp, tone = "brand", interval = 6, until, action, dismissible = true, storageKey, onClose, sticky, label, className }: AnnouncementBarProps) {
  const M = useMessages({ announcement: faAnnouncement }).announcement;
  const { n } = useKashiLocale();
  const items = Array.isArray(itemsProp) ? arr(itemsProp as ReactNode[]) : [itemsProp];
  const [hidden, setHidden] = useState(false);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const hold = useRef(false);
  const root = useRef<HTMLElement>(null);
  // پیش از نقاشی، تا نوار بسته‌شده لحظه‌ای دیده نشود و صفحه نپرد
  const lastKey = useRef(storageKey);
  useIsomorphicLayoutEffect(() => {
    // اعلان تازه (کلید تازه) با بسته شدن اعلان قبلی پنهان نمی‌ماند
    if (lastKey.current !== storageKey) setHidden(false);
    lastKey.current = storageKey;
    if (closedBefore(storageKey) || (until && until.getTime() <= Date.now())) setHidden(true);
  }, [storageKey, until?.getTime()]);
  const many = items.length > 1, auto = many && interval > 0;
  const index = Math.min(at, Math.max(0, items.length - 1));
  useEffect(() => { if (auto && reducedMotion()) setPlaying(false); }, [auto]);
  useEffect(() => {
    if (!auto || !playing || hidden) return;
    const t = setInterval(() => { if (!hold.current && !document.hidden) setAt((i) => (i + 1) % items.length); }, Math.max(2, interval) * 1000);
    return () => clearInterval(t);
  }, [auto, playing, hidden, interval, items.length]);

  if (hidden || !items.length) return null;
  const go = (by: number) => { setPlaying(false); setAt((index + by + items.length) % items.length); };
  const close = () => {
    try { if (storageKey) localStorage.setItem(KEY + storageKey, "1"); } catch { /* حالت خصوصی مرورگر */ }
    setHidden(true);
    onClose?.();
  };
  const ic = (d: string, mirror = false) => <svg data-k-mirror={mirror ? "" : undefined} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  return (
    <section
      ref={root} className={cx("k-announce", tone !== "brand" && `k-announce--${tone}`, sticky && "k-announce--sticky", className)} aria-label={label ?? M.label}
      onPointerEnter={() => { hold.current = true; }} onPointerLeave={() => { hold.current = !!root.current?.contains(document.activeElement); }}
      onFocus={() => { hold.current = true; }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) hold.current = false; }}
    >
      {many && (
        <div className="k-announce__nav">
          <button type="button" className="k-announce__btn" aria-label={M.previous} onClick={() => go(-1)}>{ic("m8 5 5 5-5 5", true)}</button>
          <span className="k-announce__at" aria-hidden="true">{M.position(n(index + 1), n(items.length))}</span>
          <button type="button" className="k-announce__btn" aria-label={M.next} onClick={() => go(1)}>{ic("m12 5-5 5 5 5", true)}</button>
          {auto && <button type="button" className="k-announce__btn" aria-label={playing ? M.pause : M.play} onClick={() => setPlaying(!playing)}>{ic(playing ? "M8 6v8M12 6v8" : "M7.5 5.5v9l7-4.5z")}</button>}
        </div>
      )}
      <div className="k-announce__main">
        {/* تعویض خودکار بی‌صدا؛ وقتی کاربر خودش ورق می‌زند، پیام تازه خوانده می‌شود */}
        <div className="k-announce__text" aria-live={many && !playing ? "polite" : undefined}><div key={index} className="k-announce__item">{items[index]}</div></div>
        {until && <span className="k-announce__timer"><Countdown to={until} aria-label={M.left} onComplete={() => setHidden(true)} /></span>}
        {action && <div className="k-announce__action">{action}</div>}
      </div>
      {dismissible && <button type="button" className="k-announce__btn k-announce__close" aria-label={M.close} onClick={close}>{ic("m5 5 10 10M15 5 5 15")}</button>}
    </section>
  );
}
