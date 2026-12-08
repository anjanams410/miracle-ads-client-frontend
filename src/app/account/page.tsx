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
  const [msg, setMsg] = useState<{ ok: boolean; text: string; where: string } | null>(null);

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/account");
    if (user) setName(user.name);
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
      <p className="text-sm text-faint">{t.phone}: {"0" + user.phone.replace(/^\+94/, "")}</p>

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
