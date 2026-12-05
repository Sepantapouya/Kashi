/**
 * اسکیماهای آمادهٔ Zod برای داده‌های ایرانی. با Zod 4 و Zod 3 (از 3.23) کار می‌کند.
 *
 *   import { z } from "zod";
 *   import { nationalId, iranMobile, jalaliDate } from "@kashi-ui/schemas/zod";
 *   const Form = z.object({ nationalId: nationalId(), mobile: iranMobile(), birth: jalaliDate() });
 *
 * هر اسکیما ورودی با ارقام فارسی/عربی، فاصله و خط تیره را می‌پذیرد و مقدار یکدست‌شده برمی‌گرداند.
 */
import { z } from "zod";
import {
  resolve, checkString, checkJalali, checkTime, checkPrice, checkText, checkPlate, checkPaymentId, schemaMessages,
} from "./core.js";
import type {
  Check, FieldOptions, SchemaConfig, StringFieldKey, JalaliOutput, JalaliValue, JalaliDateOptions, PriceOptions, PersianTextOptions, BillValue, Plate,
} from "./core.js";

export { schemaMessages };
export type { SchemaMessages, SchemaConfig, FieldOptions, JalaliOutput, JalaliValue, JalaliDateOptions, PriceOptions, PersianTextOptions, BillValue, Plate } from "./core.js";

/** یک بررسی هسته را به اسکیمای Zod تبدیل می‌کند: خطا با پیام کاشی، موفقیت با مقدار یکدست‌شده */
function fromCheck<T>(check: (input: unknown) => Check<T>): z.ZodType<T> {
  return z.unknown().transform((input, ctx) => {
    const r = check(input);
    if (r.ok) return r.value;
    ctx.addIssue({ code: "custom", message: r.message });
    return z.NEVER;
  }) as unknown as z.ZodType<T>;
}

/** همهٔ سازنده‌ها؛ از createSchemas یا export های پیش‌فرض (فارسی) بگیرید */
export interface KashiZodSchemas {
  /** کد ملی ۱۰ رقمی → «0013542419» */
  nationalId(opts?: FieldOptions): z.ZodType<string>;
  /** شناسهٔ ملی اشخاص حقوقی، ۱۱ رقم */
  legalId(opts?: FieldOptions): z.ZodType<string>;
  /** موبایل ایران؛ +98، 0098، 98 و 9… پذیرفته و همیشه «09…» برمی‌گردد */
  iranMobile(opts?: FieldOptions): z.ZodType<string>;
  /** تلفن ثابت با پیش‌شمارهٔ استان → «021…» */
  landline(opts?: FieldOptions): z.ZodType<string>;
  /** شماره کارت ۱۶ رقمی (Luhn) → فقط ارقام */
  cardNumber(opts?: FieldOptions): z.ZodType<string>;
  /** شبا → «IR» + ۲۴ رقم */
  iban(opts?: FieldOptions): z.ZodType<string>;
  /** کد پستی ۱۰ رقمی → بدون خط تیره */
  postalCode(opts?: FieldOptions): z.ZodType<string>;
  /** شناسهٔ صیادی چک، ۱۶ رقم */
  sayad(opts?: FieldOptions): z.ZodType<string>;
  /** کد اقتصادی (۱۰، ۱۱ یا ۱۲ رقم) */
  economicCode(opts?: FieldOptions): z.ZodType<string>;
  /** شمارهٔ مالیاتی ۲۲ نویسه‌ای فاکتور → حروف بزرگ لاتین */
  taxId(opts?: FieldOptions): z.ZodType<string>;
  /** شناسهٔ قبض (بدون صفرهای ابتدایی) */
  billId(opts?: FieldOptions): z.ZodType<string>;
  /** شیء { billId, paymentId }؛ شناسهٔ پرداخت با شناسهٔ قبض خودش سنجیده می‌شود و نوع، مبلغ و دوره هم برمی‌گردد */
  bill(opts?: FieldOptions & { paymentMessage?: string }): z.ZodType<BillValue>;
  /** تاریخ شمسی «۱۴۰۳/۵/۱۲» یا Date → Date (یا رشتهٔ ISO / شمسی با output) */
  jalaliDate<O extends JalaliOutput = "date">(opts?: JalaliDateOptions<O>): z.ZodType<JalaliValue<O>>;
  /** ساعت «۹:۳۰» یا «0930» → «09:30» */
  time(opts?: FieldOptions): z.ZodType<string>;
  /** مبلغ «۱٬۲۵۰٬۰۰۰» یا 1250000 → عدد، با min و max و پیام‌های مبلغ */
  price(opts?: PriceOptions): z.ZodType<number>;
  /** پلاک { first, letter, middle, region } با ارقام یکدست‌شده */
  plate(opts?: FieldOptions): z.ZodType<Plate>;
  /** متن فارسی یکدست (ی و ک عربی، اعراب، کشیده و فاصله‌های اضافه) با min و max نویسه */
  persianText(opts?: PersianTextOptions): z.ZodType<string>;
}

/**
 * سازنده‌ها با زبان و پیام‌های پیش‌فرض خودتان:
 *   const s = createSchemas({ locale: "en", messages: { required: "Required" } });
 *   z.object({ id: s.nationalId() })
 */
export function createSchemas(config: SchemaConfig = {}): KashiZodSchemas {
  const str = (key: StringFieldKey) => (opts?: FieldOptions) => {
    const msgs = resolve(config, opts);
    return fromCheck((v) => checkString(key, v, msgs, opts?.message));
  };
  return {
    nationalId: str("nationalId"),
    legalId: str("legalId"),
    iranMobile: str("mobile"),
    landline: str("landline"),
    cardNumber: str("card"),
    iban: str("iban"),
    postalCode: str("postal"),
    sayad: str("sayad"),
    economicCode: str("economicCode"),
    taxId: str("taxId"),
    billId: str("billId"),
    bill(opts) {
      const msgs = resolve(config, opts);
      const billSchema = fromCheck((v) => checkString("billId", v, msgs, opts?.message));
      return z.object({ billId: billSchema, paymentId: z.unknown() }).transform((v, ctx) => {
        const r = checkPaymentId(v.billId, v.paymentId, msgs, opts?.paymentMessage);
        if (r.ok) return r.value;
        ctx.addIssue({ code: "custom", message: r.message, path: ["paymentId"] });
        return z.NEVER;
      }) as unknown as z.ZodType<BillValue>;
    },
    jalaliDate<O extends JalaliOutput = "date">(opts?: JalaliDateOptions<O>) {
      const msgs = resolve(config, opts);
      return fromCheck((v) => checkJalali(v, opts?.output ?? "date", msgs, opts?.message)) as z.ZodType<JalaliValue<O>>;
    },
    time(opts) {
      const msgs = resolve(config, opts);
      return fromCheck((v) => checkTime(v, msgs, opts?.message));
    },
    price(opts) {
      const msgs = resolve(config, opts);
      const o = { ...opts, locale: opts?.locale ?? config.locale };
      return fromCheck((v) => checkPrice(v, o, msgs));
    },
    plate(opts) {
      const msgs = resolve(config, opts);
      return fromCheck((v) => checkPlate(v, msgs, opts?.message));
    },
    persianText(opts) {
      const msgs = resolve(config, opts);
      const o = { ...opts, locale: opts?.locale ?? config.locale };
      return fromCheck((v) => checkText(v, o, msgs));
    },
  };
}

const fa = createSchemas();
export const {
  nationalId, legalId, iranMobile, landline, cardNumber, iban, postalCode, sayad, economicCode, taxId, billId, bill, jalaliDate, time, price, plate, persianText,
} = fa;

/**
 * فیلد اختیاری فرم: رشتهٔ خالی (که فرم‌ها به‌جای undefined می‌فرستند) undefined می‌شود و بقیه با همان اسکیما سنجیده می‌شود.
 *   z.object({ landline: optional(landline()) })
 */
export function optional<T>(schema: z.ZodType<T>): z.ZodType<T | undefined> {
  return z.preprocess((v) => (v === null || (typeof v === "string" && v.trim() === "") ? undefined : v), schema.optional()) as unknown as z.ZodType<T | undefined>;
}
