// نوع‌های ورودی مرورگر (@kashi-ui/codemod/browser)
export type Library = "mui" | "antd";

export interface ManualItem {
  line: number;
  column?: number;
  rule: string;
  message: string;
  severity: "todo" | "review";
  guide?: string;
  file?: string;
}

export interface Change { line: number; rule: string; message: string }

export interface FileResult {
  path: string;
  original: string;
  code: string;
  changed: boolean;
  changes: Change[];
  manual: ManualItem[];
  stats: { total: number; converted: number };
  error?: string;
}

export interface ReportSummary {
  filesScanned: number;
  filesUsingLibrary: number;
  filesChanged: number;
  usages: number;
  converted: number;
  coverage: number;
  changes: number;
  manual: number;
  review: number;
  parseErrors: number;
}

export interface Report { summary: ReportSummary; [key: string]: unknown }

export function migrateInMemory(
  files: { file: string; code: string }[],
  from: Library,
  options?: { antdMajor?: number | null },
): { facts: Record<string, unknown>; results: FileResult[]; report: Report };

export function diffHtml(oldText: string, newText: string, options?: { mode?: "split" | "unified"; context?: number; labels?: [string, string] }): string;
export function diffStat(oldText: string, newText: string): { add: number; del: number };
export function manualHtml(items: ManualItem[], options?: { showFile?: boolean; href?: (m: ManualItem) => string | null }): string;
export function summaryHtml(summary: ReportSummary, options?: { label?: string }): string;
export function unifiedDiff(oldText: string, newText: string, path: string, options?: { context?: number; color?: boolean }): string;
export const VIEW_CSS: string;
export const LIBRARIES: Record<Library, { label: string }>;
export function esc(s: unknown): string;
export function fa(n: number): string;
export function codeHtml(code: string): string;
