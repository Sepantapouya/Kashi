/**
 * @kashi-ui/schemas — اسکیماهای آمادهٔ Zod و Yup برای داده‌های ایرانی.
 * اسکیماها را از زیرمسیرها بگیرید:
 *   import { nationalId } from "@kashi-ui/schemas/zod";
 *   import { nationalId } from "@kashi-ui/schemas/yup";
 * این ورودی فقط پیام‌ها و تایپ‌های مشترک را دارد و به Zod یا Yup وابسته نیست.
 */
export { schemaMessages } from "./core.js";
export type {
  SchemaMessages, SchemaConfig, FieldOptions, JalaliOutput, JalaliValue, JalaliDateOptions, PriceOptions, PersianTextOptions, BillValue, Plate, KashiLocale,
} from "./core.js";
