// src/components/*.svelte، src/index.js و src/index.d.ts را از @kashi-ui/elements/manifest.json می‌سازد.
// هر فایل فقط ماژول عنصر خودش را وارد می‌کند تا tree-shaking کار کند. این فایل‌ها ساختگی‌اند؛ دستی ویرایش نکنید.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { elements } = JSON.parse(readFileSync(require.resolve("@kashi-ui/elements/manifest.json"), "utf8"));
const NOTE = "ساخته‌شده با scripts/generate.mjs از @kashi-ui/elements/manifest.json؛ دستی ویرایش نکنید.";

rmSync("src/components", { recursive: true, force: true });
mkdirSync("src/components", { recursive: true });
for (const e of elements) {
  const m = e.model;
  // Svelte فرزندِ slot="footer" را جدا از بقیه می‌فرستد؛ اگر اینجا گرفته نشود، دکمه‌های دیالوگ و کارت بی‌صدا گم می‌شوند
  const named = e.slots?.length ? `>\n  {#snippet named()}\n${e.slots.map((s) => `    {#if $$slots["${s}"]}<slot name="${s}" />{/if}`).join("\n")}\n  {/snippet}\n</Kashi>` : " />";
  const on = e.onByDefault ? ` onByDefault={${JSON.stringify(e.onByDefault)}}` : "";
  const script = m
    ? `  let { ${m.prop} = $bindable(), element = $bindable(), ...rest } = $props();`
    : `  let { element = $bindable(), ...rest } = $props();`;
  const tagLine = m
    ? `<Kashi tag="${e.tag}" model={${JSON.stringify(m)}} bind:value={${m.prop}} bind:element${on} {...rest}${named}`
    : `<Kashi tag="${e.tag}" bind:element${on} {...rest}${named}`;
  writeFileSync(
    `src/components/${e.name}.svelte`,
    `<!-- ${NOTE} -->\n<!-- \`<${e.tag}>\`${m ? `، bind:${m.prop}` : ""} -->\n<script>\n  import Kashi from "../Kashi.svelte";\n  import "@kashi-ui/elements/${e.module}.js";\n${script}\n</script>\n\n${tagLine}\n`,
  );
}
writeFileSync(
  "src/index.js",
  `// ${NOTE}\nexport { setLocale } from "@kashi-ui/elements/base.js";\nexport { default as Kashi } from "./Kashi.svelte";\n` +
    elements.map((e) => `export { default as ${e.name} } from "./components/${e.name}.svelte";`).join("\n") +
    `\n\n/** نام همهٔ کامپوننت‌ها، به ترتیب manifest */\nexport const KASHI_SVELTE_COMPONENTS = ${JSON.stringify(elements.map((e) => e.name))};\n`,
);
// تایپ‌ها: هر ویژگی یا رویداد عنصر مجاز است؛ propِ مدل bindable است
writeFileSync(
  "src/index.d.ts",
  `// ${NOTE}\nimport type { Component, Snippet } from "svelte";\nexport { setLocale } from "@kashi-ui/elements/base.js";\n\n` +
    `type Rest = { element?: HTMLElement; children?: Snippet; [attribute: string]: unknown };\n` +
    `export declare const Kashi: Component<{ tag: string; model?: { prop: string; events: string[] } | null; value?: unknown } & Rest, {}, "value" | "element">;\n` +
    elements
      .map((e) =>
        e.model
          ? `/** \`<${e.tag}>\` با bind:${e.model.prop} */\nexport declare const ${e.name}: Component<{ ${e.model.prop}?: unknown } & Rest, {}, "${e.model.prop}" | "element">;`
          : `/** \`<${e.tag}>\` */\nexport declare const ${e.name}: Component<Rest, {}, "element">;`,
      )
      .join("\n") +
    `\n\nexport declare const KASHI_SVELTE_COMPONENTS: readonly string[];\n`,
);
console.log(`svelte: ${elements.length} components, ${elements.filter((e) => e.model).length} with bind`);
