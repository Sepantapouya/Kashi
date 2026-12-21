// جدول و کدی که در گوشی افقی اسکرول می‌شود، با کیبورد هم باید اسکرول شود (WCAG 2.1.1). فقط وقتی واقعاً جا کم است
// tabindex می‌گیرد، تا در دسکتاپ ایست‌های بی‌فایدهٔ Tab اضافه نشود. دموها و کامپوننت‌ها کار خودشان را می‌کنند.
const BOXES = ".prose > table, .prose > div > table, article > table, .sz-wrap, .install__cmd, .snippet, .aiband__cmd > code, .ai-cmd > code, .prose pre, main pre, main li code";
const SKIP = "[aria-hidden=\"true\"], .demo__stage, .preview, [data-demo], .pi__line";
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]";

export function reachScrollers() {
  const update = () => {
    const boxes = [...document.querySelectorAll<HTMLElement>(BOXES)].filter((el) => !el.closest(SKIP));
    // اول همه خوانده و بعد همه نوشته می‌شوند تا مرورگر چند بار چیدمان را از نو حساب نکند
    const state = boxes.map((el) => {
      const mine = el.hasAttribute("data-reach");
      if (el.hasAttribute("tabindex") && !mine) return null;
      const need = el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX) && !el.querySelector(FOCUSABLE);
      return need === mine ? null : need;
    });
    boxes.forEach((el, i) => {
      if (state[i] === null) return;
      if (state[i]) { el.tabIndex = 0; el.setAttribute("data-reach", ""); }
      else { el.removeAttribute("tabindex"); el.removeAttribute("data-reach"); }
    });
  };
  let frame = 0, width = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }).observe(document.body);
  document.fonts?.ready.then(update);
}
