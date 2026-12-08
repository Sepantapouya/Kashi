// اجرای همان تست‌ها با Stylelint 16: هر import از "stylelint" (در تست و در خود پلاگین) به stylelint-v16 می‌رود
import { register } from "node:module";
register(
  "data:text/javascript," +
    encodeURIComponent(`export async function resolve(s, c, next) { return next(s === "stylelint" ? "stylelint-v16" : s, c); }`),
  import.meta.url,
);
globalThis.__KASHI_STYLELINT_MAJOR = 16;
