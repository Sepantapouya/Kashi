// نسخهٔ CDN با بارگذاری تنبل: هر بخش فقط وقتی یکی از تگ‌هایش در صفحه پیدا شود دانلود می‌شود.
// صفحه‌ای که فقط فیلد کد ملی دارد، نقشه و نمودارها را دانلود نمی‌کند.
export { toast } from "./toast.js";
// زبان پیش از بارگذاری عنصرها: <script type="module">import { setLocale } from ".../kashi-elements.js"; setLocale("en");</script>
export { setLocale } from "./base.js";

const MODULES: [string[], () => Promise<unknown>][] = [
  [["kashi-national-id", "kashi-legal-id", "kashi-mobile", "kashi-landline", "kashi-card-number", "kashi-iban", "kashi-postal-code", "kashi-price", "kashi-sayad", "kashi-economic-code", "kashi-tax-id", "kashi-bill-id", "kashi-payment-id"], () => import("./inputs.js")],
  [["kashi-otp"], () => import("./fields.js")],
  [["kashi-combobox", "kashi-province-select", "kashi-city-select"], () => import("./combobox.js")],
  [["kashi-iran-map", "kashi-address-form"], () => import("./map.js")],
  [["kashi-calendar", "kashi-date-picker"], () => import("./calendar.js")],
  [["kashi-time-picker", "kashi-time-clock"], () => import("./time.js")],
  [["kashi-money", "kashi-date", "kashi-relative-time", "kashi-countdown"], () => import("./display.js")],
  [["kashi-dialog", "kashi-tabs", "kashi-tooltip", "kashi-copy-button"], () => import("./overlay.js")],
  [["kashi-dropdown-menu", "kashi-popover"], () => import("./menu.js")],
  [["kashi-tag-input", "kashi-number-input", "kashi-rating", "kashi-pagination"], () => import("./controls.js")],
  [["kashi-data-table"], () => import("./table.js")],
  [["kashi-multi-select", "kashi-slider", "kashi-chip-group", "kashi-password-strength", "kashi-persian-textarea", "kashi-keyboard-fix", "kashi-time-input", "kashi-plate-input", "kashi-inline-edit"], () => import("./forms.js")],
  [["kashi-date-range-picker", "kashi-month-picker", "kashi-file-upload", "kashi-color-picker"], () => import("./pickers.js")],
  [["kashi-bar-chart", "kashi-line-chart", "kashi-pie-chart", "kashi-bar-list", "kashi-proportion-bar", "kashi-sparkline", "kashi-activity-heatmap"], () => import("./charts.js")],
  [["kashi-input", "kashi-textarea", "kashi-banner"], () => import("./basic.js")],
  [["kashi-appointment-picker"], () => import("./appointment.js")],
  [["kashi-price-range", "kashi-swatch-group", "kashi-search-suggest"], () => import("./commerce.js")],
  [["kashi-command-palette", "kashi-context-menu", "kashi-carousel", "kashi-tree-view", "kashi-tour", "kashi-splitter", "kashi-side-nav"], () => import("./nav.js")],
  [["kashi-badge", "kashi-avatar", "kashi-avatar-group", "kashi-divider", "kashi-skeleton", "kashi-card", "kashi-empty-state", "kashi-stat-card", "kashi-alert", "kashi-meter", "kashi-progress", "kashi-timeline", "kashi-stepper"], () => import("./content.js")],
  [["kashi-button", "kashi-button-group", "kashi-segmented-control", "kashi-breadcrumb", "kashi-accordion"], () => import("./buttons.js")],
  [["kashi-checkbox", "kashi-switch", "kashi-radio-group", "kashi-select"], () => import("./choice.js")],
  [["kashi-drawer", "kashi-bottom-sheet", "kashi-navbar", "kashi-notification-list", "kashi-notification-center"], () => import("./sheets.js")],
  [["kashi-chat", "kashi-chat-message", "kashi-typing-indicator", "kashi-chat-composer", "kashi-streaming-text", "kashi-code-block"], () => import("./chat.js")],
  [["kashi-sortable", "kashi-kanban", "kashi-scheduler"], () => import("./work.js")],
  [["kashi-gallery", "kashi-qr-code"], () => import("./media.js")],
  [["kashi-rich-text"], () => import("./rich-text.js")],
  [["kashi-form"], () => import("./validate.js")],
  [["kashi-bank-card", "kashi-receipt", "kashi-date-tile"], () => import("./cards.js")],
  [["kashi-business-hours"], () => import("./hours.js")],
  [["kashi-signature-pad", "kashi-image-cropper"], () => import("./capture.js")],
  [["kashi-gantt"], () => import("./gantt.js")],
  [["kashi-invoice"], () => import("./invoice.js")],
  [["kashi-virtual-list", "kashi-infinite-scroll"], () => import("./lists.js")],
  [["kashi-description-list"], () => import("./description-list.js")],
  [["kashi-cascader"], () => import("./cascader.js")],
  [["kashi-tree-select"], () => import("./tree-select.js")],
  [["kashi-transfer-list"], () => import("./transfer.js")],
  [["kashi-filter-builder"], () => import("./filter-builder.js")],
  [["kashi-navigation-bar", "kashi-list", "kashi-list-item"], () => import("./navigation.js")],
  [["kashi-split-button", "kashi-fab", "kashi-fab-menu", "kashi-link", "kashi-info-label"], () => import("./actions.js")],
  [["kashi-gauge", "kashi-activity-rings", "kashi-persona"], () => import("./gauges.js")],
  [["kashi-data-import"], () => import("./importer.js")],
  [["kashi-pivot-table", "kashi-org-chart"], () => import("./reports.js")],
  [["kashi-barcode", "kashi-barcode-scanner"], () => import("./barcode.js")],
  [["kashi-audio-player", "kashi-audio-recorder"], () => import("./audio.js")],
  [["kashi-reasoning", "kashi-sources", "kashi-citation", "kashi-tool-call", "kashi-approval-card", "kashi-message-feedback"], () => import("./ai.js")],
  [["kashi-product-card", "kashi-pricing-card", "kashi-testimonial", "kashi-announcement-bar", "kashi-site-footer"], () => import("./shop.js")],
  [["kashi-wheel-picker", "kashi-date-wheel-picker", "kashi-time-wheel-picker"], () => import("./wheel.js")],
  [["kashi-toggle", "kashi-toggle-group", "kashi-toolbar", "kashi-menubar", "kashi-hover-card", "kashi-result", "kashi-toc"], () => import("./interaction.js")],
  [["kashi-mention-input", "kashi-emoji-picker", "kashi-date-time-picker", "kashi-event-calendar", "kashi-diff-viewer", "kashi-json-viewer"], () => import("./compose.js")],
];

const pending = new Set(MODULES);
/** بخش‌هایی را که تگشان در صفحه است بارگذاری می‌کند */
function scan() {
  for (const entry of pending) {
    if (!document.querySelector(entry[0].join(","))) continue;
    pending.delete(entry);
    entry[1]().catch((e) => console.error("[kashi] بارگذاری نشد:", e));
  }
  if (!pending.size) observer?.disconnect();
}

/** همهٔ عنصرها را همین حالا بارگذاری می‌کند؛ مثلاً پیش از ساختن عنصرها با JavaScript */
export function loadAll(): Promise<unknown[]> {
  const all = [...pending].map(([, load]) => load());
  pending.clear();
  observer?.disconnect();
  return Promise.all(all);
}

let observer: MutationObserver | null = null;
if (typeof document !== "undefined") {
  scan();
  observer = new MutationObserver(scan);
  observer.observe(document.documentElement, { childList: true, subtree: true });
}
