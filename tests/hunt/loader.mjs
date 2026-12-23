// نمونه‌های مستندات (TSX) را در Node اجرا می‌کند و هر کامپوننتی را که ساخته می‌شود با propهایش ثبت می‌کند؛
// props.mjs همین propهای واقعی را یکی‌یکی خراب می‌کند. استفاده: node --import ./tests/hunt/loader.mjs …
import { registerHooks, createRequire } from "node:module";
import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = process.cwd();
const ts = createRequire(`${root}/package.json`)("typescript");
const JSX = "kashi-hunt:jsx";
const js = (source) => ({ format: "module", shortCircuit: true, source });

registerHooks({
  resolve(spec, ctx, next) {
    if (/^react\/jsx-(dev-)?runtime$/.test(spec) && ctx.parentURL?.includes("/apps/docs/src/")) return { url: JSX, shortCircuit: true };
    if (ctx.parentURL === JSX) ctx = { ...ctx, parentURL: pathToFileURL(`${root}/apps/docs/src/x.mjs`).href };
    if (spec.startsWith(".")) {
      for (const ext of ["", ".tsx", ".ts", ".js", "/index.ts"]) {
        const file = fileURLToPath(new URL(spec, ctx.parentURL)) + ext;
        if (existsSync(file) && statSync(file).isFile()) return { url: pathToFileURL(file).href, shortCircuit: true };
      }
    }
    return next(spec, ctx);
  },
  load(url, ctx, next) {
    if (url === JSX) return js('import * as R from "react/jsx-runtime";globalThis.__rendered??=[];const w=f=>(t,p,k)=>{if(typeof t!=="string"&&typeof t!=="symbol")globalThis.__rendered.push([t,p]);return f(t,p,k)};export const jsx=w(R.jsx),jsxs=w(R.jsxs),jsxDEV=w(R.jsx),Fragment=R.Fragment;');
    if (/\?raw$|\.svg(\?|$)/.test(url)) return js('export default ""');
    if (/\.(css|png|webp|jpg|astro)(\?.*)?$|^astro:/.test(url)) return js("export default {}");
    if (/\.json$/.test(url)) return js(`export default ${readFileSync(fileURLToPath(url), "utf8")}`);
    if (/\.tsx?$/.test(url)) {
      const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
      return js(outputText.replaceAll("import.meta.env", "({})"));
    }
    return next(url, ctx);
  },
});
