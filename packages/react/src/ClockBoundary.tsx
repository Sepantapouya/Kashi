import { useSyncExternalStore, type ReactNode } from "react";

const never = () => () => {};

/**
 * HTML سرور (یا سایت ایستا که روزها پیش ساخته شده) با ساعت و منطقهٔ زمانی دیگری رندر شده است: «امروز»، نوبت‌های گذشته یا ماه جاری در
 * مرورگر فرق می‌کند و React خطای hydration می‌داد یا نشانهٔ «امروز» روی روز اشتباه می‌ماند.
 * هنگام hydrate همان HTML سرور دست‌نخورده می‌ماند و بلافاصله بعد، محتوا با ساعت مرورگر ساخته می‌شود. بیرون از hydrate هیچ اثری ندارد.
 * @param fixed ساعت را استفاده‌کننده داده است؛ خروجی سرور و مرورگر یکی است
 */
export function ClockBoundary({ children, fixed }: { children: ReactNode; fixed?: boolean }) {
  const live = useSyncExternalStore(never, () => true, () => false);
  if (live || fixed) return <>{children}</>;
  if (typeof window === "undefined") return <div style={{ display: "contents" }}>{children}</div>;
  return <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />;
}
