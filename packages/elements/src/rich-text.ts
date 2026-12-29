// ویرایشگر متن غنی سبک و فارسی.
import { afterParse, define, emit, esc, HTMLBase, msg, num, syncHidden, uid } from "./base.js";
import { icon, isRtl } from "./parts.js";

export type RichTextTool = "bold" | "italic" | "underline" | "strike" | "heading" | "quote" | "bullet" | "ordered" | "link" | "direction" | "undo" | "clear" | "|";
const DEFAULT_TOOLS: RichTextTool[] = ["bold", "italic", "underline", "strike", "|", "heading", "quote", "bullet", "ordered", "|", "link", "direction", "|", "undo", "clear"];
const ALLOWED = new Set(["P", "BR", "B", "STRONG", "I", "EM", "U", "S", "STRIKE", "DEL", "A", "UL", "OL", "LI", "H2", "H3", "BLOCKQUOTE", "DIV", "SPAN", "CODE"]);
const BLOCKS = "p, li, h2, h3, blockquote, div";

/** پاک‌سازی HTML: فقط برچسب‌های متنی مجاز، پیوندهای http، https و mailto، و ویژگی dir */
export function sanitizeRichText(html: string): string {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  const walk = (node: Node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 8) {
        child.remove();
        continue;
      }
      if (child.nodeType !== 1) continue;
      const el = child as HTMLElement;
      if (!ALLOWED.has(el.tagName)) {
        if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH|HEAD|TITLE|META|LINK)$/i.test(el.tagName)) el.remove();
        else {
          walk(el);
          el.replaceWith(...el.childNodes);
        }
        continue;
      }
      for (const attr of [...el.attributes]) {
        const keep = (attr.name === "dir" && /^(rtl|ltr|auto)$/.test(attr.value)) || (el.tagName === "A" && attr.name === "href" && /^(https?:|mailto:)/i.test(attr.value.trim()));
        if (!keep) el.removeAttribute(attr.name);
      }
      if (el.tagName === "A") {
        if (!el.hasAttribute("href")) {
          el.replaceWith(...el.childNodes);
          continue;
        }
        el.setAttribute("rel", "noopener noreferrer nofollow");
      }
      walk(el);
    }
  };
  walk(tpl.content);
  return tpl.innerHTML;
}

/** متن ساده: هر بند، عنوان یا مورد فهرست و هر <br> یک خط. innerText میان دو <p> دو «\n» می‌گذارد و یک Enter را خط خالی نشان می‌داد */
function plainText(root: Node): string {
  const lines: string[] = [];
  let line = "";
  const end = (force: boolean) => {
    const t = line.replace(/[ \t\n\r\f]+/g, " ").replace(/^ | $/g, "");
    if (t || force) lines.push(t);
    line = "";
  };
  const walk = (node: Node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === 3) line += child.nodeValue ?? "";
      else if (child.nodeName === "BR") end(true);
      else if (child.nodeType === 1) {
        const block = /^(P|DIV|H[1-6]|LI|UL|OL|BLOCKQUOTE)$/.test(child.nodeName);
        if (block) end(false);
        walk(child);
        if (block) end(false);
      }
    });
  };
  walk(root);
  end(false);
  return lines.join("\n");
}

const I = (d: string) => icon(d, 1.8);
const ICONS: Record<string, string> = {
  bold: I('<path d="M6 4h5a3 3 0 0 1 0 6H6zm0 6h6a3 3 0 0 1 0 6H6z"/>'),
  italic: I('<path d="M12 4H8.5M11.5 16H8M11 4 9 16"/>'),
  underline: I('<path d="M6 4v5a4 4 0 0 0 8 0V4M5 17h10"/>'),
  strike: I('<path d="M4 10h12M13.5 6.5c-.5-1.5-2-2.5-3.7-2.5C7.9 4 6.5 5.1 6.5 6.6c0 3.4 7 2 7 6.3 0 1.7-1.6 3.1-3.6 3.1-1.9 0-3.4-1-3.9-2.6"/>'),
  heading: I('<path d="M5 4v12M13 4v12M5 10h8M15.5 16v-5l-1.5 1"/>'),
  quote: I('<path d="M8 8H5v3h2.5c0 2-1 3-2.5 3.5M15 8h-3v3h2.5c0 2-1 3-2.5 3.5"/>'),
  bullet: I('<path d="M8 5.5h8M8 10h8M8 14.5h8M4.5 5.5h.01M4.5 10h.01M4.5 14.5h.01"/>'),
  ordered: I('<path d="M8 5.5h8M8 10h8M8 14.5h8M4 4.5l1-.5v3M4 12.5c0-.6.5-1 1-1s1 .4 1 1c0 .7-2 1.5-2 2.5h2"/>'),
  link: I('<path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2L10 5.8M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l1.1-1.1"/>'),
  undo: I('<path d="M7 5 4 8l3 3M4 8h8a4 4 0 0 1 0 8H9"/>'),
  clear: I('<path d="M5 4h10M10 4l-2.5 12M4 16l12-12"/>'),
  direction: I('<path d="M9 4h6M13 4v12M9 4v8a3 3 0 0 1-3-3 3 3 0 0 1 3-3M4 14l2 2 2-2"/>'),
};
const q = (c: string) => {
  try {
    return document.queryCommandState(c);
  } catch {
    return false;
  }
};

/**
 * ویرایشگر متن غنی فارسی: جهت هر بند جدا، نیم‌فاصله با Shift+Space، چسباندن پاک‌شده و نوار ابزار با کلیدهای جهت.
 * value (HTML، پاک‌سازی می‌شود) یا HTML داخل عنصر، label، placeholder، tools="bold italic | link"، min-height، show-count، name، hint، error و disabled.
 * kashi-change با detail { value: HTML، text }.
 */
export class KashiRichText extends HTMLBase {
  static slotted = true;
  static live = true;
  static observedAttributes = ["label", "aria-label", "placeholder", "tools", "min-height", "show-count", "name", "hint", "error", "disabled", "value"];
  private root: HTMLDivElement | null = null;
  private area!: HTMLDivElement;
  private bar!: HTMLDivElement;
  private html = "";
  private saved: Range | null = null;
  private state: Record<string, boolean> = {};
  private focusTool = 0;
  private key = uid("kashi-rte");
  connectedCallback() {
    afterParse(() => {
      if (!this.isConnected) return;
      if (!this.root) {
        if (!this.html) this.html = sanitizeRichText(this.getAttribute("value") ?? this.innerHTML.trim());
        this.build();
      }
      this.update();
      document.addEventListener("selectionchange", this.onSelection);
    });
  }
  disconnectedCallback() {
    document.removeEventListener("selectionchange", this.onSelection);
  }
  attributeChangedCallback(n: string, old: string | null, next: string | null) {
    if (!this.root || old === next) return;
    if (n === "value") this.value = next ?? "";
    else if (n === "tools") this.renderBar();
    else this.update();
  }
  /** HTML پاک‌شده */
  get value() {
    return this.html;
  }
  set value(v: string) {
    this.html = sanitizeRichText(String(v ?? ""));
    if (!this.root) return;
    if (this.area.innerHTML !== this.html) this.area.innerHTML = this.html;
    this.update();
  }
  /** متن ساده؛ هر بند یک خط */
  get text() {
    return this.area ? plainText(this.area).trim() : "";
  }
  focus(options?: FocusOptions) {
    this.area?.focus(options);
  }

  private get tools(): RichTextTool[] {
    const t = this.getAttribute("tools");
    return t ? (t.split(/[\s,]+/).filter(Boolean) as RichTextTool[]) : DEFAULT_TOOLS;
  }
  private build() {
    const id = this.key;
    const root = document.createElement("div");
    root.innerHTML = `<label class="k-label k-rte__label" id="${id}-label"></label><div class="k-rte__box"><div class="k-rte__bar" role="toolbar" aria-controls="${id}"></div><form class="k-rte__link" hidden><input class="k-rte__link-input" type="text" inputmode="url" enterkeyhint="done" dir="ltr" value="https://"><button type="submit" class="k-btn k-btn--primary k-btn--xs"></button></form><div id="${id}" class="k-rte__area" role="textbox" aria-multiline="true" aria-describedby="${id}-help" dir="rtl"></div><div class="k-rte__foot"></div></div><div id="${id}-help" class="k-rte__help"></div>`;
    this.replaceChildren(root);
    this.root = root;
    this.area = root.querySelector(".k-rte__area")!;
    this.bar = root.querySelector(".k-rte__bar")!;
    this.area.innerHTML = this.html;
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch { /* */ }
    root.querySelector("label")!.addEventListener("click", () => this.area.focus());
    this.area.addEventListener("input", () => this.emitChange());
    this.area.addEventListener("blur", () => this.emitChange(false));
    this.area.addEventListener("keydown", (e) => {
      if (e.key === " " && e.shiftKey) {
        e.preventDefault();
        document.execCommand("insertText", false, "‌");
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        this.run("link");
      }
    });
    this.area.addEventListener("paste", (e) => {
      e.preventDefault();
      const rich = e.clipboardData?.getData("text/html");
      if (rich) document.execCommand("insertHTML", false, sanitizeRichText(rich));
      else document.execCommand("insertText", false, e.clipboardData?.getData("text/plain") ?? "");
      this.emitChange();
    });
    this.bar.addEventListener("mousedown", (e) => e.preventDefault());
    this.bar.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>(".k-rte__tool");
      if (!b) return;
      this.focusTool = Number(b.dataset.index);
      this.syncTabStops();
      this.run(b.dataset.tool as RichTextTool);
    });
    this.bar.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      const count = this.bar.querySelectorAll(".k-rte__tool").length;
      const rtl = isRtl(this.bar);
      const step = (e.key === "ArrowLeft") === rtl ? 1 : -1;
      this.focusTool = e.key === "Home" ? 0 : e.key === "End" ? count - 1 : Math.max(0, Math.min(count - 1, this.focusTool + step));
      this.syncTabStops();
      this.bar.querySelectorAll<HTMLButtonElement>(".k-rte__tool")[this.focusTool]?.focus();
    });
    const form = root.querySelector<HTMLFormElement>(".k-rte__link")!;
    const input = form.querySelector("input")!;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      e.stopPropagation();
      form.hidden = true;
      const url = input.value.trim();
      if (/^(https?:\/\/|mailto:)\S+$/i.test(url)) this.exec("createLink", url);
      else this.cancelLink();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        form.hidden = true;
        this.cancelLink();
      } else if (e.key === "Enter") {
        // فرم داخلی نباید فرم والد صفحه را ارسال کند
        e.preventDefault();
        if (form.requestSubmit) form.requestSubmit();
        else form.dispatchEvent(new Event("submit", { cancelable: true }));
      }
    });
    this.renderBar();
  }

  private renderBar() {
    const tools = this.tools;
    let b = -1;
    this.bar.innerHTML = tools.map((t) => {
      if (t === "|") return '<span class="k-rte__sep" aria-hidden="true"></span>';
      if (!ICONS[t]) return "";
      b++;
      return `<button type="button" class="k-rte__tool" data-tool="${t}" data-index="${b}" tabindex="${b === this.focusTool ? 0 : -1}">${ICONS[t]}</button>`;
    }).join("");
    this.paintTools();
  }
  private syncTabStops() {
    this.bar.querySelectorAll<HTMLButtonElement>(".k-rte__tool").forEach((b, i) => (b.tabIndex = i === this.focusTool ? 0 : -1));
  }
  private paintTools() {
    const R = msg().richText as unknown as Record<string, string>;
    const disabled = this.hasAttribute("disabled");
    for (const b of this.bar.querySelectorAll<HTMLButtonElement>(".k-rte__tool")) {
      const t = b.dataset.tool!;
      const label = t === "direction" ? (this.state.ltr ? R.rtl : R.ltr) : t === "link" && this.state.link ? R.unlink : R[t];
      b.setAttribute("aria-label", label);
      b.title = label;
      b.disabled = disabled;
      if (t === "direction") b.setAttribute("aria-pressed", String(!!this.state.ltr));
      else if (t !== "link" && t !== "undo" && t !== "clear") b.setAttribute("aria-pressed", String(!!this.state[t]));
    }
  }

  private onSelection = () => {
    const sel = document.getSelection();
    if (!sel || !this.area?.contains(sel.anchorNode)) return;
    const node = sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
    const block = node?.closest(BLOCKS) as HTMLElement | null;
    this.state = {
      bold: q("bold"), italic: q("italic"), underline: q("underline"), strike: q("strikeThrough"),
      bullet: q("insertUnorderedList"), ordered: q("insertOrderedList"),
      heading: !!block?.closest("h2, h3"), quote: !!block?.closest("blockquote"),
      link: !!node?.closest("a"), ltr: block?.dir === "ltr",
    };
    this.paintTools();
  };

  /** بستن کادر پیوند بدون پیوند: انتخاب متن برمی‌گردد و برای فرمان بعدی نمی‌ماند */
  private cancelLink() {
    this.area.focus();
    const range = this.saved, sel = document.getSelection();
    this.saved = null;
    if (!range || !sel) return;
    sel.removeAllRanges();
    sel.addRange(range);
  }
  private exec(cmd: string, arg?: string) {
    this.area.focus();
    if (this.saved) {
      const sel = document.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(this.saved);
      this.saved = null;
    }
    document.execCommand(cmd, false, arg);
    this.emitChange();
  }

  private run(tool: RichTextTool) {
    const s = this.state;
    switch (tool) {
      case "bold": return this.exec("bold");
      case "italic": return this.exec("italic");
      case "underline": return this.exec("underline");
      case "strike": return this.exec("strikeThrough");
      case "heading": return this.exec("formatBlock", s.heading ? "<p>" : "<h2>");
      case "quote": return this.exec("formatBlock", s.quote ? "<p>" : "<blockquote>");
      case "bullet": return this.exec("insertUnorderedList");
      case "ordered": return this.exec("insertOrderedList");
      case "undo": return this.exec("undo");
      case "clear": return this.exec("removeFormat");
      case "direction": {
        const sel = document.getSelection();
        const node = sel?.anchorNode;
        const b = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>(BLOCKS);
        if (b && this.area.contains(b) && b !== this.area) {
          b.dir = b.dir === "ltr" ? "rtl" : "ltr";
          this.state.ltr = b.dir === "ltr";
          this.paintTools();
          this.emitChange();
        }
        return;
      }
      case "link": {
        if (s.link) return this.exec("unlink");
        const sel = document.getSelection();
        if (sel && sel.rangeCount && this.area.contains(sel.anchorNode)) this.saved = sel.getRangeAt(0).cloneRange();
        const form = this.root!.querySelector<HTMLFormElement>(".k-rte__link")!;
        form.hidden = false;
        const input = form.querySelector("input")!;
        input.value = "https://";
        input.focus();
        input.select();
        return;
      }
    }
  }

  private emitChange(fire = true) {
    const raw = this.area.innerHTML;
    const out = sanitizeRichText(raw === "<p><br></p>" || raw === "<br>" ? "" : raw);
    const changed = out !== this.html;
    this.html = out;
    this.paintFoot();
    if (fire && changed) emit(this, "kashi-change", { value: out, text: this.text });
  }

  private paintFoot() {
    const R = msg().richText;
    const text = plainText(this.area);
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const foot = this.root!.querySelector<HTMLElement>(".k-rte__foot")!;
    foot.hidden = this.getAttribute("show-count") === "false";
    foot.innerHTML = `<span>${esc(R.words(num(this, words)))}</span><span aria-hidden="true">·</span><span>${esc(R.chars(num(this, text.replace(/\n/g, "").length)))}</span><span class="k-rte__tip">${esc(R.zwnj)}</span>`;
    const empty = !text.trim() && !/<(img|li|blockquote)/.test(this.html);
    this.area.toggleAttribute("data-empty", empty);
    syncHidden(this, this.getAttribute("name"), this.html);
  }

  private update() {
    const R = msg().richText;
    const root = this.root!;
    const error = this.getAttribute("error"), hint = this.getAttribute("hint");
    const disabled = this.hasAttribute("disabled");
    const label = this.getAttribute("label");
    root.className = "k-rte";
    root.toggleAttribute("data-disabled", disabled);
    root.toggleAttribute("data-invalid", !!error);
    const l = root.querySelector<HTMLElement>(".k-rte__label")!;
    l.textContent = label ?? "";
    l.hidden = !label;
    this.bar.setAttribute("aria-label", R.toolbar);
    const a = this.area;
    if (label) {
      a.setAttribute("aria-labelledby", `${this.key}-label`);
      a.removeAttribute("aria-label");
    } else {
      a.removeAttribute("aria-labelledby");
      a.setAttribute("aria-label", this.getAttribute("aria-label") ?? R.label);
    }
    if (error) a.setAttribute("aria-invalid", "true");
    else a.removeAttribute("aria-invalid");
    if (disabled) a.setAttribute("aria-disabled", "true");
    else a.removeAttribute("aria-disabled");
    a.contentEditable = disabled ? "false" : "true";
    a.dataset.placeholder = this.getAttribute("placeholder") ?? R.placeholder;
    a.style.minBlockSize = this.getAttribute("min-height") ?? "8rem";
    const form = root.querySelector(".k-rte__link")!;
    form.querySelector("input")!.setAttribute("aria-label", R.linkUrl);
    form.querySelector("button")!.textContent = R.apply;
    root.querySelector(".k-rte__help")!.innerHTML = error ? `<p class="k-hint k-hint--error">${esc(error)}</p>` : hint ? `<p class="k-hint">${esc(hint)}</p>` : `<span class="k-sr-only">${esc(R.zwnj)}</span>`;
    this.paintTools();
    this.paintFoot();
  }
}

define("kashi-rich-text", KashiRichText, "block");
