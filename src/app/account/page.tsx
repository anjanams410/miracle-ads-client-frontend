"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "@/components/providers";
import { api, type User } from "@/lib/api";
import { useAuth } from "@/lib/auth";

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
  const input = "w-full rounded-md border border-line bg-surface px-3 py-2";
  const card = "space-y-3 rounded-lg border border-line bg-surface p-4";
  const note = (where: string) =>
    msg?.where === where && <p className={`text-sm ${msg.ok ? "text-ok" : "text-danger"}`}>{msg.text}</p>;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-xl font-bold">{t.account}</h1>
      <p className="text-sm text-faint">
        {t.phone}: {user.phone ? "0" + user.phone.replace(/^\+94/, "") : t.notAdded}
        {user.phone_verified && <span className="ml-2 text-ok">✓ {t.verified}</span>}
        {user.email && <><br />{t.email}: {user.email}</>}
      </p>

      {!user.phone_verified && (
        <form id="phone" className={card} onSubmit={(e) => { e.preventDefault(); run("phone", async () => {
          if (!codeSent) {
            await api("/auth/otp", { method: "POST", body: JSON.stringify({ phone: ph.phone, purpose: "verify" }) });
            setCodeSent(true);
            return;
          }
          const u = await api<User>("/auth/verify-phone", { method: "POST", token, body: JSON.stringify(ph) });
          setSession(token, u);
          setCodeSent(false);
        }); }}>
          <h2 className="font-semibold">{t.verifyPhone}</h2>
          <p className="text-sm text-faint">{t.verifyPhoneHelp}</p>
          <label className="block text-sm">{t.phone}
            <input className={input} required inputMode="tel" placeholder="07XXXXXXXX" value={ph.phone} disabled={codeSent}
                   onChange={(e) => setPh({ ...ph, phone: e.target.value })} />
          </label>
          {codeSent && (
            <label className="block text-sm">{t.smsCode}
              <input className={`${input} text-center tracking-[0.4em]`} required inputMode="numeric" maxLength={6}
                     autoComplete="one-time-code" value={ph.otp}
                     onChange={(e) => setPh({ ...ph, otp: e.target.value.replace(/\D/g, "").slice(0, 6) })} />
            </label>
          )}
          <button className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white">{codeSent ? t.verify : t.sendCode}</button>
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
          <input className={input} required type="email" autoComplete="email" value={em.email}
                 onChange={(e) => setEm({ ...em, email: e.target.value })} />
        </label>
        <label className="block text-sm">{t.confirmWithPassword}
          <input className={input} type="password" required autoComplete="current-password" value={em.password}
                 onChange={(e) => setEm({ ...em, password: e.target.value })} />
        </label>
        <button className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white">{t.saveEmail}</button>
        {note("email")}
      </form>

      <form className={card} onSubmit={(e) => { e.preventDefault(); run("name", async () => {
        const u = await api<User>("/auth/me", { method: "PATCH", token, body: JSON.stringify({ name }) });
        setSession(token, u);
      }); }}>
        <label className="block text-sm">{t.name}
          <input className={input} required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white">{t.saveName}</button>
        {note("name")}
      </form>

      <form className={card} onSubmit={(e) => { e.preventDefault(); run("pw", async () => {
        await api("/auth/change-password", { method: "POST", token, body: JSON.stringify(pw) });
        setPw({ current_password: "", new_password: "" });
      }); }}>
        <h2 className="font-semibold">{t.changePassword}</h2>
        <label className="block text-sm">{t.currentPassword}
          <input className={input} type="password" required autoComplete="current-password" value={pw.current_password}
                 onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
        </label>
        <label className="block text-sm">{t.newPassword}
          <input className={input} type="password" required minLength={6} autoComplete="new-password" value={pw.new_password}
                 onChange={(e) => setPw({ ...pw, new_password: e.target.value })} />
        </label>
        <button className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white">{t.changePassword}</button>
        {note("pw")}
      </form>

      <form className={`${card} border-danger`} onSubmit={(e) => { e.preventDefault(); run("del", async () => {
        await api("/auth/me", { method: "DELETE", token, body: JSON.stringify({ password: delPw }) });
        logout();
        router.push("/");
      }); }}>
        <h2 className="font-semibold text-danger">{t.deleteAccount}</h2>
        <p className="text-sm">{t.deleteWarning}</p>
        <label className="block text-sm">{t.confirmWithPassword}
          <input className={input} type="password" required autoComplete="current-password" value={delPw}
                 onChange={(e) => setDelPw(e.target.value)} />
        </label>
        <button className="rounded-md bg-danger px-4 py-2 text-sm font-semibold text-white">{t.deleteAccount}</button>
        {note("del")}
      </form>
    </div>
  );
}
