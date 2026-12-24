
export type AgentId = "claude" | "codex" | "cursor" | "vscode" | "gemini";
export interface AgentKitFile {
  /** مسیر از ریشهٔ پروژه، مثل ".cursor/mcp.json" */
  path: string;
  lang: string;
  content: string;
}
export interface AgentKitOptions {
  /** نام پروژه، برای عنوان راهنماها */
  name?: string;
  /** رنگ برند، مثل "#7c3aed"؛ پیش‌فرض فیروزهٔ کاشی */
  brand?: string;
  /** ضریب گردی گوشه‌ها، ۰ تا ۳ @default 1 */
  radius?: number;
  /** ضریب تراکم، ۰٫۷۵ تا ۱٫۲۵ @default 1 */
  density?: number;
  /** نام فونتی که خودتان بارگذاری می‌کنید؛ پیش‌فرض فونت کاشی */
  fontFamily?: string;
  /** @default "react" */
  framework?: "react" | "vue" | "svelte" | "html";
  /** @default ["claude"] */
  agents?: AgentId[];
  /** زبان راهنماها @default "fa" */
  lang?: "fa" | "en";
}
export interface AgentKit {
  files: AgentKitFile[];
  /** دستور نصب پکیج‌ها */
  install: string;
  /** کنتراست کم رنگ برند، یا فونتی که باید بارگذاری شود */
  warnings: string[];
  /** نزدیک‌ترین رنگ با کنتراست کافی، وقتی رنگ داده‌شده کافی نیست */
  suggestion: string | null;
}
/** دستیارهای پشتیبانی‌شده و فایل تنظیم MCP هر کدام */
export declare const AGENTS: Record<AgentId, { name: string; mcp: AgentKitFile }>;
/** فایل‌های آمادهٔ AGENTS.md، DESIGN.md، CSS برند، CLAUDE.md و تنظیم MCP برای دستیار هوش مصنوعی پروژه */
export declare function agentKit(options?: AgentKitOptions): AgentKit;
