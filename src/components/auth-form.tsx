"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type User } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { normalizePhone } from "@/lib/validation";
import { useLang } from "./providers";
import { Check, Mail, Smartphone, User as UserIcon } from "./icons";
import { BackButton, PasswordInput, PasswordStrength, PhoneInput } from "./ui";
import { AuthArt } from "./illustrations";

type Mode = "login" | "register" | "forgot";
type Method = "phone" | "email";
type Session = { access_token: string; user: User };

/** Only same-site relative paths: "//evil.com" or "/\evil.com" would be an open redirect. */
function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return "/";
  return raw;
}

export function AuthForm({ mode }: { mode: Mode }) {
  const { t } = useLang();
  const { user, ready, setSession } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [method, setMethod] = useState<Method>("phone");
  const [linkSent, setLinkSent] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", otp: "", accept_terms: false });
  const [codeSent, setCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  // Already logged in (e.g. pressed Back onto /login): don't show the form again, go on.
  useEffect(() => {
    if (ready && user && !busy) router.replace(next);
  }, [ready, user, busy, next, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const byEmail = method === "email";
  const needsCode = mode !== "login" && !byEmail;
  const showRest = mode === "login" || (byEmail && mode === "register") || codeSent;

  function switchMethod(m: Method) {
    setMethod(m); setError(""); setCodeSent(false); setLinkSent(false); setShowErrors(false); setForm({ ...form, otp: "" });
  }

  async function sendCode(phone: string) {
    setBusy(true); setError("");
    try {
      await api("/auth/otp", { method: "POST", body: JSON.stringify({ phone, purpose: mode === "forgot" ? "reset" : "register" }) });
      setCodeSent(true);
      setCooldown(60);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const phone = byEmail ? null : normalizePhone(form.phone);
    if (!byEmail && !phone) { setShowErrors(true); return; }
    if (needsCode && !codeSent) return sendCode(phone!);
    setBusy(true); setError("");

    if (mode === "forgot" && byEmail) {
      try {
        await api("/auth/password-reset/email-request", { method: "POST", body: JSON.stringify({ email: form.email.trim() }) });
        setLinkSent(true);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setBusy(false);
      }
      return;
    }

    try {
      const who = byEmail ? { email: form.email.trim() } : { phone };
      const [path, body] =
        mode === "login" ? ["/auth/login", { ...who, password: form.password }]
        : mode === "register"
          ? ["/auth/register", { ...who, name: form.name, password: form.password, accept_terms: form.accept_terms,
                                 ...(byEmail ? {} : { otp: form.otp }) }]
        : ["/auth/password-reset", { phone, otp: form.otp, password: form.password }];
      const res = await api<Session>(path, { method: "POST", body: JSON.stringify(body) });
      setSession(res.access_token, res.user);
      // replace, not push: the login page must not stay in history (Back would land on it again)
      router.replace(next);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  const title = mode === "login" ? t.login : mode === "register" ? t.register : t.forgotPassword;
  const subtitle = mode === "login" ? t.welcomeBack : mode === "register" ? t.createAccount : t.resetHelp;
  const switchHref = (to: Mode) => `/${to}?next=${encodeURIComponent(next)}`;
  const tab = (m: Method) =>
    `rounded-lg py-2.5 text-sm font-semibold transition ${method === m ? "bg-surface text-ink shadow-sm" : "text-faint hover:text-ink"}`;
  const submitLabel = needsCode && !codeSent ? t.sendCode : mode === "forgot" && byEmail ? t.sendResetLink : title;

  const steps = mode !== "login" && !byEmail ? [t.stepVerify, mode === "register" ? t.stepDetails : t.newPassword] : null;
  const step = codeSent ? 2 : 1;

  return (
    <div className="mx-auto max-w-4xl">
      <BackButton fallback="/" className="mb-3" />
      <div className="card mx-auto grid max-w-md overflow-hidden lg:max-w-none lg:grid-cols-2">
        {/* brand panel (desktop) */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-chrome-dark via-chrome to-[#1f6fb3] p-7 text-white lg:flex lg:justify-start">
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/5" />
          <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-16 h-80 w-80 rounded-full bg-white/5" />
          <div className="relative">
            <Image src="/logo-mark-white.png" alt="" width={40} height={40} />
            <h2 className="mt-5 text-xl font-bold leading-snug">{t.authPanelTitle}</h2>
            <ul className="mt-4 space-y-2.5">
              {[t.authPoint1, t.authPoint2, t.authPoint3].map((point) => (
                <li key={point} className="flex items-start gap-3 text-white/90">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15"><Check className="text-sm" /></span>
                  <span className="text-sm leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative my-auto pt-6"><AuthArt mode={mode} channel={byEmail ? "email" : "phone"} /></div>
        </aside>

        {/* phones: a short coloured band with the same art, scaled down */}
        <div className="h-36 overflow-hidden bg-gradient-to-br from-chrome-dark via-chrome to-[#1f6fb3] pt-2 lg:hidden">
          <div className="origin-top scale-[0.62]"><AuthArt mode={mode} channel={byEmail ? "email" : "phone"} /></div>
        </div>
        <form onSubmit={submit} className="space-y-3.5 p-5 sm:p-7">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
            <p className="mt-1.5 text-sm text-faint">{subtitle}</p>
          </div>

          {steps && (
            <ol className="flex items-center gap-2 text-xs font-semibold" aria-label="Steps">
              {steps.map((label, i) => {
                const n = i + 1; const done = step > n; const current = step === n;
                return (
                  <li key={label} className="flex flex-1 items-center gap-2" aria-current={current ? "step" : undefined}>
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${done ? "bg-ok text-white" : current ? "bg-brand text-white" : "bg-muted text-faint"}`}>
                      {done ? <Check /> : n}
                    </span>
                    <span className={current ? "text-ink" : "text-faint"}>{label}</span>
                    {n < steps.length && <span className={`h-px flex-1 ${done ? "bg-ok" : "bg-line"}`} />}
                  </li>
                );
              })}
            </ol>
          )}

          <div role="tablist" aria-label={`${t.phone} / ${t.email}`} className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
            <button type="button" role="tab" aria-selected={method === "phone"} className={tab("phone")} onClick={() => switchMethod("phone")}>
              <Smartphone className="mr-1.5 inline text-base" />{t.phoneShort}
            </button>
            <button type="button" role="tab" aria-selected={method === "email"} className={tab("email")} onClick={() => switchMethod("email")}>
              <Mail className="mr-1.5 inline text-base" />{t.email}
            </button>
          </div>

          {mode === "forgot" && byEmail && linkSent && <p role="status" className="rounded-lg bg-ok/10 p-3 text-sm text-ok">{t.resetLinkSent}</p>}

          {byEmail ? (
            <label className="block">
              <span className="label">{t.email}</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-faint" />
                <input className="field pl-10" required type="email" inputMode="email" placeholder="name@example.com" value={form.email}
                       maxLength={120} autoComplete="email" autoCapitalize="none" spellCheck={false}
                       onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </span>
              {/* one quiet line instead of a big box: posting still needs a verified phone */}
              {mode === "register" && <span className="mt-1 flex items-start gap-1 text-xs text-faint"><Smartphone className="mt-0.5 shrink-0" />{t.emailNeedsPhoneToPost}</span>}
            </label>
          ) : (
            <label className="block">
              <span className="label">{t.phone}</span>
              <PhoneInput id="auth-phone" icon required value={form.phone} disabled={codeSent} showError={showErrors}
                          onChange={(phone) => setForm({ ...form, phone })} />
              {codeSent && (
                <button type="button" onClick={() => { setCodeSent(false); setForm({ ...form, otp: "" }); }}
                        className="mt-1.5 text-xs font-medium text-link hover:underline">{t.edit}</button>
              )}
            </label>
          )}

          {needsCode && codeSent && (
            <>
              <p role="status" className="rounded-lg bg-brand-soft p-3 text-sm">{t.codeSent}</p>
              <label className="block">
                <span className="label">{t.smsCode}</span>
                <input className="field text-center text-xl font-semibold tracking-[0.5em]" required inputMode="numeric"
                       autoComplete="one-time-code" maxLength={6} value={form.otp} autoFocus pattern="\d{6}" placeholder="••••••"
                       onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, "").slice(0, 6) })} />
              </label>
              <button type="button" disabled={cooldown > 0 || busy} onClick={() => { const p = normalizePhone(form.phone); if (p) sendCode(p); }}
                      className="text-sm font-medium text-link disabled:text-faint">
                {cooldown > 0 ? `${t.resend} (${cooldown})` : t.resend}
              </button>
            </>
          )}

          {mode === "register" && showRest && (
            <label className="block">
              <span className="label">{t.name}</span>
              <span className="relative block">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-faint" />
                <input className="field pl-10" required minLength={2} maxLength={80} value={form.name} autoComplete="name"
                       onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </span>
            </label>
          )}

          {showRest && (
            <div>
              <div className="mb-1 flex items-baseline justify-between">
                <label htmlFor="auth-password" className="text-sm font-medium">{mode === "forgot" ? t.newPassword : t.password}</label>
                {mode === "login" && (
                  <Link replace className="text-sm font-medium text-link hover:underline" href={switchHref("forgot")}>{t.forgotPassword}</Link>
                )}
              </div>
              <PasswordInput id="auth-password" icon required minLength={6} maxLength={128} value={form.password}
                             autoComplete={mode === "login" ? "current-password" : "new-password"}
                             onChange={(password) => setForm({ ...form, password })} />
              {mode !== "login" && <PasswordStrength value={form.password} />}
            </div>
          )}


          {mode === "register" && showRest && (
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-faint">
              <input type="checkbox" required checked={form.accept_terms} className="mt-0.5 h-4 w-4 accent-[var(--brand)]"
                     onChange={(e) => setForm({ ...form, accept_terms: e.target.checked })} />
              <span>{t.iAccept} <Link href="/terms" target="_blank" className="font-medium text-link hover:underline">{t.terms}</Link>{" "}
                {t.andThe} <Link href="/privacy" target="_blank" className="font-medium text-link hover:underline">{t.privacy}</Link></span>
            </label>
          )}

          {error && <p role="alert" className="rounded-lg border border-danger/20 bg-danger/10 p-3 text-sm text-danger">{error}</p>}
          <button disabled={busy || (mode === "forgot" && byEmail && linkSent)} onClick={() => setShowErrors(true)}
                  className="btn-primary w-full py-3">
            {busy && <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {submitLabel}
          </button>

          <p className="border-t border-line pt-3.5 text-center text-sm text-faint">
            {mode === "register" ? t.haveAccount : t.noAccount}{" "}
            <Link replace className="font-semibold text-link hover:underline" href={switchHref(mode === "register" ? "login" : "register")}>
              {mode === "register" ? t.login : t.register}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
