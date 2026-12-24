// هر کامپوننت در کدام فریمورک‌ها هست و آن‌جا چه نامی دارد (تب «فریمورک‌ها» در صفحه‌های کامپوننت).
// هیچ‌چیز دستی نوشته نمی‌شود: React از رجیستری، وب کامپوننت و Vue و Svelte و وردپرس از manifest.json، و Flutter از flutter.json
// که نام‌هایش هنگام ساخت سایت در کد پکیج جست‌وجو می‌شوند؛ نامی که دیگر نباشد ساخت را می‌شکند.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { registryItems } from "./registry";
import { ELEMENT_DOCS } from "./elements";
import FLUTTER from "./flutter.json";

const ROOT = `${process.cwd()}/../..`;
const SITE = "https://kashi.sepantapouya.com";
type El = { tag: string; name: string; module: string; attributes: string[]; model?: { prop: string } };
const MANIFEST: Record<string, El> = Object.fromEntries((JSON.parse(readFileSync(`${ROOT}/packages/elements/dist/manifest.json`, "utf8")).elements as El[]).map((e) => [e.tag, e]));

const dart = readdirSync(`${ROOT}/packages/flutter/lib/src`, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".dart")).map((f) => readFileSync(`${ROOT}/packages/flutter/lib/src/${f}`, "utf8")).join("\n");
for (const [path, names] of Object.entries(FLUTTER)) {
  if (!existsSync(`${process.cwd()}/src/pages${path.replace(/\/$/, "")}.mdx`)) throw new Error(`flutter.json: no page ${path}`);
  for (const n of names) if (!new RegExp(`(class|>\\??|void|Key) ${n}\\b`).test(dart)) throw new Error(`flutter.json: packages/flutter has no ${n} (${path})`);
}

export type FrameworkKey = "react" | "shadcn" | "html" | "vue" | "svelte" | "angular" | "wordpress" | "flutter" | "figma";
export interface Framework { key: FrameworkKey; name: string; icon: string; guide: string; names: string[]; code?: string; lang?: string; /** کامپوننت نیست؛ تابع‌های یک پکیج JavaScript */ functions?: boolean }

/** تگ نمونه با ویژگی‌های کوتاهش از نمونهٔ همان صفحه؛ JSON و مقدار بلند جا نمی‌گیرند */
function sampleOf(tag: string, html: string) {
  const open = new RegExp(`<${tag}\\b((?:[^>"']|"[^"]*"|'[^']*')*)>\\s*(</${tag}>)?`).exec(html);
  const attrs = [...(open?.[1] ?? "").matchAll(/\s([\w-]+)(?:=("[^"]*"|'[^']*'))?/g)].filter(([, n, v]) => !/^(style|class|id|data-)/.test(n) && !(v && (v.length > 40 || /[{[]/.test(v))));
  return { attrs: attrs.slice(0, 4).map((m) => m[0]).join(""), content: Boolean(open && !open[2]) };
}

/** نام‌هایی که صفحه با import از یک پکیج معرفی می‌کند */
function importsOf(path: string, pkg: string) {
  const file = [".mdx", ".astro"].map((e) => `${process.cwd()}/src/pages${path.replace(/\/$/, "")}${e}`).find(existsSync);
  const text = file ? readFileSync(file, "utf8") : "";
  return [...new Set([...text.matchAll(new RegExp(`import \\{([^}]+)\\} from "${pkg}"`, "g"))].flatMap((m) => m[1].split(",").map((n) => n.trim())).filter((n) => n && !n.startsWith("type ")))];
}

export function frameworksOf(url: string): Framework[] {
  // صفحهٔ انگلیسی همان کامپوننت است؛ پیوندهای رجیستری و elements.ts در نسخهٔ انگلیسی با /en/ شروع می‌شوند
  const path = url.replace(/^\/en(?=\/)/, "");
  let all = registryItems(SITE).filter((it) => !it.meta!.helper && it.meta!.href?.replace(/^\/en(?=\/)/, "").replace(/#.*$/, "") === path);
  const slug = path.split("/").at(-2);
  all.sort((a, b) => Number(b.name === slug) - Number(a.name === slug));
  let react = [...new Set(all.flatMap((it) => it.meta!.exports))];
  if (!all.length) {
    // کامپوننتی که در فایل دیگری است (Switch در Checkbox.tsx) یا hook است (useForm)
    react = importsOf(path, "@kashi-ui/react");
    all = registryItems(SITE).filter((it) => !it.meta!.helper && react.some((n) => it.files.some((f) => new RegExp(`^export (const|function) ${n}\\b`, "m").test(f.content))));
  }
  const doc = ELEMENT_DOCS[url] ?? ELEMENT_DOCS[path];
  const els = (doc?.tags ?? []).map((t) => MANIFEST[t]).filter(Boolean);
  const el = els[0];
  const flutter = (FLUTTER as Record<string, string[]>)[path];
  const s = el ? sampleOf(el.tag, doc.html) : { attrs: "", content: false };
  const close = (name: string, attrs: string) => (s.content ? `<${name}${attrs}>…</${name}>` : `<${name}${attrs} />`);
  const prop = el?.model?.prop;
  const own = prop ? s.attrs.replace(new RegExp(`\\s${prop}(=("[^"]*"|'[^']*'))?(?=\\s|$)`), "") : s.attrs;
  const names = els.map((e) => e.name);
  const list: Framework[] = [
    { key: "react", name: "React", icon: "brand-react", guide: "/docs/installation/", names: react, lang: "tsx", code: react.length ? `import { ${react.slice(0, 3).join(", ")} } from "@kashi-ui/react";` : undefined },
    { key: "shadcn", name: "shadcn/ui", icon: "brand-shadcnui", guide: "/docs/installation/#رجیستری-shadcn", names: all.map((it) => it.name), lang: "bash", code: all.length ? `npx shadcn@latest add ${all.slice(0, 3).map((it) => `@kashi/${it.name}`).join(" ")}` : undefined },
    { key: "html", name: "HTML", icon: "brand-html5", guide: "/docs/web-components/", names: els.map((e) => `<${e.tag}>`), lang: "html", code: el && `<script type="module">\n  import "@kashi-ui/elements/${el.module}.js";\n</script>\n<${el.tag}${s.attrs}>${s.content ? "…" : ""}</${el.tag}>` },
    { key: "vue", name: "Vue", icon: "vue", guide: "/docs/vue/", names, lang: "vue", code: el && [
      "<script setup>", ...(prop ? ['import { ref } from "vue";'] : []), `import { ${el.name} } from "@kashi-ui/vue";`, ...(prop ? ["", "const value = ref();"] : []), "</script>", "",
      "<template>", `  ${close(el.name, `${prop ? ' v-model="value"' : ""}${own}`)}`, "</template>",
    ].join("\n") },
    { key: "svelte", name: "Svelte", icon: "brand-svelte", guide: "/docs/svelte/", names, lang: "svelte", code: el && [
      "<script>", `  import { ${el.name} } from "@kashi-ui/svelte";`, ...(prop ? ["", "  let value = $state();"] : []), "</script>", "",
      close(el.name, `${prop ? (prop === "value" ? " bind:value" : ` bind:${prop}={value}`) : ""}${own}`),
    ].join("\n") },
    { key: "angular", name: "Angular", icon: "brand-angular", guide: "/docs/web-components/#vue-svelte-و-angular", names: els.map((e) => `<${e.tag}>`), lang: "ts", code: el && `import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";\nimport "@kashi-ui/elements/${el.module}.js";\n\n@Component({\n  selector: "app-example",\n  schemas: [CUSTOM_ELEMENTS_SCHEMA],\n  template: \`<${el.tag}${s.attrs}>${s.content ? "…" : ""}</${el.tag}>\`,\n})\nexport class Example {}` },
    { key: "wordpress", name: "WordPress", icon: "brand-wordpress", guide: "/docs/wordpress/", names: els.map((e) => `[${e.tag}]`), lang: "text", code: el && `[${el.tag}${s.attrs}]${s.content ? `…[/${el.tag}]` : ""}` },
    { key: "flutter", name: "Flutter", icon: "brand-flutter", guide: "/docs/flutter/", names: flutter ?? [], lang: "dart", code: flutter && (flutter.length ? `import 'package:kashi/kashi.dart'; // ${flutter.slice(0, 2).join(", ")}` : "import 'package:kashi/kashi.dart';") },
    // پوشش فیگما را apps/figma-plugin/test/run.mjs برای همهٔ صفحه‌ها اجباری می‌کند
    { key: "figma", name: "Figma", icon: "brand-figma", guide: "/docs/figma/", names: [] },
  ];
  for (const pkg of ["@kashi-ui/bank-logos", "@kashi-ui/persian"]) {
    const fns = importsOf(path, pkg);
    if (react.length || !fns.length) continue;
    for (const f of list) if (["react", "html", "vue", "svelte", "angular"].includes(f.key) && !f.names.length) Object.assign(f, { names: fns, functions: true, lang: "ts", code: `import { ${fns.slice(0, 3).join(", ")} } from "${pkg}";` });
  }
  return list;
}
/** در این محیط هست؟ */
export const available = (f: Framework) => f.key === "figma" || f.names.length > 0 || Boolean(f.code);
