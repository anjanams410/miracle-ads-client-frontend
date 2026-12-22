"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, type User } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useLang } from "./providers";

type Mode = "login" | "register" | "forgot";
type Method = "phone" | "email";
type Session = { access_token: string; user: User };

export function AuthForm({ mode }: { mode: Mode }) {
  const { t } = useLang();
  const { setSession } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next") || "/";
  const [method, setMethod] = useState<Method>("phone");
  const [linkSent, setLinkSent] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", otp: "", accept_terms: false });
  const [codeSent, setCodeSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const byEmail = method === "email";
  const needsCode = mode !== "login" && !byEmail;
  const showRest = mode === "login" || (byEmail && mode === "register") || codeSent;

  function switchMethod(m: Method) {
    setMethod(m); setError(""); setCodeSent(false); setForm({ ...form, otp: "" });
  }

  async function sendCode() {
    setBusy(true); setError("");
    try {
      await api("/auth/otp", { method: "POST", body: JSON.stringify({ phone: form.phone, purpose: mode === "forgot" ? "reset" : "register" }) });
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
    if (needsCode && !codeSent) return sendCode();
    setBusy(true); setError("");
    if (mode === "forgot" && byEmail) {
      try {
        await api("/auth/password-reset/email-request", { method: "POST", body: JSON.stringify({ email: form.email }) });
        setLinkSent(true);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setBusy(false);
      }
      return;
    }
    try {
      const who = byEmail ? { email: form.email } : { phone: form.phone };
      const [path, body] =
        mode === "login" ? ["/auth/login", { ...who, password: form.password }]
        : mode === "register"
          ? ["/auth/register", { ...who, name: form.name, password: form.password, accept_terms: form.accept_terms,
                                 ...(byEmail ? {} : { otp: form.otp }) }]
        : ["/auth/password-reset", { phone: form.phone, otp: form.otp, password: form.password }];
      const res = await api<Session>(path, { method: "POST", body: JSON.stringify(body) });
      setSession(res.access_token, res.user);
      router.push(next.startsWith("/") ? next : "/");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-md border border-line bg-surface px-3 py-2.5";
  const title = mode === "login" ? t.login : mode === "register" ? t.register : t.forgotPassword;
  const tab = (m: Method) =>
    `flex-1 rounded-md py-2 text-sm font-medium ${method === m ? "bg-surface shadow-sm" : "text-faint"}`;

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 rounded-lg border border-line bg-surface p-5">
      <h1 className="text-xl font-bold">{title}</h1>

      {(
        <div role="tablist" className="flex gap-1 rounded-lg bg-muted p-1">
          <button type="button" role="tab" aria-selected={method === "phone"} className={tab("phone")} onClick={() => switchMethod("phone")}>{t.phone}</button>
          <button type="button" role="tab" aria-selected={method === "email"} className={tab("email")} onClick={() => switchMethod("email")}>{t.email}</button>
        </div>
      )}
      {mode === "forgot" && byEmail && linkSent && <p className="rounded-md bg-muted p-2 text-sm">{t.resetLinkSent}</p>}

      {byEmail ? (
        <label className="block text-sm">{t.email}
          <input className={input} required type="email" inputMode="email" placeholder="name@example.com" value={form.email}
                 autoComplete="email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
      ) : (
        <label className="block text-sm">{t.phone}
          <input className={input} required inputMode="tel" placeholder="07XXXXXXXX" value={form.phone} disabled={codeSent}
                 autoComplete="tel" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
      )}

      {needsCode && codeSent && (
        <>
          <p className="rounded-md bg-muted p-2 text-sm">{t.codeSent}</p>
          <label className="block text-sm">{t.smsCode}
            <input className={`${input} text-center text-xl tracking-[0.4em]`} required inputMode="numeric"
                   autoComplete="one-time-code" maxLength={6} value={form.otp} autoFocus
                   onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, "").slice(0, 6) })} />
          </label>
          <button type="button" disabled={cooldown > 0 || busy} onClick={sendCode} className="text-xs text-brand disabled:text-faint">
            {cooldown > 0 ? `${t.resend} (${cooldown})` : t.resend}
          </button>
        </>
      )}

      {mode === "register" && showRest && (
        <label className="block text-sm">{t.name}
          <input className={input} required minLength={2} value={form.name}
                 onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
      )}

      {showRest && (
        <label className="block text-sm">{mode === "forgot" ? t.newPassword : t.password}
          <input className={input} required type="password" minLength={6} value={form.password}
                 autoComplete={mode === "login" ? "current-password" : "new-password"}
                 onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
      )}

      {mode === "register" && byEmail && <p className="text-xs text-faint">{t.emailNeedsPhoneToPost}</p>}

      {mode === "register" && showRest && (
        <label className="flex items-start gap-2 text-xs">
          <input type="checkbox" required checked={form.accept_terms} className="mt-0.5"
                 onChange={(e) => setForm({ ...form, accept_terms: e.target.checked })} />
          <span>{t.iAccept} <Link href="/terms" target="_blank" className="text-brand hover:underline">{t.terms}</Link>{" "}
            {t.andThe} <Link href="/privacy" target="_blank" className="text-brand hover:underline">{t.privacy}</Link></span>
        </label>
      )}

      {error && <p className="text-sm text-danger">{error}</p>}
      <button disabled={busy || (mode === "forgot" && byEmail && linkSent)} className="w-full rounded-md bg-brand py-2.5 font-semibold text-white disabled:opacity-60">
        {needsCode && !codeSent ? t.sendCode : mode === "forgot" && byEmail ? t.sendResetLink : title}
      </button>

      <div className="space-y-1 text-center text-sm text-faint">
        {mode === "login" && (
          <p><Link className="text-brand hover:underline" href={`/forgot?next=${encodeURIComponent(next)}`}>{t.forgotPassword}</Link></p>
        )}
        <p>
          {mode === "register" ? t.haveAccount : t.noAccount}{" "}
          <Link className="text-brand hover:underline" href={`/${mode === "register" ? "login" : "register"}?next=${encodeURIComponent(next)}`}>
            {mode === "register" ? t.login : t.register}
          </Link>
        </p>
      </div>
    </form>
  );
}
