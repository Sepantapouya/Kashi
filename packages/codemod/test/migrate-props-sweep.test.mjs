// پیمایش همهٔ propها: برای هر کامپوننت جدول‌های MUI و Ant Design، هر prop که نگاشت دارد با سه نوع مقدار
// (متن، true، متغیر پویا) جداگانه مهاجرت داده می‌شود. ابزار نباید روی هیچ prop پشتیبانی‌شده‌ای بشکند؛
// هر عنصر یا به کاشی تبدیل می‌شود یا کار دستی‌اش با کامنت TODO و در گزارش می‌آید.
import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateSources } from "../src/migrate/run.mjs";
import { muiSpecs } from "../src/migrate/mui.mjs";
import { antdSpecs } from "../src/migrate/antd.mjs";

const VALUES = ['"x"', "{true}", "{dyn}"];
const muiSource = (name) =>
  /Picker$|PickersDay|LocalizationProvider/.test(name) ? "@mui/x-date-pickers" : /^DataGrid/.test(name) ? "@mui/x-data-grid" : /^Loading/.test(name) ? "@mui/lab" : "@mui/material";
const propsOf = (spec) => Object.keys(spec?.props ?? spec?.spec?.props ?? {});

function sweep(from, specs, importFor) {
  for (const [name, spec] of Object.entries(specs)) {
    const props = propsOf(spec);
    if (!props.length) continue;
    test(`${from} ${name}: ${props.length} prop × ${VALUES.length} مقدار بدون شکستن`, () => {
      const root = name.split(".")[0];
      const els = props.flatMap((p) => VALUES.map((v) => `      <${name} ${p}=${v}>متن</${name}>`));
      // propهای DOM معمولی (بدون نگاشت) از pass هر کامپوننت رد می‌شوند
      els.push(`      <${name} id="x" data-testid="t" className="c" aria-describedby="d">متن</${name}>`);
      const code = `import { useState } from "react";\n${importFor(root)}\n\nexport function Sweep() {\n  const [dyn] = useState(1);\n  return (\n    <>\n${els.join("\n")}\n    </>\n  );\n}\n`;
      const { outputs } = migrateSources(from, [{ file: `${root}.tsx`, code }]);
      const [r] = outputs;
      assert.equal(r.error, undefined, `${name}: ${r.error}`);
      assert.equal(typeof r.code, "string");
      // یا چیزی تبدیل شد یا کار دستی ثبت شد؛ بی‌صدا رد شدن پذیرفته نیست
      assert.ok(r.changes.length + r.manual.length > 0, `${name}: نه تغییری، نه گزارشی`);
      for (const m of r.manual) assert.ok(m.line > 0 && m.message, `${name}: گزارش دستی بی‌خط یا بی‌پیام`);
    });
  }
}

sweep("mui", muiSpecs((x) => x), (root) => `import { ${root} } from "${muiSource(root)}";`);
sweep("antd", antdSpecs(), (root) => `import { ${root} } from "antd";`);
