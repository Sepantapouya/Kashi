"use client";

import { forwardRef, useMemo } from "react";
import { barcodeLayout, encodeBarcode, faBarcode, type BarcodeFormat } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useMessages } from "./KashiProvider.js";

export interface BarcodeProps {
  /** مقدار بارکد؛ برای EAN می‌توانید رقم کنترل را ندهید (۱۲ یا ۷ رقم) */
  value: string | number;
  /** «ean13» و «ean8» کد کالا؛ «code128» هر متن لاتین، مثل شمارهٔ مرسوله @default "code128" */
  format?: BarcodeFormat;
  /** پهنای باریک‌ترین خط به پیکسل @default 2 */
  moduleWidth?: number;
  /** بلندی خط‌ها به پیکسل @default 64 */
  height?: number;
  /** نوشتن مقدار زیر خط‌ها @default true */
  showText?: boolean;
  /** نام دسترس‌پذیر؛ بدون آن «بارکد …» */
  "aria-label"?: string;
  className?: string;
}

/** بارکد خطی به شکل SVG؛ ref به خود <svg> می‌رسد. همیشه تیره روی روشن و چپ‌به‌راست، تا اسکنر در هر تمی بخواند. */
export const Barcode = forwardRef<SVGSVGElement, BarcodeProps>(function Barcode({ value, format = "code128", moduleWidth = 2, height = 64, showText = true, "aria-label": label, className }, ref) {
  const M = useMessages({ barcode: faBarcode });
  const code = useMemo(() => { const c = encodeBarcode(value, format); return c && { text: c.text, ...barcodeLayout(c) }; }, [value, format]);
  if (!code) return <p className="k-hint k-hint--error">{M.barcode.invalid}</p>;
  const h = height / moduleWidth, total = h + (showText ? 10 : 0);
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" className={cx("k-barcode", className)} viewBox={`0 0 ${code.width} ${total}`} width={code.width * moduleWidth} height={total * moduleWidth} role="img" aria-label={label ?? M.barcode.label(code.text)} direction="ltr">
      <rect className="k-barcode__bg" width={code.width} height={total} fill="#fff" />
      <path className="k-barcode__bars" fill="#0d0e11" shapeRendering="crispEdges" d={code.bars.map((b) => `M${b.x} 0h${b.w}v${h + (b.tall && showText ? 5 : 0)}h-${b.w}z`).join("")} />
      {showText && code.texts.map((t, i) => (
        <text key={i} className="k-barcode__text" x={t.x} y={h + 8.5} fontSize={8.5} fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#0d0e11" textAnchor="middle" textLength={t.text.length > 1 ? Math.min(t.w - 4, t.text.length * 6.4).toFixed(1) : undefined} lengthAdjust="spacing">{t.text}</text>
      ))}
    </svg>
  );
});
