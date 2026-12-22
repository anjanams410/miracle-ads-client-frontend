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
