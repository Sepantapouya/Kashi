<!--
  یک وب کامپوننت کاشی در Svelte 5. رفتار، دسترس‌پذیری و متن‌ها همه از @kashi-ui/elements می‌آیند؛ این لایه فقط اتصال Svelte است.
  ویژگی‌ها و رویدادها (onkashi-change و …) مستقیم به عنصر می‌رسند؛ Svelte آرایه و شیء را property و بقیه را ویژگی HTML می‌دهد.
  با مدل، مقدار bind شده به property عنصر داده می‌شود و پس از هر رویداد مدل، مقدار تازه از خود عنصر خوانده می‌شود.
-->
<script module>
  import { holdForHydration, release } from "@kashi-ui/elements/base.js";
  // پیش از ثبت عنصرها، تا HTML سرور تا پایان hydration دست‌نخورده بماند
  holdForHydration();
</script>

<script>
  /** @type {{ tag: string, model?: { prop: string, events: string[] } | null, value?: unknown, onByDefault?: string[], named?: import("svelte").Snippet, element?: HTMLElement, children?: import("svelte").Snippet, [key: string]: unknown }} */
  let { tag, model = null, value = $bindable(), element = $bindable(), children, named, onByDefault = [], ...rest } = $props();

  // عنصر بدون مدل (kashi-money، kashi-meter) هم ویژگی value دارد؛ مثل بقیهٔ ویژگی‌ها به خودش می‌رسد
  const own = $derived(model || value === undefined ? {} : { value });
  // Svelte برای عنصر سفارشی false را متن «false» می‌نویسد و required={false} فیلد را اجباری می‌کرد
  const setters = $derived.by(() => {
    const out = new Set();
    if (typeof customElements === "undefined") return out;
    for (let p = customElements.get(tag)?.prototype; p && p !== HTMLElement.prototype; p = Object.getPrototypeOf(p))
      for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(p))) if (d.set) out.add(k);
    return out;
  });
  const attrs = $derived.by(() => {
    const out = { ...own, ...rest, ...(typeof window === "undefined" ? { "data-kashi-ssr": "" } : {}) }; // کلیدهای Symbolِ {@attach} هم می‌مانند
    for (const [k, v] of Object.entries(out))
      if (typeof v === "boolean" && !setters.has(k) && !/^(aria-|data-|on|draggable$|contenteditable$|spellcheck$)/.test(k)) out[k] = v ? "" : onByDefault.includes(k) ? "false" : undefined;
    return out;
  });

  // undefinedِ آغازین یعنی مقدار داده نشده (ویژگی value عنصر می‌ماند)؛ undefined پس از یک مقدار یعنی پاک شدن
  let given = false;
  $effect(() => {
    if (element) release(element);
  });

  $effect(() => {
    if (!model || !element || (value === undefined && !given)) return;
    given = true;
    if (element[model.prop] !== value) element[model.prop] = value;
  });

  $effect(() => {
    if (!model || !element) return;
    const el = element;
    // فقط رویداد خود عنصر؛ رویداد حباب‌زدهٔ فیلدهای داخلی (مثل فرم نشانی) مقدار را عوض نمی‌کند
    const sync = (e) => {
      if (e.target === el) value = el[model.prop];
    };
    for (const ev of model.events) el.addEventListener(ev, sync);
    return () => {
      for (const ev of model.events) el.removeEventListener(ev, sync);
    };
  });
</script>

<svelte:element this={tag} bind:this={element} {...attrs}>{@render children?.()}{@render named?.()}</svelte:element>
