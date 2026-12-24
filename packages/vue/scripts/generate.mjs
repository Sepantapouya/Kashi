// src/components/*.ts و src/index.ts را از @kashi-ui/elements/manifest.json می‌سازد: یک کامپوننت Vue برای هر عنصر.
// هر فایل فقط ماژول عنصر خودش را وارد می‌کند تا tree-shaking کار کند. این فایل‌ها ساختگی‌اند؛ دستی ویرایش نکنید.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { elements } = JSON.parse(readFileSync(require.resolve("@kashi-ui/elements/manifest.json"), "utf8"));
const HEAD = "// ساخته‌شده با scripts/generate.mjs از @kashi-ui/elements/manifest.json؛ دستی ویرایش نکنید.\n";

rmSync("src/components", { recursive: true, force: true });
mkdirSync("src/components", { recursive: true });
for (const e of elements) {
  writeFileSync(
    `src/components/${e.name}.ts`,
    HEAD +
      // define.js اول: پیش از ثبت عنصر باید بداند صفحه HTML سرور دارد
      `import { defineKashiElement } from "../define.js";\n` +
      `import "@kashi-ui/elements/${e.module}.js";\n\n` +
      `/** \`<${e.tag}>\`${e.model ? ` با v-model روی ${e.model.prop}` : ""} */\n` +
      `export const ${e.name} = defineKashiElement("${e.tag}", ${JSON.stringify(e.model)}, ${JSON.stringify(e.properties)}${e.onByDefault ? `, ${JSON.stringify(e.onByDefault)}` : ""});\n`,
  );
}
writeFileSync(
  "src/index.ts",
  HEAD +
    `export { defineKashiElement } from "./define.js";\nexport type { KashiModel, KashiComponent } from "./define.js";\n` +
    `export { setLocale } from "@kashi-ui/elements/base.js";\n\n` +
    elements.map((e) => `export { ${e.name} } from "./components/${e.name}.js";`).join("\n") +
    "\n\n/** نام همهٔ کامپوننت‌ها، به ترتیب manifest */\n" +
    `export const KASHI_VUE_COMPONENTS = ${JSON.stringify(elements.map((e) => e.name))} as const;\n`,
);
console.log(`vue: ${elements.length} components, ${elements.filter((e) => e.model).length} with v-model`);
