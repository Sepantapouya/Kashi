/**
 * اسکیماهای آمادهٔ Yup (نسخهٔ ۱) برای داده‌های ایرانی.
 *
 *   import * as yup from "yup";
 *   import { nationalId, iranMobile, jalaliDate } from "@kashi-ui/schemas/yup";
 *   const Form = yup.object({ nationalId: nationalId(), mobile: iranMobile(), birth: jalaliDate() });
 *
 * هر اسکیما به‌طور پیش‌فرض اجباری است (با پیام کاشی)؛ برای فیلد اختیاری ‎.optional()‎ بزنید،
 * رشتهٔ خالی خودش undefined حساب می‌شود.
 */
import * as yup from "yup";
import {
  resolve, checkString, checkJalali, checkTime, checkPrice, checkText, checkPlate, checkPaymentId, schemaMessages,
} from "./core.js";
import type {
  Check, FieldOptions, SchemaConfig, SchemaMessages, StringFieldKey, JalaliOutput, JalaliValue, JalaliDateOptions, PriceOptions, PersianTextOptions, BillValue, Plate,
} from "./core.js";

export { schemaMessages };
export type { SchemaMessages, SchemaConfig, FieldOptions, JalaliOutput, JalaliValue, JalaliDateOptions, PriceOptions, PersianTextOptions, BillValue, Plate } from "./core.js";

/** اسکیمای اجباری Yup با مقدار یکدست‌شدهٔ T؛ ‎.optional()‎ آن را T | undefined می‌کند */
export type KashiYupSchema<T extends NonNullable<unknown>> = yup.MixedSchema<T>;

const blank = (v: unknown) => v === null || (typeof v === "string" && v.trim() === "") || v === undefined;

function fromCheck<T extends NonNullable<unknown>>(check: (input: unknown) => Check<T>, msgs: SchemaMessages, requiredMessage?: string): KashiYupSchema<T> {
  return yup
    .mixed<T>()
    // تبدیل پیش از اعتبارسنجی: خالی ← undefined (تا required/optional کار کند)، معتبر ← مقدار یکدست‌شده
    .transform((_value: unknown, original: unknown) => {
      if (blank(original)) return undefined;
      const r = check(original);
      return r.ok ? r.value : original;
    })
    .test({
      name: "kashi",
      skipAbsent: true,
      test(_value, ctx) {
        // بررسی روی مقدار خام انجام می‌شود، چون خروجی یکدست‌شده (مثلاً ISO) ممکن است شکل ورودی را نداشته باشد
        const original = ctx.originalValue as unknown;
        const r = check(original);
        return r.ok || ctx.createError({ message: r.message });
      },
    })
    .required(requiredMessage ?? msgs.required) as unknown as KashiYupSchema<T>;
}

export interface KashiYupSchemas {
  /** کد ملی ۱۰ رقمی → «0013542419» */
  nationalId(opts?: FieldOptions): KashiYupSchema<string>;
  /** شناسهٔ ملی اشخاص حقوقی، ۱۱ رقم */
  legalId(opts?: FieldOptions): KashiYupSchema<string>;
  /** موبایل ایران → همیشه «09…» */
  iranMobile(opts?: FieldOptions): KashiYupSchema<string>;
  /** تلفن ثابت → «021…» */
  landline(opts?: FieldOptions): KashiYupSchema<string>;
  /** شماره کارت ۱۶ رقمی → فقط ارقام */
  cardNumber(opts?: FieldOptions): KashiYupSchema<string>;
  /** شبا → «IR» + ۲۴ رقم */
  iban(opts?: FieldOptions): KashiYupSchema<string>;
  /** کد پستی ۱۰ رقمی */
  postalCode(opts?: FieldOptions): KashiYupSchema<string>;
  /** شناسهٔ صیادی چک */
  sayad(opts?: FieldOptions): KashiYupSchema<string>;
  /** کد اقتصادی */
  economicCode(opts?: FieldOptions): KashiYupSchema<string>;
  /** شمارهٔ مالیاتی فاکتور */
  taxId(opts?: FieldOptions): KashiYupSchema<string>;
  /** شناسهٔ قبض */
  billId(opts?: FieldOptions): KashiYupSchema<string>;
  /** شیء { billId, paymentId } با خطای جدا برای هر کدام و اطلاعات قبض در خروجی */
  bill(opts?: FieldOptions & { paymentMessage?: string }): KashiYupSchema<BillValue>;
  /** تاریخ شمسی → Date (یا رشتهٔ ISO / شمسی با output) */
  jalaliDate<O extends JalaliOutput = "date">(opts?: JalaliDateOptions<O>): KashiYupSchema<JalaliValue<O>>;
  /** ساعت → «09:30» */
  time(opts?: FieldOptions): KashiYupSchema<string>;
  /** مبلغ → عدد، با min و max */
  price(opts?: PriceOptions): KashiYupSchema<number>;
  /** پلاک خودرو */
  plate(opts?: FieldOptions): KashiYupSchema<Plate>;
  /** متن فارسی یکدست */
  persianText(opts?: PersianTextOptions): KashiYupSchema<string>;
}

/** سازنده‌ها با زبان و پیام‌های پیش‌فرض خودتان: createSchemas({ locale: "en" }) */
export function createSchemas(config: SchemaConfig = {}): KashiYupSchemas {
  const str = (key: StringFieldKey) => (opts?: FieldOptions) => {
    const msgs = resolve(config, opts);
    return fromCheck((v) => checkString(key, v, msgs, opts?.message), msgs, opts?.requiredMessage);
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
      const check = (input: unknown): Check<BillValue> & { field?: "billId" | "paymentId" } => {
        const o = (input ?? {}) as { billId?: unknown; paymentId?: unknown };
        const b = checkString("billId", o.billId, msgs, opts?.message);
        if (!b.ok) return { ...b, field: "billId" };
        const p = checkPaymentId(b.value, o.paymentId, msgs, opts?.paymentMessage);
        return p.ok ? p : { ...p, field: "paymentId" };
      };
      return yup
        .mixed<BillValue>()
        .transform((_v: unknown, original: unknown) => {
          const r = check(original);
          return r.ok ? r.value : original;
        })
        .test({
          name: "kashi-bill",
          skipAbsent: true,
          test(_v, ctx) {
            const r = check(ctx.originalValue);
            if (r.ok) return true;
            return ctx.createError({ message: r.message, path: ctx.path ? `${ctx.path}.${r.field}` : r.field });
          },
        })
        .required(opts?.requiredMessage ?? msgs.required) as unknown as KashiYupSchema<BillValue>;
    },
    jalaliDate<O extends JalaliOutput = "date">(opts?: JalaliDateOptions<O>) {
      const msgs = resolve(config, opts);
      return fromCheck((v) => checkJalali(v, opts?.output ?? "date", msgs, opts?.message), msgs, opts?.requiredMessage) as KashiYupSchema<JalaliValue<O>>;
    },
    time(opts) {
      const msgs = resolve(config, opts);
      return fromCheck((v) => checkTime(v, msgs, opts?.message), msgs, opts?.requiredMessage);
    },
    price(opts) {
      const msgs = resolve(config, opts);
      const o = { ...opts, locale: opts?.locale ?? config.locale };
      return fromCheck((v) => checkPrice(v, o, msgs), msgs, opts?.requiredMessage);
    },
    plate(opts) {
      const msgs = resolve(config, opts);
      return fromCheck((v) => checkPlate(v, msgs, opts?.message), msgs, opts?.requiredMessage);
    },
    persianText(opts) {
      const msgs = resolve(config, opts);
      const o = { ...opts, locale: opts?.locale ?? config.locale };
      return fromCheck((v) => checkText(v, o, msgs), msgs, opts?.requiredMessage);
    },
  };
}

const fa = createSchemas();
export const {
  nationalId, legalId, iranMobile, landline, cardNumber, iban, postalCode, sayad, economicCode, taxId, billId, bill, jalaliDate, time, price, plate, persianText,
} = fa;
