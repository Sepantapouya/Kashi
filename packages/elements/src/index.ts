// @kashi-ui/elements — وب کامپوننت‌های کاشی برای HTML، Vue، Svelte، Angular و هر فریم‌ورک دیگر.
// با import کردن این فایل همهٔ عنصرها ثبت می‌شوند؛ استایل از @kashi-ui/css می‌آید.
import {
  KashiCardNumber, KashiIban, KashiLandline, KashiLegalId, KashiMobile, KashiNationalId, KashiPostalCode, KashiPrice, KashiSayad, KashiEconomicCode, KashiTaxId,
  KashiBillId, KashiPaymentId,
} from "./inputs.js";
import { KashiOtp } from "./fields.js";
import { KashiCitySelect, KashiCombobox, KashiProvinceSelect } from "./combobox.js";
import { KashiAddressForm, KashiIranMap } from "./map.js";
import { KashiDropdownMenu, KashiPopover } from "./menu.js";
import { KashiNumberInput, KashiPagination, KashiRating, KashiTagInput } from "./controls.js";
import { KashiDataTable } from "./table.js";
import {
  KashiChipGroup, KashiInlineEdit, KashiKeyboardFix, KashiMultiSelect, KashiPasswordStrength, KashiPersianTextarea, KashiPlateInput,
  KashiSlider, KashiTimeInput,
} from "./forms.js";
import { KashiColorPicker, KashiDateRangePicker, KashiFileUpload, KashiMonthPicker } from "./pickers.js";
import {
  KashiActivityHeatmap, KashiBarChart, KashiBarList, KashiLineChart, KashiPieChart, KashiProportionBar, KashiSparkline,
} from "./charts.js";
import { KashiBanner, KashiInput, KashiTextarea } from "./basic.js";
import { KashiAppointmentPicker } from "./appointment.js";
import { KashiCarousel, KashiCommandPalette, KashiContextMenu, KashiSideNav, KashiSplitter, KashiTour, KashiTreeView } from "./nav.js";
import { KashiCalendar, KashiDatePicker } from "./calendar.js";
import { KashiTimeClock, KashiTimePicker } from "./time.js";
import { KashiCountdown, KashiDate, KashiMoney, KashiRelativeTime } from "./display.js";
import { KashiCopyButton, KashiDialog, KashiTabs, KashiTooltip } from "./overlay.js";
import { KashiToaster, toast } from "./toast.js";
import { KashiPriceRange, KashiSearchSuggest, KashiSwatchGroup } from "./commerce.js";
import { KashiBadge, KashiAvatar, KashiAvatarGroup, KashiDivider, KashiSkeleton, KashiCard, KashiEmptyState, KashiStatCard, KashiAlert, KashiMeter, KashiProgress, KashiTimeline, KashiStepper } from "./content.js";
import { KashiButton, KashiButtonGroup, KashiSegmentedControl, KashiBreadcrumb, KashiAccordion } from "./buttons.js";
import { KashiCheckbox, KashiSwitch, KashiRadioGroup, KashiSelect } from "./choice.js";
import { KashiDrawer, KashiBottomSheet, KashiNavbar, KashiNotificationList, KashiNotificationCenter } from "./sheets.js";
import { KashiChat, KashiChatMessage, KashiTypingIndicator, KashiChatComposer, KashiStreamingText, KashiCodeBlock } from "./chat.js";
import { KashiSortable, KashiKanban, KashiScheduler } from "./work.js";
import { KashiGallery, KashiQrCode } from "./media.js";
import { KashiRichText } from "./rich-text.js";
import { KashiForm } from "./validate.js";
import { KashiBankCard, KashiReceipt, KashiDateTile } from "./cards.js";
import { KashiBusinessHours } from "./hours.js";
import { KashiSignaturePad, KashiImageCropper } from "./capture.js";
import { KashiGantt } from "./gantt.js";
import { KashiInvoice } from "./invoice.js";
import { KashiVirtualList, KashiInfiniteScroll } from "./lists.js";
import { KashiToggle, KashiToggleGroup, KashiToolbar, KashiMenubar, KashiHoverCard, KashiResult, KashiToc } from "./interaction.js";
import { KashiMentionInput, KashiEmojiPicker, KashiDateTimePicker, KashiEventCalendar, KashiDiffViewer, KashiJsonViewer } from "./compose.js";
import { KashiDescriptionList } from "./description-list.js";
import { KashiCascader } from "./cascader.js";
import { KashiTreeSelect } from "./tree-select.js";
import { KashiTransferList } from "./transfer.js";
import { KashiFilterBuilder } from "./filter-builder.js";
import { KashiNavigationBar, KashiList, KashiListItem } from "./navigation.js";
import { KashiSplitButton, KashiFab, KashiFabMenu, KashiLink, KashiInfoLabel } from "./actions.js";
import { KashiGauge, KashiActivityRings, KashiPersona } from "./gauges.js";
import { KashiDataImport } from "./importer.js";
import { KashiPivotTable, KashiOrgChart } from "./reports.js";
import { KashiBarcode, KashiBarcodeScanner } from "./barcode.js";
import { KashiAudioPlayer, KashiAudioRecorder } from "./audio.js";
import { KashiReasoning, KashiSources, KashiCitation, KashiToolCall, KashiApprovalCard, KashiMessageFeedback } from "./ai.js";
import { KashiProductCard, KashiPricingCard, KashiTestimonial, KashiAnnouncementBar, KashiSiteFooter } from "./shop.js";
import { KashiWheelPicker, KashiDateWheelPicker, KashiTimeWheelPicker } from "./wheel.js";

export {
  KashiCardNumber, KashiIban, KashiLandline, KashiLegalId, KashiMobile, KashiNationalId, KashiPostalCode, KashiPrice, KashiSayad, KashiEconomicCode, KashiTaxId,
  KashiBillId, KashiPaymentId,
  KashiOtp, KashiProvinceSelect, KashiCombobox, KashiCitySelect, KashiIranMap, KashiAddressForm, KashiCalendar, KashiDatePicker,
  KashiTimePicker, KashiTimeClock,
  KashiCountdown, KashiDate, KashiMoney, KashiRelativeTime,
  KashiCopyButton, KashiDialog, KashiTabs, KashiTooltip, KashiToaster, toast,
  KashiDropdownMenu, KashiPopover, KashiTagInput, KashiNumberInput, KashiRating, KashiPagination, KashiDataTable,
  KashiMultiSelect, KashiSlider, KashiChipGroup, KashiPasswordStrength, KashiPersianTextarea, KashiKeyboardFix, KashiTimeInput,
  KashiPlateInput, KashiInlineEdit, KashiDateRangePicker, KashiMonthPicker, KashiFileUpload, KashiColorPicker,
  KashiBarChart, KashiLineChart, KashiPieChart, KashiBarList, KashiProportionBar, KashiSparkline, KashiActivityHeatmap,
  KashiCommandPalette, KashiContextMenu, KashiCarousel, KashiTreeView, KashiTour, KashiSplitter, KashiSideNav,
  KashiInput, KashiTextarea, KashiBanner, KashiAppointmentPicker,
  KashiPriceRange, KashiSwatchGroup, KashiSearchSuggest,
  KashiBadge, KashiAvatar, KashiAvatarGroup, KashiDivider, KashiSkeleton, KashiCard, KashiEmptyState, KashiStatCard, KashiAlert, KashiMeter, KashiProgress, KashiTimeline, KashiStepper,
  KashiButton, KashiButtonGroup, KashiSegmentedControl, KashiBreadcrumb, KashiAccordion,
  KashiCheckbox, KashiSwitch, KashiRadioGroup, KashiSelect,
  KashiDrawer, KashiBottomSheet, KashiNavbar, KashiNotificationList, KashiNotificationCenter,
  KashiChat, KashiChatMessage, KashiTypingIndicator, KashiChatComposer, KashiStreamingText, KashiCodeBlock,
  KashiSortable, KashiKanban, KashiScheduler,
  KashiGallery, KashiQrCode,
  KashiRichText,
  KashiForm,
  KashiBankCard, KashiReceipt, KashiDateTile, KashiBusinessHours,
  KashiSignaturePad, KashiImageCropper, KashiGantt, KashiInvoice, KashiVirtualList, KashiInfiniteScroll,
  KashiToggle, KashiToggleGroup, KashiToolbar, KashiMenubar, KashiHoverCard, KashiResult, KashiToc,
  KashiMentionInput, KashiEmojiPicker, KashiDateTimePicker, KashiEventCalendar, KashiDiffViewer, KashiJsonViewer,
  KashiDescriptionList, KashiCascader, KashiTreeSelect, KashiTransferList, KashiFilterBuilder,
  KashiNavigationBar, KashiList, KashiListItem,
  KashiSplitButton, KashiFab, KashiFabMenu, KashiLink, KashiInfoLabel,
  KashiGauge, KashiActivityRings, KashiPersona,
  KashiDataImport, KashiPivotTable, KashiOrgChart, KashiBarcode, KashiBarcodeScanner, KashiAudioPlayer, KashiAudioRecorder,
  KashiReasoning, KashiSources, KashiCitation, KashiToolCall, KashiApprovalCard, KashiMessageFeedback,
  KashiProductCard, KashiPricingCard, KashiTestimonial, KashiAnnouncementBar, KashiSiteFooter,
  KashiWheelPicker, KashiDateWheelPicker, KashiTimeWheelPicker,
};
export { KashiDigitsInput } from "./inputs.js";
/** زبان متن‌های داخلی همهٔ عنصرها: setLocale("en") */
export { setLocale } from "./base.js";
export { openAsSheet, closeSheet, SHEET_QUERY } from "./base.js";
export { faMessages, enMessages } from "@kashi-ui/persian";
export type { KashiMessages, KashiMessagesInput, KashiLocale } from "@kashi-ui/persian";
export type { ToastOptions, ToastTone } from "./toast.js";
export type { ComboboxOption } from "./combobox.js";
export type { TableColumn } from "./table.js";
export type { CommandItem, TourStep, TreeNode } from "./nav.js";
export type { TimelineItem, Step } from "./content.js";
export type { SelectOption } from "./choice.js";
export type { NotificationItem } from "./sheets.js";
export type { SchedulerEvent } from "./work.js";
export type { GalleryImage } from "./media.js";
export type { GanttTaskInput } from "./gantt.js";
export type { InvoiceData, InvoicePartyData, InvoiceItemData } from "./invoice.js";
export type { CropAreaDetail } from "./capture.js";
export type { RichTextTool } from "./rich-text.js";
export type { FormRule } from "./validate.js";
export type { MenubarMenuData, MenubarItemData } from "./interaction.js";
export type { MentionOptionData, CalendarEventData } from "./compose.js";
export type { DescriptionItem } from "./description-list.js";
export type { CascaderOption } from "./cascader.js";
export type { TreeSelectNode } from "./tree-select.js";
export type { TransferItem } from "./transfer.js";
export type { ActivityRingData } from "./gauges.js";
export type { PivotColumn, OrgNode } from "./reports.js";
export type { ReasoningStep, SourceItem } from "./ai.js";
export type { PricingFeature, FooterColumn, FooterLink } from "./shop.js";
export type { WheelColumn, WheelOption } from "./wheel.js";
export type { FilterField, FilterGroup, FilterRule } from "./filter-builder.js";

/** نام همهٔ عنصرها؛ مثلاً برای isCustomElement در Vue */
export const KASHI_ELEMENTS = [
  "kashi-national-id", "kashi-legal-id", "kashi-mobile", "kashi-landline", "kashi-card-number", "kashi-iban",
  "kashi-postal-code", "kashi-price", "kashi-otp", "kashi-combobox", "kashi-province-select", "kashi-city-select", "kashi-iran-map", "kashi-address-form", "kashi-calendar", "kashi-date-picker",
  "kashi-money", "kashi-date", "kashi-relative-time", "kashi-countdown",
  "kashi-dialog", "kashi-tabs", "kashi-tooltip", "kashi-copy-button", "kashi-toaster",
  "kashi-dropdown-menu", "kashi-popover", "kashi-tag-input", "kashi-number-input", "kashi-rating", "kashi-pagination", "kashi-data-table",
  "kashi-multi-select", "kashi-slider", "kashi-chip-group", "kashi-password-strength", "kashi-persian-textarea", "kashi-keyboard-fix",
  "kashi-time-input", "kashi-time-picker", "kashi-time-clock", "kashi-plate-input", "kashi-inline-edit",
  "kashi-date-range-picker", "kashi-month-picker", "kashi-file-upload", "kashi-color-picker",
  "kashi-bar-chart", "kashi-line-chart", "kashi-pie-chart", "kashi-bar-list", "kashi-proportion-bar", "kashi-sparkline", "kashi-activity-heatmap",
  "kashi-command-palette", "kashi-context-menu", "kashi-carousel", "kashi-tree-view", "kashi-tour", "kashi-splitter", "kashi-side-nav",
  "kashi-input", "kashi-textarea", "kashi-banner", "kashi-appointment-picker",
  "kashi-price-range", "kashi-swatch-group", "kashi-search-suggest",
  "kashi-sayad", "kashi-economic-code", "kashi-tax-id", "kashi-bill-id", "kashi-payment-id",
  "kashi-badge", "kashi-avatar", "kashi-avatar-group", "kashi-divider", "kashi-skeleton", "kashi-card", "kashi-empty-state", "kashi-stat-card", "kashi-alert", "kashi-meter", "kashi-progress", "kashi-timeline", "kashi-stepper",
  "kashi-button", "kashi-button-group", "kashi-segmented-control", "kashi-breadcrumb", "kashi-accordion",
  "kashi-checkbox", "kashi-switch", "kashi-radio-group", "kashi-select",
  "kashi-drawer", "kashi-bottom-sheet", "kashi-navbar", "kashi-notification-list", "kashi-notification-center",
  "kashi-chat", "kashi-chat-message", "kashi-typing-indicator", "kashi-chat-composer", "kashi-streaming-text", "kashi-code-block",
  "kashi-sortable", "kashi-kanban", "kashi-scheduler",
  "kashi-gallery", "kashi-qr-code",
  "kashi-rich-text",
  "kashi-form",
  "kashi-bank-card", "kashi-receipt", "kashi-date-tile", "kashi-business-hours",
  "kashi-signature-pad", "kashi-image-cropper", "kashi-gantt", "kashi-invoice", "kashi-virtual-list", "kashi-infinite-scroll",
  "kashi-toggle", "kashi-toggle-group", "kashi-toolbar", "kashi-menubar", "kashi-hover-card", "kashi-result", "kashi-toc",
  "kashi-mention-input", "kashi-emoji-picker", "kashi-date-time-picker", "kashi-event-calendar", "kashi-diff-viewer", "kashi-json-viewer",
  "kashi-description-list", "kashi-cascader", "kashi-tree-select", "kashi-transfer-list", "kashi-filter-builder",
  "kashi-navigation-bar", "kashi-list", "kashi-list-item",
  "kashi-split-button", "kashi-fab", "kashi-fab-menu", "kashi-link", "kashi-info-label",
  "kashi-gauge", "kashi-activity-rings", "kashi-persona",
  "kashi-data-import", "kashi-pivot-table", "kashi-org-chart", "kashi-barcode", "kashi-barcode-scanner", "kashi-audio-player", "kashi-audio-recorder",
  "kashi-reasoning", "kashi-sources", "kashi-citation", "kashi-tool-call", "kashi-approval-card", "kashi-message-feedback",
  "kashi-product-card", "kashi-pricing-card", "kashi-testimonial", "kashi-announcement-bar", "kashi-site-footer",
  "kashi-wheel-picker", "kashi-date-wheel-picker", "kashi-time-wheel-picker",
] as const;

declare global {
  interface HTMLElementTagNameMap {
    "kashi-national-id": KashiNationalId;
    "kashi-legal-id": KashiLegalId;
    "kashi-sayad": KashiSayad;
    "kashi-economic-code": KashiEconomicCode;
    "kashi-tax-id": KashiTaxId;
    "kashi-bill-id": KashiBillId;
    "kashi-payment-id": KashiPaymentId;
    "kashi-signature-pad": KashiSignaturePad;
    "kashi-image-cropper": KashiImageCropper;
    "kashi-gantt": KashiGantt;
    "kashi-invoice": KashiInvoice;
    "kashi-virtual-list": KashiVirtualList;
    "kashi-infinite-scroll": KashiInfiniteScroll;
    "kashi-toggle": KashiToggle;
    "kashi-toggle-group": KashiToggleGroup;
    "kashi-toolbar": KashiToolbar;
    "kashi-menubar": KashiMenubar;
    "kashi-hover-card": KashiHoverCard;
    "kashi-result": KashiResult;
    "kashi-toc": KashiToc;
    "kashi-mention-input": KashiMentionInput;
    "kashi-emoji-picker": KashiEmojiPicker;
    "kashi-date-time-picker": KashiDateTimePicker;
    "kashi-event-calendar": KashiEventCalendar;
    "kashi-diff-viewer": KashiDiffViewer;
    "kashi-json-viewer": KashiJsonViewer;
    "kashi-description-list": KashiDescriptionList;
    "kashi-cascader": KashiCascader;
    "kashi-tree-select": KashiTreeSelect;
    "kashi-transfer-list": KashiTransferList;
    "kashi-filter-builder": KashiFilterBuilder;
    "kashi-navigation-bar": KashiNavigationBar;
    "kashi-list": KashiList;
    "kashi-list-item": KashiListItem;
    "kashi-split-button": KashiSplitButton;
    "kashi-fab": KashiFab;
    "kashi-fab-menu": KashiFabMenu;
    "kashi-link": KashiLink;
    "kashi-info-label": KashiInfoLabel;
    "kashi-gauge": KashiGauge;
    "kashi-data-import": KashiDataImport;
    "kashi-pivot-table": KashiPivotTable;
    "kashi-org-chart": KashiOrgChart;
    "kashi-barcode": KashiBarcode;
    "kashi-barcode-scanner": KashiBarcodeScanner;
    "kashi-audio-player": KashiAudioPlayer;
    "kashi-audio-recorder": KashiAudioRecorder;
    "kashi-reasoning": KashiReasoning;
    "kashi-sources": KashiSources;
    "kashi-citation": KashiCitation;
    "kashi-tool-call": KashiToolCall;
    "kashi-approval-card": KashiApprovalCard;
    "kashi-message-feedback": KashiMessageFeedback;
    "kashi-product-card": KashiProductCard;
    "kashi-pricing-card": KashiPricingCard;
    "kashi-testimonial": KashiTestimonial;
    "kashi-announcement-bar": KashiAnnouncementBar;
    "kashi-site-footer": KashiSiteFooter;
    "kashi-activity-rings": KashiActivityRings;
    "kashi-persona": KashiPersona;
    "kashi-wheel-picker": KashiWheelPicker;
    "kashi-date-wheel-picker": KashiDateWheelPicker;
    "kashi-time-wheel-picker": KashiTimeWheelPicker;
    "kashi-mobile": KashiMobile;
    "kashi-landline": KashiLandline;
    "kashi-card-number": KashiCardNumber;
    "kashi-iban": KashiIban;
    "kashi-postal-code": KashiPostalCode;
    "kashi-price": KashiPrice;
    "kashi-otp": KashiOtp;
    "kashi-province-select": KashiProvinceSelect;
    "kashi-combobox": KashiCombobox;
    "kashi-city-select": KashiCitySelect;
    "kashi-iran-map": KashiIranMap;
    "kashi-address-form": KashiAddressForm;
    "kashi-calendar": KashiCalendar;
    "kashi-date-picker": KashiDatePicker;
    "kashi-money": KashiMoney;
    "kashi-date": KashiDate;
    "kashi-relative-time": KashiRelativeTime;
    "kashi-countdown": KashiCountdown;
    "kashi-dialog": KashiDialog;
    "kashi-tabs": KashiTabs;
    "kashi-tooltip": KashiTooltip;
    "kashi-copy-button": KashiCopyButton;
    "kashi-toaster": KashiToaster;
    "kashi-dropdown-menu": KashiDropdownMenu;
    "kashi-popover": KashiPopover;
    "kashi-tag-input": KashiTagInput;
    "kashi-number-input": KashiNumberInput;
    "kashi-rating": KashiRating;
    "kashi-pagination": KashiPagination;
    "kashi-data-table": KashiDataTable;
    "kashi-multi-select": KashiMultiSelect;
    "kashi-slider": KashiSlider;
    "kashi-chip-group": KashiChipGroup;
    "kashi-password-strength": KashiPasswordStrength;
    "kashi-persian-textarea": KashiPersianTextarea;
    "kashi-keyboard-fix": KashiKeyboardFix;
    "kashi-time-input": KashiTimeInput;
    "kashi-time-picker": KashiTimePicker;
    "kashi-time-clock": KashiTimeClock;
    "kashi-plate-input": KashiPlateInput;
    "kashi-inline-edit": KashiInlineEdit;
    "kashi-date-range-picker": KashiDateRangePicker;
    "kashi-month-picker": KashiMonthPicker;
    "kashi-file-upload": KashiFileUpload;
    "kashi-color-picker": KashiColorPicker;
    "kashi-bar-chart": KashiBarChart;
    "kashi-line-chart": KashiLineChart;
    "kashi-pie-chart": KashiPieChart;
    "kashi-bar-list": KashiBarList;
    "kashi-proportion-bar": KashiProportionBar;
    "kashi-sparkline": KashiSparkline;
    "kashi-activity-heatmap": KashiActivityHeatmap;
    "kashi-command-palette": KashiCommandPalette;
    "kashi-context-menu": KashiContextMenu;
    "kashi-carousel": KashiCarousel;
    "kashi-tree-view": KashiTreeView;
    "kashi-tour": KashiTour;
    "kashi-splitter": KashiSplitter;
    "kashi-side-nav": KashiSideNav;
    "kashi-input": KashiInput;
    "kashi-textarea": KashiTextarea;
    "kashi-banner": KashiBanner;
    "kashi-appointment-picker": KashiAppointmentPicker;
    "kashi-price-range": KashiPriceRange;
    "kashi-swatch-group": KashiSwatchGroup;
    "kashi-search-suggest": KashiSearchSuggest;
    "kashi-badge": KashiBadge;
    "kashi-avatar": KashiAvatar;
    "kashi-avatar-group": KashiAvatarGroup;
    "kashi-divider": KashiDivider;
    "kashi-skeleton": KashiSkeleton;
    "kashi-card": KashiCard;
    "kashi-empty-state": KashiEmptyState;
    "kashi-stat-card": KashiStatCard;
    "kashi-alert": KashiAlert;
    "kashi-meter": KashiMeter;
    "kashi-progress": KashiProgress;
    "kashi-timeline": KashiTimeline;
    "kashi-stepper": KashiStepper;
    "kashi-button": KashiButton;
    "kashi-button-group": KashiButtonGroup;
    "kashi-segmented-control": KashiSegmentedControl;
    "kashi-breadcrumb": KashiBreadcrumb;
    "kashi-accordion": KashiAccordion;
    "kashi-checkbox": KashiCheckbox;
    "kashi-switch": KashiSwitch;
    "kashi-radio-group": KashiRadioGroup;
    "kashi-select": KashiSelect;
    "kashi-drawer": KashiDrawer;
    "kashi-bottom-sheet": KashiBottomSheet;
    "kashi-navbar": KashiNavbar;
    "kashi-notification-list": KashiNotificationList;
    "kashi-notification-center": KashiNotificationCenter;
    "kashi-chat": KashiChat;
    "kashi-chat-message": KashiChatMessage;
    "kashi-typing-indicator": KashiTypingIndicator;
    "kashi-chat-composer": KashiChatComposer;
    "kashi-streaming-text": KashiStreamingText;
    "kashi-code-block": KashiCodeBlock;
    "kashi-sortable": KashiSortable;
    "kashi-kanban": KashiKanban;
    "kashi-scheduler": KashiScheduler;
    "kashi-gallery": KashiGallery;
    "kashi-qr-code": KashiQrCode;
    "kashi-rich-text": KashiRichText;
    "kashi-form": KashiForm;
    "kashi-bank-card": KashiBankCard;
    "kashi-receipt": KashiReceipt;
    "kashi-date-tile": KashiDateTile;
    "kashi-business-hours": KashiBusinessHours;
  }
}
