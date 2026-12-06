// لینت CSS خود کاشی با @kashi-ui/stylelint-plugin: همان قانون‌هایی که به کاربران پیشنهاد می‌دهیم
export default {
  extends: ["@kashi-ui/stylelint-plugin/strict", "@kashi-ui/stylelint-plugin/kashi"],
  rules: {
    // فقط CSS کامپوننت‌ها باید توکن بخورد (پایین‌تر برای سایت‌ها خاموش است). هشدار است، نه خطا:
    // جایگزینی با var(--k-space-*) اندازه را به تراکم (density) گره می‌زند و باید مورد به مورد دیده شود
    "kashi/use-tokens": [true, { severity: "warning" }],
  },
  overrides: [
    {
      // سایت مستندات و سنجه فقط راست‌به‌چپ‌اند: جابه‌جایی hover به «جلو» (چپ) عمدی است و طراحی سایت توکن‌محور نیست
      files: ["apps/**/*.css"],
      rules: { "kashi/use-tokens": null, "kashi/no-physical-transform": null },
    },
  ],
};
