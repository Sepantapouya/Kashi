// تست‌های fixture مهاجرت: هر NAME.input.tsx باید دقیقاً NAME.output.tsx شود،
// و اجرای دوباره روی خروجی چیزی را عوض نکند (idempotent).
// برای ساختن خروجی‌های تازه: UPDATE_FIXTURES=1 npm test -w @kashi-ui/codemod (و حتماً diff را بازبینی کنید)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { migrateSources } from "../src/migrate/run.mjs";

const root = new URL("./migrate-fixtures/", import.meta.url).pathname;
const update = process.env.UPDATE_FIXTURES === "1";

for (const from of ["mui", "antd"]) {
  const dir = join(root, from);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".input.tsx")).sort()) {
    const name = f.replace(".input.tsx", "");
    const outFile = join(dir, `${name}.output.tsx`);
    test(`migrate ${from}: ${name}`, () => {
      const input = readFileSync(join(dir, f), "utf8");
      const { outputs } = migrateSources(from, [{ file: `${name}.tsx`, code: input }]);
      const [r] = outputs;
      assert.equal(r.error, undefined, r.error);
      if (update || !existsSync(outFile)) writeFileSync(outFile, r.code);
      assert.equal(r.code, readFileSync(outFile, "utf8"));
      // هر کار دستی که کامنت دارد، در کد هم دیده شود
      for (const m of r.manual) assert.ok(typeof m.line === "number" && m.line > 0, `${name}: خط نامعتبر`);
    });
    test(`migrate ${from}: ${name} (idempotent)`, () => {
      const once = readFileSync(existsSync(outFile) ? outFile : join(dir, f), "utf8");
      const { outputs } = migrateSources(from, [{ file: `${name}.tsx`, code: once }]);
      assert.equal(outputs[0].code, once);
    });
  }
}
