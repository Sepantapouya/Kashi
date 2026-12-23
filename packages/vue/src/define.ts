// یک وب کامپوننت کاشی را به کامپوننت Vue با v-model تبدیل می‌کند.
// رفتار، دسترس‌پذیری و متن‌ها همه از خود @kashi-ui/elements می‌آیند؛ این لایه فقط اتصال Vue است.
import { holdForHydration, release } from "@kashi-ui/elements/base.js";
import { defineComponent, h, onMounted, ref, type ComponentOptions, type DefineComponent, type PropType, type SetupContext } from "vue";

holdForHydration();

export interface KashiModel {
  /** propertyِ عنصر که مقدار است، مثل value، open یا page */
  prop: string;
  /** رویدادهایی که پس از آن‌ها مقدار دوباره از عنصر خوانده می‌شود */
  events: string[];
}

/** «kashi-change» ← «onKashiChange»؛ Vue همین نام را دوباره به رویداد kashi-change روی عنصر وصل می‌کند */
const listenerKey = (event: string) => "on" + event.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase());

export type KashiComponent = DefineComponent<{ modelValue?: unknown }>;

/**
 * کامپوننت Vue برای یک تگ kashi-.
 * همهٔ ویژگی‌ها و رویدادها مستقیم به عنصر می‌رسند؛ آرایه و شیء (options، rows، data) به شکل property داده می‌شوند.
 * با مدل، v-model مقدار را به property عنصر می‌دهد و پس از هر رویداد مدل، مقدار تازه را از خود عنصر می‌خواند.
 */
const hyphenate = (k: string) => k.replace(/\B([A-Z])/g, "-$1").toLowerCase();
/** کلیدهایی که Vue خودش درست مدیریت می‌کند */
const PASS = new Set(["class", "style", "key", "ref", "id", "slot", "part", "hidden", "title", "lang", "dir", "tabindex", "role", "draggable", "contenteditable", "spellcheck"]);

/**
 * @param properties propertyهای قابل‌نوشتن عنصر (از manifest)؛ این‌ها property داده می‌شوند (آرایه، شیء، عدد) و بقیه ویژگی HTML.
 * @param onByDefault ویژگی‌هایی که با "false" خاموش می‌شوند (words، collapsible)؛ برداشتنشان یعنی روشن.
 * بدون فهرست properties، Vue هر نامی را که عنصر getter دارد (مثل digits) property فرض می‌کند و ویژگی هرگز نوشته نمی‌شود.
 */
export function defineKashiElement(tag: string, model: KashiModel | null = null, properties: string[] = [], onByDefault: string[] = []): KashiComponent {
  const settable = new Set(properties);
  const name = tag.replace(/(^|-)([a-z])/g, (_, __, c: string) => c.toUpperCase());
  const options: ComponentOptions = {
    name,
    inheritAttrs: false,
    props: model ? { modelValue: { type: null as unknown as PropType<unknown>, default: undefined } } : {},
    emits: model ? ["update:modelValue"] : [],
    setup(props: Record<string, unknown>, { attrs, slots, emit, expose }: SetupContext) {
      const el = ref<HTMLElement | null>(null);
      expose({ el });
      onMounted(() => el.value && release(el.value));
      return () => {
        const data: Record<string, unknown> = { ref: el };
        if (typeof window === "undefined") data["data-kashi-ssr"] = "";
        for (const [k, v] of Object.entries(attrs)) {
          if (/^on[A-Z]/.test(k) || PASS.has(k) || k.startsWith("aria-") || k.startsWith("data-")) data[k] = v;
          else if (settable.has(k)) data["." + k] = v;
          else data["^" + hyphenate(k)] = v === true ? "" : v === false ? (onByDefault.includes(hyphenate(k)) ? "false" : undefined) : v;
        }
        if (model) {
          const value = props.modelValue;
          if (value !== undefined) data["." + model.prop] = value;
          for (const event of model.events) {
            const key = listenerKey(event);
            const user = attrs[key] as ((e: Event) => void) | ((e: Event) => void)[] | undefined;
            data[key] = (e: Event) => {
              if (e.target === e.currentTarget) emit("update:modelValue", (e.currentTarget as unknown as Record<string, unknown>)[model.prop]);
              if (Array.isArray(user)) user.forEach((fn) => fn(e));
              else user?.(e);
            };
          }
        }
        return h(tag, data, slots.default?.());
      };
    },
  };
  return defineComponent(options) as unknown as KashiComponent;
}
