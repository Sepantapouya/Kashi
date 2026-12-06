// react-dom@19 نوع ندارد و @types/react-dom در مخزن کاشی نصب نیست؛ فقط همین یک تابع لازم است
declare module "react-dom/client" {
  import type { ReactNode } from "react";
  export function createRoot(el: Element): { render(node: ReactNode): void };
}
