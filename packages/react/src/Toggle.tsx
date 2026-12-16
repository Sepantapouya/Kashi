"use client";

import { Children, createContext, isValidElement, useContext, useEffect, useRef, useState, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx.js";
import { rovingKeyDown, syncRoving } from "./roving.js";

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "value"> {
  /** روشن یا خاموش (کنترل‌شده) */
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  size?: "sm" | "md";
  /** «outline» با قاب، مثل دکمه‌ای تنها کنار فیلد */
  variant?: "ghost" | "outline";
  /** آیکون بدون متن؛ aria-label لازم است */
  iconOnly?: boolean;
  /** فقط داخل ToggleGroup: کلید این دکمه */
  value?: string;
}

interface GroupCtx {
  isOn: (value: string) => boolean;
  toggle: (value: string) => void;
  size: "sm" | "md";
  disabled?: boolean;
}
const ToggleGroupContext = createContext<GroupCtx | null>(null);

/**
 * دکمهٔ تغییر وضعیت، مثل «پررنگ» در نوار ابزار: با هر کلیک روشن یا خاموش می‌شود و aria-pressed وضعیت را می‌گوید.
 * برچسب دکمه نباید با وضعیت عوض شود («پررنگ» بماند، نه «پررنگ نکن»).
 */
export function Toggle({ pressed, defaultPressed = false, onPressedChange, size, variant = "ghost", iconOnly, value, className, disabled, onClick, children, ...rest }: ToggleProps) {
  const group = useContext(ToggleGroupContext);
  const [inner, setInner] = useState(defaultPressed);
  const inGroup = !!group && value !== undefined;
  const on = inGroup ? group.isOn(value) : (pressed ?? inner);
  const s = size ?? group?.size ?? "md";
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled || group?.disabled}
      data-value={value}
      className={cx("k-toggle", s === "sm" && "k-toggle--sm", variant === "outline" && "k-toggle--outline", iconOnly && "k-toggle--icon", className)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (inGroup) group.toggle(value);
        else {
          if (pressed === undefined) setInner(!on);
          onPressedChange?.(!on);
        }
      }}
      {...rest}
    >
      {children}
    </button>
  );
}

interface GroupBase extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** نام گروه برای صفحه‌خوان، مثل «قالب‌بندی متن» */
  "aria-label"?: string;
  size?: "sm" | "md";
  /** «attached» دکمه‌ها را در یک قاب کنار هم می‌گذارد */
  variant?: "separate" | "attached";
  orientation?: "horizontal" | "vertical";
  disabled?: boolean;
  children: ReactNode;
}
export interface ToggleGroupSingleProps extends GroupBase {
  /** «single»: حداکثر یکی روشن (مثل چیدمان راست/وسط/چپ)؛ با کلیک دوباره خاموش می‌شود مگر required */
  type: "single";
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
  /** همیشه یکی روشن بماند */
  required?: boolean;
}
export interface ToggleGroupMultipleProps extends GroupBase {
  /** «multiple»: هر تعداد با هم، مثل پررنگ + کج + زیرخط */
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  required?: never;
}
export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

/**
 * گروه دکمه‌های تغییر وضعیت با role="group": فقط یکی از دکمه‌ها در Tab است و کلیدهای جهت (با رعایت RTL)
 * بینشان می‌روند. هر فرزند یک <Toggle value="…"> است.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const { type, size = "md", variant = "separate", orientation = "horizontal", disabled, className, children, onKeyDown, onFocus, ...rest } = props;
  const domRest = { ...rest } as Record<string, unknown>;
  for (const k of ["value", "defaultValue", "onChange", "required"]) delete domRest[k];
  const [inner, setInner] = useState<string[]>(() => {
    const d = props.defaultValue;
    return d === undefined || d === null ? [] : Array.isArray(d) ? d : [d];
  });
  const controlled = props.value !== undefined;
  const current: string[] = controlled ? (Array.isArray(props.value) ? props.value : props.value === null ? [] : [props.value as string]) : inner;
  const root = useRef<HTMLDivElement>(null);

  const toggle = (v: string) => {
    let next: string[];
    if (type === "single") next = current.includes(v) ? (props.required ? current : []) : [v];
    else next = current.includes(v) ? current.filter((x) => x !== v) : [...current, v];
    if (!controlled) setInner(next);
    if (type === "single") (props.onChange as ((v: string | null) => void) | undefined)?.(next[0] ?? null);
    else (props.onChange as ((v: string[]) => void) | undefined)?.(next);
  };

  // داخل Toolbar، خود نوار پیمایش را برای همهٔ کنترل‌ها یک‌جا انجام می‌دهد
  const inToolbar = () => !!root.current?.parentElement?.closest("[role=toolbar]");
  useEffect(() => {
    if (!inToolbar()) syncRoving(root.current, root.current?.querySelector<HTMLElement>('[aria-pressed="true"]'), "button.k-toggle:not([disabled])");
  });

  return (
    <ToggleGroupContext.Provider value={{ isOn: (v) => current.includes(v), toggle, size, disabled }}>
      <div
        ref={root}
        role="group"
        aria-orientation={orientation === "vertical" ? "vertical" : undefined}
        className={cx("k-toggle-group", variant === "attached" && "k-toggle-group--attached", orientation === "vertical" && "k-toggle-group--vertical", className)}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented && !inToolbar()) rovingKeyDown(e, root.current, { orientation, selector: "button.k-toggle:not([disabled])" });
        }}
        onFocus={(e) => {
          onFocus?.(e);
          if (!inToolbar() && (e.target as HTMLElement).matches("button.k-toggle")) syncRoving(root.current, e.target as HTMLElement, "button.k-toggle:not([disabled])");
        }}
        {...domRest}
      >
        {Children.map(children, (c) => (isValidElement(c) ? c : c))}
      </div>
    </ToggleGroupContext.Provider>
  );
}
