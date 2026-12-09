// داده و منطق توکن‌های کاشی از @kashi-ui/eslint-plugin (یک منبع برای هر دو لینتر)؛ هر build تازه ساخته می‌شود
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = join(dirname(fileURLToPath(import.meta.url)), "..");
const eslintPlugin = join(here, "../eslint-plugin");
mkdirSync(join(here, "src/generated"), { recursive: true });
execFileSync(process.execPath, [join(eslintPlugin, "scripts/kashi-data.mjs"), join(here, "src/generated/kashi-data.ts")], { stdio: "inherit" });
const tokens = readFileSync(join(eslintPlugin, "src/tokens.ts"), "utf8").replace('"./generated/kashi-data.js"', '"./kashi-data.js"');
writeFileSync(join(here, "src/generated/tokens.ts"), "// کپی خودکار از packages/eslint-plugin/src/tokens.ts در build؛ دستی ویرایش نکنید.\n" + tokens);
