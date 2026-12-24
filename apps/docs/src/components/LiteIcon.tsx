// جایگزین سبک <Icon name> برای جزیره‌های کلاینتی که در همهٔ صفحه‌ها بار می‌شوند (هدر، خانه، مقاله‌ها).
// <Icon> از @kashi-ui/icons/react کل کاتالوگ (~۲٫۵ مگابایت gzip) را می‌آورد، و چون صفحه‌های آیکون
// همان ماژول را کامل لازم دارند، import نام‌دار هم tree-shake نمی‌شود (Rollup ماژول مشترک را یک‌جا نگه می‌دارد).
// پس این‌جا فقط SVG خام همان چند آیکون (سبک light) می‌آید؛ هیچ import ایستایی از @kashi-ui/icons/react نباشد.
// نام ناشناخته: <Icon> کامل به‌صورت تنبل و در چانک جدا بار می‌شود تا چیزی نشکند.
import { lazy, Suspense, type SVGProps } from "react";
import type { IconName } from "@kashi-ui/icons";
import arrowRight from "@kashi-ui/icons/svg/arrow-right.svg?raw";
import arrowUp from "@kashi-ui/icons/svg/arrow-up.svg?raw";
import bank from "@kashi-ui/icons/svg/bank.svg?raw";
import bold from "@kashi-ui/icons/svg/bold.svg?raw";
import chart from "@kashi-ui/icons/svg/chart.svg?raw";
import check from "@kashi-ui/icons/svg/check.svg?raw";
import chevronRight from "@kashi-ui/icons/svg/chevron-right.svg?raw";
import copy from "@kashi-ui/icons/svg/copy.svg?raw";
import download from "@kashi-ui/icons/svg/download.svg?raw";
import dragHandle from "@kashi-ui/icons/svg/drag-handle.svg?raw";
import edit from "@kashi-ui/icons/svg/edit.svg?raw";
import filter from "@kashi-ui/icons/svg/filter.svg?raw";
import history from "@kashi-ui/icons/svg/history.svg?raw";
import home from "@kashi-ui/icons/svg/home.svg?raw";
import inbox from "@kashi-ui/icons/svg/inbox.svg?raw";
import italic from "@kashi-ui/icons/svg/italic.svg?raw";
import link from "@kashi-ui/icons/svg/link.svg?raw";
import list from "@kashi-ui/icons/svg/list.svg?raw";
import mail from "@kashi-ui/icons/svg/mail.svg?raw";
import paperclip from "@kashi-ui/icons/svg/paperclip.svg?raw";
import plus from "@kashi-ui/icons/svg/plus.svg?raw";
import search from "@kashi-ui/icons/svg/search.svg?raw";
import settings from "@kashi-ui/icons/svg/settings.svg?raw";
import trash from "@kashi-ui/icons/svg/trash.svg?raw";
import upload from "@kashi-ui/icons/svg/upload.svg?raw";
import user from "@kashi-ui/icons/svg/user.svg?raw";
import users from "@kashi-ui/icons/svg/users.svg?raw";
import wallet from "@kashi-ui/icons/svg/wallet.svg?raw";
import chevronDown from "@kashi-ui/icons/svg/chevron-down.svg?raw";
import file from "@kashi-ui/icons/svg/file.svg?raw";
import folder from "@kashi-ui/icons/svg/folder.svg?raw";
import grid from "@kashi-ui/icons/svg/grid.svg?raw";
import info from "@kashi-ui/icons/svg/info.svg?raw";
import more from "@kashi-ui/icons/svg/more.svg?raw";
import share from "@kashi-ui/icons/svg/share.svg?raw";
import warning from "@kashi-ui/icons/svg/warning.svg?raw";
import bell from "@kashi-ui/icons/svg/bell.svg?raw";
import chevronLeft from "@kashi-ui/icons/svg/chevron-left.svg?raw";
import minus from "@kashi-ui/icons/svg/minus.svg?raw";

const inner = (svg: string) => svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const map: Record<string, string> = Object.fromEntries(
  Object.entries({
    "arrow-right": arrowRight, "arrow-up": arrowUp, bank, bold, chart, check, "chevron-right": chevronRight, copy, download,
    "drag-handle": dragHandle, edit, filter, history, home, inbox, italic, link, list, mail, paperclip, plus,
    search, settings, trash, upload, user, users, wallet,
    "chevron-down": chevronDown, file, folder, grid, info, more, share, warning,
    bell, "chevron-left": chevronLeft, minus,
  }).map(([k, v]) => [k, inner(v)]),
);

const FullIcon = lazy(() => import("@kashi-ui/icons/react").then((m) => ({ default: m.Icon })));

type Props = Omit<SVGProps<SVGSVGElement>, "ref"> & { name: IconName; size?: number | string; title?: string; mirror?: boolean };

/** همان خروجی <Icon> پکیج (light) با همان ویژگی‌ها */
export function Icon({ name, size = 20, strokeWidth = 1.5, title, mirror = false, style, ...rest }: Props) {
  const body = map[name];
  if (body === undefined) {
    if (import.meta.env.DEV) console.warn(`[LiteIcon] "${name}" در نقشه نیست؛ کل کاتالوگ بار شد. به LiteIcon.tsx اضافه‌اش کن.`);
    return (
      <Suspense fallback={<svg width={size} height={size} aria-hidden="true" />}>
        <FullIcon name={name} size={size} strokeWidth={strokeWidth} title={title} mirror={mirror} style={style} {...rest} />
      </Suspense>
    );
  }
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 20 20" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}
      focusable="false" data-kashi-icon={name}
      style={mirror ? { transform: "scaleX(-1)", ...style } : style}
      {...rest}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}
