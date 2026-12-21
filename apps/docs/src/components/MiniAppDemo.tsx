// نمونهٔ زندهٔ کیت مینی‌اپ (/demo/miniapp/): یک سفارش کوچک قهوه. در تلگرام و بله با تم، دکمهٔ اصلی و بازگشت پیام‌رسان،
// و در مرورگر با دکمهٔ اصلی کاشی. همهٔ رنگ‌ها از توکن‌های کاشی‌اند، پس تم پیام‌رسان خودکار رویشان می‌نشیند.
import { useState } from "react";
import { Alert, Badge, Card, CardBody, CardDescription, CardTitle, NumberInput } from "@kashi-ui/react";
import { BackButton, MainButton, useHaptic, useMiniApp } from "@kashi-ui/miniapp/react";
import { formatMoney } from "@kashi-ui/persian";

const MENU = [
  { id: "espresso", name: "اسپرسو", note: "دوبل، عربیکا", price: 95_000 },
  { id: "latte", name: "لاته", note: "شیر تازه، فوم نرم", price: 135_000 },
  { id: "cake", name: "کیک هویج", note: "تازهٔ امروز", price: 110_000 },
];
const PLATFORM = { telegram: "تلگرام", bale: "بله", web: "مرورگر" } as const;

export default function MiniAppDemo() {
  const app = useMiniApp();
  const haptic = useHaptic();
  const [cart, setCart] = useState<Record<string, number>>({ latte: 1 });
  const [step, setStep] = useState<"menu" | "review" | "done">("menu");
  const [sending, setSending] = useState(false);
  const total = MENU.reduce((s, m) => s + (cart[m.id] ?? 0) * m.price, 0);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  const submit = async () => {
    if (!app) return;
    if (!(await app.confirm(`سفارش ${formatMoney(total)} ثبت شود؟`))) return;
    setSending(true);
    // در برنامهٔ واقعی: app.initData به سرور می‌رود و validateInitData آن را بررسی می‌کند
    await new Promise((r) => setTimeout(r, 900));
    setSending(false);
    haptic.notify("success");
    setStep("done");
  };

  return (
    <main className="k-miniapp" style={{ display: "grid", gap: "var(--k-space-4)", alignContent: "start", maxInlineSize: "32rem", marginInline: "auto" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--k-space-2)", paddingBlockStart: "var(--k-space-4)" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "var(--k-text-xl)" }}>{app?.user?.first_name ? `سلام ${app.user.first_name}` : "کافهٔ کاشی"}</h1>
          <p style={{ margin: 0, color: "var(--k-text-tertiary)", fontSize: "var(--k-text-sm)" }}>نمونهٔ مینی‌اپ ساخته‌شده با کاشی</p>
        </div>
        {app && <Badge tone="brand" dot>{PLATFORM[app.platform]}</Badge>}
      </header>

      {step === "menu" && MENU.map((m) => (
        <Card key={m.id}>
          <CardBody style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--k-space-3)" }}>
            <div>
              <CardTitle>{m.name}</CardTitle>
              <CardDescription>{m.note} · {formatMoney(m.price)}</CardDescription>
            </div>
            <div style={{ inlineSize: "8.5rem" }}>
              <NumberInput
                label={`تعداد ${m.name}`}
                min={0}
                max={9}
                value={cart[m.id] ?? 0}
                onChange={(v) => {
                  haptic.select();
                  setCart((c) => ({ ...c, [m.id]: v ?? 0 }));
                }}
              />
            </div>
          </CardBody>
        </Card>
      ))}

      {step === "review" && (
        <>
          <BackButton onBack={() => setStep("menu")} />
          <Card>
            <CardBody>
              <CardTitle>سفارش شما</CardTitle>
              {MENU.filter((m) => cart[m.id]).map((m) => (
                <p key={m.id} style={{ display: "flex", justifyContent: "space-between", margin: "var(--k-space-2) 0 0" }}>
                  <span>{m.name} × {(cart[m.id] ?? 0).toLocaleString("fa-IR")}</span>
                  <span>{formatMoney(m.price * (cart[m.id] ?? 0))}</span>
                </p>
              ))}
              <p style={{ display: "flex", justifyContent: "space-between", margin: "var(--k-space-3) 0 0", fontWeight: "var(--k-weight-semibold)" }}>
                <span>جمع</span><span>{formatMoney(total)}</span>
              </p>
            </CardBody>
          </Card>
          {app?.platform === "web" && <Alert tone="info" title="بیرون از پیام‌رسان">این صفحه را در تلگرام یا بله باز کنید تا تم، دکمهٔ اصلی و دکمهٔ بازگشت پیام‌رسان را ببینید.</Alert>}
        </>
      )}

      {step === "done" && (
        <Alert tone="success" title="سفارش ثبت شد">نمونه است؛ سفارشی واقعاً فرستاده نشد.</Alert>
      )}

      {step === "menu" && <MainButton onClick={() => setStep("review")} disabled={count === 0}>{count ? `ادامه، ${formatMoney(total)}` : "یک مورد انتخاب کنید"}</MainButton>}
      {step === "review" && <MainButton onClick={submit} loading={sending}>ثبت سفارش</MainButton>}
      {step === "done" && <MainButton onClick={() => { setCart({}); setStep("menu"); }}>سفارش تازه</MainButton>}
    </main>
  );
}
