// استودیوی حرکت آیکون‌ها در /docs/icons/animated/
// صحنهٔ بزرگ با محور چرخش هر قطعه، خط زمان قابل کشیدن و آهسته، و شبکهٔ همهٔ آیکون‌های متحرک.
// داده از /motion-icons/catalog.json می‌آید (n نام، t عنوان، c و ct دسته، g و gt گروه، همان دسته‌بندی صفحهٔ آیکون‌ها؛ d توضیح حرکت، s خود SVG).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "../styles/motion-icons.css";

interface MotionIcon { n: string; t: string; c: string; ct: string; g: string; gt: string; d: string; s: string }
interface Track { label: string; kind: Kind; delay: number; duration: number; pivot: [number, number] | null }
type Kind = "rotate" | "translate" | "scale" | "draw" | "fade";

const fa = (x: number) => x.toLocaleString("fa-IR");
const TOUR = ["scale", "scissors", "disabled", "cable-car", "podium", "anchor", "dna", "gavel", "drone", "scroll"];
const SPEEDS = [1, 0.5, 0.25] as const;
const KIND_LABEL: Record<Kind, string> = { rotate: "چرخش", translate: "جابه‌جایی", scale: "مقیاس", draw: "رسم خط", fade: "محو" };

// SVG ثابت برای کاشی‌های شبکه: data-motion-preview یعنی فقط با data-motion-play حرکت کند
const still = (svg: string) => svg.replace("<svg ", '<svg data-motion-preview="" aria-hidden="true" focusable="false" ');

function play(svg: SVGSVGElement | null) {
  if (!svg) return;
  svg.removeAttribute("data-motion-play");
  svg.getBoundingClientRect();
  svg.setAttribute("data-motion-play", "");
}

function kindOf(frames: Keyframe[]): Kind {
  const keys = new Set(frames.flatMap((f) => Object.keys(f)));
  if (keys.has("strokeDashoffset")) return "draw";
  if (keys.has("rotate")) return "rotate";
  if (keys.has("translate")) return "translate";
  if (keys.has("scale")) return "scale";
  return "fade";
}

function partName(el: Element): string {
  const shape = el.querySelector("circle, path, rect, line") ?? el;
  if (shape.tagName === "circle") return "دایره";
  const d = shape.getAttribute("d") ?? "";
  if (/^m[\d.\s,-]+[hv][\d.-]+$/i.test(d.trim()) || /^M[\d.\s,-]+[lLhHvV][\d.\s,-]+$/.test(d.trim())) return "خط";
  return d.length > 60 ? "بدنه" : "قطعه";
}

export function MotionIcons() {
  const [items, setItems] = useState<MotionIcon[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState("scale");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [total, setTotal] = useState(1);
  const [time, setTime] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [touring, setTouring] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [copied, setCopied] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const anims = useRef<Animation[]>([]);
  const raf = useRef(0);
  const scrubbing = useRef(false);

  useEffect(() => {
    fetch("/motion-icons/catalog.json").then((r) => r.json()).then(setItems).catch(() => setFailed(true));
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const byName = useMemo(() => new Map((items ?? []).map((i) => [i.n, i])), [items]);
  const icon = byName.get(current) ?? items?.[0];

  // گروه‌ها و دسته‌ها به همان ترتیب صفحهٔ آیکون‌ها (catalog.json از قبل به این ترتیب مرتب شده است)
  const groups = useMemo(() => {
    const m = new Map<string, { title: string; count: number }>();
    for (const i of items ?? []) m.set(i.g, { title: i.gt, count: (m.get(i.g)?.count ?? 0) + 1 });
    return [...m.entries()];
  }, [items]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (items ?? []).filter((i) => (cat === "all" || i.g === cat) && (!q || i.n.includes(q) || i.t.includes(q) || i.d.includes(q) || i.ct.includes(q)));
  }, [items, query, cat]);

  const sections = useMemo(() => {
    const out: { id: string; title: string; cats: { id: string; title: string; list: MotionIcon[] }[] }[] = [];
    for (const i of shown) {
      let g = out[out.length - 1];
      if (!g || g.id !== i.g) out.push((g = { id: i.g, title: i.gt, cats: [] }));
      let c = g.cats[g.cats.length - 1];
      if (!c || c.id !== i.c) g.cats.push((c = { id: i.c, title: i.ct, list: [] }));
      c.list.push(i);
    }
    return out;
  }, [shown]);

  // پخش صحنه و خواندن خط زمان از انیمیشن‌های واقعی همان SVG
  const replay = useCallback((attempt = 0) => {
    const host = stage.current;
    const svg = host?.querySelector<SVGSVGElement>(".mi-stage__icon svg");
    if (!host || !svg) return;
    play(svg);
    cancelAnimationFrame(raf.current);
    const list = svg.getAnimations({ subtree: true });
    // درست پس از هیدراته شدن گاهی سبک‌ها هنوز حساب نشده‌اند؛ یک فریم بعد دوباره
    if (!list.length && !reduced && attempt < 5) {
      raf.current = requestAnimationFrame(() => replay(attempt + 1));
      return;
    }
    anims.current = list;
    const next: Track[] = list.map((a) => {
      const effect = a.effect as KeyframeEffect;
      const timing = effect.getTiming();
      const target = effect.target as Element;
      const kind = kindOf(effect.getKeyframes());
      let pivot: [number, number] | null = null;
      if (kind !== "draw" && kind !== "fade") {
        const [x, y] = getComputedStyle(target).transformOrigin.split(" ").map(parseFloat);
        if (Number.isFinite(x) && Number.isFinite(y)) pivot = [x, y];
      }
      return { label: partName(target), kind, delay: Number(timing.delay) || 0, duration: Number(timing.duration) || 0, pivot };
    });
    const end = Math.max(1, ...next.map((t) => t.delay + t.duration));
    setTracks(next);
    setTotal(end);
    list.forEach((a) => { a.playbackRate = speed; });
    const tick = () => {
      if (scrubbing.current) return;
      const t = Number(list[0]?.currentTime ?? end);
      setTime(Math.min(end, t));
      if (list.length && t < end && list.some((a) => a.playState === "running")) raf.current = requestAnimationFrame(tick);
      else setTime(end);
    };
    raf.current = requestAnimationFrame(tick);
  }, [speed, reduced]);

  // با هر آیکون تازه، صحنه دوباره ساخته و پخش می‌شود
  useEffect(() => {
    if (!icon || !stage.current) return;
    const box = stage.current.querySelector(".mi-stage__icon");
    if (box) box.innerHTML = still(icon.s).replace('aria-hidden="true" ', `role="img" aria-label="${icon.t}" `);
    const id = requestAnimationFrame(() => replay());
    return () => cancelAnimationFrame(id);
  }, [icon, replay]);

  // تور خودکار تا وقتی کاربر خودش آیکونی انتخاب نکرده
  useEffect(() => {
    if (!touring || reduced || !items) return;
    const id = window.setTimeout(() => {
      const at = TOUR.indexOf(current);
      setCurrent(TOUR[(at + 1) % TOUR.length]);
    }, Math.max(2600, total / speed + 1500));
    return () => window.clearTimeout(id);
  }, [touring, reduced, items, current, total, speed]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const pick = (name: string) => {
    setTouring(false);
    setCurrent(name);
    stage.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
  };

  const scrub = (value: number) => {
    setTouring(false);
    scrubbing.current = true;
    cancelAnimationFrame(raf.current);
    anims.current.forEach((a) => { a.pause(); a.currentTime = value; });
    setTime(value);
  };
  const endScrub = () => { scrubbing.current = false; };

  const changeSpeed = (s: (typeof SPEEDS)[number]) => {
    setTouring(false);
    setSpeed(s);
  };

  const copy = async () => {
    if (!icon) return;
    try {
      await navigator.clipboard.writeText(icon.s);
    } catch {
      return; // مرورگر اجازهٔ کلیپ‌بورد نداده
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  const download = () => {
    if (!icon) return;
    const url = URL.createObjectURL(new Blob([icon.s + "\n"], { type: "image/svg+xml" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${icon.n}.svg` });
    a.click();
    URL.revokeObjectURL(url);
  };

  // موج ورود: هر کاشی وقتی دیده شد، با کمی تأخیر نسبت به ستونش یک بار حرکت می‌کند
  const grid = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const root = grid.current;
    if (!root || reduced) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting || seen.has(e.target)) return;
        seen.add(e.target);
        const li = e.target as HTMLElement;
        const i = [...(li.parentElement?.children ?? [])].indexOf(li);
        window.setTimeout(() => play(li.querySelector("svg")), (i % 12) * 55);
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    root.querySelectorAll("li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [shown, reduced]);

  if (failed) return <p className="mi-empty">فهرست آیکون‌های متحرک بارگذاری نشد. صفحه را دوباره باز کنید.</p>;

  const pivots = tracks.map((t, i) => ({ ...t, i })).filter((t) => t.pivot);
  const pct = (ms: number) => `${(ms / total) * 100}%`;

  return (
    <div className="mi not-prose">
      <section className="mi-stage" ref={stage} aria-label="استودیوی حرکت">
        <div className="mi-stage__canvas">
          <svg className="mi-stage__grid" viewBox="0 0 20 20" aria-hidden="true">
            {Array.from({ length: 21 }, (_, i) => (
              <g key={i}>
                <line x1={i} y1="0" x2={i} y2="20" />
                <line x1="0" y1={i} x2="20" y2={i} />
              </g>
            ))}
          </svg>
          <div className="mi-stage__icon" />
          <svg className="mi-stage__pivots" viewBox="0 0 20 20" aria-hidden="true">
            {pivots.map((p) => (
              <g key={p.i} className="mi-pivot" data-kind={p.kind} data-on={hover === null || hover === p.i ? "" : undefined} transform={`translate(${p.pivot![0]} ${p.pivot![1]})`}>
                <circle className="mi-pivot__ring" r="0.9" />
                <path d="M-.55 0h1.1M0-.55v1.1" />
              </g>
            ))}
          </svg>
          <span className="mi-stage__size">۲۰ × ۲۰</span>
          {reduced && <p className="mi-stage__note">حرکت در تنظیمات دستگاه شما کم شده است؛ آیکون‌ها ساکن نمایش داده می‌شوند.</p>}
        </div>

        <div className="mi-stage__panel">
          <p className="mi-stage__eyebrow">{icon ? icon.ct : "…"} · {fa(tracks.length)} قطعهٔ متحرک</p>
          <h2 className="mi-stage__title">{icon?.t ?? "در حال بارگذاری"}</h2>
          <code className="mi-stage__name" dir="ltr">{icon?.n}</code>
          <p className="mi-stage__desc">{icon?.d}</p>

          <div className="mi-controls">
            <button type="button" className="k-btn k-btn--primary k-btn--sm" onClick={() => { setTouring(false); replay(); }} disabled={reduced}>
              پخش دوباره
            </button>
            <div className="k-segmented k-segmented--sm" role="radiogroup" aria-label="سرعت پخش">
              {SPEEDS.map((s) => (
                <label key={s} className="k-segmented__item">
                  <input type="radio" className="k-sr-only" name="mi-speed" checked={speed === s} onChange={() => changeSpeed(s)} />
                  {s === 1 ? "عادی" : s === 0.5 ? "½ آهسته" : "¼ آهسته"}
                </label>
              ))}
            </div>
          </div>

          <div className="mi-timeline" onMouseLeave={() => setHover(null)}>
            <div className="mi-timeline__head">
              <span>خط زمان حرکت</span>
              <span dir="ltr">{fa(Math.round(time))} / {fa(Math.round(total))} ms</span>
            </div>
            <div className="mi-timeline__body">
            <ol className="mi-timeline__rows">
              {tracks.map((t, i) => (
                <li key={i} className="mi-track" data-kind={t.kind} onMouseEnter={() => setHover(i)}>
                  <span className="mi-track__label">{KIND_LABEL[t.kind]} <small>{t.label}</small></span>
                  <span className="mi-track__lane">
                    <span className="mi-track__bar" style={{ insetInlineStart: pct(t.delay), inlineSize: pct(t.duration) }} />
                  </span>
                </li>
              ))}
            </ol>
            <span className="mi-timeline__playhead" aria-hidden="true" style={{ insetInlineStart: `calc(var(--mi-label) + (100% - var(--mi-label)) * ${time / total})` }} />
            </div>
            <input
              className="mi-timeline__scrub"
              type="range"
              min={0}
              max={total}
              step={1}
              value={Math.round(time)}
              aria-label="جابه‌جایی در زمان حرکت"
              disabled={reduced || !tracks.length}
              onChange={(e) => scrub(Number(e.target.value))}
              onPointerUp={endScrub}
              onKeyUp={endScrub}
            />
          </div>

          <div className="mi-actions">
            <button type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={copy}>{copied ? "کپی شد" : "کپی SVG"}</button>
            <button type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={download}>دانلود SVG</button>
            <a className="k-btn k-btn--tertiary k-btn--sm" href="/downloads/kashi-animated-icons.zip" download>
              همه در یک ZIP
            </a>
          </div>
        </div>
      </section>

      <section className="mi-library" aria-label="همهٔ آیکون‌های متحرک">
        <div className="mi-toolbar">
          <nav className="mi-type" aria-label="نوع آیکون">
            <a href="/docs/icons/">همهٔ آیکون‌ها</a>
            <a href="/docs/icons/animated/" aria-current="page">متحرک<span>{fa(items?.length ?? 0)}</span></a>
          </nav>
          <div className="mi-toolbar__search">
            <label className="k-sr-only" htmlFor="mi-q">جستجو در آیکون‌های متحرک</label>
            <input id="mi-q" className="k-input k-input--sm" type="search" placeholder="جستجو؛ قیچی، زنگ یا rocket" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="k-select mi-toolbar__group">
            <label className="k-sr-only" htmlFor="mi-g">گروه</label>
            <select id="mi-g" className="k-select__control" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">همهٔ گروه‌ها · {fa(items?.length ?? 0)}</option>
              {groups.map(([id, g]) => <option key={id} value={id}>{g.title} · {fa(g.count)}</option>)}
            </select>
          </div>
        </div>
        <p className="mi-library__count" aria-live="polite">{items ? `${fa(shown.length)} آیکون متحرک` : "در حال بارگذاری…"}</p>
        <div ref={grid}>
          {sections.map((g) => (
            <section key={g.id} className="mi-group" aria-labelledby={`mi-g-${g.id}`}>
              <h3 id={`mi-g-${g.id}`} className="mi-group__title">{g.title}<span>{fa(g.cats.reduce((n, c) => n + c.list.length, 0))} آیکون متحرک</span></h3>
              {g.cats.map((c) => (
                <div key={c.id} className="mi-cat">
                  <p className="mi-cat__title"><a href={`/docs/icons/category/${c.id}/`}>{c.title}</a><span>{fa(c.list.length)}</span></p>
                  <ul className="mi-grid">
                    {c.list.map((i) => (
                      <li key={i.n}>
                        <button
                          type="button"
                          className="mi-tile"
                          aria-pressed={i.n === icon?.n}
                          title={i.d}
                          onClick={() => pick(i.n)}
                          onPointerEnter={(e) => play(e.currentTarget.querySelector("svg"))}
                          onFocus={(e) => play(e.currentTarget.querySelector("svg"))}
                        >
                          <span className="mi-tile__icon" dangerouslySetInnerHTML={{ __html: still(i.s) }} />
                          <span className="mi-tile__name">{i.t}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </div>
        {items && !shown.length && <p className="mi-empty">آیکونی با این جستجو پیدا نشد.</p>}
      </section>
    </div>
  );
}
