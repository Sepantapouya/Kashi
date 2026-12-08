// زمین بازی مهاجرت: کد MUI یا Ant Design را بچسبانید و خروجی کاشی، diff و کارهای دستی را همان‌جا ببینید.
// خود codemod (همان کد CLI) در مرورگر اجرا می‌شود؛ کد کاربر به هیچ سروری فرستاده نمی‌شود.
// بستهٔ codemod و @babel/parser فقط وقتی بار می‌شوند که این بخش دیده شود (chunk جدا).
import { useEffect, useMemo, useRef, useState } from "react";
import { Button, CopyButton, SegmentedControl, Select } from "@kashi-ui/react";
import { SAMPLES, type Lib } from "./samples";
import "./playground.css";

type Codemod = typeof import("@kashi-ui/codemod/browser");
type View = "split" | "unified" | "output" | "manual";

const LABEL: Record<Lib, string> = { mui: "MUI", antd: "Ant Design" };

/** متن یونیکد ↔ base64url برای پیوند اشتراک (در hash، پس به سرور نمی‌رود) */
const enc = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const dec = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

function readHash(): { lib: Lib; code: string } | null {
  const m = /^#(mui|antd):(.+)$/.exec(location.hash);
  if (!m) return null;
  try { return { lib: m[1] as Lib, code: dec(m[2]) }; } catch { return null; }
}

export function MigratePlayground() {
  const [lib, setLib] = useState<Lib>("mui");
  const [sample, setSample] = useState(SAMPLES.mui[0].id);
  const [code, setCode] = useState(SAMPLES.mui[0].code);
  const [debounced, setDebounced] = useState(code);
  // مثل GitHub: پیش‌فرض کنارهم و همهٔ خط‌های فایل، تا بشود خط‌به‌خط کامل بررسی کرد
  const [view, setView] = useState<View>("split");
  const [onlyChanges, setOnlyChanges] = useState(false);
  const [cm, setCm] = useState<Codemod | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // codemod را وقتی بخش نزدیک دید کاربر شد بار کن
  useEffect(() => {
    const shared = readHash();
    if (shared) { setLib(shared.lib); setSample(""); setCode(shared.code); setDebounced(shared.code); }
    const load = () => import("@kashi-ui/codemod/browser").then(setCm, (e) => setLoadError(String(e?.message ?? e)));
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) { load(); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(code), 250);
    return () => clearTimeout(t);
  }, [code]);

  const result = useMemo(() => {
    if (!cm) return null;
    try {
      const { results, report } = cm.migrateInMemory([{ file: "Example.tsx", code: debounced }], lib);
      return { file: results[0], summary: report.summary, error: null as string | null };
    } catch (e) {
      return { file: null, summary: null, error: String((e as Error)?.message ?? e) };
    }
  }, [cm, debounced, lib]);

  const file = result?.file;
  const stat = useMemo(() => (cm && file?.changed ? cm.diffStat(file.original, file.code) : null), [cm, file]);
  const todo = file?.manual.filter((m) => m.severity !== "review").length ?? 0;
  const review = (file?.manual.length ?? 0) - todo;

  const pickLib = (v: string) => {
    const next = v as Lib;
    setLib(next);
    // اگر کاربر کد خودش را ننوشته، نمونهٔ همان کتابخانه را بگذار
    const isSample = SAMPLES[lib].some((s) => s.code === code) || !code.trim();
    if (isSample) { setSample(SAMPLES[next][0].id); setCode(SAMPLES[next][0].code); }
  };
  const pickSample = (id: string) => {
    const s = SAMPLES[lib].find((x) => x.id === id);
    if (s) { setSample(id); setCode(s.code); }
  };
  const share = async () => {
    const url = `${location.origin}${location.pathname}#${lib}:${enc(code)}`;
    history.replaceState(null, "", url);
    try { await navigator.clipboard.writeText(url); setLinkCopied(true); setTimeout(() => setLinkCopied(false), 2000); } catch { /* نشانی در نوار آدرس هست */ }
  };

  const busy = !cm && !loadError;
  const cliCmd = `npx @kashi-ui/codemod migrate --from ${lib} src --ui`;

  return (
    <div ref={root} className="mpg kmv-root">
      {cm && <style>{cm.VIEW_CSS}</style>}
      <div className="mpg__bar">
        <SegmentedControl aria-label="کتابخانهٔ مبدأ" size="sm" value={lib} onChange={pickLib} options={[{ value: "mui", label: "MUI" }, { value: "antd", label: "Ant Design" }]} />
        <div className="mpg__sample">
          <span id="mpg-sample-label">نمونه:</span>
          <Select
            size="sm"
            aria-labelledby="mpg-sample-label"
            fieldClassName="mpg__select"
            placeholder="کد شما"
            value={sample}
            onChange={(e) => pickSample(e.target.value)}
            options={SAMPLES[lib].map((s) => ({ value: s.id, label: s.label }))}
          />
        </div>
        <span className="mpg__spacer" />
        <Button size="sm" variant="tertiary" onClick={() => { setSample(""); setCode(""); }}>پاک کردن</Button>
        <Button size="sm" variant="secondary" onClick={share}>{linkCopied ? "پیوند کپی شد" : "پیوند اشتراک"}</Button>
      </div>

      <section className="mpg__pane" aria-label={`کد ${LABEL[lib]}`}>
        <header className="mpg__head"><b>کد {LABEL[lib]}</b><span className="mpg__hint">بچسبانید یا ویرایش کنید؛ نتیجه همان لحظه پایین‌تر دیده می‌شود</span></header>
        <textarea
          className="mpg__code"
          dir="ltr"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={`کد ${LABEL[lib]}`}
          value={code}
          onChange={(e) => { setCode(e.target.value); setSample(""); }}
          onKeyDown={(e) => {
            // Tab دو فاصله می‌گذارد؛ Escape و بعد Tab برای خروج از ویرایشگر
            if (e.key === "Tab" && !e.shiftKey && !e.altKey && !e.metaKey && !e.ctrlKey && (e.currentTarget.dataset.esc !== "1")) {
              e.preventDefault();
              const t = e.currentTarget, s = t.selectionStart, end = t.selectionEnd;
              const v = t.value.slice(0, s) + "  " + t.value.slice(end);
              setCode(v); setSample("");
              requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2; });
            }
            e.currentTarget.dataset.esc = e.key === "Escape" ? "1" : "";
          }}
        />
      </section>

      <section className="mpg__pane mpg__pane--result" aria-label="نتیجه" aria-busy={busy}>
        <header className="mpg__head">
          <div className="mpg__tabs" role="tablist" aria-label="نمای نتیجه">
            {([["split", "کنارهم"], ["unified", "یکپارچه"], ["output", "فقط کاشی"], ["manual", `کارهای دستی${file ? ` (${cm!.fa(file.manual.length)})` : ""}`]] as [View, string][]).map(([k, t]) => (
              <button key={k} role="tab" type="button" aria-selected={view === k} className={todo && k === "manual" ? "has-todo" : undefined} onClick={() => setView(k)}>{t}</button>
            ))}
          </div>
          {stat && (view === "split" || view === "unified") && (
            <span className="mpg__stat" dir="ltr">
              <span className="add">+{cm!.fa(stat!.add)}</span> <span className="del">−{cm!.fa(stat!.del)}</span>
            </span>
          )}
          <span className="mpg__spacer" />
          {(view === "split" || view === "unified") && (
            <label className="mpg__toggle"><input type="checkbox" checked={onlyChanges} onChange={(e) => setOnlyChanges(e.target.checked)} /> فقط تغییرها</label>
          )}
          {file?.changed && <CopyButton size="sm" variant="secondary" value={file.code} labels={{ copy: "کپی کد کاشی" }} />}
        </header>

        <div className={`mpg__out mpg__out--${view}`}>
          {busy && <p className="kmv-empty">در حال آماده‌کردن ابزار…</p>}
          {loadError && <p className="kmv-empty">ابزار بار نشد: {loadError}</p>}
          {result?.error && <p className="kmv-empty">خطای ابزار: {result.error}</p>}
          {file && (
            <>
              {file.error && <p className="mpg__err">کد خوانده نشد: {file.error}. ابزار روی فایلی که خطای نحوی دارد چیزی نمی‌نویسد.</p>}
              {!file.error && !file.stats.total && !file.manual.length && (
                <p className="kmv-empty">در این کد import از {LABEL[lib]} پیدا نشد. کتابخانهٔ مبدأ را درست انتخاب کرده‌اید؟</p>
              )}
              {(view === "split" || view === "unified") && file.changed && (
                <div dangerouslySetInnerHTML={{ __html: cm!.diffHtml(file.original, file.code, { mode: view, context: onlyChanges ? 3 : Infinity, labels: [`${LABEL[lib]} · Example.tsx`, "کاشی · Example.tsx"] }) }} />
              )}
              {view === "output" && file.changed && <pre className="mpg__result" dir="ltr"><code dangerouslySetInnerHTML={{ __html: cm!.codeHtml(file.code) }} /></pre>}
              {view !== "manual" && !file.changed && !file.error && file.stats.total > 0 && <p className="kmv-empty">تغییری نیست.</p>}
              {view === "manual" && <div dangerouslySetInnerHTML={{ __html: cm!.manualHtml(file.manual, { showFile: false }) }} />}
            </>
          )}
        </div>
      </section>

      {result?.summary && file && file.stats.total > 0 && (
        <div className="mpg__summary" aria-live="polite" dangerouslySetInnerHTML={{ __html: cm!.summaryHtml(result.summary, { label: LABEL[lib] }) }} />
      )}
      {file && (todo > 0 || review > 0) && view !== "manual" && (
        <p className="mpg__note">
          {cm!.fa(todo)} کار دستی{review ? ` و ${cm!.fa(review)} مورد بازبینی` : ""} مانده؛ کنار هر کدام در خروجی یک کامنت <code>TODO(kashi-migrate)</code> هست.{" "}
          <button type="button" className="mpg__link" onClick={() => setView("manual")}>دیدن فهرست</button>
        </p>
      )}

      <div className="mpg__cta">
        <span>برای کل پروژه، با همین نما و پذیرفتن تک‌تک فایل‌ها:</span>
        <code dir="ltr">{cliCmd}</code>
        <CopyButton size="sm" variant="tertiary" iconOnly value={cliCmd} />
      </div>
    </div>
  );
}
