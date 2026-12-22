"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useLang } from "@/components/providers";
import { api, type User } from "@/lib/api";
import { useAuth } from "@/lib/auth";

type Session = { access_token: string; user: User };

function ResetForm() {
  const { t } = useLang();
  const { setSession } = useAuth();
  const router = useRouter();
  const token = useSearchParams().get("token") || "";
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== again) return setError(t.passwordsDontMatch);
    setBusy(true); setError("");
    try {
      const res = await api<Session>("/auth/password-reset/email", { method: "POST", body: JSON.stringify({ token, password }) });
      setSession(res.access_token, res.user);
      router.replace("/");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded-md border border-line bg-surface px-3 py-2.5";
  if (!token) {
    return (
      <div className="mx-auto max-w-sm space-y-3 rounded-lg border border-line bg-surface p-5">
        <p className="text-sm">{t.resetLinkBad}</p>
        <Link href="/forgot" className="text-sm font-semibold text-brand hover:underline">{t.askNewLink}</Link>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-3 rounded-lg border border-line bg-surface p-5">
      <h1 className="text-xl font-bold">{t.setNewPassword}</h1>
      <label className="block text-sm">{t.newPassword}
        <input className={input} required type="password" minLength={6} autoComplete="new-password" value={password}
               onChange={(e) => setPassword(e.target.value)} autoFocus />
      </label>
      <label className="block text-sm">{t.typeAgain}
        <input className={input} required type="password" minLength={6} autoComplete="new-password" value={again}
               onChange={(e) => setAgain(e.target.value)} />
      </label>
      {error && (
        <p className="text-sm text-danger">{error}{" "}
          {/expired|already used/i.test(error) && <Link href="/forgot" className="font-semibold text-brand hover:underline">{t.askNewLink}</Link>}
        </p>
      )}
      <button disabled={busy} className="w-full rounded-md bg-brand py-2.5 font-semibold text-white disabled:opacity-60">{t.setNewPassword}</button>
    </form>
  );
}

export default function ResetPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
