// «${…}» داخل رشتهٔ معمولی (' یا ") اجرا نمی‌شود و کد خام به کاربر یا صفحه‌خوان می‌رسد؛ TypeScript این را خطا نمی‌داند.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

const root = new URL("../../", import.meta.url).pathname;

test("هیچ قالبی در رشتهٔ معمولی جا نمانده است", () => {
  const bad = [];
  for (const pkg of ["elements", "react", "persian"]) {
    for (const name of readdirSync(join(root, pkg, "src"), { recursive: true }).filter((f) => /\.tsx?$/.test(f))) {
      const text = readFileSync(join(root, pkg, "src", name), "utf8");
      const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true);
      const visit = (node) => {
        if ((ts.isStringLiteral(node) || ts.isJsxText(node)) && node.text.includes("${")) bad.push(`${pkg}/src/${name}:${file.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
        ts.forEachChild(node, visit);
      };
      visit(file);
    }
  }
  assert.deepEqual(bad, []);
});
