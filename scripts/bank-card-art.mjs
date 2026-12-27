// نقش‌های دوازده طرح کارت بانکی از روی bank-card.css، برای جاهایی که CSS ندارند: کیت فیگما و فلاتر.
// هر SVG داخل CSS به چند مسیر مطلق (فقط M، L، C و Z) روی کارت ۳۳۶ پیکسلی باز می‌شود تا منبع نقش‌ها یکی بماند.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "packages/css/src/components/bank-card.css"), "utf8");
const react = readFileSync(join(root, "packages/react/src/BankCard.tsx"), "utf8");

export const VARIANTS = ["tile", "aurora", "holo", "metal", "minimal", "damavand", "shamsa", "geometric", "banknote", "poster", "night", "vertical"];
/** رنگ هر بانک، همان COLORS در BankCard.tsx */
export const BANK_COLORS = Object.fromEntries([...react.slice(react.indexOf("const COLORS"), react.indexOf("};", react.indexOf("const COLORS"))).matchAll(/"?([\w-]+)"?: "(#[\da-f]{6})"/g)].map((m) => [m[1], m[2]]));
/** عرض و ارتفاع کارت، و 1cqi (یک صدم عرض محتوا: عرض منهای دو فاصلهٔ 1.4rem، در کارت ایستاده 1.25rem) */
export const CARD = { w: 336, h: (336 * 54) / 85.6, cqi: (336 - 44.8) / 100, radius: 17.6 };
export const VERTICAL = { w: 336 * 0.631, h: (336 * 0.631 * 85.6) / 54, cqi: (336 * 0.631 - 40) / 100, radius: 17.6 };

// ---------- SVG به مسیر مطلق ----------
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
function matrix(s) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, fn, args] of (s ?? "").matchAll(/(\w+)\(([^)]*)\)/g)) {
    const a = args.trim().split(/[\s,]+/).map(Number);
    if (fn === "translate") m = mul(m, [1, 0, 0, 1, a[0], a[1] ?? 0]);
    else if (fn === "scale") m = mul(m, [a[0], 0, 0, a[1] ?? a[0], 0, 0]);
    else if (fn === "rotate") { const r = (a[0] * Math.PI) / 180; m = mul(m, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]); }
    else throw new Error(`bank-card-art: transform ${fn}`);
  }
  return m;
}

/** کمان SVG به چند منحنی درجهٔ سه */
function arc(x1, y1, rx, ry, rot, large, sweep, x2, y2) {
  const p = (rot * Math.PI) / 180, c = Math.cos(p), s = Math.sin(p);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, x = c * dx + s * dy, y = c * dy - s * dx;
  const k = Math.max(1, Math.sqrt((x / rx) ** 2 + (y / ry) ** 2));
  rx *= k; ry *= k;
  const f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * y * y - ry * ry * x * x) / (rx * rx * y * y + ry * ry * x * x)));
  const cx1 = (f * rx * y) / ry, cy1 = (-f * ry * x) / rx, cx = c * cx1 - s * cy1 + (x1 + x2) / 2, cy = s * cx1 + c * cy1 + (y1 + y2) / 2;
  const a0 = Math.atan2((y - cy1) / ry, (x - cx1) / rx);
  let d = Math.atan2((-y - cy1) / ry, (-x - cx1) / rx) - a0;
  if (sweep && d < 0) d += 2 * Math.PI;
  if (!sweep && d > 0) d -= 2 * Math.PI;
  const n = Math.ceil(Math.abs(d) / (Math.PI / 2) - 1e-6), t = (4 / 3) * Math.tan(d / n / 4), out = [];
  const at = (u, v) => [cx + c * rx * u - s * ry * v, cy + s * rx * u + c * ry * v];
  for (let i = 0; i < n; i++) {
    const a = a0 + (d * i) / n, b = a0 + (d * (i + 1)) / n;
    out.push(["C", ...at(Math.cos(a) - t * Math.sin(a), Math.sin(a) + t * Math.cos(a)), ...at(Math.cos(b) + t * Math.sin(b), Math.sin(b) - t * Math.cos(b)), ...at(Math.cos(b), Math.sin(b))]);
  }
  return out;
}

const SIZE = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
function segments(d) {
  const out = [];
  let x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, last = "";
  for (const [, letter, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    let C = letter.toUpperCase();
    const rel = C !== letter, n = SIZE[C], v = (rest.match(/-?(?:\d*\.\d+|\d+)/g) ?? []).map(Number);
    if (n === undefined || (n ? v.length % n || !v.length : v.length)) throw new Error(`bank-card-art: bad path «${letter}${rest}»`);
    for (let i = 0; i < Math.max(1, v.length); i += n || 1) {
      const a = v.slice(i, i + n).map((q, j) => (!rel || C === "A" && j < 5 ? q : q + (C === "V" || (C !== "H" && (C === "A" ? j === 6 : j % 2)) ? y : x)));
      if (C === "Z") { out.push(["Z"]); [x, y] = [sx, sy]; }
      else if (C === "M") { out.push(["M", ...a]); [x, y] = [sx, sy] = a; C = "L"; }
      else if (C === "A") { out.push(...arc(x, y, ...a)); [x, y] = a.slice(5); }
      else if (C === "Q" || C === "T") {
        const [qx, qy] = C === "Q" ? a : "QT".includes(last) ? [2 * x - px, 2 * y - py] : [x, y], [ex, ey] = a.slice(-2);
        out.push(["C", x + ((qx - x) * 2) / 3, y + ((qy - y) * 2) / 3, ex + ((qx - ex) * 2) / 3, ey + ((qy - ey) * 2) / 3, ex, ey]);
        [px, py, x, y] = [qx, qy, ex, ey];
      } else if (C === "C" || C === "S") {
        const c1 = C === "C" ? a.slice(0, 2) : "CS".includes(last) ? [2 * x - px, 2 * y - py] : [x, y], r = a.slice(-4);
        out.push(["C", ...c1, ...r]);
        [px, py, x, y] = r;
      } else { [x, y] = C === "H" ? [a[0], y] : C === "V" ? [x, a[0]] : a; out.push(["L", x, y]); }
      last = C;
    }
  }
  return out;
}

const n2 = (v) => String(+v.toFixed(2)).replace(/^-0$/, "0");
const draw = (segs, m) => segs.map(([c, ...p]) => c + p.map((_, i) => (i % 2 ? "" : `${n2(m[0] * p[i] + m[2] * p[i + 1] + m[4])} ${n2(m[1] * p[i] + m[3] * p[i + 1] + m[5])}`)).filter(Boolean).join(" ")).join("");

function parse(svg) {
  const top = { tag: "root", at: {}, kids: [] }, stack = [top];
  for (const [, close, tag, attrs, self] of svg.matchAll(/<(\/?)(\w+)([^>]*?)(\/?)>/g)) {
    if (close) { stack.pop(); continue; }
    const node = { tag, at: Object.fromEntries([...attrs.matchAll(/([\w-]+)='([^']*)'/g)].map((m) => [m[1], m[2]])), kids: [] };
    stack.at(-1).kids.push(node);
    if (!self) stack.push(node);
  }
  return top.kids[0];
}
const INHERIT = ["fill", "stroke", "stroke-width", "fill-opacity", "stroke-opacity"];
/** همهٔ شکل‌های SVG با مختصات کارت؛ box جای تصویر روی کارت است. مسیرهای هم‌رنگ پشت سر هم یکی می‌شوند */
function flatten(svg, box, skip = () => false) {
  const tree = parse(svg), ids = {}, out = [];
  (function index(n) { if (n.at.id) ids[n.at.id] = n; n.kids.forEach(index); })(tree);
  const [vx, vy, vw, vh] = tree.at.viewBox.split(/\s+/).map(Number), sx = box.w / vw, sy = box.h / vh;
  (function walk(n, m, style) {
    if (skip(n)) return;
    const st = { ...style };
    for (const k of INHERIT) if (n.at[k] !== undefined) st[k] = n.at[k];
    m = mul(m, matrix(n.at.transform));
    if (n.tag === "use") return walk(ids[n.at.href.slice(1)], mul(m, [1, 0, 0, 1, Number(n.at.x ?? 0), Number(n.at.y ?? 0)]), st);
    const a = (k) => Number(n.at[k] ?? 0);
    let d = n.at.d;
    if (n.tag === "circle" || n.tag === "ellipse") {
      const rx = a("r") || a("rx"), ry = a("r") || a("ry"), cx = a("cx"), cy = a("cy");
      d = `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`;
    } else if (!["path", "g", "svg"].includes(n.tag)) throw new Error(`bank-card-art: <${n.tag}>`);
    if (d) {
      const paint = (k) => { const c = st[k] ?? (k === "fill" ? "#000" : "none"); return c === "none" ? null : { color: c, opacity: Number(st[`${k}-opacity`] ?? 1) }; };
      const shape = { d: draw(segments(d), m), fill: paint("fill"), stroke: paint("stroke"), sw: +(Number(st["stroke-width"] ?? 1) * ((sx + sy) / 2)).toFixed(3) };
      const prev = out.at(-1), key = (s) => JSON.stringify([s.fill, s.stroke, s.stroke && s.sw]);
      // پر شدن مسیرهای روی‌هم (توخالی یا نیمه‌شفاف) با یکی کردن عوض می‌شود؛ فقط خط‌های تنها یکی می‌شوند
      if (prev && !shape.fill && key(prev) === key(shape)) prev.d += shape.d;
      else out.push(shape);
    }
    n.kids.forEach((k) => walk(k, m, st));
  })(tree, [sx, 0, 0, sy, box.x - vx * sx, box.y - vy * sy], {});
  return out;
}

/** SVGهای یک شبه‌عنصر در CSS، به ترتیب */
function svgs(variant, pseudo) {
  const at = css.indexOf(`.k-bankcard[data-variant="${variant}"]::${pseudo} {`);
  if (at < 0) throw new Error(`bank-card-art: no ::${pseudo} for ${variant}`);
  return [...css.slice(at, css.indexOf("\n", at)).matchAll(/url\("data:image\/svg\+xml,([^"]*)"\)/g)].map((m) => decodeURIComponent(m[1]));
}

const { w: W, h: H, cqi: q } = CARD;
const one = (variant, pseudo, box, i = 0, skip) => ({ shapes: flatten(svgs(variant, pseudo)[i], box, skip) });
const full = { x: 0, y: 0, w: W, h: H };
/** لایه‌های نقش هر طرح برای راست‌به‌چپ. repeat: لایه با این گام کل کارت را می‌پوشاند؛ در tile هر لایه رو به پایین محو می‌شود (fade: از بالا، مثل mask در CSS) */
export const ART = {
  tile: [
    { ...one("tile", "before", { x: 0, y: 0, w: 20 * q, h: 20 * q }), repeat: [20 * q, 20 * q], fade: [[0, 1], [0.55, 0.35], [0.92, 0]] },
    { ...one("tile", "after", { x: 0, y: 0, w: 80 * q, h: 60 * q }), repeat: [80 * q, 60 * q], fade: [[0.15, 1], [0.7, 0]] },
  ],
  damavand: [one("damavand", "before", full)],
  shamsa: [one("shamsa", "before", { x: -30 * q, y: -36 * q, w: 78 * q, h: 78 * q })],
  geometric: [one("geometric", "before", { x: 0, y: 0.46 * H - W / 3, w: W, h: W / 3 })],
  banknote: [
    // موج‌های y=-3 و y=12 بیرون از خشت خودشان‌اند و خشت کناری همان‌ها را می‌کشد
    { ...one("banknote", "before", { x: 0, y: 0, w: 20 * q, h: 4 * q }, 1, (n) => n.tag === "use" && ["-3", "12"].includes(n.at.y)), repeat: [20 * q, 4 * q] },
    one("banknote", "before", { x: (W - 62 * q) / 2, y: 0.46 * (H - 62 * q), w: 62 * q, h: 62 * q }),
  ],
  night: [one("night", "before", full)],
  vertical: [one("vertical", "before", { x: 0, y: 0, w: VERTICAL.w, h: VERTICAL.h })],
};
/** خط‌های تراشه روی کارت (viewBox: 0 0 40 30) */
export const CHIP = /k-bankcard__chip[\s\S]*?<path d="([^"]+)"/.exec(react)[1];
export const chipPath = draw(segments(CHIP), [1, 0, 0, 1, 0, 0]);

// ---------- رنگ ----------
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const rgb = (h) => { const s = h.length === 4 ? [...h.slice(1)].map((c) => c + c).join("") : h.slice(1); return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255); };
const hexOf = (c) => `#${c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("")}`;
const toLab = (h) => {
  const [r, g, b] = rgb(h).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromLab = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return hexOf([4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s].map(gam));
};
/** color-mix(in oklab, a p%, b) */
export const mix = (a, p, b) => { const A = toLab(a), B = toLab(b); return fromLab(A.map((v, i) => v * p + B[i] * (1 - p))); };
const mixRgb = (a, p, b) => { const A = rgb(a), B = rgb(b); return hexOf(A.map((v, i) => v * p + B[i] * (1 - p))); };
/** --_v: رنگ بانک با سقف روشنی ۰٫۴۳۵ */
export const deep = (c) => { const [L, a, b] = toLab(c); return fromLab([Math.min(L, 0.435), a, b]); };

// ---------- زمینهٔ کامل کارت به SVG (برای فیگما) ----------
const stopsOf = (stops) => stops.map(([at, color, o = 1]) => `<stop offset="${n2(at)}" stop-color="${color}"${o < 1 ? ` stop-opacity="${o}"` : ""}/>`).join("");
function linear(id, deg, stops, w = W, h = H) {
  const r = (deg * Math.PI) / 180, L = (Math.abs(w * Math.sin(r)) + Math.abs(h * Math.cos(r))) / 2, dx = Math.sin(r) * L, dy = -Math.cos(r) * L;
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n2(w / 2 - dx)}" y1="${n2(h / 2 - dy)}" x2="${n2(w / 2 + dx)}" y2="${n2(h / 2 + dy)}">${stopsOf(stops)}</linearGradient>`;
}
const radial = (id, rx, ry, x, y, stops) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="matrix(${n2(rx * W)} 0 0 ${n2(ry * H)} ${n2(x * W)} ${n2(y * H)})">${stopsOf(stops)}</radialGradient>`;
function shapesSvg(layer, paintOf = (p) => ({ c: p.color, o: p.opacity }), w = W, h = H) {
  const [rx, ry] = layer.repeat ?? [Infinity, Infinity], out = [];
  for (const s of layer.shapes) {
    const attrs = ["fill", "stroke"].map((k) => { if (!s[k]) return k === "fill" ? ` fill="none"` : ""; const { c, o } = paintOf(s[k]); return ` ${k}="${c}"${o < 1 ? ` ${k}-opacity="${o}"` : ""}`; }).join("") + (s.stroke ? ` stroke-width="${s.sw}"` : "");
    let d = "";
    for (let y = 0; y < (layer.repeat ? h : 1); y += ry) for (let x = 0; x < (layer.repeat ? w : 1); x += rx)
      d += layer.repeat ? s.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${n2(+a + x)} ${n2(+b + y)}`) : s.d;
    out.push(`<path${attrs} d="${d}"/>`);
  }
  return out.join("");
}
const rect = (fill, extra = "") => `<rect width="${n2(W)}" height="${n2(H)}" fill="${fill}"${extra}/>`;
const frame = (inset, r, stroke, o, bottom = inset, dy = 0) => `<rect x="${n2(inset + 0.5)}" y="${n2(inset + 0.5 + dy)}" width="${n2(W - 2 * inset - 1)}" height="${n2(H - inset - bottom - 1)}" rx="${n2(r)}" fill="none" stroke="${stroke}" stroke-opacity="${o}"/>`;

/** جوهر متن هر طرح */
export const ink = (variant, c) => ({ holo: "#1d1b2e", metal: "#24272c", minimal: mix(c, 0.6, "#000"), shamsa: "#f6e2ae", banknote: mix(c, 0.52, "#000"), poster: "#fff8ea" })[variant] ?? "#ffffff";

/** دماوند به اندازهٔ حالت «با شبا» در CSS است تا نوک برف زیر شماره نرود.
 * زمینهٔ طرح برای بانکی با رنگ c، به شکل یک SVG بی‌نیاز از CSS. هولوگرام فقط جلای رویش را دارد؛ گرادیان زاویه‌ای در SVG نیست (HOLO) */
export function background(variant, c) {
  const v = deep(c);
  const make = {
    tile: () => {
      const defs = linear("b", 150, [[0.42, v], [1, mix(v, 0.58, "#000")]]);
      let extra = "", body = "";
      const seen = new Map();
      ART.tile.forEach((layer, li) => {
        body += shapesSvg(layer, (p) => {
          const key = `${li}${p.color}${p.opacity}`;
          if (!seen.has(key)) { seen.set(key, `f${seen.size}`); extra += linear(seen.get(key), 180, layer.fade.map(([at, a]) => [at, p.color, +(a * p.opacity).toFixed(3)])); }
          return { c: `url(#${seen.get(key)})`, o: 1 };
        });
      });
      return [defs + extra, rect("url(#b)") + body];
    },
    aurora: () => [
      radial("r1", 0.6, 0.75, 0.12, 0.08, [[0, mix(c, 0.4, "#f4694a")], [1, mix(c, 0.4, "#f4694a"), 0]])
      + radial("r2", 0.6, 0.8, 0.55, 0.48, [[0, mix(c, 0.3, "#d946ef")], [1, mix(c, 0.3, "#d946ef"), 0]])
      + radial("r3", 0.7, 0.9, 1, 1, [[0, mix(c, 0.35, "#06b6d4")], [1, mix(c, 0.35, "#06b6d4"), 0]])
      + linear("s", 0, [[0, "#000000", 0.55], [0.6, "#000000", 0.1], [1, "#000000", 0.3]]),
      rect(mix(c, 0.7, "#000")) + rect("url(#r3)") + rect("url(#r2)") + rect("url(#r1)") + rect("url(#s)"),
    ],
    holo: () => [
      linear("s", 115, [[0.3, "#ffffff", 0], [0.42, "#ffffff", 0.75], [0.52, "#ffffff", 0], [0.62, "#ffffff", 0], [0.7, "#ffffff", 0.55], [0.8, "#ffffff", 0]]) + linear("t", 120, [[0, c, 0.34], [0.45, c, 0]]),
      rect("url(#s)") + rect("url(#t)"),
    ],
    metal: () => {
      const bars = (x0) => { let d = ""; for (let x = x0; x < W; x += 5) d += `M${x} 0h1v${n2(H)}h-1z`; return d; };
      return [linear("b", 105, [[0, "#c3c7cd"], [0.22, "#eef0f2"], [0.4, "#c9cdd3"], [0.58, "#f6f7f8"], [0.78, "#bfc4cb"], [1, "#dfe2e6"]]),
        `${rect("url(#b)")}<path fill="#ffffff" fill-opacity="0.13" d="${bars(0)}"/><path fill="#000000" fill-opacity="0.045" d="${bars(2)}"/><rect y="${n2(H - 2.4 * q)}" width="${W}" height="${n2(2.4 * q)}" fill="${c}"/>${frame(2.2 * q, 3 * q, "#ffffff", 0.8, 4.4 * q, 1)}${frame(2.2 * q, 3 * q, "#000000", 0.16, 4.4 * q)}`];
    },
    minimal: () => [linear("b", 160, [[0.4, "#ffffff"], [1, mixRgb(c, 0.09, "#fff")]]), rect("url(#b)")],
    damavand: () => [linear("b", 180, [[0, mix(c, 0.72, "#000")], [0.38, c], [0.72, mix(c, 0.45, "#f2a566")]]), `${rect("url(#b)")}<g transform="translate(${n2(-0.05 * W)} ${n2(-0.1 * H)}) scale(1.1)">${shapesSvg(ART.damavand[0])}</g>`],
    shamsa: () => {
      const x = -30 * q, y = -36 * q, s = 78 * q, g = [[0, "#fff0bd"], [0.45, "#d9a441"], [0.7, "#f8dd92"], [1, "#b67f26"]];
      return [`${radial("b", 0.9, 1.2, 1, 0, [[0, mix(c, 0.6, "#0a1024")], [1, mix(c, 0.22, "#070b18")]])}<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${n2(x)}" y1="${n2(y)}" x2="${n2(x + s)}" y2="${n2(y + s)}">${stopsOf(g)}</linearGradient>`,
        rect("url(#b)") + shapesSvg(ART.shamsa[0], (p) => ({ c: "url(#g)", o: p.opacity })) + frame(2.4 * q, 3.4 * q, "#e9be62", 0.55)];
    },
    geometric: () => ["", rect(v) + shapesSvg(ART.geometric[0])],
    banknote: () => [linear("b", 120, [[0, mixRgb(c, 0.16, "#fdf8ea")], [0.5, "#fdf8ea"], [1, mixRgb(c, 0.22, "#f7ecd0")]]),
      rect("url(#b)") + ART.banknote.map((l) => shapesSvg(l, () => ({ c, o: 0.5 }))).join("") + frame(2.4 * q, 2.6 * q, c, 0.6) + frame(2.4 * q + 2, 2.6 * q - 2, c, 0.6)],
    poster: () => [linear("b", 118, [[0.62, v], [0.62, mix(v, 0.74, "#000")]]), rect("url(#b)")],
    night: () => {
      const glow = mix(c, 0.55, "#fff");
      return [radial("b", 0.8, 0.9, 0.2, 0.3, [[0, mix(c, 0.38, "#08090c")], [1, "#08090c"]]) + linear("g", 100, [[0, glow], [0.5, mix(c, 0.8, "#fff")], [1, c, 0.3]]),
        `${rect("url(#b)")}<g opacity="0.75">${shapesSvg(ART.night[0], () => ({ c: "url(#g)", o: 1 }))}</g>${frame(0, CARD.radius, glow, 0.45)}`];
    },
    vertical: () => {
      const { w, h } = VERTICAL;
      return [linear("b", 200, [[0.35, v], [1, mix(v, 0.5, "#000")]], w, h), `<rect width="${n2(w)}" height="${n2(h)}" fill="url(#b)"/>${shapesSvg(ART.vertical[0], undefined, w, h)}`];
    },
  }[variant];
  const [defs, body] = make(), { w, h } = variant === "vertical" ? VERTICAL : CARD;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${n2(w)}" height="${n2(h)}" viewBox="0 0 ${n2(w)} ${n2(h)}">${defs ? `<defs>${defs}</defs>` : ""}${body}</svg>`;
}
/** صدف هولوگرام: conic-gradient(from 210deg at 70% 20%, …) */
export const HOLO = { from: 210, at: [0.7, 0.2], colors: ["#ffd6e8", "#d9d4ff", "#bfe9ff", "#c9ffe9", "#fff6c9", "#ffd9c4", "#ffd6e8"] };
/** یک رنگ تخت نزدیک به زمینه، برای زیر نقش */
export const flat = (variant, c) => ({ holo: "#d9d4ff", metal: "#dfe2e6", minimal: "#ffffff", banknote: "#fdf8ea", aurora: mix(c, 0.7, "#000"), damavand: mix(c, 0.72, "#000"), shamsa: mix(c, 0.22, "#070b18"), night: "#08090c" })[variant] ?? deep(c);
