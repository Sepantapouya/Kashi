"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { PLATE_LETTERS, formatPlate, isValidPlate, onlyDigits, plateColor, plateLetterFromKey, plateLetterLabel, plateType, toFaDigits, type Plate } from "@kashi-ui/persian";
import { Field, describedBy } from "./Field.js";
import { useMessages } from "./KashiProvider.js";
import { faInvalid, faPlate } from "@kashi-ui/persian";
import { useFormReset } from "./utils.js";

export interface PlateInputProps {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  value?: Plate;
  defaultValue?: Partial<Plate>;
  onChange?: (plate: Plate, valid: boolean) => void;
  /** با name، چهار فیلد پنهان name_first، name_letter، name_middle و name_region */
  name?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  /** @default "پلاک خودرو معتبر نیست." */
  invalidMessage?: ReactNode;
  labels?: { first?: string; letter?: string; middle?: string; region?: string };
}

const EMPTY: Plate = { first: "", letter: "", middle: "", region: "" };

/**
 * پلاک خودروی ایران با ظاهر واقعی: دو رقم، حرف، سه رقم و کد استان.
 * با پر شدن هر بخش فوکوس خودکار به بخش بعد می‌رود و Backspace در بخش خالی به قبلی برمی‌گردد.
 * حرف با فهرست شبکه‌ای کاشی انتخاب می‌شود (listbox با کیبورد کامل)، یا با تایپ مستقیم همان حرف روی خانهٔ حرف.
 */
export function PlateInput({
  label, hint, error, value, defaultValue, onChange, name, disabled, id, className,
  invalidMessage, labels = {},
}: PlateInputProps) {
  const M = useMessages({ invalid: faInvalid, plate: faPlate });
  invalidMessage ??= M.invalid.plate;
  const autoId = useId();
  const groupId = id ?? autoId;
  // برچسب به اولین بخش وصل است تا کلیک روی آن فوکوس بدهد
  const firstId = `${groupId}-first`;
  const { first = M.plate.first, letter = M.plate.letter, middle = M.plate.middle, region = M.plate.region } = labels;
  const [inner, setInner] = useState<Plate>({ ...EMPTY, ...defaultValue });
  const plate = value ?? inner;
  const [touched, setTouched] = useState(false);
  const [draft, setDraft] = useState<{ key: string; text: string } | null>(null);
  const refs = [useRef<HTMLInputElement>(null), useRef<HTMLButtonElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];
  const pickerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  useFormReset(pickerRef, () => { setInner(inner); setDraft(null); setTouched(false); setOpen(false); });
  const listId = `${groupId}-letters`;
  const complete = plate.first.length === 2 && plate.letter && plate.middle.length === 3 && plate.region.length === 2;
  const valid = isValidPlate(plate);
  const showInvalid = (touched || complete) && Object.values(plate).some(Boolean) && !valid;

  const set = (patch: Partial<Plate>) => {
    const next = { ...plate, ...patch };
    if (value === undefined) setInner(next);
    onChange?.(next, isValidPlate(next));
  };

  // ---- انتخابگر حرف
  const openList = () => {
    if (disabled) return;
    setActive(Math.max(0, (PLATE_LETTERS as readonly string[]).indexOf(plate.letter)));
    setOpen(true);
  };
  const closeList = (focusButton = true) => {
    setOpen(false);
    if (focusButton) refs[1].current?.focus();
  };
  const pickLetter = (l: string) => {
    set({ letter: l });
    setOpen(false);
    refs[2].current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    const outside = (e: PointerEvent) => {
      if (!pickerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  const onButtonKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openList();
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      if (plate.letter) set({ letter: "" });
      else if (e.key === "Backspace") refs[0].current?.focus();
    } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const l = plateLetterFromKey(e.key);
      if (l) {
        e.preventDefault();
        pickLetter(l);
      }
    }
  };
  const onListKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = PLATE_LETTERS.length, cols = 6;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const move = (to: number) => {
      e.preventDefault();
      setActive(Math.min(n - 1, Math.max(0, to)));
    };
    switch (e.key) {
      case "ArrowRight": return move(active + (rtl ? -1 : 1));
      case "ArrowLeft": return move(active + (rtl ? 1 : -1));
      case "ArrowDown": return move(active + cols);
      case "ArrowUp": return move(active - cols);
      case "Home": return move(0);
      case "End": return move(n - 1);
      case "Enter":
      case " ":
        e.preventDefault();
        return pickLetter(PLATE_LETTERS[active]);
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        return closeList();
      case "Tab":
        return setOpen(false);
      default: {
        const l = !e.ctrlKey && !e.metaKey && !e.altKey ? plateLetterFromKey(e.key) : null;
        if (l) {
          e.preventDefault();
          pickLetter(l);
        }
      }
    }
  };
  const describe = (l: string) => {
    const c = M.plate.colors[plateColor(l)];
    return c ? `${plateLetterLabel(l)}، ${c}` : plateLetterLabel(l);
  };

  const commitSeg = (key: "first" | "middle" | "region", len: number, idx: number, text: string) => {
    setDraft(null);
    const all = onlyDigits(text);
    const d = all.slice(0, len);
    // تایپ سریع یا چسباندن: رقم‌های اضافه به بخش عددی بعدی می‌روند
    if (key === "middle" && all.length > len) set({ middle: d, region: (plate.region + all.slice(len)).slice(0, 2) });
    else set({ [key]: d });
    if (d.length === len) refs[idx + 1]?.current?.focus();
  };

  const seg = (key: "first" | "middle" | "region", len: number, idx: number, aria: string, cls = "") => (
    <input
      ref={refs[idx] as React.RefObject<HTMLInputElement>}
      id={idx === 0 ? firstId : undefined}
      className={`k-plate__seg ${cls}`}
      inputMode="numeric"
      autoComplete="off"
      aria-label={aria}
      disabled={disabled}
      placeholder={toFaDigits("0".repeat(len))}
      value={draft?.key === key ? draft.text : toFaDigits(plate[key])}
      onChange={(e) => {
        if ((e.nativeEvent as InputEvent).isComposing) {
          // کیبورد هنوز متن را ثبت نکرده؛ بازنویسی فیلد رقم‌ها را تکرار می‌کند
          setDraft({ key, text: e.target.value });
          set({ [key]: onlyDigits(e.target.value).slice(0, len) });
        } else commitSeg(key, len, idx, e.target.value);
      }}
      onCompositionEnd={(e) => commitSeg(key, len, idx, e.currentTarget.value)}
      onKeyDown={(e) => {
        if (e.key === "Backspace" && !plate[key]) refs[idx - 1]?.current?.focus();
      }}
    />
  );

  return (
    <Field id={firstId} label={label} hint={hint} error={error ?? (showInvalid ? invalidMessage : undefined)} className={className}>
      <div
        className="k-plate-picker"
        ref={pickerRef}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setTouched(true);
            setOpen(false);
          }
        }}
      >
        <div
          className="k-plate"
          role="group"
          id={groupId}
          aria-describedby={describedBy(firstId, hint, error ?? (showInvalid ? invalidMessage : undefined))}
          aria-label={typeof label === "string" ? label : M.plate.label}
          data-invalid={showInvalid || error ? "" : undefined}
          data-type={plateType(plate.letter)}
        >
          <span className="k-plate__flag" aria-hidden="true"><span className="k-plate__flag-colors" />I.R.<br />IRAN</span>
          {seg("first", 2, 0, first)}
          <button
            ref={refs[1] as React.RefObject<HTMLButtonElement>}
            type="button"
            className="k-plate__letter"
            aria-label={plate.letter ? `${letter}: ${describe(plate.letter)}` : letter}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            data-empty={plate.letter ? undefined : ""}
            disabled={disabled}
            onClick={() => (open ? closeList() : openList())}
            onKeyDown={onButtonKey}
          >
            {plate.letter ? plateLetterLabel(plate.letter) : "ب"}
          </button>
          {seg("middle", 3, 2, middle, "k-plate__seg--3")}
          <span className="k-plate__region">
            <span className="k-plate__region-label" aria-hidden="true">ایران</span>
            {seg("region", 2, 3, region)}
          </span>
        </div>
        {open && (
          <div
            ref={listRef}
            id={listId}
            className="k-plate__letters"
            role="listbox"
            aria-label={letter}
            tabIndex={-1}
            aria-activedescendant={`${listId}-${active}`}
            onKeyDown={onListKey}
          >
            {PLATE_LETTERS.map((l, i) => (
              <div
                key={l}
                id={`${listId}-${i}`}
                role="option"
                className="k-plate__option"
                aria-selected={l === plate.letter}
                aria-label={describe(l)}
                data-active={i === active ? "" : undefined}
                data-color={plateColor(l) === "white" ? undefined : plateColor(l)}
                onPointerDown={(e) => e.preventDefault()}
                onPointerEnter={() => setActive(i)}
                onClick={() => pickLetter(l)}
              >
                {plateLetterLabel(l)}
              </div>
            ))}
            <div className="k-plate__letters-hint" aria-hidden="true">{describe(PLATE_LETTERS[active]).replace("،", " ·")}</div>
          </div>
        )}
      </div>
      <span className="k-sr-only" aria-live="polite">{valid ? formatPlate(plate) : ""}</span>
      {name && (["first", "letter", "middle", "region"] as const).map((k) => <input key={k} type="hidden" name={`${name}_${k}`} value={plate[k]} />)}
    </Field>
  );
}
