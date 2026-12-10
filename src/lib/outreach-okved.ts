/** Split Checko "62.01 — Name" (or code-only / name-only) into code + name. */
export function splitOkvedLabel(raw?: string | null): {
  code: string;
  name: string;
} {
  const value = (raw ?? "").trim();
  if (!value) return { code: "", name: "" };
  const m = value.match(/^(\d{2}(?:\.\d{1,2}){1,2})\s*[—\-–]\s*(.+)$/u);
  if (m) return { code: m[1], name: m[2].trim() };
  if (/^\d{2}(?:\.\d{1,2}){1,2}$/.test(value)) return { code: value, name: "" };
  return { code: "", name: value };
}
