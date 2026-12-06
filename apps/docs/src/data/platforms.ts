// هر کامپوننت در کدام نسخه‌های کاشی هست: تب «استفاده»ِ صفحهٔ هر کامپوننت (components/PlatformSection.astro).
// هیچ چیز اینجا دستی نوشته نمی‌شود؛ هر ستون از همان منبعی می‌آید که خود آن نسخه از آن ساخته می‌شود:
//   React و shadcn   رجیستری (data/registry.ts)، که از packages/react/src ساخته می‌شود
//   وب کامپوننت      ELEMENT_DOCS (data/elements.ts)، همان بخش «وب کامپوننت» صفحه، و KASHI_ELEMENTS پکیج
//   Vue، Svelte و وردپرس  هر سه از فهرست وب کامپوننت‌ها ساخته می‌شوند (packages/vue|svelte/scripts/generate.mjs، apps/wordpress/scripts/build.mjs)
//   Flutter         packages/flutter/coverage.json (tool/check_coverage.mjs در CI می‌بیند هر نامش در lib/ هست)
//   فیگما           پیوند docs هر کامپوننت کیت در apps/figma-plugin/src، با همان نام‌های مستعار خود کیت (04-kit.js)
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { registryItems } from "./registry";
import { ELEMENT_DOCS } from "./elements";

export type PlatformKey = "react" | "shadcn" | "elements" | "vue" | "svelte" | "wordpress" | "flutter" | "figma"
  | "js" | "svg" | "php" | "python" | "go" | "schemas";

export interface Platform {
  key: PlatformKey;
  label: string;
  /** نام‌هایی که در کد نوشته می‌شوند؛ خالی یعنی این نسخه کامپوننت را ندارد */
  names: string[];
  /** راهنمای نصب همان نسخه */
  href: string;
  /** یک خط دربارهٔ این نسخه */
  note: string;
}

const repo = (p: string) => path.resolve(process.cwd(), "../..", p);
const read = (p: string) => readFileSync(repo(p), "utf8");
const pascal = (tag: string) => tag.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase());

// وب کامپوننت‌هایی که پکیج واقعاً ثبت می‌کند؛ Vue، Svelte و وردپرس دقیقاً برای همین‌ها ساخته می‌شوند
const KASHI_ELEMENTS = new Set(
  [...(read("packages/elements/src/index.ts").match(/KASHI_ELEMENTS = \[([\s\S]*?)\]/)?.[1] ?? "").matchAll(/"(kashi-[a-z0-9-]+)"/g)].map((m) => m[1]),
);

const FLUTTER: Record<string, string[]> = JSON.parse(read("packages/flutter/coverage.json")).pages;

// فیگما: docs: "x" در کیت، با نام‌های مستعار DOC_ALIASES و همان قاعدهٔ docsUrl (۰۴-kit.js)
const FIGMA = (() => {
  const dir = repo("apps/figma-plugin/src");
  const src = readdirSync(dir).filter((f) => f.endsWith(".js")).map((f) => readFileSync(path.join(dir, f), "utf8")).join("\n");
  const aliasBlock = src.match(/const DOC_ALIASES = \{([\s\S]*?)\};/)?.[1] ?? "";
  const aliases = Object.fromEntries([...aliasBlock.matchAll(/"?([a-z0-9-]+)"?\s*:\s*"([a-z0-9/-]+)"/g)].map((m) => [m[1], m[2]]));
  const pages = (sec: string) => new Set(readdirSync(path.resolve(process.cwd(), "src/pages/docs", sec)).filter((f) => /\.(mdx|astro)$/.test(f)).map((f) => f.replace(/\.(mdx|astro)$/, "")));
  const components = pages("components"), persian = pages("persian");
  const out = new Map<string, number>();
  for (const [, name] of src.matchAll(/docs:\s*"([a-z0-9/-]+)"/g)) {
    const t = aliases[name] ?? name;
    const p = t.includes("/") ? `/docs/${t}/` : components.has(t) ? `/docs/components/${t}/` : persian.has(t) ? `/docs/persian/${t}/` : undefined;
    if (p) out.set(p, (out.get(p) ?? 0) + 1);
  }
  return out;
})();

// همهٔ نام‌هایی که @kashi-ui/react بیرون می‌دهد (کامپوننت، hook و ابزار)
const REACT_EXPORTS = new Set(
  [...read("packages/react/src/index.ts").matchAll(/export \{([^}]+)\} from/g)].flatMap((m) => m[1].split(",").map((n) => n.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop()!)),
);

/** نام‌هایی که خود صفحه از یک پکیج کاشی import می‌کند (مثل Switch در صفحهٔ سوییچ، که در فایل Checkbox است) */
function pageImports(pagePath: string, pkg: string): string[] {
  const re = new RegExp(`import \\{([^}]+)\\} from "${pkg.replace("/", "\\/")}"`, "g");
  return [...new Set([...pageText(pagePath).matchAll(re)].flatMap((m) => m[1].split(",").map((n) => n.trim().replace(/^type\s+/, "")).filter(Boolean)))];
}

let REGISTRY: ReturnType<typeof registryItems> | undefined;

/** نسخه‌های کاشی برای صفحهٔ path (مثل "/docs/components/button/")؛ undefined برای صفحه‌ای که کامپوننت نیست */
export function platformsFor(pagePath: string): Platform[] | undefined {
  REGISTRY ??= registryItems("https://kashi.sepantapouya.com").filter((it) => !it.meta!.helper);
  // فیلدهای صفحهٔ «فیلد فارسی» با لنگر به همان صفحه می‌رسند (/docs/persian/input/#mobile)
  // React: فایل‌هایی که رجیستری به این صفحه نسبت می‌دهد، و هر چه خود صفحه از @kashi-ui/react نشان می‌دهد
  const imported = pageImports(pagePath, "@kashi-ui/react").filter((n) => REACT_EXPORTS.has(n));
  const items = REGISTRY.filter((it) => it.meta!.href?.replace(/#.*$/, "") === pagePath || it.meta!.exports.some((e) => imported.includes(e)));
  const react = [...new Set([...items.filter((it) => it.meta!.href?.replace(/#.*$/, "") === pagePath).flatMap((it) => it.meta!.exports), ...imported])];
  const shadcn = items.map((it) => `@kashi/${it.name}`);
  const tags = (ELEMENT_DOCS[pagePath]?.tags ?? []).filter((t) => KASHI_ELEMENTS.has(t));
  const flutter = FLUTTER[pagePath.replace(/^\/docs\//, "").replace(/\/$/, "")] ?? [];
  const figma = FIGMA.get(pagePath) ?? 0;
  const fa = (n: number) => n.toLocaleString("fa-IR");

  if (!react.length && !tags.length && !flutter.length && !figma) return undefined;
  const rows: Platform[] = [
    { key: "react", label: "React", names: react, href: "/docs/installation/", note: "Next.js، Vite، Remix و هر پروژهٔ React" },
    { key: "shadcn", label: "shadcn", names: shadcn, href: "/docs/installation/#رجیستری-shadcn", note: "کد خود کامپوننت در پروژهٔ شما کپی می‌شود" },
    { key: "elements", label: "وب کامپوننت", names: tags.map((t) => `<${t}>`), href: "/docs/web-components/", note: "HTML ساده، Angular، Laravel، Django و هر فریم‌ورکی" },
    { key: "vue", label: "Vue", names: tags.map(pascal), href: "/docs/vue/", note: "Vue 3 و Nuxt، با v-model" },
    { key: "svelte", label: "Svelte", names: tags.map(pascal), href: "/docs/svelte/", note: "Svelte 5 و SvelteKit، با bind:value" },
    { key: "wordpress", label: "وردپرس", names: tags.map((t) => `kashi/${t.replace(/^kashi-/, "")}`), href: "/docs/wordpress/", note: "بلوک گوتنبرگ، شورت‌کد و ویجت المنتور" },
    { key: "flutter", label: "Flutter", names: flutter, href: "/docs/flutter/", note: "اپ موبایل، هم‌اندازه با وب" },
    { key: "figma", label: "فیگما", names: figma ? [figma > 1 ? `${fa(figma)} کامپوننت` : "کامپوننت"] : [], href: "/docs/figma/", note: "کیت فیگمای هم‌خوان با کد" },
  ];

  // صفحهٔ خود یک کتابخانه (همان که دستور نصبش npm i @kashi-ui/persian یا bank-logos است): اول نسخه‌های آن کتابخانه،
  // بعد فقط کامپوننت‌هایی که صفحه واقعاً دارد؛ ستون خالی React یا وب کامپوننت اینجا معنی ندارد
  const lib = installs(pagePath);
  if (lib) {
    // صفحهٔ کتابخانه کامپوننت‌های React را با import نمی‌آورد، در نمونه‌کد متن نشان می‌دهد: `<RelativeTime date={d} />`.
    // فقط داخل کد (`…` و بلوک ```) تا کامپوننت‌های خود سایت (مثل <CodeBlock> در صفحه‌های astro) شمرده نشوند
    const code = [...pageText(pagePath).matchAll(/```[\s\S]*?```|`[^`\n]+`/g)].map((m) => m[0]).join("\n");
    const shown = [...new Set([...code.matchAll(/<([A-Z]\w*)[\s/>]/g)].map((m) => m[1]).filter((n) => REACT_EXPORTS.has(n)))];
    const more = REGISTRY.filter((it) => it.meta!.exports.some((e) => shown.includes(e)));
    const r = rows.find((x) => x.key === "react")!, sh = rows.find((x) => x.key === "shadcn")!;
    r.names = [...new Set([...r.names, ...shown])];
    sh.names = [...new Set([...sh.names, ...more.map((it) => `@kashi/${it.name}`)])];
  }
  if (lib === "@kashi-ui/persian") {
    return [
      { key: "js", label: "جاوااسکریپت", names: pageImports(pagePath, lib), href: pagePath, note: "@kashi-ui/persian؛ مرورگر، Node.js، Bun و Deno، با TypeScript" },
      { key: "schemas", label: "Zod و Yup", names: ["@kashi-ui/schemas"], href: "/docs/schemas/", note: "اسکیمای آماده برای فرم‌ها، با پیام فارسی" },
      { key: "php", label: "PHP و Laravel", names: [JSON.parse(read("ports/php/composer.json")).name], href: "/docs/server/", note: "قانون‌های اعتبارسنجی Laravel، همان نتیجهٔ فرانت" },
      { key: "python", label: "Python و Django", names: [read("ports/python/pyproject.toml").match(/^name = "([^"]+)"/m)?.[1] ?? "kashi-persian"], href: "/docs/server/", note: "validator و field برای Django" },
      { key: "go", label: "Go", names: [read("ports/go/go.mod").match(/^module (\S+)/m)?.[1] ?? ""].filter(Boolean), href: "/docs/server/", note: "با همان نمونه‌های تست مشترک" },
      ...rows.filter((r) => r.names.length),
    ];
  }
  if (lib === "@kashi-ui/bank-logos") {
    return [
      { key: "js", label: "جاوااسکریپت", names: pageImports(pagePath, lib), href: pagePath, note: "@kashi-ui/bank-logos؛ در هر فریم‌ورکی" },
      { key: "svg", label: "فایل SVG", names: ["@kashi-ui/bank-logos/svg/*"], href: pagePath, note: "برای HTML، فیگما و هر ابزار دیگری" },
      ...rows.filter((r) => r.names.length),
    ];
  }
  return rows;
}

/** متن منبع صفحه (mdx یا astro) */
function pageText(pagePath: string): string {
  const rel = pagePath.replace(/^\/docs\//, "").replace(/\/$/, "");
  for (const ext of [".mdx", ".astro"]) {
    try { return readFileSync(path.resolve(process.cwd(), "src/pages/docs", rel + ext), "utf8"); } catch { /* next extension */ }
  }
  return "";
}

/** پکیجی که خود صفحه نصبش را می‌گوید (<Install command="npm i @kashi-ui/…" />)، اگر کتابخانه باشد */
function installs(pagePath: string): string | undefined {
  return pageText(pagePath).match(/<Install command="npm i (@kashi-ui\/(?:persian|bank-logos))"/)?.[1];
}
