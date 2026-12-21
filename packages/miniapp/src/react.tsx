"use client";
// اتصال React کیت مینی‌اپ: useMiniApp، دکمهٔ اصلی با جایگزین کاشی، دکمهٔ بازگشت و لرزش.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { waitForMiniApp, type ConnectOptions, type MiniApp } from "./index.js";

const none = () => () => {};

/**
 * اتصال مشترک به تلگرام یا بله (یا مرورگر)؛ اگر اسکریپت پیام‌رسان async است، صبر می‌کند تا بار شود. در سرور و اولین رندر null است تا HTML سرور و مرورگر یکی بماند؛
 * پس از hydrate شیء MiniApp می‌آید و با تغییر تم یا اندازه دوباره رندر می‌شود.
 */
export function useMiniApp(options?: ConnectOptions): MiniApp | null {
  const [app, setApp] = useState<MiniApp | null>(null);
  useEffect(() => {
    let live = true;
    waitForMiniApp(options).then((m) => live && setApp(m));
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const version = useRef(0);
  const subscribe = useCallback((cb: () => void) => (app ? app.subscribe(() => { version.current++; cb(); }) : none()), [app]);
  useSyncExternalStore(
    subscribe,
    () => version.current,
    () => 0,
  );
  return app;
}

export interface MainButtonProps {
  children: string;
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  /**
   * جایی که پیام‌رسان دکمهٔ اصلی ندارد (بله، مرورگر) دکمهٔ کاشی پایین صفحه نشان داده شود @default true
   * (به استایل @kashi-ui/miniapp/style.css نیاز دارد)
   */
  fallback?: boolean;
}

/** دکمهٔ اصلی پایین مینی‌اپ: در تلگرام دکمهٔ خود پیام‌رسان، جای دیگر دکمهٔ اصلی کاشی چسبیده به پایین */
export function MainButton({ children, onClick, disabled, loading, fallback = true }: MainButtonProps) {
  const app = useMiniApp();
  const click = useRef(onClick);
  click.current = onClick;
  const handle = useRef<ReturnType<MiniApp["mainButton"]>>(null);
  const native = !!app?.supports("mainButton");
  useEffect(() => {
    if (!app || !native) return;
    handle.current = app.mainButton({ text: children, onClick: () => click.current(), disabled, loading });
    return () => {
      handle.current?.remove();
      handle.current = null;
    };
  }, [app, native]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    handle.current?.update({ text: children, disabled, loading });
  }, [children, disabled, loading]);
  if (native || !fallback || !app) return null;
  return (
    <div className="k-miniapp-bar">
      <button
        type="button"
        className="k-btn k-btn--primary k-btn--lg k-miniapp-bar__button"
        aria-disabled={disabled || loading || undefined}
        aria-busy={loading || undefined}
        onClick={() => {
          if (disabled || loading) return;
          app.haptic.impact("light");
          onClick();
        }}
      >
        {loading && <span className="k-spinner" aria-hidden="true" />}
        {children}
      </button>
    </div>
  );
}

/** دکمهٔ بازگشت بالای مینی‌اپ تا وقتی این کامپوننت در صفحه است. در مرورگر چیزی نشان نمی‌دهد (مرورگر دکمهٔ خودش را دارد). */
export function BackButton({ onBack }: { onBack: () => void }) {
  const app = useMiniApp();
  const back = useRef(onBack);
  back.current = onBack;
  useEffect(() => {
    if (!app) return;
    const off = app.backButton(() => back.current());
    return () => off?.();
  }, [app]);
  return null;
}

/** لرزش: در پیام‌رسان HapticFeedback، در مرورگر Vibration API (اگر باشد) */
export function useHaptic() {
  const app = useMiniApp();
  return app?.haptic ?? { impact() {}, notify() {}, select() {} };
}
