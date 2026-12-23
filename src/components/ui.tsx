"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { citiesFor, isKnownCity } from "@/lib/cities";
import { pick } from "@/lib/i18n";
import { isValidPhone, normalizePhone, sanitizePhoneInput } from "@/lib/validation";
import { ChevronLeft, Eye, EyeOff, Lock, SearchIcon, Smartphone, XIcon } from "./icons";
import { useLang } from "./providers";

/* ---------------------------------------------------------------- navigation */

// How many in-app pages this tab has shown. A BackButton only calls history.back() when
// the previous entry is one of ours; on a first visit (deep link, new tab) it goes to `fallback`.
let inAppViews = 0;

/** Mounted once in Providers: counts client-side route changes. */
export function NavTracker() {
  const pathname = usePathname();
  useEffect(() => {
    inAppViews += 1;
  }, [pathname]);
  return null;
}

export function BackButton({ fallback = "/", label, className = "" }: { fallback?: string; label?: string; className?: string }) {
  const router = useRouter();
  const { t } = useLang();
  function goBack() {
    const fromOurSite = typeof document !== "undefined" && document.referrer.startsWith(window.location.origin);
    if (inAppViews > 1 || fromOurSite) router.back();
    else router.replace(fallback);
  }
  return (
    <button type="button" onClick={goBack} aria-label={label || t.back}
            className={`inline-flex items-center gap-1 rounded-full py-1 pl-1.5 pr-3 text-sm font-medium text-faint transition hover:bg-brand-soft hover:text-link ${className}`}>
      <ChevronLeft className="text-lg" />
      <span>{label || t.back}</span>
    </button>
  );
}

/* ---------------------------------------------------------------- inputs */

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "type"> & {
  value: string;
  onChange: (value: string) => void;
};

export function PasswordInput({ value, onChange, className = "", icon = false, ...rest }: InputProps & { icon?: boolean }) {
  const { t } = useLang();
  const [visible, setVisible] = useState(false);
  return (
    <span className="relative block">
      {icon && <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-faint" />}
      <input {...rest} type={visible ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)}
             autoCapitalize="none" autoCorrect="off" spellCheck={false} className={`field pr-11 ${icon ? "pl-10" : ""} ${className}`} />
      <button type="button" onClick={() => setVisible((v) => !v)} aria-pressed={visible}
              aria-label={visible ? t.hidePassword : t.showPassword} title={visible ? t.hidePassword : t.showPassword}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-faint hover:text-link">
        {visible ? <EyeOff className="text-lg" /> : <Eye className="text-lg" />}
      </button>
    </span>
  );
}

/** Sri Lankan mobile number input with inline validation (shown after blur, or when `showError` is set on submit). */
export function PhoneInput({ value, onChange, showError = false, className = "", id, icon = false, ...rest }: InputProps & {
  showError?: boolean; icon?: boolean;
}) {
  const { t } = useLang();
  const [touched, setTouched] = useState(false);
  const invalid = value.trim() !== "" && !isValidPhone(value);
  const missing = rest.required && value.trim() === "";
  const show = (touched || showError) && (invalid || (showError && missing));
  const errId = id ? `${id}-error` : undefined;
  return (
    <>
      <span className="relative block">
        {icon && <Smartphone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-faint" />}
        <input {...rest} id={id} type="tel" inputMode="tel" autoComplete={rest.autoComplete ?? "tel"} value={value}
               placeholder={rest.placeholder ?? "07XXXXXXXX"} maxLength={16}
               aria-invalid={show || undefined} aria-describedby={show ? errId : undefined}
               onBlur={() => setTouched(true)} onChange={(e) => onChange(sanitizePhoneInput(e.target.value))}
               className={`field ${icon ? "pl-10" : ""} ${className}`} />
      </span>
      {show && <span id={errId} role="alert" className="mt-1 block text-xs font-medium text-danger">{t.phoneInvalid}</span>}
    </>
  );
}

/** Search box with a magnifier and a one-click clear (×) button. */
export function SearchInput({ value, onChange, onClear, className = "", inputClassName = "", ...rest }: InputProps & {
  onClear?: () => void; inputClassName?: string;
}) {
  const { t } = useLang();
  const ref = useRef<HTMLInputElement>(null);
  return (
    <span className={`relative block ${className}`}>
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-faint" />
      <input {...rest} ref={ref} type="search" enterKeyHint="search" value={value} onChange={(e) => onChange(e.target.value)}
             className={`field pl-10 pr-10 [&::-webkit-search-cancel-button]:appearance-none ${inputClassName}`} />
      {value && (
        <button type="button" aria-label={t.clearSearch} title={t.clearSearch}
                onClick={() => { onChange(""); onClear?.(); ref.current?.focus(); }}
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-faint transition hover:bg-muted hover:text-ink">
          <XIcon className="text-base" />
        </button>
      )}
    </span>
  );
}

const OTHER = "__other__";

/**
 * City dropdown that depends on the chosen district. Render it with `key={district}` so it resets when the district changes.
 * `allowOther` (post form) adds an "Other" choice with a free-text box, for towns that are not in the list.
 */
export function CitySelect({ district, value, onChange, allowOther = false, emptyLabel, id }: {
  district: string; value: string; onChange: (city: string) => void; allowOther?: boolean; emptyLabel?: string; id?: string;
}) {
  const { t, lang } = useLang();
  const list = citiesFor(district, lang);
  const [other, setOther] = useState(allowOther && value !== "" && !isKnownCity(district, value));
  if (!district) {
    return <select id={id} className="field" disabled><option>{t.chooseDistrictFirst}</option></select>;
  }
  return (
    <>
      <select id={id} className="field" value={other ? OTHER : list.find((c) => c.value.toLowerCase() === value.toLowerCase())?.value ?? ""}
              onChange={(e) => {
                const v = e.target.value;
                setOther(v === OTHER);
                onChange(v === OTHER ? "" : v);
              }}>
        <option value="">{emptyLabel ?? t.choose}</option>
        {list.map((c) => <option key={c.value} value={c.value}>{pick(c.label, lang)}</option>)}
        {allowOther && <option value={OTHER}>{t.otherCity}</option>}
      </select>
      {other && (
        <input className="field mt-2" maxLength={60} value={value} placeholder={t.typeCity} autoFocus
               aria-label={t.typeCity} onChange={(e) => onChange(e.target.value)} />
      )}
    </>
  );
}

/** Simple strength hint for a new password (guidance only: the server enforces the real rule). */
export function PasswordStrength({ value }: { value: string }) {
  const { t } = useLang();
  if (!value) return <p className="mt-1.5 text-xs text-faint">{t.pwHint}</p>;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(value)).length;
  const score = value.length < 6 ? 1 : value.length >= 10 && kinds >= 3 ? 3 : kinds >= 2 ? 2 : 1;
  const label = [t.pwWeak, t.pwOk, t.pwStrong][score - 1];
  const color = ["bg-danger", "bg-accent", "bg-ok"][score - 1];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[1, 2, 3].map((n) => <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= score ? color : "bg-muted"}`} />)}
      </div>
      <p className="mt-1 text-xs text-faint">{label} · {t.pwHint}</p>
    </div>
  );
}

/* ---------------------------------------------------------------- SMS code */

/** Seconds before "send the code again" unlocks. The API also limits codes to 3 per number per hour. */
export const RESEND_SECONDS = 60;
export const OTP_LENGTH = 6;
export const isOtp = (v: string) => new RegExp(`^\\d{${OTP_LENGTH}}$`).test(v);

/** A countdown in seconds (0 = done). `start(n)` restarts it. */
export function useCountdown(): [number, (seconds: number) => void] {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return [left, setLeft];
}

/**
 * Six digit boxes. Under them sits ONE real, transparent input: typing, paste, phone SMS autofill
 * (autocomplete="one-time-code") and screen readers all work as with a normal field.
 */
function CodeBoxes({ id, value, onChange, invalid, describedBy }: {
  id: string; value: string; onChange: (v: string) => void; invalid: boolean; describedBy: string;
}) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, OTP_LENGTH - 1);
  return (
    <span className="relative mt-1 flex justify-between gap-2 sm:justify-start">
      {Array.from({ length: OTP_LENGTH }, (_, i) => (
        <span key={i} aria-hidden
              className={`flex h-12 w-11 items-center justify-center rounded-lg border bg-surface text-xl font-semibold shadow-sm transition sm:h-14 sm:w-12 ${
                invalid ? "border-danger" : focused && i === active ? "border-brand-2 ring-2 ring-brand-2/30" : value[i] ? "border-brand-2/60" : "border-line"}`}>
          {value[i] ?? (focused && i === active ? <span className="h-6 w-px animate-pulse bg-ink" /> : "")}
        </span>
      ))}
      {/* no required/pattern: the browser bubble would point at an invisible box; the form checks isOtp() */}
      <input id={id} inputMode="numeric" autoComplete="one-time-code" maxLength={OTP_LENGTH} value={value} autoFocus
             aria-invalid={invalid || undefined} aria-describedby={describedBy}
             onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
             onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
             className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent opacity-0 outline-none" />
    </span>
  );
}

/** Shown after an SMS code was sent: where it went, the code box, "change number" and "send again". */
export function OtpField({ phone, value, onChange, onResend, onChangeNumber, cooldown, busy = false, showError = false, id = "otp" }: {
  phone: string; value: string; onChange: (v: string) => void; onResend: () => void; onChangeNumber: () => void;
  cooldown: number; busy?: boolean; showError?: boolean; id?: string;
}) {
  const { t } = useLang();
  const shown = (normalizePhone(phone) ?? phone).replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
  const invalid = showError && !isOtp(value);
  return (
    <div className="space-y-3">
      <p role="status" className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-brand-soft p-3 text-sm">
        <span>{t.codeSentTo} <b className="whitespace-nowrap">{shown}</b></span>
        <button type="button" onClick={onChangeNumber} className="font-medium text-link hover:underline">{t.changeNumber}</button>
      </p>
      <label className="block" htmlFor={id}>
        <span className="label">{t.smsCode}</span>
        <CodeBoxes id={id} value={value} onChange={onChange} invalid={invalid} describedBy={invalid ? `${id}-err` : `${id}-help`} />
      </label>
      {invalid && <p id={`${id}-err`} role="alert" className="text-sm text-danger">{t.codeSixDigits}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p id={`${id}-help`} className="text-xs text-faint">{t.codeHelp}</p>
        <button type="button" disabled={cooldown > 0 || busy} onClick={onResend}
                className="shrink-0 text-sm font-medium text-link hover:underline disabled:text-faint disabled:no-underline">
          {cooldown > 0 ? `${t.resend} (${cooldown})` : t.resend}
        </button>
      </div>
    </div>
  );
}
