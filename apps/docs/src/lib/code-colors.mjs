// رنگ‌های github-light روی زمینهٔ خاکستری کدهای کاشی به ۴٫۵ به ۱ نمی‌رسیدند (نارنجی ۳٫۲۵، قرمز و سبز ۴٫۳، یادداشت ۴٫۴۹).
// همان رنگ‌ها، کمی تیره‌تر. تم تیره مشکلی ندارد.
const DARKER = { "#D73A49": "#C9303F", "#E36209": "#B54A00", "#22863A": "#1B7431", "#6A737D": "#5F6770" };

/** ترنسفورمر Shiki: هم برای کدهای مارک‌داون (astro.config) و هم CodeBlock */
export const readableCode = {
  name: "kashi-readable-code",
  span(node) {
    const { style } = node.properties;
    if (typeof style !== "string") return;
    node.properties.style = style.replace(/(--shiki-light:)(#[0-9a-f]{6})/gi, (all, key, hex) => key + (DARKER[hex.toUpperCase()] ?? hex));
  },
};
