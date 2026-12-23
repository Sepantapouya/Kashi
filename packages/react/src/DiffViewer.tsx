"use client";

import { Fragment, useMemo, useState, type ReactNode } from "react";
import { diffHunks, diffLines, diffStats, faDiff, type DiffLine } from "@kashi-ui/persian";
import { cx } from "./cx.js";
import { useKashiLocale, useMessages } from "./KashiProvider.js";
import { SegmentedControl } from "./SegmentedControl.js";
import { useHeldFocus } from "./utils.js";

export interface DiffViewerProps {
  /** متن قبل */
  before: string;
  /** متن بعد */
  after: string;
  /** عنوان، مثل نام فایل */
  title?: ReactNode;
  /** «unified» یکپارچه (پیش‌فرض) یا «split» کنار هم */
  layout?: "unified" | "split";
  defaultLayout?: "unified" | "split";
  onLayoutChange?: (layout: "unified" | "split") => void;
  /** دکمهٔ عوض کردن نما در سرتیتر */
  showLayoutToggle?: boolean;
  /** چند خط بدون تغییر دور هر تغییر دیده شود؛ بقیه جمع می‌شوند. Infinity یعنی همه */
  context?: number;
  ignoreWhitespace?: boolean;
  /** شمارهٔ خط‌ها */
  lineNumbers?: boolean;
  /** برچسب ستون‌ها در نمای کنار هم */
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}

/**
 * نمایش تفاوت دو متن یا کد، خط‌به‌خط (الگوریتم Myers، مثل git diff)؛ برای تاریخچهٔ تغییرات، بازبینی تنظیمات و پنل‌های توسعه.
 * کد همیشه LTR است. خط افزوده و حذف‌شده جز رنگ نشانهٔ + و − دارند و صفحه‌خوان «افزوده» و «حذف‌شده» می‌خواند.
 * خط‌های بدون تغییرِ دور از تغییرها جمع می‌شوند و با دکمه باز می‌شوند.
 */
export function DiffViewer({
  before: beforeProp, after: afterProp, title, layout: layoutProp, defaultLayout = "unified", onLayoutChange, showLayoutToggle = false, context = 3, ignoreWhitespace,
  lineNumbers = true, beforeLabel, afterLabel, className,
}: DiffViewerProps) {
  const before = beforeProp ?? "", after = afterProp ?? ""; // هنوز نرسیده
  const M = useMessages({ diff: faDiff });
  const D = M.diff;
  const root = useHeldFocus<HTMLElement>(".k-diff__body");
  const { n } = useKashiLocale();
  const [inner, setInner] = useState(defaultLayout);
  const layout = layoutProp ?? inner;
  const [opened, setOpened] = useState<Set<number>>(new Set());
  const lines = useMemo(() => diffLines(before, after, { ignoreWhitespace }), [before, after, ignoreWhitespace]);
  const hunks = useMemo(() => diffHunks(lines, Number.isFinite(context) ? context : lines.length), [lines, context]);
  const stats = diffStats(lines);
  const setLayout = (v: "unified" | "split") => {
    if (!layoutProp) setInner(v);
    onLayoutChange?.(v);
  };

  const sign = (kind: DiffLine["kind"], cellKind?: string) => (
    <td className="k-diff__sign" data-kind={cellKind}>
      <span aria-hidden="true">{kind === "add" ? "+" : kind === "del" ? "−" : ""}</span>
      {kind !== "same" && <span className="k-sr-only">{kind === "add" ? D.added : D.removed}: </span>}
    </td>
  );
  const no = (v: number | null) => lineNumbers && <td className="k-diff__no" aria-hidden="true">{v ?? ""}</td>;
  const cols = layout === "split" ? (lineNumbers ? 6 : 4) : lineNumbers ? 4 : 2;

  const unifiedRow = (l: DiffLine, i: number) => (
    <tr key={i} className="k-diff__line" data-kind={l.kind}>
      {no(l.oldNo)}
      {no(l.newNo)}
      {sign(l.kind)}
      <td className="k-diff__code">{l.text}</td>
    </tr>
  );

  /** نمای کنار هم: هر دستهٔ «حذف» با «افزودهٔ» پس از خودش جفت می‌شود */
  const splitRows = (list: DiffLine[], base: number) => {
    const rows: [DiffLine | null, DiffLine | null][] = [];
    for (let i = 0; i < list.length; ) {
      if (list[i].kind === "same") {
        rows.push([list[i], list[i]]);
        i++;
        continue;
      }
      const dels: DiffLine[] = [], adds: DiffLine[] = [];
      while (i < list.length && list[i].kind === "del") dels.push(list[i++]);
      while (i < list.length && list[i].kind === "add") adds.push(list[i++]);
      for (let k = 0; k < Math.max(dels.length, adds.length); k++) rows.push([dels[k] ?? null, adds[k] ?? null]);
    }
    const half = (l: DiffLine | null, side: "old" | "new") => {
      const kind = l ? l.kind : "empty";
      return (
        <>
          {lineNumbers && <td className="k-diff__no" aria-hidden="true" data-kind={kind}>{l ? (side === "old" ? l.oldNo : l.newNo) : ""}</td>}
          {l ? sign(l.kind, kind) : <td className="k-diff__sign" data-kind={kind} />}
          <td className={cx("k-diff__code", side === "old" && "k-diff__half-start")} data-kind={kind}>{l?.text ?? ""}</td>
        </>
      );
    };
    return rows.map(([a, b], i) => (
      <tr key={`${base}-${i}`} className="k-diff__line">
        {half(a, "old")}
        {half(b, "new")}
      </tr>
    ));
  };

  const body = hunks.map((h, hi) => {
    if (h.folded && !opened.has(hi)) {
      return (
        <tr key={`f${hi}`} className="k-diff__fold">
          <td colSpan={cols}>
            <button type="button" className="k-diff__expand" onClick={() => setOpened(new Set(opened).add(hi))}>{D.expand(n(h.lines.length))}</button>
          </td>
        </tr>
      );
    }
    return <Fragment key={hi}>{layout === "split" ? splitRows(h.lines, hi) : h.lines.map((l, i) => unifiedRow(l, hi * 100000 + i))}</Fragment>;
  });

  const unchanged = stats.added === 0 && stats.removed === 0;
  return (
    <section ref={root} className={cx("k-diff", className)} data-layout={layout} aria-label={typeof title === "string" ? title : D.label}>
      <div className="k-diff__header">
        {title && <p className="k-diff__title">{title}</p>}
        <span className="k-diff__stat">
          <span className="k-diff__stat-add" aria-hidden="true">+{n(stats.added)}</span>{" "}
          <span className="k-diff__stat-del" aria-hidden="true">−{n(stats.removed)}</span>
          <span className="k-sr-only">{D.summary(n(stats.added), n(stats.removed))}</span>
        </span>
        {showLayoutToggle && (
          <SegmentedControl size="sm" aria-label={D.layout} value={layout} onChange={(v) => setLayout(v as "unified" | "split")} options={[{ value: "unified", label: D.unified }, { value: "split", label: D.split }]} />
        )}
      </div>
      {unchanged ? (
        <p className="k-diff__empty">{D.noChanges}</p>
      ) : (
        <div className="k-diff__body" tabIndex={0} role="region" aria-label={typeof title === "string" ? title : D.label}>
          <table className="k-diff__table">
            {layout === "split" && <caption className="k-sr-only">{`${beforeLabel ?? D.before} / ${afterLabel ?? D.after}`}</caption>}
            <colgroup>
              {Array.from({ length: layout === "split" ? 2 : 1 }, (_, i) => (
                <Fragment key={i}>
                  {lineNumbers && <col style={{ inlineSize: "var(--k-diff-gutter, var(--k-diff-gutter-default))" }} />}
                  {lineNumbers && layout === "unified" && <col style={{ inlineSize: "var(--k-diff-gutter, var(--k-diff-gutter-default))" }} />}
                  <col style={{ inlineSize: "1.25rem" }} />
                  <col />
                </Fragment>
              ))}
            </colgroup>
            <tbody>{body}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}
