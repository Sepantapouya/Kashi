// افزونهٔ VS Code کاشی: پیشنهاد کلاس‌های k-* و توکن‌های --k-*، راهنمای کامپوننت‌ها و وب کامپوننت‌ها با پیوند مستندات،
// و هشدار برای متن فارسی سخت‌کدشده. snippetها و تگ‌های kashi-* در package.json ثبت شده‌اند (داده‌ها: scripts/build-data.mjs).
const vscode = require("vscode");
const data = require("../data/kashi.json");
const { findPersianText, classContext, tokenContext } = require("./scan.js");

const MARKUP = ["html", "javascriptreact", "typescriptreact", "javascript", "typescript", "vue", "svelte", "astro", "php", "blade", "handlebars"];
const STYLES = ["css", "scss", "less", "postcss", ...MARKUP];
const CODE = ["javascript", "typescript", "javascriptreact", "typescriptreact"];

const classByName = new Map(data.classes.map((c) => [c.name, c]));
const tokenByName = new Map(data.tokens.map((t) => [t.name, t]));
const elementByTag = new Map(data.elements.map((e) => [e.tag, e]));
const t = (fa, en) => (vscode.env.language.startsWith("fa") ? fa : en);

function docsLink(href) {
  return href ? `\n\n[${t("مستندات کاشی", "Kashi docs")} ↗](${href})` : "";
}

function classItem(c, range) {
  const kind = c.kind === "block" ? vscode.CompletionItemKind.Class : c.kind === "modifier" ? vscode.CompletionItemKind.EnumMember : vscode.CompletionItemKind.Field;
  const item = new vscode.CompletionItem({ label: c.name, description: c.kind === "block" ? "Kashi" : c.kind }, kind);
  item.range = range;
  // بلوک‌ها اول، بعد گونه‌ها، بعد بخش‌های داخلی
  item.sortText = `${c.kind === "block" ? 0 : c.kind === "modifier" ? 1 : 2}${c.name}`;
  item.documentation = new vscode.MarkdownString(`**.${c.name}**${c.doc ? `\n\n${c.doc}` : ""}${docsLink(c.href)}`);
  return item;
}

function tokenItem(tok, range) {
  const color = /^(#|rgb|hsl|oklch|color\()/.test(tok.value);
  const item = new vscode.CompletionItem({ label: tok.name, description: tok.value.length > 28 ? tok.value.slice(0, 27) + "…" : tok.value }, color ? vscode.CompletionItemKind.Color : vscode.CompletionItemKind.Variable);
  item.range = range;
  item.detail = tok.value;
  item.documentation = new vscode.MarkdownString(`\`${tok.name}: ${tok.value}\`${docsLink(data.site + "/tokens/")}`);
  return item;
}

const completion = {
  provideCompletionItems(doc, pos) {
    const before = doc.lineAt(pos.line).text.slice(0, pos.character);
    const tok = tokenContext(before);
    if (tok && tok.word.startsWith("--")) {
      const range = new vscode.Range(pos.translate(0, -tok.word.length), pos);
      return data.tokens.map((x) => tokenItem(x, range));
    }
    const cls = MARKUP.includes(doc.languageId) ? classContext(before) : null;
    if (cls) {
      const range = new vscode.Range(pos.translate(0, -cls.word.length), pos);
      return data.classes.map((c) => classItem(c, range));
    }
    return undefined;
  },
};

const hover = {
  provideHover(doc, pos) {
    const range = doc.getWordRangeAtPosition(pos, /--?[\w-]+|[\w-]+/);
    if (!range) return undefined;
    const word = doc.getText(range);
    const md = (s) => new vscode.Hover(new vscode.MarkdownString(s), range);
    const c = classByName.get(word);
    if (c) return md(`**.${c.name}** · Kashi${c.doc ? `\n\n${c.doc}` : ""}${docsLink(c.href)}`);
    const tk = tokenByName.get(word);
    if (tk) return md(`\`${tk.name}: ${tk.value}\``);
    const el = elementByTag.get(word);
    if (el) {
      const attrs = el.attributes.slice(0, 12).map((a) => `\`${a.name}\``).join("، ");
      return md(`**<${el.tag}>** · ${t("وب کامپوننت کاشی", "Kashi web component")}\n\n${el.description}${attrs ? `\n\n${t("ویژگی‌ها", "Attributes")}: ${attrs}` : ""}${docsLink(el.href)}`);
    }
    // کامپوننت React کاشی: <DataTable …> یا import { DataTable }
    const comp = data.components[word];
    if (comp) {
      const line = doc.lineAt(pos.line).text;
      const prev = line.slice(0, range.start.character);
      if (/<\/?$/.test(prev) || /import\s*\{[^}]*$/.test(prev) || /@kashi-ui\/react/.test(line)) {
        const desc = vscode.env.language.startsWith("fa") || !comp.en ? comp.description : comp.en;
        return md(`**${word}** · ${comp.title}\n\n${desc ?? ""}${docsLink(comp.href)}`);
      }
    }
    return undefined;
  },
};

// ———————— متن فارسی سخت‌کدشده
const diagnostics = vscode.languages.createDiagnosticCollection("kashi");
function config() {
  const c = vscode.workspace.getConfiguration("kashi");
  return { level: c.get("persianText.severity", "off"), include: c.get("persianText.include", ["**/src/**"]), exclude: c.get("persianText.exclude", ["**/*.test.*", "**/test/**", "**/demos*"]) };
}
function lint(doc) {
  const { level, include, exclude } = config();
  if (level === "off" || !CODE.includes(doc.languageId) || doc.uri.scheme !== "file") return diagnostics.delete(doc.uri);
  const match = (globs) => globs.some((g) => vscode.languages.match({ pattern: g }, doc) > 0);
  if (!match(include) || match(exclude)) return diagnostics.delete(doc.uri);
  const severity = level === "error" ? vscode.DiagnosticSeverity.Error : level === "info" ? vscode.DiagnosticSeverity.Information : vscode.DiagnosticSeverity.Warning;
  const list = findPersianText(doc.getText()).map((h) => {
    const d = new vscode.Diagnostic(
      new vscode.Range(doc.positionAt(h.start), doc.positionAt(h.end)),
      t("متن فارسی سخت‌کدشده؛ آن را به faMessages و enMessages ببرید تا با زبان KashiProvider عوض شود.", "Hard-coded Persian text; move it to faMessages and enMessages so it follows the KashiProvider locale."),
      severity,
    );
    d.source = "kashi";
    d.code = { value: "persian-text", target: vscode.Uri.parse(data.site + "/docs/i18n/") };
    return d;
  });
  diagnostics.set(doc.uri, list);
}

const quickFix = {
  provideCodeActions(doc, _range, ctx) {
    const ours = ctx.diagnostics.filter((d) => d.source === "kashi");
    if (!ours.length) return [];
    const line = new vscode.CodeAction(t("نادیده گرفتن همین خط", "Ignore on this line"), vscode.CodeActionKind.QuickFix);
    line.diagnostics = ours;
    line.edit = new vscode.WorkspaceEdit();
    const l = doc.lineAt(ours[0].range.start.line);
    line.edit.insert(doc.uri, l.range.end, " // kashi-ignore-persian");
    const file = new vscode.CodeAction(t("نادیده گرفتن کل فایل", "Ignore in this file"), vscode.CodeActionKind.QuickFix);
    file.diagnostics = ours;
    file.edit = new vscode.WorkspaceEdit();
    file.edit.insert(doc.uri, new vscode.Position(0, 0), "/* kashi-ignore-persian-file */\n");
    return [line, file];
  },
};

function activate(context) {
  const sel = (langs) => langs.map((language) => ({ language }));
  context.subscriptions.push(
    vscode.languages.registerCompletionItemProvider(sel(STYLES), completion, '"', "'", "`", " ", "-"),
    vscode.languages.registerHoverProvider(sel(STYLES), hover),
    vscode.languages.registerCodeActionsProvider(sel(CODE), quickFix, { providedCodeActionKinds: [vscode.CodeActionKind.QuickFix] }),
    diagnostics,
    vscode.commands.registerCommand("kashi.openDocs", () => {
      const ed = vscode.window.activeTextEditor;
      const word = ed && ed.document.getText(ed.document.getWordRangeAtPosition(ed.selection.active, /[\w-]+/));
      const href = classByName.get(word)?.href ?? elementByTag.get(word)?.href ?? data.components[word]?.href ?? data.site + "/docs/";
      vscode.env.openExternal(vscode.Uri.parse(href));
    }),
  );
  let timer;
  const later = (doc) => { clearTimeout(timer); timer = setTimeout(() => lint(doc), 300); };
  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(lint),
    vscode.workspace.onDidChangeTextDocument((e) => later(e.document)),
    vscode.workspace.onDidCloseTextDocument((d) => diagnostics.delete(d.uri)),
    vscode.workspace.onDidChangeConfiguration((e) => { if (e.affectsConfiguration("kashi")) vscode.workspace.textDocuments.forEach(lint); }),
  );
  vscode.workspace.textDocuments.forEach(lint);
}

function deactivate() {}

module.exports = { activate, deactivate };
