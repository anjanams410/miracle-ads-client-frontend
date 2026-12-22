"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/providers";
import { Check } from "@/components/icons";
import { BackButton, PasswordInput, PhoneInput } from "@/components/ui";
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
  const [msg, setMsg] = useState<{ ok: boolean; text: string; where: string } | null>(null);

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/account");
    if (user) { setName(user.name); setEm((v) => ({ ...v, email: user.email ?? "" })); }
  }, [ready, user, router]);

  async function run(where: string, fn: () => Promise<void>) {
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: t.saved, where });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message, where });
    }
  }

  if (!ready || !user || !token) return null;
  const input = "field mt-1";
  const card = "card space-y-3 p-5";
  const note = (where: string) =>
    msg?.where === where && <p className={`text-sm ${msg.ok ? "text-ok" : "text-danger"}`}>{msg.text}</p>;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <BackButton fallback="/" />
      <h1 className="text-2xl font-bold">{t.account}</h1>
      <div className="card space-y-1 p-5 text-sm">
        <p className="flex flex-wrap items-center gap-x-2">
          <span className="text-faint">{t.phone}:</span>
          <span className="font-medium">{user.phone ? "0" + user.phone.replace(/^\+94/, "") : t.notAdded}</span>
          {user.phone_verified && <span className="inline-flex items-center gap-1 rounded-full bg-ok/10 px-2 py-0.5 text-xs font-medium text-ok"><Check />{t.verified}</span>}
        </p>
        {user.email && <p><span className="text-faint">{t.email}:</span> <span className="font-medium">{user.email}</span></p>}
      </div>

      {!user.phone_verified && (
        <form id="phone" className={card} onSubmit={(e) => { e.preventDefault(); run("phone", async () => {
          if (!codeSent) {
            const phone = normalizePhone(ph.phone);
            if (!phone) { setPhoneErrors(true); throw new Error(t.phoneInvalid); }
            await api("/auth/otp", { method: "POST", body: JSON.stringify({ phone, purpose: "verify" }) });
            setCodeSent(true);
            return;
          }
          const u = await api<User>("/auth/verify-phone", { method: "POST", token, body: JSON.stringify({ ...ph, phone: normalizePhone(ph.phone) }) });
          setSession(token, u);
          setCodeSent(false);
        }); }}>
          <h2 className="font-semibold">{t.verifyPhone}</h2>
          <p className="text-sm text-faint">{t.verifyPhoneHelp}</p>
          <label className="block text-sm">{t.phone}
            <span className="mt-1 block">
              <PhoneInput id="verify-phone" required value={ph.phone} disabled={codeSent} showError={phoneErrors}
                          onChange={(phone) => setPh({ ...ph, phone })} />
            </span>
          </label>
          {codeSent && (
            <label className="block text-sm">{t.smsCode}
              <input className={`${input} text-center tracking-[0.4em]`} required inputMode="numeric" maxLength={6}
                     autoComplete="one-time-code" value={ph.otp}
                     onChange={(e) => setPh({ ...ph, otp: e.target.value.replace(/\D/g, "").slice(0, 6) })} />
            </label>
          )}
          <button className="btn-primary" onClick={() => setPhoneErrors(true)}>{codeSent ? t.verify : t.sendCode}</button>
          {note("phone")}
        </form>
      )}

      <form className={card} onSubmit={(e) => { e.preventDefault(); run("email", async () => {
        const u = await api<User>("/auth/email", { method: "POST", token, body: JSON.stringify(em) });
        setSession(token, u);
        setEm({ email: u.email ?? "", password: "" });
      }); }}>
        <h2 className="font-semibold">{t.loginEmail}</h2>
        <label className="block text-sm">{t.email}
          <input className={input} required type="email" autoComplete="email" maxLength={120} value={em.email}
                 onChange={(e) => setEm({ ...em, email: e.target.value })} />
        </label>
        <label className="block text-sm">{t.confirmWithPassword}
          <span className="mt-1 block"><PasswordInput required autoComplete="current-password" value={em.password}
                 onChange={(password) => setEm({ ...em, password })} /></span>
        </label>
        <button className="btn-primary">{t.saveEmail}</button>
        {note("email")}
      </form>

      <form className={card} onSubmit={(e) => { e.preventDefault(); run("name", async () => {
        const u = await api<User>("/auth/me", { method: "PATCH", token, body: JSON.stringify({ name }) });
        setSession(token, u);
      }); }}>
        <label className="block text-sm">{t.name}
          <input className={input} required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button className="btn-primary">{t.saveName}</button>
        {note("name")}
      </form>

      <form className={card} onSubmit={(e) => { e.preventDefault(); run("pw", async () => {
        await api("/auth/change-password", { method: "POST", token, body: JSON.stringify(pw) });
        setPw({ current_password: "", new_password: "" });
      }); }}>
        <h2 className="font-semibold">{t.changePassword}</h2>
        <label className="block text-sm">{t.currentPassword}
          <span className="mt-1 block"><PasswordInput required autoComplete="current-password" value={pw.current_password}
                 onChange={(v) => setPw({ ...pw, current_password: v })} /></span>
        </label>
        <label className="block text-sm">{t.newPassword}
          <span className="mt-1 block"><PasswordInput required minLength={6} maxLength={128} autoComplete="new-password" value={pw.new_password}
                 onChange={(v) => setPw({ ...pw, new_password: v })} /></span>
        </label>
        <button className="btn-primary">{t.changePassword}</button>
        {note("pw")}
      </form>

      <form className={`${card} border-danger`} onSubmit={(e) => { e.preventDefault(); run("del", async () => {
        await api("/auth/me", { method: "DELETE", token, body: JSON.stringify({ password: delPw }) });
        logout();
        router.replace("/");
      }); }}>
        <h2 className="font-semibold text-danger">{t.deleteAccount}</h2>
        <p className="text-sm">{t.deleteWarning}</p>
        <label className="block text-sm">{t.confirmWithPassword}
          <span className="mt-1 block"><PasswordInput required autoComplete="current-password" value={delPw}
                 onChange={setDelPw} /></span>
        </label>
        <button className="rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white">{t.deleteAccount}</button>
        {note("del")}
      </form>
    </div>
  );
}
