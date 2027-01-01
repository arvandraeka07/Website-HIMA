export type FormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string[]> }
  | { status: "success"; message: string };

export const IDLE_FORM_STATE: FormState = { status: "idle" };

export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function formOptionalString(formData: FormData, key: string): string | null {
  const value = formString(formData, key);
  return value.length > 0 ? value : null;
}

export function formBoolean(formData: FormData, key: string): boolean {
  const value = formString(formData, key);
  return value === "on" || value === "true" || value === "1";
}

export function formNumber(formData: FormData, key: string, fallback = 0): number {
  const value = Number(formString(formData, key));
  return Number.isFinite(value) ? value : fallback;
}

export function formFile(formData: FormData, key: string): File | null {
  const value = formData.get(key);
  if (value && typeof value === "object" && "arrayBuffer" in value && "size" in value) {
    const file = value as File;
    return file.size > 0 ? file : null;
  }
  return null;
}

/** Ambil pesan error pertama dari hasil safeParse zod. */
export function firstIssue(issues: Array<{ path: PropertyKey[]; message: string }>): {
  message: string;
  fieldErrors: Record<string, string[]>;
} {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "_form";
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }
  return {
    message: issues[0]?.message ?? "Data yang dikirim tidak valid.",
    fieldErrors,
  };
}

/** Ubah datetime-local (waktu lokal Asia/Jakarta) menjadi ISO string dengan offset +07:00. */
export function jakartaLocalToIso(value: string): string | null {
  if (!value) return null;
  const withSeconds = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? `${value}:00` : value;
  const date = new Date(`${withSeconds}+07:00`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

/** Ubah ISO string menjadi nilai input datetime-local pada zona Asia/Jakarta. */
export function isoToJakartaLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) map[part.type] = part.value;
  return `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}`;
}
