// تست تایپ: با tsc --noEmit اجرا می‌شود (npm test). اگر تایپ خروجی یا ورودی اشتباه باشد، کامپایل نمی‌شود.
// از d.ts ساخته‌شده و زیرمسیرهای package.json استفاده می‌کند، همان چیزی که کاربر می‌بیند.
import { z } from "zod";
import * as yup from "yup";
import * as Z from "@kashi-ui/schemas/zod";
import * as Y from "@kashi-ui/schemas/yup";
import { schemaMessages, type SchemaMessages, type BillValue, type Plate } from "@kashi-ui/schemas";

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectType = <T extends true>(_?: T) => {};

// ── Zod
const ZForm = z.object({
  nationalId: Z.nationalId(),
  mobile: Z.iranMobile(),
  card: Z.cardNumber(),
  iban: Z.iban(),
  postal: Z.postalCode(),
  birth: Z.jalaliDate(),
  birthIso: Z.jalaliDate({ output: "iso" }),
  birthJalali: Z.jalaliDate({ output: "jalali" }),
  amount: Z.price({ min: 1000 }),
  plate: Z.plate(),
  bill: Z.bill(),
  landline: Z.optional(Z.landline()),
  bio: Z.persianText({ max: 200 }),
});
type ZOut = z.infer<typeof ZForm>;
expectType<Equal<ZOut["nationalId"], string>>();
expectType<Equal<ZOut["birth"], Date>>();
expectType<Equal<ZOut["birthIso"], string>>();
expectType<Equal<ZOut["birthJalali"], string>>();
expectType<Equal<ZOut["amount"], number>>();
expectType<Equal<ZOut["plate"], Plate>>();
expectType<Equal<ZOut["bill"], BillValue>>();
expectType<Equal<ZOut["landline"], string | undefined>>();
expectType<Equal<BillValue["service"], "water" | "electricity" | "gas" | "landline" | "mobile" | "municipality" | "tax" | "fine">>();

// زنجیرهٔ معمول Zod روی خروجی کار می‌کند
const adult = Z.jalaliDate().refine((d) => d < new Date(), "تاریخ آینده مجاز نیست");
expectType<Equal<z.infer<typeof adult>, Date>>();
const en = Z.createSchemas({ locale: "en", messages: { required: "Required" } });
expectType<Equal<z.infer<ReturnType<typeof en.price>>, number>>();

// ── Yup
const YForm = yup.object({
  nationalId: Y.nationalId(),
  birth: Y.jalaliDate(),
  birthIso: Y.jalaliDate({ output: "iso" }),
  amount: Y.price(),
  plate: Y.plate(),
  bill: Y.bill(),
  landline: Y.landline().optional(),
});
type YOut = yup.InferType<typeof YForm>;
expectType<Equal<YOut["nationalId"], string>>();
expectType<Equal<YOut["birth"], Date>>();
expectType<Equal<YOut["birthIso"], string>>();
expectType<Equal<YOut["amount"], number>>();
expectType<Equal<YOut["plate"], Plate>>();
expectType<Equal<YOut["bill"], BillValue>>();
expectType<Equal<YOut["landline"], string | undefined>>();

// ── پیام‌ها
const m: SchemaMessages = schemaMessages("en", { nationalId: "Bad ID" });
expectType<Equal<typeof m.priceMin, (min: string) => string>>();

// @ts-expect-error زبان فقط fa یا en
Z.createSchemas({ locale: "de" });
// @ts-expect-error output نامعتبر
Z.jalaliDate({ output: "unix" });
// @ts-expect-error پیام ناشناخته
schemaMessages("fa", { unknownKey: "x" });
