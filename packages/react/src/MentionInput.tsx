"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode, type TextareaHTMLAttributes } from "react";
import { faMention, persianFilter } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useFormReset } from "./utils.js";
import { describedBy, Field } from "./Field.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";

export interface MentionOption {
  id: string;
  /** نامی که پس از @ در متن می‌نشیند */
  label: string;
  /** خط دوم، مثل سمت یا نام کاربری */
  description?: string;
  /** آواتار یا آیکون */
  avatar?: ReactNode;
  /** واژه‌های جستجوی دیگر (مثل نام انگلیسی) */
  keywords?: string[];
}

export interface Mention {
  id: string;
  label: string;
}

export interface MentionInputProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange"> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  value?: string;
  defaultValue?: string;
  /** متن و اشاره‌هایی که هنوز در متن هستند */
  onChange?: (value: string, mentions: Mention[]) => void;
  /** افراد؛ یا تابعی که با هر حرف (پس از debounce) فهرست را از سرور می‌گیرد */
  options: MentionOption[] | ((query: string) => Promise<MentionOption[]>);
  /** نویسهٔ شروع اشاره */
  trigger?: string;
  /** بیشترین پیشنهاد */
  limit?: number;
  /** اشاره‌ای انتخاب شد */
  onMention?: (option: MentionOption) => void;
  /** شکل هر پیشنهاد */
  renderOption?: (option: MentionOption) => ReactNode;
}

interface Query {
  start: number;
  text: string;
}

/** اشاره‌هایی که هنوز در متن هستند؛ «@علی» داخل «@علیرضا» حساب نمی‌شود */
function aliveMentions(text: string, list: Mention[], trigger: string): Mention[] {
  const left = new Set<Mention>();
  let rest = text;
  for (const m of [...list].sort((a, b) => b.label.length - a.label.length)) {
    const tag = `${trigger}${m.label}`;
    if (!rest.includes(tag)) continue;
    left.add(m);
    rest = rest.split(tag).join("\n");
  }
  return list.filter((m) => left.has(m));
}

/**
 * ورودی متن با اشاره (@) برای نظرها و گفتگو: با نوشتن @ فهرست افراد باز می‌شود و جستجوی فارسی دارد
 * (ي/ی، نیم‌فاصله، فینگلیش و چیدمان اشتباه صفحه‌کلید). الگوی combobox با aria-activedescendant:
 * ↑↓ انتخاب، Enter یا Tab درج، Esc بستن. اشاره در متن «@نام » می‌ماند و جدا در onChange برگردانده می‌شود.
 */
export function MentionInput({
  label, hint, error, value: valueProp, defaultValue = "", onChange, options, trigger = "@", limit = 8, onMention, renderOption,
  id: idProp, rows = 3, className, required, disabled, onKeyDown, onBlur, ...rest
}: MentionInputProps) {
  const M = useMessages({ mention: faMention });
  const { n } = useKashiLocale();
  const auto = useId();
  const id = idProp ?? auto;
  const listId = `${id}-list`;
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [picked, setPicked] = useState<Mention[]>([]);
  const [query, setQuery] = useState<Query | null>(null);
  const [results, setResults] = useState<MentionOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const area = useRef<HTMLTextAreaElement>(null);
  useFormReset(area, () => { setInner(inner); setPicked([]); setQuery(null); });
  const caretAfter = useRef<number | null>(null);

  const alive = (text: string, list: Mention[]) => aliveMentions(text, list, trigger);

  const emit = (text: string, list: Mention[]) => {
    const kept = alive(text, list);
    if (valueProp === undefined) setInner(text);
    setPicked(kept);
    onChange?.(text, kept);
  };

  // اشاره در حال نوشتن: @ در ابتدای خط یا پس از فاصله، تا جای نشانگر
  const readQuery = (text: string, caret: number): Query | null => {
    const before = text.slice(0, caret);
    const at = before.lastIndexOf(trigger);
    if (at < 0) return null;
    if (at > 0 && !/\s/.test(before[at - 1])) return null;
    const q = before.slice(at + trigger.length);
    if (q.length > 30 || /[\n@]/.test(q) || /\s{2}/.test(q)) return null;
    return { start: at, text: q };
  };

  const staticList = Array.isArray(options) ? options : null;
  useEffect(() => {
    if (!query) return;
    if (staticList) {
      setResults(persianFilter(staticList, query.text, (o) => [o.label, o.description ?? "", ...(o.keywords ?? [])].join(" ")).slice(0, limit));
      return;
    }
    let stale = false;
    setLoading(true);
    const t = setTimeout(() => {
      (options as (q: string) => Promise<MentionOption[]>)(query.text)
        .then((list) => !stale && setResults(list.slice(0, limit)))
        .catch(() => !stale && setResults([]))
        .finally(() => !stale && setLoading(false));
    }, 200);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [query?.text, query?.start, staticList]);

  useEffect(() => setActive(0), [results]);
  useEffect(() => {
    if (caretAfter.current === null || !area.current) return;
    area.current.setSelectionRange(caretAfter.current, caretAfter.current);
    caretAfter.current = null;
  });

  const open = query !== null && (results.length > 0 || loading || query.text.length > 0);

  const insert = (o: MentionOption) => {
    if (!query || !area.current) return;
    const caret = area.current.selectionStart ?? value.length;
    const text = `${value.slice(0, query.start)}${trigger}${o.label} ${value.slice(caret)}`;
    caretAfter.current = query.start + trigger.length + o.label.length + 1;
    emit(text, [...picked.filter((m) => m.id !== o.id), { id: o.id, label: o.label }]);
    setQuery(null);
    onMention?.(o);
    setAnnounce(M.mention.mentioned(o.label));
  };
  const [announce, setAnnounce] = useState("");

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || !open) return;
    if (e.key === "ArrowDown" && results.length) setActive((a) => (a + 1) % results.length);
    else if (e.key === "ArrowUp" && results.length) setActive((a) => (a - 1 + results.length) % results.length);
    else if ((e.key === "Enter" || e.key === "Tab") && results[active] && !e.shiftKey) insert(results[active]);
    else if (e.key === "Escape") setQuery(null);
    else return;
    e.preventDefault();
  };

  const status = useMemo(() => {
    if (!open) return "";
    if (loading) return M.mention.loading;
    if (!results.length) return M.mention.noResults;
    return M.mention.count(n(results.length));
  }, [open, loading, results.length]);

  const activeId = open && results[active] ? `${listId}-${results[active].id}` : undefined;
  return (
    <Field id={id} label={label} hint={hint ?? M.mention.hint} error={error} required={required} className={className}>
      <div className="k-mention">
        <div className="k-input k-input--textarea" data-disabled={disabled ? "" : undefined}>
          <textarea
            ref={area}
            id={id}
            className="k-input__control"
            rows={rows}
            value={value}
            required={required}
            disabled={disabled}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={activeId}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(id, hint ?? M.mention.hint, error)}
            onChange={(e) => {
              emit(e.target.value, picked);
              setQuery(readQuery(e.target.value, e.target.selectionStart ?? e.target.value.length));
            }}
            onSelect={(e) => {
              const t = e.currentTarget;
              const q = readQuery(t.value, t.selectionStart ?? 0);
              if (!q) setQuery(null);
            }}
            onKeyDown={onKey}
            onBlur={(e) => {
              onBlur?.(e);
              setQuery(null);
            }}
            {...rest}
          />
        </div>
        {open && (
          <ul id={listId} role="listbox" aria-label={M.mention.suggestions} className="k-listbox k-mention__list">
            {results.map((o, i) => (
              <li
                key={o.id}
                id={`${listId}-${o.id}`}
                role="option"
                aria-selected={i === active}
                data-active={i === active ? "" : undefined}
                className="k-option"
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => insert(o)}
              >
                {renderOption ? renderOption(o) : (
                  <>
                    {o.avatar && <span className="k-mention__avatar" aria-hidden="true">{o.avatar}</span>}
                    <span className="k-option__body">
                      <span>{o.label}</span>
                      {o.description && <span className="k-option__desc">{o.description}</span>}
                    </span>
                  </>
                )}
              </li>
            ))}
            {!results.length && <li role="presentation" className="k-mention__status">{loading ? M.mention.loading : M.mention.noResults}</li>}
          </ul>
        )}
        <span className={cx("k-sr-only")} aria-live="polite">{status || announce}</span>
      </div>
    </Field>
  );
}
