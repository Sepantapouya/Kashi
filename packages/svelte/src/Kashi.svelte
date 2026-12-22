<!--
  یک وب کامپوننت کاشی در Svelte 5. رفتار، دسترس‌پذیری و متن‌ها همه از @kashi-ui/elements می‌آیند؛ این لایه فقط اتصال Svelte است.
  ویژگی‌ها و رویدادها (onkashi-change و …) مستقیم به عنصر می‌رسند؛ Svelte آرایه و شیء را property و بقیه را ویژگی HTML می‌دهد.
  با مدل، مقدار bind شده به property عنصر داده می‌شود و پس از هر رویداد مدل، مقدار تازه از خود عنصر خوانده می‌شود.
-->
<script>
  /** @type {{ tag: string, model?: { prop: string, events: string[] } | null, value?: unknown, element?: HTMLElement, children?: import("svelte").Snippet, [key: string]: unknown }} */
  let { tag, model = null, value = $bindable(), element = $bindable(), children, ...rest } = $props();

  // undefinedِ آغازین یعنی مقدار داده نشده (ویژگی value عنصر می‌ماند)؛ undefined پس از یک مقدار یعنی پاک شدن
  let given = false;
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

<svelte:element this={tag} bind:this={element} {...rest}>{@render children?.()}</svelte:element>
