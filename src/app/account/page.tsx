"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/providers";
import { Check, Lock, Mail, Smartphone, Trash, User as UserIcon } from "@/components/icons";
import { FormMessage, PageHeader, SectionCard } from "@/components/page-ui";
import { OtpField, PasswordInput, PhoneInput, RESEND_SECONDS, isOtp, useCountdown } from "@/components/ui";
import { api, type User } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { normalizePhone } from "@/lib/validation";

export default function AccountPage() {
  const { t } = useLang();
  const { user, token, ready, setSession, logout } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [pw, setPw] = useState({ current_password: "", new_password: "" });
  const [delPw, setDelPw] = useState("");
  const [em, setEm] = useState({ email: "", password: "" });
  const [ph, setPh] = useState({ phone: "", otp: "" });
  const [codeSent, setCodeSent] = useState(false);
  const [phoneErrors, setPhoneErrors] = useState(false);
  const [cooldown, startCooldown] = useCountdown();
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; where: string } | null>(null);

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/account");
    if (user) { setName(user.name); setEm((v) => ({ ...v, email: user.email ?? "" })); }
  }, [ready, user, router]);

  /** Run a form action and show its result. Return null from `fn` when a "Saved" line would be wrong. */
  async function run(where: string, fn: () => Promise<void | null>) {
    setMsg(null);
    try {
      if ((await fn()) !== null) setMsg({ ok: true, text: t.saved, where });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message, where });
    }
  }

  /** Ask the API to SMS a code; the OtpField then says where it went. */
  async function sendPhoneCode(phone: string) {
    setSending(true);
    try {
      await api("/auth/otp", { method: "POST", token, body: JSON.stringify({ phone, purpose: "verify" }) });
      setCodeSent(true);
      setPhoneErrors(false); // a fresh, empty code box: no error until they try to verify
      setPh((v) => ({ ...v, otp: "" }));
      startCooldown(RESEND_SECONDS);
    } finally {
      setSending(false);
    }
  }

  if (!ready || !user || !token) return null;
  const input = "field mt-1";
  const lbl = "block text-sm font-medium";
  const note = (where: string) => msg?.where === where && <FormMessage ok={msg.ok}>{msg.text}</FormMessage>;
  const phoneText = user.phone ? "0" + user.phone.replace(/^\+94/, "") : t.notAdded;
  const submit = (where: string, fn: () => Promise<void | null>) => (e: React.FormEvent) => { e.preventDefault(); run(where, fn); };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader icon={<UserIcon />} title={t.account} subtitle={t.accountHelp} />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* profile summary */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card overflow-hidden">
            <div className="h-16 bg-gradient-to-r from-chrome-dark to-chrome" />
            <div className="-mt-8 px-5 pb-5">
              <span aria-hidden className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-2xl font-bold uppercase text-brand shadow-md ring-4 ring-surface dark:text-link">
                {user.name.trim().charAt(0) || "?"}
              </span>
              <p className="mt-3 truncate text-lg font-semibold">{user.name}</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <dt className="sr-only">{t.phone}</dt>
                  <Smartphone className="shrink-0 text-faint" />
                  <dd className="min-w-0 flex-1 truncate">{phoneText}</dd>
                  {user.phone && (user.phone_verified
                    ? <span className="inline-flex items-center gap-1 rounded-full bg-ok/10 px-2 py-0.5 text-xs font-medium text-ok"><Check />{t.verified}</span>
                    : <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs font-medium text-ink">{t.phoneNotVerified}</span>)}
                </div>
                <div className="flex items-center gap-2">
                  <dt className="sr-only">{t.email}</dt>
                  <Mail className="shrink-0 text-faint" />
                  <dd className="min-w-0 flex-1 truncate">{user.email || <span className="text-faint">{t.notAdded}</span>}</dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          {!user.phone_verified && (
            <SectionCard icon={<Smartphone />} title={t.verifyPhone} description={t.verifyPhoneHelp}
              formProps={{ id: "phone", noValidate: true, onSubmit: submit("phone", async () => {
                setPhoneErrors(true);
                const phone = normalizePhone(ph.phone);
                if (!phone) throw new Error(t.phoneInvalid);
                if (!codeSent) { await sendPhoneCode(phone); return null; }
                if (!isOtp(ph.otp)) return null; // the code box shows the error next to the field
                const u = await api<User>("/auth/verify-phone", { method: "POST", token, body: JSON.stringify({ phone, otp: ph.otp }) });
                setSession(token, u);
                setCodeSent(false);
              }) }}
              footer={<><button className="btn-primary" disabled={sending}>{codeSent ? t.verify : t.sendCode}</button>{note("phone")}</>}>
              <label className={lbl}>{t.phone}
                <span className="mt-1 block">
                  <PhoneInput id="verify-phone" required value={ph.phone} disabled={codeSent} showError={phoneErrors}
                              onChange={(phone) => setPh({ ...ph, phone })} />
                </span>
              </label>
              {codeSent && (
                <OtpField id="verify-otp" phone={ph.phone} value={ph.otp} onChange={(otp) => setPh({ ...ph, otp })}
                          cooldown={cooldown} busy={sending} showError={phoneErrors}
                          onChangeNumber={() => { setCodeSent(false); setPh({ phone: ph.phone, otp: "" }); setMsg(null); }}
                          onResend={() => run("phone", async () => {
                            const phone = normalizePhone(ph.phone);
                            if (phone) await sendPhoneCode(phone);
                            return null;
                          })} />
              )}
            </SectionCard>
          )}

          <SectionCard icon={<UserIcon />} title={t.profile} description={t.profileHelp}
            formProps={{ onSubmit: submit("name", async () => {
              const u = await api<User>("/auth/me", { method: "PATCH", token, body: JSON.stringify({ name }) });
              setSession(token, u);
            }) }}
            footer={<><button className="btn-primary">{t.saveName}</button>{note("name")}</>}>
            <label className={lbl}>{t.name}
              <input className={input} required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
          </SectionCard>

          <SectionCard icon={<Mail />} title={t.loginEmail} description={t.loginEmailHelp}
            formProps={{ onSubmit: submit("email", async () => {
              const u = await api<User>("/auth/email", { method: "POST", token, body: JSON.stringify(em) });
              setSession(token, u);
              setEm({ email: u.email ?? "", password: "" });
            }) }}
            footer={<><button className="btn-primary">{t.saveEmail}</button>{note("email")}</>}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={lbl}>{t.email}
                <input className={input} required type="email" autoComplete="email" maxLength={120} value={em.email}
                       onChange={(e) => setEm({ ...em, email: e.target.value })} />
              </label>
              <label className={lbl}>{t.confirmWithPassword}
                <span className="mt-1 block"><PasswordInput required autoComplete="current-password" value={em.password}
                       onChange={(password) => setEm({ ...em, password })} /></span>
              </label>
            </div>
          </SectionCard>

          <SectionCard icon={<Lock />} title={t.changePassword} description={t.passwordHelp}
            formProps={{ onSubmit: submit("pw", async () => {
              await api("/auth/change-password", { method: "POST", token, body: JSON.stringify(pw) });
              setPw({ current_password: "", new_password: "" });
            }) }}
            footer={<><button className="btn-primary">{t.changePassword}</button>{note("pw")}</>}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={lbl}>{t.currentPassword}
                <span className="mt-1 block"><PasswordInput required autoComplete="current-password" value={pw.current_password}
                       onChange={(v) => setPw({ ...pw, current_password: v })} /></span>
              </label>
              <label className={lbl}>{t.newPassword}
                <span className="mt-1 block"><PasswordInput required minLength={6} maxLength={128} autoComplete="new-password" value={pw.new_password}
                       onChange={(v) => setPw({ ...pw, new_password: v })} /></span>
              </label>
            </div>
          </SectionCard>

          <SectionCard icon={<Trash />} tone="danger" title={t.dangerZone} description={t.deleteWarning}
            formProps={{ onSubmit: submit("del", async () => {
              await api("/auth/me", { method: "DELETE", token, body: JSON.stringify({ password: delPw }) });
              logout();
              router.replace("/");
            }) }}
            footer={<><button className="inline-flex items-center gap-1.5 rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"><Trash />{t.deleteAccount}</button>{note("del")}</>}>
            <label className={`${lbl} sm:max-w-sm`}>{t.confirmWithPassword}
              <span className="mt-1 block"><PasswordInput required autoComplete="current-password" value={delPw} onChange={setDelPw} /></span>
            </label>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
