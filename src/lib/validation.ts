// Client-side validation. It mirrors the backend rules (backend/app/security.py: normalize_phone)
// so people see the error before submitting. The backend stays the source of truth.

const SL_MOBILE = /^(?:\+94|94|0)?(7\d{8})$/;

/** Sri Lankan mobile number -> "07XXXXXXXX", or null when it is not a valid mobile number. */
export function normalizePhone(raw: string): string | null {
  const digits = (raw || "").replace(/[\s\-()]/g, "");
  const m = SL_MOBILE.exec(digits);
  return m ? "0" + m[1] : null;
}

export const isValidPhone = (raw: string) => normalizePhone(raw) !== null;

/** Keep only characters a phone number can contain while typing. */
export const sanitizePhoneInput = (raw: string) => raw.replace(/[^\d+\s\-()]/g, "").slice(0, 16);

// Dates: people in Sri Lanka write DD/MM/YYYY; the API stores ISO (YYYY-MM-DD, backend catalog "date" fields).
const DMY = /^(\d{2})\/(\d{2})\/(\d{4})$/;

/** Insert the slashes while typing, so "31122026" becomes "31/12/2026". */
export function formatDmyInput(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/");
}

/** "31/12/2026" -> "2026-12-31", or null when it is not a real calendar date. */
export function dmyToIso(dmy: string): string | null {
  const m = DMY.exec(dmy.trim());
  if (!m) return null;
  const [, dd, mm, yyyy] = m;
  const date = new Date(Date.UTC(+yyyy, +mm - 1, +dd));
  return date.getUTCDate() === +dd && date.getUTCMonth() === +mm - 1 ? `${yyyy}-${mm}-${dd}` : null;
}

/** "2026-12-31" -> "31/12/2026"; anything else is returned unchanged. */
export function isoToDmy(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}
