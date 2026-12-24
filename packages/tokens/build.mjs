// توکن‌ها را از src/tokens.js به CSS، JSON و JS تبدیل می‌کند.
import { mkdirSync, writeFileSync, copyFileSync, readFileSync } from "node:fs";
import * as t from "./src/tokens.js";
import { writeDtcg } from "./dtcg.mjs";

const key = (k) => String(k).replace(".", "_");
const decls = (prefix, obj) =>
  Object.entries(obj).map(([k, v]) => `  --k-${prefix}${key(k)}: ${v};`);

// brand نام مستعار رنگ برند است؛ برای عوض کردن برند فقط --k-brand-* را بازنویسی کنید
const brand = Object.fromEntries(Object.keys(t.palette.firoozeh).map((k) => [k, `var(--k-firoozeh-${k})`]));

const primitives = [
  ...decls("", t.knobs),
  ...Object.entries(t.palette).flatMap(([name, scale]) => decls(`${name}-`, scale)),
  ...decls("brand-", brand),
  ...decls("space-", t.space),
  ...decls("radius-", t.radius),
  ...decls("font-", t.font.family),
  ...decls("text-", t.font.size),
  ...decls("weight-", t.font.weight),
  ...decls("leading-", t.font.leading),
  // نقش‌های متن: فقط ارجاع به پله‌های بالا، مثلاً --k-type-label-size: var(--k-text-sm)
  ...Object.entries(t.text).flatMap(([role, r]) =>
    decls(`type-${role}-`, {
      family: `var(--k-font-${r.family})`,
      size: `var(--k-text-${key(r.size)})`,
      weight: `var(--k-weight-${r.weight})`,
      leading: `var(--k-leading-${r.leading})`,
    }),
  ),
  ...decls("shadow-", t.shadow),
  ...decls("duration-", t.motion.duration),
  ...decls("ease-", t.motion.easing),
  ...decls("z-", t.zIndex),
  ...decls("breakpoint-", t.breakpoint),
  ...Object.entries(t.control).flatMap(([k, v]) => (typeof v === "object" ? decls(`control-${k}-`, v) : decls("control-", { [k]: v }))),
  // پیش‌فرض اندازه‌های کامپوننت‌ها: --k-avatar-size-md، --k-drawer-width-default
  ...Object.entries(t.component).flatMap(([c, props]) =>
    Object.entries(props).flatMap(([prop, v]) => (typeof v === "object" ? decls(`${c}-${prop}-`, v) : decls(`${c}-${prop}-`, { default: v }))),
  ),
];

const hc = (name, indent) => decls("", t.contrastThemes[name]).map((d) => indent + d.trim()).join("\n");

const css = `/* @kashi-ui/tokens — این فایل خودکار ساخته شده است */
:root {
${primitives.join("\n")}
}

:root, [data-theme="dark"] {
  color-scheme: dark;
${decls("", t.themes.dark).join("\n")}
}

[data-theme="light"] {
  color-scheme: light;
${decls("", t.themes.light).join("\n")}
}

/* کنتراست بالا: خودکار با تنظیم سیستم‌عامل، مگر data-contrast="normal" روی ریشه */
@media (prefers-contrast: more) {
  :root:not([data-contrast="normal"]),
  :root:not([data-contrast="normal"]) [data-theme="dark"] {
${hc("dark", "    ")}
  }
  :root:not([data-contrast="normal"])[data-theme="light"],
  :root:not([data-contrast="normal"]) [data-theme="light"] {
${hc("light", "    ")}
  }
}

/* کنتراست بالا به انتخاب کاربر: data-contrast="more" (بهتر است روی <html>) */
[data-contrast="more"],
[data-contrast="more"] [data-theme="dark"],
[data-theme="dark"] [data-contrast="more"] {
${hc("dark", "  ")}
}
[data-contrast="more"][data-theme="light"],
[data-contrast="more"] [data-theme="light"],
[data-theme="light"] [data-contrast="more"] {
${hc("light", "  ")}
}
`;

mkdirSync("dist", { recursive: true });
writeFileSync("dist/tokens.css", css);
writeFileSync("dist/tokens.json", JSON.stringify(t, null, 2));
const dtcgFiles = writeDtcg(t, "dist/dtcg");
copyFileSync("src/tokens.js", "dist/tokens.js");
copyFileSync("src/theme.js", "dist/theme.js");
copyFileSync("src/contrast.js", "dist/contrast.js");
copyFileSync("src/agent.js", "dist/agent.js");
writeFileSync(
  "dist/index.js",
  'export * from "./tokens.js";\nexport { createTheme, brandScale, fontFace, fontStack, FALLBACK_SANS } from "./theme.js";\n' +
    'export { checkContrast, suggestBrand, brandHexScale, contrastRatio, CONTRAST_PAIRS, HIGH_CONTRAST_PAIRS, CHART_PAIRS } from "./contrast.js";\n' +
    'export { agentKit, AGENTS } from "./agent.js";\n',
);
writeFileSync(
  "dist/index.d.ts",
  Object.keys(t)
    .map((name) => `export declare const ${name}: ${JSON.stringify(t[name], null, 2)};`)
    .join("\n\n") + "\n\n" + readFileSync("src/theme.d.ts", "utf8") + readFileSync("src/contrast.d.ts", "utf8") + readFileSync("src/agent.d.ts", "utf8"),
);
console.log(`tokens: ${primitives.length} primitives, ${Object.keys(t.themes.dark).length} semantic, ${dtcgFiles.length} DTCG files`);
