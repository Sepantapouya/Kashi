// رجیستری «کاشی برای shadcn/ui»: کامپوننت‌های فارسی که روی primitiveها و متغیرهای خود shadcn ساخته شده‌اند
// (Input، Select، Button، Popover؛ رنگ‌ها از --primary و --input و …)، نه کامپوننت‌های کاشی با ظاهر کاشی.
// منطق فارسی از @kashi-ui/persian می‌آید. فایل‌ها در registry/shadcn ریشهٔ مخزن‌اند و همان‌طور که هستند کپی می‌شوند.
//   npx shadcn@latest add https://kashi.sepantapouya.com/r/shadcn/plate-input.json
// وابستگی‌ها از importها خوانده می‌شوند: @/components/ui/x که در این رجیستری است نشانی کامل می‌گیرد و بقیه نام کامپوننت رسمی shadcn‌اند.
import { readFileSync, readdirSync } from "node:fs";

const ROOT = `${process.cwd()}/../..`;
const SRC = `${ROOT}/registry/shadcn`;
const VERSION = JSON.parse(readFileSync(`${ROOT}/packages/persian/package.json`, "utf8")).version as string;
const RANGE = `^${VERSION.split(".").slice(0, 2).join(".")}.0`;

export interface ShadcnItem {
  $schema: string;
  name: string;
  type: "registry:ui" | "registry:hook";
  title: string;
  description: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: { path: string; type: string; content: string }[];
  meta: { exports: string[]; fa: string; helper: boolean };
}

/** عنوان فارسی هر آیتم برای صفحهٔ مستندات */
const FA: Record<string, string> = {
  "national-id-input": "کد ملی",
  "mobile-input": "شماره موبایل",
  "card-number-input": "شماره کارت",
  "iban-input": "شماره شبا",
  "plate-input": "پلاک خودرو",
  "jalali-calendar": "تقویم شمسی",
  "jalali-date-picker": "انتخاب تاریخ شمسی",
  "postal-code-input": "کد پستی",
  "price-input": "مبلغ",
  "bill-input": "شناسهٔ قبض و پرداخت",
  "jalali-date-range-picker": "بازهٔ تاریخ شمسی",
  "use-digit-field": "هوک فیلدهای عددی فارسی",
};

let cache: ShadcnItem[] | null = null;

function build(): ShadcnItem[] {
  const files = readdirSync(SRC).filter((f) => /\.tsx?$/.test(f)).sort();
  const names = new Set(files.map((f) => f.replace(/\.tsx?$/, "")));
  return files.map((file) => {
    const name = file.replace(/\.tsx?$/, "");
    const code = readFileSync(`${SRC}/${file}`, "utf8");
    const hook = name.startsWith("use-");
    const deps = new Set<string>();
    const reg = new Set<string>();
    for (const [, spec] of code.matchAll(/from "([^"]+)"/g)) {
      const ui = spec.match(/^@\/(?:components\/ui|hooks)\/([\w-]+)$/);
      if (ui) reg.add(names.has(ui[1]) ? `kashi:${ui[1]}` : ui[1]);
      else if (spec.startsWith("@/lib/")) continue;
      else if (spec.startsWith(".")) throw new Error(`shadcn registry: ${file} import نسبی دارد (${spec}); از @/components/ui یا @/hooks استفاده کنید`);
      else if (spec !== "react") {
        const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        deps.add(pkg === "@kashi-ui/persian" ? `${pkg}@${RANGE}` : pkg);
      }
    }
    for (const r of reg) if (!r.startsWith("kashi:") && !["input", "select", "button", "popover"].includes(r)) throw new Error(`shadcn registry: ${file} به @/components/ui/${r} اشاره می‌کند که نه در registry/shadcn است و نه در فهرست کامپوننت‌های رسمی آزموده‌شده`);
    const exports = [...code.matchAll(/^export \{ ([^}]+) \}/gm)].flatMap((m) => m[1].split(",").map((s) => s.trim())).filter((s) => !s.startsWith("type "));
    const jsdoc = exports[0] ? new RegExp(`/\\*\\*\\s*([^*]+?)\\s*\\*/\\s*function ${exports[0]}\\b`).exec(code)?.[1] : undefined;
    return {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name,
      type: hook ? "registry:hook" : "registry:ui",
      title: hook ? "useDigitField" : exports.join(", "),
      description: hook ? "Shared logic for Persian digit fields (Persian, Arabic and Latin digits, caret kept in place)" : (jsdoc ?? name),
      ...(deps.size ? { dependencies: [...deps].sort() } : {}),
      ...(reg.size ? { registryDependencies: [...reg].sort() } : {}),
      files: [{ path: `registry/kashi-shadcn/${file}`, type: hook ? "registry:hook" : "registry:ui", content: code }],
      meta: { exports: hook ? ["useDigitField"] : exports, fa: FA[name] ?? name, helper: hook },
    };
  });
}

/** آیتم‌ها با نشانی کامل وابستگی‌های داخلی؛ origin نشانی سایت (یا localhost در تست) */
export function shadcnItems(origin: string): ShadcnItem[] {
  if (!cache || import.meta.env.DEV) cache = build();
  return cache.map((it) => ({
    ...it,
    registryDependencies: it.registryDependencies?.map((r) => (r.startsWith("kashi:") ? `${origin}/r/shadcn/${r.slice(6)}.json` : r)),
  }));
}

export function shadcnJson(it: ShadcnItem) {
  const { meta: _meta, ...rest } = it;
  return rest;
}
