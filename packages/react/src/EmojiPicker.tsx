"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { EMOJI_CATEGORIES, emojiList, faEmoji, searchEmoji, type EmojiCategory, type EmojiItem } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";

export interface EmojiPickerProps {
  /** اموجی انتخاب شد */
  onSelect: (item: EmojiItem) => void;
  /** دسته‌هایی که نشان داده می‌شوند (پیش‌فرض همه) */
  categories?: EmojiCategory[];
  /** اموجی‌های اخیر در localStorage با این کلید می‌مانند؛ false یعنی بدون «اخیر» */
  recentKey?: string | false;
  /** بیشترین اموجی اخیر */
  recentLimit?: number;
  /** فهرست سفارشی (مثلاً با اموجی‌های فروشگاه) به‌جای فهرست کاشی */
  items?: EmojiItem[];
  /** بدون سایه، برای جای ثابت در صفحه (نه داخل Popover) */
  inline?: boolean;
  /** فوکوس اول روی جستجو */
  autoFocus?: boolean;
  className?: string;
}

const CAT_ICON: Record<EmojiCategory | "recent", string> = {
  recent: "🕘", smileys: "😀", people: "👋", nature: "🌿", food: "🍉", activity: "⚽", travel: "✈️", objects: "💡", symbols: "❤️", flags: "🏳️",
};

const readRecent = (key: string | false): string[] => {
  if (!key || typeof localStorage === "undefined") return [];
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

/**
 * انتخاب اموجی با جستجوی فارسی: «قلب»، «هندوانه»، «تشکر» یا انگلیسی. نام فارسی هر اموجی برای صفحه‌خوان
 * خوانده و پایین پنجره نشان داده می‌شود. اموجی‌ها دکمه‌اند و فقط یکی در Tab است؛ کلیدهای جهت در شبکه
 * (با رعایت RTL)، Home و End، و Enter انتخاب می‌کند. دسته‌ها با دکمه‌های بالا پیمایش می‌شوند.
 */
export function EmojiPicker({
  onSelect, categories = EMOJI_CATEGORIES, recentKey = "kashi-emoji-recent", recentLimit = 24, items: given, inline, autoFocus, className,
}: EmojiPickerProps) {
  const M = useMessages({ emoji: faEmoji });
  const { locale, n } = useKashiLocale();
  const id = useId();
  const all = useMemo(() => (given ?? emojiList()).filter((e) => categories.includes(e.category)), [given, categories.join()]);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => setRecent(readRecent(recentKey)), [recentKey]);
  const [activeEmoji, setActiveEmoji] = useState<string | null>(null);
  const [preview, setPreview] = useState<EmojiItem | null>(null);
  const [current, setCurrent] = useState<string>(recent.length ? "recent" : categories[0]);
  const body = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) searchRef.current?.focus();
  }, [autoFocus]);

  const byEmoji = useMemo(() => new Map(all.map((e) => [e.emoji, e])), [all]);
  const sections = useMemo(() => {
    if (query.trim()) return [{ key: "results", title: "", list: searchEmoji(query, all) }];
    const out: { key: string; title: string; list: EmojiItem[] }[] = [];
    const rec = recent.map((e) => byEmoji.get(e)).filter((x): x is EmojiItem => !!x);
    if (rec.length) out.push({ key: "recent", title: M.emoji.recent, list: rec });
    for (const c of categories) out.push({ key: c, title: M.emoji.categories[c], list: all.filter((e) => e.category === c) });
    return out;
  }, [query, all, recent, categories.join(), locale]);
  const flat = sections.flatMap((s) => s.list.map((e) => `${s.key}:${e.emoji}`));
  const tabbable = activeEmoji && flat.includes(activeEmoji) ? activeEmoji : flat[0];

  const nameOf = (e: EmojiItem) => (locale === "en" ? e.en : e.name);
  const choose = (e: EmojiItem) => {
    if (recentKey) {
      const next = [e.emoji, ...recent.filter((x) => x !== e.emoji)].slice(0, recentLimit);
      setRecent(next);
      try {
        localStorage.setItem(recentKey, JSON.stringify(next));
      } catch { /* حالت خصوصی */ }
    }
    setAnnounce(M.emoji.picked(nameOf(e)));
    onSelect(e);
  };
  const [announce, setAnnounce] = useState("");

  const cells = () => [...(body.current?.querySelectorAll<HTMLButtonElement>(".k-emoji__cell") ?? [])];
  const focusCell = (el: HTMLButtonElement | undefined) => {
    if (!el) return;
    setActiveEmoji(el.dataset.key ?? null);
    el.focus();
    el.scrollIntoView({ block: "nearest" });
  };
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = cells();
    const i = list.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const top = (el: HTMLElement) => el.offsetTop;
    const sameRowStep = (dir: 1 | -1) => list[i + dir];
    const vertical = (dir: 1 | -1) => {
      // خانهٔ هم‌ستون در ردیف بعد یا قبل (بر اساس جای واقعی، چون دسته‌ها ردیف ناقص دارند)
      const x = list[i].getBoundingClientRect().left;
      let j = i + dir;
      while (list[j] && top(list[j]) === top(list[i])) j += dir;
      const rowTop = list[j] ? top(list[j]) : null;
      let best: HTMLButtonElement | undefined;
      for (; list[j] && top(list[j]) === rowTop; j += dir) {
        if (!best || Math.abs(list[j].getBoundingClientRect().left - x) < Math.abs(best.getBoundingClientRect().left - x)) best = list[j];
      }
      return best;
    };
    let next: HTMLButtonElement | undefined;
    if (e.key === "ArrowRight") next = sameRowStep(rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") next = sameRowStep(rtl ? 1 : -1);
    else if (e.key === "ArrowDown") next = vertical(1);
    else if (e.key === "ArrowUp") {
      next = vertical(-1);
      if (!next) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }
    } else if (e.key === "Home") next = list[0];
    else if (e.key === "End") next = list[list.length - 1];
    else return;
    e.preventDefault();
    focusCell(next);
  };

  // دستهٔ فعلی با اسکرول
  const onScroll = () => {
    const b = body.current;
    if (!b || query) return;
    let cur = sections[0]?.key;
    for (const s of sections) {
      const h = b.querySelector<HTMLElement>(`[data-section="${s.key}"]`);
      if (h && h.offsetTop - b.offsetTop <= b.scrollTop + 8) cur = s.key;
    }
    if (cur) setCurrent(cur);
  };
  const goSection = (key: string) => {
    setQuery("");
    requestAnimationFrame(() => {
      const b = body.current, h = b?.querySelector<HTMLElement>(`[data-section="${key}"]`);
      if (b && h) b.scrollTop = h.offsetTop - b.offsetTop;
      setCurrent(key);
    });
  };

  const tabs = [...(recent.length ? ["recent" as const] : []), ...categories];
  const total = query.trim() ? sections[0].list.length : null;
  return (
    <div className={cx("k-emoji", inline && "k-emoji--inline", className)} role="group" aria-label={M.emoji.label}>
      <div className="k-emoji__search">
        <div className="k-input k-input--sm">
          <input
            ref={searchRef}
            className="k-input__control"
            type="search"
            aria-label={M.emoji.search}
            placeholder={M.emoji.search}
            value={query}
            aria-controls={`${id}-body`}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || (e.key === "Enter" && query)) {
                const first = cells()[0];
                e.preventDefault(); // Enter بی‌نتیجه هم فرم بیرونی را نمی‌فرستد
                if (!first) return;
                if (e.key === "Enter") first.click();
                else focusCell(first);
              }
            }}
          />
        </div>
      </div>
      {!query && (
        <div className="k-emoji__tabs">
          {tabs.map((t) => (
            <button key={t} type="button" className="k-emoji__tab" aria-label={t === "recent" ? M.emoji.recent : M.emoji.categories[t]} title={t === "recent" ? M.emoji.recent : M.emoji.categories[t]} aria-current={current === t ? "true" : undefined} onClick={() => goSection(t)}>
              <span aria-hidden="true">{CAT_ICON[t]}</span>
            </button>
          ))}
        </div>
      )}
      <div ref={body} id={`${id}-body`} className="k-emoji__body" onScroll={onScroll} onKeyDown={onGridKey}>
        {total === 0 && <p className="k-emoji__empty">{M.emoji.noResults}</p>}
        {sections.map((s) => s.list.length > 0 && (
          <section key={s.key} aria-labelledby={s.title ? `${id}-${s.key}` : undefined} aria-label={s.title ? undefined : M.emoji.results(n(s.list.length))}>
            {s.title && <h3 id={`${id}-${s.key}`} className="k-emoji__heading" data-section={s.key}>{s.title}</h3>}
            <ul className="k-emoji__grid">
              {s.list.map((e) => {
                const key = `${s.key}:${e.emoji}`;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      className="k-emoji__cell"
                      data-key={key}
                      tabIndex={key === tabbable ? 0 : -1}
                      aria-label={nameOf(e)}
                      data-active={key === activeEmoji ? "" : undefined}
                      onFocus={() => {
                        setActiveEmoji(key);
                        setPreview(e);
                      }}
                      onPointerEnter={() => setPreview(e)}
                      onClick={() => choose(e)}
                    >
                      {e.emoji}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className="k-emoji__preview" aria-hidden="true">
        {preview ? <><span className="k-emoji__preview-glyph">{preview.emoji}</span><span>{nameOf(preview)}</span></> : <span>{M.emoji.label}</span>}
      </div>
      <span className="k-sr-only" aria-live="polite">{total !== null ? (total ? M.emoji.results(n(total)) : M.emoji.noResults) : announce}</span>
    </div>
  );
}
