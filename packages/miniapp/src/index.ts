// کیت مینی‌اپ کاشی برای تلگرام و بله.
// یک API برای هر دو پیام‌رسان: تم پیام‌رسان روی توکن‌های کاشی، فاصلهٔ امن، دکمهٔ اصلی و بازگشت، لرزش و پنجره‌های پیام.
// بیرون از پیام‌رسان (مرورگر معمولی) هم کار می‌کند: platform می‌شود "web" و هر چیزی که پیام‌رسان ندارد، جایگزین مرورگری می‌گیرد.

export type Platform = "telegram" | "bale" | "web";

/** رنگ‌های پیام‌رسان؛ همه اختیاری و #RRGGBB */
export interface ThemeParams {
  bg_color?: string;
  text_color?: string;
  hint_color?: string;
  link_color?: string;
  button_color?: string;
  button_text_color?: string;
  secondary_bg_color?: string;
  header_bg_color?: string;
  bottom_bar_bg_color?: string;
  accent_text_color?: string;
  section_bg_color?: string;
  section_header_text_color?: string;
  section_separator_color?: string;
  subtitle_text_color?: string;
  destructive_text_color?: string;
}

export interface MiniAppUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
  allows_write_to_pm?: boolean;
  is_premium?: boolean;
}

export interface Insets { top?: number; bottom?: number; left?: number; right?: number }

type Fn = (...a: any[]) => unknown;
interface NativeButton {
  isVisible?: boolean;
  show(): unknown;
  hide(): unknown;
  onClick(cb: Fn): unknown;
  offClick(cb: Fn): unknown;
}
interface NativeMainButton extends NativeButton {
  setText?(text: string): unknown;
  setParams?(p: Record<string, unknown>): unknown;
  enable?(): unknown;
  disable?(): unknown;
  showProgress?(leaveActive?: boolean): unknown;
  hideProgress?(): unknown;
}

/** بخشی از Telegram.WebApp و Bale.WebApp که کیت به آن تکیه می‌کند */
export interface WebAppLike {
  initData: string;
  initDataUnsafe?: { user?: MiniAppUser; start_param?: string; chat_type?: string; auth_date?: number };
  version?: string;
  platform?: string;
  colorScheme?: "light" | "dark";
  themeParams?: ThemeParams;
  viewportHeight?: number;
  viewportStableHeight?: number;
  safeAreaInset?: Insets;
  contentSafeAreaInset?: Insets;
  ready?(): unknown;
  expand?(): unknown;
  close?(): unknown;
  onEvent?(event: string, cb: Fn): unknown;
  offEvent?(event: string, cb: Fn): unknown;
  MainButton?: NativeMainButton;
  BackButton?: NativeButton;
  SettingsButton?: NativeButton;
  HapticFeedback?: {
    impactOccurred(style: string): unknown;
    notificationOccurred(type: string): unknown;
    selectionChanged(): unknown;
  };
  showAlert?(message: string, cb?: Fn): unknown;
  showConfirm?(message: string, cb: (ok: boolean) => void): unknown;
  enableClosingConfirmation?(): unknown;
  disableClosingConfirmation?(): unknown;
  setHeaderColor?(color: string): unknown;
  setBackgroundColor?(color: string): unknown;
  openLink?(url: string, options?: Record<string, unknown>): unknown;
}

/**
 * پیام‌رسانی که صفحه در آن باز شده. اسکریپت هر دو پیام‌رسان شیء WebApp را حتی بیرون از آن‌ها هم می‌سازد،
 * پس معیار، initData غیرخالی است (فقط وقتی پیام‌رسان صفحه را باز کرده پر است).
 */
export function detect(win: any = typeof window === "undefined" ? undefined : window): { platform: Platform; app: WebAppLike | null } {
  const bale = win?.Bale?.WebApp as WebAppLike | undefined;
  if (bale?.initData) return { platform: "bale", app: bale };
  const tg = win?.Telegram?.WebApp as WebAppLike | undefined;
  if (tg?.initData) return { platform: "telegram", app: tg };
  return { platform: "web", app: null };
}

const HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
/** رنگ‌های پیام‌رسان به متغیرهای کاشی؛ هر کلید فقط اگر رنگ معتبر #hex باشد (رنگ دلخواه وارد CSS نمی‌شود) */
const MAP: [keyof ThemeParams, string[]][] = [
  ["bg_color", ["--k-bg-primary"]],
  ["secondary_bg_color", ["--k-bg-secondary", "--k-bg-muted"]],
  ["section_bg_color", ["--k-bg-elevated", "--k-bg-raised"]],
  ["text_color", ["--k-text-primary"]],
  ["subtitle_text_color", ["--k-text-secondary"]],
  ["hint_color", ["--k-text-tertiary", "--k-text-quaternary"]],
  ["section_separator_color", ["--k-border-secondary"]],
  ["destructive_text_color", ["--k-text-error"]],
];
const BRAND: [keyof ThemeParams, string[]][] = [
  ["button_color", ["--k-bg-brand", "--k-border-brand"]],
  ["button_text_color", ["--k-text-on-brand"]],
];

/**
 * متغیرهای CSS کاشی از رنگ‌های پیام‌رسان. brand: رنگ دکمهٔ پیام‌رسان رنگ برند هم بشود (پیش‌فرض true)،
 * تا دکمه‌های کاشی با دکمه‌های خود تلگرام یا بله یکی باشند.
 */
export function themeVars(params: ThemeParams | undefined, { brand = true }: { brand?: boolean } = {}): Record<string, string> {
  const out: Record<string, string> = {};
  if (!params) return out;
  for (const [key, vars] of brand ? [...MAP, ...BRAND] : MAP) {
    const v = params[key];
    if (typeof v === "string" && HEX.test(v)) for (const name of vars) out[name] = v;
  }
  const accent = [params.accent_text_color, params.link_color].find((v) => typeof v === "string" && HEX.test(v));
  if (accent && brand) out["--k-text-brand"] = accent;
  if (brand && out["--k-bg-brand"]) {
    out["--k-bg-brand-hover"] = `color-mix(in srgb, ${out["--k-bg-brand"]}, #000 12%)`;
    out["--k-bg-brand-subtle"] = `color-mix(in srgb, ${out["--k-bg-brand"]} 14%, transparent)`;
  }
  return out;
}

export interface ConnectOptions {
  /** مینی‌اپ تمام‌قد باز شود @default true */
  expand?: boolean;
  /** رنگ‌ها و حالت تیره و روشن از پیام‌رسان @default true */
  theme?: boolean;
  /** رنگ دکمهٔ پیام‌رسان رنگ برند کاشی شود؛ false یعنی برند خودتان بماند @default true */
  brand?: boolean;
  /** هنگام بستن، پیام‌رسان تأیید بخواهد (مثلاً فرم نیمه‌کاره) @default false */
  closingConfirmation?: boolean;
  /** عنصری که متغیرها و data-theme رویش می‌نشیند @default document.documentElement */
  root?: HTMLElement;
  /** برای تست؛ پیش‌فرض window */
  window?: any;
}

export interface MainButtonParams {
  text: string;
  onClick: () => void;
  disabled?: boolean;
  /** چرخندهٔ بارگذاری روی دکمه */
  loading?: boolean;
}
export interface MainButtonHandle {
  update(p: Partial<MainButtonParams>): void;
  remove(): void;
}

export interface MiniApp {
  platform: Platform;
  /** شیء خام پیام‌رسان (Telegram.WebApp یا Bale.WebApp)؛ در مرورگر null */
  app: WebAppLike | null;
  /** کاربر از initDataUnsafe؛ فقط برای نمایش. برای هر کار حساس initData را در سرور اعتبارسنجی کنید */
  user: MiniAppUser | null;
  startParam: string | null;
  /** رشتهٔ امضاشده برای فرستادن به سرور (validateInitData در @kashi-ui/miniapp/server) */
  initData: string;
  colorScheme: "light" | "dark";
  supports(feature: "mainButton" | "backButton" | "settingsButton" | "haptic" | "popup"): boolean;
  /** دکمهٔ اصلی پایین پیام‌رسان؛ اگر پیام‌رسان ندارد (بله، مرورگر) null و باید دکمهٔ خودتان را نشان دهید */
  mainButton(p: MainButtonParams): MainButtonHandle | null;
  /** دکمهٔ بازگشت بالای پیام‌رسان؛ تابع برمی‌گرداند که آن را برمی‌دارد، یا null اگر نیست */
  backButton(onBack: () => void): (() => void) | null;
  haptic: {
    impact(style?: "light" | "medium" | "heavy" | "rigid" | "soft"): void;
    notify(type: "success" | "warning" | "error"): void;
    select(): void;
  };
  alert(message: string): Promise<void>;
  confirm(message: string): Promise<boolean>;
  close(): void;
  /** با هر تغییر تم یا اندازه صدا زده می‌شود؛ تابع لغو برمی‌گرداند */
  subscribe(listener: () => void): () => void;
  /** شنونده‌ها برداشته و متغیرهای CSS پاک می‌شوند */
  disconnect(): void;
}

const call = (fn: (() => unknown) | undefined) => {
  try { fn?.(); } catch { /* نسخهٔ قدیمی پیام‌رسان این متد را ندارد */ }
};

/**
 * به پیام‌رسان وصل می‌شود: ready و expand، تم و حالت تیره، فاصلهٔ امن و ارتفاع صفحه را روی ریشه می‌گذارد و با هر تغییر
 * به‌روز می‌کند. بیرون از پیام‌رسان هم امن است و فقط data-miniapp="web" می‌گذارد.
 *
 * متغیرهای CSS: --k-miniapp-height، --k-miniapp-safe-top/right/bottom/left (فاصلهٔ امن دستگاه به‌اضافهٔ نوار پیام‌رسان).
 */
export function connect(options: ConnectOptions = {}): MiniApp {
  const { expand = true, theme = true, brand = true, closingConfirmation = false } = options;
  const win = options.window ?? (typeof window === "undefined" ? undefined : window);
  const { platform, app } = detect(win);
  const root: HTMLElement | undefined = options.root ?? win?.document?.documentElement;
  const listeners = new Set<() => void>();
  const set = new Set<string>();
  const themeBefore = root?.getAttribute?.("data-theme") ?? null;

  const paint = () => {
    if (!root) return;
    root.setAttribute("data-miniapp", platform);
    if (!app) return;
    const vars: Record<string, string> = theme ? themeVars(app.themeParams, { brand }) : {};
    const safe = app.safeAreaInset ?? {}, content = app.contentSafeAreaInset ?? {};
    for (const side of ["top", "right", "bottom", "left"] as const) {
      const px = (safe[side] ?? 0) + (content[side] ?? 0);
      if (px > 0 || app.safeAreaInset) vars[`--k-miniapp-safe-${side}`] = `${px}px`;
    }
    const h = app.viewportStableHeight || app.viewportHeight;
    if (h) vars["--k-miniapp-height"] = `${h}px`;
    for (const name of set) if (!(name in vars)) root.style.removeProperty(name);
    set.clear();
    for (const [name, v] of Object.entries(vars)) {
      root.style.setProperty(name, v);
      set.add(name);
    }
    if (theme && app.colorScheme) root.setAttribute("data-theme", app.colorScheme);
    for (const l of listeners) l();
  };

  const EVENTS = ["themeChanged", "viewportChanged", "safeAreaChanged", "contentSafeAreaChanged"];
  if (app) {
    call(() => app.ready?.());
    if (expand) call(() => app.expand?.());
    if (closingConfirmation) call(() => app.enableClosingConfirmation?.());
    for (const e of EVENTS) call(() => app.onEvent?.(e, paint));
  }
  paint();

  const vibrate = (pattern: number | number[]) => {
    try { win?.navigator?.vibrate?.(pattern); } catch { /* مرورگر لرزش ندارد */ }
  };

  const mini: MiniApp = {
    platform,
    app,
    user: app?.initDataUnsafe?.user ?? null,
    startParam: app?.initDataUnsafe?.start_param ?? null,
    initData: app?.initData ?? "",
    get colorScheme() {
      if (app?.colorScheme) return app.colorScheme;
      return win?.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
    },
    supports(feature) {
      if (!app) return false;
      if (feature === "mainButton") return !!app.MainButton;
      if (feature === "backButton") return !!app.BackButton;
      if (feature === "settingsButton") return !!app.SettingsButton;
      if (feature === "haptic") return !!app.HapticFeedback;
      return typeof app.showAlert === "function";
    },
    mainButton(p) {
      const b = app?.MainButton;
      if (!b) return null;
      let cur = { ...p };
      const handler = () => cur.onClick();
      const apply = () => {
        // hideProgress در تلگرام دکمه را فعال می‌کند؛ پس اول می‌آید تا disabled بماند
        if (!cur.loading) call(() => b.hideProgress?.());
        // متن خالی یا بیش از ۶۴ نویسه در تلگرام خطا می‌دهد؛ نباید برنامه را بیندازد
        if (b.setParams) call(() => b.setParams!({ text: cur.text, is_active: !cur.disabled, is_visible: true }));
        else {
          call(() => b.setText?.(cur.text));
          call(() => (cur.disabled ? b.disable?.() : b.enable?.()));
          call(() => b.show());
        }
        if (cur.loading) call(() => b.showProgress?.(false));
      };
      b.onClick(handler);
      apply();
      return {
        update(next) {
          cur = { ...cur, ...next };
          apply();
        },
        remove() {
          b.offClick(handler);
          call(() => b.hideProgress?.());
          call(() => b.hide());
        },
      };
    },
    backButton(onBack) {
      const b = app?.BackButton;
      if (!b) return null;
      const handler = () => onBack();
      b.onClick(handler);
      call(() => b.show());
      return () => {
        b.offClick(handler);
        call(() => b.hide());
      };
    },
    haptic: {
      impact(style = "light") {
        if (app?.HapticFeedback) call(() => app.HapticFeedback!.impactOccurred(style));
        else vibrate(style === "heavy" || style === "rigid" ? 20 : 10);
      },
      notify(type) {
        if (app?.HapticFeedback) call(() => app.HapticFeedback!.notificationOccurred(type));
        else vibrate(type === "success" ? 15 : [15, 60, 15]);
      },
      select() {
        if (app?.HapticFeedback) call(() => app.HapticFeedback!.selectionChanged());
        else vibrate(5);
      },
    },
    alert(message) {
      return new Promise((resolve) => {
        if (app?.showAlert) {
          try { app.showAlert(message, () => resolve()); return; } catch { /* نسخهٔ قدیمی */ }
        }
        win?.alert?.(message);
        resolve();
      });
    },
    confirm(message) {
      return new Promise((resolve) => {
        if (app?.showConfirm) {
          try { app.showConfirm(message, (ok) => resolve(!!ok)); return; } catch { /* نسخهٔ قدیمی */ }
        }
        resolve(!!win?.confirm?.(message));
      });
    },
    close() {
      if (app?.close) call(() => app.close!());
      else win?.history?.back?.();
    },
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    disconnect() {
      if (app) {
        for (const e of EVENTS) call(() => app.offEvent?.(e, paint));
        if (closingConfirmation) call(() => app.disableClosingConfirmation?.());
      }
      if (root) {
        for (const name of set) root.style.removeProperty(name);
        root.removeAttribute("data-miniapp");
        if (theme && app?.colorScheme) {
          if (themeBefore === null) root.removeAttribute("data-theme");
          else root.setAttribute("data-theme", themeBefore);
        }
      }
      set.clear();
      listeners.clear();
    },
  };
  return mini;
}

let shared: MiniApp | null = null;
/** یک اتصال مشترک برای کل برنامه (همان connect، فقط یک بار) */
export function miniApp(options?: ConnectOptions): MiniApp {
  shared ??= connect(options);
  return shared;
}

const SCRIPTS: [RegExp, (w: any) => unknown][] = [
  [/telegram-web-app\.js/, (w) => w?.Telegram?.WebApp],
  [/tapi\.bale\.ai\/miniapp\.js/, (w) => w?.Bale?.WebApp],
];

/**
 * اسکریپت پیام‌رسان‌ها را می‌شود async گذاشت (telegram.org در ایران فیلتر است و سرور بله بیرون از ایران کند؛ اسکریپت
 * همگام صفحه را معطل می‌کرد). این تابع صبر می‌کند تا اسکریپت پیام‌رسانی که در صفحه هست بار شود و پیام‌رسانش را پیدا کند،
 * یا تا رویداد load پنجره (همهٔ اسکریپت‌ها بار شده یا خطا داده‌اند)، حداکثر timeout میلی‌ثانیه؛ بعد مثل miniApp() وصل می‌شود.
 */
export function waitForMiniApp(options: ConnectOptions & { timeout?: number } = {}): Promise<MiniApp> {
  const win = options.window ?? (typeof window === "undefined" ? undefined : window);
  const doc = win?.document;
  if (shared || !doc) return Promise.resolve(miniApp(options));
  const pending = [...doc.querySelectorAll("script[src]")]
    .map((s: any) => ({ s, ready: SCRIPTS.find(([re]) => re.test(s.src))?.[1] }))
    .filter((x) => x.ready && !x.ready(win));
  if (!pending.length || detect(win).app) return Promise.resolve(miniApp(options));
  // اسکریپت async پیش از رویداد load پنجره یا بار می‌شود یا خطا می‌دهد؛ اگر load گذشته، چیزی برای صبر نیست
  // (گوش دادن به خطای خود اسکریپت کافی نبود: اسکریپتی که زود خطا داده، دیگر رویدادی نمی‌فرستد)
  if (doc.readyState === "complete") return Promise.resolve(miniApp(options));
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      win.removeEventListener?.("load", finish);
      for (const { s } of pending) s.removeEventListener?.("load", early);
      resolve(miniApp(options));
    };
    // اسکریپتی که بار شد و پیام‌رسانش را پیدا کرد، زودتر از load پنجره تمامش می‌کند
    const early = () => { if (detect(win).app) finish(); };
    for (const { s } of pending) s.addEventListener("load", early, { once: true });
    win.addEventListener?.("load", finish, { once: true });
    const timer = setTimeout(finish, options.timeout ?? 3000);
  });
}
