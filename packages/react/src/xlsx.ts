import { toXlsx, type XlsxCell, type XlsxOptions } from "@kashi-ui/persian";

export { toXlsx };
export type { XlsxCell, XlsxOptions };

/** ساخت و دانلود فایل اکسل در مرورگر */
export function downloadXlsx(fileName: string, header: string[], rows: XlsxCell[][], options?: XlsxOptions): void {
  const bytes = toXlsx(header, rows, options);
  const blob = new Blob([bytes as BlobPart], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
